import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, ArrowRight, ExternalLink } from 'lucide-react';
import StatusBadge from '../documents/StatusBadge';
import CategoryBadge from '../documents/CategoryBadge';
import FileTypeIcon from '../documents/FileTypeIcon';
// import { formatDate, formatBytes } from '../../utils/formatters';
import { formatDate } from '../../utils/formatters';
import { formatBytes  } from '../../utils/fileValidation';

export default function RecentDocumentsTable({ documents = [], isSampleData = false }) {
  if (!documents || documents.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        No recent documents recorded. Upload a document to start processing.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">Document</th>
            <th className="py-3 px-4">Type</th>
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Uploaded</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-sans">
          {documents.map((doc) => (
            <tr
              key={doc.documentId}
              className="hover:bg-slate-50/70 transition-colors group"
            >
              {/* Document Name */}
              <td className="py-3.5 px-4 font-medium text-slate-900 max-w-xs truncate">
                <Link
                  to={`/documents/${doc.documentId}`}
                  className="flex items-center gap-2.5 text-slate-900 hover:text-indigo-600 transition-colors"
                >
                  <FileTypeIcon fileType={doc.fileType} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{doc.fileName}</span>
                </Link>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                  ID: {doc.documentId}
                </div>
              </td>

              {/* File Type & Size */}
              <td className="py-3.5 px-4 text-slate-600 uppercase font-mono text-[11px]">
                {doc.fileType || '—'}
                {doc.fileSize ? (
                  <span className="text-slate-400 ml-1.5 lowercase">
                    ({formatBytes(doc.fileSize)})
                  </span>
                ) : null}
              </td>

              {/* Category */}
              <td className="py-3.5 px-4">
                <CategoryBadge category={doc.documentCategory} />
              </td>

              {/* Upload Date */}
              <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                {formatDate(doc.uploadedAt)}
              </td>

              {/* Status */}
              <td className="py-3.5 px-4 whitespace-nowrap">
                <StatusBadge status={doc.processingStatus} />
              </td>

              {/* Action */}
              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                <Link
                  to={`/documents/${doc.documentId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors px-2.5 py-1 rounded-md hover:bg-indigo-50"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
