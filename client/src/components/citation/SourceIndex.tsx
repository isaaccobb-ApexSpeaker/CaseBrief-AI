import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Download, Printer, FileText } from "lucide-react";
import { useRef } from "react";

interface Citation {
  docName: string;
  page: number;
  excerpt: string;
}

interface SummaryBullet {
  id: string;
  text: string;
  citations: Citation[];
  verified?: boolean;
}

interface SourceIndexProps {
  matterTitle: string;
  client: string;
  summaryBullets: SummaryBullet[];
  generatedDate?: Date;
}

interface SourceEntry {
  docName: string;
  pages: number[];
  excerptCount: number;
  firstExcerpt: string;
}

export function SourceIndex({ 
  matterTitle, 
  client, 
  summaryBullets,
  generatedDate = new Date()
}: SourceIndexProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const sourceMap = new Map<string, SourceEntry>();

  summaryBullets.forEach((bullet) => {
    bullet.citations.forEach((citation) => {
      const existing = sourceMap.get(citation.docName);
      if (existing) {
        if (!existing.pages.includes(citation.page)) {
          existing.pages.push(citation.page);
        }
        existing.excerptCount++;
      } else {
        sourceMap.set(citation.docName, {
          docName: citation.docName,
          pages: [citation.page],
          excerptCount: 1,
          firstExcerpt: citation.excerpt,
        });
      }
    });
  });

  const sources = Array.from(sourceMap.values()).sort((a, b) =>
    a.docName.localeCompare(b.docName)
  );

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    window.print();
  };

  const totalCitations = summaryBullets.reduce(
    (sum, bullet) => sum + bullet.citations.length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Action Bar - Hidden in print */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-2xl font-serif font-bold">Source Index</h2>
          <p className="text-sm text-muted-foreground">
            Court-ready citation reference for {matterTitle}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handlePrint}
            data-testid="button-print-source-index"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button
            onClick={handleExportPDF}
            data-testid="button-export-source-index"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Printable Content */}
      <div 
        ref={printRef}
        className="print:bg-white print:text-black bg-card rounded-lg border border-border"
      >
        {/* Cover Page */}
        <div className="p-12 space-y-8 print:page-break-after-always">
          <div className="text-center space-y-6">
            <div className="space-y-2">
              <FileText className="w-16 h-16 mx-auto text-primary print:text-black" />
              <h1 className="text-4xl font-serif font-bold print:text-black">
                SOURCE INDEX
              </h1>
            </div>

            <Separator className="max-w-md mx-auto" />

            <div className="space-y-1">
              <p className="text-xl font-serif font-medium print:text-black">
                {matterTitle}
              </p>
              <p className="text-muted-foreground print:text-gray-600">
                Client: {client}
              </p>
            </div>

            <div className="pt-8 space-y-1 text-sm text-muted-foreground print:text-gray-600">
              <p>Generated: {generatedDate.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric"
              })}</p>
              <p>{sources.length} Source Documents</p>
              <p>{totalCitations} Total Citations</p>
            </div>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="p-12 space-y-6 print:page-break-after-always">
          <h2 className="text-2xl font-serif font-bold print:text-black">
            Table of Contents
          </h2>
          <Separator />
          <div className="space-y-3">
            {sources.map((source, idx) => (
              <div
                key={source.docName}
                className="flex justify-between items-baseline border-b border-dashed border-border print:border-gray-300 pb-2"
              >
                <span className="text-sm print:text-black">
                  {idx + 1}. {source.docName}
                </span>
                <span className="text-sm text-muted-foreground print:text-gray-600">
                  {source.excerptCount} citation{source.excerptCount > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Source Entries */}
        {sources.map((source, idx) => (
          <div
            key={source.docName}
            className="p-12 space-y-6 print:page-break-before-always"
          >
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-lg font-serif font-bold text-muted-foreground print:text-gray-600">
                  [{idx + 1}]
                </span>
                <h3 className="text-xl font-serif font-bold print:text-black">
                  {source.docName}
                </h3>
              </div>
              <Separator />
            </div>

            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="font-medium text-muted-foreground print:text-gray-600 mb-1">
                  Pages Referenced:
                </p>
                <p className="print:text-black">
                  {source.pages.sort((a, b) => a - b).join(", ")}
                </p>
              </div>
              <div>
                <p className="font-medium text-muted-foreground print:text-gray-600 mb-1">
                  Total Citations:
                </p>
                <p className="print:text-black">{source.excerptCount}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-medium text-muted-foreground print:text-gray-600">
                Sample Excerpt:
              </p>
              <blockquote className="border-l-4 border-primary print:border-black pl-4 italic text-sm text-muted-foreground print:text-gray-700">
                "{source.firstExcerpt.substring(0, 200)}
                {source.firstExcerpt.length > 200 ? "..." : ""}"
              </blockquote>
            </div>

            <div className="pt-4 space-y-2">
              <p className="font-medium text-muted-foreground print:text-gray-600">
                Citation Format:
              </p>
              <p className="font-mono text-xs bg-muted print:bg-gray-100 p-3 rounded print:text-black">
                {source.docName}, p. {source.pages[0]}, attached as Exhibit {idx + 1}
              </p>
            </div>
          </div>
        ))}

        {/* Certification Page */}
        <div className="p-12 space-y-8 print:page-break-before-always">
          <h2 className="text-2xl font-serif font-bold print:text-black">
            Certification
          </h2>
          <Separator />
          
          <div className="space-y-6 text-sm print:text-black">
            <p>
              I hereby certify that the sources listed in this index accurately reflect
              the documents referenced in the executive summary for the matter of{" "}
              <span className="font-medium">{matterTitle}</span>.
            </p>

            <p>
              All page references have been verified against the original source documents.
              All excerpts are quoted verbatim from the indicated pages.
            </p>

            <div className="pt-12 grid grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="border-b border-foreground print:border-black h-8" />
                  <p className="text-xs text-muted-foreground print:text-gray-600">
                    Attorney Signature
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="border-b border-foreground print:border-black h-8" />
                  <p className="text-xs text-muted-foreground print:text-gray-600">
                    Date
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium print:text-black">Generated by:</p>
                <p className="text-xs text-muted-foreground print:text-gray-600">
                  CaseBrief AI
                </p>
                <p className="text-xs text-muted-foreground print:text-gray-600">
                  Document Processing System
                </p>
                <p className="text-xs text-muted-foreground print:text-gray-600">
                  {new Date().toISOString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          @page {
            size: letter;
            margin: 1in;
          }
          
          body {
            background: white !important;
            color: black !important;
          }
          
          .print\\:hidden {
            display: none !important;
          }
          
          .print\\:page-break-before-always {
            page-break-before: always;
          }
          
          .print\\:page-break-after-always {
            page-break-after: always;
          }
          
          .print\\:bg-white {
            background: white !important;
          }
          
          .print\\:text-black {
            color: black !important;
          }
          
          .print\\:text-gray-600 {
            color: #4b5563 !important;
          }
          
          .print\\:text-gray-700 {
            color: #374151 !important;
          }
          
          .print\\:border-gray-300 {
            border-color: #d1d5db !important;
          }
          
          .print\\:bg-gray-100 {
            background: #f3f4f6 !important;
          }
          
          .print\\:border-black {
            border-color: black !important;
          }
        }
      `}</style>
    </div>
  );
}
