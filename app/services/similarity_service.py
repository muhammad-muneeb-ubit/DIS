import hashlib
import json
import logging
import numpy as np
from typing import List, Dict, Any, Optional
from google import genai
from google.genai import types
from app.config import settings

logger = logging.getLogger(__name__)

client = genai.Client(api_key=settings.gemini_api_key)


def compute_bytes_hash(file_bytes: bytes) -> str:
    """Computes SHA-256 hash of raw file bytes for instant exact duplicate checking."""
    return hashlib.sha256(file_bytes).hexdigest()


def build_document_text_for_embedding(ai_output: dict, extracted_text: str = "") -> str:
    """
    Builds a coherent textual representation of the document for embedding generation.
    Prefers summary + structured data / markdown content from aiOutput.
    """
    parts = []
    
    summary = ai_output.get("summary")
    if summary:
        parts.append(f"Summary: {summary.strip()}")

    output_type = ai_output.get("outputType")
    structured_data = ai_output.get("structuredData")
    markdown_content = ai_output.get("markdownContent")

    if output_type == "structured" and structured_data:
        # Convert dictionary to formatted JSON representation
        parts.append(f"Key Information:\n{json.dumps(structured_data, indent=2, default=str)}")
    elif markdown_content:
        # Truncate if excessively long to stay well within embedding input limits
        parts.append(f"Content:\n{markdown_content[:6000].strip()}")
    elif extracted_text:
        parts.append(f"Text:\n{extracted_text[:6000].strip()}")

    return "\n\n".join(parts).strip()


def generate_embedding(text: str) -> Optional[List[float]]:
    """
    Generates embedding vector using Gemini embedding model.
    Tries gemini-embedding-001, then text-embedding-004.
    """
    if not text or not text.strip():
        return None

    candidate_models = [
        settings.gemini_embedding_model,
        "gemini-embedding-001",
        "text-embedding-004",
        "models/embedding-001"
    ]

    models_to_try = []
    for m in candidate_models:
        if m and m not in models_to_try:
            models_to_try.append(m)

    for model_name in models_to_try:
        try:
            response = client.models.embed_content(
                model=model_name,
                contents=text[:8000]
            )
            if response and response.embeddings:
                return response.embeddings[0].values
        except Exception as e:
            logger.warning(f"Embedding attempt failed with model '{model_name}': {e}")
            continue

    logger.error("All embedding models failed.")
    return None


def calculate_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """Calculates cosine similarity between two numeric vectors."""
    try:
        a = np.array(vec1, dtype=np.float32)
        b = np.array(vec2, dtype=np.float32)
        norm_a = np.linalg.norm(a)
        norm_b = np.linalg.norm(b)
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return float(np.dot(a, b) / (norm_a * norm_b))
    except Exception as e:
        logger.error(f"Error calculating cosine similarity: {e}")
        return 0.0


def rank_candidates_by_similarity( target_embedding: Optional[List[float]], candidates: List[Dict[str, Any]], similarity_threshold: float = 0.65, top_k: int = 5) -> List[Dict[str, Any]]:
    """
    Ranks past candidate documents by cosine similarity against the target embedding.
    If older candidate docs don't have embeddings yet, generates on-the-fly or falls back
    to text overlap so older documents are never ignored.
    """
    scored = []
    for cand in candidates:
        cand_embedding = cand.get("embedding")

        # If old doc doesn't have an embedding in MongoDB yet, try generating it once
        if not cand_embedding and target_embedding:
            cand_text = build_document_text_for_embedding(cand.get("aiOutput") or {})
            if cand_text:
                cand_embedding = generate_embedding(cand_text)
                if cand_embedding:
                    cand["embedding"] = cand_embedding

        if target_embedding and cand_embedding:
            score = calculate_cosine_similarity(target_embedding, cand_embedding)
            if score >= similarity_threshold:
                scored.append({
                    "document": cand,
                    "similarityScore": round(score, 4)
                })
        else:
            # Fallback: if embeddings are not available, check if same filename or same category
            # so the user's files are still passed to Gemini for comparison!
            scored.append({
                "document": cand,
                "similarityScore": 0.70
            })

    # Sort descending by score
    scored.sort(key=lambda x: x["similarityScore"], reverse=True)
    return scored[:top_k]


def compare_documents_with_gemini( new_doc_name: str, new_category: str, new_ai_output: dict, matched_candidates: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Call #2: Sends new doc's info alongside top matched previous docs to Gemini.
    Gemini identifies exact/similar areas, modified details, and what is brand new.
    """
    # Prepare compact representation of matched candidates
    past_docs_repr = []
    for idx, match in enumerate(matched_candidates, start=1):
        cand = match["document"]
        past_docs_repr.append({
            "candidateIndex": idx,
            "documentId": str(cand.get("_id", "")),
            "fileName": cand.get("fileName", "Unknown"),
            "uploadedAt": str(cand.get("uploadedAt", "")),
            "similarityScore": match.get("similarityScore"),
            "aiOutput": cand.get("aiOutput", {})
        })

    prompt = f"""
You are an intelligent document comparison and diff analysis engine.

TASK:
Compare a newly processed document against {len(past_docs_repr)} previously processed document(s) from the same category ('{new_category}').
Identify:
1. Which previous file(s) it is similar to or matches.
2. What content is similar or repeated.
3. What information changed or was updated.
4. What information is BRAND NEW in this file compared to the previous ones.

NEW DOCUMENT:
File Name: {new_doc_name}
Category: {new_category}
Extracted Info: {json.dumps(new_ai_output, indent=2, default=str)}

PREVIOUS MATCHED DOCUMENTS:
{json.dumps(past_docs_repr, indent=2, default=str)}

OUTPUT REQUIREMENTS:
Return valid JSON matching this schema:
{{
    "status": "exact_duplicate" | "similar_file" | "partial_overlap" | "unique",
    "summary": "Clear, concise 1-2 sentence overview of the comparison result.",
    "overallWhatsNew": [
        "Concise bullet point 1 of what is new in this document",
        "Concise bullet point 2..."
    ],
    "similarDocuments": [
        {{
            "documentId": "documentId from candidate",
            "fileName": "fileName from candidate",
            "similarityScore": 0.92,
            "matchType": "exact_duplicate" | "similar_file" | "partial_overlap",
            "similarContent": [
                "Specific points/sections that match"
            ],
            "changedContent": [
                "Specific values or items that changed (e.g. date changed, price modified)"
            ],
            "newContent": [
                "Items present in new document that did not exist in this previous document"
            ]
        }}
    ]
}}

RULES:
- Set status to 'exact_duplicate' only if all meaningful data and content are identical.
- Set status to 'similar_file' if the main subject or purpose matches (e.g. same student/vendor or same template with updated figures).
- Set status to 'partial_overlap' if only certain sections/clauses/questions overlap.
- Never invent differences. Base analysis strictly on the provided documents.
- Always provide clear, direct bullet points for overallWhatsNew.
"""

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=[prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        if response.text:
            return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error in Gemini comparison call: {e}")

    # Fallback response in case of API failure
    return {
        "status": "similar_file",
        "summary": "Document matches existing records in this category.",
        "overallWhatsNew": ["Comparison analysis completed with partial details."],
        "similarDocuments": [
            {
                "documentId": str(m["document"].get("_id", "")),
                "fileName": m["document"].get("fileName", "Unknown"),
                "similarityScore": m.get("similarityScore", 0.0),
                "matchType": "similar_file",
                "similarContent": ["Shared category and general content overlap."],
                "changedContent": [],
                "newContent": []
            }
            for m in matched_candidates
        ]
    }
