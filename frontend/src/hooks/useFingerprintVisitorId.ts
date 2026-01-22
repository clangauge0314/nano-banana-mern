import { useEffect, useState } from "react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export function useFingerprintVisitorId() {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        const generatedVisitorId = result.visitorId;

        try {
          const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: "GET",
            credentials: "include",
            headers: {
              "X-Visitor-Id": generatedVisitorId,
              "Content-Type": "application/json",
            },
          });

          if (response.ok) {
            setVisitorId(generatedVisitorId);
          } else {
            throw new Error("서버 연결 실패");
          }
        } catch (apiError) {
          const fallbackId = `temp_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 11)}`;

          try {
            await fetch(`${API_BASE_URL}/api/users`, {
              method: "GET",
              credentials: "include",
              headers: {
                "X-Visitor-Id": fallbackId,
                "Content-Type": "application/json",
              },
            });
          } catch {}

          setVisitorId(fallbackId);
        }
      } catch (e) {
        setError(e);
        const fallbackId = `temp_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 11)}`;
        setVisitorId(fallbackId);
      } finally {
        setIsLoading(false);
      }
    };

    run();
  }, []);

  return { visitorId, isLoading, error };
}
