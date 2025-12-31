import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, Zap } from "lucide-react";
import { PLANS, getPlan, PlanType } from "@shared/plans";
import { useState } from "react";
import { UpgradeModal } from "./UpgradeModal";

interface EntitlementsResponse {
  planType: PlanType;
  billingInterval: "monthly" | "annual" | null;
  activeMatterLimit: number;
  activeMatterCount: number;
  isOverLimit: boolean;
  features: {
    priorityProcessing: boolean;
  };
}

export function PlanUsageWidget() {
  const [showUpgrade, setShowUpgrade] = useState(false);

  const { data: entitlements, isLoading } = useQuery<EntitlementsResponse>({
    queryKey: ["/api/billing/entitlements"],
    queryFn: async () => {
      const res = await fetch("/api/billing/entitlements", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch entitlements");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 rounded-lg bg-card/50 border border-white/5 animate-pulse">
        <div className="h-4 bg-muted rounded w-24 mb-2" />
        <div className="h-2 bg-muted rounded w-full" />
      </div>
    );
  }

  if (!entitlements) return null;

  const plan = getPlan(entitlements.planType);
  const usagePercent = entitlements.activeMatterLimit === -1 
    ? 0 
    : Math.min(100, (entitlements.activeMatterCount / entitlements.activeMatterLimit) * 100);
  const isUnlimited = entitlements.activeMatterLimit === -1;

  return (
    <>
      <div className="p-4 rounded-lg bg-card/50 border border-white/5" data-testid="widget-plan-usage">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white">{plan.name} Plan</span>
            {entitlements.billingInterval && (
              <span className="text-xs text-muted-foreground capitalize">({entitlements.billingInterval})</span>
            )}
          </div>
          {entitlements.features.priorityProcessing && (
            <div className="flex items-center gap-1 text-xs text-primary" title="Priority Processing">
              <Zap className="w-3 h-3" />
              <span>Priority</span>
            </div>
          )}
        </div>

        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Active Matters</span>
            <span className={entitlements.isOverLimit ? "text-orange-400" : "text-white"}>
              {entitlements.activeMatterCount}
              {!isUnlimited && <span className="text-muted-foreground"> / {entitlements.activeMatterLimit}</span>}
              {isUnlimited && <span className="text-muted-foreground"> (Unlimited)</span>}
            </span>
          </div>
          {!isUnlimited && (
            <Progress 
              value={usagePercent} 
              className={`h-1.5 ${entitlements.isOverLimit ? '[&>div]:bg-orange-400' : ''}`}
            />
          )}
        </div>

        {entitlements.isOverLimit && (
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-md p-2 mb-3">
            <p className="text-xs text-orange-400">
              You're over your matter limit. Some features are locked for new matters.
            </p>
          </div>
        )}

        {entitlements.planType !== "firmplus" && (
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full text-xs border-primary/30 text-primary hover:bg-primary/10"
            onClick={() => setShowUpgrade(true)}
            data-testid="button-upgrade-plan"
          >
            <ArrowUpRight className="w-3 h-3 mr-1" />
            {entitlements.billingInterval === "monthly" ? "Switch to Annual (Save 17%)" : "Upgrade Plan"}
          </Button>
        )}
      </div>

      <UpgradeModal 
        open={showUpgrade} 
        onOpenChange={setShowUpgrade}
        currentPlan={entitlements.planType}
        currentInterval={entitlements.billingInterval}
      />
    </>
  );
}
