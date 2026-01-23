import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  FileSearch, 
  ExternalLink,
  Trash2,
  Download,
  Clock
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface CitationResult {
  id: string;
  citationText: string;
  caseName: string;
  reporter: string;
  volume: string;
  page: string;
  year: string;
  court: string;
  claimedProposition: string;
  actualHolding: string | null;
  status: "verified" | "not_found" | "misquoted" | "misleading" | "hallucinated" | "pending";
  confidence: number;
  courtListenerUrl: string | null;
  issues: string[];
}

interface Verification {
  id: string;
  matterId: string | null;
  organizationId: string;
  title: string;
  sourceType: string;
  status: "pending" | "processing" | "completed" | "failed";
  totalCitations: number;
  verifiedCount: number;
  issuesCount: number;
  createdAt: string;
  completedAt: string | null;
  results?: CitationResult[];
}

interface CitationVerifierProps {
  matterId?: string;
}

export function CitationVerifier({ matterId }: CitationVerifierProps) {
  const [title, setTitle] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [streamingResults, setStreamingResults] = useState<CitationResult[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: verifications = [], isLoading } = useQuery<Verification[]>({
    queryKey: ["citation-verifications"],
    queryFn: async () => {
      const res = await fetch("/api/citation-verifications", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch verifications");
      return res.json();
    },
  });

  const filteredVerifications = matterId 
    ? verifications.filter(v => v.matterId === matterId)
    : verifications;

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/citation-verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          matterId,
          title: title || "Untitled Verification",
          sourceText,
          sourceType: "opposing_brief",
        }),
      });
      if (!res.ok) throw new Error("Failed to submit verification");
      return res.json();
    },
    onSuccess: (verification) => {
      setSelectedVerification(verification);
      setTitle("");
      setSourceText("");
      startStreaming(verification.id);
      queryClient.invalidateQueries({ queryKey: ["citation-verifications"] });
    },
    onError: () => {
      toast({ title: "Failed to submit verification", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/citation-verifications/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete verification");
    },
    onSuccess: () => {
      setSelectedVerification(null);
      queryClient.invalidateQueries({ queryKey: ["citation-verifications"] });
      toast({ title: "Verification deleted" });
    },
  });

  const startStreaming = async (verificationId: string) => {
    setIsStreaming(true);
    setStreamingResults([]);

    try {
      const eventSource = new EventSource(`/api/citation-verifications/${verificationId}/stream`);
      
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.done) {
          eventSource.close();
          setIsStreaming(false);
          queryClient.invalidateQueries({ queryKey: ["citation-verifications"] });
          loadVerificationDetails(verificationId);
          return;
        }
        
        if (data.results) {
          setStreamingResults(data.results);
        }
        
        setSelectedVerification(prev => prev ? {
          ...prev,
          status: data.status,
          totalCitations: data.totalCitations || prev.totalCitations,
          verifiedCount: data.verifiedCount || 0,
          issuesCount: data.issuesCount || 0,
        } : null);
      };

      eventSource.onerror = () => {
        eventSource.close();
        setIsStreaming(false);
      };
    } catch (error) {
      setIsStreaming(false);
      toast({ title: "Streaming failed", variant: "destructive" });
    }
  };

  const loadVerificationDetails = async (verificationId: string) => {
    try {
      const res = await fetch(`/api/citation-verifications/${verificationId}`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedVerification(data);
        setStreamingResults(data.results || []);
      }
    } catch (error) {
      console.error("Failed to load verification details:", error);
    }
  };

  const getStatusBadge = (status: CitationResult["status"]) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" /> Verified</Badge>;
      case "not_found":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><AlertTriangle className="w-3 h-3 mr-1" /> Not Found</Badge>;
      case "misquoted":
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30"><AlertCircle className="w-3 h-3 mr-1" /> Misquoted</Badge>;
      case "misleading":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" /> Misleading</Badge>;
      case "hallucinated":
        return <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30"><XCircle className="w-3 h-3 mr-1" /> Hallucinated</Badge>;
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  const handleExportReport = () => {
    if (!selectedVerification || streamingResults.length === 0) return;

    const report = `
CITATION VERIFICATION REPORT
============================
Title: ${selectedVerification.title}
Date: ${format(new Date(selectedVerification.createdAt), "MMMM d, yyyy 'at' h:mm a")}
Total Citations: ${selectedVerification.totalCitations}
Verified: ${selectedVerification.verifiedCount}
Issues Found: ${selectedVerification.issuesCount}

CITATION ANALYSIS
-----------------
${streamingResults.map((r, i) => `
${i + 1}. ${r.caseName || r.citationText}
   Citation: ${r.citationText}
   Status: ${r.status.toUpperCase()}
   Confidence: ${r.confidence}%
   ${r.courtListenerUrl ? `CourtListener: ${r.courtListenerUrl}` : ""}
   ${r.claimedProposition ? `Claimed: ${r.claimedProposition}` : ""}
   ${r.actualHolding ? `Actual: ${r.actualHolding}` : ""}
   ${r.issues && r.issues.length > 0 ? `Issues: ${r.issues.join("; ")}` : ""}
`).join("\n")}

---
Generated by CaseBrief AI Citation Verifier
This report should be reviewed by a licensed attorney before use.
    `.trim();

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citation-report-${selectedVerification.title.replace(/[^a-z0-9]/gi, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const displayResults = selectedVerification?.results || streamingResults;
  const progress = selectedVerification?.totalCitations 
    ? ((selectedVerification.verifiedCount + selectedVerification.issuesCount) / selectedVerification.totalCitations) * 100
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-100">
            <FileSearch className="w-5 h-5 text-primary" />
            Verify Citations
          </CardTitle>
          <CardDescription>
            Paste opposing counsel's brief or AI-generated content to verify all citations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title (optional)</Label>
            <Input
              id="title"
              placeholder="e.g., Defendant's Motion to Dismiss"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-slate-900/50 border-slate-600"
              data-testid="input-verification-title"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="source">Document Text</Label>
            <Textarea
              id="source"
              placeholder="Paste the legal document text containing citations to verify..."
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className="bg-slate-900/50 border-slate-600 min-h-[200px]"
              data-testid="textarea-source-text"
            />
          </div>

          <Button 
            onClick={() => submitMutation.mutate()} 
            disabled={!sourceText.trim() || submitMutation.isPending}
            className="w-full"
            data-testid="button-verify-citations"
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <FileSearch className="w-4 h-4 mr-2" />
                Verify Citations
              </>
            )}
          </Button>

          <div className="border-t border-slate-700 pt-4 mt-4">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Recent Verifications</h4>
            <ScrollArea className="h-[200px]">
              {isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                </div>
              ) : filteredVerifications.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No verifications yet</p>
              ) : (
                <div className="space-y-2">
                  {filteredVerifications.map((v) => (
                    <div
                      key={v.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedVerification?.id === v.id 
                          ? "bg-primary/20 border border-primary/30" 
                          : "bg-slate-900/50 border border-slate-700 hover:border-slate-600"
                      }`}
                      onClick={() => {
                        setSelectedVerification(v);
                        if (v.status === "completed" || v.status === "failed") {
                          loadVerificationDetails(v.id);
                        } else if (v.status === "processing") {
                          startStreaming(v.id);
                        }
                      }}
                      data-testid={`card-verification-${v.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-200 truncate">
                          {v.title}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {v.status === "processing" ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : v.status === "completed" ? (
                            <CheckCircle className="w-3 h-3 text-green-400" />
                          ) : v.status === "failed" ? (
                            <XCircle className="w-3 h-3 text-red-400" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {v.totalCitations} citations • {v.verifiedCount} verified • {v.issuesCount} issues
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 border-slate-700 bg-slate-800/50 flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-slate-100">
                {selectedVerification?.title || "Citation Results"}
              </CardTitle>
              {selectedVerification && (
                <CardDescription>
                  {selectedVerification.totalCitations} citations found • 
                  {selectedVerification.verifiedCount} verified • 
                  {selectedVerification.issuesCount} issues
                </CardDescription>
              )}
            </div>
            {selectedVerification && (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleExportReport}
                  disabled={displayResults.length === 0}
                  data-testid="button-export-report"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => deleteMutation.mutate(selectedVerification.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  data-testid="button-delete-verification"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
          {(isStreaming || selectedVerification?.status === "processing") && (
            <div className="mt-4">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-slate-500 mt-1">
                Verifying citations... {Math.round(progress)}%
              </p>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            {!selectedVerification ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <FileSearch className="w-12 h-12 mb-4 opacity-50" />
                <p>Paste a document and click "Verify Citations" to start</p>
              </div>
            ) : displayResults.length === 0 && !isStreaming ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p>Extracting citations...</p>
              </div>
            ) : (
              <div className="space-y-4 pr-4">
                {displayResults.map((result, index) => (
                  <div 
                    key={result.id || index}
                    className={`p-4 rounded-lg border ${
                      result.status === "verified" 
                        ? "bg-green-500/5 border-green-500/20" 
                        : result.status === "hallucinated"
                        ? "bg-purple-500/5 border-purple-500/20"
                        : result.status === "not_found"
                        ? "bg-yellow-500/5 border-yellow-500/20"
                        : result.status === "pending"
                        ? "bg-slate-900/50 border-slate-700"
                        : "bg-red-500/5 border-red-500/20"
                    }`}
                    data-testid={`citation-result-${result.id || index}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusBadge(result.status)}
                          {result.confidence && (
                            <span className="text-xs text-slate-500">
                              {result.confidence}% confidence
                            </span>
                          )}
                        </div>
                        
                        <h4 className="font-medium text-slate-200 mb-1">
                          {result.caseName || "Unknown Case"}
                        </h4>
                        
                        <p className="text-sm text-slate-400 font-mono">
                          {result.citationText}
                        </p>

                        {result.claimedProposition && (
                          <div className="mt-3">
                            <span className="text-xs font-medium text-slate-500">Claimed:</span>
                            <p className="text-sm text-slate-300 mt-1">
                              "{result.claimedProposition}"
                            </p>
                          </div>
                        )}

                        {result.actualHolding && (
                          <div className="mt-2">
                            <span className="text-xs font-medium text-slate-500">From Case:</span>
                            <p className="text-sm text-slate-400 mt-1 italic">
                              {result.actualHolding}
                            </p>
                          </div>
                        )}

                        {result.issues && result.issues.length > 0 && (
                          <div className="mt-3 p-2 bg-slate-900/50 rounded border border-slate-700">
                            <span className="text-xs font-medium text-amber-400">Issues:</span>
                            <ul className="mt-1 space-y-1">
                              {result.issues.map((issue, i) => (
                                <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                                  <AlertCircle className="w-3 h-3 mt-1 text-amber-400 flex-shrink-0" />
                                  {issue}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {result.courtListenerUrl && (
                        <a
                          href={result.courtListenerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 p-2 rounded hover:bg-slate-700 transition-colors"
                          title="View on CourtListener"
                        >
                          <ExternalLink className="w-4 h-4 text-primary" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
