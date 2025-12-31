import { useEffect, useState, useRef } from "react";
import { useAuth } from "./use-auth";

interface ProgressUpdate {
  documentId: string;
  jobId: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  estimatedTimeRemaining?: number;
  message?: string;
  error?: string;
}

interface DocumentProgress {
  [documentId: string]: ProgressUpdate;
}

export function useDocumentProgress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<DocumentProgress>({});
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!user) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);

      ws.send(JSON.stringify({
        type: "authenticate",
        userId: user.id,
        organizationId: user.id,
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === "progress_update") {
          const update = message.data as ProgressUpdate;
          setProgress(prev => ({
            ...prev,
            [update.documentId]: update,
          }));

          if (update.status === "completed" || update.status === "failed") {
            setTimeout(() => {
              setProgress(prev => {
                const newProgress = { ...prev };
                delete newProgress[update.documentId];
                return newProgress;
              });
            }, 5000);
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsConnected(false);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [user]);

  return {
    progress,
    isConnected,
  };
}
