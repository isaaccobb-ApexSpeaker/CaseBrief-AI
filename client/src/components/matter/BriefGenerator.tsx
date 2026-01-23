import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, FileText, Loader2, Download, Trash2, Clock, Sparkles } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface Brief {
  id: string;
  matterId: string;
  briefType: string;
  title: string;
  content: string;
  createdAt: string;
}

const briefTypes = [
  { value: "motion_to_compel", label: "Motion to Compel" },
  { value: "motion_for_summary_judgment", label: "Motion for Summary Judgment" },
  { value: "legal_memorandum", label: "Legal Memorandum" },
  { value: "discovery_response", label: "Discovery Response" },
  { value: "trial_brief", label: "Trial Brief" },
  { value: "demand_letter", label: "Demand Letter" },
  { value: "settlement_brief", label: "Settlement Brief" },
];

export function BriefGenerator({ matterId }: { matterId: string }) {
  const [selectedType, setSelectedType] = useState<string>("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [selectedBrief, setSelectedBrief] = useState<Brief | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: briefs = [], isLoading } = useQuery<Brief[]>({
    queryKey: ["/api/matters", matterId, "briefs"],
    queryFn: async () => {
      const res = await fetch(`/api/matters/${matterId}/briefs`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch briefs");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (briefId: string) => {
      const res = await fetch(`/api/briefs/${briefId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete brief");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matters", matterId, "briefs"] });
      setSelectedBrief(null);
      toast({ title: "Brief deleted" });
    },
  });

  useEffect(() => {
    if (scrollRef.current && streamingContent) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [streamingContent]);

  const handleGenerate = async () => {
    if (!selectedType) {
      toast({ title: "Please select a brief type", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setStreamingContent("");
    setSelectedBrief(null);

    try {
      const response = await fetch(`/api/matters/${matterId}/briefs/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          briefType: selectedType,
          customInstructions: customInstructions || undefined,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate brief");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response body");

      let fullContent = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullContent += data.content;
                setStreamingContent(fullContent);
              }
              if (data.done) {
                queryClient.invalidateQueries({ queryKey: ["/api/matters", matterId, "briefs"] });
                toast({ title: "Brief generated successfully!" });
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (e) {
              if (line.slice(6).trim()) {
                console.error("Failed to parse SSE data:", line);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast({ title: "Failed to generate brief", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const escapeHtml = (text: string): string => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const handleExportWord = (brief: Brief) => {
    const safeTitle = escapeHtml(brief.title);
    const safeContent = escapeHtml(brief.content).replace(/\n/g, '<br>');
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${safeTitle}</title>
  <style>
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 2; margin: 1in; }
    h1, h2, h3 { font-family: 'Times New Roman', serif; }
    h1 { font-size: 14pt; text-align: center; }
    h2 { font-size: 12pt; }
    p { text-indent: 0.5in; margin-bottom: 12pt; }
    .disclaimer { background: #fff3cd; padding: 10px; border: 1px solid #ffc107; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="disclaimer">
    <strong>AI-GENERATED DRAFT - ATTORNEY REVIEW REQUIRED</strong><br>
    This document was generated by AI and must be reviewed and verified by a licensed attorney before use.
  </div>
  ${safeContent}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brief.title.replace(/[^a-z0-9]/gi, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const displayContent = selectedBrief?.content || streamingContent;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <div className="lg:col-span-1 space-y-4">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Generate Brief
            </CardTitle>
            <CardDescription>AI-powered legal document drafting</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Brief Type</label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger data-testid="select-brief-type">
                  <SelectValue placeholder="Select brief type..." />
                </SelectTrigger>
                <SelectContent>
                  {briefTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Custom Instructions (Optional)</label>
              <Textarea
                placeholder="E.g., Focus on the custody agreement violations, emphasize the timeline of events..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                rows={4}
                data-testid="input-custom-instructions"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedType}
              className="w-full"
              data-testid="button-generate-brief"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Brief
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              Previous Briefs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : briefs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No briefs generated yet
              </p>
            ) : (
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {briefs.map((brief) => (
                    <div
                      key={brief.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedBrief?.id === brief.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => {
                        setSelectedBrief(brief);
                        setStreamingContent("");
                      }}
                      data-testid={`brief-item-${brief.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{brief.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(brief.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMutation.mutate(brief.id);
                          }}
                          data-testid={`button-delete-brief-${brief.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="lg:col-span-2 border-border bg-card flex flex-col h-[600px]">
        <CardHeader className="border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-serif">
                {selectedBrief?.title || (isGenerating ? "Generating Brief..." : "Brief Preview")}
              </CardTitle>
              <CardDescription>
                {displayContent ? "Review and export when ready" : "Select a brief type and generate"}
              </CardDescription>
            </div>
            {(selectedBrief || streamingContent) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedBrief && handleExportWord(selectedBrief)}
                disabled={isGenerating || !selectedBrief}
                data-testid="button-export-word"
              >
                <Download className="w-4 h-4 mr-2" />
                Export to Word
              </Button>
            )}
          </div>
        </CardHeader>

        <div className="flex-1 min-h-0 overflow-hidden">
          {displayContent ? (
            <>
              <div className="bg-yellow-500/10 border-b border-yellow-500/20 p-3 flex items-center gap-2 shrink-0">
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-yellow-500 font-medium">
                  AI-GENERATED DRAFT - Must be reviewed by a licensed attorney before use
                </span>
              </div>
              <ScrollArea className="h-full" ref={scrollRef}>
                <div className="p-6 prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{displayContent}</ReactMarkdown>
                  {isGenerating && (
                    <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
                  )}
                </div>
              </ScrollArea>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No Brief Selected</p>
                <p className="text-sm mt-1">Generate a new brief or select from previous briefs</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
