/**
 * File validation utilities for Document Intelligence System (DIS)
 */

export const SUPPORTED_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.xlsx',
  '.csv',
  '.txt',
  '.jpg',
  '.jpeg',
  '.png',
];

export const FILE_SIZE_LIMITS = {
  '.pdf': 20 * 1024 * 1024,   // 20 MB
  '.docx': 20 * 1024 * 1024,  // 20 MB
  '.xlsx': 20 * 1024 * 1024,  // 20 MB
  '.csv': 10 * 1024 * 1024,   // 10 MB
  '.jpg': 10 * 1024 * 1024,   // 10 MB
  '.jpeg': 10 * 1024 * 1024,  // 10 MB
  '.png': 10 * 1024 * 1024,   // 10 MB
  '.txt': 5 * 1024 * 1024,    // 5 MB
};

export const ACCEPT_STRING = SUPPORTED_EXTENSIONS.join(',');

export function getFileExtension(filename) {
  if (!filename) return '';
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.slice(lastDot).toLowerCase();
}

export function formatBytes(bytes, decimals = 1) {
  if (bytes === 0 || bytes === undefined || bytes === null) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function validateSelectedFile(file) {
  if (!file) {
    return { isValid: false, error: 'No file selected.' };
  }

  const extension = getFileExtension(file.name);

  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return {
      isValid: false,
      error: `Unsupported file format (${extension || 'unknown'}). Supported formats: PDF, DOCX, XLSX, CSV, TXT, JPG, JPEG, PNG.`,
    };
  }

  if (file.size === 0) {
    return {
      isValid: false,
      error: 'Empty files are not allowed.',
    };
  }

  const maxAllowed = FILE_SIZE_LIMITS[extension];
  if (file.size > maxAllowed) {
    return {
      isValid: false,
      error: `File size (${formatBytes(file.size)}) exceeds the maximum allowed limit for ${extension.toUpperCase()} (${formatBytes(maxAllowed)}).`,
    };
  }

  return { isValid: true, error: null };
}
