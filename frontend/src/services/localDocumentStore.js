/**
 * Local Document Tracker
 *
 * Keeps track of documents uploaded by the user through the UI during this
 * session (persisted in localStorage). This ensures that real documents uploaded
 * by the user to the FastAPI backend can be viewed and re-visited from the
 * Dashboard and All Documents table even before the backend team implements
 * the `GET /documents` list endpoint!
 */

const STORAGE_KEY = 'dis_uploaded_documents';

export function getLocalDocuments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to read local documents from storage', e);
    return [];
  }
}

export function saveUploadedDocument(doc) {
  if (!doc || !doc.documentId) return;
  try {
    const existing = getLocalDocuments();
    const filtered = existing.filter((d) => d.documentId !== doc.documentId);
    const updated = [
      {
        documentId: doc.documentId,
        fileName: doc.fileName || 'Untitled Document',
        fileLink: doc.fileLink || '',
        fileType: doc.fileType || (doc.fileName ? doc.fileName.split('.').pop().toLowerCase() : 'pdf'),
        fileSize: doc.fileSize || 0,
        processingStatus: doc.processingStatus || 'uploaded',
        documentCategory: doc.documentCategory || 'other',
        uploadedAt: doc.uploadedAt || new Date().toISOString(),
        processedAt: doc.processedAt || null,
      },
      ...filtered,
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save document to local storage', e);
  }
}

export function updateLocalDocument(documentId, updates) {
  if (!documentId) return;
  try {
    const existing = getLocalDocuments();
    const updated = existing.map((doc) => {
      if (doc.documentId === documentId) {
        return { ...doc, ...updates };
      }
      return doc;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to update local document', e);
  }
}

export function clearLocalDocuments() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear local documents', e);
  }
}
