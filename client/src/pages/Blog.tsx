import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar } from "lucide-react";
import logoImage from "@/assets/logo.png";
import { useSEO } from "@/hooks/useSEO";

interface BlogPost {
  id: string;
  title: string;
  category: string;
  content: string[];
  disclaimer?: string;
}

const blogPosts: BlogPost[] = [
  {
    id: "what-legal-professionals-need-from-case-briefs",
    title: "What Legal Professionals Actually Need From Case Briefs",
    category: "Case Preparation & Workflow",
    content: [
      "Case briefs are foundational to legal work. They help attorneys, paralegals, and students transform dense judicial opinions into usable understanding. Despite changes in technology and practice, the core purpose of a case brief has remained constant: clarity.",
      "Yet many legal professionals quietly agree on something else as well: The value of case briefs isn't the problem. The process often is.",
      "As case law has grown more complex, the traditional approach to briefing has struggled to keep pace. Understanding what legal professionals actually need from case briefs—and what they don't—helps clarify how modern tools, including AI, can responsibly support legal research.",
      "The Purpose of a Case Brief Has Never Been About Speed Alone\n\nA good case brief is not merely a summary. It is a structured representation of legal reasoning that allows a reader to quickly grasp:\n• The relevant facts\n• The legal issues presented\n• The governing rules or standards\n• The court's reasoning\n• The holding and disposition\n\nWhether used in law school, litigation support, appellate work, or research, the brief serves as a bridge between raw text and legal analysis. Speed has always mattered—but accuracy, structure, and judgment matter more.",
      "The Real Challenge: Modern Case Law Is Harder to Parse\n\nLegal professionals today face a different landscape than even a decade ago. Judicial opinions are often:\n• Longer and more procedurally complex\n• Written with multiple audiences in mind\n• Fragmented across majority, concurring, and dissenting opinions\n• Dense with citations, footnotes, and cross-references\n\nAppellate and circuit court opinions in particular can require substantial effort just to identify where the core reasoning begins and ends. The issue is not a lack of diligence. It is the sheer volume and structure of modern case law.",
      "What Legal Professionals Actually Need From Case Briefs\n\nDespite differences in roles and practice areas, most attorneys and paralegals look for the same core qualities in a case brief:\n\n1. Clear, Predictable Structure — A useful case brief follows a consistent structure. When facts, issues, rules, reasoning, and holdings are clearly separated, the reader can focus on interpretation rather than navigation.\n\n2. Focus on What Drives the Holding — Not every paragraph in an opinion carries equal weight. Effective case briefs emphasize the facts that materially affect the outcome, the legal standards the court applies, and the reasoning that connects those standards to the result.\n\n3. Support for Professional Judgment, Not Replacement — Legal reasoning cannot be automated. Judgment, context, and strategy remain firmly human responsibilities. A case brief should enable better thinking, not replace it.\n\n4. Efficiency Without Sacrificing Accuracy — Time matters. The goal is not to eliminate careful reading, but to reduce repetitive mechanical work—formatting, extraction, and reorganization—so time can be spent on analysis and application.",
      "What Legal Professionals Do Not Need From Case Briefs\n\nUnderstanding what to avoid is just as important. Case Briefs Should Not:\n• Oversimplify complex legal reasoning\n• Strip away nuance for the sake of brevity\n• Attempt to predict outcomes or substitute judgment\n• Introduce ambiguity or uncertainty\n• Require excessive manual reformatting\n\nA brief that saves time but introduces confusion ultimately costs more than it saves.",
      "Where AI Can Responsibly Support Case Briefing\n\nUsed carefully, AI can assist at the structural level of legal research. AI can help:\n• Identify and separate core elements of an opinion\n• Organize facts, issues, rules, and reasoning consistently\n• Reduce time spent on repetitive extraction tasks\n• Improve consistency across briefs\n\nWhat AI should not do is replace legal interpretation or decision-making. This distinction matters—particularly for attorneys and paralegals who are rightly cautious about new technology.",
      "How Case Brief AI Approaches the Problem\n\nCase Brief AI is designed around a simple principle: Support legal professionals by improving structure and clarity—without replacing judgment.\n\nThe platform focuses on:\n• Organizing judicial opinions into clear, readable case briefs\n• Highlighting core elements without stripping context\n• Providing a consistent framework that professionals can rely on\n\nThe goal is not to automate legal thinking, but to reduce friction before analysis begins.",
      "Why This Matters for Attorneys and Paralegals\n\nLegal work demands precision. Tools that save time at the expense of clarity or accuracy are not helpful. When case briefing becomes more efficient:\n• Paralegals can focus on deeper research support\n• Attorneys can move more quickly from reading to strategy\n• Teams collaborate more effectively around shared understanding\n\nEfficiency, when paired with structure, strengthens—not weakens—legal practice.",
      "The Bottom Line\n\nCase briefs remain essential because legal reasoning remains complex. What legal professionals need today are tools that:\n• Respect the complexity of law\n• Preserve professional judgment\n• Improve structure and consistency\n• Reduce unnecessary friction\n\nAI, when used responsibly, can support this goal. Case Brief AI exists to help legal professionals move from opinion to clarity faster—without compromising the rigor that legal work demands."
    ],
    disclaimer: "Informational only. Not legal advice."
  },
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
  useSEO({
    title: "Blog",
    description: "Legal technology insights, AI best practices, and tips for attorneys and paralegals to improve case preparation workflow."
  });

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
