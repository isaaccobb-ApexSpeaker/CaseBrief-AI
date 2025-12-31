export type PlanType = "free" | "solo" | "firm" | "firmplus";
export type BillingInterval = "monthly" | "annual";

export interface PlanFeatures {
  depoDigest: boolean;
  contradictionFlags: boolean;
  attorneyPacketExport: boolean;
  auditLogs: boolean;
  retentionControls: boolean;
  priorityProcessing: boolean;
  teamSeats: number | "unlimited";
}

export interface PlanConfig {
  id: PlanType;
  name: string;
  description: string;
  activeMatterLimit: number | "unlimited";
  features: PlanFeatures;
  pricing: {
    monthly: number | null;
    annual: number | null;
  };
  stripePriceIds: {
    monthly: string | null;
    annual: string | null;
  };
}

export const PLANS: Record<PlanType, PlanConfig> = {
  free: {
    id: "free",
    name: "Free Trial",
    description: "Try CaseBrief AI with limited features",
    activeMatterLimit: 3,
    features: {
      depoDigest: false,
      contradictionFlags: false,
      attorneyPacketExport: false,
      auditLogs: false,
      retentionControls: false,
      priorityProcessing: false,
      teamSeats: 1,
    },
    pricing: {
      monthly: null,
      annual: null,
    },
    stripePriceIds: {
      monthly: null,
      annual: null,
    },
  },
  solo: {
    id: "solo",
    name: "Solo",
    description: "For individual attorneys and small practices",
    activeMatterLimit: 10,
    features: {
      depoDigest: false,
      contradictionFlags: false,
      attorneyPacketExport: false,
      auditLogs: false,
      retentionControls: false,
      priorityProcessing: false,
      teamSeats: 1,
    },
    pricing: {
      monthly: 199,
      annual: 1990,
    },
    stripePriceIds: {
      monthly: "price_1SkUuoGhBkqR5CfHfiZSTBCo",
      annual: "price_1SkUuoGhBkqR5CfHmZBcLZiE",
    },
  },
  firm: {
    id: "firm",
    name: "Firm",
    description: "For growing firms with team collaboration",
    activeMatterLimit: 50,
    features: {
      depoDigest: true,
      contradictionFlags: true,
      attorneyPacketExport: false,
      auditLogs: false,
      retentionControls: false,
      priorityProcessing: true,
      teamSeats: 5,
    },
    pricing: {
      monthly: 499,
      annual: 4990,
    },
    stripePriceIds: {
      monthly: "price_1SkUupGhBkqR5CfHb79cBY5E",
      annual: "price_1SkUupGhBkqR5CfHgcabCN1m",
    },
  },
  firmplus: {
    id: "firmplus",
    name: "Firm Plus",
    description: "For high-volume litigation practices",
    activeMatterLimit: "unlimited",
    features: {
      depoDigest: true,
      contradictionFlags: true,
      attorneyPacketExport: true,
      auditLogs: true,
      retentionControls: true,
      priorityProcessing: true,
      teamSeats: "unlimited",
    },
    pricing: {
      monthly: null,
      annual: 15000,
    },
    stripePriceIds: {
      monthly: null,
      annual: "price_1SkUuqGhBkqR5CfHRharVOfJ",
    },
  },
};

export function getPlan(planType: PlanType): PlanConfig {
  return PLANS[planType] || PLANS.free;
}

export function getActiveMatterLimit(planType: PlanType): number {
  const plan = getPlan(planType);
  return plan.activeMatterLimit === "unlimited" ? Infinity : plan.activeMatterLimit;
}

export function hasFeature(planType: PlanType, feature: keyof PlanFeatures): boolean {
  const plan = getPlan(planType);
  const value = plan.features[feature];
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  return value === "unlimited";
}

export function getAnnualSavings(planType: PlanType): number {
  const plan = getPlan(planType);
  if (!plan.pricing.monthly || !plan.pricing.annual) return 0;
  const monthlyTotal = plan.pricing.monthly * 12;
  return monthlyTotal - plan.pricing.annual;
}

export function getAnnualSavingsPercent(planType: PlanType): number {
  const plan = getPlan(planType);
  if (!plan.pricing.monthly || !plan.pricing.annual) return 0;
  const monthlyTotal = plan.pricing.monthly * 12;
  return Math.round(((monthlyTotal - plan.pricing.annual) / monthlyTotal) * 100);
}

export const PLAN_COMPARISON_FEATURES = [
  { key: "activeMatterLimit", label: "Active Matters", format: (v: number | string) => v === "unlimited" ? "Unlimited" : v.toString() },
  { key: "teamSeats", label: "Team Seats", format: (v: number | string) => v === "unlimited" ? "Unlimited" : v.toString() },
  { key: "priorityProcessing", label: "Priority Processing", format: (v: boolean) => v ? "Yes" : "Standard" },
  { key: "contradictionFlags", label: "Contradiction Flags", format: (v: boolean) => v ? "Included" : "—" },
  { key: "depoDigest", label: "Deposition Digest", format: (v: boolean) => v ? "Included" : "—" },
  { key: "attorneyPacketExport", label: "Attorney-Ready Packet", format: (v: boolean) => v ? "Included" : "—" },
  { key: "auditLogs", label: "Audit Logs", format: (v: boolean) => v ? "Included" : "—" },
  { key: "retentionControls", label: "Retention Controls", format: (v: boolean) => v ? "Included" : "—" },
];
