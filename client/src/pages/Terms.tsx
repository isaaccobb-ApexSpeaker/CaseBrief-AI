import { Link } from "wouter";
import { ArrowLeft, FileText, Scale, AlertTriangle, CreditCard } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

export default function Terms() {
  useSEO({
    title: "Terms of Service",
    description: "CaseBrief AI Terms of Service. Review our terms for using our AI-powered legal case summarization platform."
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
        <h1 className="text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
        <p className="text-muted-foreground mb-8">Last updated: January 10, 2026</p>

        <div className="space-y-8">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Agreement to Terms</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using CaseBrief AI ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access the Service. CaseBrief AI is a Veteran Owned Business providing AI-powered legal case summarization services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Description of Service</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>CaseBrief AI provides:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>AI-powered legal case file summarization with citations</li>
                <li>Timeline extraction and event mapping</li>
                <li>Entity identification and relationship tracking</li>
                <li>Contradiction detection across documents</li>
                <li>Evidence mapping and organization</li>
              </ul>
              <p>
                The Service is designed to assist legal professionals and does not constitute legal advice. Users are responsible for verifying all AI-generated content and citations.
              </p>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Scale className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">User Responsibilities</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>As a user of CaseBrief AI, you agree to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide accurate account information</li>
                <li>Maintain the confidentiality of your login credentials</li>
                <li>Use the Service only for lawful purposes</li>
                <li>Not upload malicious files or content</li>
                <li>Comply with all applicable laws and professional conduct rules</li>
                <li>Verify AI-generated summaries and citations before use in legal proceedings</li>
                <li>Not resell or redistribute the Service without authorization</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Subscription & Billing</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p><strong className="text-foreground">Plans:</strong> We offer Solo ($199/month or $1,908/year), Firm ($499/month or $4,788/year), and Firm Plus ($15,000/year) subscription plans.</p>
              <p><strong className="text-foreground">Billing:</strong> Subscriptions are billed in advance on a monthly or annual basis. All fees are non-refundable except as required by law.</p>
              <p><strong className="text-foreground">Automatic Renewal:</strong> Subscriptions automatically renew unless cancelled before the renewal date. You will receive reminder emails before renewal.</p>
              <p><strong className="text-foreground">Cancellation:</strong> You may cancel your subscription at any time through your account settings or by contacting support. Access continues until the end of the current billing period.</p>
              <p><strong className="text-foreground">Price Changes:</strong> We reserve the right to modify pricing with 30 days notice. Existing subscriptions remain at their current rate until renewal.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p><strong className="text-foreground">Your Content:</strong> You retain all rights to the documents and content you upload. By uploading content, you grant us a limited license to process it for the purpose of providing the Service.</p>
              <p><strong className="text-foreground">Our Service:</strong> CaseBrief AI, including its design, features, and underlying technology, is owned by CaseBrief AI Inc. and protected by intellectual property laws.</p>
              <p><strong className="text-foreground">Generated Summaries:</strong> Summaries and analyses generated by the Service are provided for your use in connection with your legal practice.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Data Handling</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>We take data security seriously. Your uploaded documents are:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Encrypted at rest and in transit</li>
                <li>Stored on SOC 2 compliant infrastructure</li>
                <li>Never used to train AI models</li>
                <li>Deleted according to your retention settings</li>
              </ul>
              <p>For complete details, please review our <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>.</p>
            </div>
          </section>

          <section className="bg-amber-50 border border-amber-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
              <h2 className="text-2xl font-semibold text-amber-800">Disclaimers & Limitations</h2>
            </div>
            <div className="space-y-4 text-amber-900 leading-relaxed">
              <p><strong>Not Legal Advice:</strong> CaseBrief AI is a tool to assist legal professionals. It does not provide legal advice, and AI-generated content should be reviewed and verified by qualified attorneys.</p>
              <p><strong>Accuracy:</strong> While we strive for accuracy, AI-generated summaries and citations may contain errors. Users are responsible for verifying all output before use.</p>
              <p><strong>Service Availability:</strong> We aim for high availability but do not guarantee uninterrupted service. We are not liable for any damages resulting from service interruptions.</p>
              <p><strong>Limitation of Liability:</strong> To the maximum extent permitted by law, CaseBrief AI's liability is limited to the amount paid for the Service in the 12 months preceding any claim.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Termination</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>We may terminate or suspend your account immediately, without prior notice, for:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Violation of these Terms</li>
                <li>Fraudulent or illegal activity</li>
                <li>Non-payment of fees</li>
                <li>Actions that harm other users or the Service</li>
              </ul>
              <p>Upon termination, your right to use the Service ceases immediately. You may request export of your data within 30 days of termination.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to modify these Terms at any time. Material changes will be communicated via email or through the Service with at least 30 days notice. Continued use of the Service after changes take effect constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to conflict of law provisions. Any disputes shall be resolved in the courts of competent jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about these Terms of Service, please contact us at:
            </p>
            <p className="text-muted-foreground mt-4">
              <strong className="text-foreground">Email:</strong> support@casebriefai.net<br />
              <strong className="text-foreground">Website:</strong> casebriefai.net
            </p>
          </section>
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
