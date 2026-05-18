import { useState, useCallback } from "react";
import { useNotification } from "../context/NotificationContext";

export const useApi = (apiFunction) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useNotification();

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFunction(...args);
        return result;
      } catch (err) {
        const errorMessage =
          err.response?.data?.message || err.message || "An error occurred";
        setError(errorMessage);
        showError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, showError],
  );

  return { execute, loading, error };
};
