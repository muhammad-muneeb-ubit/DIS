import React from 'react';
import { humanizeCategory } from '../../utils/formatters';

export default function CategoryBadge({ category, className = '' }) {
  const normalized = (category || 'other').toLowerCase();

  const styles = {
    invoice: 'bg-purple-50 text-purple-700 border-purple-200/80',
    resume: 'bg-blue-50 text-blue-700 border-blue-200/80',
    contract: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    financial_report: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    other: 'bg-slate-100 text-slate-700 border-slate-200/80',
  };

  const badgeStyle = styles[normalized] || styles.other;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${badgeStyle} ${className}`}
    >
      {humanizeCategory(category)}
    </span>
  );
}
