import { useState } from "react";
import { verifiedSummary, Citation } from "@/lib/verificationData";
import { CitationViewer } from "@/components/matter/CitationViewer";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, ShieldAlert, AlertTriangle, FileText, CheckCircle2, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function VerifiedSummary() {
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-primary/5 border border-primary/10 p-3 rounded-lg">
        <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm text-primary">Verification Mode Active</span>
        </div>
        <div className="text-xs text-muted-foreground">
            All statements cited • 92% Confidence Score
        </div>
      </div>

      <div className="space-y-4">
        {verifiedSummary.map((statement) => (
          <div 
            key={statement.id} 
            className={`group relative pl-4 border-l-2 transition-all duration-300 ${
                statement.flagged 
                ? "border-red-500 bg-red-500/5 p-3 rounded-r-lg" 
                : "border-border hover:border-primary/50"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
                <p className="text-sm leading-relaxed text-foreground">
                    {statement.text}
                    
                    {/* Inline Citations */}
                    {statement.citations.map((citation, idx) => (
                        <span 
                            key={idx}
                            onClick={() => setSelectedCitation(citation)}
                            className="inline-flex items-center justify-center w-4 h-4 ml-1 text-[10px] font-bold text-primary-foreground bg-primary rounded-full cursor-pointer hover:scale-110 hover:shadow-md transition-all align-top mt-0.5"
                            title={`Source: ${citation.docName}`}
                        >
                            {idx + 1}
                        </span>
                    ))}
                </p>

                {/* Confidence Indicator */}
                <div className="shrink-0 flex items-center gap-2">
                    {statement.flagged ? (
                         <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Badge variant="outline" className="border-red-500 text-red-500 bg-red-500/10 hover:bg-red-500/20 gap-1 cursor-help">
                                        <AlertTriangle className="w-3 h-3" /> Potential Hallucination
                                    </Badge>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs bg-destructive text-destructive-foreground border-destructive/20">
                                    <p>This claim lacks a direct citation match in the uploaded documents. Please verify manually.</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    ) : (
                        <div className={`flex gap-0.5 ${
                            statement.confidenceLevel === 'High' ? 'text-green-500' : 
                            statement.confidenceLevel === 'Medium' ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                             <div className="w-1.5 h-1.5 rounded-full bg-current" />
                             <div className={`w-1.5 h-1.5 rounded-full bg-current ${statement.confidenceLevel === 'Low' ? 'opacity-30' : ''}`} />
                             <div className={`w-1.5 h-1.5 rounded-full bg-current ${statement.confidenceLevel !== 'High' ? 'opacity-30' : ''}`} />
                        </div>
                    )}
                </div>
            </div>
          </div>
        ))}
      </div>

      <CitationViewer 
        isOpen={!!selectedCitation} 
        onClose={() => setSelectedCitation(null)} 
        citation={selectedCitation} 
      />
      
      <div className="mt-8 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center font-mono uppercase tracking-wider opacity-70">
            Disclaimer: Draft summary for attorney review only. Not legal advice. Verify all citations against original records.
          </p>
      </div>
    </div>
  );
}
