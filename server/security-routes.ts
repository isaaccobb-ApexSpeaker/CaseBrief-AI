import { Router, Request, Response } from "express";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import {
  organizationSecuritySettings,
  sessionLogs,
  downloadLogs,
  ipAllowlist,
  organizationMembers,
  insertOrganizationSecuritySettingsSchema,
  insertIpAllowlistSchema,
  type OrganizationSecuritySettings,
  type SessionLog,
  type DownloadLog,
  type IpAllowlistEntry,
} from "@shared/schema";
import { isAuthenticated } from "./replit_integrations/auth";

const router = Router();

async function getUserOrganizationId(userId: string): Promise<string | null> {
  const [member] = await db
    .select({ organizationId: organizationMembers.organizationId })
    .from(organizationMembers)
    .where(eq(organizationMembers.userId, userId))
    .limit(1);
  return member?.organizationId || null;
}

async function isUserAdmin(userId: string, organizationId: string): Promise<boolean> {
  const [member] = await db
    .select({ role: organizationMembers.role })
    .from(organizationMembers)
    .where(
      and(
        eq(organizationMembers.userId, userId),
        eq(organizationMembers.organizationId, organizationId)
      )
    )
    .limit(1);
  return member?.role === "Owner" || member?.role === "Attorney";
}

// ===========================
// SECURITY SETTINGS
// ===========================

router.get("/settings", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const [settings] = await db
      .select()
      .from(organizationSecuritySettings)
      .where(eq(organizationSecuritySettings.organizationId, organizationId))
      .limit(1);

    if (!settings) {
      const [newSettings] = await db
        .insert(organizationSecuritySettings)
        .values({
          organizationId,
          doNotTrainOnData: true,
          enforceIpAllowlist: false,
          sessionTimeoutMinutes: 480,
          requireMfaForAdmins: false,
          maxConcurrentSessions: 5,
          downloadWatermark: false,
          auditLogRetentionDays: 365,
        })
        .returning();
      return res.json(newSettings);
    }

    res.json(settings);
  } catch (error) {
    console.error("Error fetching security settings:", error);
    res.status(500).json({ message: "Failed to fetch security settings" });
  }
});

router.put("/settings", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);
    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can modify security settings" });
    }

    const {
      doNotTrainOnData,
      enforceIpAllowlist,
      sessionTimeoutMinutes,
      requireMfaForAdmins,
      maxConcurrentSessions,
      downloadWatermark,
      auditLogRetentionDays,
    } = req.body;

    const [existing] = await db
      .select()
      .from(organizationSecuritySettings)
      .where(eq(organizationSecuritySettings.organizationId, organizationId))
      .limit(1);

    let settings: OrganizationSecuritySettings;

    if (existing) {
      const [updated] = await db
        .update(organizationSecuritySettings)
        .set({
          doNotTrainOnData: doNotTrainOnData ?? existing.doNotTrainOnData,
          enforceIpAllowlist: enforceIpAllowlist ?? existing.enforceIpAllowlist,
          sessionTimeoutMinutes: sessionTimeoutMinutes ?? existing.sessionTimeoutMinutes,
          requireMfaForAdmins: requireMfaForAdmins ?? existing.requireMfaForAdmins,
          maxConcurrentSessions: maxConcurrentSessions ?? existing.maxConcurrentSessions,
          downloadWatermark: downloadWatermark ?? existing.downloadWatermark,
          auditLogRetentionDays: auditLogRetentionDays ?? existing.auditLogRetentionDays,
          updatedAt: new Date(),
          updatedBy: userId,
        })
        .where(eq(organizationSecuritySettings.organizationId, organizationId))
        .returning();
      settings = updated;
    } else {
      const [created] = await db
        .insert(organizationSecuritySettings)
        .values({
          organizationId,
          doNotTrainOnData: doNotTrainOnData ?? true,
          enforceIpAllowlist: enforceIpAllowlist ?? false,
          sessionTimeoutMinutes: sessionTimeoutMinutes ?? 480,
          requireMfaForAdmins: requireMfaForAdmins ?? false,
          maxConcurrentSessions: maxConcurrentSessions ?? 5,
          downloadWatermark: downloadWatermark ?? false,
          auditLogRetentionDays: auditLogRetentionDays ?? 365,
          updatedBy: userId,
        })
        .returning();
      settings = created;
    }

    res.json(settings);
  } catch (error) {
    console.error("Error updating security settings:", error);
    res.status(500).json({ message: "Failed to update security settings" });
  }
});

// ===========================
// SESSION MANAGEMENT
// ===========================

router.get("/sessions", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);

    let sessions: SessionLog[];
    if (isAdmin) {
      sessions = await db
        .select()
        .from(sessionLogs)
        .where(eq(sessionLogs.organizationId, organizationId))
        .orderBy(desc(sessionLogs.lastActivityAt))
        .limit(100);
    } else {
      sessions = await db
        .select()
        .from(sessionLogs)
        .where(eq(sessionLogs.userId, userId))
        .orderBy(desc(sessionLogs.lastActivityAt))
        .limit(50);
    }

    res.json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    res.status(500).json({ message: "Failed to fetch sessions" });
  }
});

router.post("/sessions/:sessionId/revoke", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const { sessionId } = req.params;
    const { reason } = req.body;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const [session] = await db
      .select()
      .from(sessionLogs)
      .where(eq(sessionLogs.id, sessionId))
      .limit(1);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const isOwner = session.userId === userId;
    const isAdmin = await isUserAdmin(userId, organizationId);

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Cannot revoke this session" });
    }

    const [updated] = await db
      .update(sessionLogs)
      .set({
        status: "revoked",
        revokedAt: new Date(),
        revokedBy: userId,
        revokeReason: reason || "Manually revoked by user",
      })
      .where(eq(sessionLogs.id, sessionId))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error("Error revoking session:", error);
    res.status(500).json({ message: "Failed to revoke session" });
  }
});

router.post("/sessions/revoke-all", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const { exceptCurrent } = req.body;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    await db
      .update(sessionLogs)
      .set({
        status: "revoked",
        revokedAt: new Date(),
        revokedBy: userId,
        revokeReason: "Revoked all sessions",
      })
      .where(
        and(
          eq(sessionLogs.userId, userId),
          eq(sessionLogs.status, "active")
        )
      );

    res.json({ message: "All sessions revoked" });
  } catch (error) {
    console.error("Error revoking all sessions:", error);
    res.status(500).json({ message: "Failed to revoke sessions" });
  }
});

// ===========================
// DOWNLOAD LOGS
// ===========================

router.get("/download-logs", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);

    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can view download logs" });
    }

    const logs = await db
      .select()
      .from(downloadLogs)
      .where(eq(downloadLogs.organizationId, organizationId))
      .orderBy(desc(downloadLogs.timestamp))
      .limit(500);

    res.json(logs);
  } catch (error) {
    console.error("Error fetching download logs:", error);
    res.status(500).json({ message: "Failed to fetch download logs" });
  }
});

router.post("/download-logs", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const {
      documentId,
      matterId,
      resourceType,
      resourceName,
      fileFormat,
      fileSizeBytes,
    } = req.body;

    const ipAddress = req.ip || req.headers["x-forwarded-for"]?.toString() || "unknown";
    const userAgent = req.headers["user-agent"] || "unknown";

    const [log] = await db
      .insert(downloadLogs)
      .values({
        userId,
        organizationId,
        documentId,
        matterId,
        resourceType,
        resourceName,
        fileFormat,
        fileSizeBytes,
        ipAddress,
        userAgent,
      })
      .returning();

    res.json(log);
  } catch (error) {
    console.error("Error creating download log:", error);
    res.status(500).json({ message: "Failed to log download" });
  }
});

// ===========================
// IP ALLOWLIST
// ===========================

router.get("/ip-allowlist", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);
    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can view IP allowlist" });
    }

    const entries = await db
      .select()
      .from(ipAllowlist)
      .where(eq(ipAllowlist.organizationId, organizationId))
      .orderBy(desc(ipAllowlist.createdAt));

    res.json(entries);
  } catch (error) {
    console.error("Error fetching IP allowlist:", error);
    res.status(500).json({ message: "Failed to fetch IP allowlist" });
  }
});

router.post("/ip-allowlist", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);
    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can manage IP allowlist" });
    }

    const { ipAddress, description, expiresAt } = req.body;

    if (!ipAddress) {
      return res.status(400).json({ message: "IP address is required" });
    }

    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/;
    if (!ipPattern.test(ipAddress)) {
      return res.status(400).json({ message: "Invalid IP address format. Use format: 192.168.1.1 or 192.168.1.0/24" });
    }

    const [entry] = await db
      .insert(ipAllowlist)
      .values({
        organizationId,
        ipAddress,
        description,
        isActive: true,
        createdBy: userId,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      })
      .returning();

    res.json(entry);
  } catch (error) {
    console.error("Error adding IP to allowlist:", error);
    res.status(500).json({ message: "Failed to add IP to allowlist" });
  }
});

router.put("/ip-allowlist/:entryId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const { entryId } = req.params;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);
    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can manage IP allowlist" });
    }

    const { isActive, description, expiresAt } = req.body;

    const [updated] = await db
      .update(ipAllowlist)
      .set({
        isActive: isActive !== undefined ? isActive : undefined,
        description: description !== undefined ? description : undefined,
        expiresAt: expiresAt !== undefined ? (expiresAt ? new Date(expiresAt) : null) : undefined,
      })
      .where(
        and(
          eq(ipAllowlist.id, entryId),
          eq(ipAllowlist.organizationId, organizationId)
        )
      )
      .returning();

    if (!updated) {
      return res.status(404).json({ message: "IP allowlist entry not found" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating IP allowlist entry:", error);
    res.status(500).json({ message: "Failed to update IP allowlist entry" });
  }
});

router.delete("/ip-allowlist/:entryId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.claims.sub;
    const { entryId } = req.params;
    const organizationId = await getUserOrganizationId(userId);
    
    if (!organizationId) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const isAdmin = await isUserAdmin(userId, organizationId);
    if (!isAdmin) {
      return res.status(403).json({ message: "Only administrators can manage IP allowlist" });
    }

    await db
      .delete(ipAllowlist)
      .where(
        and(
          eq(ipAllowlist.id, entryId),
          eq(ipAllowlist.organizationId, organizationId)
        )
      );

    res.json({ message: "IP removed from allowlist" });
  } catch (error) {
    console.error("Error removing IP from allowlist:", error);
    res.status(500).json({ message: "Failed to remove IP from allowlist" });
  }
});

export default router;
