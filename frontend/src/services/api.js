import axios from 'axios';

/**
 * Centralized API Service for Document Intelligence System (DIS)
 *
 * Configurable via VITE_API_BASE_URL environment variable.
 * Default: http://localhost:8000
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    Accept: 'application/json',
  },
});

// Response interceptor for consistent error extraction
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected network error occurred.';
    let statusCode = null;

    if (error.response) {
      statusCode = error.response.status;
      const data = error.response.data;

      if (data && typeof data === 'object') {
        if (data.detail) {
          errorMessage = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
        } else if (data.message) {
          errorMessage = data.message;
        }
      } else if (typeof data === 'string') {
        errorMessage = data;
      }

      if (statusCode === 404) {
        errorMessage = errorMessage || 'Document or endpoint not found.';
      } else if (statusCode === 413) {
        errorMessage = errorMessage || 'File size exceeds server limit.';
      } else if (statusCode === 400) {
        errorMessage = errorMessage || 'Invalid request parameters.';
      } else if (statusCode === 500) {
        errorMessage = errorMessage || 'Internal server error occurred.';
      }
    } else if (error.request) {
      errorMessage = `Cannot connect to server at ${API_BASE_URL}. Ensure the FastAPI backend is running and CORS is enabled.`;
    } else if (error.message) {
      errorMessage = error.message;
    }

    const enhancedError = new Error(errorMessage);
    enhancedError.statusCode = statusCode;
    enhancedError.originalError = error;
    return Promise.reject(enhancedError);
  }
);

/**
 * Upload a document to FastAPI backend
 * Endpoint: POST /documents/upload
 * Field: file (multipart/form-data)
 */
export async function uploadDocument(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percentCompleted);
      }
    },
  });

  return response.data;
}


export async function uploadMultipleDocuments(files, onUploadProgress) {
  const formData = new FormData();

  // Append every file using the same field name
  files.forEach((file) => {
    formData.append('files', file);
  });

  const response = await apiClient.post(
    '/documents/upload-multiple',
    formData,
    {
      // Let Axios/browser set the multipart boundary automatically
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          onUploadProgress(percentCompleted);
        }
      },
    }
  );

  return response.data;
}



/**
 * Retrieve document details, processing status, and AI results
 * Endpoint: GET /documents/{document_id}
 */
export async function getDocumentById(documentId) {
  if (!documentId) {
    throw new Error('documentId is required');
  }
  const response = await apiClient.get(`/documents/${documentId}`);
  return response.data;
}

/**
 * Retrieve list of all documents with search, category, status, and pagination
 * Endpoint: GET /documents
 */
export async function getDocuments({ page = 1, limit = 50, status = '', category = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (page) params.append('page', page);
  if (limit) params.append('limit', limit);
  if (status && status !== 'all') params.append('status', status);
  if (category && category !== 'all') params.append('category', category);
  if (search && search.trim()) params.append('search', search.trim());

  const response = await apiClient.get(`/documents?${params.toString()}`);
  return response.data;
}

/**
 * Backward-compatible alias for getDocuments
 */
export const fetchDocumentsList = getDocuments;

/**
 * Health check endpoint
 * Endpoint: GET /health
 */
export async function checkBackendHealth() {
  try {
    const response = await apiClient.get('/health', { timeout: 5000 });
    return {
      isHealthy: response.data?.status === 'healthy' || response.status === 200,
      data: response.data,
      url: API_BASE_URL,
    };
  } catch (error) {
    return {
      isHealthy: false,
      error: error.message,
      url: API_BASE_URL,
    };
  }
}

/**
 * Root endpoint check
 * Endpoint: GET /
 */
export async function checkRootApi() {
  try {
    const response = await apiClient.get('/', { timeout: 5000 });
    return response.data;
  } catch (error) {
    return { message: error.message };
  }
}

export { API_BASE_URL };
export default apiClient;
