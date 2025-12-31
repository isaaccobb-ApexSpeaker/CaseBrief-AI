import type { 
  ConnectorAdapter, 
  ConnectorConfig, 
  ConnectorType, 
  ConnectionDetails, 
  FileMetadata, 
  SyncResult 
} from "./types";

export abstract class BaseConnectorAdapter implements ConnectorAdapter {
  abstract readonly type: ConnectorType;
  abstract readonly config: ConnectorConfig;
  
  protected connectionDetails: ConnectionDetails | null = null;
  
  abstract connect(credentials: Record<string, string>): Promise<ConnectionDetails>;
  abstract disconnect(): Promise<void>;
  abstract listFiles(folderId?: string): Promise<FileMetadata[]>;
  abstract downloadFile(fileId: string): Promise<Buffer>;
  
  async getStatus(): Promise<ConnectionDetails> {
    if (!this.connectionDetails) {
      return {
        connectorId: this.type,
        status: "disconnected",
      };
    }
    return this.connectionDetails;
  }
  
  async syncToMatter(matterId: string, fileIds: string[]): Promise<SyncResult> {
    const errors: string[] = [];
    let filesImported = 0;
    
    for (const fileId of fileIds) {
      try {
        const fileData = await this.downloadFile(fileId);
        filesImported++;
      } catch (error) {
        errors.push(`Failed to import file ${fileId}: ${error}`);
      }
    }
    
    return {
      success: errors.length === 0,
      filesImported,
      errors,
      lastSyncAt: new Date(),
    };
  }
  
  protected setConnected(details: Partial<ConnectionDetails>): ConnectionDetails {
    this.connectionDetails = {
      connectorId: this.type,
      status: "connected",
      connectedAt: new Date(),
      ...details,
    };
    return this.connectionDetails;
  }
  
  protected setDisconnected(): void {
    this.connectionDetails = {
      connectorId: this.type,
      status: "disconnected",
    };
  }
  
  protected setError(error: string): ConnectionDetails {
    this.connectionDetails = {
      connectorId: this.type,
      status: "error",
      error,
    };
    return this.connectionDetails;
  }
}
