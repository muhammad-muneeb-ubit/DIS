import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Files, CheckCircle2, Clock, AlertTriangle, UploadCloud, ArrowRight, Eye, RefreshCw, Server, Sparkles,} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import RecentDocumentsTable from '../components/dashboard/RecentDocumentsTable';
import Button from '../components/common/Button';
import { getDocuments } from '../services/api';
import { getLocalDocuments } from '../services/localDocumentStore';
import { MOCK_DOCUMENTS, MOCK_STATISTICS } from '../data/mockData';

export default function Dashboard() {
  const [useSampleData, setUseSampleData] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLiveDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDocuments({ limit: 50 });
      const docs = res?.data || [];
      if (docs.length > 0) {
        setDocuments(docs);
        setUseSampleData(false);
      } else {
        // If MongoDB has no documents, check if we have any in session storage
        const local = getLocalDocuments();
        if (local.length > 0) {
          setDocuments(local);
          setUseSampleData(false);
        } else {
          setDocuments([]);
          setUseSampleData(true); // Default to sample preview so user sees rich UI
        }
      }
    } catch (err) {
      console.warn('Could not connect to GET /documents:', err.message);
      setError(err.message);
      const local = getLocalDocuments();
      if (local.length > 0) {
        setDocuments(local);
        setUseSampleData(false);
      } else {
        setUseSampleData(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveDocuments();
  }, [fetchLiveDocuments]);

  // Compute stats based on active data source
  const activeDocs = useSampleData ? MOCK_DOCUMENTS : documents;

  const stats = useSampleData
    ? MOCK_STATISTICS
    : {
        total: documents.length,
        completed: documents.filter((d) => d.processingStatus === 'completed').length,
        processing: documents.filter(
          (d) => d.processingStatus === 'processing' || d.processingStatus === 'uploaded'
        ).length,
        failed: documents.filter((d) => d.processingStatus === 'failed').length,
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
                Showing cached session uploads or sample preview data. Once your FastAPI server is running at <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">http://localhost:8000</code>, click Refresh to query live records.
              </p>
            </div>
          </div>
          <Button size="xs" variant="outline" icon={RefreshCw} onClick={fetchLiveDocuments} loading={loading}>
            Retry
          </Button>
        </div>
      )}

      {/* Header and Mode Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Pipeline Analytics & Activity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time tracking of documents processed by FastAPI, Cloudflare R2, and Gemini AI.
          </p>
        </div>

        {/* Data Source Toggle & Refresh */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
            <button
              onClick={() => setUseSampleData(false)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                !useSampleData
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live API ({documents.length})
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
            onClick={fetchLiveDocuments}
            title="Reload live documents from FastAPI"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Documents"
          value={stats.total}
          icon={Files}
          variant="default"
          description={useSampleData ? 'Preview documents' : 'Live MongoDB records'}
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          variant="success"
          description="Classified & extracted"
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon={Clock}
          variant="warning"
          description="In Gemini AI pipeline"
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          icon={AlertTriangle}
          variant="danger"
          description="Validation or parse errors"
        />
      </div>

      {/* Main Recent Documents Section */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Recent Documents</h3>
              {useSampleData ? (
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  Demo Preview
                </span>
              ) : (
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live FastAPI Data
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {useSampleData
                ? 'Showing sample documents across all 5 AI classification categories.'
                : 'Displaying live documents fetched from FastAPI GET /documents.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/documents">
              <Button size="sm" variant="outline" icon={Eye}>
                View All
              </Button>
            </Link>
            <Link to="/upload">
              <Button size="sm" variant="primary" icon={UploadCloud}>
                Upload File
              </Button>
            </Link>
          </div>
        </div>

        {/* Documents Table */}
        <RecentDocumentsTable
          documents={activeDocs.slice(0, 8)}
          isSampleData={useSampleData}
        />
      </div>

      {/* Workflow Quick Reference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-xs">
          <div className="font-semibold text-slate-800 flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">1</span>
            <span>Upload Document</span>
          </div>
          <p className="text-slate-500 leading-relaxed">
            POST /documents/upload sends files to Cloudflare R2 and creates MongoDB records.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-xs">
          <div className="font-semibold text-slate-800 flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">2</span>
            <span>Gemini AI Processing</span>
          </div>
          <p className="text-slate-500 leading-relaxed">
            Extracts text, determines document category (Invoice, Resume, Contract, etc.), and generates structured fields.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-xs">
          <div className="font-semibold text-slate-800 flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">3</span>
            <span>Structured Intelligence</span>
          </div>
          <p className="text-slate-500 leading-relaxed">
            GET /documents/{'{id}'} returns summaries, nested entity tables, and markdown views with confidence metrics.
          </p>
        </div>
      </div>
    </div>
  );
}
