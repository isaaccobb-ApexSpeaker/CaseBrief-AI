import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Copy, Check, FileText, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Citation {
  docName: string;
  page: number;
  excerpt: string;
  confidence?: "High" | "Medium" | "Low";
}

interface SummaryBullet {
  id: string;
  text: string;
  citations: Citation[];
  verified?: boolean;
  confidence?: string;
}

interface CitationViewerProps {
  summaryBullets: SummaryBullet[];
  className?: string;
}

export function CitationViewer({ summaryBullets, className }: CitationViewerProps) {
  const [selectedCitation, setSelectedCitation] = useState<{
    bulletId: string;
    citationIndex: number;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const excerptRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const { toast } = useToast();

  const handleCitationClick = (bulletId: string, citationIndex: number) => {
    setSelectedCitation({ bulletId, citationIndex });
    
    const key = `${bulletId}-${citationIndex}`;
    const element = excerptRefs.current.get(key);
    
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("animate-pulse-highlight");
      setTimeout(() => {
        element.classList.remove("animate-pulse-highlight");
      }, 2000);
    }
  };

  const handleCopyWithCitation = async (bullet: SummaryBullet) => {
    const citationText = bullet.citations
      .map((citation, idx) => 
        `[${idx + 1}] ${citation.docName}, p. ${citation.page}`
      )
      .join("; ");

    const textWithCitation = `${bullet.text}\n\nSources: ${citationText}`;

    try {
      await navigator.clipboard.writeText(textWithCitation);
      setCopiedId(bullet.id);
      toast({
        title: "Copied with citation",
        description: "Text and source reference copied to clipboard",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive" as const,
      });
    }
  };

  if (summaryBullets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <p>No summary available yet</p>
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-1 lg:grid-cols-2 gap-6", className)}>
      {/* Left Panel: Summary */}
      <div className="space-y-4">
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 pb-4">
          <h2 className="text-xl font-serif font-bold">Executive Summary</h2>
          <p className="text-sm text-muted-foreground">
            Click any citation number to view the source excerpt
          </p>
        </div>

        <ScrollArea className="h-[calc(100vh-16rem)]">
          <div className="space-y-6 pr-4">
            {summaryBullets.map((bullet) => (
              <Card 
                key={bullet.id}
                className={cn(
                  "border-l-4 transition-colors",
                  bullet.verified 
                    ? "border-l-green-500" 
                    : bullet.confidence === "Low" 
                    ? "border-l-amber-500"
                    : "border-l-primary"
                )}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{bullet.text}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0"
                      onClick={() => handleCopyWithCitation(bullet)}
                      data-testid={`button-copy-citation-${bullet.id}`}
                    >
                      {copiedId === bullet.id ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Sources:</span>
                    {bullet.citations.map((citation, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleCitationClick(bullet.id, idx)}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all",
                          "hover:bg-primary/10 hover:text-primary",
                          selectedCitation?.bulletId === bullet.id &&
                            selectedCitation?.citationIndex === idx
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                        data-testid={`button-citation-${bullet.id}-${idx}`}
                      >
                        <span className="font-mono">[{idx + 1}]</span>
                        <span>p. {citation.page}</span>
                      </button>
                    ))}
                    {bullet.verified && (
                      <Badge variant="outline" className="border-green-500 text-green-500">
                        Verified
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Right Panel: Source Excerpts */}
      <div className="space-y-4">
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 pb-4">
          <h2 className="text-xl font-serif font-bold">Source Documents</h2>
          <p className="text-sm text-muted-foreground">
            Original text excerpts with page references
          </p>
        </div>

        <ScrollArea className="h-[calc(100vh-16rem)]">
          <div className="space-y-6 pr-4">
            {summaryBullets.map((bullet) => (
              <div key={bullet.id} className="space-y-3">
                {bullet.citations.map((citation, idx) => {
                  const key = `${bullet.id}-${idx}`;
                  const isSelected = 
                    selectedCitation?.bulletId === bullet.id &&
                    selectedCitation?.citationIndex === idx;

                  return (
                    <Card
                      key={key}
                      ref={(el) => {
                        if (el) excerptRefs.current.set(key, el);
                      }}
                      className={cn(
                        "transition-all duration-300",
                        isSelected
                          ? "ring-2 ring-primary shadow-lg"
                          : "hover:shadow-md"
                      )}
                      data-testid={`card-excerpt-${key}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="font-mono">
                              [{idx + 1}]
                            </Badge>
                            <CardTitle className="text-sm font-medium">
                              {citation.docName}
                            </CardTitle>
                          </div>
                          <Badge variant="outline">
                            Page {citation.page}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="relative">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
                          <blockquote className="pl-4 text-sm text-muted-foreground italic leading-relaxed">
                            "{citation.excerpt}"
                          </blockquote>
                        </div>
                        {citation.confidence && (
                          <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              Confidence:
                            </span>
                            <Badge
                              variant={
                                citation.confidence === "High"
                                  ? "default"
                                  : citation.confidence === "Medium"
                                  ? "secondary"
                                  : "outline"
                              }
                              className={cn(
                                citation.confidence === "High" && "bg-green-500",
                                citation.confidence === "Low" && "text-amber-600"
                              )}
                            >
                              {citation.confidence}
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
