import type { 
  ConnectorType, 
  ConnectorAdapter, 
  ConnectionDetails, 
  ConnectorConfig,
  CONNECTOR_CONFIGS
} from "./types";
import { ClioAdapter } from "./adapters/clio-adapter";
import { MyCaseAdapter } from "./adapters/mycase-adapter";
import { DropboxAdapter } from "./adapters/dropbox-adapter";
import { GoogleDriveAdapter } from "./adapters/google-drive-adapter";
import { EmailAdapter } from "./adapters/email-adapter";

/**
 * Connector Manager Service
 * 
 * Manages all external service integrations:
 * - Practice Management: Clio, MyCase
 * - Cloud Storage: Dropbox, Google Drive
 * - Communication: Email Forwarding
 * 
 * TODO: Implement persistent connection state storage
 * - Store connection details per organization
 * - Encrypt and store OAuth tokens
 * - Implement token refresh logic
 */
export class ConnectorManager {
  private adapters: Map<ConnectorType, ConnectorAdapter>;
  private organizationId: string | null = null;
  
  constructor() {
    this.adapters = new Map<ConnectorType, ConnectorAdapter>();
    this.adapters.set("clio", new ClioAdapter());
    this.adapters.set("mycase", new MyCaseAdapter());
    this.adapters.set("dropbox", new DropboxAdapter());
    this.adapters.set("google_drive", new GoogleDriveAdapter());
    this.adapters.set("email", new EmailAdapter());
  }
  
  /**
   * Set the organization context for connection management
   */
  setOrganization(organizationId: string): void {
    this.organizationId = organizationId;
    // TODO: Load saved connections for this organization
  }
  
  /**
   * Get all available connectors with their configurations
   */
  getAllConnectors(): ConnectorConfig[] {
    return Array.from(this.adapters.values()).map(adapter => adapter.config);
  }
  
  /**
   * Get connector by type
   */
  getConnector(type: ConnectorType): ConnectorAdapter | undefined {
    return this.adapters.get(type);
  }
  
  /**
   * Get connection status for all connectors
   */
  async getAllConnectionStatuses(): Promise<ConnectionDetails[]> {
    const statuses: ConnectionDetails[] = [];
    const adapters = Array.from(this.adapters.values());
    
    for (const adapter of adapters) {
      const status = await adapter.getStatus();
      statuses.push(status);
    }
    
    return statuses;
  }
  
  /**
   * Connect to a specific service
   */
  async connect(type: ConnectorType, credentials: Record<string, string>): Promise<ConnectionDetails> {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    const result = await adapter.connect(credentials);
    
    // TODO: Persist connection details to database
    // await this.saveConnectionDetails(result);
    
    return result;
  }
  
  /**
   * Disconnect from a specific service
   */
  async disconnect(type: ConnectorType): Promise<void> {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    await adapter.disconnect();
    
    // TODO: Remove connection details from database
    // await this.removeConnectionDetails(type);
  }
  
  /**
   * Get connection status for a specific connector
   */
  async getConnectionStatus(type: ConnectorType): Promise<ConnectionDetails> {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      return {
        connectorId: type,
        status: "disconnected",
        error: "Unknown connector type",
      };
    }
    
    return adapter.getStatus();
  }
  
  /**
   * List files from a connected service
   */
  async listFiles(type: ConnectorType, folderId?: string) {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    const status = await adapter.getStatus();
    if (status.status !== "connected") {
      throw new Error(`Connector ${type} is not connected`);
    }
    
    return adapter.listFiles(folderId);
  }
  
  /**
   * Download a file from a connected service
   */
  async downloadFile(type: ConnectorType, fileId: string) {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    const status = await adapter.getStatus();
    if (status.status !== "connected") {
      throw new Error(`Connector ${type} is not connected`);
    }
    
    return adapter.downloadFile(fileId);
  }
  
  /**
   * Import files to a matter
   */
  async importToMatter(type: ConnectorType, matterId: string, fileIds: string[]) {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    if (!adapter.syncToMatter) {
      throw new Error(`Connector ${type} does not support syncing to matter`);
    }
    
    return adapter.syncToMatter(matterId, fileIds);
  }
  
  /**
   * Get OAuth authorization URL for a connector
   */
  getAuthorizationUrl(type: ConnectorType, state: string): string {
    const adapter = this.adapters.get(type);
    if (!adapter) {
      throw new Error(`Unknown connector type: ${type}`);
    }
    
    // Type assertion since we know these adapters have this method
    const typedAdapter = adapter as any;
    if (typeof typedAdapter.getAuthorizationUrl !== "function") {
      throw new Error(`Connector ${type} does not support OAuth`);
    }
    
    return typedAdapter.getAuthorizationUrl(state);
  }
}

// Singleton instance
export const connectorManager = new ConnectorManager();
