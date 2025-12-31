import { useParams } from "wouter";
import { matters, documents, timelineEvents, keyPeople, claims } from "@/lib/mockData";
import AppLayout from "@/components/layout/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Share2, Upload, Calendar, Users, AlertCircle, Search, Link as LinkIcon, ChevronRight } from "lucide-react";

export default function MatterDetail() {
  const { id } = useParams();
  const matter = matters.find(m => m.id === id) || matters[0]; // Fallback for demo

  return (
    <AppLayout>
      <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-serif text-3xl font-bold text-foreground">{matter.title}</h1>
              <Badge variant="outline" className="border-primary/50 text-primary">{matter.status}</Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              {matter.client} vs. {matter.opposingParty} • {matter.jurisdiction}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-border">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
            <Button variant="outline" className="border-border">
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
              <Upload className="w-4 h-4 mr-2" /> Upload Docs
            </Button>
          </div>
        </div>

        {/* Main Workspace */}
        <Tabs defaultValue="summary" className="flex-1 flex flex-col min-h-0">
          <div className="border-b border-border shrink-0">
            <TabsList className="h-12 bg-transparent p-0 gap-6">
              <TabsTrigger value="summary" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-2 font-medium">
                Executive Summary
              </TabsTrigger>
              <TabsTrigger value="timeline" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-2 font-medium">
                Timeline
              </TabsTrigger>
              <TabsTrigger value="claims" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-2 font-medium">
                Claims & Issues
              </TabsTrigger>
              <TabsTrigger value="people" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-2 font-medium">
                Key People
              </TabsTrigger>
              <TabsTrigger value="evidence" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-2 font-medium">
                Evidence Map
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 pt-6">
            <TabsContent value="summary" className="h-full m-0">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                {/* Main Summary */}
                <Card className="lg:col-span-2 border-border bg-card h-full flex flex-col shadow-sm">
                  <CardHeader>
                    <CardTitle className="font-serif">Case Overview</CardTitle>
                    <CardDescription>Generated from {documents.length} documents</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 min-h-0 p-0">
                    <ScrollArea className="h-full px-6 pb-6">
                      <div className="prose prose-invert prose-sm max-w-none text-muted-foreground">
                        <p className="lead text-foreground text-lg mb-4">
                          This case involves a dissolution of marriage between Sarah Smith (Petitioner) and John Smith (Respondent), filed in San Francisco Superior Court. Primary contested issues include child custody arrangements for two minor children and characterization of assets, specifically the family residence and a startup equity stake held by Respondent.
                        </p>
                        <h3 className="text-foreground font-serif text-lg mt-6 mb-2">Background</h3>
                        <p>
                          Parties were married for 14 years. Separation occurred physically in March 2020, though financial entanglement continued until late 2024. Petitioner alleges Respondent has concealed assets in offshore accounts <Citation id="1" doc="Financial Affidavit" page="4" />.
                        </p>
                        <h3 className="text-foreground font-serif text-lg mt-6 mb-2">Procedural Status</h3>
                        <p>
                          Discovery is ongoing. Respondent's deposition was conducted on Dec 15, 2024, where inconsistencies regarding income were noted <Citation id="2" doc="Deposition Transcript" page="12-15" />. A Case Management Conference is scheduled for Jan 15, 2025.
                        </p>
                        <h3 className="text-foreground font-serif text-lg mt-6 mb-2">Strategic Recommendations</h3>
                        <ul className="list-disc pl-4 space-y-2">
                          <li>File motion to compel production of startup financial records.</li>
                          <li>Retain forensic accountant to trace funds from joint accounts to Respondent's personal crypto wallets.</li>
                          <li>Prepare settlement offer regarding custody schedule (proposing 60/40 split).</li>
                        </ul>
                      </div>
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
                            <div key={doc.id} className="flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer group transition-colors border border-transparent hover:border-border">
                              <FileText className="w-4 h-4 text-primary shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{doc.name}</p>
                                <p className="text-xs text-muted-foreground">{doc.uploadDate}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-primary/20 bg-primary/5 shrink-0">
                    <CardContent className="p-4">
                      <h4 className="font-bold text-primary mb-2 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Missing Information
                      </h4>
                      <p className="text-xs text-muted-foreground mb-3">
                        Based on the analysis, the following documents appear to be missing from the file:
                      </p>
                      <ul className="text-xs space-y-1 list-disc pl-4 text-foreground/80">
                        <li>2023 Tax Returns for Respondent</li>
                        <li>Deed to Vacation Property</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="h-full m-0">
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

            <TabsContent value="people" className="h-full m-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {keyPeople.map((person, i) => (
                    <Card key={i} className="border-border bg-card/50 hover:bg-card hover:border-primary/30 transition-all">
                      <CardHeader className="flex flex-row items-center gap-4 pb-2">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-lg font-bold text-secondary-foreground">
                          {person.name.charAt(0)}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{person.name}</CardTitle>
                          <Badge variant="secondary" className="mt-1">{person.role}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                         <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                            <div>
                              <span className="text-muted-foreground text-xs uppercase tracking-wide">Relationship</span>
                              <p className="font-medium">{person.relationship}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs uppercase tracking-wide">Notes</span>
                              <p className="font-medium">{person.notes}</p>
                            </div>
                         </div>
                      </CardContent>
                    </Card>
                 ))}
              </div>
            </TabsContent>
            
             <TabsContent value="claims" className="h-full m-0">
              <Card className="h-full border-border bg-card flex flex-col">
                <CardHeader>
                  <CardTitle className="font-serif">Legal Claims & Issues</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 min-h-0">
                   <div className="space-y-4">
                      {claims.map((claim, i) => (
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
                      ))}
                   </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}

function Citation({ id, doc, page }: { id: string, doc: string, page: string }) {
  return (
    <span className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:bg-primary/20 transition-colors align-middle" title={`Source: ${doc}, p.${page}`}>
      <span className="w-3 h-3 rounded-full bg-primary flex items-center justify-center text-[8px] text-primary-foreground">{id}</span>
      {doc} p.{page}
    </span>
  );
}
