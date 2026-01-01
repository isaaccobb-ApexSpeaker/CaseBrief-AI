import { Router, Request, Response } from "express";
import { db } from "./db";
import { organizations } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { PLANS, PlanType, BillingInterval } from "@shared/plans";
import { getOrganizationEntitlements, updateMatterOverLimitStatus } from "./entitlements";
import { triggerEmail } from "./email-service";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

export function registerBillingRoutes(router: Router) {
  router.get("/api/billing/plans", async (_req: Request, res: Response) => {
    const plans = Object.values(PLANS).filter(p => p.id !== "free");
    res.json(plans);
  });

  router.get("/api/billing/entitlements", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const organizationId = user?.organizationId || user?.claims?.sub;
      if (!organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const entitlements = await getOrganizationEntitlements(organizationId);
      res.json(entitlements);
    } catch (error) {
      console.error("Error fetching entitlements:", error);
      res.status(500).json({ error: "Failed to fetch entitlements" });
    }
  });

  router.get("/api/billing/publishable-key", async (_req: Request, res: Response) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error fetching publishable key:", error);
      res.status(503).json({ error: "Stripe not configured" });
    }
  });

  router.get("/api/billing/products", async (_req: Request, res: Response) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring
        FROM stripe.products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        WHERE p.active = true
        ORDER BY p.name, pr.unit_amount
      `);
      res.json({ data: result.rows });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  router.post("/api/billing/create-checkout-session", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const organizationId = user?.organizationId || user?.claims?.sub;
      if (!organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const stripe = await getUncachableStripeClient();

      const { priceId, planType, billingInterval } = req.body as {
        priceId?: string;
        planType?: PlanType;
        billingInterval?: BillingInterval;
      };

      let finalPriceId = priceId;
      if (!finalPriceId && planType && billingInterval) {
        const plan = PLANS[planType];
        if (!plan) {
          return res.status(400).json({ error: "Invalid plan" });
        }
        finalPriceId = plan.stripePriceIds[billingInterval];
      }

      if (!finalPriceId) {
        return res.status(400).json({ error: "Price ID required" });
      }

      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, organizationId))
        .limit(1);

      let customerId = org?.stripeCustomerId;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || user.claims?.email,
          metadata: {
            organizationId: organizationId,
          },
        });
        customerId = customer.id;

        await db
          .update(organizations)
          .set({ stripeCustomerId: customerId })
          .where(eq(organizations.id, organizationId));
      }

      const baseUrl = process.env.REPLIT_DOMAINS?.split(',')[0] 
        ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
        : "http://localhost:5000";

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
          {
            price: finalPriceId,
            quantity: 1,
          },
        ],
        success_url: `${baseUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/pricing`,
        metadata: {
          organizationId: organizationId,
          planType: planType || "",
          billingInterval: billingInterval || "",
        },
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  router.post("/api/billing/create-portal-session", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const organizationId = user?.organizationId || user?.claims?.sub;
      if (!organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const stripe = await getUncachableStripeClient();

      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, organizationId))
        .limit(1);

      if (!org?.stripeCustomerId) {
        return res.status(400).json({ error: "No billing account found" });
      }

      const baseUrl = process.env.REPLIT_DOMAINS?.split(',')[0] 
        ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
        : "http://localhost:5000";

      const session = await stripe.billingPortal.sessions.create({
        customer: org.stripeCustomerId,
        return_url: `${baseUrl}/dashboard`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ error: "Failed to create portal session" });
    }
  });

  router.get("/api/billing/renewal-reminder-preferences", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const organizationId = user?.organizationId || user?.claims?.sub;
      if (!organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const [org] = await db
        .select({
          renewalReminderOptOut: organizations.renewalReminderOptOut,
        })
        .from(organizations)
        .where(eq(organizations.id, organizationId))
        .limit(1);

      res.json({ optedOut: org?.renewalReminderOptOut ?? false });
    } catch (error) {
      console.error("Error fetching renewal reminder preferences:", error);
      res.status(500).json({ error: "Failed to fetch preferences" });
    }
  });

  router.post("/api/billing/renewal-reminder-preferences", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const organizationId = user?.organizationId || user?.claims?.sub;
      if (!organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { optOut } = req.body as { optOut: boolean };
      if (typeof optOut !== "boolean") {
        return res.status(400).json({ error: "optOut must be a boolean" });
      }

      await db
        .update(organizations)
        .set({ renewalReminderOptOut: optOut })
        .where(eq(organizations.id, organizationId));

      res.json({ success: true, optedOut: optOut });
    } catch (error) {
      console.error("Error updating renewal reminder preferences:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });
}
