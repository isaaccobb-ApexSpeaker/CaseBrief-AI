import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Shield, Zap, FileText, Database, Scale, Clock } from "lucide-react";
import heroImage from "@assets/generated_images/abstract_legal_technology_digital_background_with_documents_and_nodes.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight">CaseBrief AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#security" className="hover:text-primary transition-colors">Security</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/signin">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Sign In</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Legal Tech Background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-wide uppercase mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Zap className="w-3 h-3" />
            New: Deposition Analysis Beta
          </div>
          
          <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight mb-6 max-w-4xl mx-auto tracking-tight animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            Summarize case files in <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-200">seconds</span>, not hours.
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            The AI-powered associate that digests thousands of pages, builds timelines, and maps evidence instantly. Trusted by modern family law practices.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            <Link href="/dashboard">
              <Button size="lg" className="h-14 px-8 text-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_0_30px_rgba(234,179,8,0.4)]">
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/10 hover:bg-white/5 backdrop-blur-sm">
              View Demo
            </Button>
          </div>

          <div className="mt-20 pt-10 border-t border-white/5 animate-in fade-in duration-1000 delay-500">
            <p className="text-sm text-muted-foreground mb-6 uppercase tracking-widest font-semibold">Trusted by attorneys at</p>
            <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
               {/* Placeholders for logos */}
               <div className="text-xl font-serif font-bold">LATHAM & WATKINS</div>
               <div className="text-xl font-serif font-bold">KIRKLAND & ELLIS</div>
               <div className="text-xl font-serif font-bold">SKADDEN</div>
               <div className="text-xl font-serif font-bold">DLA PIPER</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-secondary/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">Built for the courtroom war room</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to prepare for trial, mediation, or settlement, automatically extracted from your documents.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={FileText}
              title="Instant Summaries"
              description="Upload PDF, DOCX, or Email threads. Get executive summaries with citations linked directly to the source page."
            />
            <FeatureCard 
              icon={Clock}
              title="Automated Timelines"
              description="Turn messy case files into a chronological timeline of events. Every date is extracted and cited."
            />
            <FeatureCard 
              icon={Database}
              title="Evidence Mapping"
              description="Connect claims to facts. Our AI builds an evidence map showing exactly which document supports each legal claim."
            />
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-24 border-y border-white/5 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-3xl rounded-full translate-x-1/2" />
        <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold tracking-wide uppercase">
              <Shield className="w-3 h-3" /> Enterprise Grade Security
            </div>
            <h2 className="font-serif text-4xl font-bold">Your client data is sacred. We keep it safe.</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              CaseBrief AI is built with bank-level security. We use 256-bit AES encryption at rest and TLS 1.3 in transit. Your data is isolated in your own tenant and never used to train our base models.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle className="w-5 h-5 text-primary" /> SOC 2 Type II Compliant
              </li>
              <li className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle className="w-5 h-5 text-primary" /> HIPAA Ready Infrastructure
              </li>
              <li className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle className="w-5 h-5 text-primary" /> Zero-Retention Policy Option
              </li>
            </ul>
          </div>
          <div className="flex-1 bg-card border border-white/5 rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-4">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <div className="ml-auto text-xs text-muted-foreground font-mono">ENCRYPTION_STATUS: ACTIVE</div>
            </div>
            <div className="space-y-4 font-mono text-sm text-green-400">
              <p>{">"} Initiating secure handshake...</p>
              <p>{">"} Verifying credentials...</p>
              <p>{">"} Establishing tunnel...</p>
              <p>{">"} Connection secured via TLS 1.3</p>
              <p className="text-primary">{">"} DATA_PROTECTION_LEVEL: MAXIMUM</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-white/10">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>&copy; 2024 CaseBrief AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="group p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(234,179,8,0.1)] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/20 transition-all" />
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-serif text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
