import { useState } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Upload, Calendar, AlertCircle, Search, BrainCircuit, CheckSquare, Clock, History, ShieldCheck, FileEdit, Loader2, ArrowLeft } from "lucide-react";
import { BriefGenerator } from "@/components/matter/BriefGenerator";
import { CitationVerifier } from "@/components/matter/CitationVerifier";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import type { Matter } from "@shared/schema";

const practiceAreaLabels: Record<string, string> = {
  family_law: "Family Law",
  personal_injury: "Personal Injury",
  employment_law: "Employment Law",
  criminal_defense: "Criminal Defense",
  civil_litigation: "Civil Litigation",
  estate_planning: "Estate Planning",
};

export default function MatterDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("summary");
  const { toast } = useToast();

  const { data: matter, isLoading, error } = useQuery<Matter>({
    queryKey: ["/api/matters", id],
    queryFn: async () => {
      const res = await fetch(`/api/matters/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch matter");
      return res.json();
    },
    enabled: !!id,
  });

  const { data: documents = [] } = useQuery<any[]>({
    queryKey: ["/api/matters", id, "documents"],
    queryFn: async () => {
      const res = await fetch(`/api/matters/${id}/documents`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  if (error || !matter) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <h2 className="text-xl font-semibold mb-2">Matter not found</h2>
          <p className="text-muted-foreground mb-4">This matter may have been deleted or you don't have access.</p>
          <Link href="/dashboard">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link href="/matters">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4 mr-1" /> Matters
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-serif text-3xl font-bold text-foreground" data-testid="text-matter-title">{matter.title}</h1>
              <Badge variant="outline" className="border-primary/50 text-primary">{matter.status}</Badge>
              <Badge variant="secondary" className="bg-secondary text-muted-foreground border-transparent text-xs">
                {practiceAreaLabels[matter.practiceArea] || matter.practiceArea}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{matter.client}{matter.opposingParty ? ` vs. ${matter.opposingParty}` : ""}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <History className="w-3 h-3" />
                Created: {new Date(matter.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-border" data-testid="button-export">
                  <Download className="w-4 h-4 mr-2" /> Attorney Packet
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Export Attorney Ready Packet</DialogTitle>
                  <DialogDescription>Generate a comprehensive PDF report for court preparation.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="flex items-center gap-3 p-3 border border-border rounded-lg bg-secondary/20">
                    <CheckSquare className="w-5 h-5 text-primary" />
                    <span className="text-sm">Executive Summary (Included)</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border border-border rounded-lg bg-secondary/20">
                    <CheckSquare className="w-5 h-5 text-primary" />
                    <span className="text-sm">Timeline of Events (Included)</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border border-border rounded-lg bg-secondary/20">
                    <CheckSquare className="w-5 h-5 text-primary" />
                    <span className="text-sm">Contradictions Analysis (Included)</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border border-border rounded-lg bg-secondary/20">
                    <CheckSquare className="w-5 h-5 text-primary" />
                    <span className="text-sm">Evidence Map (Included)</span>
                  </div>
                  <div className="bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20 text-xs text-yellow-500">
                    <strong>Disclaimer:</strong> This report is AI-generated and must be reviewed by an attorney before use in any legal proceeding.
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground" data-testid="button-download-packet">Download PDF Packet</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <div className="border-b border-border shrink-0">
            <TabsList className="h-12 bg-transparent p-0 gap-2 overflow-x-auto w-full justify-start">
              <TabsTrigger value="summary" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all">
                Overview
              </TabsTrigger>
              <TabsTrigger value="documents" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <FileText className="w-4 h-4" /> Documents
                {documents.length > 0 && (
                  <Badge className="ml-1 h-5 min-w-5 rounded-full p-0 flex items-center justify-center bg-primary text-primary-foreground text-[10px]">{documents.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="timeline" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all">
                Timeline
              </TabsTrigger>
              <TabsTrigger value="briefs" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <FileEdit className="w-4 h-4" /> Briefs
              </TabsTrigger>
              <TabsTrigger value="citations" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <Search className="w-4 h-4" /> Verify Citations
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 pt-6">
            <TabsContent value="summary" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 border-border bg-card shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-serif">Case Overview</CardTitle>
                    <CardDescription>Key details about this matter</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Client</label>
                        <p className="text-sm font-medium mt-1" data-testid="text-client">{matter.client}</p>
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Opposing Party</label>
                        <p className="text-sm font-medium mt-1" data-testid="text-opposing">{matter.opposingParty || "Not specified"}</p>
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Practice Area</label>
                        <p className="text-sm font-medium mt-1">{practiceAreaLabels[matter.practiceArea] || matter.practiceArea}</p>
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Status</label>
                        <p className="text-sm font-medium mt-1">{matter.status}</p>
                      </div>
                    </div>

                    {matter.summary ? (
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">AI Summary</label>
                        <div className="mt-2 p-4 bg-muted/30 rounded-lg border border-border">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{matter.summary}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 bg-muted/20 rounded-lg border border-dashed border-border text-center">
                        <BrainCircuit className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
                        <p className="text-sm text-muted-foreground">Upload documents and run analysis to generate an AI summary of this case.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card className="border-border bg-card">
                    <CardHeader className="py-4">
                      <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Quick Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Documents</span>
                        <span className="text-sm font-semibold">{documents.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Created</span>
                        <span className="text-sm font-semibold">{new Date(matter.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Last Updated</span>
                        <span className="text-sm font-semibold">{new Date(matter.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="documents" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="font-serif">Source Documents</CardTitle>
                  <CardDescription>Upload case files to enable AI analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <div className="text-center py-12">
                      <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
                      <h3 className="text-lg font-medium mb-2">No documents yet</h3>
                      <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                        Upload case files (PDFs, Word documents, etc.) to enable AI-powered analysis, timeline extraction, and contradiction detection.
                      </p>
                      <Button className="bg-primary text-primary-foreground" data-testid="button-upload-docs">
                        <Upload className="w-4 h-4 mr-2" /> Upload Documents
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((doc: any) => (
                        <div key={doc.id} className="flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer border border-transparent hover:border-border transition-colors" data-testid={`doc-${doc.id}`}>
                          <div className="w-8 h-8 rounded bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {doc.type} • {new Date(doc.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {doc.status || "Uploaded"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="timeline" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="h-full border-border bg-card flex flex-col">
                <CardHeader>
                  <CardTitle className="font-serif">Chronological Timeline</CardTitle>
                  <CardDescription>Key events extracted from case documents</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
                    <h3 className="text-lg font-medium mb-2">No timeline events yet</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Upload and process documents to automatically extract a chronological timeline of key events.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="briefs" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <BriefGenerator matterId={matter.id} />
            </TabsContent>

            <TabsContent value="citations" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <CitationVerifier matterId={matter.id} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}
