# TruthVision — AI/ML Video Authenticity Backend

Universal deepfake and AI-generated video detection pipeline built in Python and PyTorch for CPU inference.

## Architecture

* **Frame Extraction (`truthvision_ml/frame_extractor.py`):** Uniformly samples `64` RGB frames across any input video using OpenCV.
* **Face Detection (`truthvision_ml/face_detector.py`):** Uses OpenCV YuNet (`face_detection_yunet_2023mar.onnx`) to locate and crop faces (`224×224`).
* **Face Deepfake Detector (`truthvision_ml/model.py`):** Pretrained `GenConViT-ED` (ConvNeXt-Tiny + Encoder-Decoder) for manipulated/face-swapped videos.
* **Full-Frame AI Detector (`truthvision_ml/ai_detector.py`):** Pretrained `SiglipForImageClassification` (`AI-vs-Deepfake-vs-Real-Siglip2`, Apache-2.0) for full-frame AI-generated scenes, including videos without faces.
* **Inference Entry Point (`truthvision_ml/inference.py`):** Loads artifacts once on CPU and exposes `predict_video(video_path)`.

## Setup

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Download the three pretrained model binaries into `artifacts/` (excluded from Git):
   * `artifacts/genconvit_ed_inference.pth` — from `https://huggingface.co/Deressa/GenConViT/resolve/main/genconvit_ed_inference.pth`
   * `artifacts/face_detection_yunet_2023mar.onnx` — from `https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx`
   * `artifacts/siglip2_ai_detector/model.safetensors` — from `https://huggingface.co/prithivMLmods/AI-vs-Deepfake-vs-Real-Siglip2/resolve/main/model.safetensors`

## Usage

### CLI
```bash
python main.py path/to/video.mp4
```

### Python / FastAPI Integration
```python
from truthvision_ml import predict_video

result = predict_video("path/to/video.mp4")
```
