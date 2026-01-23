import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Upload, 
  FolderOpen, 
  Settings, 
  Palette, 
  Plus, 
  Search, 
  MessageSquare,
  FileSearch,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Download,
  Send,
  Sparkles,
  Scale,
  Stethoscope,
  Gavel,
  Users
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface SummaryWorkflow {
  id: string;
  name: string;
  description: string;
  category: string;
  includeCitations: boolean;
  includePageRefs: boolean;
  includeTimestamps: boolean;
}

interface Transcript {
  id: string;
  fileName: string;
  status: string;
  caseTitle: string;
  witnessName: string;
  createdAt: string;
  pageCount: number;
}

interface TranscriptProject {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  caseTitle: string;
  caseNumber: string;
  createdAt: string;
}

interface ReporterOrganization {
  id: string;
  name: string;
  brandName: string;
  brandLogoUrl: string;
  brandPrimaryColor: string;
  brandSecondaryColor: string;
  customDomain: string;
  contactEmail: string;
  footerText: string;
}

const categoryIcons: Record<string, React.ReactNode> = {
  deposition: <FileText className="w-4 h-4" />,
  trial: <Gavel className="w-4 h-4" />,
  arbitration: <Scale className="w-4 h-4" />,
  medical_records: <Stethoscope className="w-4 h-4" />,
  hearing: <Users className="w-4 h-4" />,
  conference: <MessageSquare className="w-4 h-4" />,
  interview: <FileSearch className="w-4 h-4" />,
};

const categoryLabels: Record<string, string> = {
  deposition: "Depositions",
  trial: "Trial Testimony",
  arbitration: "Arbitration",
  medical_records: "Medical Records",
  hearing: "Hearings",
  conference: "Conferences",
  interview: "Interviews",
};

export default function ReporterPortal() {
  const [activeTab, setActiveTab] = useState("transcripts");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [selectedTranscript, setSelectedTranscript] = useState<Transcript | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  const [analysisQuestion, setAnalysisQuestion] = useState("");
  const [analysisMessages, setAnalysisMessages] = useState<{role: string; content: string}[]>([]);
  const [selectedTranscriptsForAnalysis, setSelectedTranscriptsForAnalysis] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [showBrandingDialog, setShowBrandingDialog] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: organization } = useQuery<ReporterOrganization | null>({
    queryKey: ["reporter-organization"],
    queryFn: async () => {
      const res = await fetch("/api/reporter/organization", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: workflows = [] } = useQuery<SummaryWorkflow[]>({
    queryKey: ["reporter-workflows"],
    queryFn: async () => {
      const res = await fetch("/api/reporter/workflows", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workflows");
      return res.json();
    },
  });

  const { data: projects = [] } = useQuery<TranscriptProject[]>({
    queryKey: ["reporter-projects"],
    queryFn: async () => {
      const res = await fetch("/api/reporter/projects", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  const { data: transcripts = [] } = useQuery<Transcript[]>({
    queryKey: ["reporter-transcripts", selectedProject],
    queryFn: async () => {
      const url = selectedProject 
        ? `/api/reporter/transcripts?projectId=${selectedProject}`
        : "/api/reporter/transcripts";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch transcripts");
      return res.json();
    },
  });

  const createOrgMutation = useMutation({
    mutationFn: async (data: { name: string; brandName: string }) => {
      const res = await fetch("/api/reporter/organization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create organization");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reporter-organization"] });
      toast({ title: "Organization created successfully!" });
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: Partial<TranscriptProject>) => {
      const res = await fetch("/api/reporter/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create project");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reporter-projects"] });
      setShowNewProjectDialog(false);
      toast({ title: "Project created!" });
    },
  });

  const updateBrandingMutation = useMutation({
    mutationFn: async (data: Partial<ReporterOrganization>) => {
      const res = await fetch("/api/reporter/organization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update branding");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reporter-organization"] });
      setShowBrandingDialog(false);
      toast({ title: "Branding updated!" });
    },
  });

  const generateSummary = async () => {
    if (!selectedTranscript || !selectedWorkflow) return;
    
    setIsGenerating(true);
    setGeneratedContent("");

    try {
      const response = await fetch(`/api/reporter/transcripts/${selectedTranscript.id}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ workflowId: selectedWorkflow }),
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              setGeneratedContent(prev => prev + data.content);
            }
            if (data.done) {
              toast({ title: "Summary generated!" });
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Failed to generate summary", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const askQuestion = async () => {
    if (!analysisQuestion.trim() || selectedTranscriptsForAnalysis.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisMessages(prev => [...prev, { role: "user", content: analysisQuestion }]);
    setAnalysisQuestion("");

    try {
      const [project] = projects;
      
      const sessionRes = await fetch("/api/reporter/analysis-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          projectId: project?.id,
          name: "Cross-Examination Analysis",
          transcriptIds: selectedTranscriptsForAnalysis,
        }),
      });
      
      const session = await sessionRes.json();

      const response = await fetch(`/api/reporter/analysis-sessions/${session.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: analysisQuestion }),
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              assistantContent += data.content;
              setAnalysisMessages(prev => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (updated[lastIdx]?.role === "assistant") {
                  updated[lastIdx].content = assistantContent;
                } else {
                  updated.push({ role: "assistant", content: assistantContent });
                }
                return updated;
              });
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Failed to process question", variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const groupedWorkflows = workflows.reduce((acc, wf) => {
    if (!acc[wf.category]) acc[wf.category] = [];
    acc[wf.category].push(wf);
    return acc;
  }, {} as Record<string, SummaryWorkflow[]>);

  if (!organization) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Card className="max-w-md border-slate-700 bg-slate-800/50">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-serif">Court Reporter Portal</CardTitle>
              <CardDescription>
                Set up your reporting firm to start generating professional, citation-rich summaries
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createOrgMutation.mutate({
                  name: formData.get("name") as string,
                  brandName: formData.get("brandName") as string,
                });
              }}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Firm Name</Label>
                    <Input name="name" placeholder="ABC Reporting Services" required data-testid="input-firm-name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Brand Name (shown to clients)</Label>
                    <Input name="brandName" placeholder="ABC Legal Reporting" data-testid="input-brand-name" />
                  </div>
                  <Button type="submit" className="w-full" disabled={createOrgMutation.isPending} data-testid="button-create-org">
                    {createOrgMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Create Organization
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white">Court Reporter Portal</h1>
            <p className="text-slate-400 mt-1">
              {organization.brandName || organization.name} • {workflows.length} Summary Workflows Available
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={showBrandingDialog} onOpenChange={setShowBrandingDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-branding">
                  <Palette className="w-4 h-4 mr-2" />
                  White Label Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>White Label Branding</DialogTitle>
                  <DialogDescription>
                    Customize how your summaries appear to clients - CaseBrief AI remains invisible
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  updateBrandingMutation.mutate({
                    brandName: formData.get("brandName") as string,
                    brandLogoUrl: formData.get("brandLogoUrl") as string,
                    brandPrimaryColor: formData.get("brandPrimaryColor") as string,
                    contactEmail: formData.get("contactEmail") as string,
                    footerText: formData.get("footerText") as string,
                  });
                }} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Brand Name</Label>
                    <Input name="brandName" defaultValue={organization.brandName || ""} data-testid="input-brand-name-settings" />
                  </div>
                  <div className="space-y-2">
                    <Label>Logo URL</Label>
                    <Input name="brandLogoUrl" defaultValue={organization.brandLogoUrl || ""} placeholder="https://..." data-testid="input-logo-url" />
                  </div>
                  <div className="space-y-2">
                    <Label>Primary Color</Label>
                    <Input name="brandPrimaryColor" type="color" defaultValue={organization.brandPrimaryColor || "#3B82F6"} data-testid="input-primary-color" />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Email</Label>
                    <Input name="contactEmail" type="email" defaultValue={organization.contactEmail || ""} data-testid="input-contact-email" />
                  </div>
                  <div className="space-y-2">
                    <Label>Footer Text</Label>
                    <Textarea name="footerText" defaultValue={organization.footerText || ""} placeholder="© 2025 Your Company. All rights reserved." data-testid="textarea-footer" />
                  </div>
                  <Button type="submit" className="w-full" disabled={updateBrandingMutation.isPending}>
                    {updateBrandingMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Branding
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-800/50 border border-slate-700">
            <TabsTrigger value="transcripts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <FileText className="w-4 h-4 mr-2" />
              Transcripts
            </TabsTrigger>
            <TabsTrigger value="workflows" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Sparkles className="w-4 h-4 mr-2" />
              Summary Workflows
            </TabsTrigger>
            <TabsTrigger value="analysis" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Search className="w-4 h-4 mr-2" />
              Cross-Exam Analysis
            </TabsTrigger>
            <TabsTrigger value="projects" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <FolderOpen className="w-4 h-4 mr-2" />
              Projects
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transcripts" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="border-slate-700 bg-slate-800/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-slate-100">Your Transcripts</CardTitle>
                    <Button size="sm" variant="outline" data-testid="button-upload-transcript">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {transcripts.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">
                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No transcripts yet</p>
                        <p className="text-sm">Upload your first transcript to get started</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {transcripts.map((t) => (
                          <div
                            key={t.id}
                            className={`p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedTranscript?.id === t.id
                                ? "bg-primary/20 border border-primary/30"
                                : "bg-slate-900/50 border border-slate-700 hover:border-slate-600"
                            }`}
                            onClick={() => setSelectedTranscript(t)}
                            data-testid={`transcript-${t.id}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-200">{t.witnessName || t.fileName}</span>
                              <Badge variant="outline" className={
                                t.status === "completed" ? "text-green-400" :
                                t.status === "processing" ? "text-yellow-400" : "text-slate-400"
                              }>
                                {t.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-500 mt-1">{t.caseTitle}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="border-slate-700 bg-slate-800/50">
                <CardHeader>
                  <CardTitle className="text-slate-100">Select Workflow</CardTitle>
                  <CardDescription>Choose from 22+ specialized summary types</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {Object.entries(groupedWorkflows).map(([category, wfs]) => (
                        <div key={category}>
                          <div className="flex items-center gap-2 mb-2 text-slate-400">
                            {categoryIcons[category]}
                            <span className="text-sm font-medium">{categoryLabels[category]}</span>
                          </div>
                          <div className="space-y-1 ml-6">
                            {wfs.map((wf) => (
                              <div
                                key={wf.id}
                                className={`p-2 rounded cursor-pointer transition-colors ${
                                  selectedWorkflow === wf.id
                                    ? "bg-primary/20 text-primary"
                                    : "hover:bg-slate-900/50 text-slate-300"
                                }`}
                                onClick={() => setSelectedWorkflow(wf.id)}
                                data-testid={`workflow-${wf.id}`}
                              >
                                <span className="text-sm">{wf.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="border-slate-700 bg-slate-800/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-slate-100">Generated Summary</CardTitle>
                    <Button 
                      onClick={generateSummary}
                      disabled={!selectedTranscript || !selectedWorkflow || isGenerating}
                      data-testid="button-generate-summary"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {generatedContent ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{generatedContent}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Select a transcript and workflow</p>
                        <p className="text-sm">Then click Generate to create your summary</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="workflows" className="mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(groupedWorkflows).map(([category, wfs]) => (
                <Card key={category} className="border-slate-700 bg-slate-800/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-100">
                      {categoryIcons[category]}
                      {categoryLabels[category]}
                    </CardTitle>
                    <CardDescription>{wfs.length} workflows</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {wfs.map((wf) => (
                        <div key={wf.id} className="p-3 bg-slate-900/50 rounded-lg border border-slate-700">
                          <h4 className="font-medium text-slate-200">{wf.name}</h4>
                          <p className="text-sm text-slate-500 mt-1">{wf.description}</p>
                          <div className="flex gap-2 mt-2">
                            {wf.includeCitations && <Badge variant="outline" className="text-xs">Citations</Badge>}
                            {wf.includePageRefs && <Badge variant="outline" className="text-xs">Page Refs</Badge>}
                            {wf.includeTimestamps && <Badge variant="outline" className="text-xs">Timestamps</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="mt-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="border-slate-700 bg-slate-800/50">
                <CardHeader>
                  <CardTitle className="text-slate-100">Select Transcripts</CardTitle>
                  <CardDescription>Choose up to 50 transcripts to analyze together</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {transcripts.length === 0 ? (
                      <p className="text-slate-500 text-center py-4">No transcripts available</p>
                    ) : (
                      <div className="space-y-2">
                        {transcripts.map((t) => (
                          <label
                            key={t.id}
                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedTranscriptsForAnalysis.includes(t.id)
                                ? "bg-primary/20 border border-primary/30"
                                : "bg-slate-900/50 border border-slate-700 hover:border-slate-600"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedTranscriptsForAnalysis.includes(t.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  if (selectedTranscriptsForAnalysis.length < 50) {
                                    setSelectedTranscriptsForAnalysis([...selectedTranscriptsForAnalysis, t.id]);
                                  }
                                } else {
                                  setSelectedTranscriptsForAnalysis(selectedTranscriptsForAnalysis.filter(id => id !== t.id));
                                }
                              }}
                              className="rounded"
                              data-testid={`checkbox-transcript-${t.id}`}
                            />
                            <div>
                              <span className="font-medium text-slate-200">{t.witnessName || t.fileName}</span>
                              <p className="text-xs text-slate-500">{t.caseTitle}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  <div className="mt-4 text-sm text-slate-500">
                    {selectedTranscriptsForAnalysis.length} / 50 transcripts selected
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2 border-slate-700 bg-slate-800/50 flex flex-col">
                <CardHeader>
                  <CardTitle className="text-slate-100">Cross-Examination Analysis</CardTitle>
                  <CardDescription>
                    Ask questions across all selected transcripts to find contradictions, build timelines, and prepare for cross
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ScrollArea className="flex-1 h-[300px] mb-4">
                    {analysisMessages.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Select transcripts and ask a question</p>
                        <p className="text-sm mt-2">Examples:</p>
                        <ul className="text-sm mt-2 space-y-1">
                          <li>"Find all contradictions between witnesses"</li>
                          <li>"Build a timeline of the accident"</li>
                          <li>"What did each witness say about the contract?"</li>
                          <li>"Identify impeachment opportunities"</li>
                        </ul>
                      </div>
                    ) : (
                      <div className="space-y-4 pr-4">
                        {analysisMessages.map((msg, i) => (
                          <div key={i} className={`p-4 rounded-lg ${
                            msg.role === "user" 
                              ? "bg-primary/20 border border-primary/30" 
                              : "bg-slate-900/50 border border-slate-700"
                          }`}>
                            <div className="text-xs text-slate-500 mb-2">
                              {msg.role === "user" ? "You" : "Analysis"}
                            </div>
                            <div className="prose prose-invert prose-sm max-w-none">
                              <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{msg.content}</ReactMarkdown>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  <div className="flex gap-2">
                    <Input
                      value={analysisQuestion}
                      onChange={(e) => setAnalysisQuestion(e.target.value)}
                      placeholder="Ask a question about the transcripts..."
                      onKeyDown={(e) => e.key === "Enter" && askQuestion()}
                      disabled={selectedTranscriptsForAnalysis.length === 0 || isAnalyzing}
                      data-testid="input-analysis-question"
                    />
                    <Button 
                      onClick={askQuestion}
                      disabled={!analysisQuestion.trim() || selectedTranscriptsForAnalysis.length === 0 || isAnalyzing}
                      data-testid="button-ask-question"
                    >
                      {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="projects" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white">Client Projects</h2>
                <p className="text-slate-400">Organize transcripts by case for easy delivery</p>
              </div>
              <Dialog open={showNewProjectDialog} onOpenChange={setShowNewProjectDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-project">
                    <Plus className="w-4 h-4 mr-2" />
                    New Project
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    createProjectMutation.mutate({
                      name: formData.get("name") as string,
                      clientName: formData.get("clientName") as string,
                      clientEmail: formData.get("clientEmail") as string,
                      caseTitle: formData.get("caseTitle") as string,
                      caseNumber: formData.get("caseNumber") as string,
                    });
                  }} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Project Name</Label>
                      <Input name="name" required data-testid="input-project-name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Name</Label>
                      <Input name="clientName" data-testid="input-client-name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Email</Label>
                      <Input name="clientEmail" type="email" data-testid="input-client-email" />
                    </div>
                    <div className="space-y-2">
                      <Label>Case Title</Label>
                      <Input name="caseTitle" data-testid="input-case-title" />
                    </div>
                    <div className="space-y-2">
                      <Label>Case Number</Label>
                      <Input name="caseNumber" data-testid="input-case-number" />
                    </div>
                    <Button type="submit" className="w-full" disabled={createProjectMutation.isPending}>
                      Create Project
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <Card key={project.id} className="border-slate-700 bg-slate-800/50 hover:border-slate-600 transition-colors cursor-pointer" data-testid={`project-${project.id}`}>
                  <CardHeader>
                    <CardTitle className="text-slate-100">{project.name}</CardTitle>
                    <CardDescription>{project.clientName || "No client assigned"}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {project.caseTitle && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Case:</span>
                          <span className="text-slate-300">{project.caseTitle}</span>
                        </div>
                      )}
                      {project.caseNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Case #:</span>
                          <span className="text-slate-300">{project.caseNumber}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {projects.length === 0 && (
                <Card className="border-dashed border-slate-700 bg-transparent">
                  <CardContent className="flex flex-col items-center justify-center py-8 text-slate-500">
                    <FolderOpen className="w-12 h-12 mb-4 opacity-50" />
                    <p>No projects yet</p>
                    <Button variant="link" onClick={() => setShowNewProjectDialog(true)}>
                      Create your first project
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
