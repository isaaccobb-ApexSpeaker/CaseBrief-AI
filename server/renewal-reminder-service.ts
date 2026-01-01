import { db } from "./db";
import { organizations, subscriptionRenewalReminders } from "@shared/schema";
import { eq, and, isNotNull, or } from "drizzle-orm";
import { triggerEmail, RenewalReminderData, EmailType } from "./email-service";
import { PLANS } from "@shared/plans";

type ReminderType = "30_day" | "14_day" | "3_day" | "renewal_day";

const REMINDER_DAYS: Record<ReminderType, number> = {
  "30_day": 30,
  "14_day": 14,
  "3_day": 3,
  "renewal_day": 0,
};

const REMINDER_EMAIL_TYPES: Record<ReminderType, EmailType> = {
  "30_day": "renewal_reminder_30_day",
  "14_day": "renewal_reminder_14_day",
  "3_day": "renewal_reminder_3_day",
  "renewal_day": "renewal_confirmation",
};

function getProductName(): string {
  return process.env.PRODUCT_NAME || "CaseBrief AI";
}

function getSupportUrl(): string {
  return process.env.SUPPORT_URL || "https://casebriefai.com/support";
}

function getPortalUrl(): string {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0] || "casebriefai.com";
  return `https://${domain}/settings/billing`;
}

function getPlanDisplayName(planType: string): string {
  const planNames: Record<string, string> = {
    solo: "Solo",
    firm: "Firm",
    firmplus: "Firm Plus",
    free: "Free",
  };
  return planNames[planType] || planType;
}

function getPlanPrice(planType: string, billingInterval: string): string {
  const plan = PLANS[planType as keyof typeof PLANS];
  if (!plan || planType === "free") return "$0.00";
  
  const price = billingInterval === "annual" ? plan.pricing.annual : plan.pricing.monthly;
  if (!price) return "$0.00";
  return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

function getDaysUntilRenewal(renewalDate: Date): number {
  const now = new Date();
  const diffTime = renewalDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function formatRenewalDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

async function hasReminderBeenSent(
  organizationId: string,
  subscriptionId: string,
  reminderType: ReminderType,
  cycleStart: Date,
  cycleEnd: Date
): Promise<boolean> {
  const existing = await db
    .select()
    .from(subscriptionRenewalReminders)
    .where(
      and(
        eq(subscriptionRenewalReminders.organizationId, organizationId),
        eq(subscriptionRenewalReminders.stripeSubscriptionId, subscriptionId),
        eq(subscriptionRenewalReminders.reminderType, reminderType),
        eq(subscriptionRenewalReminders.cycleStart, cycleStart),
        eq(subscriptionRenewalReminders.cycleEnd, cycleEnd)
      )
    )
    .limit(1);

  return existing.length > 0;
}

async function logReminderSent(
  organizationId: string,
  subscriptionId: string,
  reminderType: ReminderType,
  billingInterval: "monthly" | "annual",
  cycleStart: Date,
  cycleEnd: Date
): Promise<void> {
  await db.insert(subscriptionRenewalReminders).values({
    organizationId,
    stripeSubscriptionId: subscriptionId,
    reminderType,
    billingInterval,
    cycleStart,
    cycleEnd,
  });
}

async function sendRenewalReminder(
  org: {
    id: string;
    planType: string;
    billingInterval: string | null;
    stripeSubscriptionId: string | null;
    currentPeriodStart: Date | null;
    currentPeriodEnd: Date | null;
    renewalReminderOptOut: boolean;
  },
  reminderType: ReminderType
): Promise<void> {
  if (!org.stripeSubscriptionId || !org.currentPeriodStart || !org.currentPeriodEnd || !org.billingInterval) {
    return;
  }

  const alreadySent = await hasReminderBeenSent(
    org.id,
    org.stripeSubscriptionId,
    reminderType,
    org.currentPeriodStart,
    org.currentPeriodEnd
  );

  if (alreadySent) {
    console.log(`[Renewal Reminder] Already sent ${reminderType} reminder for org ${org.id}`);
    return;
  }

  if (org.renewalReminderOptOut && reminderType !== "renewal_day") {
    console.log(`[Renewal Reminder] Org ${org.id} opted out of reminders, skipping ${reminderType}`);
    return;
  }

  const emailData: RenewalReminderData = {
    productName: getProductName(),
    planName: getPlanDisplayName(org.planType),
    billingInterval: org.billingInterval as "monthly" | "annual",
    renewalDate: formatRenewalDate(org.currentPeriodEnd),
    renewalAmount: getPlanPrice(org.planType, org.billingInterval),
    portalUrl: getPortalUrl(),
    supportUrl: getSupportUrl(),
  };

  const emailType = REMINDER_EMAIL_TYPES[reminderType];
  
  try {
    await triggerEmail(org.id, emailType, emailData);
    
    await logReminderSent(
      org.id,
      org.stripeSubscriptionId,
      reminderType,
      org.billingInterval as "monthly" | "annual",
      org.currentPeriodStart,
      org.currentPeriodEnd
    );
    
    console.log(`[Renewal Reminder] Sent ${reminderType} reminder to org ${org.id}`);
  } catch (error) {
    console.error(`[Renewal Reminder] Failed to send ${reminderType} for org ${org.id}:`, error);
  }
}

export async function processRenewalReminders(): Promise<void> {
  console.log("[Renewal Reminder] Starting daily renewal reminder check...");

  const activeOrgs = await db
    .select({
      id: organizations.id,
      planType: organizations.planType,
      billingInterval: organizations.billingInterval,
      stripeSubscriptionId: organizations.stripeSubscriptionId,
      currentPeriodStart: organizations.currentPeriodStart,
      currentPeriodEnd: organizations.currentPeriodEnd,
      renewalReminderOptOut: organizations.renewalReminderOptOut,
      subscriptionStatus: organizations.subscriptionStatus,
    })
    .from(organizations)
    .where(
      and(
        isNotNull(organizations.stripeSubscriptionId),
        isNotNull(organizations.currentPeriodEnd),
        or(
          eq(organizations.subscriptionStatus, "active"),
          eq(organizations.subscriptionStatus, "trialing")
        )
      )
    );

  console.log(`[Renewal Reminder] Found ${activeOrgs.length} active subscriptions to check`);

  for (const org of activeOrgs) {
    if (!org.currentPeriodEnd) continue;

    const daysUntil = getDaysUntilRenewal(org.currentPeriodEnd);

    for (const [reminderType, reminderDays] of Object.entries(REMINDER_DAYS) as [ReminderType, number][]) {
      if (daysUntil === reminderDays || (reminderDays > 0 && daysUntil <= reminderDays && daysUntil > (reminderDays - 1))) {
        await sendRenewalReminder(org, reminderType);
      }
    }
  }

  console.log("[Renewal Reminder] Daily check completed");
}

let reminderInterval: NodeJS.Timeout | null = null;

export function startRenewalReminderScheduler(): void {
  console.log("[Renewal Reminder] Starting scheduler...");
  
  processRenewalReminders().catch(console.error);
  
  reminderInterval = setInterval(async () => {
    await processRenewalReminders().catch(console.error);
  }, 24 * 60 * 60 * 1000);

  console.log("[Renewal Reminder] Scheduler started - will check daily");
}

export function stopRenewalReminderScheduler(): void {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
    console.log("[Renewal Reminder] Scheduler stopped");
  }
}
