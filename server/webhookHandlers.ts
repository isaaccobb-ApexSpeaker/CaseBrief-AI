import { getStripeSync } from './stripeClient';
import { db } from './db';
import { organizations } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { updateMatterOverLimitStatus } from './entitlements';
import { triggerEmail } from './email-service';
import { PlanType, BillingInterval } from '@shared/plans';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);
  }

  static async handleCheckoutComplete(session: any) {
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

  static async handleSubscriptionUpdate(subscription: any) {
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
        currentPeriodStart: subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : null,
        currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null,
      })
      .where(eq(organizations.id, org.id));

    await updateMatterOverLimitStatus(org.id);
  }

  static async handleSubscriptionCanceled(subscription: any) {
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

  static async handlePaymentFailed(invoice: any) {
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
}
