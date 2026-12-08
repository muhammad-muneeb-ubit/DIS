import { useState, useEffect, useRef, useCallback } from 'react';
import { getDocumentById } from '../services/api';
import { updateLocalDocument } from '../services/localDocumentStore';

/**
 * Hook to poll document status from GET /documents/{document_id}
 *
 * Polling continues while processingStatus is 'uploaded' or 'processing'.
 * Polling stops immediately when status reaches 'completed' or 'failed'.
 */
export function useDocumentPolling(documentId, options = {}) {
  const {
    intervalMs = 2500,
    maxAttempts = 40, // ~100 seconds timeout
    enabled = true,
  } = options;

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const [pollCount, setPollCount] = useState(0);

  const timerRef = useRef(null);
  const attemptsRef = useRef(0);

  const fetchDoc = useCallback(async (isInitial = false) => {
    if (!documentId) return;

    if (isInitial) {
      setLoading(true);
    }

    try {
      const res = await getDocumentById(documentId);
      const docData = res?.data;

      if (docData) {
        setDocument(docData);
        setError(null);

        // Keep local storage cache in sync
        updateLocalDocument(documentId, {
          fileName: docData.fileName,
          fileType: docData.fileType,
          fileSize: docData.fileSize,
          documentCategory: docData.documentCategory,
          processingStatus: docData.processingStatus,
          processedAt: docData.processedAt,
        });

        // Determine if we should continue polling
        const status = docData.processingStatus;
        const isFinished = status === 'completed' || status === 'failed';

        if (isFinished) {
          setIsPolling(false);
          if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
          }
          return docData;
        }
      }
    } catch (err) {
      console.error('Document polling fetch error:', err);
      setError(err.message || 'Failed to retrieve document status.');
    } finally {
      if (isInitial) {
        setLoading(false);
      }
    }
  }, [documentId]);

  useEffect(() => {
    if (!documentId || !enabled) return;

    let isMounted = true;
    attemptsRef.current = 0;
    setPollCount(0);

    const executePollCycle = async () => {
      attemptsRef.current += 1;
      setPollCount(attemptsRef.current);

      const doc = await fetchDoc(attemptsRef.current === 1);

      if (!isMounted) return;

      const status = doc?.processingStatus;
      const isFinished = status === 'completed' || status === 'failed';

      if (!isFinished && attemptsRef.current < maxAttempts) {
        setIsPolling(true);
        timerRef.current = setTimeout(executePollCycle, intervalMs);
      } else {
        setIsPolling(false);
        if (attemptsRef.current >= maxAttempts && !isFinished) {
          setError('Polling timed out. Document may still be processing on the server.');
        }
      }
    };

    executePollCycle();

    return () => {
      isMounted = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [documentId, enabled, intervalMs, maxAttempts, fetchDoc]);

  const manualRefetch = useCallback(() => {
    return fetchDoc(false);
  }, [fetchDoc]);

  return {
    document,
    loading,
    error,
    isPolling,
    pollCount,
    refetch: manualRefetch,
  };
}
