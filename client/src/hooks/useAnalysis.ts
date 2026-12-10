import { useCallback, useEffect, useState } from "react";

import type { AnalysisResponse } from "../types/analysis";

const API_URL = import.meta.env.VITE_API_URL;

export function useWebsiteAnalysis(url?: string) {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!url) return;

    let cancelled = false;

    const fetchAnalysis = async () => {
      try {
        const res = await fetch(`${API_URL}/api/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url }),
        });

        const response = await res.json().catch(() => null);

        if (!res.ok) {
          throw new Error(
            response?.error ||
              "Unable to analyze this website right now. Please try again."
          );
        }

        if (!response?.analysis) {
          throw new Error("No analysis was returned from the server.");
        }

        if (!cancelled) {
          setData({
            analysis: response.analysis,
            screenshots: response.screenshots ?? [],
          });
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchAnalysis();

    return () => {
      cancelled = true;
    };
  }, [url, retryCount]);

  const retry = useCallback(() => {
    setError("");
    setLoading(true);
    setData(null);
    setRetryCount((count) => count + 1);
  }, []);

  return {
    data,
    loading,
    error,
    retry,
  };
}