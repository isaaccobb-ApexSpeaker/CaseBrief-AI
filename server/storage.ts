import { db } from "./db";
import { eq, and, desc, count } from "drizzle-orm";
import {
  organizations,
  organizationMembers,
  matters,
  documents,
  timelineEvents,
  claims,
  tasks,
  missingDocuments,
  summaryBullets,
  auditLog,
  leads,
  type Matter,
  type InsertMatter,
  type Document,
  type InsertDocument,
  type TimelineEvent,
  type Claim,
  type Task,
  type MissingDocument,
  type SummaryBullet,
  type AuditLog,
  type Organization,
  type InsertOrganization,
  type Lead,
  type InsertLead,
} from "@shared/schema";
import { getActiveMatterLimit, PlanType } from "@shared/plans";

export interface IStorage {
  // Organization methods
  getOrCreateOrganizationForUser(userId: string): Promise<Organization>;
  
  // Matter methods
  getMattersByUser(userId: string): Promise<Matter[]>;
  getMatterById(matterId: string, userId: string): Promise<Matter | undefined>;
  createMatter(data: InsertMatter, userId: string): Promise<Matter>;
  updateMatter(matterId: string, data: Partial<InsertMatter>, userId: string): Promise<Matter | undefined>;
  
  // Document methods
  getDocumentsByMatter(matterId: string, userId: string): Promise<Document[]>;
  createDocument(data: InsertDocument, userId: string): Promise<Document>;
  
  // Timeline methods
  getTimelineEventsByMatter(matterId: string, userId: string): Promise<TimelineEvent[]>;
  
  // Claims methods
  getClaimsByMatter(matterId: string, userId: string): Promise<Claim[]>;
  
  // Tasks methods
  getTasksByMatter(matterId: string, userId: string): Promise<Task[]>;
  
  // Missing documents methods
  getMissingDocumentsByMatter(matterId: string, userId: string): Promise<MissingDocument[]>;
  
  // Summary methods
  getSummaryBulletsByMatter(matterId: string, userId: string): Promise<SummaryBullet[]>;
  
  // Audit log methods
  getAuditLogByMatter(matterId: string, userId: string): Promise<AuditLog[]>;
  logAction(matterId: string | null, userId: string, action: string, details?: string): Promise<void>;
  
  // Lead capture methods
  createLead(data: InsertLead): Promise<Lead>;
}

export class DatabaseStorage implements IStorage {
  // Helper method to check if user has access to a matter
  private async userHasAccessToMatter(matterId: string, userId: string): Promise<boolean> {
    const [matter] = await db.select().from(matters).where(eq(matters.id, matterId)).limit(1);
    if (!matter) return false;
    
    const [member] = await db
      .select()
      .from(organizationMembers)
      .where(
        and(
          eq(organizationMembers.organizationId, matter.organizationId),
          eq(organizationMembers.userId, userId)
        )
      )
      .limit(1);
    
    return !!member;
  }

  async getOrCreateOrganizationForUser(userId: string): Promise<Organization> {
    // Check if user is already part of an organization
    const [existingMember] = await db
      .select({ organization: organizations })
      .from(organizationMembers)
      .innerJoin(organizations, eq(organizationMembers.organizationId, organizations.id))
      .where(eq(organizationMembers.userId, userId))
      .limit(1);
    
    if (existingMember) {
      return existingMember.organization;
    }
    
    // Create new organization for user
    const [newOrg] = await db
      .insert(organizations)
      .values({
        name: "My Law Firm",
        practiceAreas: ["civil_litigation"],
      })
      .returning();
    
    // Add user as owner
    await db.insert(organizationMembers).values({
      organizationId: newOrg.id,
      userId,
      role: "Owner",
    });
    
    return newOrg;
  }

  async getMattersByUser(userId: string): Promise<Matter[]> {
    // Get user's organization
    const org = await this.getOrCreateOrganizationForUser(userId);
    
    // Get all matters for the organization
    const allMatters = await db
      .select()
      .from(matters)
      .where(eq(matters.organizationId, org.id))
      .orderBy(desc(matters.updatedAt));
    
    return allMatters;
  }

  async getMatterById(matterId: string, userId: string): Promise<Matter | undefined> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return undefined;
    }
    
    const [matter] = await db.select().from(matters).where(eq(matters.id, matterId)).limit(1);
    return matter;
  }

  async createMatter(data: InsertMatter, userId: string): Promise<Matter> {
    const org = await this.getOrCreateOrganizationForUser(userId);
    
    const planType = (org.planType as PlanType) || "free";
    const limit = getActiveMatterLimit(planType);
    
    const [countResult] = await db
      .select({ count: count() })
      .from(matters)
      .where(and(
        eq(matters.organizationId, org.id),
        eq(matters.status, "Active")
      ));
    
    const currentActiveCount = countResult?.count || 0;
    const newMatterCount = currentActiveCount + 1;
    const isOverLimit = limit !== Infinity && newMatterCount > limit;
    
    const [matter] = await db
      .insert(matters)
      .values({
        ...data,
        organizationId: org.id,
        isOverLimit,
      })
      .returning();
    
    await this.logAction(matter.id, userId, "Created matter", `Matter "${matter.title}" created${isOverLimit ? " (over limit)" : ""}`);
    
    return matter;
  }

  async updateMatter(matterId: string, data: Partial<InsertMatter>, userId: string): Promise<Matter | undefined> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return undefined;
    }
    
    const [matter] = await db
      .update(matters)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(matters.id, matterId))
      .returning();
    
    if (matter) {
      await this.logAction(matter.id, userId, "Updated matter", JSON.stringify(data));
    }
    
    return matter;
  }

  async getDocumentsByMatter(matterId: string, userId: string): Promise<Document[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(documents).where(eq(documents.matterId, matterId)).orderBy(desc(documents.uploadDate));
  }

  async createDocument(data: InsertDocument, userId: string): Promise<Document> {
    if (!(await this.userHasAccessToMatter(data.matterId, userId))) {
      throw new Error("Unauthorized");
    }
    
    const [document] = await db.insert(documents).values(data).returning();
    
    await this.logAction(data.matterId, userId, "Uploaded document", `Document "${document.name}" uploaded`);
    
    return document;
  }

  async getTimelineEventsByMatter(matterId: string, userId: string): Promise<TimelineEvent[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(timelineEvents).where(eq(timelineEvents.matterId, matterId)).orderBy(timelineEvents.date);
  }

  async getClaimsByMatter(matterId: string, userId: string): Promise<Claim[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(claims).where(eq(claims.matterId, matterId));
  }

  async getTasksByMatter(matterId: string, userId: string): Promise<Task[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(tasks).where(eq(tasks.matterId, matterId));
  }

  async getMissingDocumentsByMatter(matterId: string, userId: string): Promise<MissingDocument[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(missingDocuments).where(eq(missingDocuments.matterId, matterId));
  }

  async getSummaryBulletsByMatter(matterId: string, userId: string): Promise<SummaryBullet[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(summaryBullets).where(eq(summaryBullets.matterId, matterId)).orderBy(summaryBullets.order);
  }

  async getAuditLogByMatter(matterId: string, userId: string): Promise<AuditLog[]> {
    if (!(await this.userHasAccessToMatter(matterId, userId))) {
      return [];
    }
    
    return db.select().from(auditLog).where(eq(auditLog.matterId, matterId)).orderBy(desc(auditLog.timestamp));
  }

  async logAction(matterId: string | null, userId: string, action: string, details?: string): Promise<void> {
    await db.insert(auditLog).values({
      matterId,
      userId,
      action,
      details,
    });
  }

  async createLead(data: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(data).returning();
    return lead;
  }
}

export const storage = new DatabaseStorage();
