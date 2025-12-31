import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Check, ArrowRight, Loader2 } from "lucide-react";
import { PLANS, PlanType, BillingInterval, getPlan, getAnnualSavings } from "@shared/plans";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Switch } from "@/components/ui/switch";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: PlanType;
  currentInterval: BillingInterval | null;
}

export function UpgradeModal({ open, onOpenChange, currentPlan, currentInterval }: UpgradeModalProps) {
  const [selectedInterval, setSelectedInterval] = useState<BillingInterval>("annual");
  
  const upgradeMutation = useMutation({
    mutationFn: async ({ planType, billingInterval }: { planType: PlanType; billingInterval: BillingInterval }) => {
      const res = await fetch("/api/billing/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ planType, billingInterval }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create checkout session");
      }
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
  });

  const handleUpgrade = (planType: PlanType) => {
    const plan = PLANS[planType];
    const interval = plan.pricing.monthly ? selectedInterval : "annual";
    upgradeMutation.mutate({ planType, billingInterval: interval });
  };

  const getUpgradeOptions = (): PlanType[] => {
    switch (currentPlan) {
      case "free":
        return ["solo", "firm", "firmplus"];
      case "solo":
        return ["firm", "firmplus"];
      case "firm":
        return ["firmplus"];
      default:
        return [];
    }
  };

  const upgradeOptions = getUpgradeOptions();
  const showAnnualSwitch = currentInterval === "monthly" || upgradeOptions.some(p => PLANS[p].pricing.monthly);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-serif">Upgrade Your Plan</DialogTitle>
          <DialogDescription>
            Unlock more features and increase your limits with a plan upgrade.
          </DialogDescription>
        </DialogHeader>

        {showAnnualSwitch && (
          <div className="flex items-center justify-center gap-3 py-4 border-b border-white/10">
            <span className={`text-sm ${selectedInterval === "monthly" ? "text-white" : "text-muted-foreground"}`}>Monthly</span>
            <Switch 
              checked={selectedInterval === "annual"}
              onCheckedChange={(checked) => setSelectedInterval(checked ? "annual" : "monthly")}
              data-testid="switch-upgrade-interval"
            />
            <span className={`text-sm ${selectedInterval === "annual" ? "text-white" : "text-muted-foreground"}`}>Annual</span>
            {selectedInterval === "annual" && (
              <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-0.5 rounded-full">Save ~17%</span>
            )}
          </div>
        )}

        {currentInterval === "monthly" && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-4">
            <h4 className="font-medium text-green-400 mb-1">Switch to Annual Billing</h4>
            <p className="text-sm text-muted-foreground mb-3">
              Save ${getAnnualSavings(currentPlan).toLocaleString()} per year by switching to annual billing on your current {getPlan(currentPlan).name} plan.
            </p>
            <Button 
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => handleUpgrade(currentPlan)}
              disabled={upgradeMutation.isPending}
              data-testid="button-switch-annual"
            >
              {upgradeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Switch to Annual
            </Button>
          </div>
        )}

        <div className="grid gap-4">
          {upgradeOptions.map((planType) => {
            const plan = PLANS[planType];
            const price = selectedInterval === "annual" && plan.pricing.annual
              ? plan.pricing.annual
              : plan.pricing.monthly;
            const hasMonthly = !!plan.pricing.monthly;

            return (
              <div 
                key={planType}
                className="flex items-center justify-between p-4 rounded-lg border border-white/10 hover:border-primary/30 transition-colors"
                data-testid={`upgrade-option-${planType}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-white">{plan.name}</h4>
                    {planType === "firm" && (
                      <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">Popular</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{plan.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs bg-card px-2 py-1 rounded text-muted-foreground">
                      {plan.activeMatterLimit === "unlimited" ? "Unlimited" : plan.activeMatterLimit} matters
                    </span>
                    {plan.features.priorityProcessing && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Priority</span>
                    )}
                    {plan.features.contradictionFlags && (
                      <span className="text-xs bg-card px-2 py-1 rounded text-muted-foreground">Contradictions</span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-bold text-white">
                    ${hasMonthly && selectedInterval === "monthly" 
                      ? plan.pricing.monthly 
                      : Math.round((plan.pricing.annual || 0) / 12)}
                    <span className="text-xs font-normal text-muted-foreground">/mo</span>
                  </div>
                  {selectedInterval === "annual" && plan.pricing.annual && (
                    <div className="text-xs text-muted-foreground mb-2">
                      ${plan.pricing.annual.toLocaleString()}/year
                    </div>
                  )}
                  <Button 
                    size="sm"
                    onClick={() => handleUpgrade(planType)}
                    disabled={upgradeMutation.isPending}
                    data-testid={`button-upgrade-${planType}`}
                  >
                    {upgradeMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Upgrade <ArrowRight className="w-3 h-3 ml-1" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {upgradeMutation.isError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-md p-3 mt-4">
            <p className="text-sm text-red-400">
              {upgradeMutation.error instanceof Error 
                ? upgradeMutation.error.message 
                : "Failed to start checkout. Please try again or contact support."}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
