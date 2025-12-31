# Citation System Documentation

## Overview

The CaseBrief AI citation system provides attorneys with an interactive, verifiable way to review AI-generated case summaries with full source transparency. Every statement includes clickable citations that link to source documents with page references and excerpt highlights.

## Key Features

### 1. Interactive Citation Viewer
**File**: `client/src/components/citation/CitationViewer.tsx`

Side-by-side layout with:
- **Left Panel**: Executive summary bullets with inline citation links
- **Right Panel**: Source document excerpts with metadata
- **Interactive Behavior**: Click any citation number to scroll and highlight the source excerpt
- **Visual Feedback**: 2-second pulse animation on highlighted excerpts
- **Copy Feature**: One-click copy that includes formatted footnotes

**Usage Example**:
```tsx
import { CitationViewer } from "@/components/citation/CitationViewer";

const summaryBullets = [
  {
    id: "summary-1",
    text: "Petitioner filed for divorce on March 15, 2024.",
    citations: [
      {
        docName: "Petition for Dissolution",
        page: 1,
        excerpt: "Petitioner hereby requests dissolution of marriage...",
        confidence: "High",
      },
    ],
    verified: true,
    confidence: "High",
  },
];

<CitationViewer summaryBullets={summaryBullets} />
```

### 2. Court-Ready Source Index
**File**: `client/src/components/citation/SourceIndex.tsx`

Professional document export with:
- **Cover Page**: Case title, client info, generation date, statistics
- **Table of Contents**: All source documents with citation counts
- **Source Entries**: Detailed pages for each document with excerpts
- **Certification Page**: Attorney signature block with timestamp
- **Print Optimization**: Letter-size formatting, page breaks, professional styling

**Usage Example**:
```tsx
import { SourceIndex } from "@/components/citation/SourceIndex";

<SourceIndex
  matterTitle="In re Marriage of Smith"
  client="Jane Smith"
  summaryBullets={summaryBullets}
  generatedDate={new Date()}
/>
```

**Export Options**:
- **Print**: Window.print() for PDF generation via browser
- **HTML Export**: Downloadable HTML file with embedded styles

### 3. Export Utilities
**File**: `client/src/lib/export-utils.ts`

Utility class for generating court-ready exports:

```typescript
import { ExportUtils } from "@/lib/export-utils";

// Generate HTML export
const html = ExportUtils.generateHTMLExport({
  matterTitle: "In re Marriage of Smith",
  client: "Jane Smith",
  practiceArea: "family_law",
  generatedDate: new Date(),
  summaryBullets: summaryData,
});

// Download as HTML file
ExportUtils.downloadHTML(html, "case-summary.html");

// Print directly
ExportUtils.printDocument(html);

// Generate Bluebook citation
const citation = ExportUtils.generateBluebookCitation(
  { docName: "Deposition Transcript", page: 45, excerpt: "..." },
  1 // Exhibit number
);
// Output: "Deposition Transcript, at 45, Ex. 1."
```

### 4. Interactive Demo
**Route**: `/citation-demo`  
**File**: `client/src/pages/CitationDemo.tsx`

Interactive demonstration with:
- **Sample Data**: Mock family law case with 5 summary bullets
- **Tabbed Interface**: Switch between Citation Viewer and Source Index
- **Export Actions**: Test HTML export and print functionality
- **Feature Highlights**: Overview of key capabilities

**Access**: Navigate to `http://localhost:5000/citation-demo`

## Data Structures

### Citation Interface
```typescript
interface Citation {
  docName: string;        // Source document name
  page: number;           // Page number in source
  excerpt: string;        // Quoted text from source
  confidence?: "High" | "Medium" | "Low";
}
```

### Summary Bullet Interface
```typescript
interface SummaryBullet {
  id: string;             // Unique identifier
  text: string;           // Summary statement
  citations: Citation[];  // Array of supporting sources
  verified?: boolean;     // Manual verification status
  confidence?: string;    // Overall confidence level
}
```

## Design System

### Colors
- **Primary**: Gold (`hsl(43 96% 58%)`) - Citation links, accents
- **Background**: Dark Navy (`hsl(224 35% 8%)`) - Main background
- **Card**: Slightly lighter navy (`hsl(224 35% 10%)`) - Content panels
- **Border**: Subtle navy (`hsl(224 25% 20%)`) - Dividers

### Typography
- **Headings**: Libre Baskerville (serif) for premium legal aesthetic
- **Body**: Inter (sans-serif) for readability
- **Print**: Times New Roman for formal court documents

### Animations
```css
@keyframes pulse-highlight {
  0%, 100% { background-color: transparent; }
  50% { background-color: hsl(var(--primary) / 0.1); }
}

.animate-pulse-highlight {
  animation: pulse-highlight 2s ease-in-out;
}
```

## User Experience Flow

### Reviewing Summary with Citations

1. **Reading Mode**: Attorney reviews summary bullets in left panel
2. **Citation Click**: Clicks `[1]` citation number in summary text
3. **Auto-Scroll**: Right panel scrolls to corresponding excerpt
4. **Highlight**: Excerpt card pulses with gold background for 2 seconds
5. **Verification**: Attorney reads source excerpt to verify accuracy
6. **Copy**: Clicks "Copy" button to include statement + citations

### Generating Court Export

1. **Review**: Attorney reviews Citation Viewer in application
2. **Export**: Switches to "Source Index" tab
3. **Preview**: Reviews printable layout with cover page, TOC, sources
4. **Print/Download**: Clicks "Print" or "Export PDF" button
5. **File**: Saves as PDF via browser print dialog
6. **Submit**: Attaches to court filing or client communication

## Technical Details

### Citation Linking Logic
```typescript
const handleCitationClick = (citationId: string) => {
  const element = document.getElementById(citationId);
  if (element) {
    // Smooth scroll to citation
    element.scrollIntoView({ 
      behavior: "smooth", 
      block: "center" 
    });
    
    // Add highlight animation
    setHighlightedCitation(citationId);
    
    // Remove highlight after 2 seconds
    setTimeout(() => {
      setHighlightedCitation(null);
    }, 2000);
  }
};
```

### Copy with Citation Logic
```typescript
const handleCopy = (bullet: SummaryBullet) => {
  const footnotes = bullet.citations
    .map((c, i) => `[${i + 1}] ${c.docName}, p. ${c.page}`)
    .join("\n");
  
  const textWithCitations = `${bullet.text}\n\nSources:\n${footnotes}`;
  
  navigator.clipboard.writeText(textWithCitations);
};
```

### Print Optimization
- **Page Breaks**: Each source gets its own page
- **Print-Only Styles**: Black/white conversion for professional appearance
- **Page Size**: Letter format (8.5" x 11") with 1" margins
- **Font Sizing**: 12pt body, proper hierarchy for headings

## Integration Points

### Backend Requirements
The citation system expects data from the document processing pipeline:

1. **Text Extraction**: Extract text from PDFs/DOCX with page tracking
2. **Summary Generation**: AI generates summary with citation markers
3. **Citation Resolution**: Map citation markers to source documents + pages
4. **Excerpt Extraction**: Pull quoted text from source at specified page

**Expected API Response**:
```json
{
  "matterId": "123",
  "summary": {
    "bullets": [
      {
        "id": "1",
        "text": "Summary statement here.",
        "citations": [
          {
            "docName": "Source Document.pdf",
            "page": 5,
            "excerpt": "Exact quote from page 5...",
            "confidence": "High"
          }
        ],
        "verified": false,
        "confidence": "High"
      }
    ]
  }
}
```

### Frontend Integration
To integrate citation viewer into matter detail pages:

```tsx
import { CitationViewer } from "@/components/citation/CitationViewer";
import { useQuery } from "@tanstack/react-query";

function MatterSummaryTab({ matterId }: { matterId: string }) {
  const { data: summary } = useQuery({
    queryKey: [`/api/matters/${matterId}/summary`],
  });
  
  if (!summary) return <div>Loading...</div>;
  
  return <CitationViewer summaryBullets={summary.bullets} />;
}
```

## Best Practices

### For Attorneys
1. **Always verify citations**: Click each citation to review source excerpt
2. **Check confidence levels**: Focus on "Medium" or "Low" confidence items
3. **Manual verification**: Mark bullets as "verified" after review
4. **Export for court**: Use Source Index for formal filings

### For Developers
1. **Keep excerpts concise**: 150-300 characters optimal for readability
2. **Accurate page numbers**: Essential for attorney verification
3. **High-quality extraction**: OCR errors undermine attorney trust
4. **Confidence scores**: Based on extraction quality + AI certainty
5. **Real-time updates**: Use WebSocket for progress during generation

## Testing

### Manual Testing Checklist
- [ ] Citations scroll smoothly to correct excerpt
- [ ] Highlight animation plays for 2 seconds
- [ ] Copy button includes formatted footnotes
- [ ] Source Index prints correctly on letter-size paper
- [ ] Export HTML downloads with embedded styles
- [ ] All confidence badges display correctly
- [ ] Verified checkmarks appear when marked

### Test Data
Use the `/citation-demo` route for comprehensive testing with realistic family law case data.

## Future Enhancements

### Planned Features
1. **Inline PDF Viewer**: Display actual PDF pages alongside excerpts
2. **Citation Editing**: Allow attorneys to adjust page numbers/excerpts
3. **Bulk Export**: Generate Source Index for multiple matters
4. **Custom Templates**: Practice area-specific citation formats
5. **Verification Workflow**: Track which citations have been reviewed
6. **Citation Statistics**: Dashboard showing verification rates by matter

### Technical Debt
- [ ] Add unit tests for ExportUtils class
- [ ] Add E2E tests for citation clicking behavior
- [ ] Optimize for mobile/tablet layouts
- [ ] Add keyboard shortcuts for power users
- [ ] Implement citation search/filter functionality

## Support

For questions or issues with the citation system, refer to:
- **Component Files**: `client/src/components/citation/`
- **Demo Page**: `/citation-demo` route
- **Export Utilities**: `client/src/lib/export-utils.ts`
- **CSS Animations**: `client/src/index.css` (lines 146-158)
