// Export auth models (required for Replit Auth)
export * from "./models/auth";

import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Enums
export const matterStatusEnum = pgEnum("matter_status", ["Active", "Pending", "Closed", "Archived"]);
export const practiceAreaEnum = pgEnum("practice_area", ["family_law", "personal_injury", "employment_law", "criminal_defense", "civil_litigation"]);
export const documentTypeEnum = pgEnum("document_type", ["pleading", "financial_statement", "transcript", "exhibit", "correspondence", "medical_record", "other"]);
export const taskPriorityEnum = pgEnum("task_priority", ["Low", "Medium", "High"]);
export const taskStatusEnum = pgEnum("task_status", ["Pending", "In Progress", "Completed"]);
export const userRoleEnum = pgEnum("user_role", ["Owner", "Attorney", "Paralegal", "Viewer"]);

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
