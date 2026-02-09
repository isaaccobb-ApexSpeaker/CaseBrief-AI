import type { Express, Request, Response } from "express";
import OpenAI from "openai";
import { db } from "./db";
import { briefs, matters, timelineEvents, claims, summaryBullets, documents, organizationMembers, type Brief } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";

async function verifyMatterAccess(matterId: string, userId: string): Promise<{ hasAccess: boolean; matter?: any }> {
  const [matter] = await db.select().from(matters).where(eq(matters.id, matterId)).limit(1);
  if (!matter) return { hasAccess: false };
  
  const [membership] = await db
    .select()
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, matter.organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .limit(1);
  
  return { hasAccess: !!membership, matter };
}

async function verifyBriefAccess(briefId: string, userId: string): Promise<{ hasAccess: boolean; brief?: any }> {
  const [brief] = await db.select().from(briefs).where(eq(briefs.id, briefId)).limit(1);
  if (!brief) return { hasAccess: false };
  
  const [membership] = await db
    .select()
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, brief.organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .limit(1);
  
  return { hasAccess: !!membership, brief };
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const briefTypeLabels: Record<string, string> = {
  motion_to_compel: "Motion to Compel",
  motion_for_summary_judgment: "Motion for Summary Judgment",
  legal_memorandum: "Legal Memorandum",
  discovery_response: "Discovery Response",
  trial_brief: "Trial Brief",
  demand_letter: "Demand Letter",
  settlement_brief: "Settlement Brief",
};

const generateBriefSchema = z.object({
  briefType: z.enum([
    "motion_to_compel",
    "motion_for_summary_judgment",
    "legal_memorandum",
    "discovery_response",
    "trial_brief",
    "demand_letter",
    "settlement_brief",
  ]),
  customInstructions: z.string().optional(),
});

export function registerBriefRoutes(app: Express): void {
  app.get("/api/matters/:matterId/briefs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { matterId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess } = await verifyMatterAccess(matterId, userId);
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }

      const matterBriefs = await db
        .select()
        .from(briefs)
        .where(eq(briefs.matterId, matterId))
        .orderBy(desc(briefs.createdAt));

      res.json(matterBriefs);
    } catch (error) {
      console.error("Error fetching briefs:", error);
      res.status(500).json({ error: "Failed to fetch briefs" });
    }
  });

  app.get("/api/briefs/:briefId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { briefId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, brief } = await verifyBriefAccess(briefId, userId);
      if (!brief) {
        return res.status(404).json({ error: "Brief not found" });
      }
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(brief);
    } catch (error) {
      console.error("Error fetching brief:", error);
      res.status(500).json({ error: "Failed to fetch brief" });
    }
  });

  app.post("/api/matters/:matterId/briefs/generate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { matterId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const parsed = generateBriefSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      }

      const { briefType, customInstructions } = parsed.data;

      const { hasAccess, matter } = await verifyMatterAccess(matterId, userId);
      if (!matter) {
        return res.status(404).json({ error: "Matter not found" });
      }
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }

      const timeline = await db
        .select()
        .from(timelineEvents)
        .where(eq(timelineEvents.matterId, matterId));

      const matterClaims = await db
        .select()
        .from(claims)
        .where(eq(claims.matterId, matterId));

      const summary = await db
        .select()
        .from(summaryBullets)
        .where(eq(summaryBullets.matterId, matterId));

      const docs = await db
        .select()
        .from(documents)
        .where(eq(documents.matterId, matterId));

      const caseContext = buildCaseContext(matter, timeline, matterClaims, summary, docs);

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const systemPrompt = buildSystemPrompt(briefType, matter);
      const userPrompt = buildUserPrompt(briefType, caseContext, customInstructions);

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: true,
        max_completion_tokens: 8192,
      });

      let fullContent = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullContent += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      const [savedBrief] = await db.insert(briefs).values({
        matterId,
        organizationId: matter.organizationId,
        briefType,
        title: `${briefTypeLabels[briefType]} - ${matter.title}`,
        content: fullContent,
        citations: null,
        generatedBy: userId,
      }).returning();

      res.write(`data: ${JSON.stringify({ done: true, briefId: savedBrief.id })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error generating brief:", error);
      res.write(`data: ${JSON.stringify({ error: "Failed to generate brief" })}\n\n`);
      res.end();
    }
  });

  app.delete("/api/briefs/:briefId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { briefId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, brief } = await verifyBriefAccess(briefId, userId);
      if (!brief) {
        return res.status(404).json({ error: "Brief not found" });
      }
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }

      await db.delete(briefs).where(eq(briefs.id, briefId));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting brief:", error);
      res.status(500).json({ error: "Failed to delete brief" });
    }
  });
}

function buildCaseContext(
  matter: any,
  timeline: any[],
  matterClaims: any[],
  summary: any[],
  docs: any[]
): string {
  let context = `## CASE INFORMATION\n`;
  context += `Case Title: ${matter.title}\n`;
  context += `Practice Area: ${matter.practiceArea || "General"}\n`;
  context += `Client: ${matter.client || "Not specified"}\n`;
  context += `Opposing Party: ${matter.opposingParty || "Not specified"}\n`;
  context += `Status: ${matter.status}\n\n`;

  if (summary.length > 0) {
    context += `## CASE SUMMARY\n`;
    summary.forEach((s) => {
      context += `- ${s.text}\n`;
    });
    context += `\n`;
  }

  if (timeline.length > 0) {
    context += `## TIMELINE OF EVENTS\n`;
    timeline.forEach((event) => {
      context += `- ${event.date}: ${event.title}`;
      if (event.description) context += ` - ${event.description}`;
      if (event.source) context += ` [Source: ${event.source}]`;
      context += `\n`;
    });
    context += `\n`;
  }

  if (matterClaims.length > 0) {
    context += `## LEGAL CLAIMS & ISSUES\n`;
    matterClaims.forEach((claim) => {
      context += `- ${claim.title} (${claim.status}): ${claim.description || ""}\n`;
    });
    context += `\n`;
  }

  if (docs.length > 0) {
    context += `## SOURCE DOCUMENTS\n`;
    docs.forEach((doc) => {
      context += `- ${doc.name} (${doc.type})\n`;
    });
    context += `\n`;
  }

  return context;
}

function buildSystemPrompt(briefType: string, matter: any): string {
  return `You are an expert legal writing assistant helping attorneys draft legal documents. You specialize in ${matter.practiceArea || "general litigation"} law.

IMPORTANT DISCLAIMERS:
- This is a DRAFT document that MUST be reviewed and verified by a licensed attorney before filing or use.
- All factual statements should be verified against source documents.
- Legal citations should be verified for accuracy and current validity.
- This AI-generated content is provided as a starting point only.

When generating the ${briefTypeLabels[briefType]}:
1. Use proper legal formatting and structure
2. Include relevant facts from the case materials provided
3. Reference source documents when making factual claims (e.g., "Per the Financial Statement dated...")
4. Use professional legal language appropriate for court filings
5. Include appropriate legal headings and sections
6. Where applicable, include placeholder citations in format [CITE: description] for the attorney to fill in with proper legal citations

Format the document with clear sections using markdown headers (##, ###).`;
}

function buildUserPrompt(
  briefType: string,
  caseContext: string,
  customInstructions?: string
): string {
  let prompt = `Please generate a ${briefTypeLabels[briefType]} based on the following case information:\n\n`;
  prompt += caseContext;

  if (customInstructions) {
    prompt += `\n## ADDITIONAL INSTRUCTIONS\n${customInstructions}\n`;
  }

  prompt += `\n---\n\nGenerate the ${briefTypeLabels[briefType]} now. Remember to:
- Start with a proper document header
- Include all relevant case facts with references to source documents
- Use proper legal formatting
- Mark areas needing attorney review with [ATTORNEY REVIEW NEEDED]
- Include a clear disclaimer at the top that this is an AI-generated draft requiring attorney review`;

  return prompt;
}
