import React, { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, Code2, Server } from 'lucide-react';

export default function MissingEndpointBanner({
  endpoint = 'GET /documents',
  summary = 'Backend API List Endpoint Missing',
  description = 'Your FastAPI backend currently implements POST /documents/upload and GET /documents/{id}, but has not implemented a document listing endpoint yet.',
  className = '',
}) {
  const [showContract, setShowContract] = useState(false);

  return (
    <div className={`bg-amber-50/80 border border-amber-200/90 rounded-xl p-4 text-amber-900 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="p-2 bg-amber-100/90 rounded-lg text-amber-700 shrink-0 mt-0.5">
          <Server className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-amber-950">{summary}</span>
            <code className="text-xs px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-mono font-medium border border-amber-200">
              {endpoint}
            </code>
          </div>
          <p className="text-xs text-amber-800 mt-1 leading-relaxed">
            {description} You can upload new files to test the live backend pipeline end-to-end, or inspect sample data below.
          </p>

          <div className="mt-2.5">
            <button
              onClick={() => setShowContract(!showContract)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 hover:text-amber-950 underline underline-offset-2 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{showContract ? 'Hide recommended API contract' : 'View recommended API contract for FastAPI'}</span>
              {showContract ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showContract && (
              <div className="mt-3 bg-slate-900 text-slate-100 rounded-lg p-3 text-xs font-mono overflow-x-auto shadow-sm">
                <div className="text-slate-400 mb-1.5 pb-1 border-b border-slate-800 flex justify-between">
                  <span>FastAPI Endpoint Contract Recommendation</span>
                  <span className="text-emerald-400">200 OK</span>
                </div>
                <pre className="text-indigo-300 leading-relaxed">{`# In app/main.py:
@app.get("/documents")
def list_documents(page: int = 1, limit: int = 20, status: str = None, category: str = None):
    # Query MongoDB documents_collection with pagination
    # Return:
    return {
        "success": True,
        "total": total_count,
        "page": page,
        "limit": limit,
        "data": [
            {
                "documentId": str(doc["_id"]),
                "fileName": doc.get("fileName"),
                "fileType": doc.get("fileType"),
                "fileSize": doc.get("fileSize"),
                "documentCategory": doc.get("documentCategory"),
                "classificationConfidence": doc.get("classificationConfidence"),
                "processingStatus": doc.get("processingStatus"),
                "uploadedAt": doc.get("uploadedAt"),
                "processedAt": doc.get("processedAt")
            }
        ]
    }`}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
