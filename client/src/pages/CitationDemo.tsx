import { useState } from "react";
import { CitationViewer } from "@/components/citation/CitationViewer";
import { SourceIndex } from "@/components/citation/SourceIndex";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExportUtils } from "@/lib/export-utils";
import { Download, FileText } from "lucide-react";

const mockSummaryData = [
  {
    id: "summary-1",
    text: "Petitioner filed for divorce on March 15, 2024, citing irreconcilable differences and requesting sole custody of minor child.",
    citations: [
      {
        docName: "Petition for Dissolution",
        page: 1,
        excerpt: "Petitioner hereby requests that the Court grant a dissolution of marriage based on irreconcilable differences as defined in Family Code Section 2310.",
        confidence: "High" as const,
      },
      {
        docName: "Petition for Dissolution",
        page: 3,
        excerpt: "Petitioner requests sole legal and physical custody of the minor child, born May 2, 2018, currently age 5.",
        confidence: "High" as const,
      },
    ],
    verified: true,
    confidence: "High",
  },
  {
    id: "summary-2",
    text: "Respondent disclosed community assets totaling $1,245,000, including primary residence valued at $850,000 and investment accounts of $395,000.",
    citations: [
      {
        docName: "Preliminary Declaration of Disclosure",
        page: 4,
        excerpt: "Community property includes the marital residence located at 123 Oak Street, valued at $850,000 based on recent appraisal dated February 2024.",
        confidence: "High" as const,
      },
      {
        docName: "Preliminary Declaration of Disclosure",
        page: 7,
        excerpt: "Investment accounts held jointly total $395,000, consisting of Schwab account ($245,000) and Fidelity 401(k) ($150,000).",
        confidence: "High" as const,
      },
    ],
    verified: true,
    confidence: "High",
  },
  {
    id: "summary-3",
    text: "Minor child has special educational needs requiring continued enrollment at private school, with annual tuition of $24,000.",
    citations: [
      {
        docName: "School Records - Montessori Academy",
        page: 2,
        excerpt: "Child has been diagnosed with dyslexia and receives specialized reading instruction through our resource program. Continued enrollment is recommended.",
        confidence: "Medium" as const,
      },
      {
        docName: "Tuition Statement 2024-2025",
        page: 1,
        excerpt: "Annual tuition for the 2024-2025 academic year is $24,000, payable in ten monthly installments of $2,400.",
        confidence: "High" as const,
      },
    ],
    verified: false,
    confidence: "Medium",
  },
  {
    id: "summary-4",
    text: "Petitioner alleges domestic violence incident on December 10, 2023, resulting in temporary restraining order issued December 12, 2023.",
    citations: [
      {
        docName: "Police Report #2023-45678",
        page: 1,
        excerpt: "Officers responded to domestic disturbance call at 11:45 PM. Victim reported physical altercation. Visible injuries documented.",
        confidence: "High" as const,
      },
      {
        docName: "Temporary Restraining Order",
        page: 1,
        excerpt: "Court finds good cause to issue temporary restraining order effective December 12, 2023, prohibiting Respondent from contact with Petitioner.",
        confidence: "High" as const,
      },
    ],
    verified: true,
    confidence: "High",
  },
  {
    id: "summary-5",
    text: "Respondent operates successful dental practice generating average monthly income of $28,500 based on tax returns and profit/loss statements.",
    citations: [
      {
        docName: "2023 Tax Return",
        page: 12,
        excerpt: "Schedule C shows gross receipts from dental practice totaling $342,000 for tax year 2023.",
        confidence: "High" as const,
      },
      {
        docName: "Profit & Loss Statement Q1 2024",
        page: 1,
        excerpt: "Net income for January through March 2024: $86,400 ($28,800 average per month).",
        confidence: "High" as const,
      },
    ],
    verified: true,
    confidence: "High",
  },
];

export default function CitationDemo() {
  const [activeTab, setActiveTab] = useState("viewer");

  const handleExportHTML = () => {
    const html = ExportUtils.generateHTMLExport({
      matterTitle: "In re Marriage of Smith",
      client: "Jane Smith",
      opposingParty: "John Smith",
      practiceArea: "family_law",
      generatedDate: new Date(),
      summaryBullets: mockSummaryData,
    });
    
    ExportUtils.downloadHTML(html, "case-summary.html");
  };

  const handlePrintExport = () => {
    const html = ExportUtils.generateHTMLExport({
      matterTitle: "In re Marriage of Smith",
      client: "Jane Smith",
      opposingParty: "John Smith",
      practiceArea: "family_law",
      generatedDate: new Date(),
      summaryBullets: mockSummaryData,
    });
    
    ExportUtils.printDocument(html);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold">Citation Viewer Demo</h1>
            <p className="text-muted-foreground">
              Interactive citation experience for legal case summaries
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handlePrintExport}
              data-testid="button-print-export"
            >
              <FileText className="w-4 h-4 mr-2" />
              Print Export
            </Button>
            <Button
              onClick={handleExportHTML}
              data-testid="button-export-html"
            >
              <Download className="w-4 h-4 mr-2" />
              Export HTML
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="viewer" data-testid="tab-viewer">
              Citation Viewer
            </TabsTrigger>
            <TabsTrigger value="source-index" data-testid="tab-source-index">
              Source Index
            </TabsTrigger>
          </TabsList>

          <TabsContent value="viewer" className="mt-6">
            <CitationViewer summaryBullets={mockSummaryData} />
          </TabsContent>

          <TabsContent value="source-index" className="mt-6">
            <SourceIndex
              matterTitle="In re Marriage of Smith"
              client="Jane Smith"
              summaryBullets={mockSummaryData}
              generatedDate={new Date()}
            />
          </TabsContent>
        </Tabs>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
          <div className="p-4 border border-border rounded-lg bg-card">
            <h3 className="font-semibold mb-2">Side-by-Side Layout</h3>
            <p className="text-sm text-muted-foreground">
              Summary on the left, source excerpts on the right for easy verification
            </p>
          </div>
          <div className="p-4 border border-border rounded-lg bg-card">
            <h3 className="font-semibold mb-2">Interactive Citations</h3>
            <p className="text-sm text-muted-foreground">
              Click any citation number to scroll and highlight the source excerpt
            </p>
          </div>
          <div className="p-4 border border-border rounded-lg bg-card">
            <h3 className="font-semibold mb-2">Copy with Citation</h3>
            <p className="text-sm text-muted-foreground">
              One-click copy that includes formatted source references
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
