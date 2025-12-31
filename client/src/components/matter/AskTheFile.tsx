import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, MessageSquare, ArrowRight, FileText, Calendar } from "lucide-react";
import { useState } from "react";

export function AskTheFile() {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const mockResults = [
    { text: "Respondent admits to moving $50k to a separate account on Nov 1st.", source: "Deposition Transcript p.45", confidence: "High" },
    { text: "Bank statement shows withdrawal of $50k on Nov 2nd.", source: "Chase Statement #9921 p.4", confidence: "High" },
  ];

  const handleSearch = () => {
    if (!query) return;
    setHasSearched(true);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto gap-2 border-primary/50 text-primary hover:bg-primary/10">
          <Search className="w-4 h-4" />
          Ask the File
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[400px] sm:w-[540px] flex flex-col p-0">
        <SheetHeader className="p-6 border-b border-border">
          <SheetTitle className="font-serif text-2xl">Ask the File</SheetTitle>
          <div className="flex gap-2 mt-4">
            <Input 
              placeholder="E.g., 'Did he mention crypto?' or 'Show me financial discrepancies'" 
              className="flex-1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={!query} className="bg-primary text-primary-foreground">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
            <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
              <Filter className="w-3 h-3 mr-1" /> Document Type
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
              <Calendar className="w-3 h-3 mr-1" /> Date Range
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
              <MessageSquare className="w-3 h-3 mr-1" /> Person
            </Badge>
          </div>
        </SheetHeader>

        <div className="flex-1 bg-muted/10 p-6 overflow-hidden flex flex-col">
          {!hasSearched ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground opacity-50">
              <Search className="w-12 h-12 mb-4" />
              <p>Ask natural language questions across all documents in this matter.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                {["Show inconsistent statements", "List all assets mentioned", "Find dates of alleged abuse"].map(q => (
                    <Badge key={q} variant="secondary" className="cursor-pointer hover:bg-primary/20 hover:text-primary transition-colors" onClick={() => { setQuery(q); handleSearch(); }}>
                        {q}
                    </Badge>
                ))}
              </div>
            </div>
          ) : (
            <ScrollArea className="h-full pr-4">
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground mb-4">Found {mockResults.length} relevant excerpts based on your query.</p>
                    {mockResults.map((result, i) => (
                        <div key={i} className="p-4 rounded-lg bg-card border border-border hover:border-primary/30 transition-all cursor-pointer group">
                            <p className="text-sm font-medium mb-3 leading-relaxed">"{result.text}"</p>
                            <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2 text-primary group-hover:underline">
                                    <FileText className="w-3 h-3" />
                                    {result.source}
                                </div>
                                <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-transparent text-[10px]">
                                    {result.confidence} Confidence
                                </Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
