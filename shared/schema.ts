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

// Organizations table
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  practiceAreas: text("practice_areas").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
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
  templateId: text("template_id").notNull(), // Links to frontend template
  summary: text("summary"),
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
