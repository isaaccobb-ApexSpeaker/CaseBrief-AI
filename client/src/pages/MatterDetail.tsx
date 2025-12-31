import { useState } from "react";
import { useParams } from "wouter";
import { matters, documents, timelineEvents, keyPeople, claims, missingDocs, tasks } from "@/lib/mockData";
import AppLayout from "@/components/layout/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Share2, Upload, Calendar, Users, AlertCircle, Search, Link as LinkIcon, ChevronRight, BrainCircuit, CheckSquare, Clock, History, FileWarning } from "lucide-react";
import { ProcessingStatus } from "@/components/matter/ProcessingStatus";
import { AnalysisView } from "@/components/matter/AnalysisView";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function MatterDetail() {
  const { id } = useParams();
  const matter = matters.find(m => m.id === id) || matters[0];
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");
  const { toast } = useToast();

  const handleUpload = () => {
    setIsProcessing(true);
  };

  const handleProcessingComplete = () => {
    setIsProcessing(false);
    toast({
      title: "Analysis Complete",
      description: "New evidence processed. 2 contradictions found and timeline updated.",
      duration: 5000,
    });
    setActiveTab("analysis"); // Auto switch to show new insights
  };

  return (
    <AppLayout>
      <ProcessingStatus isProcessing={isProcessing} onComplete={handleProcessingComplete} />
      
      <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-serif text-3xl font-bold text-foreground">{matter.title}</h1>
              <Badge variant="outline" className="border-primary/50 text-primary">{matter.status}</Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{matter.client} vs. {matter.opposingParty}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                    <History className="w-3 h-3" />
                    Last updated: {new Date(matter.lastUpdated).toLocaleDateString()}
                </span>
            </div>
          </div>
          <div className="flex gap-3">
             <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-border">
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
                  <Button className="w-full bg-primary text-primary-foreground">Download PDF Packet</Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button onClick={handleUpload} disabled={isProcessing} className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-all">
              <Upload className="w-4 h-4 mr-2" /> 
              {isProcessing ? "Processing..." : "Upload & Analyze"}
            </Button>
          </div>
        </div>

        {/* Main Workspace */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <div className="border-b border-border shrink-0">
            <TabsList className="h-12 bg-transparent p-0 gap-2 overflow-x-auto w-full justify-start">
              <TabsTrigger value="summary" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all">
                Overview
              </TabsTrigger>
              <TabsTrigger value="analysis" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <BrainCircuit className="w-4 h-4" /> AI Analysis
              </TabsTrigger>
              <TabsTrigger value="timeline" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all">
                Timeline
              </TabsTrigger>
              <TabsTrigger value="claims" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all">
                Claims
              </TabsTrigger>
               <TabsTrigger value="actions" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                Actions
                <Badge className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-primary text-primary-foreground text-[10px]">{tasks.filter(t=>t.status==='Pending').length}</Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 pt-6">
            {/* OVERVIEW TAB */}
            <TabsContent value="summary" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                {/* Main Summary */}
                <Card className="lg:col-span-2 border-border bg-card h-full flex flex-col shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-serif">Case Executive Summary</CardTitle>
                    <CardDescription>Generated from {documents.length} documents</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 min-h-0 p-0">
                    <ScrollArea className="h-full px-6 pb-6">
                      <div className="prose prose-invert prose-sm max-w-none text-muted-foreground">
                        <p className="lead text-foreground text-lg mb-4">
                          This case involves a dissolution of marriage between Sarah Smith (Petitioner) and John Smith (Respondent), filed in San Francisco Superior Court. Primary contested issues include child custody arrangements for two minor children and characterization of assets, specifically the family residence and a startup equity stake held by Respondent.
                        </p>
                        
                        <div className="my-6 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                            <h4 className="text-yellow-500 font-bold text-sm mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" /> AI Insight
                            </h4>
                            <p className="text-sm text-yellow-500/90">
                                Recent deposition analysis reveals a significant discrepancy in Respondent's declared income vs. bank deposits. See <strong>AI Analysis</strong> tab for details.
                            </p>
                        </div>

                        <h3 className="text-foreground font-serif text-lg mt-6 mb-2">Background</h3>
                        <p>
                          Parties were married for 14 years. Separation occurred physically in March 2020, though financial entanglement continued until late 2024. Petitioner alleges Respondent has concealed assets in offshore accounts <Citation id="1" doc="Financial Affidavit" page="4" />.
                        </p>
                        <h3 className="text-foreground font-serif text-lg mt-6 mb-2">Procedural Status</h3>
                        <p>
                          Discovery is ongoing. Respondent's deposition was conducted on Dec 15, 2024, where inconsistencies regarding income were noted <Citation id="2" doc="Deposition Transcript" page="12-15" />. A Case Management Conference is scheduled for Jan 15, 2025.
                        </p>
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* Sidebar: Documents & Quick Actions */}
                <div className="space-y-6 flex flex-col h-full min-h-0">
                  <Card className="border-border bg-card flex-1 min-h-0 flex flex-col">
                    <CardHeader className="py-4 shrink-0">
                      <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Source Documents</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-0 p-0">
                      <ScrollArea className="h-full px-4 pb-4">
                        <div className="space-y-2">
                          {documents.map((doc) => (
                            <div key={doc.id} className="flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer group transition-colors border border-transparent hover:border-border">
                              <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${
                                doc.type === 'pleading' ? 'bg-blue-500/20 text-blue-500' :
                                doc.type === 'financial_statement' ? 'bg-green-500/20 text-green-500' :
                                doc.type === 'transcript' ? 'bg-purple-500/20 text-purple-500' :
                                'bg-muted text-muted-foreground'
                              }`}>
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{doc.name}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="uppercase text-[10px] tracking-wider font-semibold opacity-70">{doc.type.replace('_', ' ')}</span>
                                    <span>• {doc.uploadDate}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* AI ANALYSIS TAB (NEW) */}
            <TabsContent value="analysis" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <AnalysisView />
            </TabsContent>

            {/* TIMELINE TAB */}
            <TabsContent value="timeline" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="h-full border-border bg-card flex flex-col">
                <CardHeader>
                  <CardTitle className="font-serif">Chronological Timeline</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 p-0">
                  <ScrollArea className="h-full px-6 pb-6">
                    <div className="relative border-l border-border ml-4 space-y-8 py-4">
                      {timelineEvents.map((event, i) => (
                        <div key={i} className="pl-8 relative group">
                          {/* Timeline Dot */}
                          <div className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-border group-hover:bg-primary transition-colors ring-4 ring-background" />
                          
                          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1">
                            <span className="text-sm font-bold text-primary font-mono bg-primary/10 px-2 py-0.5 rounded">{event.date}</span>
                            <h4 className="text-base font-semibold text-foreground">{event.title}</h4>
                          </div>
                          
                          <p className="text-muted-foreground text-sm mb-2">{event.description}</p>
                          
                          <div className="flex items-center gap-2 text-xs text-muted-foreground/70 bg-muted/30 w-fit px-2 py-1 rounded hover:bg-muted/50 cursor-pointer transition-colors">
                            <LinkIcon className="w-3 h-3" />
                            <span>Source: {event.source}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* CLAIMS TAB */}
            <TabsContent value="claims" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="h-full border-border bg-card flex flex-col">
                <CardHeader>
                  <CardTitle className="font-serif">Legal Claims & Issues</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 min-h-0">
                   <div className="space-y-4">
                      {claims.map((claim, i) => (
                        <div key={i} className="p-4 rounded-lg border border-border bg-background/50 hover:border-primary/30 transition-all">
                           <div className="flex items-center justify-between mb-2">
                              <h4 className="text-lg font-semibold font-serif">{claim.title}</h4>
                              <Badge className={
                                claim.status === 'Contested' ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 
                                claim.status === 'Agreed' ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 
                                'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20'
                              }>{claim.status}</Badge>
                           </div>
                           <p className="text-muted-foreground mb-3">{claim.description}</p>
                           <div className="flex items-center gap-2 text-xs text-primary/70">
                              <FileText className="w-3 h-3" />
                              Reference: {claim.source}
                           </div>
                        </div>
                      ))}
                   </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ACTIONS TAB (NEW) */}
             <TabsContent value="actions" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                  <Card className="border-border bg-card">
                      <CardHeader>
                          <CardTitle className="font-serif flex items-center gap-2">
                              <CheckSquare className="w-5 h-5 text-primary" />
                              Recommended Actions
                          </CardTitle>
                          <CardDescription>AI-generated tasks based on case status</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          {tasks.map(task => (
                              <div key={task.id} className="flex items-center justify-between p-3 rounded-md bg-secondary/30 border border-transparent hover:border-border transition-all group">
                                  <div className="flex items-center gap-3">
                                      <div className={`w-2 h-2 rounded-full ${task.priority === 'High' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                      <div>
                                          <p className="font-medium text-sm group-hover:text-primary transition-colors">{task.title}</p>
                                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                              <Calendar className="w-3 h-3" />
                                              Due: {task.dueDate}
                                          </div>
                                      </div>
                                  </div>
                                  <Button size="sm" variant="outline" className="h-8 text-xs">Mark Done</Button>
                              </div>
                          ))}
                      </CardContent>
                  </Card>

                  <Card className="border-border bg-card">
                      <CardHeader>
                          <CardTitle className="font-serif flex items-center gap-2 text-yellow-500">
                              <FileWarning className="w-5 h-5" />
                              Missing Documents
                          </CardTitle>
                          <CardDescription>Request these documents to complete your file</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                           {missingDocs.map(doc => (
                               <div key={doc.id} className="p-3 rounded-md bg-yellow-500/5 border border-yellow-500/10 hover:border-yellow-500/30 transition-all">
                                   <div className="flex justify-between items-start mb-1">
                                       <h5 className="font-semibold text-sm">{doc.name}</h5>
                                       <Badge variant="outline" className="text-yellow-500 border-yellow-500/30 text-[10px] h-5">{doc.priority}</Badge>
                                   </div>
                                   <p className="text-xs text-muted-foreground mb-3">{doc.reason}</p>
                                   <Button size="sm" variant="ghost" className="h-7 text-xs w-full border border-border hover:bg-background">
                                       Generate Request Email
                                   </Button>
                               </div>
                           ))}
                      </CardContent>
                  </Card>
              </div>
            </TabsContent>

          </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}

function Citation({ id, doc, page }: { id: string, doc: string, page: string }) {
  return (
    <span className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:bg-primary/20 transition-colors align-middle" title={`Source: ${doc}, p.${page}`}>
      <span className="w-3 h-3 rounded-full bg-primary flex items-center justify-center text-[8px] text-primary-foreground">{id}</span>
      {doc} p.{page}
    </span>
  );
}
