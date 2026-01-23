import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calculator, Clock, DollarSign, TrendingUp, CheckCircle } from "lucide-react";

export function ROICalculator() {
  const [casesPerMonth, setCasesPerMonth] = useState(15);
  const [hoursPerCase, setHoursPerCase] = useState(8);
  const [hourlyRate, setHourlyRate] = useState(350);
  const [documentsPerCase, setDocumentsPerCase] = useState(25);

  const calculations = useMemo(() => {
    const manualHoursPerMonth = casesPerMonth * hoursPerCase;
    const automatedHoursPerCase = hoursPerCase * 0.25;
    const automatedHoursPerMonth = casesPerMonth * automatedHoursPerCase;
    const hoursSaved = manualHoursPerMonth - automatedHoursPerMonth;
    
    const manualCostPerMonth = manualHoursPerMonth * hourlyRate;
    const automatedCostPerMonth = automatedHoursPerMonth * hourlyRate;
    const monthlySavings = manualCostPerMonth - automatedCostPerMonth;
    
    const subscriptionCost = casesPerMonth <= 10 ? 199 : casesPerMonth <= 30 ? 499 : 1250;
    const netSavings = monthlySavings - subscriptionCost;
    const annualSavings = netSavings * 12;
    
    const roi = subscriptionCost > 0 ? ((netSavings / subscriptionCost) * 100) : 0;
    
    const billableHoursRecovered = hoursSaved;
    const additionalRevenue = billableHoursRecovered * hourlyRate;

    return {
      manualHoursPerMonth,
      automatedHoursPerMonth,
      hoursSaved,
      manualCostPerMonth,
      automatedCostPerMonth,
      monthlySavings,
      subscriptionCost,
      netSavings,
      annualSavings,
      roi,
      billableHoursRecovered,
      additionalRevenue,
    };
  }, [casesPerMonth, hoursPerCase, hourlyRate, documentsPerCase]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 1,
    }).format(num);
  };

  return (
    <section id="roi-calculator" className="py-20 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
            <Calculator className="w-3 h-3 mr-1" />
            ROI Calculator
          </Badge>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
            Calculate Your Savings
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            See how much time and money your firm could save by automating document review and case analysis
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-slate-100">Your Practice Details</CardTitle>
              <CardDescription>Adjust the sliders to match your firm's workload</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-300">Active Cases Per Month</Label>
                  <span className="text-2xl font-bold text-primary">{casesPerMonth}</span>
                </div>
                <Slider
                  value={[casesPerMonth]}
                  onValueChange={([v]) => setCasesPerMonth(v)}
                  min={1}
                  max={100}
                  step={1}
                  className="py-2"
                  data-testid="slider-cases-per-month"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>1 case</span>
                  <span>100 cases</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-300">Hours Spent on Document Review (per case)</Label>
                  <span className="text-2xl font-bold text-primary">{hoursPerCase}h</span>
                </div>
                <Slider
                  value={[hoursPerCase]}
                  onValueChange={([v]) => setHoursPerCase(v)}
                  min={1}
                  max={40}
                  step={1}
                  className="py-2"
                  data-testid="slider-hours-per-case"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>1 hour</span>
                  <span>40 hours</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-300">Average Hourly Rate</Label>
                  <span className="text-2xl font-bold text-primary">${hourlyRate}</span>
                </div>
                <Slider
                  value={[hourlyRate]}
                  onValueChange={([v]) => setHourlyRate(v)}
                  min={100}
                  max={1000}
                  step={25}
                  className="py-2"
                  data-testid="slider-hourly-rate"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>$100/hr</span>
                  <span>$1,000/hr</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-300">Documents Per Case</Label>
                  <span className="text-2xl font-bold text-primary">{documentsPerCase}</span>
                </div>
                <Slider
                  value={[documentsPerCase]}
                  onValueChange={([v]) => setDocumentsPerCase(v)}
                  min={5}
                  max={200}
                  step={5}
                  className="py-2"
                  data-testid="slider-documents-per-case"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>5 docs</span>
                  <span>200 docs</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-green-400 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Your Potential Savings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-slate-900/50">
                    <div className="text-3xl font-bold text-white mb-1">
                      {formatCurrency(calculations.annualSavings)}
                    </div>
                    <div className="text-sm text-slate-400">Annual Net Savings</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-900/50">
                    <div className="text-3xl font-bold text-white mb-1">
                      {formatNumber(calculations.hoursSaved)}h
                    </div>
                    <div className="text-sm text-slate-400">Hours Saved/Month</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-900/50">
                    <div className="text-3xl font-bold text-white mb-1">
                      {formatCurrency(calculations.netSavings)}
                    </div>
                    <div className="text-sm text-slate-400">Monthly Net Savings</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-900/50">
                    <div className="text-3xl font-bold text-white mb-1">
                      {formatNumber(calculations.roi)}%
                    </div>
                    <div className="text-sm text-slate-400">Return on Investment</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Time Comparison
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded bg-red-500/10 border border-red-500/20">
                  <span className="text-slate-300">Manual Review</span>
                  <span className="text-red-400 font-bold">{formatNumber(calculations.manualHoursPerMonth)} hours/month</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded bg-green-500/10 border border-green-500/20">
                  <span className="text-slate-300">With CaseBrief AI</span>
                  <span className="text-green-400 font-bold">{formatNumber(calculations.automatedHoursPerMonth)} hours/month</span>
                </div>
                <div className="text-center py-2">
                  <span className="text-2xl font-bold text-primary">75% Time Reduction</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Revenue Opportunity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Billable hours recovered</span>
                    <span className="text-slate-200 font-medium">{formatNumber(calculations.billableHoursRecovered)}h/month</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Potential additional revenue</span>
                    <span className="text-green-400 font-bold">{formatCurrency(calculations.additionalRevenue)}/month</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-700">
                    <span className="text-slate-400">Recommended plan</span>
                    <Badge className="bg-primary/20 text-primary">
                      {calculations.subscriptionCost === 199 ? "Solo" : calculations.subscriptionCost === 499 ? "Firm" : "Firm Plus"} - {formatCurrency(calculations.subscriptionCost)}/mo
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 rounded-lg border border-primary/30 bg-primary/5">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="text-slate-200 font-medium">Based on your practice size</p>
                  <p className="text-sm text-slate-400 mt-1">
                    CaseBrief AI could save your firm <span className="text-green-400 font-bold">{formatCurrency(calculations.annualSavings)}</span> annually 
                    while freeing up <span className="text-primary font-bold">{formatNumber(calculations.hoursSaved * 12)} hours</span> per year for higher-value work.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
