import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

interface ProgressUpdate {
  documentId: string;
  jobId: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number; // 0-100
  estimatedTimeRemaining?: number; // seconds
  message?: string;
  error?: string;
}

interface ClientConnection {
  ws: WebSocket;
  userId: string;
  organizationId: string;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, ClientConnection[]> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws" });

    this.wss.on("connection", (ws: WebSocket, req) => {
      console.log("WebSocket client connected");

      ws.on("message", (message: string) => {
        try {
          const data = JSON.parse(message.toString());
          
          if (data.type === "authenticate") {
            this.authenticateClient(ws, data.userId, data.organizationId);
          }
        } catch (error) {
          console.error("WebSocket message error:", error);
        }
      });

      ws.on("close", () => {
        this.removeClient(ws);
        console.log("WebSocket client disconnected");
      });

      ws.on("error", (error) => {
        console.error("WebSocket error:", error);
      });
    });

    console.log("WebSocket server initialized at /ws");
  }

  private authenticateClient(ws: WebSocket, userId: string, organizationId: string) {
    const clientId = organizationId;
    
    if (!this.clients.has(clientId)) {
      this.clients.set(clientId, []);
    }

    this.clients.get(clientId)!.push({ ws, userId, organizationId });
    
    ws.send(JSON.stringify({ type: "authenticated", success: true }));
  }

  private removeClient(ws: WebSocket) {
    this.clients.forEach((connections, clientId) => {
      const index = connections.findIndex((c: ClientConnection) => c.ws === ws);
      if (index !== -1) {
        connections.splice(index, 1);
        if (connections.length === 0) {
          this.clients.delete(clientId);
        }
      }
    });
  }

  sendProgressUpdate(organizationId: string, update: ProgressUpdate) {
    const connections = this.clients.get(organizationId);
    if (!connections) return;

    const message = JSON.stringify({
      type: "progress_update",
      data: update,
    });

    connections.forEach(({ ws }) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }

  broadcast(message: any) {
    if (!this.wss) return;

    const payload = JSON.stringify(message);
    
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  close() {
    if (this.wss) {
      this.wss.close();
    }
  }
}

export const wsManager = new WebSocketManager();
export type { ProgressUpdate };
