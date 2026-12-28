import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  FileText,
  Calendar,
  Sparkles,
  Info,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '../components/documents/StatusBadge';
import CategoryBadge from '../components/documents/CategoryBadge';
import FileTypeIcon from '../components/documents/FileTypeIcon';
import ProcessingStatusCard from '../components/documents/ProcessingStatusCard';
import StructuredDataViewer from '../components/documents/StructuredDataViewer';
import MarkdownViewer from '../components/documents/MarkdownViewer';
import SimilarityReportCard from '../components/documents/SimilarityReportCard';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useDocumentPolling } from '../hooks/useDocumentPolling';
import { formatDate, formatConfidence } from '../utils/formatters';
import { formatBytes  } from '../utils/fileValidation';
import { MOCK_DOCUMENTS } from '../data/mockData';

export default function DocumentDetails() {
  const { documentId } = useParams();

  // Check if viewing a sample preview document
  const mockMatch = useMemo(() => {
    return MOCK_DOCUMENTS.find((d) => d.documentId === documentId);
  }, [documentId]);

  // Hook handles live polling from FastAPI backend: GET /documents/{document_id}
  const {
    document: liveDoc,
    loading,
    error,
    isPolling,
    pollCount,
    refetch,
  } = useDocumentPolling(mockMatch ? null : documentId, {
    intervalMs: 2500,
    maxAttempts: 40,
    enabled: !mockMatch,
  });

  // Effective document data (live API response or fallback mock)
  const doc = mockMatch || liveDoc;

  if (loading && !doc) {
    return (
      <div className="py-20 text-center space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        <h3 className="text-base font-semibold text-slate-800">
          Connecting to FastAPI backend...
        </h3>
        <p className="text-xs text-slate-500 font-mono">
          Querying GET /documents/{documentId}
        </p>
      </div>
    );
  }

  if (error && !doc) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          Failed to Load Document
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/documents">
            <Button variant="outline" icon={ArrowLeft}>
              Back to Documents
            </Button>
          </Link>
          <Button variant="primary" icon={RefreshCw} onClick={refetch}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-slate-500">Document not found.</p>
        <Link to="/documents">
          <Button variant="outline">Return to Documents</Button>
        </Link>
      </div>
    );
  }

  const isCompleted = doc.processingStatus === 'completed';
  const aiOutput = doc.aiOutput;
  const isStructured = aiOutput?.outputType === 'structured';
  const isMarkdown = aiOutput?.outputType === 'markdown';

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/documents"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Documents</span>
        </Link>

        <div className="flex items-center gap-2">
          {mockMatch && (
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
              Sample Preview Document
            </span>
          )}

          {isPolling && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <span>Polling backend (#{pollCount})...</span>
            </div>
          )}

          <Button
            size="xs"
            variant="outline"
            icon={RefreshCw}
            onClick={refetch}
            title="Refresh document status"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Main Document Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
              <FileTypeIcon fileType={doc.fileType} className="w-5 h-5" />
            </div>

            <div>
              <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight break-all">
                {doc.fileName || 'Untitled Document'}
              </h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 font-mono">
                <span>ID: {doc.documentId}</span>
                <span>•</span>
                <span className="uppercase">{doc.fileType || '—'}</span>
                {doc.fileSize ? (
                  <>
                    <span>•</span>
                    <span>{formatBytes(doc.fileSize)}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto flex-wrap">
            <CategoryBadge category={doc.documentCategory} />
            <StatusBadge status={doc.processingStatus} />
          </div>
        </div>

        {/* Classification & Timestamp Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
            <div className="text-slate-500 font-medium">Confidence Score</div>
            <div className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1.5">
              <span>{formatConfidence(doc.classificationConfidence)}</span>
              {doc.classificationConfidence >= 0.9 && (
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                  High
                </span>
              )}
            </div>
          </div>

          <div className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
            <div className="text-slate-500 font-medium">Uploaded Date</div>
            <div className="text-sm font-semibold text-slate-800 mt-1">
              {formatDate(doc.uploadedAt)}
            </div>
          </div>

          <div className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
            <div className="text-slate-500 font-medium">Processed Date</div>
            <div className="text-sm font-semibold text-slate-800 mt-1">
              {formatDate(doc.processedAt)}
            </div>
          </div>

          <div className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
            <div className="text-slate-500 font-medium">Output Mode</div>
            <div className="text-sm font-semibold text-slate-800 mt-1 uppercase font-mono">
              {aiOutput?.outputType || '—'}
            </div>
          </div>
        </div>

        {/* Classification Reason Callout */}
        {doc.classificationReason && (
          <div className="p-3.5 bg-indigo-50/50 rounded-lg border border-indigo-100/80 text-xs text-indigo-950 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Classification Reasoning: </span>
              <span className="opacity-90">{doc.classificationReason}</span>
            </div>
          </div>
        )}
      </div>

      {/* Status Notice When Not Completed (Uploaded, Processing, or Failed) */}
      <ProcessingStatusCard
        status={doc.processingStatus}
        errorMessage={doc.errorMessage}
        pollCount={pollCount}
        onRetry={refetch}
      />

      {/* Completed Results Display */}
      {isCompleted && (
        <div className="space-y-6">
          {/* Similarity & Novelty Analysis Report Card */}
          {doc.similarityAnalysis && (
            <SimilarityReportCard similarityAnalysis={doc.similarityAnalysis} />
          )}

          {/* AI-Generated Summary Highlight Card */}
          {aiOutput?.summary && (
            <div className="bg-gradient-to-r from-indigo-50/80 via-white to-slate-50/80 rounded-xl border border-indigo-100 p-5 md:p-6 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Executive Summary (Gemini AI)</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {aiOutput.summary}
              </p>
            </div>
          )}

          {/* AI Output Rendering: Structured vs Markdown */}
          {isStructured && (
            <StructuredDataViewer structuredData={aiOutput.structuredData} />
          )}

          {isMarkdown && (
            <MarkdownViewer
              content={aiOutput.markdownContent}
              summary={aiOutput.summary}
            />
          )}

          {/* Fallback if completed but no output */}
          {!isStructured && !isMarkdown && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-slate-400 italic">
              Processing finished, but no AI output payload was attached.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
