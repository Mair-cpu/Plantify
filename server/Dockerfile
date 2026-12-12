FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

# Create non-root user (UID 1000), compatible with Hugging Face Spaces and Render
RUN useradd -m -u 1000 appuser

WORKDIR /app

COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY model/plant_disease_model.pth ./model/plant_disease_model.pth

RUN mkdir -p uploads/scans && \
    chown -R appuser:appuser /app && \
    chmod -R 775 /app/uploads

USER appuser

# Hosting platforms (Render, Hugging Face Spaces, Cloud Run) inject $PORT; defaults to 10000.
ENV PORT=10000
EXPOSE 10000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
