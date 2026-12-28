# Document Intelligence System — Updates & Similarity Feature Documentation

## 1. Project Overview & Architectural Flow

The **Document Intelligence System (DIS)** is an end-to-end intelligent document processing application built with **FastAPI**, **MongoDB Atlas**, **Cloudflare R2**, **Google Gemini**, and a **React (Vite + Tailwind CSS)** frontend.

### Complete End-to-End Workflow

```
[User Upload (Frontend)]
         │
         ▼
[1. Upload & Validation] (FastAPI: /documents/upload or /upload-multiple)
  ├── Synchronous validation: file extension, MIME type, magic-bytes/structure (PDF, Word, Excel, CSV, Images)
  ├── Uploads raw binary to Cloudflare R2 object storage
  ├── Creates MongoDB record with status: 'uploaded'
  └── Dispatches background processing job (BackgroundTasks)
         │
         ▼
[2. Background Processing Pipeline] (app/services/pipeline_service.py)
  ├── Sets status: 'processing'
  ├── Computes SHA-256 byte-level fileHash
  ├── Text Extraction / Multimodal Parsing:
  │     ├── Documents (PDF, DOCX, XLSX, CSV, TXT): Extracted via PyMuPDF, python-docx, openpyxl, etc.
  │     └── Images (JPG, JPEG, PNG): Streamed directly as raw bytes to Gemini multimodal
  │
  ├── Call #1: Gemini Classification & Extraction (app/services/classification_service.py)
  │     ├── Classifies document into category: invoice, resume, contract, financial_report, other
  │     ├── Computes confidence score and reasoning
  │     └── Generates aiOutput (summary + structuredData or markdownContent)
  │
  ├── Step 3A: Instant Exact Duplicate Check (SHA-256)
  │     └── Checks MongoDB for identical fileHash.
  │         If matched: Flags as 'exact_duplicate', 100% similarity score, skips further LLM calls.
  │
  ├── Step 3B: Vector Embedding Generation (app/services/similarity_service.py)
  │     ├── Constructs normalized semantic document text from summary + key data
  │     └── Generates dense vector embedding using Gemini embedding model (`gemini-embedding-001`)
  │
  ├── Step 3C: Category-Scoped Cosine Similarity Search
  │     ├── Queries completed documents in MongoDB sharing the same documentCategory
  │     ├── Computes cosine similarity via NumPy against existing embeddings (threshold ≥ 0.65)
  │     ├── If candidates missing embeddings, generates them on-the-fly to prevent skipping
  │     └── Shortlists Top-K candidate matches
  │
  ├── Call #2: Gemini Diff & "What's New" Analysis (Only if matches found)
  │     ├── Compares new document against matched candidate DB records
  │     └── Extracts structured diff:
  │           • status: exact_duplicate | similar_file | partial_overlap | unique
  │           • overallWhatsNew: bulleted list of new content/sections
  │           • similarDocuments: matched file info, similarityScore, similarContent, changedContent, newContent
  │
  └── Step 3D: Persistence & Finalization
        ├── Updates MongoDB with: fileHash, embedding vector, and similarityAnalysis object
        └── Sets processingStatus: 'completed'
         │
         ▼
[3. Client Presentation & Live Polling] (React Frontend)
  ├── Polling hook auto-syncs processing state every 2.5s
  ├── Table Views (Dashboard & Documents): Color-coded SimilarityBadge (Duplicate, Similar %, Partial, Unique)
  └── Document Details Page:
        ├── Executive Summary & Category Badges
        ├── Interactive SimilarityReportCard ("What's New in This File" + Matched Documents Diff)
        └── Structured Data Tables or Markdown Viewer
```

---

## 2. Detailed Summary of All Changes

### Backend Changes

#### 1. Configuration (`app/config.py`)
- Added `gemini_embedding_model: str = "gemini-embedding-001"`.
- Configured default Gemini model to `gemini-2.5-flash-lite`.

#### 2. Similarity & Embedding Engine (`app/services/similarity_service.py`) — *New Service*
- **`compute_bytes_hash(file_bytes)`**: Generates SHA-256 hash of raw file bytes for instant exact-duplicate detection (zero latency, zero API calls).
- **`build_document_text_for_embedding(ai_output, extracted_text)`**: Combines summary, structured keys/values, and markdown text into a clean semantic payload for embedding generation.
- **`generate_embedding(text)`**: Uses the Google GenAI SDK with graceful multi-model fallback (`gemini-embedding-001`, `text-embedding-004`, `models/embedding-001`).
- **`calculate_cosine_similarity(vec1, vec2)`**: High-performance vector dot-product and norm calculation using NumPy.
- **`rank_candidates_by_similarity(...)`**: Ranks past category documents by cosine similarity score. Includes on-the-fly embedding generation for legacy documents so older records are never skipped.
- **`compare_documents_with_gemini(...)`**: Gemini Call #2 using structured JSON schema to generate itemized bullet points of:
  - Similar / identical sections
  - Changed / updated values (dates, amounts, numbers, terms)
  - What is brand new in the document

#### 3. Database Layer (`app/database.py`)
- **`find_document_by_hash(file_hash, exclude_id)`**: Finds existing records matching file hash.
- **`get_category_documents_for_similarity(category, exclude_id, limit)`**: Queries completed documents filtered by category and sorted by upload date.
- **`update_document_similarity_and_embedding(document_id, file_hash, embedding, similarity_analysis)`**: Persists the hash, vector embedding list, and similarity report into MongoDB.

#### 4. Pipeline Integration (`app/services/pipeline_service.py`)
- Downloads file bytes early to compute `fileHash`.
- Runs classification Call #1 as before.
- Executes similarity & novelty workflow:
  1. Instant exact duplicate check.
  2. Document vector embedding generation.
  3. Scoped cosine similarity ranking against past documents.
  4. Gemini diff comparison for matched candidates.
- Always saves vector embeddings and similarity report in MongoDB before marking the job as `completed`.

#### 5. API Endpoints (`app/main.py`)
- **`GET /documents/{document_id}`**: Exposes the complete `similarityAnalysis` payload.
- **`GET /documents`**: Returns lightweight similarity metadata (`similarityStatus`, `highestSimilarityScore`) for table badges.
- **`POST /documents/backfill-vectors`**: Utility endpoint to scan and backfill embeddings and hashes for legacy MongoDB documents.

---

### Frontend Changes

#### 1. Similarity Report Card (`frontend/src/components/documents/SimilarityReportCard.jsx`) — *New Component*
- Rendered on the **Document Details** page (`/documents/:documentId`) upon completion.
- Features:
  - Status pill badge (`Exact Duplicate`, `Similar Document`, `Partial Overlap`, `Unique`).
  - Overall summary banner.
  - **"What's New in This File"** highlighted card with bulleted novelty points.
  - **Matched Prior Documents list** showing match percentage, link to view the past file, and a 3-way breakdown:
    - *Similar / Repeated*
    - *Changes & Updates*
    - *New In Comparison*

#### 2. Similarity Table Badge (`frontend/src/components/documents/SimilarityBadge.jsx`) — *New Component*
- Color-coded badges for fast scanning in table rows:
  - Red / Alert: `Duplicate`
  - Amber / Layers: `Similar (XX%)`
  - Blue / Layers: `Partial Match`
  - Emerald / Sparkles: `Unique`

#### 3. Document Details Page (`frontend/src/pages/DocumentDetails.jsx`)
- Integrated `SimilarityReportCard` directly above the Executive Summary and structured data viewers.

#### 4. Documents List Page (`frontend/src/pages/Documents.jsx`)
- Integrated `SimilarityBadge` into the status column for live document listings.

---

## 3. Data Schema Additions in MongoDB

Each record in the `documents` collection now contains these additional fields:

```json
{
  "_id": "ObjectId(...)",
  "fileName": "Random_Employee_Table.xlsx",
  "fileType": "xlsx",
  "documentCategory": "financial_report",
  "processingStatus": "completed",
  
  "fileHash": "9fa6bb49130fbaa9403fb605a185b1d84d944c9abde4888b82b40972d1f8d218",
  
  "embedding": [
    0.01248,
    -0.03841,
    0.05719
    // ... dense float vector
  ],
  
  "similarityAnalysis": {
    "status": "similar_file",
    "summary": "This document contains an updated employee roster matching the previous Random_Employee_Table.xlsx with 1 new addition.",
    "overallWhatsNew": [
      "Added 1 new employee record: Muneeb (IT Department, Salary: 95,000)."
    ],
    "similarDocuments": [
      {
        "documentId": "6b25355fbbf1b54c84674f50",
        "fileName": "Random_Employee_Table.xlsx",
        "similarityScore": 0.94,
        "matchType": "similar_file",
        "similarContent": [
          "Existing employee records for Alice, Emma, and standard department structures match."
        ],
        "changedContent": [],
        "newContent": [
          "New record for Muneeb in IT department with salary 95,000."
        ]
      }
    ]
  }
}
```
