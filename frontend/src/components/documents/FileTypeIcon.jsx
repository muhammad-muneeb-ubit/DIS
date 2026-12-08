import React from 'react';
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  FileType,
} from 'lucide-react';

export default function FileTypeIcon({ fileType = '', className = 'w-4 h-4' }) {
  const ext = (fileType || '').toLowerCase().replace(/^\./, '');

  if (ext === 'pdf') {
    return <FileText className={`${className} text-rose-500`} />;
  }
  if (ext === 'docx' || ext === 'doc') {
    return <FileType className={`${className} text-blue-600`} />;
  }
  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
    return <FileSpreadsheet className={`${className} text-emerald-600`} />;
  }
  if (['jpg', 'jpeg', 'png', 'image'].includes(ext)) {
    return <FileImage className={`${className} text-purple-500`} />;
  }
  if (ext === 'txt') {
    return <FileText className={`${className} text-slate-500`} />;
  }

  return <File className={`${className} text-slate-400`} />;
}
