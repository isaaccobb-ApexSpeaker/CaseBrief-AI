import { useState } from "react";
import { useParams } from "wouter";
import { matters, documents, timelineEvents, keyPeople, claims, missingDocs, tasks, templates } from "@/lib/mockData";
import { transcriptData } from "@/lib/enhancedMockData";
import AppLayout from "@/components/layout/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Share2, Upload, Calendar, Users, AlertCircle, Search, Link as LinkIcon, ChevronRight, BrainCircuit, CheckSquare, Clock, History, FileWarning, ShieldCheck, ListTodo, Plus, MessageSquare, FileEdit } from "lucide-react";
import { ProcessingStatus } from "@/components/matter/ProcessingStatus";
import { AnalysisView } from "@/components/matter/AnalysisView";
import { VerifiedSummary } from "@/components/matter/VerifiedSummary";
import { AuditLogView } from "@/components/matter/AuditLogView";
import { BriefGenerator } from "@/components/matter/BriefGenerator";
import { CitationVerifier } from "@/components/matter/CitationVerifier";
import { TranscriptAnalysisView } from "@/components/matter/TranscriptAnalysisView";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";

export default function MatterDetail() {
  const { id } = useParams();
  const matter = matters.find(m => m.id === id) || matters[0];
  const template = templates[matter.templateId] || templates["family_law"];
  const matterClaims = claims[matter.id] || [];
  const matterTasks = tasks[matter.id] || [];
  const matterMissingDocs = missingDocs[matter.id] || [];

  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null); // For Transcript View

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
    setActiveTab("analysis");
  };

  const handleDocumentClick = (docId: string, type: string) => {
    if (type === 'transcript') {
        setSelectedDocId(docId);
    } else {
        toast({ title: "Preview", description: "Standard document viewer would open here." });
    }
  };

  return (
    <AppLayout>
      <ProcessingStatus isProcessing={isProcessing} onComplete={handleProcessingComplete} />
      
      {/* Transcript Analysis Slide-over */}
      <Sheet open={!!selectedDocId} onOpenChange={(open) => !open && setSelectedDocId(null)}>
        <SheetContent side="right" className="w-[800px] sm:w-[800px] p-0 border-l border-border bg-background">
             <div className="h-full flex flex-col">
                <SheetHeader className="p-6 border-b border-border">
                    <SheetTitle className="font-serif text-2xl">Deposition Analysis</SheetTitle>
                    <SheetDescription>Automated insights from witness testimony</SheetDescription>
                </SheetHeader>
                <div className="flex-1 bg-muted/5 p-6 overflow-y-auto">
                    {selectedDocId && <TranscriptAnalysisView docId={selectedDocId} />}
                </div>
             </div>
        </SheetContent>
      </Sheet>


      <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-serif text-3xl font-bold text-foreground">{matter.title}</h1>
              <Badge variant="outline" className="border-primary/50 text-primary">{matter.status}</Badge>
               <Badge variant="secondary" className="bg-secondary text-muted-foreground border-transparent text-xs">{template.name} Template</Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{matter.client} vs. {matter.opposingParty}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                    <History className="w-3 h-3" />
                    Last updated: {new Date(matter.lastUpdated).toLocaleDateString()}</span>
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
                  <div className="bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20 text-xs text-yellow-500">
                    <strong>Disclaimer:</strong> This report is AI-generated and must be reviewed by an attorney before use in any legal proceeding.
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
                <Badge className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-primary text-primary-foreground text-[10px]">{matterTasks.filter(t=>t.status==='Pending').length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="briefs" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <FileEdit className="w-4 h-4" /> Briefs
              </TabsTrigger>
              <TabsTrigger value="citations" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <Search className="w-4 h-4" /> Verify Citations
              </TabsTrigger>
               <TabsTrigger value="audit" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 font-medium transition-all flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Audit
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 pt-6">
            {/* OVERVIEW TAB */}
            <TabsContent value="summary" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                {/* Main Summary - REPLACED WITH VERIFIED SUMMARY COMPONENT */}
                <Card className="lg:col-span-2 border-border bg-card h-full flex flex-col shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center justify-between">
                        <span>Case Executive Summary</span>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">v1.2 (Verified)</Badge>
                    </CardTitle>
                    <CardDescription>Generated from {documents.length} documents • Last verified by System</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 min-h-0 p-0">
                    <ScrollArea className="h-full px-6 pb-6">
                      <VerifiedSummary />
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
                            <div 
                                key={doc.id} 
                                onClick={() => handleDocumentClick(doc.id, doc.type)}
                                className="flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer group transition-colors border border-transparent hover:border-border"
                            >
                              <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${
                                doc.type === 'pleading' ? 'bg-blue-500/20 text-blue-500' :
                                doc.type === 'financial_statement' ? 'bg-green-500/20 text-green-500' :
                                doc.type === 'transcript' ? 'bg-purple-500/20 text-purple-500' :
                                'bg-muted text-muted-foreground'
                              }`}>
                                {doc.type === 'transcript' ? <MessageSquare className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{doc.name}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="uppercase text-[10px] tracking-wider font-semibold opacity-70">{doc.type.replace('_', ' ')}</span>
                                    <span>• {doc.uploadDate}</span>
                                </div>
                              </div>
                              {doc.type === 'transcript' && (
                                  <Badge variant="outline" className="ml-auto text-[10px] h-5 border-purple-500/30 text-purple-500">Analyze</Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* AI ANALYSIS TAB */}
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
                  <CardDescription>Tracked against {template.name} standards</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 min-h-0">
                   <div className="space-y-4">
                      {matterClaims.length > 0 ? matterClaims.map((claim, i) => (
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
                      )) : (
                          <div className="text-center p-8 text-muted-foreground">
                              No claims detected yet.
                          </div>
                      )}
                      
                      {/* Placeholder for Claims that might be relevant but not found */}
                      <div className="mt-8 pt-4 border-t border-border/50">
                        <h5 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">Potential {template.name} Issues to Explore</h5>
                        <div className="flex flex-wrap gap-2">
                            {template.defaultClaims.filter(c => !matterClaims.find(mc => mc.title === c)).map((claim, i) => (
                                <Badge key={i} variant="outline" className="border-border text-muted-foreground border-dashed cursor-pointer hover:border-primary hover:text-primary transition-colors">
                                    <Plus className="w-3 h-3 mr-1" /> {claim}
                                </Badge>
                            ))}
                        </div>
                      </div>
                   </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ACTIONS TAB */}
             <TabsContent value="actions" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                  <Card className="border-border bg-card">
                      <CardHeader>
                          <CardTitle className="font-serif flex items-center gap-2">
                              <ListTodo className="w-5 h-5 text-primary" />
                              Case Checklist
                          </CardTitle>
                          <CardDescription>Recommended actions for {template.name}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          {matterTasks.map(task => (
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
                          
                           {/* Template Default Checklist */}
                           <div className="mt-6">
                                <h5 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Standard Process Checklist</h5>
                                <div className="space-y-2">
                                    {template.checklist.map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground/70 p-2 hover:bg-muted/30 rounded cursor-pointer">
                                            <div className="w-4 h-4 border border-muted-foreground/40 rounded flex items-center justify-center hover:border-primary"></div>
                                            {item}
                                        </div>
                                    ))}
                                </div>
                           </div>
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
                           {matterMissingDocs.map(doc => (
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
                           
                           {/* Template Required Docs */}
                           <div className="mt-6 pt-4 border-t border-border/50">
                                <h5 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Standard {template.name} Requirements</h5>
                                <div className="space-y-2">
                                    {template.requiredDocs.map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground/50">
                                            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30"></div>
                                            {item}
                                        </div>
                                    ))}
                                </div>
                           </div>
                      </CardContent>
                  </Card>
              </div>
            </TabsContent>

            {/* BRIEFS TAB */}
            <TabsContent value="briefs" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <BriefGenerator matterId={matter.id} />
            </TabsContent>

            {/* CITATION VERIFICATION TAB */}
            <TabsContent value="citations" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <CitationVerifier matterId={matter.id} />
            </TabsContent>
            
            {/* AUDIT LOG TAB */}
            <TabsContent value="audit" className="h-full m-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <AuditLogView />
            </TabsContent>

          </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}
