# Build a Complete Frontend for My Document Intelligence System (DIS)

Act as a senior frontend engineer and UI/UX designer. I want you to build a professional, modern, production-quality frontend for my existing **Document Intelligence System (DIS)**.

Your task is to build the frontend, integrate it with my existing FastAPI backend, and make the application fully functional.

## 1. Project Context

I am building a Document Intelligence System that allows users to:

1. Upload documents.
2. Automatically classify documents using Gemini AI.
3. Extract relevant information and generate summaries.
4. Store original documents in Cloudflare R2.
5. Store document metadata and AI-generated results in MongoDB.
6. View processed documents and their extracted information through a dashboard.

The application follows a one-way workflow:

**Upload → Processing → AI Classification & Extraction → Dashboard**

This is NOT a chatbot application. Do not create a conversational chat interface.

## 2. Technology Stack

Use the following frontend technologies:

- React
- Vite
- JavaScript (prefer JavaScript over TypeScript)
- Tailwind CSS
- React Router DOM
- Axios for API requests
- Lucide React for icons
- React Markdown for rendering AI-generated Markdown content

Use clean, reusable React components and a well-organized folder structure.

Do not introduce unnecessary libraries.

## 3. Design Requirements

Create a modern SaaS-style dashboard with a clean, professional interface.

Design inspiration:
- Linear
- Stripe Dashboard
- Modern AI SaaS platforms

Visual direction:
- Clean and minimal interface.
- Light theme.
- White and subtle gray backgrounds.
- Professional typography.
- Consistent spacing.
- Rounded cards and buttons.
- Subtle borders and shadows.
- Blue or indigo accent color.
- Responsive design for desktop, tablet, and mobile.

Avoid:
- Excessive gradients.
- Overly colorful interfaces.
- Unnecessary animations.
- Cluttered layouts.
- Generic template-looking dashboards.

The application should look like a real commercial document intelligence product.

## 4. Main Dashboard Layout

Create a sidebar navigation with:

- Dashboard
- All Documents
- Upload Document
- Settings

Include:
- Application logo/name: DIS — Document Intelligence System.
- Sidebar navigation icons.
- User profile section (placeholder only).
- Main content area.
- Top header with page title and upload button.

## 5. Dashboard Overview

Create a dashboard overview containing statistic cards:

- Total Documents
- Completed
- Processing
- Failed

Below the statistic cards, include:

- Recent Documents table.
- Document name.
- File type.
- Document category.
- Upload date.
- Processing status.
- Action to view document details.

Use realistic sample data only for the initial UI preview. Clearly separate mock data from real API data. Do not pretend mock data came from the backend.

## 6. Document Upload Page

Create a professional upload interface.

Requirements:

- Drag-and-drop upload area.
- Browse files button.
- Display selected filename.
- Display file size.
- Show file type.
- Allow the user to remove a selected file before uploading.
- Upload button.
- Upload progress indicator where technically available.
- Loading state during upload.
- Success and error notifications.

Supported file formats:

- PDF
- DOCX
- XLSX
- CSV
- TXT
- JPG
- JPEG
- PNG

The frontend should validate file extensions and basic file-size limits before upload.

Initial limits:

- PDF, DOCX, XLSX: 20 MB
- CSV, JPG, JPEG, PNG: 10 MB
- TXT: 5 MB

The backend remains the final authority for file validation.

After a successful upload:
1. Display a success notification.
2. Capture the returned document ID.
3. Navigate to the document details page or show its processing state.
4. Retrieve the document status from the backend.
5. Poll the document retrieval endpoint until processing is completed or failed.

Do not assume the initial upload response contains the final AI output.

## 7. Backend API Integration

My existing backend uses Python and FastAPI.

Base URL should be configurable through:

`VITE_API_BASE_URL`

Example:

`VITE_API_BASE_URL=http://localhost:8000`

### Existing API endpoints

**A. Upload Document**

Method: POST

Endpoint:

`/documents/upload`

Send the file using multipart/form-data with the field name:

`file`

Example successful response:

```json
{
  "success": true,
  "message": "Document uploaded successfully.",
  "data": {
    "documentId": "DOCUMENT_ID",
    "fileName": "invoice.pdf",
    "fileLink": "documents/2026/12/example.pdf",
    "processingStatus": "uploaded"
  }
}
```

**B. Retrieve Document**

Method: GET

Endpoint:

`/documents/{document_id}`

Example completed response:

```json
{
  "success": true,
  "data": {
    "documentId": "DOCUMENT_ID",
    "fileName": "invoice.pdf",
    "fileType": "pdf",
    "fileSize": 1024,
    "documentCategory": "invoice",
    "classificationConfidence": 0.99,
    "classificationReason": "The document contains invoice information.",
    "processingStatus": "completed",
    "errorMessage": null,
    "aiOutput": {
      "summary": "Invoice summary.",
      "outputType": "structured",
      "structuredData": {
        "invoice_number": "INV-101",
        "total_amount": 15000,
        "currency": "PKR"
      },
      "markdownContent": null
    },
    "uploadedAt": "2026-12-07T12:39:08.969000",
    "processedAt": "2026-12-07T12:39:11.489000"
  }
}
```

Possible processing statuses:

- uploaded
- processing
- completed
- failed

For failed documents, display the returned user-friendly error message.

### Important API integration rules

- Create a centralized Axios API service.
- Keep API URLs out of individual components.
- Handle API errors properly.
- Handle loading states.
- Do not hardcode document IDs.
- Do not invent additional backend endpoints.
- Do not assume a documents-list endpoint exists.
- If a list endpoint is required for the dashboard, identify it as a missing backend requirement and clearly document the expected API contract. Do not silently substitute mock data for real documents.
- Keep API integration easy to modify when I update the backend.

## 8. Document Details Page

Create a dedicated document details page.

Display:

- Document filename.
- File type and size.
- Document category.
- Classification confidence.
- Classification reason.
- Processing status.
- Upload date.
- Processing completion date.

Display AI output according to `outputType`.

### When outputType is "structured"

Show:
- AI-generated summary.
- Extracted structured data.
- Readable field labels.
- Proper formatting for nested objects and arrays.
- Tables for arrays of objects where appropriate.

Do not display raw JSON as the primary user interface.

### When outputType is "markdown"

Show:
- AI-generated summary.
- Markdown content rendered using React Markdown.
- Proper headings.
- Paragraphs.
- Bullet lists.
- Tables.
- Bold and italic formatting.

Make the Markdown content readable and professionally styled.

### When processing is not completed

- `uploaded`: Show upload successful / waiting for processing.
- `processing`: Show processing indicator.
- `failed`: Show error state and retry guidance.
- `completed`: Display the AI results.

## 9. Documents Page

Create an All Documents page with:

- Search field.
- Category filter.
- Processing status filter.
- Document table.
- View details action.
- Empty state when no documents exist.

Important: My current backend has upload and individual document retrieval endpoints, but I have not confirmed a documents-list endpoint.

Build the UI and API service structure, but clearly identify the missing list endpoint rather than pretending the feature already works.

## 10. Settings Page

Create a simple settings page with:

- Application information.
- API connection information.
- Supported file formats.
- File size limits.

Do not implement authentication or user management yet.

## 11. Suggested Folder Structure

Organize the project similar to:

```text
frontend/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── documents/
│   │   └── common/
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Documents.jsx
│   │   ├── Upload.jsx
│   │   ├── DocumentDetails.jsx
│   │   └── Settings.jsx
│   ├── services/
│   │   └── api.js
│   ├── hooks/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .env.example
├── package.json
└── index.html
```

You can improve this structure if needed, but keep it clean and maintainable.

## 12. Important Development Instructions

1. First inspect my existing repository and understand the backend structure.
2. Create the frontend in a separate `frontend` directory.
3. Do not overwrite or unnecessarily modify existing backend files.
4. Do not change MongoDB, Cloudflare R2, Gemini, or FastAPI architecture.
5. Do not expose API keys, credentials, or environment secrets in frontend code.
6. Do not create fake API responses and present them as real backend data.
7. Use reusable components and maintainable code.
8. Ensure the application runs without console errors.
9. Configure frontend-to-backend communication.
10. Identify any backend API requirements that are missing.

## 13. Final Expected Result

I want a complete, visually polished React dashboard where I can:

- Upload documents.
- See upload progress and processing status.
- View completed documents.
- View AI-generated summaries.
- View structured extracted information.
- Read Markdown-formatted AI output.
- Identify failed documents and their errors.

The frontend must integrate with my existing FastAPI backend without changing its architecture.

## 14. How to Work

Work in phases:

**Phase 1:** Inspect the repository and set up React + Vite + Tailwind CSS.

**Phase 2:** Build the complete dashboard layout and pages.

**Phase 3:** Implement document upload and API integration.

**Phase 4:** Implement processing status polling and document details.

**Phase 5:** Test the complete frontend and report any missing backend requirements.

Do not stop after creating static UI screens. Implement the actual frontend functionality wherever the existing backend supports it.

At the end, provide:
- Files created.
- Commands to run the frontend.
- Environment variables required.
- Features successfully integrated.
- Backend endpoints still needed.
- Any remaining issues.

Start by inspecting the repository, then implement the frontend.