import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar } from "lucide-react";
import logoImage from "@/assets/logo.png";

interface BlogPost {
  id: string;
  title: string;
  category: string;
  content: string[];
  disclaimer?: string;
}

const blogPosts: BlogPost[] = [
  {
    id: "citation-backed-summaries",
    title: "Why Citation-Backed Summaries Matter for Legal Professionals",
    category: "Accuracy, Citations & Trust",
    content: [
      "Legal professionals rely on precision. In litigation and case preparation, a summary is only as useful as its sources.",
      "Generic summaries may save time, but without traceability, they introduce risk. A statement without a source can't be verified, challenged, or confidently relied upon. In legal work, that uncertainty matters.",
      "Citation-backed summaries take a different approach. Each key point is linked directly to its originating document — often down to the page or paragraph. This allows attorneys and paralegals to quickly confirm accuracy, review context, and maintain control over the final work product.",
      "This model supports professional judgment rather than replacing it. Summaries become a starting point for review, not a substitute for it.",
      "As legal teams increasingly explore technology to manage growing volumes of information, traceability should be a baseline requirement — not a luxury."
    ],
    disclaimer: "Informational only. Not legal advice."
  },
  {
    id: "hearing-preparation",
    title: "How to Prepare for a Hearing When Time Is Limited",
    category: "Case Preparation & Workflow",
    content: [
      "Hearing preparation often happens under tight deadlines. Documents arrive late, transcripts are lengthy, and key facts are scattered across multiple sources.",
      "A practical approach starts with structure:\n1. Identify the core issues before reviewing everything\n2. Build a chronological timeline of relevant events\n3. Map each factual point to its supporting document\n4. Flag gaps or inconsistencies early",
      "This method reduces redundant review and helps focus attention where it matters most. Rather than rereading entire files, legal professionals can prioritize verification and strategy.",
      "Technology can assist in organizing information, but preparation still requires professional oversight. The goal is not to remove judgment from the process — it's to support it with clearer inputs.",
      "Efficient preparation is not about cutting corners. It's about using time intentionally."
    ],
    disclaimer: "Informational only. Not legal advice."
  },
  {
    id: "black-box-ai-risk",
    title: "The Risk of Black-Box AI in Legal Work",
    category: "Legal Technology & Productivity",
    content: [
      "Artificial intelligence tools are becoming more common in professional settings, including legal practice. While these tools can accelerate routine tasks, they also introduce new risks when outputs cannot be verified.",
      "\"Black-box\" systems generate results without showing how conclusions were reached or where information came from. In legal work, this lack of transparency can undermine confidence and accountability.",
      "Responsible use of technology requires visibility. Legal professionals must be able to trace outputs back to original sources, review context, and apply their own judgment.",
      "Technology should support accuracy, not obscure it. Tools that emphasize transparency and reviewability are better aligned with the standards legal professionals are expected to uphold."
    ],
    disclaimer: "Informational only. Not legal advice."
  }
];

export default function Blog() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <img src={logoImage} alt="CaseBrief AI" className="h-10 object-contain" />
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" className="text-muted-foreground hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-16">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-white">Blog</h1>
            <p className="text-muted-foreground text-lg">Insights on legal technology, AI, and practice efficiency.</p>
          </div>

          <div className="space-y-12">
            {blogPosts.map((post) => (
              <Card key={post.id} className="border-white/10 bg-card/50 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-8 md:p-12">
                  <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10">
                    {post.category}
                  </Badge>
                  
                  <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6 text-white">
                    {post.title}
                  </h2>
                  
                  <div className="space-y-4 text-muted-foreground leading-relaxed text-lg">
                    {post.content.map((paragraph, idx) => (
                      <p key={idx} className="whitespace-pre-line">{paragraph}</p>
                    ))}
                  </div>
                  
                  {post.disclaimer && (
                    <p className="mt-8 text-sm text-muted-foreground/70 italic border-t border-white/10 pt-6">
                      {post.disclaimer}
                    </p>
                  )}
                  
                  <div className="mt-8 p-6 bg-primary/5 border border-primary/20 rounded-lg text-center">
                    <p className="text-white font-medium mb-2">
                      Want to see how legal professionals turn complex case files into review-ready summaries?
                    </p>
                    <a href="/" className="text-primary font-bold hover:underline">
                      Explore CaseBrief AI.
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-white/10">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground space-y-3">
          <p className="italic">The content on this blog is for informational purposes only and does not constitute legal advice.</p>
          <p>&copy; 2025 CaseBrief AI Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
