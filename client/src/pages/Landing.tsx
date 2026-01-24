import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Shield, Zap, FileText, Database, Scale, Clock, ChevronDown, Lock, Check, Upload, BrainCircuit, Volume2, VolumeX, Star, Quote, Mail, Menu, X } from "lucide-react";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
        <div className="container mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <img src={logoImage} alt="CaseBrief AI" className="h-10 sm:h-14 object-contain" />
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#how-it-works" className="hover:text-primary transition-colors">How it Works</a>
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#security" className="hover:text-primary transition-colors">Security</a>
            <a href="#roi-calculator" className="hover:text-primary transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="/reporter" className="text-amber-400 hover:text-amber-300 transition-colors">Court Reporters</a>
          </div>
          
          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            <Button variant="ghost" className="text-muted-foreground hover:text-white font-medium" onClick={() => window.location.href = "/api/login"}>
              Log In
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6 shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_30px_rgba(234,179,8,0.4)] transition-all duration-300" onClick={() => window.location.href = "/api/login"}>
              Start Free Trial
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-white/80 hover:text-white transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-lg border-b border-white/10 animate-slide-up-fade">
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              <a href="#how-it-works" className="text-white/80 hover:text-primary transition-colors py-2 border-b border-white/5" onClick={() => setMobileMenuOpen(false)}>How it Works</a>
              <a href="#features" className="text-white/80 hover:text-primary transition-colors py-2 border-b border-white/5" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#security" className="text-white/80 hover:text-primary transition-colors py-2 border-b border-white/5" onClick={() => setMobileMenuOpen(false)}>Security</a>
              <a href="#roi-calculator" className="text-white/80 hover:text-primary transition-colors py-2 border-b border-white/5" onClick={() => setMobileMenuOpen(false)}>ROI Calculator</a>
              <a href="#pricing" className="text-white/80 hover:text-primary transition-colors py-2 border-b border-white/5" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
              <a href="/reporter" className="text-amber-400 hover:text-amber-300 transition-colors py-2 border-b border-white/5 font-medium" onClick={() => setMobileMenuOpen(false)}>Court Reporters</a>
              
              <div className="flex flex-col gap-3 pt-4">
                <Button variant="outline" className="w-full border-white/20 text-white" onClick={() => window.location.href = "/api/login"}>
                  Log In
                </Button>
                <Button className="w-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.href = "/api/login"}>
                  Start Free Trial
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20 overflow-hidden">
        {/* Premium Animated Background */}
        <div className="absolute inset-0 z-0">
          {/* Base gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f1a] via-[#0d1321] to-[#0a0f1a]" />
          
          {/* Animated mesh gradient */}
          <div className="absolute inset-0 opacity-60">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-blue-600/10 animate-gradient-shift" />
          </div>
          
          {/* Large animated orbs - responsive sizes */}
          <div className="absolute -top-20 -right-20 md:-top-40 md:-right-40 w-[300px] h-[300px] md:w-[500px] md:h-[500px] lg:w-[800px] lg:h-[800px] bg-gradient-to-br from-primary/30 to-amber-500/10 rounded-full blur-[80px] md:blur-[120px] lg:blur-[150px] animate-pulse-glow" />
          <div className="absolute -bottom-20 -left-20 md:-bottom-40 md:-left-40 w-[250px] h-[250px] md:w-[400px] md:h-[400px] lg:w-[600px] lg:h-[600px] bg-gradient-to-tr from-blue-600/20 to-cyan-400/10 rounded-full blur-[80px] md:blur-[120px] lg:blur-[150px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150px] h-[150px] md:w-[250px] md:h-[250px] lg:w-[400px] lg:h-[400px] bg-primary/5 rounded-full blur-[60px] md:blur-[80px] lg:blur-[100px] animate-pulse-glow" style={{ animationDelay: '4s' }} />
          
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 grid-pattern opacity-20 md:opacity-30" />
          
          {/* Floating decorative elements - hidden on mobile for cleaner look */}
          <div className="hidden md:block absolute top-1/4 right-1/4 w-2 h-2 bg-primary rounded-full animate-float opacity-60" />
          <div className="hidden md:block absolute top-1/3 right-1/3 w-1 h-1 bg-amber-300 rounded-full animate-float opacity-40" style={{ animationDelay: '1s' }} />
          <div className="hidden md:block absolute bottom-1/3 left-1/4 w-1.5 h-1.5 bg-primary rounded-full animate-float opacity-50" style={{ animationDelay: '3s' }} />
          <div className="hidden md:block absolute top-2/3 right-1/5 w-1 h-1 bg-blue-400 rounded-full animate-float opacity-30" style={{ animationDelay: '2s' }} />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full glass-card mb-10 animate-slide-up-fade group cursor-default hover:scale-105 transition-transform">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-white/90 tracking-wide">Trusted by Am Law 100 Firms</span>
              <Zap className="w-4 h-4 text-primary" />
            </div>
            
            {/* Main heading with shimmer effect */}
            <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-bold leading-[1.1] sm:leading-[1.05] mb-6 sm:mb-8 tracking-tight animate-slide-up-fade" style={{ animationDelay: '0.1s' }}>
              <span className="text-gradient-premium">Win the case in</span>
              <br />
              <span className="text-gradient-gold animate-text-shimmer bg-gradient-to-r from-primary via-yellow-200 via-amber-300 to-primary bg-300%">seconds</span>
              <span className="text-gradient-premium">, not hours.</span>
            </h1>
            
            {/* Subheadline */}
            <p className="text-lg sm:text-xl md:text-2xl text-white/70 max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed animate-slide-up-fade font-light px-2" style={{ animationDelay: '0.2s' }}>
              Upload your case files and get <span className="text-white font-medium">citation-backed summaries</span>, <span className="text-white font-medium">automated timelines</span>, and <span className="text-white font-medium">evidence maps</span> instantly.
            </p>
            
            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-12 animate-slide-up-fade px-2" style={{ animationDelay: '0.3s' }}>
              {[
                "Reduce paralegal hours",
                "Prep for hearings faster", 
                "Never lose track of a fact"
              ].map((feature, i) => (
                <span key={i} className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 text-xs sm:text-sm text-white/80 hover:bg-white/10 hover:border-primary/30 transition-all cursor-default">
                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                  {feature}
                </span>
              ))}
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-slide-up-fade px-4 sm:px-0" style={{ animationDelay: '0.4s' }}>
              <Button 
                size="lg" 
                className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg bg-gradient-to-r from-primary to-amber-500 text-primary-foreground hover:from-primary/90 hover:to-amber-500/90 font-bold shadow-[0_0_30px_rgba(234,179,8,0.3)] sm:shadow-[0_0_50px_rgba(234,179,8,0.4)] hover:shadow-[0_0_60px_rgba(234,179,8,0.5)] transition-all duration-500 w-full sm:w-auto group relative overflow-hidden" 
                onClick={() => window.location.href = "/api/login"} 
                data-testid="button-hero-trial"
              >
                <span className="relative z-10 flex items-center">
                  Start Free Trial 
                  <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/40 font-semibold w-full sm:w-auto backdrop-blur-sm group" 
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} 
                data-testid="button-hero-learn"
              >
                See How It Works 
                <ChevronDown className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-y-1 transition-transform" />
              </Button>
            </div>
            
            {/* Trust text */}
            <p className="text-white/50 text-xs sm:text-sm mt-6 sm:mt-8 animate-slide-up-fade" style={{ animationDelay: '0.5s' }}>
              14-day free trial • No credit card required • Cancel anytime
            </p>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-white/30 text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-primary rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="container mx-auto px-6 relative">
          <p className="text-center text-xs font-bold text-white/40 uppercase tracking-[0.3em] mb-10">Powering modern litigation at</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20">
            {["LATHAM & WATKINS", "KIRKLAND & ELLIS", "SKADDEN", "DLA PIPER", "JONES DAY"].map((firm, i) => (
              <div 
                key={i} 
                className="text-xl md:text-2xl font-serif font-bold text-white/30 hover:text-primary/80 transition-colors duration-500 cursor-default"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {firm}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 rounded-full blur-[100px]" />
        
        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-6">
              See It In Action
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-gradient-premium">
              Transform Hours Into Minutes
            </h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Watch how attorneys reduce document review time by 75% with AI-powered analysis.
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto relative">
            {/* Video glow effect */}
            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-amber-500/20 to-primary/20 rounded-3xl blur-xl opacity-50" />
            
            <div className="relative glass-card rounded-2xl overflow-hidden hover-lift">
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
                className="absolute bottom-6 right-6 p-4 rounded-full glass hover:bg-white/20 text-white transition-all duration-300 group"
                data-testid="button-toggle-mute"
              >
                {isMuted ? <VolumeX className="w-5 h-5 group-hover:scale-110 transition-transform" /> : <Volume2 className="w-5 h-5 group-hover:scale-110 transition-transform" />}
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
      <section id="how-it-works" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-card/20 via-background to-card/20" />
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        
        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest uppercase mb-6">
              How It Works
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gradient-premium">
              From chaos to clarity
            </h2>
            <p className="text-white/60 text-xl max-w-2xl mx-auto">
              Three simple steps to transform your case preparation workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative max-w-6xl mx-auto">
            {/* Connecting line */}
            <div className="absolute top-24 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50 hidden md:block" />
            
            {[
              { 
                step: "01", 
                title: "Upload Securely", 
                desc: "Drag & drop PDFs, Word docs, emails, or transcripts. Bank-grade encryption protects every file.",
                icon: Upload,
                color: "from-primary to-amber-400"
              },
              { 
                step: "02", 
                title: "AI Analyzes", 
                desc: "Our engine extracts text, resolves entities, builds timelines, and maps evidence to claims.",
                icon: BrainCircuit,
                color: "from-blue-500 to-cyan-400"
              },
              { 
                step: "03", 
                title: "Verify & Win", 
                desc: "Review citation-backed summaries. Click any claim to see the exact source.",
                icon: Scale,
                color: "from-green-500 to-emerald-400"
              }
            ].map((item, i) => (
              <div key={i} className="relative z-10 group">
                <div className="glass-card rounded-3xl p-8 h-full hover-lift transition-all duration-500 relative overflow-hidden">
                  {/* Glow effect on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                  
                  {/* Step number */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon className="w-7 h-7 text-white" />
                  </div>
                  
                  {/* Step badge */}
                  <span className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${item.color} text-white text-xs font-bold tracking-wider mb-4`}>
                    STEP {item.step}
                  </span>
                  
                  <h3 className="text-2xl font-serif font-bold mb-4 text-white group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-16 md:py-32 relative overflow-hidden">
        {/* Background effects - responsive */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-950/30 via-background to-background" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[200px] h-[200px] md:w-[400px] md:h-[400px] lg:w-[600px] lg:h-[600px] bg-green-500/10 rounded-full blur-[80px] md:blur-[120px] lg:blur-[150px]" />
        <div className="absolute left-0 bottom-0 w-[150px] h-[150px] md:w-[250px] md:h-[250px] lg:w-[400px] lg:h-[400px] bg-primary/10 rounded-full blur-[60px] md:blur-[100px] lg:blur-[120px]" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-8">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold tracking-widest uppercase">
                <Shield className="w-4 h-4" /> Bank-Grade Security
              </span>
              
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                <span className="text-gradient-premium">Your client privilege is</span>
                <br />
                <span className="text-green-400">our top priority.</span>
              </h2>
              
              <p className="text-white/60 text-xl leading-relaxed max-w-xl">
                Built from the ground up with "Security First" architecture. Your sensitive legal documents are protected at every step.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4 pt-4">
                {[
                  { feature: "SOC 2 Type II Ready", icon: Shield },
                  { feature: "256-bit AES Encryption", icon: Lock },
                  { feature: "Zero-Retention Option", icon: Database },
                  { feature: "Role-Based Access Control", icon: Lock },
                  { feature: "Audit Logs & Chain of Custody", icon: FileText },
                  { feature: "HIPAA Compliant Infrastructure", icon: Shield }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-green-500/30 hover:bg-green-500/5 transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                      <Check className="w-4 h-4 text-green-400" />
                    </div>
                    <span className="font-medium text-white/80 group-hover:text-white transition-colors">{item.feature}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex-1 relative">
              {/* Card glow */}
              <div className="absolute -inset-4 bg-gradient-to-br from-green-500/20 to-primary/10 rounded-[2rem] blur-2xl" />
              
              <div className="glass-card rounded-3xl p-8 relative">
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-white/10">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">Encryption Status</h4>
                    <p className="text-sm text-white/50">Real-time system monitor</p>
                  </div>
                  <div className="ml-auto w-3 h-3 bg-green-400 rounded-full animate-pulse" />
                </div>
                
                <div className="space-y-4 font-mono text-sm">
                  {[
                    { label: "Data_at_Rest", value: "ENCRYPTED", status: "active" },
                    { label: "Data_in_Transit", value: "TLS 1.3", status: "active" },
                    { label: "Access_Logs", value: "IMMUTABLE", status: "active" },
                    { label: "Key_Rotation", value: "AUTOMATIC", status: "active" }
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                      <span className="text-white/70">{item.label}</span>
                      <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <ROICalculator />

      {/* Pricing */}
      <section id="pricing" className="py-16 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/10 to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[150px] md:w-[500px] md:h-[250px] lg:w-[800px] lg:h-[400px] bg-primary/5 rounded-full blur-[80px] md:blur-[120px] lg:blur-[150px]" />
        
        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-6">
              Pricing
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gradient-premium">
              Simple, transparent pricing
            </h2>
            <p className="text-white/60 text-xl max-w-2xl mx-auto">
              Pass through costs to your clients as a research expense. Start free, upgrade anytime.
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 mb-16">
            <span className={`text-sm font-semibold ${!isAnnual ? 'text-white' : 'text-white/50'}`}>Monthly</span>
            <Switch 
              checked={isAnnual} 
              onCheckedChange={setIsAnnual}
              data-testid="switch-billing-interval"
              className="data-[state=checked]:bg-primary"
            />
            <span className={`text-sm font-semibold ${isAnnual ? 'text-white' : 'text-white/50'}`}>Annual</span>
            {isAnnual && (
              <span className="bg-gradient-to-r from-green-500 to-emerald-400 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                Save 2 months
              </span>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Solo */}
            <div className="glass-card rounded-3xl p-8 hover-lift transition-all duration-500 relative group" data-testid="card-plan-solo">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <h3 className="font-serif text-2xl font-bold text-white mb-4">Solo</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-5xl font-bold text-gradient-gold">
                    ${isAnnual ? (PLANS.solo.pricing.annual! / 12).toFixed(0) : PLANS.solo.pricing.monthly}
                  </span>
                  <span className="text-white/50">/mo</span>
                </div>
                {isAnnual && (
                  <p className="text-green-400 text-sm mb-6">Billed ${PLANS.solo.pricing.annual?.toLocaleString()}/year</p>
                )}
                <p className="text-white/60 text-sm mb-8 min-h-[48px]">{PLANS.solo.description}</p>
                <Button variant="outline" className="w-full mb-8 h-12 border-white/20 hover:bg-white/10 hover:border-primary/50 font-semibold" onClick={() => window.location.href = "/api/login"} data-testid="button-start-solo">
                  Start Free Trial
                </Button>
                <ul className="space-y-4 text-sm">
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-primary flex-shrink-0" /> {PLANS.solo.activeMatterLimit} Active Matters</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Unlimited uploads per matter</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Standard processing</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Email support</li>
                </ul>
              </div>
            </div>

            {/* Firm (Highlighted) */}
            <div className="relative z-10" data-testid="card-plan-firm">
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-amber-400 to-primary rounded-[2rem] blur-lg opacity-50" />
              
              <div className="glass-card rounded-3xl p-8 relative bg-gradient-to-b from-primary/10 to-transparent border-2 border-primary/50">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-amber-400 text-primary-foreground text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider shadow-lg">
                  Most Popular
                </div>
                <h3 className="font-serif text-2xl font-bold text-white mb-4 mt-2">Firm</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-5xl font-bold text-gradient-gold">
                    ${isAnnual ? (PLANS.firm.pricing.annual! / 12).toFixed(0) : PLANS.firm.pricing.monthly}
                  </span>
                  <span className="text-white/50">/mo</span>
                </div>
                {isAnnual && (
                  <p className="text-green-400 text-sm mb-6">Billed ${PLANS.firm.pricing.annual?.toLocaleString()}/year</p>
                )}
                <p className="text-white/60 text-sm mb-8 min-h-[48px]">{PLANS.firm.description}</p>
                <Button className="w-full mb-8 h-12 bg-gradient-to-r from-primary to-amber-500 text-primary-foreground hover:from-primary/90 hover:to-amber-500/90 font-bold shadow-[0_0_30px_rgba(234,179,8,0.3)]" onClick={() => window.location.href = "/api/login"} data-testid="button-start-firm">
                  Start Free Trial
                </Button>
                <ul className="space-y-4 text-sm">
                  <li className="flex gap-3 text-white"><Check className="w-5 h-5 text-primary flex-shrink-0" /> {PLANS.firm.activeMatterLimit} Active Matters</li>
                  <li className="flex gap-3 text-white"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Up to {PLANS.firm.features.teamSeats} team seats</li>
                  <li className="flex gap-3 text-white"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Priority processing</li>
                  <li className="flex gap-3 text-white"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Contradiction flags</li>
                  <li className="flex gap-3 text-white"><Check className="w-5 h-5 text-primary flex-shrink-0" /> Deposition digest</li>
                </ul>
              </div>
            </div>

            {/* Firm Plus */}
            <div className="glass-card rounded-3xl p-8 hover-lift transition-all duration-500 relative group" data-testid="card-plan-firmplus">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <h3 className="font-serif text-2xl font-bold text-white mb-4">Firm Plus</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-5xl font-bold text-gradient-gold">
                    ${(PLANS.firmplus.pricing.annual! / 12).toFixed(0)}
                  </span>
                  <span className="text-white/50">/mo</span>
                </div>
                <p className="text-white/50 text-sm mb-6">Billed ${PLANS.firmplus.pricing.annual?.toLocaleString()}/year</p>
                <p className="text-white/60 text-sm mb-8 min-h-[48px]">{PLANS.firmplus.description}</p>
                <Button variant="outline" className="w-full mb-8 h-12 border-white/20 hover:bg-white/10 hover:border-blue-400/50 font-semibold" onClick={() => window.location.href = "/api/login"} data-testid="button-start-firmplus">
                  Start Free Trial
                </Button>
                <ul className="space-y-4 text-sm">
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-blue-400 flex-shrink-0" /> Unlimited active matters</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-blue-400 flex-shrink-0" /> Unlimited team seats</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-blue-400 flex-shrink-0" /> Attorney-Ready Packet export</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-blue-400 flex-shrink-0" /> Audit logs & retention controls</li>
                  <li className="flex gap-3 text-white/70"><Check className="w-5 h-5 text-blue-400 flex-shrink-0" /> Priority processing</li>
                </ul>
              </div>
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
      <section className="py-16 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background to-card/20" />
        
        <div className="container mx-auto px-6 max-w-4xl relative">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs font-bold tracking-widest uppercase mb-6">
              FAQ
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-gradient-premium">
              Frequently Asked Questions
            </h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full space-y-4">
            {[
              {
                q: "Is my data used to train your AI models?",
                a: "No. We maintain strict data isolation. Your documents are processed in a private tenant and are never used to train our base models. Your data remains yours."
              },
              {
                q: "Can I verify the AI's summaries?",
                a: "Absolutely. Every claim produced by CaseBrief AI includes an inline citation. Clicking the citation opens the original document and highlights the exact source text, so you can verify accuracy instantly."
              },
              {
                q: "What file types do you support?",
                a: "We support PDF (including scanned/OCR), Microsoft Word (DOCX), TXT, and MSG/EML email files. We also support audio/video transcriptions for depositions."
              }
            ].map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="glass-card rounded-2xl px-6 border-0">
                <AccordionTrigger className="text-white hover:text-primary hover:no-underline text-lg font-medium py-6">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-white/60 text-base leading-relaxed pb-6">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="py-16 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-card/20 via-background to-background" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[150px] h-[150px] md:w-[250px] md:h-[250px] lg:w-[400px] lg:h-[400px] bg-primary/5 rounded-full blur-[60px] md:blur-[100px] lg:blur-[150px]" />
        <div className="absolute right-0 bottom-0 w-[100px] h-[100px] md:w-[200px] md:h-[200px] lg:w-[300px] lg:h-[300px] bg-blue-500/5 rounded-full blur-[50px] md:blur-[80px] lg:blur-[100px]" />
        
        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-6">
              Testimonials
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-gradient-premium">
              What Early Users Are Saying
            </h2>
            <p className="text-white/60 text-lg">Feedback from our beta program participants</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                quote: "CaseBrief AI cut our hearing prep time in half. The citation links are a game-changer for verifying facts quickly.",
                author: "Family Law Attorney",
                role: "Solo Practice, Texas",
                color: "from-primary to-amber-400"
              },
              {
                quote: "Finally, an AI tool that understands legal documents. The timeline feature alone is worth the subscription.",
                author: "Litigation Paralegal",
                role: "Mid-size Firm, California",
                color: "from-blue-500 to-cyan-400"
              },
              {
                quote: "We evaluated 5 legal AI tools. CaseBrief was the only one that cited sources properly. That's non-negotiable for us.",
                author: "Managing Partner",
                role: "Civil Litigation Firm, Florida",
                color: "from-green-500 to-emerald-400"
              }
            ].map((testimonial, i) => (
              <div key={i} className="glass-card rounded-3xl p-8 relative hover-lift transition-all duration-500 group" data-testid={`testimonial-${i}`}>
                {/* Decorative quote icon */}
                <div className={`absolute -top-4 -left-2 w-12 h-12 rounded-xl bg-gradient-to-br ${testimonial.color} flex items-center justify-center shadow-lg`}>
                  <Quote className="w-5 h-5 text-white" />
                </div>
                
                <div className="flex gap-1 mb-6 mt-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                
                <p className="text-white/80 mb-8 leading-relaxed text-lg">
                  "{testimonial.quote}"
                </p>
                
                <div className="pt-6 border-t border-white/10">
                  <p className="font-bold text-white text-lg">{testimonial.author}</p>
                  <p className="text-white/50">{testimonial.role}</p>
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
