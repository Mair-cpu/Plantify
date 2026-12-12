"""Plant Doctor inference: model loading, POST /predict (guest & auth), token/owner scan image."""

from __future__ import annotations

import hmac
import io
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import torch
import torch.nn as nn
from fastapi import APIRouter, Depends, File, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from PIL import Image, UnidentifiedImageError
from torchvision import models, transforms

from .config import Settings
from .disease_info import DISEASE_INFO
from .errors import ApiError
from .firebase_app import get_db, optional_user

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_PIXELS = 40_000_000

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


class PlantDoctorModel:
    """ResNet18 classifier loaded once at startup (architecture and preprocessing from the original project)."""

    def __init__(self, model_path: Path) -> None:
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        # weights_only=True: the checkpoint only holds tensors and plain lists/ints.
        checkpoint = torch.load(model_path, map_location=self.device, weights_only=True)
        self.class_names: list[str] = list(checkpoint["class_names"])
        self.num_classes: int = int(checkpoint["num_classes"])
        self.img_size: int = int(checkpoint["img_size"])

        unknown = [c for c in self.class_names if c not in DISEASE_INFO]
        if unknown:
            raise RuntimeError(f"No reference content for model classes: {unknown}")

        net = models.resnet18(weights=None)
        net.fc = nn.Linear(net.fc.in_features, self.num_classes)
        net.load_state_dict(checkpoint["model_state_dict"])
        self.net = net.to(self.device).eval()

        self.transform = transforms.Compose(
            [
                transforms.Resize((256, 256)),
                transforms.CenterCrop(self.img_size),
                transforms.ToTensor(),
                transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
            ]
        )

    def predict(self, image: Image.Image) -> tuple[str, float, dict[str, float]]:
        tensor = self.transform(image).unsqueeze(0).to(self.device)
        with torch.no_grad():
            probs = torch.softmax(self.net(tensor), dim=1)[0]
        idx = int(torch.argmax(probs).item())
        distribution = {name: float(probs[i].item()) for i, name in enumerate(self.class_names)}
        return self.class_names[idx], float(probs[idx].item()), distribution


def load_model(settings: Settings) -> PlantDoctorModel:
    return PlantDoctorModel(settings.model_path)


def _decode_image(data: bytes) -> Image.Image:
    try:
        probe = Image.open(io.BytesIO(data))
        probe.verify()
        image = Image.open(io.BytesIO(data))
        if image.width * image.height > MAX_PIXELS:
            raise ApiError(422, "image_too_large", "That photo is very large. Please use a smaller one.")
        return image.convert("RGB")
    except ApiError:
        raise
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise ApiError(
            422,
            "invalid_image",
            "We could not read that image. Please upload a JPG, PNG or WebP photo.",
        ) from exc


def _run_scan(request: Request, uid: str, data: bytes) -> dict:
    model: PlantDoctorModel = request.app.state.model
    settings: Settings = request.app.state.settings

    image = _decode_image(data)
    class_name, confidence, distribution = model.predict(image)
    info = DISEASE_INFO[class_name]

    db = get_db()
    scan_ref = db.collection("scans").document()
    image_dir = settings.uploads_dir / "scans" / uid
    image_dir.mkdir(parents=True, exist_ok=True)
    image_path = image_dir / f"{scan_ref.id}.jpg"
    image.save(image_path, format="JPEG", quality=90)

    image_token = uuid.uuid4().hex
    doc = {
        "userId": uid,
        "imagePath": f"scans/{uid}/{scan_ref.id}.jpg",
        "imageToken": image_token,
        "plantType": "Not identified",
        "diseaseId": class_name,
        "diseaseName": info["diseaseName"],
        "confidence": round(confidence, 4),
        "severity": info["severity"],
        "symptoms": info["symptoms"],
        "treatments": info["treatments"],
        "prevention": info["prevention"],
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    scan_ref.set(doc)
    return {
        "id": scan_ref.id,
        **doc,
        "probabilities": {k: round(v, 4) for k, v in distribution.items()},
    }


@router.post("/predict", status_code=201)
async def predict(
    request: Request,
    image: UploadFile = File(...),
    user: Optional[dict] = Depends(optional_user),
) -> dict:
    settings: Settings = request.app.state.settings
    if image.content_type not in ALLOWED_TYPES:
        raise ApiError(415, "unsupported_type", "Please upload a JPG, PNG or WebP photo.")
    data = await image.read(settings.max_image_bytes + 1)
    if len(data) > settings.max_image_bytes:
        raise ApiError(413, "image_too_large", "That photo is too big. Please use one under 8 MB.")
    if not data:
        raise ApiError(422, "invalid_image", "That file is empty. Please choose another photo.")
    uid = user["uid"] if user is not None else "guest"
    return await run_in_threadpool(_run_scan, request, uid, data)


@router.get("/scans/{scan_id}/image")
def scan_image(
    scan_id: str,
    request: Request,
    token: Optional[str] = Query(default=None, max_length=128),
    user: Optional[dict] = Depends(optional_user),
) -> FileResponse:
    """Returns the scan photo when presented with a matching scan imageToken or owner ID token."""
    snap = get_db().collection("scans").document(scan_id).get()
    if not snap.exists:
        raise ApiError(404, "not_found", "We could not find that scan.")

    data = snap.to_dict() or {}
    stored_token = data.get("imageToken")
    token_ok = (
        isinstance(token, str)
        and len(token) > 0
        and isinstance(stored_token, str)
        and len(stored_token) > 0
        and hmac.compare_digest(stored_token, token)
    )
    owner_ok = user is not None and data.get("userId") == user["uid"]

    if not (token_ok or owner_ok):
        raise ApiError(404, "not_found", "We could not find that scan.")

    settings: Settings = request.app.state.settings
    path = (settings.uploads_dir / str(data.get("imagePath", ""))).resolve()
    if settings.uploads_dir.resolve() not in path.parents or not path.is_file():
        raise ApiError(404, "not_found", "We could not find that scan photo.")
    return FileResponse(
        path,
        media_type="image/jpeg",
        headers={"Cache-Control": "private, max-age=86400, immutable"},
    )
