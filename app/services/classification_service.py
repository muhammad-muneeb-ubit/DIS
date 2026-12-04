import json
from google import genai
from google.genai import types
from app.config import settings

client = genai.Client(api_key=settings.gemini_api_key)


def classify_document(document_text: str) -> dict:

    if not document_text.strip():
        raise ValueError("Document contains no extractable text.")

    prompt = f"""
You are a business document classification system.

Classify the following document into exactly one category:

- invoice
- resume
- contract
- financial_report
- other

Return JSON only, using this structure:

{{
    "documentCategory": "category_name",
    "confidence": 0.95,
    "reason": "Brief explanation"
}}

Do not invent information.
If the document does not clearly match a category, use "other".

Document content:
{document_text[:1000]}
"""

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )

    result = json.loads(response.text)

    allowed_categories = {
        "invoice",
        "resume",
        "contract",
        "financial_report",
        "other"
    }

    if result.get("documentCategory") not in allowed_categories:
        raise ValueError("Gemini returned an invalid category.")

    return result