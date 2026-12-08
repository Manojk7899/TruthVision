"""Streamlit UI for the TruthVision video authenticity detector."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

import streamlit as st

BACKEND_DIR = Path(__file__).resolve().parent / "src" / "AI_model_Backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from truthvision_ml import get_inference_engine  # noqa: E402

MAX_UPLOAD_MB = int(os.getenv("TRUTHVISION_MAX_UPLOAD_MB", "15"))
ALLOWED_EXTENSIONS = ["mp4", "mov", "avi", "webm"]

st.set_page_config(
    page_title="TruthVision Video Check",
    page_icon="🔎",
    layout="centered",
)

st.title("🔎 TruthVision")
st.subheader("Check a video for signs of manipulation or AI generation")
st.write(
    "Upload an MP4, MOV, AVI, or WebM video to analyze it with the TruthVision model."
)
st.info(
    "This automated result is an estimate, not proof. Consider the source and context "
    "of a video before drawing conclusions."
)


@st.cache_resource(show_spinner="Loading the video detection models…")
def load_engine():
    """Keep the CPU models loaded between Streamlit reruns."""
    return get_inference_engine()


uploaded_video = st.file_uploader(
    "Choose a video",
    type=ALLOWED_EXTENSIONS,
    help=f"Maximum upload size: {MAX_UPLOAD_MB} MB.",
)

if uploaded_video is not None:
    file_size = uploaded_video.size
    if file_size > MAX_UPLOAD_MB * 1024 * 1024:
        st.error(f"The file exceeds the {MAX_UPLOAD_MB} MB limit. Choose a smaller video.")
        st.stop()

    st.video(uploaded_video)
    st.caption(f"{uploaded_video.name} · {file_size / (1024 * 1024):.2f} MB")

    if st.button("Analyze video", type="primary", use_container_width=True):
        suffix = Path(uploaded_video.name).suffix.lower()
        temp_path: str | None = None
        try:
            with tempfile.NamedTemporaryFile(
                prefix="truthvision-", suffix=suffix, delete=False
            ) as temp_file:
                temp_file.write(uploaded_video.getbuffer())
                temp_path = temp_file.name

            with st.spinner("Analyzing video frames. This may take a few minutes on CPU…"):
                result = load_engine().predict(temp_path, verbose=False)

            is_fake = result["prediction"] == "FAKE"
            if is_fake:
                st.error("⚠️ The detector found signs consistent with a manipulated or AI-generated video.")
            else:
                st.success("The detector found signs more consistent with a real video.")

            confidence = float(result["confidence"])
            fake_probability = float(result["probabilities"]["fake"])
            real_probability = float(result["probabilities"]["real"])
            first, second, third = st.columns(3)
            first.metric("Prediction", result["prediction"])
            second.metric("Confidence", f"{confidence:.1%}")
            third.metric("Model version", result.get("model_version", "unknown"))

            st.markdown("#### Class probabilities")
            st.bar_chart(
                {
                    "Probability": {
                        "Fake / AI-generated": fake_probability,
                        "Real": real_probability,
                    }
                },
                y="Probability",
                color="#d62728" if is_fake else "#2e8b57",
            )

            diagnostics = result.get("diagnostics", {})
            st.markdown("#### Diagnostics")
            st.write(
                {
                    "Frames sampled": diagnostics.get("sampled_frames", 0),
                    "Faces detected": diagnostics.get("faces_detected", 0),
                    "Detector used": diagnostics.get("detector_used", "unknown"),
                }
            )
            with st.expander("View complete model response"):
                st.json(result)
        except FileNotFoundError as exc:
            st.error(
                "A required model artifact is missing. Add the model files listed in "
                "`src/AI_model_Backend/README.md` to "
                "`src/AI_model_Backend/artifacts/`, then redeploy."
            )
            st.caption(str(exc))
        except Exception as exc:
            st.error("Video analysis failed. Check the model artifacts and try another video.")
            st.exception(exc)
        finally:
            if temp_path:
                try:
                    os.unlink(temp_path)
                except FileNotFoundError:
                    pass
