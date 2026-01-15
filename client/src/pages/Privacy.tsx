import { Link } from "wouter";
import { ArrowLeft, Shield, Eye, Lock, Cookie } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

export default function Privacy() {
  useSEO({
    title: "Privacy Policy",
    description: "CaseBrief AI Privacy Policy. Learn how we collect, use, and protect your data. Your legal documents are never used for AI training."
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
        <h1 className="text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: January 10, 2026</p>

        <div className="space-y-8">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Introduction</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              CaseBrief AI ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our legal case summarization platform. We are a Veteran Owned Business and take data protection seriously.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Information We Collect</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p><strong className="text-foreground">Account Information:</strong> When you create an account, we collect your name, email address, and organization details.</p>
              <p><strong className="text-foreground">Legal Documents:</strong> Case files and documents you upload for summarization are processed securely and stored with encryption.</p>
              <p><strong className="text-foreground">Usage Data:</strong> We collect information about how you interact with our platform to improve our services.</p>
              <p><strong className="text-foreground">Payment Information:</strong> Billing details are processed securely through Stripe and are not stored on our servers.</p>
            </div>
          </section>

          <section className="bg-amber-50 border border-amber-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="w-6 h-6 text-amber-600" />
              <h2 className="text-2xl font-semibold text-amber-800">Google Analytics</h2>
            </div>
            <div className="space-y-4 text-amber-900 leading-relaxed">
              <p>
                We use Google Analytics 4 to understand how visitors interact with our website. Google Analytics collects information such as:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Pages you visit and time spent on each page</li>
                <li>Your general geographic location (city/country level)</li>
                <li>Device type, browser, and operating system</li>
                <li>How you arrived at our site (referral source)</li>
              </ul>
              <p>
                This data is collected anonymously and does not personally identify you. Google Analytics uses cookies to collect this information. You can opt out of Google Analytics by installing the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline hover:text-amber-900">Google Analytics Opt-out Browser Add-on</a>.
              </p>
              <p className="text-sm">
                <strong>Google Analytics Measurement ID:</strong> G-8N7H98PT0Z
              </p>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Data Security</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>We implement industry-standard security measures to protect your data:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>256-bit AES encryption for data at rest</li>
                <li>TLS 1.3 encryption for data in transit</li>
                <li>SOC 2 Type II compliant infrastructure</li>
                <li>Regular security audits and penetration testing</li>
                <li>Role-based access controls</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">How We Use Your Information</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide and maintain our legal summarization services</li>
                <li>Process your transactions and manage your subscription</li>
                <li>Send you service-related communications</li>
                <li>Improve and optimize our platform</li>
                <li>Respond to your inquiries and support requests</li>
                <li>Comply with legal obligations</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">
              We retain your account information for as long as your account is active. Uploaded documents are retained according to your subscription plan's retention settings, which you can configure in your account settings. You may request deletion of your data at any time by contacting our support team.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Third-Party Services</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>We use the following third-party services:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong className="text-foreground">Stripe:</strong> Payment processing</li>
                <li><strong className="text-foreground">Google Analytics:</strong> Website analytics and usage tracking</li>
                <li><strong className="text-foreground">Resend:</strong> Transactional email delivery</li>
                <li><strong className="text-foreground">Google Cloud:</strong> Secure file storage</li>
              </ul>
              <p>Each third-party service has its own privacy policy governing their use of your data.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>You have the right to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Opt out of marketing communications</li>
                <li>Export your data in a portable format</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about this Privacy Policy or our data practices, please contact us at:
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
