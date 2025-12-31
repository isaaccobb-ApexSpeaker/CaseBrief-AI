import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { transcriptData } from "@/lib/enhancedMockData";
import { AlertTriangle, Quote, List, User, Gavel, Scale, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TranscriptAnalysisProps {
  docId: string;
}

export function TranscriptAnalysisView({ docId }: TranscriptAnalysisProps) {
  const analysis = transcriptData[docId];

  if (!analysis) return <div className="p-4 text-muted-foreground">No advanced analysis available for this document.</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Witness Profile */}
      <Card className="lg:col-span-1 border-border bg-card">
        <CardHeader>
          <CardTitle className="font-serif flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Witness Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-secondary/30">
            <h4 className="font-bold text-lg mb-1">{analysis.witness.name}</h4>
            <Badge variant="outline" className="mb-3">{analysis.witness.role}</Badge>
            
            <div className="space-y-3 text-sm">
                <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider">Credibility Score</span>
                    <div className="flex items-center gap-2 mt-1">
                        <div className={`h-2 w-full rounded-full ${
                            analysis.witness.credibility === 'High' ? 'bg-green-500' :
                            analysis.witness.credibility === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <span className="font-medium">{analysis.witness.credibility}</span>
                    </div>
                </div>
                <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider">AI Assessment</span>
                    <p className="mt-1">{analysis.witness.notes}</p>
                </div>
            </div>
          </div>
          
           <div>
            <h5 className="font-medium text-sm mb-2 flex items-center gap-2"><List className="w-4 h-4" /> Topic Clusters</h5>
            <div className="flex flex-wrap gap-2">
                {analysis.topicClusters.map((topic, i) => (
                    <Badge key={i} variant="secondary" className="cursor-pointer hover:bg-primary/20 hover:text-primary">
                        {topic.topic} <span className="ml-1 opacity-50 text-[10px]">({topic.citations.length})</span>
                    </Badge>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Impeachment Points */}
        <Card className="border-red-500/20 bg-red-500/5">
            <CardHeader className="pb-3">
                <CardTitle className="font-serif text-red-400 flex items-center gap-2">
                    <Gavel className="w-5 h-5" /> Impeachment Risks
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {analysis.impeachmentPoints.map((point, i) => (
                    <div key={i} className="p-3 rounded-md bg-background/50 border border-red-500/10">
                        <div className="flex gap-3 mb-2">
                            <Badge variant="outline" className="h-5 text-[10px] border-red-500/30 text-red-500">Inconsistency</Badge>
                            <span className="text-xs font-mono text-muted-foreground">{point.citation}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-xs text-muted-foreground uppercase">Claim</span>
                                <p className="font-medium">{point.claim}</p>
                            </div>
                            <div className="border-l border-red-500/20 pl-4">
                                <span className="text-xs text-muted-foreground uppercase">Contradiction</span>
                                <p className="font-medium text-red-400">{point.contradiction}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>

        {/* Admissions */}
        <Card className="border-border bg-card">
            <CardHeader className="pb-3">
                <CardTitle className="font-serif flex items-center gap-2">
                    <Quote className="w-5 h-5 text-primary" /> Key Admissions
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                 {analysis.admissions.map((admission, i) => (
                    <div key={i} className="p-3 rounded-md bg-secondary/20 hover:bg-secondary/30 transition-colors border border-transparent hover:border-primary/20">
                        <div className="flex justify-between items-start mb-1">
                             <p className="text-sm font-medium italic">"{admission.text}"</p>
                             <Badge className={`${
                                 admission.impact === 'High' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                             } text-[10px]`}>{admission.impact} Impact</Badge>
                        </div>
                        <div className="text-xs text-primary mt-2 font-mono">{admission.citation}</div>
                    </div>
                ))}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
