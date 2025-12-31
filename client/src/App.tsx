import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import MattersList from "@/pages/MattersList";
import MatterDetail from "@/pages/MatterDetail";
import Settings from "@/pages/Settings";
import CitationDemo from "@/pages/CitationDemo";
import Security from "@/pages/Security";
import Blog from "@/pages/Blog";
import NotFound from "@/pages/not-found";

function Router() {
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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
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
