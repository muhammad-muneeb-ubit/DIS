import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  FileCheck,
  Loader2,
} from 'lucide-react';
import Button from '../components/common/Button';
import Notification from '../components/common/Notification';
import FileTypeIcon from '../components/documents/FileTypeIcon';
import {
  validateSelectedFile,
  formatBytes,
  getFileExtension,
  ACCEPT_STRING,
  FILE_SIZE_LIMITS,
} from '../utils/fileValidation';
import { uploadDocument } from '../services/api';
import { saveUploadedDocument } from '../services/localDocumentStore';

export default function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);

  const handleFileSelection = (file) => {
    setValidationError(null);
    setNotification(null);
    setUploadProgress(0);

    if (!file) return;

    const validation = validateSelectedFile(file);
    if (!validation.isValid) {
      setValidationError(validation.error);
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValidationError(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setNotification(null);

    try {
      const response = await uploadDocument(selectedFile, (progress) => {
        setUploadProgress(progress);
      });

      const uploadData = response?.data;
      const documentId = uploadData?.documentId;

      if (!documentId) {
        throw new Error('Upload succeeded but no documentId was returned by backend.');
      }

      // Record in local tracker for dashboard & documents listing
      saveUploadedDocument({
        documentId: documentId,
        fileName: uploadData.fileName || selectedFile.name,
        fileLink: uploadData.fileLink || '',
        fileType: getFileExtension(selectedFile.name).replace('.', ''),
        fileSize: selectedFile.size,
        processingStatus: uploadData.processingStatus || 'uploaded',
        uploadedAt: new Date().toISOString(),
      });

      setNotification({
        type: 'success',
        title: 'Upload Successful!',
        message: `Document "${selectedFile.name}" was uploaded to Cloudflare R2 with ID ${documentId}. Redirecting to live AI processing view...`,
      });

      // Clear input and navigate to document details after a brief moment
      setTimeout(() => {
        navigate(`/documents/${documentId}`);
      }, 1200);
    } catch (err) {
      console.error('Upload error:', err);
      setNotification({
        type: 'error',
        title: 'Document Upload Failed',
        message: err.message || 'Failed to upload document to backend API. Please check server logs.',
      });
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Description */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
          Upload New Document
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Select or drag-and-drop a business document to initiate AI classification, OCR extraction, and metadata storage.
        </p>
      </div>

      {/* Notifications */}
      {notification && (
        <Notification
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Validation Error Banner */}
      {validationError && (
        <Notification
          type="error"
          title="File Validation Error"
          message={validationError}
          onClose={() => setValidationError(null)}
        />
      )}

      {/* Upload Box / Drag & Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
            : selectedFile
            ? 'border-emerald-300 bg-emerald-50/30'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_STRING}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileSelection(e.target.files[0]);
            }
          }}
          className="hidden"
          id="file-upload-input"
          disabled={isUploading}
        />

        {!selectedFile ? (
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 shadow-2xs">
              <UploadCloud className="w-7 h-7" />
            </div>

            <h3 className="text-base font-semibold text-slate-800">
              Drag and drop your document here
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1 mb-5">
              Supports PDF, DOCX, XLSX, CSV, TXT, and Images (JPG, JPEG, PNG).
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              Browse Files
            </Button>
          </div>
        ) : (
          /* Selected File Preview */
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
              <FileTypeIcon fileType={getFileExtension(selectedFile.name)} className="w-6 h-6" />
            </div>

            <div className="text-sm font-semibold text-slate-900 max-w-md truncate">
              {selectedFile.name}
            </div>

            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
              <span>Size: {formatBytes(selectedFile.size)}</span>
              <span>•</span>
              <span className="uppercase font-mono">
                {getFileExtension(selectedFile.name).replace('.', '')}
              </span>
              <span>•</span>
              <span className="text-emerald-600 font-medium">Ready for upload</span>
            </div>

            {/* Remove File Button */}
            {!isUploading && (
              <button
                onClick={handleRemoveFile}
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-800 font-medium transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove selected file</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Upload Progress Bar */}
      {isUploading && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Uploading to FastAPI Backend...</span>
            </span>
            <span className="font-mono text-slate-500">{uploadProgress}%</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-200 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload Trigger Action */}
      {selectedFile && !isUploading && (
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={handleRemoveFile}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={UploadCloud}
            onClick={handleUpload}
            loading={isUploading}
          >
            Upload and Process
          </Button>
        </div>
      )}

      {/* File Size Limits Guidelines Card */}
      <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          <span>Upload Limits & File Constraints</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white rounded-lg border border-slate-200/60">
            <div className="font-medium text-slate-700">PDF, DOCX, XLSX</div>
            <div className="text-slate-500 mt-0.5">Maximum: 20 MB</div>
          </div>
          <div className="p-3 bg-white rounded-lg border border-slate-200/60">
            <div className="font-medium text-slate-700">CSV, JPG, JPEG, PNG</div>
            <div className="text-slate-500 mt-0.5">Maximum: 10 MB</div>
          </div>
          <div className="p-3 bg-white rounded-lg border border-slate-200/60">
            <div className="font-medium text-slate-700">TXT Documents</div>
            <div className="text-slate-500 mt-0.5">Maximum: 5 MB</div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          Files are validated client-side first, then verified by FastAPI magic headers and MIME checkers before being placed in Cloudflare R2 storage.
        </p>
      </div>
    </div>
  );
}
