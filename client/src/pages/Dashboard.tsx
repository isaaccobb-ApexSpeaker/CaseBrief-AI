import { useState } from "react";
import { matters, documents, DEMO_LABEL } from "@/lib/mockData";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FileText, Clock, Plus, ArrowUpRight, FlaskConical } from "lucide-react";
import { Link } from "wouter";
import { NewMatterDialog } from "@/components/matters/NewMatterDialog";

export default function Dashboard() {
  const [newMatterOpen, setNewMatterOpen] = useState(false);
  const activeMatters = matters.filter(m => m.status === "Active");
  const recentDocs = documents.slice(0, 3);

  return (
    <AppLayout>
      <NewMatterDialog open={newMatterOpen} onOpenChange={setNewMatterOpen} />
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">Welcome back, John</h1>
            <p className="text-muted-foreground mt-1">Here's what's happening with your cases today.</p>
          </div>
          <div className="flex gap-3">
             <Link href="/matters">
              <Button variant="outline" className="border-primary/20 hover:bg-primary/5">View All Matters</Button>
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Active Matters" 
            value={activeMatters.length.toString()} 
            icon={Briefcase} 
            trend="+2 this week"
          />
          <StatCard 
            title="Documents Processed" 
            value={documents.length.toString()} 
            icon={FileText} 
            trend="1.2 GB total"
          />
          <StatCard 
            title="Pending Actions" 
            value="5" 
            icon={Clock} 
            trend="Due today"
            alert
          />
        </div>

        {/* Recent Activity / Matters */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Matters List */}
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
              <div className="space-y-4">
                {activeMatters.slice(0, 3).map((matter) => (
                  <Link key={matter.id} href={`/matter/${matter.id}`}>
                    <div className={`group flex items-center justify-between p-4 rounded-lg border bg-background hover:border-primary/50 transition-all cursor-pointer hover:shadow-md ${matter.isDemo ? 'border-amber-500/30 bg-amber-500/5' : 'border-border'}`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold group-hover:text-primary transition-colors">{matter.title}</h4>
                          {matter.isDemo && (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-500/30 text-[10px] gap-1" data-testid={`badge-demo-${matter.id}`}>
                              <FlaskConical className="w-3 h-3" /> {DEMO_LABEL}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">{matter.type}</span>
                          <span>• {matter.client}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium text-foreground">{matter.documentCount} docs</span>
                        <p className="text-xs text-muted-foreground">Updated {new Date(matter.lastUpdated).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Documents */}
          <Card className="border-border bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Recently Processed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentDocs.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-4 p-4 rounded-lg border border-border bg-background/50">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">{doc.name}</h4>
                      <p className="text-xs text-muted-foreground">{doc.size} • {doc.uploadDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 rounded-full bg-green-500" />
                       <span className="text-xs font-medium text-green-500">Ready</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon: Icon, trend, alert }: { title: string, value: string, icon: any, trend: string, alert?: boolean }) {
  return (
    <Card className={`border-border bg-card/50 backdrop-blur-sm shadow-sm ${alert ? 'border-l-4 border-l-primary' : ''}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-3xl font-bold font-serif">{value}</h2>
          <span className={`text-xs ${alert ? 'text-primary font-medium' : 'text-muted-foreground'}`}>{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
}
