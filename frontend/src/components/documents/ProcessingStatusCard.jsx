import React from 'react';
import { ArrowUpCircle, Loader2, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import Button from '../common/Button';

export default function ProcessingStatusCard({
  status = 'uploaded',
  errorMessage = null,
  pollCount = 0,
  onRetry,
}) {
  if (status === 'completed') {
    return null;
  }

  if (status === 'uploaded') {
    return (
      <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-6 text-center my-6">
        <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 mx-auto mb-3">
          <ArrowUpCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-sky-900">Document Uploaded Successfully</h3>
        <p className="text-sm text-sky-700 max-w-md mx-auto mt-1 leading-relaxed">
          The document has been securely stored in Cloudflare R2 and queued for Gemini AI classification.
        </p>
        <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-lg bg-sky-100/80 text-sky-800 text-xs font-medium">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Waiting for background worker to begin extraction...</span>
        </div>
      </div>
    );
  }

  if (status === 'processing') {
    return (
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-6 text-center my-6">
        <div className="relative w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto mb-3">
          <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full animate-ping" />
        </div>
        <h3 className="text-base font-semibold text-amber-950">AI Extraction & Classification in Progress</h3>
        <p className="text-sm text-amber-800 max-w-md mx-auto mt-1 leading-relaxed">
          Gemini AI is currently reading the document text, determining the document category, and generating structured data.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4 text-xs font-mono text-amber-700">
          <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Polling backend status (poll cycle #{pollCount})...</span>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-6 text-center my-6">
        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mx-auto mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-rose-950">Document Processing Failed</h3>
        <p className="text-sm text-rose-800 max-w-md mx-auto mt-1 leading-relaxed">
          {errorMessage || 'Document processing failed. Please verify that the file contains readable text and try again.'}
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              icon={RefreshCw}
              onClick={onRetry}
            >
              Refresh Status
            </Button>
          )}
          <a href="/upload">
            <Button size="sm" variant="danger">
              Upload Another File
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return null;
}
