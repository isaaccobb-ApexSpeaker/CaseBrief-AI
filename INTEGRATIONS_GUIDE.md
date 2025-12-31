# External Integrations Guide

## Overview

CaseBrief AI supports integration with external services to streamline document ingestion and case data synchronization. The connector system is modular, allowing easy addition of new integrations.

## Available Connectors

### Practice Management Systems

#### 1. Clio
**Status**: Placeholder (OAuth2 flow ready for implementation)  
**File**: `server/connectors/adapters/clio-adapter.ts`

**Capabilities**:
- Import documents from Clio matters
- Sync case/matter data
- Map Clio clients to CaseBrief clients

**TODO**:
- Register OAuth2 app at https://app.clio.com/settings/developer_applications
- Implement token exchange and refresh logic
- Implement Documents API integration
- Map Clio matter fields to CaseBrief schema

**Required Environment Variables**:
```
CLIO_CLIENT_ID=your_client_id
CLIO_CLIENT_SECRET=your_client_secret
CLIO_REDIRECT_URI=https://your-domain.com/api/connectors/clio/callback
```

#### 2. MyCase
**Status**: Placeholder (OAuth2 flow ready for implementation)  
**File**: `server/connectors/adapters/mycase-adapter.ts`

**Capabilities**:
- Import documents from MyCase cases
- Sync case data
- Map MyCase contacts to CaseBrief clients

**TODO**:
- Register OAuth2 app with MyCase
- Implement token exchange and refresh logic
- Implement Cases and Documents API integration
- Map MyCase fields to CaseBrief schema

**Required Environment Variables**:
```
MYCASE_CLIENT_ID=your_client_id
MYCASE_CLIENT_SECRET=your_client_secret
MYCASE_REDIRECT_URI=https://your-domain.com/api/connectors/mycase/callback
```

### Cloud Storage

#### 3. Dropbox
**Status**: Placeholder (Replit native integration available)  
**File**: `server/connectors/adapters/dropbox-adapter.ts`

**NOTE**: Replit has a native Dropbox integration that handles OAuth automatically. Consider using:
```
Integration ID: connector:ccfg_dropbox_01K49RKF1K3H5YEV4A3QXW28XT
```

**Capabilities**:
- Browse Dropbox folders
- Import documents to matters
- Support folder-based organization

**TODO**:
- Register app at https://www.dropbox.com/developers/apps
- Implement PKCE OAuth2 flow
- Implement folder picker UI
- Stream large file downloads

**Required Environment Variables**:
```
DROPBOX_APP_KEY=your_app_key
DROPBOX_APP_SECRET=your_app_secret
DROPBOX_REDIRECT_URI=https://your-domain.com/api/connectors/dropbox/callback
```

#### 4. Google Drive
**Status**: Placeholder (Replit native integration available)  
**File**: `server/connectors/adapters/google-drive-adapter.ts`

**NOTE**: Replit has a native Google Drive integration that handles OAuth automatically. Consider using:
```
Integration ID: connector:ccfg_google-drive_0F6D7EF5E22543468DB221F94F
```

**Capabilities**:
- Browse Google Drive folders
- Import documents to matters
- Export Google Docs to PDF for processing

**TODO**:
- Create project in Google Cloud Console
- Enable Drive API
- Configure OAuth consent screen
- Implement Drive Picker for folder selection
- Handle Google Docs export

**Required Environment Variables**:
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=https://your-domain.com/api/connectors/google-drive/callback
```

### Communication

#### 5. Email Forwarding
**Status**: Placeholder (webhook architecture defined)  
**File**: `server/connectors/adapters/email-adapter.ts`

**Capabilities**:
- Generate unique forwarding email per organization
- Auto-ingest email attachments
- Match emails to matters based on subject line

**Architecture**:
1. Generate forwarding email: `case-{hash}@ingest.casebrief.ai`
2. User forwards emails with case documents
3. Email provider sends webhook to `/api/connectors/email/webhook`
4. System extracts attachments and creates documents
5. Documents queued for AI processing

**TODO**:
- Set up email provider (SendGrid, Mailgun, or AWS SES)
- Configure inbound parse webhooks
- Implement webhook signature verification
- Implement subject line parsing for matter matching
- Store attachments in object storage

**Email Provider Options**:
- SendGrid Inbound Parse: https://docs.sendgrid.com/for-developers/parsing-email
- Mailgun Routes: https://documentation.mailgun.com/en/latest/api-routes.html
- AWS SES + Lambda: https://aws.amazon.com/ses/

**Required Environment Variables**:
```
EMAIL_DOMAIN=ingest.casebrief.ai
SENDGRID_WEBHOOK_SECRET=your_webhook_secret (or MAILGUN equivalent)
```

## Architecture

### File Structure
```
server/connectors/
├── types.ts              # Type definitions and configs
├── base-adapter.ts       # Abstract base class
├── connector-manager.ts  # Orchestration service
├── index.ts              # Exports
└── adapters/
    ├── clio-adapter.ts
    ├── mycase-adapter.ts
    ├── dropbox-adapter.ts
    ├── google-drive-adapter.ts
    └── email-adapter.ts
```

### Adding a New Connector

1. **Define config** in `server/connectors/types.ts`:
```typescript
export const CONNECTOR_CONFIGS: Record<ConnectorType, ConnectorConfig> = {
  // ... existing configs
  new_service: {
    id: "new_service",
    name: "New Service",
    description: "Description here",
    icon: "IconName",
    category: "practice_management",
    authType: "oauth2",
    enabled: true,
    docsUrl: "https://docs.example.com",
  },
};
```

2. **Create adapter** at `server/connectors/adapters/new-service-adapter.ts`:
```typescript
import { BaseConnectorAdapter } from "../base-adapter";
import { CONNECTOR_CONFIGS, type ConnectionDetails, type FileMetadata } from "../types";

export class NewServiceAdapter extends BaseConnectorAdapter {
  readonly type = "new_service" as const;
  readonly config = CONNECTOR_CONFIGS.new_service;
  
  async connect(credentials: Record<string, string>): Promise<ConnectionDetails> {
    // Implement OAuth flow
  }
  
  async disconnect(): Promise<void> {
    // Revoke tokens
  }
  
  async listFiles(folderId?: string): Promise<FileMetadata[]> {
    // List available files
  }
  
  async downloadFile(fileId: string): Promise<Buffer> {
    // Download file content
  }
}
```

3. **Register in manager** at `server/connectors/connector-manager.ts`:
```typescript
import { NewServiceAdapter } from "./adapters/new-service-adapter";

constructor() {
  this.adapters = new Map<ConnectorType, ConnectorAdapter>();
  // ... existing adapters
  this.adapters.set("new_service", new NewServiceAdapter());
}
```

4. **Add icon** to UI at `client/src/components/integrations/IntegrationsPanel.tsx`:
```typescript
const iconMap = {
  // ... existing icons
  NewIcon: NewIcon,
};
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/connectors` | List all connectors with status |
| GET | `/api/connectors/:type/status` | Get connector status |
| GET | `/api/connectors/:type/auth-url` | Get OAuth auth URL |
| POST | `/api/connectors/:type/connect` | Exchange code for tokens |
| POST | `/api/connectors/:type/disconnect` | Disconnect service |
| GET | `/api/connectors/:type/files` | List files from service |
| POST | `/api/connectors/:type/import` | Import files to matter |
| GET | `/api/connectors/:type/callback` | OAuth callback |
| POST | `/api/connectors/email/webhook` | Email ingestion webhook |

### UI Components

**IntegrationsPanel** (`client/src/components/integrations/IntegrationsPanel.tsx`):
- Displays all available connectors
- Shows connection status with color coding
- Provides connect/disconnect buttons
- Groups connectors by category
- Displays account info when connected
- Special handling for email forwarding address

**Access**: Settings > Integrations tab

## Security Considerations

1. **Token Storage**: OAuth tokens should be encrypted before storage
2. **Refresh Logic**: Implement token refresh before expiry
3. **Scope Minimization**: Request only necessary API scopes
4. **Webhook Verification**: Always verify webhook signatures
5. **Error Handling**: Don't leak sensitive info in error messages

## Implementation Priority

1. **High Priority**:
   - Email forwarding (lowest OAuth complexity)
   - Google Drive (Replit native integration available)
   - Dropbox (Replit native integration available)

2. **Medium Priority**:
   - Clio (common in legal industry)
   - MyCase (common in legal industry)

3. **Future**:
   - PracticePanther
   - Smokeball
   - Box
   - OneDrive

## Testing

### Manual Testing
1. Navigate to Settings > Integrations
2. Click "Connect" on any connector
3. Verify auth URL generation (placeholder)
4. Verify redirect to settings after callback
5. Verify disconnect functionality

### Development Note
All connectors are currently in development mode with placeholder implementations. The OAuth flows generate mock auth URLs and the file operations return mock data. Full implementation requires:
1. API credentials from each service
2. OAuth callback handling
3. Token storage implementation
4. Actual API integration

## Troubleshooting

**"Authorization code required" error**: The mock implementation expects a `code` parameter. In production, this would come from the OAuth callback.

**"Connector not connected" error**: Ensure the connector shows "Connected" status before attempting file operations.

**Missing icons**: Add the icon to `lucide-react` imports and the `iconMap` object in IntegrationsPanel.
