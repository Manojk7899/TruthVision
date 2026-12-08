# TruthVision — AI/ML Video Authenticity Backend

Universal deepfake and AI-generated video detection pipeline built in Python and PyTorch for CPU inference.

## Architecture

* **Frame Extraction (`truthvision_ml/frame_extractor.py`):** Uniformly samples `64` RGB frames across any input video using OpenCV.
* **Face Detection (`truthvision_ml/face_detector.py`):** Uses OpenCV YuNet (`face_detection_yunet_2023mar.onnx`) to locate and crop faces (`224×224`).
* **Face Deepfake Detector (`truthvision_ml/model.py`):** Pretrained `GenConViT-ED` (ConvNeXt-Tiny + Encoder-Decoder) for manipulated/face-swapped videos.
* **Full-Frame AI Detector (`truthvision_ml/ai_detector.py`):** Pretrained SigLIP2 classifier for full-frame AI-generated video detection, including videos without faces.
* **Inference Entry Point (`truthvision_ml/inference.py`):** Loads artifacts once on CPU and exposes `predict_video(video_path)`.
* **HTTP API (`app.py`):** FastAPI endpoint for frontend uploads and a lightweight health check.
* **Streamlit UI (`../../streamlit_app.py`):** Standalone browser app for uploading and analyzing videos.

## Model files required

The model binaries are excluded from Git, so the inference app needs them available in `src/AI_model_Backend/artifacts/`:

* `artifacts/genconvit_ed_inference.pth` — [GenConViT weights](https://huggingface.co/Deressa/GenConViT/resolve/main/genconvit_ed_inference.pth)
* `artifacts/face_detection_yunet_2023mar.onnx` — [YuNet face detector](https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx)
* `artifacts/siglip2_ai_detector/` — model weights and configuration/processor files from [the SigLIP2 detector](https://huggingface.co/prithivMLmods/AI-vs-Deepfake-vs-Real-Siglip2)

On Streamlit Community Cloud, provide these files in the deployed app's filesystem at that path (or adapt `DEFAULT_ARTIFACTS_DIR` in `truthvision_ml/inference.py` to a secure persistent download location). Do not commit large model files or secrets to the repository.

## Run with Streamlit

From the repository root:

```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```

For Streamlit Community Cloud, select this repository and the `tobiedit` branch, set the main file to `streamlit_app.py`, and use the root `requirements.txt`. Set `TRUTHVISION_MAX_UPLOAD_MB` to change the default 15 MB upload limit if needed.

## Run the FastAPI service

From `src/AI_model_Backend/`:

```bash
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

The API supports `GET /api/health` and multipart `POST /api/analyze` (field name `video`). OpenAPI docs are at `http://localhost:8000/docs`.

## CLI

```bash
cd src/AI_model_Backend
python main.py path/to/video.mp4
```

## Python integration

```python
from truthvision_ml import predict_video

result = predict_video("path/to/video.mp4")
```
