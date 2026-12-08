# TruthVision — AI/ML Video Authenticity Backend

Universal deepfake and AI-generated video detection pipeline built in Python and PyTorch for CPU inference.

## Architecture

* **Frame Extraction (`truthvision_ml/frame_extractor.py`):** Uniformly samples `64` RGB frames across any input video using OpenCV.
* **Face Detection (`truthvision_ml/face_detector.py`):** Uses OpenCV YuNet (`face_detection_yunet_2023mar.onnx`) to locate and crop faces (`224×224`).
* **Face Deepfake Detector (`truthvision_ml/model.py`):** Pretrained `GenConViT-ED` (ConvNeXt-Tiny + Encoder-Decoder) for manipulated/face-swapped videos.
* **Full-Frame AI Detector (`truthvision_ml/ai_detector.py`):** Pretrained SigLIP2 classifier for full-frame AI-generated video detection, including videos without faces.
* **Inference Entry Point (`truthvision_ml/inference.py`):** Loads artifacts once on CPU and exposes `predict_video(video_path)`.
* **HTTP API (`app.py`):** FastAPI endpoint for frontend uploads and a lightweight health check.

## Setup

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Download the model files into `artifacts/` (large model binaries are excluded from Git):
   * `artifacts/genconvit_ed_inference.pth` — [GenConViT weights](https://huggingface.co/Deressa/GenConViT/resolve/main/genconvit_ed_inference.pth)
   * `artifacts/face_detection_yunet_2023mar.onnx` — [YuNet face detector](https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx)
   * `artifacts/siglip2_ai_detector/model.safetensors` and its model config/processor files — from [SigLIP2 detector](https://huggingface.co/prithivMLmods/AI-vs-Deepfake-vs-Real-Siglip2)

## Run the API

From `src/AI_model_Backend/`:

```bash
python -m venv .venv
# Linux/macOS
source .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

The frontend's Vite development server proxies `/api` to `http://localhost:8000`. Start it separately with `cd frontend && npm install && npm run dev`. The API supports:

* `GET /api/health` — liveness check (`{"status":"ok"}`).
* `POST /api/analyze` — multipart upload using the form field `video`; returns the prediction, confidence, probabilities, model version, and diagnostics consumed by the frontend.

OpenAPI docs are available at `http://localhost:8000/docs`. Uploads are limited to 15 MB by default and temporary files are removed after inference. Configure `TRUTHVISION_MAX_UPLOAD_MB` to change the limit and `TRUTHVISION_CORS_ORIGINS` to set comma-separated allowed browser origins (defaults to localhost:5173 and 127.0.0.1:5173). Set `VITE_API_BASE_URL` in the frontend when the API is hosted at a different origin; otherwise Vite's `/api` proxy is used in development.

## CLI

```bash
python main.py path/to/video.mp4
```

## Python integration

```python
from truthvision_ml import predict_video

result = predict_video("path/to/video.mp4")
```
