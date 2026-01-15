import { Link } from "wouter";
import { ArrowLeft, Mail, Globe, Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";

export default function Contact() {
  useSEO({
    title: "Contact Us",
    description: "Contact CaseBrief AI support. Get help with your legal case summarization platform, billing questions, or technical support."
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/">
            <a className="flex items-center gap-2 text-primary hover:text-primary/80">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </a>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-4">Contact Us</h1>
        <p className="text-xl text-muted-foreground mb-12">
          We're here to help. Reach out to our team for support, questions, or to learn more about CaseBrief AI.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white border rounded-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Email Support</h3>
                <p className="text-muted-foreground text-sm">Get help from our team</p>
              </div>
            </div>
            <div>
              <a 
                href="mailto:support@casebriefai.net" 
                className="text-primary text-lg font-medium hover:underline"
              >
                support@casebriefai.net
              </a>
              <p className="text-muted-foreground mt-2">
                For general inquiries, technical support, and billing questions.
              </p>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Response Time</h3>
                <p className="text-muted-foreground text-sm">What to expect</p>
              </div>
            </div>
            <div>
              <p className="text-foreground text-lg font-medium">Within 24 hours</p>
              <p className="text-muted-foreground mt-2">
                We typically respond to all inquiries within one business day.
              </p>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Website</h3>
                <p className="text-muted-foreground text-sm">Visit us online</p>
              </div>
            </div>
            <div>
              <a 
                href="https://casebriefai.net" 
                className="text-primary text-lg font-medium hover:underline"
              >
                casebriefai.net
              </a>
              <p className="text-muted-foreground mt-2">
                Explore our features, pricing, and security information.
              </p>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Security Inquiries</h3>
                <p className="text-muted-foreground text-sm">For compliance & security</p>
              </div>
            </div>
            <div>
              <a 
                href="mailto:support@casebriefai.net" 
                className="text-primary text-lg font-medium hover:underline"
              >
                support@casebriefai.net
              </a>
              <p className="text-muted-foreground mt-2">
                For security assessments, compliance documentation, and enterprise inquiries.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border rounded-lg p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Transform your legal practice with AI-powered case summarization. Start your free trial today.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/">
              <Button size="lg">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/security">
              <Button variant="outline" size="lg">
                Learn About Security
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-primary font-semibold">A Veteran Owned Business</p>
        </div>
      </main>

      <footer className="border-t bg-slate-900 text-slate-400 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2026 CaseBrief AI. All rights reserved. A Veteran Owned Business.</p>
        </div>
      </footer>
    </div>
  );
}
