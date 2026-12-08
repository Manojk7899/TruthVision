"""FastAPI adapter for the TruthVision video inference pipeline."""

from __future__ import annotations

import logging
import os
import tempfile
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

# Keep the ML package importable when Uvicorn is launched from this directory.
from truthvision_ml import predict_video

logger = logging.getLogger("truthvision.api")

ALLOWED_EXTENSIONS = {".mp4", ".mov", ".avi", ".webm"}
DEFAULT_MAX_UPLOAD_MB = 15


def _max_upload_bytes() -> int:
    raw_value = os.getenv("TRUTHVISION_MAX_UPLOAD_MB", str(DEFAULT_MAX_UPLOAD_MB))
    try:
        max_mb = int(raw_value)
    except ValueError as exc:
        raise RuntimeError("TRUTHVISION_MAX_UPLOAD_MB must be a positive integer") from exc
    if max_mb <= 0:
        raise RuntimeError("TRUTHVISION_MAX_UPLOAD_MB must be a positive integer")
    return max_mb * 1024 * 1024


MAX_UPLOAD_BYTES = _max_upload_bytes()

app = FastAPI(
    title="TruthVision API",
    description="Video authenticity analysis backed by the TruthVision ML pipeline.",
    version="1.0.0",
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "TRUTHVISION_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"] ,
)


@app.get("/api/health")
def health() -> dict[str, str]:
    """Lightweight liveness probe used by the frontend before uploading."""
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze_video(video: UploadFile = File(...)) -> dict[str, Any]:
    """Analyze an uploaded video and return the frontend's expected result shape."""
    suffix = Path(video.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported video format. Use MP4, MOV, AVI, or WebM.",
        )

    temp_path: str | None = None
    total_bytes = 0
    try:
        with tempfile.NamedTemporaryFile(prefix="truthvision-", suffix=suffix, delete=False) as temp:
            temp_path = temp.name
            while chunk := await video.read(1024 * 1024):
                total_bytes += len(chunk)
                if total_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"Video exceeds the {MAX_UPLOAD_BYTES // (1024 * 1024)} MB upload limit.",
                    )
                temp.write(chunk)

        if total_bytes == 0:
            raise HTTPException(status_code=422, detail="The uploaded video is empty.")

        # Model inference is synchronous and CPU-heavy; run it in Starlette's
        # worker thread pool so it does not block health checks or other requests.
        from starlette.concurrency import run_in_threadpool

        return await run_in_threadpool(predict_video, temp_path, False)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Video inference failed")
        raise HTTPException(
            status_code=503,
            detail="Video analysis is unavailable. Check that the model artifacts are installed and valid.",
        ) from exc
    finally:
        await video.close()
        if temp_path:
            try:
                os.unlink(temp_path)
            except FileNotFoundError:
                pass
