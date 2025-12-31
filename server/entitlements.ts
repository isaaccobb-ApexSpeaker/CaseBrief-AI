import { db } from "./db";
import { organizations, matters } from "@shared/schema";
import { eq, and, count } from "drizzle-orm";
import { getPlan, getActiveMatterLimit, hasFeature, PlanType, PlanFeatures } from "@shared/plans";

export interface OrganizationEntitlements {
  planType: PlanType;
  billingInterval: "monthly" | "annual" | null;
  activeMatterLimit: number;
  activeMatterCount: number;
  isOverLimit: boolean;
  features: PlanFeatures;
  canCreateMatter: boolean;
  canGenerateOnMatter: (matterId: string) => Promise<boolean>;
}

export async function getOrganizationEntitlements(organizationId: string): Promise<OrganizationEntitlements> {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) {
    throw new Error("Organization not found");
  }

  const planType = (org.planType as PlanType) || "free";
  const plan = getPlan(planType);
  const limit = getActiveMatterLimit(planType);

  const [matterCountResult] = await db
    .select({ count: count() })
    .from(matters)
    .where(
      and(
        eq(matters.organizationId, organizationId),
        eq(matters.status, "Active")
      )
    );

  const activeMatterCount = matterCountResult?.count || 0;
  const isOverLimit = limit !== Infinity && activeMatterCount > limit;

  return {
    planType,
    billingInterval: org.billingInterval as "monthly" | "annual" | null,
    activeMatterLimit: limit === Infinity ? -1 : limit,
    activeMatterCount,
    isOverLimit,
    features: plan.features,
    canCreateMatter: true,
    canGenerateOnMatter: async (matterId: string) => {
      const [matter] = await db
        .select()
        .from(matters)
        .where(eq(matters.id, matterId))
        .limit(1);
      
      if (!matter) return false;
      return !matter.isOverLimit;
    },
  };
}

export async function checkFeatureAccess(
  organizationId: string,
  feature: keyof PlanFeatures
): Promise<boolean> {
  const [org] = await db
    .select({ planType: organizations.planType })
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) return false;
  return hasFeature(org.planType as PlanType, feature);
}

export async function updateMatterOverLimitStatus(organizationId: string): Promise<void> {
  const entitlements = await getOrganizationEntitlements(organizationId);
  
  if (entitlements.activeMatterLimit === -1) {
    await db
      .update(matters)
      .set({ isOverLimit: false })
      .where(eq(matters.organizationId, organizationId));
    return;
  }

  const allMatters = await db
    .select({ id: matters.id, createdAt: matters.createdAt })
    .from(matters)
    .where(
      and(
        eq(matters.organizationId, organizationId),
        eq(matters.status, "Active")
      )
    )
    .orderBy(matters.createdAt);

  for (let i = 0; i < allMatters.length; i++) {
    const isOver = i >= entitlements.activeMatterLimit;
    await db
      .update(matters)
      .set({ isOverLimit: isOver })
      .where(eq(matters.id, allMatters[i].id));
  }
}

export function getPlanUpgradePath(currentPlan: PlanType): PlanType | null {
  switch (currentPlan) {
    case "free":
      return "solo";
    case "solo":
      return "firm";
    case "firm":
      return "firmplus";
    case "firmplus":
      return null;
    default:
      return "solo";
  }
}
