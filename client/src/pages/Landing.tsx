import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Shield, Zap, FileText, Database, Scale, Clock, ChevronDown, Lock, Check, Upload, BrainCircuit, Volume2, VolumeX, Star, Quote, Mail } from "lucide-react";
import heroImage from "@assets/generated_images/abstract_legal_technology_digital_background_with_documents_and_nodes.png";
import logoImage from "@/assets/casebrief-logo.png";
import promoVideo from "@/assets/promo-video.mp4";
import { DemoSection } from "@/components/landing/DemoSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PLANS, PLAN_COMPARISON_FEATURES, getAnnualSavings, PlanType } from "@shared/plans";
import { Chatbot } from "@/components/Chatbot";
import { ROICalculator } from "@/components/landing/ROICalculator";

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isMuted, setIsMuted] = useState(true);
  const [isAnnual, setIsAnnual] = useState(true);
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [emailMessage, setEmailMessage] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setEmailStatus("error");
      setEmailMessage("Please enter a valid email address");
      return;
    }
    
    setEmailStatus("loading");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "landing_page" }),
      });
      const data = await response.json();
      if (response.ok) {
        setEmailStatus("success");
        setEmailMessage(data.message);
        setEmail("");
      } else {
        setEmailStatus("error");
        setEmailMessage(data.error || "Something went wrong");
      }
    } catch (error) {
      setEmailStatus("error");
      setEmailMessage("Failed to submit. Please try again.");
    }
  };

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render landing page if authenticated (redirect is in progress)
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden font-sans selection:bg-primary/30 selection:text-primary-foreground">
      {/* Sticky Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <img src={logoImage} alt="CaseBrief AI" className="h-14 object-contain" />
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#how-it-works" className="hover:text-primary transition-colors">How it Works</a>
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#security" className="hover:text-primary transition-colors">Security</a>
            <a href="#roi-calculator" className="hover:text-primary transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="/reporter" className="text-amber-400 hover:text-amber-300 transition-colors">Court Reporters</a>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="text-muted-foreground hover:text-white font-medium" onClick={() => window.location.href = "/api/login"}>
              Log In
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6 shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_30px_rgba(234,179,8,0.4)] transition-all duration-300" onClick={() => window.location.href = "/api/login"}>
              Start Free Trial
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-32 pb-20 overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background z-10" />
          <img 
            src={heroImage} 
            alt="Legal Tech Background" 
            className="w-full h-full object-cover opacity-20 scale-105 animate-pulse-slow"
          />
          {/* Glow Effects */}
          <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] mix-blend-screen opacity-30" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 hover:bg-primary/20 transition-colors cursor-default">
              <Zap className="w-3 h-3" />
              Trusted by Am Law 100 Firms
            </div>
            
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.1] mb-8 tracking-tight animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100 text-white">
              Win the case in <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-200 to-primary bg-300% animate-shine">seconds</span>, not hours.
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 font-light">
              Upload your case files and get citation-backed summaries, automated timelines, and evidence maps instantly.
              <span className="block mt-4 text-primary/80 text-base font-medium">
                ✓ Reduce paralegal hours • ✓ Prep for hearings faster • ✓ Never lose track of a fact
              </span>
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-5 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
              <Button size="lg" className="h-16 px-10 text-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_0_40px_rgba(234,179,8,0.3)] hover:shadow-[0_0_60px_rgba(234,179,8,0.5)] transition-all duration-300 w-full sm:w-auto" onClick={() => window.location.href = "/api/login"} data-testid="button-hero-trial">
                Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="h-16 px-10 text-lg border-white/20 hover:bg-white/5 font-semibold w-full sm:w-auto" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} data-testid="button-hero-learn">
                See How It Works <ChevronDown className="ml-2 w-5 h-5" />
              </Button>
            </div>
            <p className="text-muted-foreground text-sm mt-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400">
              14-day free trial. No credit card required.
            </p>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-muted-foreground/50">
          <ChevronDown className="w-6 h-6" />
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-10 border-y border-white/5 bg-white/5 backdrop-blur-sm">
        <div className="container mx-auto px-6">
          <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-8">Powering modern litigation at</p>
          <div className="flex flex-wrap justify-center gap-16 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
             <div className="text-xl font-serif font-bold text-white">LATHAM & WATKINS</div>
             <div className="text-xl font-serif font-bold text-white">KIRKLAND & ELLIS</div>
             <div className="text-xl font-serif font-bold text-white">SKADDEN</div>
             <div className="text-xl font-serif font-bold text-white">DLA PIPER</div>
             <div className="text-xl font-serif font-bold text-white">JONES DAY</div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-20 bg-gradient-to-b from-background to-card/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-white">See CaseBrief AI in Action</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Watch how attorneys transform hours of document review into minutes.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto relative group">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-primary/10">
              <video
                ref={videoRef}
                src={promoVideo}
                className="w-full aspect-video object-cover"
                autoPlay
                loop
                muted={isMuted}
                playsInline
              />
              <button
                onClick={() => {
                  setIsMuted(!isMuted);
                  if (videoRef.current) {
                    videoRef.current.muted = !isMuted;
                  }
                }}
                className="absolute bottom-4 right-4 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all duration-200 backdrop-blur-sm border border-white/20"
                data-testid="button-toggle-mute"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features / Interactive Demo */}
      <section id="features">
        <DemoSection />
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-background relative">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-white">From chaos to clarity in 3 steps</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Our secure AI pipeline processes thousands of pages in minutes, so you can focus on strategy.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent hidden md:block -translate-y-1/2 z-0" />
            
            {[
              { 
                step: "01", 
                title: "Upload Securely", 
                desc: "Drag & drop PDFs, Word docs, emails, or transcripts. We encrypt everything at rest and in transit.",
                icon: Upload
              },
              { 
                step: "02", 
                title: "AI Analysis", 
                desc: "Our engine OCRs text, resolves entities, builds timelines, and maps evidence to claims.",
                icon: BrainCircuit
              },
              { 
                step: "03", 
                title: "Verify & Win", 
                desc: "Review the citation-backed summary. Click any claim to jump to the exact source page.",
                icon: Scale
              }
            ].map((item, i) => (
              <div key={i} className="relative z-10 group">
                <div className="w-20 h-20 mx-auto bg-card border border-border rounded-2xl flex items-center justify-center text-primary mb-8 shadow-xl group-hover:scale-110 transition-transform duration-300 group-hover:border-primary">
                  <item.icon className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <span className="text-sm font-bold text-primary tracking-widest uppercase mb-2 block">Step {item.step}</span>
                  <h3 className="text-2xl font-serif font-bold mb-4 text-white">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed px-4">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section (Darker Contrast) */}
      <section id="security" className="py-24 bg-secondary/30 border-y border-white/5 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
        <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold tracking-wide uppercase">
              <Shield className="w-3 h-3" /> Bank-Grade Security
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-white leading-tight">Your client privilege is our top priority.</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We understand the sensitive nature of legal work. CaseBrief AI is designed from the ground up with a "Security First" architecture.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              {[
                "SOC 2 Type II Ready",
                "256-bit AES Encryption",
                "Zero-Retention Option",
                "Role-Based Access Control",
                "Audit Logs & Chain of Custody",
                "HIPAA Compliant Infrastructure"
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="w-3 h-3 text-green-500" />
                  </div>
                  <span className="font-medium text-white/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
            <div className="bg-card/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative">
              <div className="flex items-center gap-4 mb-8">
                <Lock className="w-8 h-8 text-primary" />
                <div>
                  <h4 className="font-bold text-white">Encryption Status</h4>
                  <p className="text-xs text-muted-foreground">Real-time system monitor</p>
                </div>
              </div>
              <div className="space-y-4 font-mono text-sm">
                <div className="flex justify-between items-center text-green-400">
                  <span>Data_at_Rest</span>
                  <span className="bg-green-500/10 px-2 py-0.5 rounded">ENCRYPTED</span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex justify-between items-center text-green-400">
                  <span>Data_in_Transit</span>
                  <span className="bg-green-500/10 px-2 py-0.5 rounded">TLS 1.3</span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex justify-between items-center text-green-400">
                  <span>Access_Logs</span>
                  <span className="bg-green-500/10 px-2 py-0.5 rounded">IMMUTABLE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <ROICalculator />

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="font-serif text-4xl font-bold mb-4 text-white">Simple, transparent pricing</h2>
            <p className="text-muted-foreground text-lg">Pass through costs to your clients as a research expense.</p>
          </div>

          <div className="flex items-center justify-center gap-4 mb-12">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-muted-foreground'}`}>Monthly</span>
            <Switch 
              checked={isAnnual} 
              onCheckedChange={setIsAnnual}
              data-testid="switch-billing-interval"
            />
            <span className={`text-sm font-medium ${isAnnual ? 'text-white' : 'text-muted-foreground'}`}>Annual</span>
            {isAnnual && (
              <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded-full">Save 2 months</span>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Solo */}
            <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-white/10 transition-colors" data-testid="card-plan-solo">
              <h3 className="font-serif text-xl font-bold text-white mb-2">Solo</h3>
              <div className="text-3xl font-bold text-white mb-2">
                {isAnnual ? (
                  <>${(PLANS.solo.pricing.annual! / 12).toFixed(0)}<span className="text-base font-normal text-muted-foreground">/mo</span></>
                ) : (
                  <>${PLANS.solo.pricing.monthly}<span className="text-base font-normal text-muted-foreground">/mo</span></>
                )}
              </div>
              {isAnnual && (
                <p className="text-green-400 text-xs mb-4">Billed ${PLANS.solo.pricing.annual?.toLocaleString()}/year (save ${getAnnualSavings("solo").toLocaleString()})</p>
              )}
              <p className="text-muted-foreground text-sm mb-8">{PLANS.solo.description}</p>
              <Button variant="outline" className="w-full mb-8 border-white/10 hover:bg-white/5" onClick={() => window.location.href = "/api/login"} data-testid="button-start-solo">Start Free Trial</Button>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> {PLANS.solo.activeMatterLimit} Active Matters</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Unlimited uploads per matter</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Standard processing</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Email support</li>
              </ul>
            </div>

            {/* Firm (Highlighted) */}
            <div className="p-8 rounded-2xl bg-card border border-primary/50 relative shadow-2xl scale-105 z-10" data-testid="card-plan-firm">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">Firm</h3>
              <div className="text-3xl font-bold text-white mb-2">
                {isAnnual ? (
                  <>${(PLANS.firm.pricing.annual! / 12).toFixed(0)}<span className="text-base font-normal text-muted-foreground">/mo</span></>
                ) : (
                  <>${PLANS.firm.pricing.monthly}<span className="text-base font-normal text-muted-foreground">/mo</span></>
                )}
              </div>
              {isAnnual && (
                <p className="text-green-400 text-xs mb-4">Billed ${PLANS.firm.pricing.annual?.toLocaleString()}/year (save ${getAnnualSavings("firm").toLocaleString()})</p>
              )}
              <p className="text-muted-foreground text-sm mb-8">{PLANS.firm.description}</p>
              <Button className="w-full mb-8 bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-lg" onClick={() => window.location.href = "/api/login"} data-testid="button-start-firm">Start Free Trial</Button>
              <ul className="space-y-4 text-sm text-white/80">
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> {PLANS.firm.activeMatterLimit} Active Matters</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Up to {PLANS.firm.features.teamSeats} team seats</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Priority processing</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Contradiction flags</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Deposition digest</li>
              </ul>
            </div>

            {/* Firm Plus */}
            <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-white/10 transition-colors" data-testid="card-plan-firmplus">
              <h3 className="font-serif text-xl font-bold text-white mb-2">Firm Plus</h3>
              <div className="text-3xl font-bold text-white mb-2">
                ${(PLANS.firmplus.pricing.annual! / 12).toFixed(0)}<span className="text-base font-normal text-muted-foreground">/mo</span>
              </div>
              <p className="text-muted-foreground text-xs mb-4">Billed ${PLANS.firmplus.pricing.annual?.toLocaleString()}/year (annual only)</p>
              <p className="text-muted-foreground text-sm mb-8">{PLANS.firmplus.description}</p>
              <Button variant="outline" className="w-full mb-8 border-white/10 hover:bg-white/5" onClick={() => window.location.href = "/api/login"} data-testid="button-start-firmplus">Start Free Trial</Button>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Unlimited active matters</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Unlimited team seats</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Attorney-Ready Packet export</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Audit logs & retention controls</li>
                <li className="flex gap-3"><Check className="w-4 h-4 text-primary" /> Priority processing</li>
              </ul>
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="text-muted-foreground text-sm mb-4">Firm-wide and volume plans available.</p>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="link" className="text-primary hover:text-primary/80" data-testid="button-compare-plans">Compare all plans</Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl font-serif">Compare Plans</DialogTitle>
                </DialogHeader>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-4 px-2 font-medium text-muted-foreground">Feature</th>
                        <th className="text-center py-4 px-2 font-medium">Solo</th>
                        <th className="text-center py-4 px-2 font-medium text-primary">Firm</th>
                        <th className="text-center py-4 px-2 font-medium">Firm Plus</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Price (Annual)</td>
                        <td className="py-3 px-2 text-center">${PLANS.solo.pricing.annual?.toLocaleString()}/yr</td>
                        <td className="py-3 px-2 text-center text-primary">${PLANS.firm.pricing.annual?.toLocaleString()}/yr</td>
                        <td className="py-3 px-2 text-center">${PLANS.firmplus.pricing.annual?.toLocaleString()}/yr</td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Active Matters</td>
                        <td className="py-3 px-2 text-center">{PLANS.solo.activeMatterLimit}</td>
                        <td className="py-3 px-2 text-center text-primary">{PLANS.firm.activeMatterLimit}</td>
                        <td className="py-3 px-2 text-center">Unlimited</td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Team Seats</td>
                        <td className="py-3 px-2 text-center">{PLANS.solo.features.teamSeats}</td>
                        <td className="py-3 px-2 text-center text-primary">{PLANS.firm.features.teamSeats}</td>
                        <td className="py-3 px-2 text-center">Unlimited</td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Priority Processing</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Contradiction Flags</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Deposition Digest</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Attorney-Ready Packet</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Audit Logs</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                      <tr className="border-b border-white/5">
                        <td className="py-3 px-2 text-muted-foreground">Retention Controls</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center text-muted-foreground">-</td>
                        <td className="py-3 px-2 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-background border-t border-white/5">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="text-center mb-16">
             <h2 className="font-serif text-3xl font-bold mb-4 text-white">Frequently Asked Questions</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-white/10">
              <AccordionTrigger className="text-white hover:text-primary hover:no-underline">Is my data used to train your AI models?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                No. We maintain strict data isolation. Your documents are processed in a private tenant and are never used to train our base models. Your data remains yours.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="border-white/10">
              <AccordionTrigger className="text-white hover:text-primary hover:no-underline">Can I verify the AI's summaries?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Absolutely. Every claim produced by CaseBrief AI includes an inline citation. Clicking the citation opens the original document and highlights the exact source text, so you can verify accuracy instantly.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="border-white/10">
              <AccordionTrigger className="text-white hover:text-primary hover:no-underline">What file types do you support?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We support PDF (including scanned/OCR), Microsoft Word (DOCX), TXT, and MSG/EML email files. We also support audio/video transcriptions for depositions.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="py-24 bg-card/30 border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-white">What Early Users Are Saying</h2>
            <p className="text-muted-foreground text-lg">Feedback from our beta program participants</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                quote: "CaseBrief AI cut our hearing prep time in half. The citation links are a game-changer for verifying facts quickly.",
                author: "Family Law Attorney",
                role: "Solo Practice, Texas"
              },
              {
                quote: "Finally, an AI tool that understands legal documents. The timeline feature alone is worth the subscription.",
                author: "Litigation Paralegal",
                role: "Mid-size Firm, California"
              },
              {
                quote: "We evaluated 5 legal AI tools. CaseBrief was the only one that cited sources properly. That's non-negotiable for us.",
                author: "Managing Partner",
                role: "Civil Litigation Firm, Florida"
              }
            ].map((testimonial, i) => (
              <div key={i} className="bg-card border border-white/10 rounded-2xl p-8 relative" data-testid={`testimonial-${i}`}>
                <Quote className="w-8 h-8 text-primary/30 absolute top-6 right-6" />
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 leading-relaxed italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold text-white">{testimonial.author}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Email Capture / CTA */}
      <section className="py-20 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-y border-primary/20">
        <div className="container mx-auto px-6 text-center max-w-3xl">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-white">Ready to Transform Your Case Prep?</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join hundreds of legal professionals saving 10+ hours per week on document review.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button size="lg" className="h-14 px-8 text-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_0_30px_rgba(234,179,8,0.3)]" onClick={() => window.location.href = "/api/login"} data-testid="button-cta-trial">
              Start Your Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/20 hover:bg-white/5" asChild data-testid="button-cta-support">
              <a href="mailto:support@casebriefai.net">
                <Mail className="mr-2 w-5 h-5" /> Questions? Email Us
              </a>
            </Button>
          </div>
          
          <div className="border-t border-white/10 pt-8 mt-8">
            <p className="text-muted-foreground mb-4">Not ready yet? Get updates on legal AI and early access offers:</p>
            <form onSubmit={handleEmailSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12 px-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                data-testid="input-email-capture"
              />
              <Button type="submit" disabled={emailStatus === "loading"} className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold" data-testid="button-email-submit">
                {emailStatus === "loading" ? "Submitting..." : "Subscribe"}
              </Button>
            </form>
            {emailStatus !== "idle" && (
              <p className={`text-sm mt-3 ${emailStatus === "success" ? "text-green-400" : emailStatus === "error" ? "text-red-400" : ""}`} data-testid="text-email-status">
                {emailMessage}
              </p>
            )}
          </div>
          
          <p className="text-muted-foreground text-sm mt-6">
            Questions? Email us at <a href="mailto:support@casebriefai.net" className="text-primary hover:underline" data-testid="link-support-email">support@casebriefai.net</a>
          </p>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="py-24 bg-gradient-to-b from-background to-card/20 border-t border-white/5">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-white">About CaseBrief AI</h2>
          </div>
          
          <div className="space-y-6 text-muted-foreground leading-relaxed text-lg">
            <p>
              CaseBrief AI was built for legal professionals who need clarity, accuracy, and speed — without compromising trust.
            </p>
            
            <p>
              Attorneys and paralegals spend countless hours reviewing case files, transcripts, and exhibits just to understand the facts. CaseBrief AI exists to remove that friction. Our platform transforms complex legal documents into structured, citation-backed insights that support faster preparation and better decision-making.
            </p>
            
            <p>
              Every summary produced by CaseBrief AI is designed for professional review. We emphasize traceability over guesswork, ensuring that every key point links back to its original source. No black boxes. No unsupported conclusions.
            </p>
            
            <p>
              CaseBrief AI is purpose-built for litigation-heavy practices and adaptable across practice areas. Whether preparing for a hearing, organizing a new matter, or reviewing discovery, our goal is simple: help legal professionals know their cases faster — and with confidence.
            </p>
            
            <p className="text-white font-medium">
              We believe technology should enhance legal judgment, not replace it. CaseBrief AI is a tool for professionals who value accuracy, accountability, and time.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-white/10">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <img src={logoImage} alt="CaseBrief AI" className="h-12 object-contain" />
              </div>
              <p className="text-muted-foreground max-w-sm">
                The leading AI litigation assistant for forward-thinking law firms. Summarize, verify, and win.
              </p>
              <p className="text-primary font-semibold text-sm mt-4">
                A Veteran Owned Business
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-primary">Features</a></li>
                <li><a href="#security" className="hover:text-primary">Security</a></li>
                <li><a href="#pricing" className="hover:text-primary">Pricing</a></li>
                <li><a href="mailto:support@casebriefai.net" className="hover:text-primary">Enterprise</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#about" className="hover:text-primary">About Us</a></li>
                <li><a href="/blog" className="hover:text-primary">Blog</a></li>
                <li><a href="/contact" className="hover:text-primary">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>&copy; 2026 CaseBrief AI Inc. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="/privacy" className="hover:text-white">Privacy Policy</a>
              <a href="/terms" className="hover:text-white">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
      
      <Chatbot />
    </div>
  );
}
