import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, UploadCloud, ChevronRight } from 'lucide-react';
import Button from '../common/Button';

const pageTitles = {
  '/': {
    title: 'Dashboard Overview',
    subtitle: 'Monitor document processing pipeline, classification metrics, and recent files',
  },
  '/documents': {
    title: 'All Documents',
    subtitle: 'Search, filter, and inspect processed intelligence documents',
  },
  '/upload': {
    title: 'Upload Document',
    subtitle: 'Upload business documents for Gemini AI classification and data extraction',
  },
  '/settings': {
    title: 'System Settings',
    subtitle: 'Configure backend connections, review file limits, and architecture parameters',
  },
};

export default function Header({ onOpenMobile }) {
  const location = useLocation();

  // Handle dynamic document details path
  let currentMeta = pageTitles[location.pathname];
  if (!currentMeta && location.pathname.startsWith('/documents/')) {
    currentMeta = {
      title: 'Document Details',
      subtitle: 'Inspecting AI classification, extracted structured fields, and content summary',
    };
  } else if (!currentMeta) {
    currentMeta = {
      title: 'Document Intelligence System',
      subtitle: 'SaaS Platform for Automated Business Document Understanding',
    };
  }

  const isUploadPage = location.pathname === '/upload';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          onClick={onOpenMobile}
          className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page Title & Breadcrumb */}
        <div>
          <h1 className="text-base md:text-lg font-semibold text-slate-900 tracking-tight leading-none">
            {currentMeta.title}
          </h1>
          <p className="hidden md:block text-xs text-slate-500 mt-1 truncate max-w-xl">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Top Header Actions */}
      <div className="flex items-center gap-3">
        {!isUploadPage && (
          <Link to="/upload">
            <Button size="sm" variant="primary" icon={UploadCloud}>
              Upload Document
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
