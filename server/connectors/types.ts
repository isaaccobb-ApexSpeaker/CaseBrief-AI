export type ConnectorType = 
  | "clio" 
  | "mycase" 
  | "dropbox" 
  | "google_drive" 
  | "email";

export type ConnectionStatus = 
  | "disconnected" 
  | "pending" 
  | "connected" 
  | "error";

export interface ConnectorConfig {
  id: ConnectorType;
  name: string;
  description: string;
  icon: string;
  category: "practice_management" | "cloud_storage" | "communication";
  authType: "oauth2" | "api_key" | "email_forwarding";
  enabled: boolean;
  docsUrl?: string;
}

export interface ConnectionDetails {
  connectorId: ConnectorType;
  status: ConnectionStatus;
  connectedAt?: Date;
  lastSyncAt?: Date;
  accountName?: string;
  accountEmail?: string;
  error?: string;
  metadata?: Record<string, any>;
}

export interface SyncResult {
  success: boolean;
  filesImported: number;
  errors: string[];
  lastSyncAt: Date;
}

export interface FileMetadata {
  id: string;
  name: string;
  path: string;
  mimeType: string;
  size: number;
  modifiedAt: Date;
  externalId: string;
}

export interface ConnectorAdapter {
  readonly type: ConnectorType;
  readonly config: ConnectorConfig;
  
  connect(credentials: Record<string, string>): Promise<ConnectionDetails>;
  disconnect(): Promise<void>;
  getStatus(): Promise<ConnectionDetails>;
  
  listFiles(folderId?: string): Promise<FileMetadata[]>;
  downloadFile(fileId: string): Promise<Buffer>;
  
  syncToMatter?(matterId: string, fileIds: string[]): Promise<SyncResult>;
}

export const CONNECTOR_CONFIGS: Record<ConnectorType, ConnectorConfig> = {
  clio: {
    id: "clio",
    name: "Clio",
    description: "Connect to Clio to import case files and sync matter data",
    icon: "Scale",
    category: "practice_management",
    authType: "oauth2",
    enabled: true,
    docsUrl: "https://app.clio.com/api/v4/documentation",
  },
  mycase: {
    id: "mycase",
    name: "MyCase",
    description: "Import documents and case data from MyCase",
    icon: "Briefcase",
    category: "practice_management",
    authType: "oauth2",
    enabled: true,
    docsUrl: "https://www.mycase.com/api-documentation",
  },
  dropbox: {
    id: "dropbox",
    name: "Dropbox",
    description: "Import documents directly from your Dropbox folders",
    icon: "Cloud",
    category: "cloud_storage",
    authType: "oauth2",
    enabled: true,
    docsUrl: "https://www.dropbox.com/developers/documentation",
  },
  google_drive: {
    id: "google_drive",
    name: "Google Drive",
    description: "Connect Google Drive to import case documents",
    icon: "HardDrive",
    category: "cloud_storage",
    authType: "oauth2",
    enabled: true,
    docsUrl: "https://developers.google.com/drive/api/guides/about-sdk",
  },
  email: {
    id: "email",
    name: "Email Forwarding",
    description: "Forward emails to automatically ingest attachments",
    icon: "Mail",
    category: "communication",
    authType: "email_forwarding",
    enabled: true,
  },
};
