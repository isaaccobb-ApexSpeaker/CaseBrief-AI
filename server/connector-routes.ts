import { Router } from "express";
import crypto from "crypto";
import { connectorManager, ConnectorType, CONNECTOR_CONFIGS } from "./connectors";
import { isAuthenticated } from "./replit_integrations/auth";

const router = Router();

/**
 * GET /api/connectors
 * List all available connectors with their configurations
 */
router.get("/", isAuthenticated, async (req, res) => {
  try {
    const connectors = connectorManager.getAllConnectors();
    const statuses = await connectorManager.getAllConnectionStatuses();
    
    const response = connectors.map(connector => {
      const status = statuses.find(s => s.connectorId === connector.id);
      return {
        ...connector,
        status: status?.status || "disconnected",
        accountName: status?.accountName,
        accountEmail: status?.accountEmail,
        connectedAt: status?.connectedAt,
        lastSyncAt: status?.lastSyncAt,
        error: status?.error,
      };
    });
    
    res.json(response);
  } catch (error) {
    console.error("[ConnectorRoutes] Error listing connectors:", error);
    res.status(500).json({ message: "Failed to list connectors" });
  }
});

/**
 * GET /api/connectors/:type/status
 * Get connection status for a specific connector
 */
router.get("/:type/status", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    const status = await connectorManager.getConnectionStatus(type);
    res.json(status);
  } catch (error) {
    console.error(`[ConnectorRoutes] Error getting status for ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to get connector status" });
  }
});

/**
 * GET /api/connectors/:type/auth-url
 * Get OAuth authorization URL for a connector
 */
router.get("/:type/auth-url", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    const state = req.query.state as string || crypto.randomUUID();
    
    const authUrl = connectorManager.getAuthorizationUrl(type, state);
    res.json({ authUrl, state });
  } catch (error) {
    console.error(`[ConnectorRoutes] Error getting auth URL for ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to get authorization URL" });
  }
});

/**
 * POST /api/connectors/:type/connect
 * Connect to a service (exchange auth code for tokens)
 */
router.post("/:type/connect", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    const credentials = req.body;
    
    const result = await connectorManager.connect(type, credentials);
    res.json(result);
  } catch (error) {
    console.error(`[ConnectorRoutes] Error connecting ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to connect" });
  }
});

/**
 * POST /api/connectors/:type/disconnect
 * Disconnect from a service
 */
router.post("/:type/disconnect", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    await connectorManager.disconnect(type);
    res.json({ success: true });
  } catch (error) {
    console.error(`[ConnectorRoutes] Error disconnecting ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to disconnect" });
  }
});

/**
 * GET /api/connectors/:type/files
 * List files from a connected service
 */
router.get("/:type/files", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    const folderId = req.query.folderId as string | undefined;
    
    const files = await connectorManager.listFiles(type, folderId);
    res.json(files);
  } catch (error) {
    console.error(`[ConnectorRoutes] Error listing files for ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to list files" });
  }
});

/**
 * POST /api/connectors/:type/import
 * Import files from a connected service to a matter
 */
router.post("/:type/import", isAuthenticated, async (req, res) => {
  try {
    const type = req.params.type as ConnectorType;
    const { matterId, fileIds } = req.body;
    
    if (!matterId || !fileIds || !Array.isArray(fileIds)) {
      return res.status(400).json({ message: "matterId and fileIds are required" });
    }
    
    const result = await connectorManager.importToMatter(type, matterId, fileIds);
    res.json(result);
  } catch (error) {
    console.error(`[ConnectorRoutes] Error importing from ${req.params.type}:`, error);
    res.status(500).json({ message: "Failed to import files" });
  }
});

/**
 * OAuth callback routes
 * TODO: Implement actual OAuth callback handling
 */
router.get("/:type/callback", async (req, res) => {
  const type = req.params.type;
  const code = req.query.code as string;
  const state = req.query.state as string;
  const error = req.query.error as string;
  
  console.log(`[ConnectorRoutes] OAuth callback for ${type}:`, { code: !!code, state, error });
  
  if (error) {
    // TODO: Handle OAuth error - redirect to settings page with error
    return res.redirect(`/settings?tab=integrations&error=${encodeURIComponent(error)}`);
  }
  
  // TODO: Exchange code for tokens and store connection
  // For now, redirect back to settings
  res.redirect(`/settings?tab=integrations&connector=${type}&connected=true`);
});

/**
 * Email webhook endpoint
 * TODO: Implement email ingestion webhook
 */
router.post("/email/webhook", async (req, res) => {
  // TODO: Implement webhook signature verification
  // TODO: Parse incoming email
  // TODO: Extract attachments
  // TODO: Create documents
  
  console.log("[ConnectorRoutes] Email webhook received - not implemented");
  res.status(200).json({ received: true });
});

export default router;
