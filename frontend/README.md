# TruthVision — AI Deepfake Video Detection Frontend (v7)

TruthVision is a React + TypeScript frontend styled with Google's **Material 3 Expressive** design system for deepfake and synthetic video detection. It provides client-side video validation and preview, a staged scanning pipeline, and a results dashboard built around the FastAPI + GenAI backend contract.

## Architecture Overview

```text
User ──▶ Frontend (React + Vite)
              │
              │ POST /api/analyze (multipart/form-data: video)
              ▼
         Python FastAPI Backend
         ├── Video Processing (OpenCV + FFmpeg)
         └── PyTorch Classifier ──▶ REAL / FAKE + confidence + diagnostics
              │
              │ Internal API Request
              ▼
         GenAI Service (Rust Microservice + Gemini API)
              │
              │ Human-readable explanation
              ▼
         FastAPI returns unified JSON ──▶ Frontend Dashboard
```

Do **not** store Gemini or third-party AI API keys in the frontend. Gemini orchestration runs securely behind FastAPI via the GenAI microservice.

## Folder Structure

```text
TruthVision_v7/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── .env.example
├── .gitignore
├── public/
│   ├── truthvision-logo.svg
│   └── truthvision-logo.png
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── config/
    │   └── constants.ts
    ├── styles/
    │   ├── tokens.css
    │   ├── global.css
    │   └── print.css
    ├── types/
    │   └── analysis.ts
    ├── data/
    │   └── sampleResult.ts
    ├── hooks/
    │   ├── useScrollProgress.ts
    │   └── useTheme.ts
    ├── services/
    │   └── api.ts
    ├── utils/
    │   ├── formatters.ts
    │   ├── reportExport.ts
    │   └── videoValidation.ts
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── ExpandableSection.tsx
    │   │   ├── ExpressiveShapes.tsx
    │   │   ├── Input.tsx
    │   │   ├── ProgressIndicator.tsx
    │   │   ├── StatusBadge.tsx
    │   │   ├── Toast.tsx
    │   │   └── index.ts
    │   ├── AIExplanation.tsx
    │   ├── BrandLogo.tsx
    │   ├── ConfidenceScore.tsx
    │   ├── ConfirmModal.tsx
    │   ├── CopyButton.tsx
    │   ├── FloatingUtilities.tsx
    │   ├── Footer.tsx
    │   ├── HeroPreview.tsx
    │   ├── Layout.tsx
    │   ├── LoadingAnimation.tsx
    │   ├── Modal.tsx
    │   ├── Navbar.tsx
    │   ├── VideoPreview.tsx
    │   └── VideoUpload.tsx
    └── pages/
        ├── Home.tsx
        ├── Detect.tsx
        └── Dashboard.tsx
```

## Installation & Local Setup

1. Navigate to the project directory (the folder containing `package.json`):
   ```bash
   cd TruthVision_v7
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Configure environment variables:
   - Linux / macOS:
     ```bash
     cp .env.example .env
     ```
   - Windows PowerShell:
     ```powershell
     Copy-Item .env.example .env
     ```
   Supported environment variables:
   - `VITE_API_BASE_URL`: Base URL for your FastAPI backend (leave empty to use the Vite `/api` proxy to `http://localhost:8000`).
   - `VITE_MAX_VIDEO_SIZE_MB`: Maximum upload limit in MB (defaults to `100`).
   - `VITE_CONTACT_EMAIL`: Support email shown in the footer.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Create and preview a production build:
   ```bash
   npm run build
   npm run preview
   ```

## FastAPI Backend Integration

TruthVision submits uploaded videos as `multipart/form-data` to:

- `POST /api/analyze` (or `${VITE_API_BASE_URL}/api/analyze`)
- Health check probe: `GET /api/health` (if unreachable during frontend-only development, the UI falls back to `src/data/sampleResult.ts`)

### Request (`POST /api/analyze`)
- `video`: Uploaded video file (`MP4`, `MOV`, `AVI`, `WebM`)

### Expected JSON Response

```json
{
  "prediction": "FAKE",
  "confidence": 0.9982,
  "probabilities": {
    "fake": 0.9982,
    "real": 0.0018
  },
  "model_version": "truthvision_genconvit_ed_v1",
  "diagnostics": {
    "sampled_frames": 15,
    "faces_detected": 15
  },
  "ai_explanation": "Detailed multi-paragraph explanation returned by the Gemini microservice...\n\nAdditional context paragraph..."
}
```

#### Response Field Notes
- `prediction`: `"FAKE"` or `"REAL"`.
- `confidence`: Float in `0..1` (e.g. `0.9982` → `99.82%`); values `> 1` are automatically treated as percentages.
- `probabilities`: `{ "fake": number, "real": number }` in `0..1`.
- `model_version`: Identifier string for the active inference model.
- `diagnostics`: `{ "sampled_frames": number, "faces_detected": number }`.
- `ai_explanation` *(also accepts `aiExplanation`, `gemini_explanation`, or `explanation`)*: Either a plain/multi-paragraph string (`\n\n` separated) or `{ "summary": "...", "details": ["...", "..."] }`. If omitted, the frontend synthesizes a grounded breakdown from the numeric prediction fields.
