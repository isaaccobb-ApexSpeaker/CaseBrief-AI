import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Lock,
  Eye,
  Server,
  FileCheck,
  Users,
  Clock,
  CheckCircle,
  Building2,
  Scale,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

export default function Security() {
  useSEO({
    title: "Security & Privacy",
    description: "Enterprise-grade security for legal professionals. Your client data is protected by industry-leading security measures with SOC 2 compliance and end-to-end encryption."
  });
  const currentYear = new Date().getFullYear();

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
              <Link href="/dashboard">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        <section className="text-center space-y-4">
          <Badge variant="outline" className="gap-2 px-4 py-1">
            <Shield className="w-4 h-4" /> Security & Privacy
          </Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
            Enterprise-Grade Security for Legal Professionals
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your client data is protected by industry-leading security measures. We understand the
            sensitivity of legal documents and take data protection seriously.
          </p>
        </section>

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Eye className="w-6 h-6 text-primary" />
              AI Data Training Policy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-lg text-green-700 dark:text-green-400">
                  Your Data is Never Used for AI Training
                </h3>
                <p className="text-muted-foreground mt-1">
                  By default, all organizations have "Do Not Train" enabled. Your documents, case
                  summaries, and any data you upload to CaseBrief AI will never be used to train or
                  improve AI models.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" /> Data Isolation
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Each organization's data is completely isolated in separate database partitions.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-primary" /> Processing Only
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  AI models only process your data to generate summaries - nothing is stored or
                  learned.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="space-y-8">
          <h2 className="font-serif text-3xl font-bold text-center">Security Features</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <Card data-testid="card-encryption">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" />
                  Encryption at Rest & Transit
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  All data is encrypted using AES-256 encryption at rest and TLS 1.3 for data in
                  transit. Your documents are protected at every stage.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-access-control">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Role-Based Access Control
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Fine-grained permissions with Owner, Attorney, Paralegal, and Viewer roles.
                  Control exactly who can view, edit, and download case materials.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-session-management">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Session Management
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  View all active sessions, set automatic timeout policies, and remotely revoke
                  access. Control concurrent session limits per user.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-ip-allowlist">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5 text-primary" />
                  IP Allowlist
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Restrict access to your organization from specific IP addresses or CIDR ranges.
                  Perfect for office-only access policies.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-audit-logs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-primary" />
                  Complete Audit Trail
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Every action is logged with timestamps, user information, and IP addresses.
                  Download logs track every export and document access.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-soc2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  SOC 2 Type II Compliant
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Our infrastructure is audited annually for security, availability, and
                  confidentiality controls following AICPA SOC 2 standards.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        <section className="space-y-6">
          <h2 className="font-serif text-3xl font-bold text-center">Data Handling Practices</h2>

          <div className="space-y-4">
            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Document Storage</h3>
              <p className="text-muted-foreground">
                Documents are stored in encrypted cloud storage with redundancy across multiple
                geographic regions. You maintain full ownership and can export or delete your data
                at any time.
              </p>
            </div>

            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">AI Processing</h3>
              <p className="text-muted-foreground">
                When you upload a document, it's temporarily processed by AI models to extract text
                and generate summaries. This processing happens in isolated environments, and the AI
                does not retain any information after processing is complete.
              </p>
            </div>

            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Data Retention</h3>
              <p className="text-muted-foreground">
                You control how long data is retained. Configure automatic deletion policies for
                closed matters, or keep data indefinitely. When you delete a matter, all associated
                documents and AI-generated content are permanently removed.
              </p>
            </div>

            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Third-Party Subprocessors</h3>
              <p className="text-muted-foreground">
                We carefully vet all third-party services that handle your data. Current
                subprocessors include cloud infrastructure providers and AI model providers, all
                bound by strict data processing agreements.
              </p>
            </div>
          </div>
        </section>

        <Separator />

        <section className="space-y-6">
          <h2 className="font-serif text-3xl font-bold text-center">Compliance & Certifications</h2>

          <div className="flex flex-wrap justify-center gap-4">
            <Badge variant="outline" className="px-4 py-2 text-base">
              SOC 2 Type II
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-base">
              GDPR Compliant
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-base">
              CCPA Compliant
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-base">
              HIPAA Ready
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-base">
              ABA Ethics Compliant
            </Badge>
          </div>

          <p className="text-center text-muted-foreground max-w-2xl mx-auto">
            We maintain compliance with major data protection regulations and legal industry
            standards. Our security practices align with ABA Model Rules of Professional Conduct for
            technology competence and client confidentiality.
          </p>
        </section>

        <Separator />

        <section className="text-center space-y-6">
          <h2 className="font-serif text-3xl font-bold">Questions About Security?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Our security team is available to answer questions, discuss your specific requirements,
            or provide additional documentation for your firm's compliance needs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="gap-2">
              Contact Security Team
            </Button>
            <Button variant="outline" size="lg" className="gap-2">
              Request Security Assessment <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border mt-16 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-serif text-lg">
            <Scale className="w-5 h-5 text-primary" />
            CaseBrief AI
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="/security" className="hover:text-foreground">Security</a>
            <a href="/privacy" className="hover:text-foreground">Privacy Policy</a>
            <a href="/terms" className="hover:text-foreground">Terms of Service</a>
            <a href="/contact" className="hover:text-foreground">Contact</a>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} CaseBrief AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
