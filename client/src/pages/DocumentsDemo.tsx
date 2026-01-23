import { useLocation } from "wouter";
import { useEffect } from "react";

export default function DocumentsDemo() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    setLocation("/citation-demo");
  }, [setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Redirecting to demo...</p>
      </div>
    </div>
  );
}
