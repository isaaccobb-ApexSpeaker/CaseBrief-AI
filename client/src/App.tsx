import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import MattersList from "@/pages/MattersList";
import MatterDetail from "@/pages/MatterDetail";
import Settings from "@/pages/Settings";
import CitationDemo from "@/pages/CitationDemo";
import Security from "@/pages/Security";
import Blog from "@/pages/Blog";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/not-found";
import ReporterPortal from "@/pages/ReporterPortal";
import DocumentsDemo from "@/pages/DocumentsDemo";

function Router() {
  useAnalytics();
  
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/matters" component={MattersList} />
      <Route path="/matter/:id" component={MatterDetail} />
      <Route path="/settings" component={Settings} />
      <Route path="/citation-demo" component={CitationDemo} />
      <Route path="/security" component={Security} />
      <Route path="/blog" component={Blog} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/contact" component={Contact} />
      <Route path="/reporter" component={ReporterPortal} />
      <Route path="/documents" component={DocumentsDemo} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing Google Analytics Measurement ID');
    } else {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
