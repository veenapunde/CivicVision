import base64
import os
import requests
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

router = APIRouter(prefix="/api/image", tags=["Image Analysis"])

HF_API_URL = "https://router.huggingface.co/hf-inference/models/openai/clip-vit-base-patch32"
HF_TOKEN = os.getenv("HF_TOKEN", "")

DEFAULT_CATEGORIES = [
    "pothole on road",
    "garbage dump and litter",
    "broken streetlight",
    "water leakage or flooding",
    "damaged footpath or infrastructure",
]


@router.post("/analyze")
async def analyze_civic_image(
    file: UploadFile = File(...),
    labels: str = Form(default=",".join(DEFAULT_CATEGORIES)),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    image_bytes = await file.read()
    candidate_labels = [label.strip() for label in labels.split(",") if label.strip()]

    # If no Hugging Face token is configured yet, return a valid mock response
    # so your React frontend can connect and test immediately without crashing.
    if not HF_TOKEN:
        return {
            "filename": file.filename,
            "top_category": candidate_labels[0] if candidate_labels else "general civic issue",
            "confidence": 0.92,
            "predictions": [
                {"label": label, "score": round(0.92 - (i * 0.15), 2)}
                for i, label in enumerate(candidate_labels[:3])
            ],
            "note": "Running in fallback mode. Set HF_TOKEN environment variable for live CLIP inference.",
        }

    headers = {
        "Authorization": f"Bearer {HF_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "inputs": base64.b64encode(image_bytes).decode("utf-8"),
        "parameters": {"candidate_labels": candidate_labels},
    }

    try:
        response = requests.post(HF_API_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        results = response.json()
    except requests.RequestException as exc:
        raise HTTPException(status_code=502, detail=f"Image inference API error: {str(exc)}")

    if not results or not isinstance(results, list):
        raise HTTPException(status_code=500, detail="Unexpected response from classification model.")

    top_match = results[0]
    return {
        "filename": file.filename,
        "top_category": top_match.get("label"),
        "confidence": round(top_match.get("score", 0.0), 4),
        "predictions": results,
    }