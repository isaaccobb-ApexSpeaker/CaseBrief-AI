import { Router, Request, Response } from "express";
import { db } from "./db";
import { organizations } from "@shared/schema";
import { eq } from "drizzle-orm";
import { PLANS, PlanType, BillingInterval } from "@shared/plans";
import { getOrganizationEntitlements, updateMatterOverLimitStatus } from "./entitlements";
import { triggerEmail } from "./email-service";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export function registerBillingRoutes(router: Router) {
  router.get("/api/billing/plans", async (_req: Request, res: Response) => {
    const plans = Object.values(PLANS).filter(p => p.id !== "free");
    res.json(plans);
  });

  router.get("/api/billing/entitlements", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const entitlements = await getOrganizationEntitlements(user.organizationId);
      res.json(entitlements);
    } catch (error) {
      console.error("Error fetching entitlements:", error);
      res.status(500).json({ error: "Failed to fetch entitlements" });
    }
  });

  router.post("/api/billing/create-checkout-session", async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user?.organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      if (!stripe) {
        return res.status(503).json({ 
          error: "Billing not configured",
          message: "Please configure Stripe to enable billing"
        });
      }

      const { planType, billingInterval } = req.body as {
        planType: PlanType;
        billingInterval: BillingInterval;
      };

      const plan = PLANS[planType];
      if (!plan) {
        return res.status(400).json({ error: "Invalid plan" });
      }

      const priceId = plan.stripePriceIds[billingInterval];
      if (!priceId) {
        return res.status(400).json({ error: "Invalid billing interval for this plan" });
      }

      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, user.organizationId))
        .limit(1);

      let customerId = org?.stripeCustomerId;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: {
            organizationId: user.organizationId,
          },
        });
        customerId = customer.id;

        await db
          .update(organizations)
          .set({ stripeCustomerId: customerId })
          .where(eq(organizations.id, user.organizationId));
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        success_url: `${process.env.REPLIT_DEV_DOMAIN || "http://localhost:5000"}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.REPLIT_DEV_DOMAIN || "http://localhost:5000"}/pricing`,
        metadata: {
          organizationId: user.organizationId,
          planType,
          billingInterval,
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
      if (!user?.organizationId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      if (!stripe) {
        return res.status(503).json({ error: "Billing not configured" });
      }

      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, user.organizationId))
        .limit(1);

      if (!org?.stripeCustomerId) {
        return res.status(400).json({ error: "No billing account found" });
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: org.stripeCustomerId,
        return_url: `${process.env.REPLIT_DEV_DOMAIN || "http://localhost:5000"}/dashboard`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ error: "Failed to create portal session" });
    }
  });

  router.post("/api/billing/webhook", async (req: Request, res: Response) => {
    if (!stripe) {
      return res.status(503).json({ error: "Billing not configured" });
    }

    const sig = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      return res.status(400).json({ error: "Missing signature or webhook secret" });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).json({ error: `Webhook Error: ${err.message}` });
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutComplete(session);
        break;
      }
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdate(subscription);
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionCanceled(subscription);
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }
    }

    res.json({ received: true });
  });
}

async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
  const organizationId = session.metadata?.organizationId;
  const planType = session.metadata?.planType as PlanType;
  const billingInterval = session.metadata?.billingInterval as BillingInterval;

  if (!organizationId || !planType) {
    console.error("Missing metadata in checkout session");
    return;
  }

  await db
    .update(organizations)
    .set({
      planType,
      billingInterval,
      stripeSubscriptionId: session.subscription as string,
      subscriptionStatus: "active",
    })
    .where(eq(organizations.id, organizationId));

  await updateMatterOverLimitStatus(organizationId);
  await triggerEmail(organizationId, "subscription_activated", { planType });
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.stripeCustomerId, customerId))
    .limit(1);

  if (!org) {
    console.error("Organization not found for customer:", customerId);
    return;
  }

  await db
    .update(organizations)
    .set({
      subscriptionStatus: subscription.status,
      currentPeriodEnd: subscription.ended_at ? new Date(subscription.ended_at * 1000) : null,
    })
    .where(eq(organizations.id, org.id));

  await updateMatterOverLimitStatus(org.id);
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.stripeCustomerId, customerId))
    .limit(1);

  if (!org) return;

  await db
    .update(organizations)
    .set({
      planType: "free",
      billingInterval: null,
      subscriptionStatus: "canceled",
      stripeSubscriptionId: null,
    })
    .where(eq(organizations.id, org.id));

  await updateMatterOverLimitStatus(org.id);
  await triggerEmail(org.id, "subscription_canceled", {});
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.stripeCustomerId, customerId))
    .limit(1);

  if (!org) return;

  await triggerEmail(org.id, "payment_failed", {
    amount: invoice.amount_due / 100,
  });
}
