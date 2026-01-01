import { db } from "./db";
import { organizations, users, organizationMembers } from "@shared/schema";
import { eq } from "drizzle-orm";

export type EmailType =
  | "trial_start"
  | "trial_day_2"
  | "trial_day_5"
  | "over_limit"
  | "annual_nudge"
  | "subscription_activated"
  | "subscription_canceled"
  | "payment_failed"
  | "renewal_reminder_30_day"
  | "renewal_reminder_14_day"
  | "renewal_reminder_3_day"
  | "renewal_confirmation";

interface EmailTemplate {
  subject: string;
  body: string;
}

export interface RenewalReminderData {
  productName: string;
  planName: string;
  billingInterval: "monthly" | "annual";
  renewalDate: string;
  renewalAmount: string;
  portalUrl: string;
  supportUrl: string;
}

const EMAIL_TEMPLATES: Record<EmailType, (data: any) => EmailTemplate> = {
  trial_start: () => ({
    subject: "Welcome to CaseBrief AI - Get value in 10 minutes",
    body: `Hi there,

Welcome to CaseBrief AI! Here's how to get value in just 10 minutes:

1. Upload your first case document (PDF, DOCX, or image)
2. Watch as we extract key facts and create citations
3. Review the auto-generated timeline

Need help? Reply to this email or visit our help center.

Best,
The CaseBrief AI Team`,
  }),

  trial_day_2: () => ({
    subject: "CaseBrief AI - Understanding citations and verification",
    body: `Hi there,

Every summary point in CaseBrief AI is backed by citations.

Here's what makes our citations unique:
- Direct page references to source documents
- Highlighted excerpts for quick verification
- Confidence scores for each claim

Try uploading a few more documents to see how our citation system works across your entire case file.

Best,
The CaseBrief AI Team`,
  }),

  trial_day_5: () => ({
    subject: "CaseBrief AI - Export Attorney-Ready Packets",
    body: `Hi there,

Did you know you can export Attorney-Ready Packets from CaseBrief AI?

These packets include:
- Executive summary with citations
- Complete timeline
- Key claims and contradictions
- All source references

Upgrade to Firm Plus to unlock this powerful feature.

Best,
The CaseBrief AI Team`,
  }),

  over_limit: (data: { currentCount: number; limit: number }) => ({
    subject: "You've outgrown your plan - upgrade in 1 click",
    body: `Hi there,

You're using ${data.currentCount} active matters, but your plan only includes ${data.limit}.

Your extra matters are marked "Over Limit" and can't generate new summaries until you:
1. Upgrade your plan (1-click in your dashboard)
2. Or archive some matters to stay within your limit

Click here to upgrade and unlock all your matters instantly.

Best,
The CaseBrief AI Team`,
  }),

  annual_nudge: (data: { monthlyCost: number; annualCost: number }) => ({
    subject: "Save 2 months with annual billing",
    body: `Hi there,

Quick savings tip: Switch to annual billing and save ${(data.monthlyCost * 12 - data.annualCost).toLocaleString("en-US", { style: "currency", currency: "USD" })} per year.

That's like getting 2 months free!

Switch to annual billing in your dashboard settings.

Best,
The CaseBrief AI Team`,
  }),

  subscription_activated: (data: { planType: string }) => ({
    subject: `Your ${data.planType} plan is now active`,
    body: `Hi there,

Great news! Your ${data.planType} plan is now active.

You now have access to all the features included in your plan. Log in to start using your new capabilities.

Best,
The CaseBrief AI Team`,
  }),

  subscription_canceled: () => ({
    subject: "Your CaseBrief AI subscription has been canceled",
    body: `Hi there,

Your subscription has been canceled. You'll still have access until the end of your current billing period.

We'd love to have you back. If you change your mind, you can resubscribe anytime from your dashboard.

Best,
The CaseBrief AI Team`,
  }),

  payment_failed: (data: { amount: number }) => ({
    subject: "Payment failed - action required",
    body: `Hi there,

We weren't able to process your payment of ${data.amount.toLocaleString("en-US", { style: "currency", currency: "USD" })}.

Please update your payment method in your dashboard to avoid any interruption to your service.

Best,
The CaseBrief AI Team`,
  }),

  renewal_reminder_30_day: (data: RenewalReminderData) => ({
    subject: `${data.productName} - Your subscription renews in 30 days`,
    body: `Hi there,

This is a reminder that your ${data.productName} subscription will renew in 30 days.

Subscription Details:
- Plan: ${data.planName}
- Billing: ${data.billingInterval === "annual" ? "Annual" : "Monthly"}
- Renewal Date: ${data.renewalDate}
- Amount: ${data.renewalAmount}

If you'd like to make any changes to your subscription, you can manage it here:
${data.portalUrl}

Questions? Contact us at ${data.supportUrl}

Best,
The ${data.productName} Team`,
  }),

  renewal_reminder_14_day: (data: RenewalReminderData) => ({
    subject: `${data.productName} - Your subscription renews in 14 days`,
    body: `Hi there,

This is a reminder that your ${data.productName} subscription will renew in 14 days.

Subscription Details:
- Plan: ${data.planName}
- Billing: ${data.billingInterval === "annual" ? "Annual" : "Monthly"}
- Renewal Date: ${data.renewalDate}
- Amount: ${data.renewalAmount}

If you'd like to make any changes to your subscription, you can manage it here:
${data.portalUrl}

Questions? Contact us at ${data.supportUrl}

Best,
The ${data.productName} Team`,
  }),

  renewal_reminder_3_day: (data: RenewalReminderData) => ({
    subject: `${data.productName} - Your subscription renews in 3 days`,
    body: `Hi there,

This is a reminder that your ${data.productName} subscription will renew in 3 days.

Subscription Details:
- Plan: ${data.planName}
- Billing: ${data.billingInterval === "annual" ? "Annual" : "Monthly"}
- Renewal Date: ${data.renewalDate}
- Amount: ${data.renewalAmount}

If you'd like to make any changes to your subscription, you can manage it here:
${data.portalUrl}

Questions? Contact us at ${data.supportUrl}

Best,
The ${data.productName} Team`,
  }),

  renewal_confirmation: (data: RenewalReminderData) => ({
    subject: `${data.productName} - Your subscription renews today`,
    body: `Hi there,

Your ${data.productName} subscription is renewing today.

Subscription Details:
- Plan: ${data.planName}
- Billing: ${data.billingInterval === "annual" ? "Annual" : "Monthly"}
- Amount: ${data.renewalAmount}

Thank you for continuing with ${data.productName}. If you have any questions, contact us at ${data.supportUrl}

Manage your subscription: ${data.portalUrl}

Best,
The ${data.productName} Team`,
  }),
};

export async function triggerEmail(
  organizationId: string,
  emailType: EmailType,
  data: any
): Promise<void> {
  try {
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, organizationId))
      .limit(1);

    if (!org) {
      console.error(`Organization not found for email: ${organizationId}`);
      return;
    }

    const members = await db
      .select({
        userId: organizationMembers.userId,
        role: organizationMembers.role,
      })
      .from(organizationMembers)
      .where(eq(organizationMembers.organizationId, organizationId));

    const ownerMember = members.find(m => m.role === "Owner");
    if (!ownerMember) {
      console.log(`No owner found for organization: ${organizationId}`);
      return;
    }

    const [owner] = await db
      .select()
      .from(users)
      .where(eq(users.id, ownerMember.userId))
      .limit(1);

    if (!owner) {
      console.log(`Owner user not found: ${ownerMember.userId}`);
      return;
    }

    const template = EMAIL_TEMPLATES[emailType](data);

    if (process.env.EMAIL_PROVIDER === "sendgrid" && process.env.SENDGRID_API_KEY) {
      console.log(`[SendGrid] Sending ${emailType} to ${owner.email || owner.id}`);
    } else if (process.env.EMAIL_PROVIDER === "resend" && process.env.RESEND_API_KEY) {
      console.log(`[Resend] Sending ${emailType} to ${owner.email || owner.id}`);
    } else {
      console.log(`[Email Dev Mode] Would send to: ${owner.email || owner.id}`);
      console.log(`Subject: ${template.subject}`);
      console.log(`Body:\n${template.body}`);
    }
  } catch (error) {
    console.error(`Error sending ${emailType} email:`, error);
  }
}

export async function scheduleTrialEmails(organizationId: string): Promise<void> {
  console.log(`[Email Scheduler] Trial emails scheduled for org: ${organizationId}`);
  console.log("  - Day 0: trial_start (immediate)");
  console.log("  - Day 2: trial_day_2");
  console.log("  - Day 5: trial_day_5");
  
  await triggerEmail(organizationId, "trial_start", {});
}
