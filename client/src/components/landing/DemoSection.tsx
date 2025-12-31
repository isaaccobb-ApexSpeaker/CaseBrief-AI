import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight, Loader2, CheckCircle, Scale, Upload, BrainCircuit } from "lucide-react";

export function DemoSection() {
  const [demoState, setDemoState] = useState<"initial" | "processing" | "results">("initial");

  const runDemo = () => {
    setDemoState("processing");
    setTimeout(() => {
      setDemoState("results");
    }, 2500);
  };

  return (
    <section id="demo" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-secondary/10 -skew-y-3 transform origin-top-left scale-110 z-0" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10 tracking-wider">INTERACTIVE DEMO</Badge>
          <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">See the engine in action</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Experience how CaseBrief AI transforms raw documents into verified legal intelligence. No sign-up required.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="border border-primary/20 bg-background/50 backdrop-blur-xl shadow-2xl overflow-hidden relative">
            {/* Window Controls */}
            <div className="h-10 bg-background/80 border-b border-border flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
              <div className="w-3 h-3 rounded-full bg-green-500/20" />
              <div className="ml-4 text-xs text-muted-foreground font-mono bg-secondary/50 px-2 py-0.5 rounded">CaseBrief AI - Live Environment</div>
            </div>

            <CardContent className="p-0 min-h-[400px] flex flex-col">
              {demoState === "initial" && (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-primary/30">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Upload Sample Pleading</h3>
                  <p className="text-muted-foreground mb-8 max-w-sm">
                    Drag & drop a legal document here, or use our sample "Smith v. Smith" petition.
                  </p>
                  <Button size="lg" onClick={runDemo} className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                    Load Sample Document <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              )}

              {demoState === "processing" && (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <div className="relative mb-8">
                    <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                    <BrainCircuit className="w-16 h-16 text-primary relative z-10 animate-bounce" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">Analyzing Legal Context...</h3>
                  <div className="space-y-3 w-full max-w-xs text-left">
                    <ProcessingStep label="OCR Text Extraction" delay={0} />
                    <ProcessingStep label="Entity Resolution (Parties, Judges)" delay={500} />
                    <ProcessingStep label="Citation Verification" delay={1200} />
                    <ProcessingStep label="Generating Executive Summary" delay={1800} />
                  </div>
                </div>
              )}

              {demoState === "results" && (
                <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex-1 p-6 md:p-8 flex gap-6">
                    {/* Document View */}
                    <div className="w-1/3 border border-border bg-white text-black p-4 rounded-md shadow-inner opacity-80 hidden md:block overflow-hidden relative">
                      <div className="text-[10px] leading-relaxed font-serif opacity-50 select-none">
                        SUPERIOR COURT OF CALIFORNIA<br/>COUNTY OF SAN FRANCISCO<br/><br/>
                        SARAH SMITH, Petitioner,<br/>vs.<br/>JOHN SMITH, Respondent.<br/><br/>
                        <mark className="bg-yellow-200">The parties were married on June 15, 2010</mark>, and separated on March 1, 2020. 
                        There are two minor children...
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/10" />
                    </div>

                    {/* AI Summary View */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center justify-between">
                         <Badge variant="outline" className="border-green-500 text-green-500 bg-green-500/10 gap-1">
                            <CheckCircle className="w-3 h-3" /> Verified Accurate
                         </Badge>
                         <Button variant="ghost" size="sm" onClick={() => setDemoState("initial")} className="text-xs">Reset Demo</Button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="p-3 border-l-2 border-primary bg-primary/5 rounded-r-md">
                          <p className="text-sm font-medium leading-relaxed">
                            Parties were married on June 15, 2010 in San Francisco.
                            <span className="inline-flex items-center justify-center w-4 h-4 ml-1 text-[10px] font-bold text-primary-foreground bg-primary rounded-full cursor-help" title="Source: Petition p.1">1</span>
                          </p>
                        </div>
                        <div className="p-3 border-l-2 border-primary bg-primary/5 rounded-r-md">
                          <p className="text-sm font-medium leading-relaxed">
                            Petitioner requests sole legal custody of two minor children based on Respondent's travel schedule.
                            <span className="inline-flex items-center justify-center w-4 h-4 ml-1 text-[10px] font-bold text-primary-foreground bg-primary rounded-full cursor-help" title="Source: Declaration p.3">2</span>
                          </p>
                        </div>
                        <div className="p-3 border-l-2 border-primary bg-primary/5 rounded-r-md">
                          <p className="text-sm font-medium leading-relaxed">
                            Contested Assets: Family residence at 123 Pine St. and unvested RSUs from TechStart Inc.
                            <span className="inline-flex items-center justify-center w-4 h-4 ml-1 text-[10px] font-bold text-primary-foreground bg-primary rounded-full cursor-help" title="Source: Property Declaration p.2">3</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-primary/10 border-t border-primary/20 flex items-center justify-between">
                    <span className="text-sm font-medium text-primary">Ready to verify your own cases?</span>
                    <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">Start Free Trial</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function ProcessingStep({ label, delay }: { label: string; delay: number }) {
  const [active, setActive] = useState(false);
  
  setTimeout(() => setActive(true), delay);

  return (
    <div className={`flex items-center gap-2 text-sm transition-all duration-300 ${active ? 'opacity-100 translate-x-0' : 'opacity-20 -translate-x-2'}`}>
      <CheckCircle className={`w-4 h-4 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
      <span>{label}</span>
    </div>
  );
}
