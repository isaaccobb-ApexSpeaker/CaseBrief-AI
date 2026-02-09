import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FileText, Clock, Plus, ArrowUpRight, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { NewMatterDialog } from "@/components/matters/NewMatterDialog";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import type { Matter } from "@shared/schema";

const practiceAreaLabels: Record<string, string> = {
  family_law: "Family Law",
  personal_injury: "Personal Injury",
  employment_law: "Employment Law",
  criminal_defense: "Criminal Defense",
  civil_litigation: "Civil Litigation",
  estate_planning: "Estate Planning",
};

export default function Dashboard() {
  const [newMatterOpen, setNewMatterOpen] = useState(false);
  const { user } = useAuth();

  const { data: matters = [], isLoading } = useQuery<Matter[]>({
    queryKey: ["/api/matters"],
    queryFn: async () => {
      const res = await fetch("/api/matters", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch matters");
      return res.json();
    },
  });

  const activeMatters = matters.filter(m => m.status === "Active");
  const displayName = user?.firstName || user?.email?.split("@")[0] || "Counselor";

  return (
    <AppLayout>
      <NewMatterDialog open={newMatterOpen} onOpenChange={setNewMatterOpen} />
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground" data-testid="text-welcome">
              Welcome back, {displayName}
            </h1>
            <p className="text-muted-foreground mt-1">Here's what's happening with your cases today.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/matters">
              <Button variant="outline" className="border-primary/20 hover:bg-primary/5" data-testid="button-view-all">View All Matters</Button>
            </Link>
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-lg shadow-primary/20"
              onClick={() => setNewMatterOpen(true)}
              data-testid="button-new-matter"
            >
              <Plus className="w-4 h-4 mr-2" /> New Matter
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Active Matters"
            value={isLoading ? "..." : activeMatters.length.toString()}
            icon={Briefcase}
            trend={`${matters.length} total`}
          />
          <StatCard
            title="Total Matters"
            value={isLoading ? "..." : matters.length.toString()}
            icon={FileText}
            trend="All practice areas"
          />
          <StatCard
            title="Practice Areas"
            value={isLoading ? "..." : new Set(matters.map(m => m.practiceArea)).size.toString()}
            icon={Clock}
            trend="In use"
          />
        </div>

        <div className="grid grid-cols-1 gap-8">
          <Card className="border-border bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif text-xl">Recent Matters</CardTitle>
              <Link href="/matters">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                  View All <ArrowUpRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : matters.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-medium mb-2">No matters yet</h3>
                  <p className="text-muted-foreground mb-6">Create your first matter to get started with case analysis.</p>
                  <Button
                    className="bg-primary text-primary-foreground"
                    onClick={() => setNewMatterOpen(true)}
                    data-testid="button-create-first-matter"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Create First Matter
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {matters.slice(0, 5).map((matter) => (
                    <Link key={matter.id} href={`/matter/${matter.id}`}>
                      <div className="group flex items-center justify-between p-4 rounded-lg border border-border bg-background hover:border-primary/50 transition-all cursor-pointer hover:shadow-md" data-testid={`card-matter-${matter.id}`}>
                        <div>
                          <h4 className="font-semibold group-hover:text-primary transition-colors">{matter.title}</h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                              {practiceAreaLabels[matter.practiceArea] || matter.practiceArea}
                            </span>
                            <span>• {matter.client}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={matter.status === "Active" ? "default" : "secondary"} className="text-xs">
                            {matter.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(matter.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon: Icon, trend, alert }: { title: string; value: string; icon: any; trend: string; alert?: boolean }) {
  return (
    <Card className={`border-border bg-card/50 backdrop-blur-sm shadow-sm ${alert ? "border-l-4 border-l-primary" : ""}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-3xl font-bold font-serif" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>{value}</h2>
          <span className={`text-xs ${alert ? "text-primary font-medium" : "text-muted-foreground"}`}>{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
}
