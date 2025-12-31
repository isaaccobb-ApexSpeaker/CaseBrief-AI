import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { FileText, Search, ExternalLink } from "lucide-react";
import { Citation } from "@/lib/verificationData";

interface CitationViewerProps {
  isOpen: boolean;
  onClose: () => void;
  citation: Citation | null;
}

export function CitationViewer({ isOpen, onClose, citation }: CitationViewerProps) {
  if (!citation) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 gap-0 overflow-hidden bg-background border-border shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
          <div>
             <h3 className="font-serif font-bold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                {citation.docName}
             </h3>
             <p className="text-sm text-muted-foreground">Page {citation.page} • Evidence Match {citation.confidence * 100}%</p>
          </div>
          <Badge variant="outline" className="border-primary/50 text-primary bg-primary/10">
             Verified Source
          </Badge>
        </div>

        <div className="flex-1 min-h-0 bg-muted/10 relative">
            {/* Mock Document Viewer Look */}
            <ScrollArea className="h-full p-8">
                <div className="max-w-2xl mx-auto bg-white text-black shadow-lg min-h-[1000px] p-12 font-serif text-sm leading-relaxed relative selection:bg-yellow-200 selection:text-black">
                    {/* Simulated Document Context */}
                    <div className="opacity-50 blur-[1px] mb-8 select-none">
                        SUPERIOR COURT OF CALIFORNIA<br/>
                        COUNTY OF SAN FRANCISCO<br/><br/>
                        In re Marriage of:<br/>
                        SARAH SMITH, Petitioner,<br/>
                        and<br/>
                        JOHN SMITH, Respondent.<br/>
                        Case No. FDI-24-789012<br/><br/>
                        DECLARATION OF DISCLOSURE
                    </div>

                    {/* The highlighted excerpt */}
                    <div className="relative z-10 my-4">
                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-yellow-400 rounded-full" />
                        <mark className="bg-yellow-200 text-black px-1 py-0.5 rounded shadow-sm">
                            {citation.snippet}
                        </mark>
                    </div>

                     <div className="opacity-50 blur-[1px] mt-8 select-none">
                        I declare under penalty of perjury under the laws of the State of California that the foregoing is true and correct.<br/><br/>
                        Date: December 1, 2024<br/>
                        /s/ John Smith
                    </div>
                </div>
            </ScrollArea>
        </div>

        <div className="p-4 border-t border-border bg-background text-xs text-muted-foreground flex justify-between items-center">
            <span>Hash: sha256:e3b0c44298fc1c149...</span>
            <div className="flex gap-2">
                <span className="flex items-center gap-1 hover:text-foreground cursor-pointer transition-colors"><Search className="w-3 h-3" /> Find in Doc</span>
                <span className="flex items-center gap-1 hover:text-foreground cursor-pointer transition-colors"><ExternalLink className="w-3 h-3" /> Open Original</span>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
