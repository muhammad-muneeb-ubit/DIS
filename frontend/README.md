# Document Intelligence System (DIS) — Frontend

A modern, production-grade SaaS dashboard for **Document Intelligence System (DIS)** built with React, Vite, Tailwind CSS, Lucide React, and Axios. Designed following clean UI/UX principles inspired by Stripe and Linear.

---

## 1. Features

- **Document Upload Pipeline**:
  - Drag-and-drop and manual file selector.
  - Client-side validation for file formats (PDF, DOCX, XLSX, CSV, TXT, JPG, JPEG, PNG) and file size constraints (5MB – 20MB).
  - Real-time upload progress indicator via Axios `onUploadProgress`.
  - Automatic navigation to live processing view upon upload.

- **AI Classification & Extraction Visualization**:
  - **Live Status Polling**: Automatically polls `GET /documents/{document_id}` during `uploaded` and `processing` states with cycle counts and spinners, stopping once `completed` or `failed`.
  - **Executive Summary Card**: Highlights Gemini AI-generated summaries.
  - **Structured Data Viewer**: Renders classified business entities (`invoice`, `resume`, `contract`, `financial_report`):
    - Humanized, readable field labels.
    - Formatted nested entity blocks (e.g. Vendor, Client).
    - Responsive tables for arrays of objects (e.g. line items, education, key metrics).
    - Modern tag badges for arrays of primitives (e.g. skills, languages).
    - Collapsible Raw JSON viewer and one-click JSON clipboard copy.
  - **Markdown Document Viewer**: Renders `other` category unstructured analysis using React Markdown with styled headings, blockquotes, tables, bullet lists, and code blocks.
  - **Error & Failure Guidance**: Clear user-friendly alert with retry options for failed documents.

- **Dashboard & Documents Management**:
  - Metric statistic cards: Total Documents, Completed, Processing, Failed.
  - Recent Documents table with status badges and category chips.
  - Search, Category filter, and Status filter.
  - Dual Mode Support: Inspect real live session uploads or toggle realistic sample preview data across all 5 AI categories.
  - Clear architectural callouts detailing missing backend endpoints.

- **Settings & Telemetry**:
  - Live backend health check tool (`GET /health`) with status ping and latency detection.
  - Supported file formats and size limit reference table.
  - Complete backend API contract documentation.

---

## 2. Technology Stack

- **Framework**: React 18
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3 with custom brand palettes & typography
- **Routing**: React Router DOM 6
- **HTTP Client**: Axios with centralized request/response interceptors
- **Icons**: Lucide React
- **Markdown Renderer**: React Markdown

---

## 3. Getting Started

### Prerequisites

- Node.js (v18.0.0 or higher recommended)
- npm or pnpm

### Installation

From the `frontend` directory:

```bash
cd frontend
npm install
```

### Running the Development Server

```bash
npm run dev
```

The application will be accessible at: `http://localhost:5173`

### Building for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 4. Environment Variables

Create or update `.env` in the `frontend/` directory:

```env
# URL where your FastAPI backend is running
VITE_API_BASE_URL=http://localhost:8000
```

---

## 5. Backend Integration Summary

### Implemented & Integrated Endpoints

| Method | Endpoint | Purpose | Status | Frontend Integration |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/documents/upload` | Uploads document (multipart/form-data with `file`) | **Active & Integrated** | `Upload.jsx` (Drag & drop, progress bar) |
| `GET` | `/documents/{document_id}` | Retrieves document metadata, AI category, and output | **Active & Integrated** | `DocumentDetails.jsx` (Auto-polling, Structured + Markdown viewers) |
| `GET` | `/documents` | Lists and paginates documents with filters | **Active & Integrated** | `Dashboard.jsx` & `Documents.jsx` (Search, Category & Status filters) |
| `GET` | `/health` | Server health check for telemetry | **Active & Integrated** | `Settings.jsx` (Interactive ping tool) |

---

### Important Backend CORS Note

To ensure the browser can reach `http://localhost:8000` from `http://localhost:5173`, add FastAPI's `CORSMiddleware` in `app/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```
