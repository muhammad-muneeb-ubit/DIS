import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, UploadCloud, FileQuestion, RefreshCw, Eye, X, Server, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import StatusBadge from '../components/documents/StatusBadge';
import CategoryBadge from '../components/documents/CategoryBadge';
import FileTypeIcon from '../components/documents/FileTypeIcon';
import SimilarityBadge from '../components/documents/SimilarityBadge';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { getDocuments } from '../services/api';
import { MOCK_DOCUMENTS } from '../data/mockData';
import { formatDate} from '../utils/formatters';
import { formatBytes } from '../utils/fileValidation';

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'invoice', label: 'Invoices' },
  { value: 'resume', label: 'Resumes' },
  { value: 'contract', label: 'Contracts' },
  { value: 'financial_report', label: 'Financial Reports' },
  { value: 'other', label: 'Other / General' },
];

const STATUSES = [
  { value: 'all', label: 'All Statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'processing', label: 'Processing' },
  { value: 'uploaded', label: 'Uploaded' },
  { value: 'failed', label: 'Failed' },
];

export default function Documents() {
  const [useSampleData, setUseSampleData] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState(null);

  const fetchLiveDocuments = useCallback(async (isBackgroundPoll = false) => {
    if (useSampleData) return;
    if (!isBackgroundPoll) {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await getDocuments({
        page,
        limit,
        status: selectedStatus !== 'all' ? selectedStatus : '',
        category: selectedCategory !== 'all' ? selectedCategory : '',
        search: searchTerm,
      });

      const docs = res?.data || [];
      setDocuments(docs);
      setTotalCount(res?.total !== undefined ? res.total : docs.length);
    } catch (err) {
      console.warn('Error fetching documents from GET /documents:', err.message);
      if (!isBackgroundPoll) {
        setError(err.message);
      }
    } finally {
      if (!isBackgroundPoll) {
        setLoading(false);
      }
    }
  }, [useSampleData, page, limit, selectedStatus, selectedCategory, searchTerm]);

  // Initial and dependency-triggered fetch
  useEffect(() => {
    fetchLiveDocuments(false);
  }, [fetchLiveDocuments]);

  // Determine if there are documents currently in progress ('uploaded' or 'processing')
  const hasActiveProcessing =
    !useSampleData &&
    documents.some(
      (doc) => doc.processingStatus === 'uploaded' || doc.processingStatus === 'processing'
    );

  // Background auto-polling effect: polls GET /documents every 3s while documents are processing
  useEffect(() => {
    if (!hasActiveProcessing) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);
    const pollInterval = setInterval(() => {
      fetchLiveDocuments(true);
    }, 3000);

    return () => {
      clearInterval(pollInterval);
    };
  }, [hasActiveProcessing, fetchLiveDocuments]);

  // Handle sample data filtering if in preview mode
  const activeDocs = useSampleData
    ? MOCK_DOCUMENTS.filter((doc) => {
        const matchesSearch =
          searchTerm === '' ||
          doc.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.documentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.documentCategory?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
          selectedCategory === 'all' || doc.documentCategory === selectedCategory;

        const matchesStatus =
          selectedStatus === 'all' || doc.processingStatus === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;
      })
    : documents;
    console.log('activeDocs:', activeDocs);

  const totalPages = Math.max(1, Math.ceil((useSampleData ? activeDocs.length : totalCount) / limit));

  const hasActiveFilters =
    searchTerm !== '' || selectedCategory !== 'all' || selectedStatus !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedStatus('all');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Backend API Connection Alert if offline */}
      {error && !useSampleData && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <Server className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-950">FastAPI Connection Notice: </span>
              <span>{error}</span>
              <p className="text-[11px] text-amber-700 mt-1">
                Ensure FastAPI is running with <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">GET /documents</code>. You can switch to Sample Preview Mode to inspect the interface.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="xs" variant="outline" onClick={() => setUseSampleData(true)}>
              View Samples
            </Button>
            <Button size="xs" variant="primary" icon={RefreshCw} onClick={fetchLiveDocuments} loading={loading}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Control Bar: Search, Filters, and Source Switcher */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              All Document Records
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live queries powered by <code className="font-mono text-indigo-600">GET /documents</code> with server-side filters and pagination.
            </p>
          </div>

          {/* Mode Switcher & Refresh */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
              <button
                onClick={() => setUseSampleData(false)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  !useSampleData
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Live API Data
              </button>
              <button
                onClick={() => setUseSampleData(true)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  useSampleData
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sample Preview Mode
              </button>
            </div>

            <Button
              size="xs"
              variant="outline"
              icon={RefreshCw}
              loading={loading}
              onClick={() => fetchLiveDocuments(false)}
              title="Reload from backend"
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Live sync banner when background polling is active */}
        {isPolling && (
          <div className="flex items-center gap-2 py-1.5 px-3 bg-indigo-50/60 border border-indigo-100 rounded-lg text-xs text-indigo-700 animate-fadeIn">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600 shrink-0" />
            <span className="font-medium">
              Synchronizing processing status with backend in real time...
            </span>
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by filename or ID..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
            >
              {STATUSES.map((stat) => (
                <option key={stat.value} value={stat.value}>
                  {stat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Clear Helper */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
            <span>
              Showing {activeDocs.length} of {useSampleData ? MOCK_DOCUMENTS.length : totalCount} documents
            </span>
            <button
              onClick={clearFilters}
              className="text-indigo-600 hover:text-indigo-800 font-medium underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Main Table or Empty State */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading && activeDocs.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
            <p className="text-xs text-slate-500">Querying GET /documents from backend...</p>
          </div>
        ) : activeDocs.length > 0 ? (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Document</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Type & Size</th>
                    <th className="py-3 px-4">Upload Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {activeDocs.map((doc) => (
                    <tr
                      key={doc.documentId}
                      className="hover:bg-slate-50/70 transition-colors group"
                    >
                      {/* Document Info */}
                      <td className="py-3.5 px-4 font-medium text-slate-900 max-w-xs truncate">
                        <Link
                          to={`/documents/${doc.documentId}`}
                          className="flex items-center gap-2.5 text-slate-900 hover:text-indigo-600 transition-colors"
                        >
                          <FileTypeIcon
                            fileType={doc.fileType}
                            className="w-4 h-4 shrink-0"
                          />
                          <span className="truncate">{doc.fileName}</span>
                        </Link>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                          ID: {doc.documentId}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <CategoryBadge category={doc.documentCategory} />
                      </td>

                      {/* Type & Size */}
                      <td className="py-3.5 px-4 text-slate-600 uppercase font-mono text-[11px]">
                        {doc.fileType || '—'}
                        {doc.fileSize ? (
                          <span className="text-slate-400 ml-1.5 lowercase">
                            ({formatBytes(doc.fileSize)})
                          </span>
                        ) : null}
                      </td>

                      {/* Upload Date */}
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {formatDate(doc.uploadedAt)}
                      </td>

                      {/* Status & Similarity */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1 items-start">
                          <StatusBadge status={doc.processingStatus} />
                          {doc.similarityStatus && (
                            <SimilarityBadge
                              status={doc.similarityStatus}
                              score={doc.highestSimilarityScore}
                            />
                          )}
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {doc.fileUrl ? (
                        <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors px-2.5 py-1 rounded-md hover:bg-indigo-50"
                        >
                        <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </a>
                      ): ( 
                        <Link
                        to={`/documents/${doc.documentId}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors px-2.5 py-1 rounded-md hover:bg-indigo-50"
                        >
                        <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </Link>
                          )
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {!useSampleData && totalPages > 1 && (
              <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div>
                  Page <span className="font-semibold text-slate-800">{page}</span> of{' '}
                  <span className="font-semibold text-slate-800">{totalPages}</span> ({totalCount} total)
                </div>
                <div className="flex gap-1.5">
                  <Button
                    size="xs"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    icon={ChevronLeft}
                  >
                    Previous
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    icon={ChevronRight}
                    iconPosition="right"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            icon={FileQuestion}
            title={hasActiveFilters ? "No documents match your filters" : "No documents in database"}
            description={hasActiveFilters ? "Try modifying your search or filter parameters." : "Your FastAPI backend is connected, but no documents have been uploaded to MongoDB yet."}
            actionText="Upload Document"
            actionIcon={UploadCloud}
            onAction={() => (window.location.href = '/upload')}
          />
        )}
      </div>
    </div>
  );
}
