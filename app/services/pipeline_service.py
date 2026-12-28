import logging
import datetime
from bson import ObjectId
from app.database import ( update_document_status, update_document_classification, documents_collection, find_document_by_hash, get_category_documents_for_similarity, update_document_similarity_and_embedding)
from app.services.extraction_service import extract_document_from_storage
from app.services.classification_service import classify_document
from app.services.storage_service import download_file_bytes
from app.services.similarity_service import ( compute_bytes_hash, build_document_text_for_embedding, generate_embedding, rank_candidates_by_similarity, compare_documents_with_gemini)

logger = logging.getLogger(__name__)

def process_document(document_id: str, object_key: str) -> dict:

    try:
        updated = update_document_status(
            document_id=document_id,
            status="processing"
        )

        if not updated:
            raise ValueError("Document not found.")

        document = documents_collection.find_one(
            {"_id": ObjectId(document_id)}
        )

        if not document:
            raise ValueError("Document not found in MongoDB.")

        file_type = document.get("fileType", "").lower()
        mime_type = document.get("mimeType")
        file_name = document.get("fileName", "Document")

        raw_file_bytes = download_file_bytes(object_key)
        file_hash = compute_bytes_hash(raw_file_bytes) if raw_file_bytes else None
        extracted_text = ""

        if file_type in {"jpg", "jpeg", "png"}:
            classification = classify_document(
                image_bytes=raw_file_bytes,
                mime_type=mime_type
            )
        else:
            extracted_text = extract_document_from_storage(object_key)

            if not extracted_text.strip():
                raise ValueError("No readable text found in document.")

            logger.info("Starting classification LLM call")
            classification = classify_document(extracted_text)

        saved = update_document_classification(
            document_id=document_id,
            classification=classification
        )

        if not saved:
            raise ValueError("Could not save classification.")


        category = classification.get("documentCategory")
        ai_output = classification.get("aiOutput", {})
        similarity_analysis = None

        text_for_embedding = build_document_text_for_embedding(ai_output, extracted_text)
        embedding = generate_embedding(text_for_embedding)

        # duplicate Check 
        exact_match = find_document_by_hash(file_hash, exclude_id=document_id) if file_hash else None
        if exact_match:
            logger.info(f"Exact duplicate match found for doc {document_id}: matches {exact_match['_id']}")
            similarity_analysis = {
                "status": "exact_duplicate",
                "summary": f"This document is an exact duplicate of previously processed file '{exact_match.get('fileName', 'Unknown')}'.",
                "overallWhatsNew": ["No new content detected. File is identical to an earlier upload."],
                "similarDocuments": [
                    {
                        "documentId": str(exact_match["_id"]),
                        "fileName": exact_match.get("fileName", "Unknown"),
                        "similarityScore": 1.0,
                        "matchType": "exact_duplicate",
                        "similarContent": ["All content and data fields are identical."],
                        "changedContent": [],
                        "newContent": []
                    }
                ]
            }
        else:
            # similarity  check
            candidate_docs = get_category_documents_for_similarity( category=category, exclude_id=document_id, limit=30)

            if not candidate_docs:
                similarity_analysis = {
                    "status": "unique",
                    "summary": f"First document processed in the '{category}' category. No previous documents to compare against.",
                    "overallWhatsNew": ["All content is new to the system."],
                    "similarDocuments": []
                }
            elif embedding:
                # check cosine similarity
                matched_candidates = rank_candidates_by_similarity(
                    target_embedding=embedding,
                    candidates=candidate_docs,
                    similarity_threshold=0.65,
                    top_k=3
                )

                if not matched_candidates:
                    similarity_analysis = {
                        "status": "unique",
                        "summary": f"No similar documents found in '{category}'. Content appears unique.",
                        "overallWhatsNew": ["All content in this document appears new."],
                        "similarDocuments": []
                    }
                else:
                    logger.info(f"Found {len(matched_candidates)} similar docs for {document_id}. Running Gemini diff call.")
                    similarity_analysis = compare_documents_with_gemini(
                        new_doc_name=file_name,
                        new_category=category,
                        new_ai_output=ai_output,
                        matched_candidates=matched_candidates
                    )
            else:
                similarity_analysis = {
                    "status": "unique",
                    "summary": "Similarity analysis skipped embedding step.",
                    "overallWhatsNew": [],
                    "similarDocuments": []
                }

        update_document_similarity_and_embedding(
            document_id=document_id,
            file_hash=file_hash,
            embedding=embedding,
            similarity_analysis=similarity_analysis
        )

        update_document_status(
            document_id=document_id,
            status="completed"
        )

        return {
            "success": True,
            "documentId": document_id,
            "classification": classification,
            "similarityAnalysis": similarity_analysis,
            "processingStatus": "completed"
        }


    except Exception as error:

        logger.exception("Document processing failed.")

        try:
            update_document_status(
                document_id=document_id,
                status="failed",
                error_message=str(error)
            )
        except Exception:
            logger.exception("Could not update document failure status.")

        raise