import React from 'react';
import { CheckCircle2, Clock, AlertCircle, ArrowUpCircle, Loader2 } from 'lucide-react';

export default function StatusBadge({ status, className = '', showIcon = true }) {
  const normalized = (status || 'uploaded').toLowerCase();

  const configs = {
    uploaded: {
      label: 'Uploaded',
      bg: 'bg-sky-50 text-sky-700 border-sky-200/80',
      dot: 'bg-sky-500',
      icon: ArrowUpCircle,
    },
    processing: {
      label: 'Processing',
      bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
      dot: 'bg-amber-500 animate-pulse',
      icon: Loader2,
      spin: true,
    },
    completed: {
      label: 'Completed',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      dot: 'bg-emerald-500',
      icon: CheckCircle2,
    },
    failed: {
      label: 'Failed',
      bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
      dot: 'bg-rose-500',
      icon: AlertCircle,
    },
  };

  const config = configs[normalized] || configs.uploaded;
  const IconComponent = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${className}`}
    >
      {showIcon && (
        <IconComponent
          className={`w-3.5 h-3.5 ${config.spin ? 'animate-spin' : ''}`}
        />
      )}
      <span>{config.label}</span>
    </span>
  );
}
