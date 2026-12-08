import React from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function MarkdownViewer({ content, summary }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Markdown Document Content */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>AI Document Analysis (Markdown)</span>
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors px-2 py-1 rounded hover:bg-slate-200/60"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>
        </div>

        <div className="p-6 md:p-8 markdown-body leading-relaxed">
          {content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
          ) : (
            <p className="text-slate-400 italic">No markdown content was returned for this document.</p>
          )}
        </div>
      </div>
    </div>
  );
}
