import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Scale,
  ArrowLeft,
  FileText,
  CheckCircle,
  MousePointer,
  Eye,
  Quote,
  AlertTriangle,
} from "lucide-react";

const FICTIONAL_SUMMARY = [
  {
    id: "1",
    text: "Petitioner filed for divorce on March 15, 2024, citing irreconcilable differences and requesting sole custody of minor child.",
    citations: [
      { docName: "Petition for Dissolution", page: 1 },
      { docName: "Petition for Dissolution", page: 3 },
    ],
    verified: true,
  },
  {
    id: "2",
    text: "Respondent disclosed community assets totaling $1,245,000, including primary residence valued at $850,000.",
    citations: [
      { docName: "Preliminary Declaration of Disclosure", page: 4 },
      { docName: "Preliminary Declaration of Disclosure", page: 7 },
    ],
    verified: true,
  },
  {
    id: "3",
    text: "Minor child has special educational needs requiring continued enrollment at private school, with annual tuition of $24,000.",
    citations: [
      { docName: "School Records", page: 2 },
      { docName: "Tuition Statement", page: 1 },
    ],
    verified: false,
  },
];

const FICTIONAL_SOURCE_EXCERPTS = [
  {
    docName: "Petition for Dissolution",
    page: 1,
    excerpt: "Petitioner hereby requests that the Court grant a dissolution of marriage based on irreconcilable differences...",
  },
  {
    docName: "Petition for Dissolution",
    page: 3,
    excerpt: "Petitioner requests sole legal and physical custody of the minor child, born May 2, 2018...",
  },
  {
    docName: "Preliminary Declaration of Disclosure",
    page: 4,
    excerpt: "Community property includes the marital residence located at 123 Oak Street, valued at $850,000...",
  },
];

export default function CitationDemo() {
  const [highlightedCitation, setHighlightedCitation] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <a className="flex items-center gap-2 font-serif text-xl font-bold text-primary hover:opacity-80 transition-opacity">
              <Scale className="w-6 h-6" />
              CaseBrief AI
            </a>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/">
              <a className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </a>
            </Link>
            <Button asChild>
              <Link href="/dashboard">Start Free Trial</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        <section className="text-center space-y-4">
          <Badge variant="outline" className="gap-2 px-4 py-1 bg-amber-500/10 border-amber-500/30 text-amber-700">
            <Eye className="w-4 h-4" /> Read-Only Preview
          </Badge>
          <h1 className="font-serif text-4xl font-bold text-foreground">
            Citation Traceability Demo
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See how every AI-generated statement links back to its source document.
            This is a fictional example for demonstration purposes only.
          </p>
        </section>

        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-700 dark:text-amber-400">
              <strong>Fictional Example:</strong> This demonstration uses entirely fictional case data. 
              No real documents, parties, or legal matters are represented. This preview is for 
              marketing purposes only and does not represent actual system processing.
            </p>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Case Summary</h2>
              <Badge variant="secondary" className="ml-auto">Fictional Data</Badge>
            </div>
            
            <div className="space-y-4">
              {FICTIONAL_SUMMARY.map((item, idx) => (
                <Card 
                  key={item.id} 
                  className="p-4 hover:border-primary/30 transition-colors cursor-default"
                  data-testid={`summary-item-${item.id}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 space-y-2">
                      <p className="text-foreground leading-relaxed">{item.text}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.citations.map((cite, cIdx) => (
                          <button
                            key={cIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded hover:bg-primary/20 transition-colors"
                            onMouseEnter={() => setHighlightedCitation(`${cite.docName}-${cite.page}`)}
                            onMouseLeave={() => setHighlightedCitation(null)}
                            data-testid={`citation-link-${item.id}-${cIdx}`}
                          >
                            <Quote className="w-3 h-3" />
                            {cite.docName}, p.{cite.page}
                          </button>
                        ))}
                        {item.verified && (
                          <Badge variant="outline" className="gap-1 bg-green-500/10 text-green-700 border-green-500/30">
                            <CheckCircle className="w-3 h-3" /> Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Source Excerpts</h2>
              <Badge variant="secondary" className="ml-auto">Fictional Data</Badge>
            </div>

            <div className="space-y-3">
              {FICTIONAL_SOURCE_EXCERPTS.map((excerpt, idx) => (
                <Card 
                  key={idx}
                  className={`p-4 transition-all duration-200 ${
                    highlightedCitation === `${excerpt.docName}-${excerpt.page}`
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : ""
                  }`}
                  data-testid={`source-excerpt-${idx}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded bg-muted flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{excerpt.docName}</span>
                        <Badge variant="outline" className="text-xs">Page {excerpt.page}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground italic">
                        "{excerpt.excerpt}"
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-4 bg-muted/30 border-dashed">
              <div className="flex items-center gap-3 text-muted-foreground">
                <MousePointer className="w-5 h-5" />
                <p className="text-sm">
                  <strong>Try it:</strong> Hover over any citation link on the left to see 
                  the corresponding source highlight on the right.
                </p>
              </div>
            </Card>
          </div>
        </div>

        <Separator />

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-center">How Citation Traceability Works</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">1. Upload Documents</h3>
              <p className="text-sm text-muted-foreground">
                Upload case files including depositions, pleadings, financial records, and exhibits.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Scale className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">2. AI Analysis</h3>
              <p className="text-sm text-muted-foreground">
                CaseBrief extracts key facts and generates summaries, linking each statement to source pages.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">3. Verify & Export</h3>
              <p className="text-sm text-muted-foreground">
                Review citations, verify accuracy, and export court-ready summaries with full source index.
              </p>
            </Card>
          </div>
        </section>

        <section className="text-center space-y-6 py-8">
          <h2 className="text-2xl font-serif font-bold">Ready to See It with Your Cases?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Start your 14-day free trial and experience citation-backed case summaries 
            with your own documents.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/dashboard">Start Free Trial</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/security">View Security Policy</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-serif text-lg">
            <Scale className="w-5 h-5 text-primary" />
            CaseBrief AI
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} CaseBrief AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
