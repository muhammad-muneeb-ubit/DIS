import React from 'react';
import { Copy, Layers, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SimilarityReportCard({ similarityAnalysis }) {
  if (!similarityAnalysis) return null;

  const { status, summary, overallWhatsNew = [], similarDocuments = [] } = similarityAnalysis;

  // Badge configurations based on status
  const getStatusBadge = () => {
    switch (status) {
      case 'exact_duplicate':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            Exact Duplicate
          </span>
        );
      case 'similar_file':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Layers className="w-3.5 h-3.5 text-amber-600" />
            Similar Document
          </span>
        );
      case 'partial_overlap':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            Partial Overlap
          </span>
        );
      case 'unique':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            New / Unique Content
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Content Similarity & Novelty Analysis
            </h3>
            <p className="text-xs text-slate-500">
              Cross-checked against previously processed documents in this category
            </p>
          </div>
        </div>
        <div>{getStatusBadge()}</div>
      </div>

      <div className="p-5 md:p-6 space-y-6">
        {/* Overview Summary */}
        {summary && (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed">
            <span className="font-semibold text-slate-900">Analysis Summary: </span>
            {summary}
          </div>
        )}

        {/* What's New Section */}
        {overallWhatsNew && overallWhatsNew.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              What's New in This File
            </h4>
            <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-3.5">
              <ul className="space-y-1.5 text-xs text-emerald-950">
                {overallWhatsNew.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Matched Documents List */}
        {similarDocuments && similarDocuments.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              Matched Prior Documents ({similarDocuments.length})
            </h4>

            <div className="grid grid-cols-1 gap-3">
              {similarDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-semibold text-slate-900">
                        {doc.fileName || 'Previous Document'}
                      </span>
                      {doc.documentId && (
                        <Link
                          to={`/documents/${doc.documentId}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-800 ml-1"
                        >
                          View Doc <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    {doc.similarityScore !== undefined && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {Math.round(doc.similarityScore * 100)}% Match
                      </span>
                    )}
                  </div>

                  {/* Similar, Changed, and New Subsections */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    {/* Similar Content */}
                    <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                      <div className="font-semibold text-slate-700 mb-1.5">
                        Similar / Repeated:
                      </div>
                      {doc.similarContent && doc.similarContent.length > 0 ? (
                        <ul className="space-y-1 text-slate-600">
                          {doc.similarContent.map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-slate-400">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400 italic">None noted</span>
                      )}
                    </div>

                    {/* Changed Content */}
                    <div className="bg-amber-50/50 p-2.5 rounded border border-amber-100">
                      <div className="font-semibold text-amber-800 mb-1.5">
                        Changes & Updates:
                      </div>
                      {doc.changedContent && doc.changedContent.length > 0 ? (
                        <ul className="space-y-1 text-amber-900">
                          {doc.changedContent.map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-amber-500">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-amber-600/70 italic">No direct updates</span>
                      )}
                    </div>

                    {/* New Content relative to this doc */}
                    <div className="bg-emerald-50/50 p-2.5 rounded border border-emerald-100">
                      <div className="font-semibold text-emerald-800 mb-1.5">
                        New In Comparison:
                      </div>
                      {doc.newContent && doc.newContent.length > 0 ? (
                        <ul className="space-y-1 text-emerald-950">
                          {doc.newContent.map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-500">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-emerald-600/70 italic">None</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
