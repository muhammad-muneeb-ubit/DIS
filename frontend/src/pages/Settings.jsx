import React, { useState, useEffect } from 'react';
import {
  Server,
  Database,
  Cloud,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
  Code2,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { checkBackendHealth, API_BASE_URL } from '../services/api';

export default function Settings() {
  const [healthStatus, setHealthStatus] = useState({
    checking: false,
    checked: false,
    isHealthy: null,
    details: null,
  });

  const testConnection = async () => {
    setHealthStatus({ checking: true, checked: false, isHealthy: null, details: null });
    const result = await checkBackendHealth();
    setHealthStatus({
      checking: false,
      checked: true,
      isHealthy: result.isHealthy,
      details: result,
    });
  };

  useEffect(() => {
    testConnection();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
          System Settings & Platform Architecture
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Review backend endpoints, verify live API connectivity, and inspect document ingestion limits.
        </p>
      </div>

      {/* 1. API Connection Information */}
      <Card
        title="Backend API Connection"
        subtitle="FastAPI server configuration and live health telemetry"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
              <span className="text-slate-500 font-medium">Configured Base URL</span>
              <div className="font-mono text-slate-800 font-semibold mt-1 break-all">
                {API_BASE_URL}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Controlled via <code className="bg-slate-200/80 px-1 py-0.5 rounded">VITE_API_BASE_URL</code>
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 flex flex-col justify-between">
              <div>
                <span className="text-slate-500 font-medium">Health Check Status</span>
                <div className="mt-1 flex items-center gap-2">
                  {healthStatus.checking ? (
                    <span className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Pinging GET /health...</span>
                    </span>
                  ) : healthStatus.checked && healthStatus.isHealthy ? (
                    <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Online & Healthy</span>
                    </span>
                  ) : healthStatus.checked ? (
                    <span className="flex items-center gap-1.5 text-xs text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      <span>Unreachable or Error</span>
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Untested</span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <Button
                  size="xs"
                  variant="outline"
                  icon={RefreshCw}
                  loading={healthStatus.checking}
                  onClick={testConnection}
                >
                  Test Connection
                </Button>
              </div>
            </div>
          </div>

          {healthStatus.checked && !healthStatus.isHealthy && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <span className="font-semibold">Connectivity Notice: </span>
              <span>
                Could not connect to {API_BASE_URL}/health. If the FastAPI backend is running locally, ensure CORS middleware is enabled in FastAPI (`CORSMiddleware`) allowing origin `http://localhost:5173`.
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* 2. File Format Support & Size Limits */}
      <Card
        title="Ingestion Limits & Validation Rules"
        subtitle="Frontend and backend enforcement constraints"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Format</th>
                <th className="py-2.5 px-3">Extensions</th>
                <th className="py-2.5 px-3">Max Allowed Size</th>
                <th className="py-2.5 px-3">MIME / Content Checks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Adobe PDF</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.pdf</td>
                <td className="py-2.5 px-3 text-slate-700">20 MB</td>
                <td className="py-2.5 px-3 text-slate-500">Magic header %PDF- verification</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Microsoft Word</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.docx</td>
                <td className="py-2.5 px-3 text-slate-700">20 MB</td>
                <td className="py-2.5 px-3 text-slate-500">Zip stream word/document.xml verification</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Microsoft Excel</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.xlsx</td>
                <td className="py-2.5 px-3 text-slate-700">20 MB</td>
                <td className="py-2.5 px-3 text-slate-500">Zip stream xl/workbook.xml verification</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Tabular CSV</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.csv</td>
                <td className="py-2.5 px-3 text-slate-700">10 MB</td>
                <td className="py-2.5 px-3 text-slate-500">UTF-8 text validation, no binary bytes</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Images</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.jpg, .jpeg, .png</td>
                <td className="py-2.5 px-3 text-slate-700">10 MB</td>
                <td className="py-2.5 px-3 text-slate-500">PIL image verify check</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-800">Plain Text</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">.txt</td>
                <td className="py-2.5 px-3 text-slate-700">5 MB</td>
                <td className="py-2.5 px-3 text-slate-500">UTF-8 text validation</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* 3. Application Information & Architecture */}
      <Card
        title="Application Information"
        subtitle="DIS — Document Intelligence System v1.0.0"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center gap-1.5 text-indigo-700 font-semibold mb-1">
              <Cpu className="w-4 h-4" />
              <span>AI Classifier</span>
            </div>
            <div className="text-slate-600">Google Gemini LLM</div>
            <div className="text-[11px] text-slate-400 mt-1">Structured JSON & Markdown</div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center gap-1.5 text-indigo-700 font-semibold mb-1">
              <Cloud className="w-4 h-4" />
              <span>Object Storage</span>
            </div>
            <div className="text-slate-600">Cloudflare R2</div>
            <div className="text-[11px] text-slate-400 mt-1">S3-compatible immutable bucket</div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center gap-1.5 text-indigo-700 font-semibold mb-1">
              <Database className="w-4 h-4" />
              <span>Metadata DB</span>
            </div>
            <div className="text-slate-600">MongoDB Database</div>
            <div className="text-[11px] text-slate-400 mt-1">Documents collection</div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center gap-1.5 text-indigo-700 font-semibold mb-1">
              <Server className="w-4 h-4" />
              <span>API Gateway</span>
            </div>
            <div className="text-slate-600">Python FastAPI</div>
            <div className="text-[11px] text-slate-400 mt-1">Uvicorn asynchronous worker</div>
          </div>
        </div>
      </Card>

      {/* 4. Active Backend API Endpoints */}
      <Card
        title="API Integration Status"
        subtitle="All 4 FastAPI backend endpoints are connected and integrated"
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-start justify-between p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
            <div>
              <div className="font-semibold text-emerald-950 flex items-center gap-2">
                <span className="font-mono text-emerald-800">POST /documents/upload</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-sans font-bold">Active & Integrated</span>
              </div>
              <p className="text-emerald-800 mt-0.5">
                Receives file via multipart/form-data, stores in Cloudflare R2, creates MongoDB record, and kicks off Gemini processing task. Integrated into <code className="font-mono">/upload</code>.
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
            <div>
              <div className="font-semibold text-emerald-950 flex items-center gap-2">
                <span className="font-mono text-emerald-800">GET /documents/{'{document_id}'}</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-sans font-bold">Active & Integrated</span>
              </div>
              <p className="text-emerald-800 mt-0.5">
                Retrieves single document metadata, classification confidence, reason, and structured or markdown AI output. Integrated with auto-polling into <code className="font-mono">/documents/:id</code>.
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
            <div>
              <div className="font-semibold text-emerald-950 flex items-center gap-2">
                <span className="font-mono text-emerald-800">GET /documents</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-sans font-bold">Active & Integrated</span>
              </div>
              <p className="text-emerald-800 mt-0.5">
                Queries and paginates all MongoDB document records with search, category, and status filters. Integrated into <code className="font-mono">/</code> and <code className="font-mono">/documents</code>.
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
            <div>
              <div className="font-semibold text-emerald-950 flex items-center gap-2">
                <span className="font-mono text-emerald-800">GET /health</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-sans font-bold">Active & Integrated</span>
              </div>
              <p className="text-emerald-800 mt-0.5">
                Health check endpoint returning server status. Integrated into the live test connection tool above.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
