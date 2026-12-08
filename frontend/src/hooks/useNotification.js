import { useState, useCallback } from 'react';

export function useNotification(timeout = 4000) {
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback(
    ({ type = 'info', message, title = '' }) => {
      setNotification({ type, message, title });
      if (timeout > 0) {
        setTimeout(() => {
          setNotification(null);
        }, timeout);
      }
    },
    [timeout]
  );

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return {
    notification,
    showNotification,
    clearNotification,
  };
}
