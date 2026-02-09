import type { Express, Router } from "express";
import type { Server } from "http";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { registerChatbotRoutes } from "./chatbot-routes";
import { registerBriefRoutes } from "./brief-routes";
import { registerCitationRoutes } from "./citation-routes";
import { registerReporterRoutes } from "./reporter-routes";
import { storage } from "./storage";
import { documentProcessor } from "./document-processor";
import { db } from "./db";
import { processingJobs } from "@shared/schema";
import { eq } from "drizzle-orm";
import connectorRoutes from "./connector-routes";
import securityRoutes from "./security-routes";
import { registerBillingRoutes } from "./billing-routes";
import {
  insertMatterSchema,
  insertDocumentSchema,
  insertTimelineEventSchema,
  insertClaimSchema,
  insertTaskSchema,
  insertMissingDocumentSchema,
  insertSummaryBulletSchema,
  insertLeadSchema,
} from "@shared/schema";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Wire up auth (must be before other routes)
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Wire up object storage routes
  registerObjectStorageRoutes(app);
  
  // Wire up connector routes (integrations)
  app.use("/api/connectors", connectorRoutes);
  
  // Wire up security routes
  app.use("/api/security", securityRoutes);
  
  // Wire up billing routes
  registerBillingRoutes(app as unknown as Router);
  
  // Wire up chatbot routes (public, no auth required)
  registerChatbotRoutes(app);
  
  // Wire up brief generation routes
  registerBriefRoutes(app);
  
  // Wire up citation verification routes
  registerCitationRoutes(app);
  
  // Wire up court reporter portal routes
  registerReporterRoutes(app);

  // ======================
  // LEAD CAPTURE ROUTE (public)
  // ======================
  app.post("/api/leads", async (req, res) => {
    try {
      const parsed = insertLeadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid email address" });
      }
      
      await storage.createLead(parsed.data);
      res.status(201).json({ success: true, message: "Thank you! We'll be in touch soon." });
    } catch (error: any) {
      if (error?.code === '23505') {
        res.status(200).json({ success: true, message: "You're already on our list!" });
      } else {
        console.error("Error capturing lead:", error);
        res.status(500).json({ error: "Failed to submit. Please try again." });
      }
    }
  });

  // ======================
  // MATTER ROUTES
  // ======================
  
  // Get all matters for user's organization
  app.get("/api/matters", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matters = await storage.getMattersByUser(userId);
      res.json(matters);
    } catch (error) {
      console.error("Error fetching matters:", error);
      res.status(500).json({ message: "Failed to fetch matters" });
    }
  });

  // Get single matter
  app.get("/api/matters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matter = await storage.getMatterById(req.params.id, userId);
      if (!matter) {
        return res.status(404).json({ message: "Matter not found" });
      }
      res.json(matter);
    } catch (error) {
      console.error("Error fetching matter:", error);
      res.status(500).json({ message: "Failed to fetch matter" });
    }
  });

  // Create matter
  app.post("/api/matters", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clientSchema = insertMatterSchema.omit({ organizationId: true, isOverLimit: true });
      const data = clientSchema.parse(req.body);
      const matter = await storage.createMatter(data as any, userId);
      res.json(matter);
    } catch (error) {
      console.error("Error creating matter:", error);
      res.status(500).json({ message: "Failed to create matter" });
    }
  });

  // Update matter
  app.patch("/api/matters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matter = await storage.updateMatter(req.params.id, req.body, userId);
      if (!matter) {
        return res.status(404).json({ message: "Matter not found" });
      }
      res.json(matter);
    } catch (error) {
      console.error("Error updating matter:", error);
      res.status(500).json({ message: "Failed to update matter" });
    }
  });

  // ======================
  // DOCUMENT ROUTES
  // ======================
  
  // Get documents for a matter
  app.get("/api/matters/:matterId/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getDocumentsByMatter(req.params.matterId, userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Create document metadata after upload
  app.post("/api/matters/:matterId/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertDocumentSchema.parse({
        ...req.body,
        matterId: req.params.matterId,
        uploadedBy: userId,
      });
      const document = await storage.createDocument(data, userId);
      res.json(document);
    } catch (error) {
      console.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  // Process document (trigger AI analysis)
  app.post("/api/documents/:documentId/process", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matterId, extractText, generateSummary, extractTimeline, generateEmbeddings } = req.body;

      const jobIds = await documentProcessor.processDocument({
        documentId: req.params.documentId,
        matterId,
        organizationId: userId,
        extractText,
        generateSummary,
        extractTimeline,
        generateEmbeddings,
      });

      res.json({ jobIds, message: "Processing started" });
    } catch (error: any) {
      console.error("Error processing document:", error);
      res.status(500).json({ message: error.message || "Failed to process document" });
    }
  });

  // Get processing job status
  app.get("/api/jobs/:jobId", isAuthenticated, async (req: any, res) => {
    try {
      const [job] = await db
        .select()
        .from(processingJobs)
        .where(eq(processingJobs.id, req.params.jobId))
        .limit(1);

      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job status" });
    }
  });

  // Get all jobs for a document
  app.get("/api/documents/:documentId/jobs", isAuthenticated, async (req: any, res) => {
    try {
      const jobs = await db
        .select()
        .from(processingJobs)
        .where(eq(processingJobs.documentId, req.params.documentId));

      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  // ======================
  // TIMELINE ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/timeline", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const events = await storage.getTimelineEventsByMatter(req.params.matterId, userId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching timeline:", error);
      res.status(500).json({ message: "Failed to fetch timeline" });
    }
  });

  // ======================
  // CLAIMS ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/claims", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const claims = await storage.getClaimsByMatter(req.params.matterId, userId);
      res.json(claims);
    } catch (error) {
      console.error("Error fetching claims:", error);
      res.status(500).json({ message: "Failed to fetch claims" });
    }
  });

  // ======================
  // TASKS ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/tasks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasksByMatter(req.params.matterId, userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  // ======================
  // SUMMARY ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/summary", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bullets = await storage.getSummaryBulletsByMatter(req.params.matterId, userId);
      res.json(bullets);
    } catch (error) {
      console.error("Error fetching summary:", error);
      res.status(500).json({ message: "Failed to fetch summary" });
    }
  });

  // ======================
  // MISSING DOCS ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/missing-documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const docs = await storage.getMissingDocumentsByMatter(req.params.matterId, userId);
      res.json(docs);
    } catch (error) {
      console.error("Error fetching missing documents:", error);
      res.status(500).json({ message: "Failed to fetch missing documents" });
    }
  });

  // ======================
  // AUDIT LOG ROUTES
  // ======================
  
  app.get("/api/matters/:matterId/audit-log", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const logs = await storage.getAuditLogByMatter(req.params.matterId, userId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit log:", error);
      res.status(500).json({ message: "Failed to fetch audit log" });
    }
  });

  // ======================
  // AI PROCESSING ROUTES (Stub for now)
  // ======================
  
  // Trigger AI processing for a document
  app.post("/api/documents/:id/process", isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Implement actual AI processing with OpenAI
      // For now, just simulate processing
      res.json({ message: "Processing started", documentId: req.params.id });
    } catch (error) {
      console.error("Error processing document:", error);
      res.status(500).json({ message: "Failed to process document" });
    }
  });

  return httpServer;
}
