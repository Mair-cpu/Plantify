"""Idempotent Firestore catalog seeder for Plantify (30 realistic products across all 5 categories).

Usage:
    server/.venv/bin/python server/seed_products.py
    server/.venv/bin/python server/seed_products.py --verify-images
"""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import firebase_admin
import requests
from dotenv import load_dotenv
from firebase_admin import credentials, firestore

SERVER_DIR = Path(__file__).resolve().parent
ROOT_DIR = SERVER_DIR.parent

ALLOWED_CATEGORIES = {"indoor", "outdoor", "succulents", "seeds", "tools"}
ALLOWED_CARE = {"easy", "moderate", "expert"}
ALLOWED_SUNLIGHT = {"low", "medium", "bright"}
ALLOWED_WATER = {"low", "moderate", "frequent"}
ALLOWED_DISEASES = {"Powdery", "Rust"}


def unsplash(photo_id: str) -> str:
    return f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=800&q=80"


CATALOG: list[tuple[str, dict[str, Any]]] = [
    # ---------------- Indoor Plants (6) ----------------
    (
        "swiss-cheese-monstera",
        {
            "name": "Swiss Cheese Monstera",
            "botanicalName": "Monstera deliciosa",
            "category": "indoor",
            "price": 38.00,
            "stock": 24,
            "careLevel": "easy",
            "sunlight": "medium",
            "water": "moderate",
            "imageUrl": unsplash("photo-1614594975525-e45190c55d0b"),
            "description": (
                "Iconic tropical statement plant prized for its glossy, fenestrated heart-shaped leaves. "
                "Place in bright to medium indirect light, water when the top two inches of potting mix dry out, "
                "and wipe foliage monthly so leaves breathe and shine."
            ),
            "remedyFor": [],
        },
    ),
    (
        "peace-lily-domino",
        {
            "name": "Peace Lily 'Domino'",
            "botanicalName": "Spathiphyllum wallisii",
            "category": "indoor",
            "price": 29.00,
            "stock": 19,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "frequent",
            "imageUrl": unsplash("photo-1593691509543-c55fb32d8de5"),
            "description": (
                "Graceful shade-tolerant houseplant that sends up crisp white spathe blooms over deep emerald foliage. "
                "Thrives in low to medium indirect light and gently droops when thirsty, rebounding within hours of watering."
            ),
            "remedyFor": [],
        },
    ),
    (
        "zanzibar-gem-zz-plant",
        {
            "name": "Zanzibar Gem ZZ Plant",
            "botanicalName": "Zamioculcas zamiifolia",
            "category": "indoor",
            "price": 32.00,
            "stock": 30,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1632207691143-643e2a9a9361"),
            "description": (
                "Virtually indestructible indoor plant with architectural, waxy dark-green fronds and water-storing rhizomes. "
                "Tolerates dim corners and infrequent watering—allow soil to dry completely between drinks."
            ),
            "remedyFor": [],
        },
    ),
    (
        "fiddle-leaf-fig",
        {
            "name": "Fiddle Leaf Fig",
            "botanicalName": "Ficus lyrata",
            "category": "indoor",
            "price": 54.00,
            "stock": 4,
            "careLevel": "expert",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1453904300235-0f2f60b15b5d"),
            "description": (
                "Sculptural indoor tree featuring broad, violin-shaped leaves with prominent veining. "
                "Position near a sunny window away from cold drafts, rotate monthly for even growth, and water thoroughly once the top soil dries."
            ),
            "remedyFor": [],
        },
    ),
    (
        "ginseng-ficus-bonsai",
        {
            "name": "Ginseng Ficus Bonsai",
            "botanicalName": "Ficus microcarpa",
            "category": "indoor",
            "price": 42.00,
            "stock": 14,
            "careLevel": "moderate",
            "sunlight": "medium",
            "water": "moderate",
            "imageUrl": unsplash("photo-1512428813834-c702c7702b78"),
            "description": (
                "Living tabletop sculpture with thick, exposed aerial roots crowned by dense oval foliage in a minimalist ceramic planter. "
                "Enjoys filtered morning light and steady, moderate moisture."
            ),
            "remedyFor": [],
        },
    ),
    (
        "variegated-tineke-rubber-tree",
        {
            "name": "Variegated Tineke Rubber Tree",
            "botanicalName": "Ficus elastica 'Tineke'",
            "category": "indoor",
            "price": 46.00,
            "stock": 0,
            "careLevel": "moderate",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1597055181300-e3633a917c9c"),
            "description": (
                "Collector variegated cultivar painted in cream, sage, and forest green with rosy new leaf sheaths. "
                "Bright indirect light keeps the cream margins vibrant; water once the upper half of the pot feels dry."
            ),
            "remedyFor": [],
        },
    ),
    # ---------------- Outdoor Plants (6) ----------------
    (
        "english-munstead-lavender",
        {
            "name": "English Munstead Lavender",
            "botanicalName": "Lavandula angustifolia",
            "category": "outdoor",
            "price": 22.00,
            "stock": 34,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1499002238440-d264edd596ec"),
            "description": (
                "Fragrant silver-leaved perennial producing dense violet flower spikes loved by bees and butterflies. "
                "Plant in full sun with fast-draining sandy or gravelly soil and water sparingly once established."
            ),
            "remedyFor": [],
        },
    ),
    (
        "royal-purple-bougainvillea",
        {
            "name": "Royal Purple Bougainvillea",
            "botanicalName": "Bougainvillea spectabilis",
            "category": "outdoor",
            "price": 64.00,
            "stock": 3,
            "careLevel": "expert",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1599598425947-5202edd56bdb"),
            "description": (
                "Sun-drenched Mediterranean specimen trained into a woody trunk bursting with papery magenta-violet bracts. "
                "Give at least six hours of direct sun daily and let soil dry slightly between waterings to trigger heavy blooming."
            ),
            "remedyFor": [],
        },
    ),
    (
        "sculpted-boxwood-patio-topiary",
        {
            "name": "Sculpted Boxwood Patio Topiary",
            "botanicalName": "Buxus sempervirens",
            "category": "outdoor",
            "price": 48.00,
            "stock": 15,
            "careLevel": "moderate",
            "sunlight": "medium",
            "water": "moderate",
            "imageUrl": unsplash("photo-1520412099551-62b6bafeb5bb"),
            "description": (
                "Classic evergreen globe topiary that frames entryways, balconies, and courtyard paths year-round. "
                "Thrives in partial to full sun with weekly deep watering and a light shear in late spring."
            ),
            "remedyFor": [],
        },
    ),
    (
        "crimson-knock-out-shrub-rose",
        {
            "name": "Crimson Knock Out Shrub Rose",
            "botanicalName": "Rosa 'Radrazz'",
            "category": "outdoor",
            "price": 34.00,
            "stock": 22,
            "careLevel": "moderate",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1519378058457-4c29a0a2efac"),
            "description": (
                "Continuous-blooming garden rose covered in clusters of velvety scarlet blossoms from spring until frost. "
                "Water at the soil line rather than overhead and prune open the center each winter for strong airflow."
            ),
            "remedyFor": [],
        },
    ),
    (
        "yoshino-flowering-cherry-sapling",
        {
            "name": "Yoshino Flowering Cherry Sapling",
            "botanicalName": "Prunus x yedoensis",
            "category": "outdoor",
            "price": 58.00,
            "stock": 12,
            "careLevel": "moderate",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1462275646964-a0e3386b89fa"),
            "description": (
                "Ornamental patio or lawn tree famed for clouds of blush-pink, almond-scented spring blossoms and golden autumn foliage. "
                "Plant in fertile, well-drained loam in full morning sun."
            ),
            "remedyFor": [],
        },
    ),
    (
        "rembrandt-flame-tulip-planter",
        {
            "name": "Rembrandt Flame Tulip Planter",
            "botanicalName": "Tulipa gesneriana",
            "category": "outdoor",
            "price": 26.00,
            "stock": 25,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1468327768560-75b778cbb551"),
            "description": (
                "Pre-sprouted outdoor container of ivory-and-crimson feathered tulips ready to brighten sunny porches and window boxes. "
                "Keep soil lightly moist during bloom and deadhead spent petals."
            ),
            "remedyFor": [],
        },
    ),
    # ---------------- Succulents (6) ----------------
    (
        "mexican-snowball-echeveria",
        {
            "name": "Mexican Snowball Echeveria",
            "botanicalName": "Echeveria elegans",
            "category": "succulents",
            "price": 16.00,
            "stock": 5,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1446071103084-c257b5f70672"),
            "description": (
                "Tight geometric rosettes of powdery ice-blue leaves blushed with soft pink along the margins. "
                "Provide bright sun and gritty cactus mix; avoid wetting the rosette center when watering."
            ),
            "remedyFor": [],
        },
    ),
    (
        "zebra-pearl-haworthia",
        {
            "name": "Zebra Pearl Haworthia",
            "botanicalName": "Haworthiopsis fasciata",
            "category": "succulents",
            "price": 15.00,
            "stock": 32,
            "careLevel": "easy",
            "sunlight": "medium",
            "water": "low",
            "imageUrl": unsplash("photo-1485955900006-10f4d324d411"),
            "description": (
                "Compact desk-sized succulent striped with raised pearly-white bands across upright dark-green leaves. "
                "Unlike desert cacti, Haworthia prefers bright indirect light and watering every two to three weeks."
            ),
            "remedyFor": [],
        },
    ),
    (
        "azure-torch-cactus",
        {
            "name": "Azure Torch Cactus",
            "botanicalName": "Pilosocereus pachycladus",
            "category": "succulents",
            "price": 24.00,
            "stock": 18,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1459411552884-841db9b3cc2a"),
            "description": (
                "Columnar Brazilian cactus coated in a striking sky-blue glaucous bloom with golden-amber spines, potted in warm terracotta. "
                "Loves a south-facing windowsill and bone-dry intervals between waterings."
            ),
            "remedyFor": [],
        },
    ),
    (
        "speckled-lace-aloe",
        {
            "name": "Speckled Lace Aloe",
            "botanicalName": "Aristaloe aristata",
            "category": "succulents",
            "price": 19.00,
            "stock": 27,
            "careLevel": "easy",
            "sunlight": "medium",
            "water": "low",
            "imageUrl": unsplash("photo-1509423350716-97f9360b4e09"),
            "description": (
                "Dense, clump-forming aloe speckled with white tubercles and soft toothy margins in a modern concrete cylinder. "
                "Thrives on sunny shelves and needs water only every two weeks in summer."
            ),
            "remedyFor": [],
        },
    ),
    (
        "star-sand-dollar-cactus",
        {
            "name": "Star Sand Dollar Cactus",
            "botanicalName": "Astrophytum asterias",
            "category": "succulents",
            "price": 21.00,
            "stock": 16,
            "careLevel": "moderate",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1558693168-c370615b54e0"),
            "description": (
                "Spineless, eight-ribbed dome cactus dotted with white woolly tufts and top-dressed with crisp white quartz gravel. "
                "Give strong sun and fast mineral drainage; keep nearly dry through winter."
            ),
            "remedyFor": [],
        },
    ),
    (
        "ruby-crown-mammillaria-cactus",
        {
            "name": "Ruby Crown Mammillaria Cactus",
            "botanicalName": "Mammillaria spinosissima",
            "category": "succulents",
            "price": 18.50,
            "stock": 20,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1509587584298-0f3b3a3a1797"),
            "description": (
                "Cheerful globe cactus crowned with a halo of vivid magenta-pink spring blooms. "
                "Bright direct light encourages repeat flowering while porous cactus soil prevents root rot."
            ),
            "remedyFor": [],
        },
    ),
    # ---------------- Seeds (6) ----------------
    (
        "sweet-genovese-basil-seeds",
        {
            "name": "Sweet Genovese Basil Seeds",
            "botanicalName": "Ocimum basilicum",
            "category": "seeds",
            "price": 6.50,
            "stock": 40,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "frequent",
            "imageUrl": unsplash("photo-1518531933037-91b2f5f229cc"),
            "description": (
                "Heirloom Italian culinary basil packet (~250 non-GMO seeds) yielding tender, aromatic spoon-shaped leaves. "
                "Sow 1/4 inch deep in warm soil, keep evenly moist, and pinch flower buds weekly for bushy harvests."
            ),
            "remedyFor": [],
        },
    ),
    (
        "heirloom-vine-cherry-tomato-seeds",
        {
            "name": "Heirloom Vine Cherry Tomato Seeds",
            "botanicalName": "Solanum lycopersicum",
            "category": "seeds",
            "price": 7.50,
            "stock": 36,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1592924357228-91a4daadcfea"),
            "description": (
                "High-yielding indeterminate cherry tomato seeds (~60 seeds) producing clusters of crack-resistant, sugar-sweet red fruit. "
                "Start indoors 6 weeks before warm weather and transplant into full sun with a sturdy stake."
            ),
            "remedyFor": [],
        },
    ),
    (
        "mammoth-golden-sunflower-seeds",
        {
            "name": "Mammoth Golden Sunflower Seeds",
            "botanicalName": "Helianthus annuus",
            "category": "seeds",
            "price": 5.50,
            "stock": 38,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "moderate",
            "imageUrl": unsplash("photo-1597848212624-a19eb35e2651"),
            "description": (
                "Classic pollinator-friendly giant sunflower packet (~75 seeds) growing stout stems topped by 10-inch golden heads. "
                "Direct-sow outdoors 1 inch deep in full sun and water deeply once seedlings establish."
            ),
            "remedyFor": [],
        },
    ),
    (
        "california-golden-poppy-wildflower-mix",
        {
            "name": "California Golden Poppy Wildflower Mix",
            "botanicalName": "Eschscholzia californica",
            "category": "seeds",
            "price": 8.00,
            "stock": 30,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "low",
            "imageUrl": unsplash("photo-1490750967868-88aa4486c946"),
            "description": (
                "Drought-tolerant meadow seed blend (~1,000 seeds) bursting into silky tangerine and gold cups all spring and summer. "
                "Scatter over raked bare soil, press lightly without burying, and mist until germination."
            ),
            "remedyFor": [],
        },
    ),
    (
        "garden-spearmint-herb-seeds",
        {
            "name": "Garden Spearmint Herb Seeds",
            "botanicalName": "Mentha spicata",
            "category": "seeds",
            "price": 6.00,
            "stock": 35,
            "careLevel": "easy",
            "sunlight": "medium",
            "water": "frequent",
            "imageUrl": unsplash("photo-1628556270448-4d4e4148e1b1"),
            "description": (
                "Refreshing culinary mint seeds (~300 seeds) ideal for balcony pots, herbal teas, and summer garnishes. "
                "Grow in dedicated containers in partial sun and keep potting mix consistently cool and damp."
            ),
            "remedyFor": [],
        },
    ),
    (
        "organic-kitchen-garden-starter-seed-kit",
        {
            "name": "Organic Kitchen Garden Starter Seed Kit",
            "botanicalName": "Lactuca, Ocimum & Coriandrum Collection",
            "category": "seeds",
            "price": 14.00,
            "stock": 22,
            "careLevel": "easy",
            "sunlight": "bright",
            "water": "frequent",
            "imageUrl": unsplash("photo-1466692476868-aef1dfb1e735"),
            "description": (
                "Four-variety organic seed collection (baby leaf lettuce, cilantro, sweet parsley, and radish) curated for windowsill trays and raised beds. "
                "Germinates in 5–10 days with steady moisture."
            ),
            "remedyFor": [],
        },
    ),
    # ---------------- Tools & Remedies (6) ----------------
    (
        "cold-pressed-neem-oil-fungicide-spray",
        {
            "name": "Cold-Pressed Neem Oil Fungicide Spray",
            "botanicalName": "Azadirachta indica Botanical Concentrate",
            "category": "tools",
            "price": 16.50,
            "stock": 28,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1608571423902-eed4a5ad8108"),
            "description": (
                "100% cold-pressed botanical neem concentrate in UV-protective amber glass for controlling powdery mildew and leaf rust. "
                "Mix 15 mL per liter of lukewarm water with a drop of mild soap and mist upper and lower leaf surfaces in early morning or evening every 7 days."
            ),
            "remedyFor": ["Powdery", "Rust"],
        },
    ),
    (
        "potassium-bicarbonate-mildew-control",
        {
            "name": "Potassium Bicarbonate Mildew Control",
            "botanicalName": "KHCO3 Contact Foliar Treatment",
            "category": "tools",
            "price": 19.00,
            "stock": 22,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1598880940371-c756e015fea1"),
            "description": (
                "Fast-acting alkaline foliar wash formulated specifically to eradicate white powdery mildew colonies on contact without leaving heavy residue. "
                "Apply thoroughly to affected leaves and stems every 7 to 10 days after pruning heavily coated foliage."
            ),
            "remedyFor": ["Powdery"],
        },
    ),
    (
        "micronized-garden-sulfur-dust",
        {
            "name": "Micronized Garden Sulfur Dust",
            "botanicalName": "Elemental Wettable Sulfur (90%)",
            "category": "tools",
            "price": 14.50,
            "stock": 30,
            "careLevel": "moderate",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1416879595882-3373a0480b5b"),
            "description": (
                "OMRI-style fine wettable sulfur powder that forms a protective barrier against both powdery mildew spores and orange rust pustules. "
                "Apply as a light dust or diluted spray when temperatures are below 30 C, avoiding use within two weeks of oil sprays."
            ),
            "remedyFor": ["Powdery", "Rust"],
        },
    ),
    (
        "liquid-copper-fungicide-concentrate",
        {
            "name": "Liquid Copper Fungicide Concentrate",
            "botanicalName": "Copper Octanoate Soap Formula",
            "category": "tools",
            "price": 21.00,
            "stock": 18,
            "careLevel": "moderate",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1617897903246-719242758050"),
            "description": (
                "Low-dose copper soap concentrate engineered to halt leaf rust pustules and protect emerging foliage on ornamentals, roses, and garden crops. "
                "Remove infected fallen debris first, then spray leaf undersides thoroughly every 7–10 days."
            ),
            "remedyFor": ["Rust"],
        },
    ),
    (
        "organic-bacillus-bio-fungicide",
        {
            "name": "Organic Bacillus Bio-Fungicide",
            "botanicalName": "Bacillus amyloliquefaciens Strain D747",
            "category": "tools",
            "price": 24.00,
            "stock": 15,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1622383563227-04401ab4e5ea"),
            "description": (
                "Beneficial microbe foliar and root drench inoculant that colonizes leaf surfaces to suppress powdery mildew and rust outbreaks naturally. "
                "Safe for indoor houseplants, edible herbs, and patio ornamentals right up to harvest day."
            ),
            "remedyFor": ["Powdery", "Rust"],
        },
    ),
    (
        "forged-bypass-pruning-shears",
        {
            "name": "Forged Bypass Pruning Shears",
            "botanicalName": "High-Carbon Steel Garden Secateurs",
            "category": "tools",
            "price": 26.00,
            "stock": 20,
            "careLevel": "easy",
            "sunlight": "low",
            "water": "low",
            "imageUrl": unsplash("photo-1523301551780-cd17359a95d0"),
            "description": (
                "Razor-sharp Japanese carbon-steel bypass pruners for clean deadheading, woody stem shaping, and sanitarily removing diseased leaves. "
                "Wipe blades with rubbing alcohol between cuts when pruning rust or mildew-infected plants."
            ),
            "remedyFor": [],
        },
    ),
]


def validate_catalog(verify_images: bool) -> None:
    assert len(CATALOG) == 30, f"Expected 30 products, found {len(CATALOG)}"
    counts: dict[str, int] = {cat: 0 for cat in ALLOWED_CATEGORIES}
    seen_ids: set[str] = set()
    seen_urls: set[str] = set()

    for slug, data in CATALOG:
        assert slug not in seen_ids, f"Duplicate slug: {slug}"
        seen_ids.add(slug)
        assert not data["name"].upper().startswith("TMP"), f"Temporary name prohibited: {data['name']}"
        assert data["category"] in ALLOWED_CATEGORIES, f"Invalid category: {data['category']}"
        counts[data["category"]] += 1
        assert isinstance(data["price"], (int, float)) and data["price"] > 0
        assert isinstance(data["stock"], int) and data["stock"] >= 0
        assert data["careLevel"] in ALLOWED_CARE
        assert data["sunlight"] in ALLOWED_SUNLIGHT
        assert data["water"] in ALLOWED_WATER
        assert all(tag in ALLOWED_DISEASES for tag in data["remedyFor"])
        assert data["imageUrl"] not in seen_urls, f"Duplicate imageUrl on {slug}"
        seen_urls.add(data["imageUrl"])

        if verify_images:
            resp = requests.head(data["imageUrl"], timeout=12, allow_redirects=True)
            if resp.status_code != 200 or "image" not in resp.headers.get("content-type", ""):
                raise RuntimeError(
                    f"Image check failed for {slug}: HTTP {resp.status_code} ({data['imageUrl']})"
                )

    for cat, count in counts.items():
        assert count == 6, f"Category {cat} has {count} products instead of 6"


def init_firestore():
    load_dotenv(ROOT_DIR / ".env")
    load_dotenv(SERVER_DIR / ".env", override=True)
    sa_raw = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()
    if not sa_raw:
        print("Error: FIREBASE_SERVICE_ACCOUNT_PATH is not set.", file=sys.stderr)
        sys.exit(1)

    sa_path = Path(sa_raw)
    if not sa_path.is_absolute():
        candidate = SERVER_DIR / sa_path
        sa_path = candidate if candidate.exists() else ROOT_DIR / sa_path

    if not firebase_admin._apps:
        firebase_admin.initialize_app(credentials.Certificate(str(sa_path)))
    return firestore.client()


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed Plantify Firestore products catalog.")
    parser.add_argument(
        "--verify-images",
        action="store_true",
        help="Verify all 30 Unsplash image URLs return HTTP 200 before writing to Firestore.",
    )
    args = parser.parse_args()

    validate_catalog(verify_images=args.verify_images)
    db = init_firestore()

    base_time = datetime(2026, 12, 11, 12, 0, 0, tzinfo=timezone.utc)
    batch = db.batch()

    # Descending timestamps so row 0 appears first in `orderBy('createdAt', 'desc')`.
    for index, (slug, item) in enumerate(CATALOG):
        created_at = (base_time - timedelta(minutes=index)).isoformat()
        doc_ref = db.collection("products").document(slug)
        batch.set(doc_ref, {**item, "createdAt": created_at})

    batch.commit()

    low_stock = [item["name"] for _, item in CATALOG if 0 < item["stock"] <= 5]
    sold_out = [item["name"] for _, item in CATALOG if item["stock"] == 0]
    powdery_remedies = [item["name"] for _, item in CATALOG if "Powdery" in item["remedyFor"]]
    rust_remedies = [item["name"] for _, item in CATALOG if "Rust" in item["remedyFor"]]

    print(f"Seeded {len(CATALOG)} products across 5 categories (6 per category).")
    print(f"  Low-stock items ({len(low_stock)}): {', '.join(low_stock)}")
    print(f"  Out-of-stock items ({len(sold_out)}): {', '.join(sold_out)}")
    print(f"  Powdery remedies ({len(powdery_remedies)}): {', '.join(powdery_remedies)}")
    print(f"  Rust remedies ({len(rust_remedies)}): {', '.join(rust_remedies)}")


if __name__ == "__main__":
    main()
