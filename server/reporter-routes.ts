import { Express, Request, Response } from "express";
import { isAuthenticated } from "./replit_integrations/auth";
import { db } from "./db";
import { eq, and, desc, inArray } from "drizzle-orm";
import { 
  reporterOrganizations,
  summaryWorkflows,
  transcripts,
  transcriptProjects,
  transcriptSummaries,
  multiTranscriptAnalysisSessions,
  analysisChatMessages,
  users
} from "@shared/schema";
import { z } from "zod";
import { SUMMARY_WORKFLOWS } from "./reporter-workflows";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

async function getReporterOrg(userId: string) {
  const [org] = await db
    .select()
    .from(reporterOrganizations)
    .where(eq(reporterOrganizations.ownerId, userId))
    .limit(1);
  return org;
}

async function verifyTranscriptAccess(transcriptId: string, userId: string) {
  const [transcript] = await db
    .select()
    .from(transcripts)
    .where(eq(transcripts.id, transcriptId))
    .limit(1);
  
  if (!transcript) return { hasAccess: false, transcript: null };
  
  const [org] = await db
    .select()
    .from(reporterOrganizations)
    .where(
      and(
        eq(reporterOrganizations.id, transcript.reporterOrgId),
        eq(reporterOrganizations.ownerId, userId)
      )
    )
    .limit(1);
  
  return { hasAccess: !!org, transcript };
}

export function registerReporterRoutes(app: Express) {
  app.get("/api/reporter/organization", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      res.json(org || null);
    } catch (error) {
      console.error("Error fetching reporter org:", error);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  app.post("/api/reporter/organization", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const existing = await getReporterOrg(userId);
      if (existing) {
        return res.status(400).json({ error: "Organization already exists" });
      }

      const { name, brandName, contactEmail } = req.body;

      const [org] = await db.insert(reporterOrganizations).values({
        name: name || "My Reporting Firm",
        ownerId: userId,
        brandName: brandName || name,
        contactEmail,
      }).returning();

      res.json(org);
    } catch (error) {
      console.error("Error creating reporter org:", error);
      res.status(500).json({ error: "Failed to create organization" });
    }
  });

  app.put("/api/reporter/organization", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.status(404).json({ error: "Organization not found" });

      const { brandName, brandLogoUrl, brandPrimaryColor, brandSecondaryColor, customDomain, contactEmail, contactPhone, footerText } = req.body;

      const [updated] = await db.update(reporterOrganizations)
        .set({
          brandName,
          brandLogoUrl,
          brandPrimaryColor,
          brandSecondaryColor,
          customDomain,
          contactEmail,
          contactPhone,
          footerText,
          updatedAt: new Date(),
        })
        .where(eq(reporterOrganizations.id, org.id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error updating reporter org:", error);
      res.status(500).json({ error: "Failed to update organization" });
    }
  });

  app.get("/api/reporter/workflows", isAuthenticated, async (req: Request, res: Response) => {
    try {
      let workflows = await db.select().from(summaryWorkflows).orderBy(summaryWorkflows.sortOrder);
      
      if (workflows.length === 0) {
        for (const wf of SUMMARY_WORKFLOWS) {
          await db.insert(summaryWorkflows).values({
            name: wf.name,
            description: wf.description,
            category: wf.category,
            systemPrompt: wf.systemPrompt,
            outputFormat: wf.outputFormat,
            includeCitations: wf.includeCitations,
            includePageRefs: wf.includePageRefs,
            includeTimestamps: wf.includeTimestamps,
            sortOrder: wf.sortOrder,
          });
        }
        workflows = await db.select().from(summaryWorkflows).orderBy(summaryWorkflows.sortOrder);
      }

      res.json(workflows);
    } catch (error) {
      console.error("Error fetching workflows:", error);
      res.status(500).json({ error: "Failed to fetch workflows" });
    }
  });

  app.get("/api/reporter/projects", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.json([]);

      const projects = await db
        .select()
        .from(transcriptProjects)
        .where(eq(transcriptProjects.reporterOrgId, org.id))
        .orderBy(desc(transcriptProjects.createdAt));

      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/reporter/projects", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.status(403).json({ error: "No organization found" });

      const { name, description, clientName, clientEmail, caseTitle, caseNumber } = req.body;

      const [project] = await db.insert(transcriptProjects).values({
        reporterOrgId: org.id,
        name: name || "New Project",
        description,
        clientName,
        clientEmail,
        caseTitle,
        caseNumber,
        createdBy: userId,
      }).returning();

      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.get("/api/reporter/transcripts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.json([]);

      const { projectId } = req.query;

      let query = db.select().from(transcripts).where(eq(transcripts.reporterOrgId, org.id));
      
      if (projectId && typeof projectId === "string") {
        query = db.select().from(transcripts).where(
          and(
            eq(transcripts.reporterOrgId, org.id),
            eq(transcripts.projectId, projectId)
          )
        );
      }

      const results = await query.orderBy(desc(transcripts.createdAt));
      res.json(results);
    } catch (error) {
      console.error("Error fetching transcripts:", error);
      res.status(500).json({ error: "Failed to fetch transcripts" });
    }
  });

  app.post("/api/reporter/transcripts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.status(403).json({ error: "No organization found" });

      const { fileName, objectPath, mimeType, fileSize, projectId, caseTitle, caseNumber, witnessName, depositionDate } = req.body;

      const [transcript] = await db.insert(transcripts).values({
        reporterOrgId: org.id,
        projectId: projectId || null,
        fileName,
        objectPath,
        mimeType,
        fileSize,
        caseTitle,
        caseNumber,
        witnessName,
        depositionDate: depositionDate ? new Date(depositionDate) : null,
        uploadedBy: userId,
        status: "uploaded",
      }).returning();

      res.json(transcript);
    } catch (error) {
      console.error("Error creating transcript:", error);
      res.status(500).json({ error: "Failed to create transcript" });
    }
  });

  app.post("/api/reporter/transcripts/:transcriptId/summarize", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { transcriptId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, transcript } = await verifyTranscriptAccess(transcriptId, userId);
      if (!transcript) return res.status(404).json({ error: "Transcript not found" });
      if (!hasAccess) return res.status(403).json({ error: "Access denied" });

      const { workflowId } = req.body;

      const [workflow] = await db
        .select()
        .from(summaryWorkflows)
        .where(eq(summaryWorkflows.id, workflowId))
        .limit(1);

      if (!workflow) return res.status(404).json({ error: "Workflow not found" });

      if (!transcript.extractedText) {
        return res.status(400).json({ error: "Transcript text not yet extracted" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let fullContent = "";

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: workflow.systemPrompt },
          { role: "user", content: `Please analyze this transcript and create a ${workflow.name}:\n\n${transcript.extractedText}` }
        ],
        stream: true,
        temperature: 0.3,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullContent += content;
          res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
        }
      }

      const [summary] = await db.insert(transcriptSummaries).values({
        transcriptId,
        workflowId,
        content: fullContent,
        format: "markdown",
        wordCount: fullContent.split(/\s+/).length,
        citationCount: (fullContent.match(/\[Page \d+/g) || []).length,
        generatedBy: userId,
      }).returning();

      res.write(`data: ${JSON.stringify({ done: true, summaryId: summary.id })}\n\n`);
      res.end();

    } catch (error) {
      console.error("Error generating summary:", error);
      res.write(`data: ${JSON.stringify({ error: "Failed to generate summary" })}\n\n`);
      res.end();
    }
  });

  app.get("/api/reporter/transcripts/:transcriptId/summaries", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { transcriptId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess } = await verifyTranscriptAccess(transcriptId, userId);
      if (!hasAccess) return res.status(403).json({ error: "Access denied" });

      const summaries = await db
        .select({
          summary: transcriptSummaries,
          workflow: summaryWorkflows,
        })
        .from(transcriptSummaries)
        .leftJoin(summaryWorkflows, eq(transcriptSummaries.workflowId, summaryWorkflows.id))
        .where(eq(transcriptSummaries.transcriptId, transcriptId))
        .orderBy(desc(transcriptSummaries.createdAt));

      res.json(summaries);
    } catch (error) {
      console.error("Error fetching summaries:", error);
      res.status(500).json({ error: "Failed to fetch summaries" });
    }
  });

  app.post("/api/reporter/analysis-sessions", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.status(403).json({ error: "No organization found" });

      const { projectId, name, transcriptIds } = req.body;

      if (!transcriptIds || !Array.isArray(transcriptIds) || transcriptIds.length === 0) {
        return res.status(400).json({ error: "At least one transcript required" });
      }

      if (transcriptIds.length > 50) {
        return res.status(400).json({ error: "Maximum 50 transcripts per session" });
      }

      const userTranscripts = await db
        .select({ id: transcripts.id })
        .from(transcripts)
        .where(
          and(
            eq(transcripts.reporterOrgId, org.id),
            inArray(transcripts.id, transcriptIds)
          )
        );

      if (userTranscripts.length !== transcriptIds.length) {
        return res.status(403).json({ error: "One or more transcripts not found or access denied" });
      }

      const [session] = await db.insert(multiTranscriptAnalysisSessions).values({
        projectId,
        name: name || "Cross-Examination Analysis",
        transcriptIds,
        status: "active",
        createdBy: userId,
      }).returning();

      res.json(session);
    } catch (error) {
      console.error("Error creating analysis session:", error);
      res.status(500).json({ error: "Failed to create analysis session" });
    }
  });

  app.post("/api/reporter/analysis-sessions/:sessionId/chat", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const org = await getReporterOrg(userId);
      if (!org) return res.status(403).json({ error: "No organization found" });

      const { message } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const [session] = await db
        .select()
        .from(multiTranscriptAnalysisSessions)
        .where(eq(multiTranscriptAnalysisSessions.id, sessionId))
        .limit(1);

      if (!session) return res.status(404).json({ error: "Session not found" });

      if (session.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const sessionTranscripts = await db
        .select()
        .from(transcripts)
        .where(inArray(transcripts.id, session.transcriptIds));

      const transcriptContext = sessionTranscripts
        .map((t, i) => `=== TRANSCRIPT ${i + 1}: ${t.witnessName || t.fileName} ===\n${t.extractedText || "[No text extracted]"}`)
        .join("\n\n");

      await db.insert(analysisChatMessages).values({
        sessionId,
        role: "user",
        content: message,
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let fullResponse = "";

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: `You are an expert legal analyst helping prepare for cross-examination. You have access to ${sessionTranscripts.length} transcripts. When answering questions:
- Always cite specific testimony with [Transcript X, Page Y, Lines Z]
- Identify contradictions between witnesses
- Highlight admissions and key facts
- Suggest follow-up questions for cross-examination
- Build timelines when relevant`
          },
          { role: "user", content: `Transcripts:\n\n${transcriptContext}\n\nQuestion: ${message}` }
        ],
        stream: true,
        temperature: 0.4,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
        }
      }

      await db.insert(analysisChatMessages).values({
        sessionId,
        role: "assistant",
        content: fullResponse,
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();

    } catch (error) {
      console.error("Error in analysis chat:", error);
      res.write(`data: ${JSON.stringify({ error: "Failed to process question" })}\n\n`);
      res.end();
    }
  });

  app.get("/api/reporter/analysis-sessions/:sessionId/messages", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const [session] = await db
        .select()
        .from(multiTranscriptAnalysisSessions)
        .where(eq(multiTranscriptAnalysisSessions.id, sessionId))
        .limit(1);

      if (!session) return res.status(404).json({ error: "Session not found" });
      if (session.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const messages = await db
        .select()
        .from(analysisChatMessages)
        .where(eq(analysisChatMessages.sessionId, sessionId))
        .orderBy(analysisChatMessages.createdAt);

      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });
}
