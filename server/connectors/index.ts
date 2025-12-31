// Export all connector types and utilities
export * from "./types";
export * from "./base-adapter";
export * from "./connector-manager";

// Export individual adapters for direct use if needed
export { ClioAdapter } from "./adapters/clio-adapter";
export { MyCaseAdapter } from "./adapters/mycase-adapter";
export { DropboxAdapter } from "./adapters/dropbox-adapter";
export { GoogleDriveAdapter } from "./adapters/google-drive-adapter";
export { EmailAdapter } from "./adapters/email-adapter";
