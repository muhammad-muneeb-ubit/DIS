import React, { useState } from 'react';
import {
  Code,
  Copy,
  Check,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import { humanizeKey, formatValue } from '../../utils/formatters';

export default function StructuredDataViewer({ structuredData }) {
  const [copied, setCopied] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  if (!structuredData || typeof structuredData !== 'object' || Object.keys(structuredData).length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-slate-400 italic">
        No structured data extracted for this document.
      </div>
    );
  }

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(structuredData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Segregate primitives, nested objects, and arrays
  const primitiveEntries = [];
  const objectEntries = [];
  const arrayEntries = [];

  Object.entries(structuredData).forEach(([key, value]) => {
    if (value === null || value === undefined) {
      primitiveEntries.push([key, value]);
    } else if (Array.isArray(value)) {
      arrayEntries.push([key, value]);
    } else if (typeof value === 'object') {
      objectEntries.push([key, value]);
    } else {
      primitiveEntries.push([key, value]);
    }
  });

  return (
    <div className="space-y-6">
      {/* Header bar with Copy & Raw JSON toggle */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <Layers className="w-4 h-4 text-indigo-600" />
          <span>Extracted Entities & Structured Fields</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowRawJson(!showRawJson)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 shadow-2xs"
          >
            <Code className="w-3.5 h-3.5 text-slate-400" />
            <span>{showRawJson ? 'Hide Raw JSON' : 'View Raw JSON'}</span>
            {showRawJson ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Raw JSON Collapsible */}
      {showRawJson && (
        <div className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto shadow-inner border border-slate-800">
          <div className="flex justify-between items-center text-slate-400 pb-2 mb-2 border-b border-slate-800">
            <span>Raw JSON Representation</span>
            <span className="text-[11px] text-indigo-400">{Object.keys(structuredData).length} top-level fields</span>
          </div>
          <pre className="text-emerald-300 leading-relaxed">
            {JSON.stringify(structuredData, null, 2)}
          </pre>
        </div>
      )}

      {/* 1. Top-Level Primitive Fields Grid */}
      {primitiveEntries.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            General Properties
          </h4>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {primitiveEntries.map(([key, value]) => (
              <div
                key={key}
                className="p-3 rounded-lg bg-slate-50/80 border border-slate-100 flex flex-col justify-between"
              >
                <dt className="text-xs font-medium text-slate-500 truncate">
                  {humanizeKey(key)}
                </dt>
                <dd className="text-sm font-semibold text-slate-900 mt-1 break-words">
                  {formatValue(value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* 2. Nested Objects (e.g. Vendor, Client, Candidate, etc.) */}
      {objectEntries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {objectEntries.map(([objKey, objValue]) => (
            <div
              key={objKey}
              className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5"
            >
              <h4 className="text-xs font-semibold text-indigo-900 uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>{humanizeKey(objKey)}</span>
                <span className="text-[10px] font-normal text-slate-400 lowercase">entity</span>
              </h4>
              <dl className="space-y-2.5">
                {Object.entries(objValue).map(([subKey, subVal]) => (
                  <div key={subKey} className="flex justify-between items-baseline gap-4 text-xs">
                    <dt className="text-slate-500 font-medium shrink-0">
                      {humanizeKey(subKey)}:
                    </dt>
                    <dd className="text-slate-900 font-semibold text-right break-words">
                      {typeof subVal === 'object' && subVal !== null
                        ? JSON.stringify(subVal)
                        : formatValue(subVal)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      {/* 3. Array Fields (Tables for array of objects, Pill list for array of primitives) */}
      {arrayEntries.map(([arrKey, items]) => {
        if (!items || items.length === 0) return null;

        const isObjectArray = items.every((i) => typeof i === 'object' && i !== null && !Array.isArray(i));

        return (
          <div
            key={arrKey}
            className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TableIcon className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  {humanizeKey(arrKey)}
                </h4>
              </div>
              <span className="text-xs text-slate-500 font-mono">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {isObjectArray ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 border-b border-slate-200/60">
                      {Array.from(
                        new Set(items.flatMap((item) => Object.keys(item)))
                      ).map((colKey) => (
                        <th
                          key={colKey}
                          className="px-4 py-2.5 font-semibold text-slate-700 uppercase tracking-wider text-[11px]"
                        >
                          {humanizeKey(colKey)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((rowItem, rowIdx) => {
                      const allKeys = Array.from(
                        new Set(items.flatMap((item) => Object.keys(item)))
                      );
                      return (
                        <tr key={rowIdx} className="hover:bg-slate-50/50 transition-colors">
                          {allKeys.map((colKey) => {
                            const cellVal = rowItem[colKey];
                            return (
                              <td
                                key={colKey}
                                className="px-4 py-2.5 text-slate-700 whitespace-nowrap"
                              >
                                {cellVal === null || cellVal === undefined
                                  ? '—'
                                  : typeof cellVal === 'object'
                                  ? JSON.stringify(cellVal)
                                  : typeof cellVal === 'number'
                                  ? cellVal.toLocaleString()
                                  : String(cellVal)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Primitive array (e.g. skills, keywords) */
              <div className="p-4 flex flex-wrap gap-2">
                {items.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
                  >
                    {String(item)}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
