import React from 'react';

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = 'default',
  badgeText,
}) {
  const variantStyles = {
    default: {
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      valueColor: 'text-slate-900',
    },
    success: {
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      valueColor: 'text-emerald-700',
    },
    warning: {
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      valueColor: 'text-amber-700',
    },
    danger: {
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
      valueColor: 'text-rose-700',
    },
  }[variant] || variantStyles.default;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 transition-all duration-150 hover:border-slate-300">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center border ${variantStyles.iconBg}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className={`text-2xl font-bold tracking-tight ${variantStyles.valueColor}`}>
          {value}
        </div>
        {badgeText && (
          <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {badgeText}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs text-slate-500 truncate">{description}</p>
      )}
    </div>
  );
}
