// Export auth models (required for Replit Auth)
export * from "./models/auth";

import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Enums
export const matterStatusEnum = pgEnum("matter_status", ["Active", "Pending", "Closed", "Archived"]);
export const practiceAreaEnum = pgEnum("practice_area", ["family_law", "personal_injury", "employment_law", "criminal_defense", "civil_litigation", "estate_planning"]);
export const documentTypeEnum = pgEnum("document_type", ["pleading", "financial_statement", "transcript", "exhibit", "correspondence", "medical_record", "other"]);
export const taskPriorityEnum = pgEnum("task_priority", ["Low", "Medium", "High"]);
export const taskStatusEnum = pgEnum("task_status", ["Pending", "In Progress", "Completed"]);
export const userRoleEnum = pgEnum("user_role", ["Owner", "Attorney", "Paralegal", "Viewer"]);
export const jobStatusEnum = pgEnum("job_status", ["queued", "processing", "completed", "failed", "retry", "dead_letter"]);
export const jobTypeEnum = pgEnum("job_type", ["extract_text", "generate_summary", "extract_timeline", "detect_contradictions", "generate_embeddings"]);
export const planTypeEnum = pgEnum("plan_type", ["free", "solo", "firm", "firmplus"]);
export const billingIntervalEnum = pgEnum("billing_interval", ["monthly", "annual"]);
export const renewalReminderTypeEnum = pgEnum("renewal_reminder_type", ["30_day", "14_day", "3_day", "renewal_day"]);

// Organizations table
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  practiceAreas: text("practice_areas").array(),
  planType: planTypeEnum("plan_type").notNull().default("free"),
  billingInterval: billingIntervalEnum("billing_interval"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
  trialEndsAt: timestamp("trial_ends_at"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  renewalReminderOptOut: boolean("renewal_reminder_opt_out").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Subscription renewal reminders log (for idempotency)
export const subscriptionRenewalReminders = pgTable("subscription_renewal_reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  reminderType: renewalReminderTypeEnum("reminder_type").notNull(),
  billingInterval: billingIntervalEnum("billing_interval").notNull(),
  cycleStart: timestamp("cycle_start").notNull(),
  cycleEnd: timestamp("cycle_end").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

// Organization members (join table)
export const organizationMembers = pgTable("organization_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: userRoleEnum("role").notNull().default("Viewer"),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Matters table
export const matters = pgTable("matters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  client: text("client").notNull(),
  opposingParty: text("opposing_party"),
  status: matterStatusEnum("status").notNull().default("Active"),
  practiceArea: practiceAreaEnum("practice_area").notNull(),
  templateId: text("template_id").notNull(),
  summary: text("summary"),
  isOverLimit: boolean("is_over_limit").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Documents table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: documentTypeEnum("type").notNull().default("other"),
  objectPath: text("object_path").notNull(), // Path to file in object storage
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  uploadDate: timestamp("upload_date").defaultNow().notNull(),
  fileSize: integer("file_size"), // in bytes
  mimeType: text("mime_type"),
  // AI-extracted content
  extractedText: text("extracted_text"),
  processedAt: timestamp("processed_at"),
  metadata: jsonb("metadata"), // Flexible field for doc-specific data
});

// Timeline events table
export const timelineEvents = pgTable("timeline_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // Stored as formatted string for flexibility
  title: text("title").notNull(),
  description: text("description"),
  source: text("source"), // Reference to source document
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Claims/Issues table
export const claims = pgTable("claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull(), // Contested, Agreed, Pending
  source: text("source"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tasks/Checklist items table
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  priority: taskPriorityEnum("priority").notNull().default("Medium"),
  status: taskStatusEnum("status").notNull().default("Pending"),
  dueDate: text("due_date"),
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Missing documents tracking table
export const missingDocuments = pgTable("missing_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  reason: text("reason"),
  priority: text("priority").notNull().default("Medium"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Summary bullets table (for verified summaries)
export const summaryBullets = pgTable("summary_bullets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  citations: jsonb("citations").notNull(), // Array of {docName, page, excerpt}
  confidence: text("confidence").notNull().default("High"), // High, Medium, Low
  verified: boolean("verified").notNull().default(false),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Audit log table
export const auditLog = pgTable("audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").references(() => matters.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: text("action").notNull(),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Processing jobs table (for async job queue)
export const processingJobs = pgTable("processing_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  type: jobTypeEnum("type").notNull(),
  status: jobStatusEnum("status").notNull().default("queued"),
  progress: integer("progress").notNull().default(0), // 0-100
  estimatedTimeRemaining: integer("estimated_time_remaining"), // seconds
  result: jsonb("result"), // Stores the output when completed
  error: text("error"),
  retryCount: integer("retry_count").notNull().default(0),
  maxRetries: integer("max_retries").notNull().default(3),
  priority: integer("priority").notNull().default(5), // 1-10, higher = more urgent
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  metadata: jsonb("metadata"), // Flexible field for job-specific data
});

// Document chunks table (for embeddings and RAG)
export const documentChunks = pgTable("document_chunks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
  contentHash: text("content_hash").notNull(), // For deduplication
  pageNumber: integer("page_number"),
  tokenCount: integer("token_count"),
  embedding: text("embedding"), // JSON-stringified vector
  metadata: jsonb("metadata"), // Page ranges, headers, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Cache table (for embeddings and API results)
export const cache = pgTable("cache", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  metadata: jsonb("metadata"), // Track hit count, size, etc.
});

// Cost tracking table
export const costTracking = pgTable("cost_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => documents.id, { onDelete: "set null" }),
  operation: text("operation").notNull(), // "ocr", "embedding", "summary", "gpt4"
  tokensUsed: integer("tokens_used"),
  cost: integer("cost"), // in cents
  savedBy: text("saved_by"), // "cache_hit", "deduplication", "skip_ocr"
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  metadata: jsonb("metadata"),
});

// ======================
// SECURITY TABLES
// ======================

// Organization security settings
export const organizationSecuritySettings = pgTable("organization_security_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }).unique(),
  doNotTrainOnData: boolean("do_not_train_on_data").notNull().default(true),
  enforceIpAllowlist: boolean("enforce_ip_allowlist").notNull().default(false),
  sessionTimeoutMinutes: integer("session_timeout_minutes").notNull().default(480), // 8 hours
  requireMfaForAdmins: boolean("require_mfa_for_admins").notNull().default(false),
  maxConcurrentSessions: integer("max_concurrent_sessions").notNull().default(5),
  downloadWatermark: boolean("download_watermark").notNull().default(false),
  auditLogRetentionDays: integer("audit_log_retention_days").notNull().default(365),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  updatedBy: varchar("updated_by").references(() => users.id),
});

// Session logs for session management
export const sessionLogs = pgTable("session_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  organizationId: varchar("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
  sessionToken: text("session_token").notNull(), // Hashed session identifier
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  location: text("location"), // Geo-located from IP
  status: text("status").notNull().default("active"), // active, expired, revoked
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastActivityAt: timestamp("last_activity_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  revokedAt: timestamp("revoked_at"),
  revokedBy: varchar("revoked_by").references(() => users.id),
  revokeReason: text("revoke_reason"),
});

// Download logs for audit trail
export const downloadLogs = pgTable("download_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => documents.id, { onDelete: "set null" }),
  matterId: varchar("matter_id").references(() => matters.id, { onDelete: "set null" }),
  resourceType: text("resource_type").notNull(), // "document", "summary", "timeline", "export"
  resourceName: text("resource_name").notNull(),
  fileFormat: text("file_format"), // "pdf", "docx", "html", "csv"
  fileSizeBytes: integer("file_size_bytes"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  metadata: jsonb("metadata"), // Additional context
});

// IP allowlist for organization access control
export const ipAllowlist = pgTable("ip_allowlist", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  ipAddress: text("ip_address").notNull(), // Can be single IP or CIDR range
  description: text("description"), // e.g., "Main Office", "VPN"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  createdBy: varchar("created_by").references(() => users.id),
  expiresAt: timestamp("expires_at"), // Optional expiration
});

// Relations
export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMembers),
  matters: many(matters),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [organizationMembers.userId],
    references: [users.id],
  }),
}));

export const mattersRelations = relations(matters, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [matters.organizationId],
    references: [organizations.id],
  }),
  documents: many(documents),
  timelineEvents: many(timelineEvents),
  claims: many(claims),
  tasks: many(tasks),
  missingDocuments: many(missingDocuments),
  summaryBullets: many(summaryBullets),
  auditLogs: many(auditLog),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  matter: one(matters, {
    fields: [documents.matterId],
    references: [matters.id],
  }),
  uploadedByUser: one(users, {
    fields: [documents.uploadedBy],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMatterSchema = createInsertSchema(matters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadDate: true,
});

export const insertTimelineEventSchema = createInsertSchema(timelineEvents).omit({
  id: true,
  createdAt: true,
});

export const insertClaimSchema = createInsertSchema(claims).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertMissingDocumentSchema = createInsertSchema(missingDocuments).omit({
  id: true,
  createdAt: true,
});

export const insertSummaryBulletSchema = createInsertSchema(summaryBullets).omit({
  id: true,
  createdAt: true,
});

export const insertProcessingJobSchema = createInsertSchema(processingJobs).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  completedAt: true,
});

export const insertDocumentChunkSchema = createInsertSchema(documentChunks).omit({
  id: true,
  createdAt: true,
});

export const insertCacheSchema = createInsertSchema(cache).omit({
  id: true,
  createdAt: true,
});

export const insertCostTrackingSchema = createInsertSchema(costTracking).omit({
  id: true,
  timestamp: true,
});

// Security insert schemas
export const insertOrganizationSecuritySettingsSchema = createInsertSchema(organizationSecuritySettings).omit({
  id: true,
  updatedAt: true,
});

export const insertSessionLogSchema = createInsertSchema(sessionLogs).omit({
  id: true,
  createdAt: true,
  lastActivityAt: true,
});

export const insertDownloadLogSchema = createInsertSchema(downloadLogs).omit({
  id: true,
  timestamp: true,
});

export const insertIpAllowlistSchema = createInsertSchema(ipAllowlist).omit({
  id: true,
  createdAt: true,
});

// Renewal reminder insert schema
export const insertSubscriptionRenewalReminderSchema = createInsertSchema(subscriptionRenewalReminders).omit({
  id: true,
  sentAt: true,
});

// Types
export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;

export type Matter = typeof matters.$inferSelect;
export type InsertMatter = z.infer<typeof insertMatterSchema>;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type TimelineEvent = typeof timelineEvents.$inferSelect;
export type InsertTimelineEvent = z.infer<typeof insertTimelineEventSchema>;

export type Claim = typeof claims.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type MissingDocument = typeof missingDocuments.$inferSelect;
export type InsertMissingDocument = z.infer<typeof insertMissingDocumentSchema>;

export type SummaryBullet = typeof summaryBullets.$inferSelect;
export type InsertSummaryBullet = z.infer<typeof insertSummaryBulletSchema>;

export type AuditLog = typeof auditLog.$inferSelect;

export type ProcessingJob = typeof processingJobs.$inferSelect;
export type InsertProcessingJob = z.infer<typeof insertProcessingJobSchema>;

export type DocumentChunk = typeof documentChunks.$inferSelect;
export type InsertDocumentChunk = z.infer<typeof insertDocumentChunkSchema>;

export type Cache = typeof cache.$inferSelect;
export type InsertCache = z.infer<typeof insertCacheSchema>;

export type CostTracking = typeof costTracking.$inferSelect;
export type InsertCostTracking = z.infer<typeof insertCostTrackingSchema>;

// Security types
export type OrganizationSecuritySettings = typeof organizationSecuritySettings.$inferSelect;
export type InsertOrganizationSecuritySettings = z.infer<typeof insertOrganizationSecuritySettingsSchema>;

export type SessionLog = typeof sessionLogs.$inferSelect;
export type InsertSessionLog = z.infer<typeof insertSessionLogSchema>;

export type DownloadLog = typeof downloadLogs.$inferSelect;
export type InsertDownloadLog = z.infer<typeof insertDownloadLogSchema>;

export type IpAllowlistEntry = typeof ipAllowlist.$inferSelect;
export type InsertIpAllowlistEntry = z.infer<typeof insertIpAllowlistSchema>;

export type SubscriptionRenewalReminder = typeof subscriptionRenewalReminders.$inferSelect;
export type InsertSubscriptionRenewalReminder = z.infer<typeof insertSubscriptionRenewalReminderSchema>;

// Chatbot conversations table
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Chatbot messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Leads table for email capture
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  source: text("source").default("landing_page"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLeadSchema = createInsertSchema(leads, {
  email: z.string().email("Invalid email address"),
}).omit({
  id: true,
  createdAt: true,
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

// Brief type enum
export const briefTypeEnum = pgEnum("brief_type", [
  "motion_to_compel",
  "motion_for_summary_judgment", 
  "legal_memorandum",
  "discovery_response",
  "trial_brief",
  "demand_letter",
  "settlement_brief"
]);

// Briefs table for AI-generated legal documents
export const briefs = pgTable("briefs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").notNull().references(() => matters.id, { onDelete: "cascade" }),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  briefType: briefTypeEnum("brief_type").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  citations: jsonb("citations"),
  generatedBy: varchar("generated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBriefSchema = createInsertSchema(briefs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Brief = typeof briefs.$inferSelect;
export type InsertBrief = z.infer<typeof insertBriefSchema>;

// Citation verification status enum
export const citationVerificationStatusEnum = pgEnum("citation_verification_status", [
  "pending",
  "processing",
  "completed",
  "failed"
]);

// Individual citation status enum
export const citationStatusEnum = pgEnum("citation_status", [
  "verified",
  "not_found",
  "misquoted",
  "misleading",
  "hallucinated",
  "pending"
]);

// Citation verifications table - stores verification requests
export const citationVerifications = pgTable("citation_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matterId: varchar("matter_id").references(() => matters.id, { onDelete: "cascade" }),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  sourceText: text("source_text").notNull(),
  sourceType: text("source_type").notNull(),
  status: citationVerificationStatusEnum("status").notNull().default("pending"),
  totalCitations: integer("total_citations").default(0),
  verifiedCount: integer("verified_count").default(0),
  issuesCount: integer("issues_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Individual citations table - stores each extracted citation and its verification result
export const citationResults = pgTable("citation_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  verificationId: varchar("verification_id").notNull().references(() => citationVerifications.id, { onDelete: "cascade" }),
  citationText: text("citation_text").notNull(),
  caseName: text("case_name"),
  reporter: text("reporter"),
  volume: text("volume"),
  page: text("page"),
  year: text("year"),
  court: text("court"),
  claimedProposition: text("claimed_proposition"),
  actualHolding: text("actual_holding"),
  status: citationStatusEnum("status").notNull().default("pending"),
  confidence: integer("confidence"),
  courtListenerId: text("court_listener_id"),
  courtListenerUrl: text("court_listener_url"),
  issues: text("issues").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCitationVerificationSchema = createInsertSchema(citationVerifications).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertCitationResultSchema = createInsertSchema(citationResults).omit({
  id: true,
  createdAt: true,
});

export type CitationVerification = typeof citationVerifications.$inferSelect;
export type InsertCitationVerification = z.infer<typeof insertCitationVerificationSchema>;
export type CitationResult = typeof citationResults.$inferSelect;
export type InsertCitationResult = z.infer<typeof insertCitationResultSchema>;

// ======================
// COURT REPORTER PORTAL
// ======================

// Summary workflow category enum
export const summaryWorkflowCategoryEnum = pgEnum("summary_workflow_category", [
  "deposition",
  "trial",
  "arbitration",
  "medical_records",
  "hearing",
  "conference",
  "interview"
]);

// Transcript status enum
export const transcriptStatusEnum = pgEnum("transcript_status", [
  "uploaded",
  "processing",
  "completed",
  "failed"
]);

// Court Reporter Organizations (separate from law firm organizations for white-label)
export const reporterOrganizations = pgTable("reporter_organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  brandName: text("brand_name"),
  brandLogoUrl: text("brand_logo_url"),
  brandPrimaryColor: text("brand_primary_color").default("#3B82F6"),
  brandSecondaryColor: text("brand_secondary_color").default("#1E40AF"),
  customDomain: text("custom_domain"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  footerText: text("footer_text"),
  planType: planTypeEnum("plan_type").notNull().default("solo"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Summary workflow templates (22+ specialized workflows)
export const summaryWorkflows = pgTable("summary_workflows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: summaryWorkflowCategoryEnum("category").notNull(),
  systemPrompt: text("system_prompt").notNull(),
  outputFormat: text("output_format").notNull(),
  includeCitations: boolean("include_citations").notNull().default(true),
  includePageRefs: boolean("include_page_refs").notNull().default(true),
  includeTimestamps: boolean("include_timestamps").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Transcript uploads for court reporters
export const transcripts = pgTable("transcripts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterOrgId: varchar("reporter_org_id").notNull().references(() => reporterOrganizations.id, { onDelete: "cascade" }),
  projectId: varchar("project_id").references(() => transcriptProjects.id, { onDelete: "set null" }),
  fileName: text("file_name").notNull(),
  objectPath: text("object_path").notNull(),
  mimeType: text("mime_type"),
  fileSize: integer("file_size"),
  pageCount: integer("page_count"),
  extractedText: text("extracted_text"),
  status: transcriptStatusEnum("status").notNull().default("uploaded"),
  caseTitle: text("case_title"),
  caseNumber: text("case_number"),
  witnessName: text("witness_name"),
  depositionDate: timestamp("deposition_date"),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  metadata: jsonb("metadata"),
});

// Transcript projects (group multiple transcripts for cross-analysis)
export const transcriptProjects = pgTable("transcript_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterOrgId: varchar("reporter_org_id").notNull().references(() => reporterOrganizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  clientName: text("client_name"),
  clientEmail: text("client_email"),
  caseTitle: text("case_title"),
  caseNumber: text("case_number"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Generated summaries for transcripts
export const transcriptSummaries = pgTable("transcript_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transcriptId: varchar("transcript_id").notNull().references(() => transcripts.id, { onDelete: "cascade" }),
  workflowId: varchar("workflow_id").notNull().references(() => summaryWorkflows.id),
  content: text("content").notNull(),
  format: text("format").notNull().default("markdown"),
  citationCount: integer("citation_count").default(0),
  wordCount: integer("word_count").default(0),
  generatedBy: varchar("generated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Multi-transcript analysis sessions (for cross-examination prep)
export const analysisSessionStatusEnum = pgEnum("analysis_session_status", [
  "active",
  "processing",
  "completed"
]);

export const multiTranscriptAnalysisSessions = pgTable("multi_transcript_analysis_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => transcriptProjects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  status: analysisSessionStatusEnum("status").notNull().default("active"),
  transcriptIds: text("transcript_ids").array().notNull(),
  contradictions: jsonb("contradictions"),
  timeline: jsonb("timeline"),
  keyFindings: jsonb("key_findings"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Analysis chat messages (for asking questions across transcripts)
export const analysisChatMessages = pgTable("analysis_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => multiTranscriptAnalysisSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  citations: jsonb("citations"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertReporterOrganizationSchema = createInsertSchema(reporterOrganizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTranscriptSchema = createInsertSchema(transcripts).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const insertTranscriptProjectSchema = createInsertSchema(transcriptProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTranscriptSummarySchema = createInsertSchema(transcriptSummaries).omit({
  id: true,
  createdAt: true,
});

export const insertMultiTranscriptAnalysisSessionSchema = createInsertSchema(multiTranscriptAnalysisSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalysisChatMessageSchema = createInsertSchema(analysisChatMessages).omit({
  id: true,
  createdAt: true,
});

// Types
export type ReporterOrganization = typeof reporterOrganizations.$inferSelect;
export type InsertReporterOrganization = z.infer<typeof insertReporterOrganizationSchema>;
export type Transcript = typeof transcripts.$inferSelect;
export type InsertTranscript = z.infer<typeof insertTranscriptSchema>;
export type TranscriptProject = typeof transcriptProjects.$inferSelect;
export type InsertTranscriptProject = z.infer<typeof insertTranscriptProjectSchema>;
export type TranscriptSummary = typeof transcriptSummaries.$inferSelect;
export type InsertTranscriptSummary = z.infer<typeof insertTranscriptSummarySchema>;
export type SummaryWorkflow = typeof summaryWorkflows.$inferSelect;
export type MultiTranscriptAnalysisSession = typeof multiTranscriptAnalysisSessions.$inferSelect;
export type InsertMultiTranscriptAnalysisSession = z.infer<typeof insertMultiTranscriptAnalysisSessionSchema>;
export type AnalysisChatMessage = typeof analysisChatMessages.$inferSelect;
export type InsertAnalysisChatMessage = z.infer<typeof insertAnalysisChatMessageSchema>;
