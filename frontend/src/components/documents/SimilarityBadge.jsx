import React from 'react';
import { Layers, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

export default function SimilarityBadge({ status, score }) {
  if (!status) return null;

  switch (status) {
    case 'exact_duplicate':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <AlertTriangle className="w-3 h-3 text-rose-500" />
          Duplicate
        </span>
      );
    case 'similar_file':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <Layers className="w-3 h-3 text-amber-500" />
          Similar {score ? `(${Math.round(score * 100)}%)` : ''}
        </span>
      );
    case 'partial_overlap':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <Layers className="w-3 h-3 text-blue-500" />
          Partial Match
        </span>
      );
    case 'unique':
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Sparkles className="w-3 h-3 text-emerald-500" />
          Unique
        </span>
      );
  }
}
