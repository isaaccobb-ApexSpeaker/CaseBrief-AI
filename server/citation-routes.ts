import { Express, Request, Response } from "express";
import { isAuthenticated } from "./replit_integrations/auth";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import { 
  citationVerifications, 
  citationResults, 
  matters, 
  organizationMembers 
} from "@shared/schema";
import { z } from "zod";
import { extractCitations, verifyCitation, ExtractedCitation } from "./citation-service";

const submitVerificationSchema = z.object({
  matterId: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  sourceText: z.string().min(1, "Source text is required"),
  sourceType: z.string().default("opposing_brief"),
});

async function verifyMatterAccess(matterId: string, userId: string) {
  const [matter] = await db.select().from(matters).where(eq(matters.id, matterId)).limit(1);
  if (!matter) return { hasAccess: false, matter: null };
  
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

async function verifyVerificationAccess(verificationId: string, userId: string) {
  const [verification] = await db
    .select()
    .from(citationVerifications)
    .where(eq(citationVerifications.id, verificationId))
    .limit(1);
  
  if (!verification) return { hasAccess: false, verification: null };
  
  const [membership] = await db
    .select()
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, verification.organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .limit(1);
  
  return { hasAccess: !!membership, verification };
}

async function getUserOrganizationId(userId: string): Promise<string | null> {
  const [membership] = await db
    .select()
    .from(organizationMembers)
    .where(eq(organizationMembers.userId, userId))
    .limit(1);
  
  return membership?.organizationId || null;
}

export function registerCitationRoutes(app: Express) {
  app.get("/api/citation-verifications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const organizationId = await getUserOrganizationId(userId);
      if (!organizationId) return res.status(403).json({ error: "No organization found" });

      const verifications = await db
        .select()
        .from(citationVerifications)
        .where(eq(citationVerifications.organizationId, organizationId))
        .orderBy(desc(citationVerifications.createdAt));

      res.json(verifications);
    } catch (error) {
      console.error("Error fetching verifications:", error);
      res.status(500).json({ error: "Failed to fetch verifications" });
    }
  });

  app.get("/api/citation-verifications/:verificationId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { verificationId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, verification } = await verifyVerificationAccess(verificationId, userId);
      if (!verification) return res.status(404).json({ error: "Verification not found" });
      if (!hasAccess) return res.status(403).json({ error: "Access denied" });

      const results = await db
        .select()
        .from(citationResults)
        .where(eq(citationResults.verificationId, verificationId));

      res.json({ ...verification, results });
    } catch (error) {
      console.error("Error fetching verification:", error);
      res.status(500).json({ error: "Failed to fetch verification" });
    }
  });

  app.post("/api/citation-verifications", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const parsed = submitVerificationSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      }

      const { matterId, title, sourceText, sourceType } = parsed.data;

      let organizationId: string | null = null;
      
      if (matterId) {
        const { hasAccess, matter } = await verifyMatterAccess(matterId, userId);
        if (!matter) return res.status(404).json({ error: "Matter not found" });
        if (!hasAccess) return res.status(403).json({ error: "Access denied" });
        organizationId = matter.organizationId;
      } else {
        organizationId = await getUserOrganizationId(userId);
        if (!organizationId) return res.status(403).json({ error: "No organization found" });
      }

      const [verification] = await db.insert(citationVerifications).values({
        matterId: matterId || null,
        organizationId,
        title,
        sourceText,
        sourceType,
        status: "processing",
        createdBy: userId,
      }).returning();

      res.json(verification);

      processVerification(verification.id, sourceText).catch(err => {
        console.error("Background verification failed:", err);
      });

    } catch (error) {
      console.error("Error creating verification:", error);
      res.status(500).json({ error: "Failed to create verification" });
    }
  });

  app.get("/api/citation-verifications/:verificationId/stream", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { verificationId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, verification } = await verifyVerificationAccess(verificationId, userId);
      if (!verification) return res.status(404).json({ error: "Verification not found" });
      if (!hasAccess) return res.status(403).json({ error: "Access denied" });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let isConnectionClosed = false;
      
      const checkInterval = setInterval(async () => {
        if (isConnectionClosed) {
          clearInterval(checkInterval);
          return;
        }
        
        try {
          const [current] = await db
            .select()
            .from(citationVerifications)
            .where(eq(citationVerifications.id, verificationId))
            .limit(1);

          const results = await db
            .select()
            .from(citationResults)
            .where(eq(citationResults.verificationId, verificationId));

          if (!isConnectionClosed) {
            res.write(`data: ${JSON.stringify({
              status: current?.status,
              totalCitations: current?.totalCitations,
              verifiedCount: current?.verifiedCount,
              issuesCount: current?.issuesCount,
              results,
            })}\n\n`);
          }

          if (current?.status === "completed" || current?.status === "failed") {
            clearInterval(checkInterval);
            if (!isConnectionClosed) {
              res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
              res.end();
            }
          }
        } catch (err) {
          console.error("SSE polling error:", err);
          clearInterval(checkInterval);
          if (!isConnectionClosed) {
            res.end();
          }
        }
      }, 1000);

      req.on("close", () => {
        isConnectionClosed = true;
        clearInterval(checkInterval);
      });

    } catch (error) {
      console.error("Error streaming verification:", error);
      res.status(500).json({ error: "Failed to stream verification" });
    }
  });

  app.delete("/api/citation-verifications/:verificationId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { verificationId } = req.params;
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { hasAccess, verification } = await verifyVerificationAccess(verificationId, userId);
      if (!verification) return res.status(404).json({ error: "Verification not found" });
      if (!hasAccess) return res.status(403).json({ error: "Access denied" });

      await db.delete(citationVerifications).where(eq(citationVerifications.id, verificationId));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting verification:", error);
      res.status(500).json({ error: "Failed to delete verification" });
    }
  });
}

async function processVerification(verificationId: string, sourceText: string) {
  try {
    console.log(`Processing verification ${verificationId}...`);
    
    const citations = await extractCitations(sourceText);
    console.log(`Extracted ${citations.length} citations`);

    await db.update(citationVerifications)
      .set({ totalCitations: citations.length })
      .where(eq(citationVerifications.id, verificationId));

    let verifiedCount = 0;
    let issuesCount = 0;

    for (const citation of citations) {
      const result = await verifyCitation(citation);
      
      await db.insert(citationResults).values({
        verificationId,
        citationText: citation.citationText,
        caseName: citation.caseName,
        reporter: citation.reporter,
        volume: citation.volume,
        page: citation.page,
        year: citation.year,
        court: citation.court,
        claimedProposition: citation.claimedProposition,
        actualHolding: result.lookupResult.snippet || null,
        status: result.status,
        confidence: result.confidence,
        courtListenerId: result.lookupResult.caseId || null,
        courtListenerUrl: result.lookupResult.url || null,
        issues: result.issues,
      });

      if (result.status === "verified") {
        verifiedCount++;
      } else {
        issuesCount++;
      }

      await db.update(citationVerifications)
        .set({ verifiedCount, issuesCount })
        .where(eq(citationVerifications.id, verificationId));

      await new Promise(resolve => setTimeout(resolve, 300));
    }

    await db.update(citationVerifications)
      .set({ 
        status: "completed",
        completedAt: new Date(),
      })
      .where(eq(citationVerifications.id, verificationId));

    console.log(`Verification ${verificationId} completed: ${verifiedCount} verified, ${issuesCount} issues`);

  } catch (error) {
    console.error(`Verification ${verificationId} failed:`, error);
    
    await db.update(citationVerifications)
      .set({ status: "failed" })
      .where(eq(citationVerifications.id, verificationId));
  }
}
