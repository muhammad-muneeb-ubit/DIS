import json
from google import genai
from google.genai import types
from app.config import settings
import logging

logger = logging.getLogger(__name__)

client = genai.Client(api_key= settings.gemini_api_key)


def classify_document(document_text: str= "", image_bytes: bytes | None = None, mime_type: str | None = None) -> dict:

    # if not document_text.strip():
    #     raise ValueError("Document contains no extractable text.")
    if not document_text.strip() and not image_bytes:
        raise ValueError("No document content provided.")

    if image_bytes and mime_type not in {"image/jpeg", "image/png"}:
        raise ValueError("Unsupported image MIME type.")

    prompt = f"""
            You are an intelligent document analysis system.

            Your task is to classify, understand, summarize, and extract
            useful information from the supplied document.

            DOCUMENT CLASSIFICATION

            Classify the document into exactly one category:

            - invoice
            - resume
            - contract
            - financial_report
            - other

            CONTENT ANALYSIS

            For every document:

            1. Generate a concise but informative summary.
            2. Identify the important information in the document.
            3. Never invent information or assume missing values.

            OUTPUT RULES

            For invoice, resume, contract, and financial_report:

            - Generate structured JSON data.
            - Extract relevant fields according to the document category.
            - Include only information supported by the document.
            - Use null for important fields that are missing, where appropriate.
            - Use arrays for multiple items, skills, clauses, transactions, etc.
            - Do not force unrelated information into predefined fields.

            For other:

            - Set outputType to "markdown".
            - Set structuredData to null.
            - Generate detailed, meaningful Markdown content.
            - Use appropriate headings, paragraphs, bullet lists and tables.
            - Include the document's important information and key takeaways.
            - Make the content suitable for rendering on a dashboard.

            RETURN JSON ONLY using this exact outer structure:

            {{
                "documentCategory": "category_name",
                "confidence": 0.95,
                "reason": "Brief classification explanation",
                "aiOutput": {{
                    "summary": "Short document summary",
                    "outputType": "structured",
                    "structuredData": {{
                        "relevantField": "extracted value"
                    }},
                    "markdownContent": null
                }}
            }}

            For category "other", use this structure instead:

            {{
                "documentCategory": "other",
                "confidence": 0.95,
                "reason": "Brief classification explanation",
                "aiOutput": {{
                    "summary": "Short document summary",
                    "outputType": "markdown",
                    "structuredData": null,
                    "markdownContent": "# Document Title\\n\\nDetailed Markdown content"
                }}
            }}

            IMPORTANT:

            - Return valid JSON only.
            - Do not include Markdown code fences around the JSON.
            - The summary must be provided for every document.
            - Structured documents must use outputType "structured".
            - Other documents must use outputType "markdown".
            - Do not invent facts, amounts, dates, names, or other values.
            - If the document does not clearly match a recognized category, use "other".

            DOCUMENT CONTENT:

                {document_text if document_text.strip() else "Analyze the attached image. Read all visible text and understand its layout, tables, and relevant information."}
            """

    # response = client.models.generate_content(
    #     # model="gemini-3.1-flash-lite",
    #     model="gemini-3.6-flash",
    #     contents=prompt,
    #     config=types.GenerateContentConfig(
    #         response_mime_type="application/json"
    #     )
    # )
    
    contents = [prompt]

    if image_bytes:
        image_part = types.Part.from_bytes(
            data=image_bytes,
            mime_type=mime_type
        )
        contents.append(image_part)

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=contents,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    result = json.loads(response.text)

    allowed_categories = {
        "invoice",
        "resume",
        "contract",
        "financial_report",
        "other"
    }

    category = result.get("documentCategory")

    if category not in allowed_categories:
        raise ValueError("Gemini returned an invalid category.")

    ai_output = result.get("aiOutput")

    if not isinstance(ai_output, dict):
        raise ValueError("Gemini returned an invalid AI output.")

    if not isinstance(ai_output.get("summary"), str) or not ai_output["summary"].strip():
        raise ValueError("Gemini did not return a valid summary.")

    output_type = ai_output.get("outputType")

    if category == "other":
        if output_type != "markdown":
            raise ValueError("Expected Markdown output for other documents.")

        if not isinstance(ai_output.get("markdownContent"), str):
            raise ValueError("Gemini did not return valid Markdown content.")

        if ai_output.get("structuredData") is not None:
            raise ValueError("Structured data must be null for other documents.")

    else:
        if output_type != "structured":
            raise ValueError("Expected structured output for recognized documents.")

        if not isinstance(ai_output.get("structuredData"), dict):
            raise ValueError("Gemini did not return valid structured data.")

        if ai_output.get("markdownContent") is not None:
            raise ValueError("Markdown content must be null for structured documents.")

    confidence = result.get("confidence")

    if not isinstance(confidence, (int, float)) or not 0 <= confidence <= 1:
        raise ValueError("Gemini returned an invalid confidence score.")

    if not isinstance(result.get("reason"), str):
        raise ValueError("Gemini returned an invalid classification reason.")

    return result
