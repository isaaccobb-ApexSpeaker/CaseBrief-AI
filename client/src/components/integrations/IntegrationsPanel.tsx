import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { 
  Scale, 
  Briefcase, 
  Cloud, 
  HardDrive, 
  Mail, 
  Check, 
  X, 
  Loader2, 
  ExternalLink,
  RefreshCw,
  Copy,
  AlertCircle
} from "lucide-react";

interface ConnectorInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  authType: string;
  enabled: boolean;
  docsUrl?: string;
  status: "disconnected" | "pending" | "connected" | "error";
  accountName?: string;
  accountEmail?: string;
  connectedAt?: string;
  lastSyncAt?: string;
  error?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Scale,
  Briefcase,
  Cloud,
  HardDrive,
  Mail,
};

const categoryLabels: Record<string, string> = {
  practice_management: "Practice Management",
  cloud_storage: "Cloud Storage",
  communication: "Communication",
};

export function IntegrationsPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: connectors = [], isLoading } = useQuery<ConnectorInfo[]>({
    queryKey: ["/api/connectors"],
    queryFn: async () => {
      const res = await fetch("/api/connectors", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch connectors");
      return res.json();
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (type: string) => {
      const res = await fetch(`/api/connectors/${type}/auth-url`, { 
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to get auth URL");
      const { authUrl } = await res.json();
      
      window.location.href = authUrl;
    },
    onError: (error: Error) => {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (type: string) => {
      const res = await fetch(`/api/connectors/${type}/disconnect`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to disconnect");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connectors"] });
      toast({
        title: "Disconnected",
        description: "Integration has been disconnected.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Disconnect Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredConnectors = activeCategory === "all" 
    ? connectors 
    : connectors.filter(c => c.category === activeCategory);

  const categories = ["all", ...Array.from(new Set(connectors.map(c => c.category)))];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold">Integrations</h2>
        <p className="text-muted-foreground">
          Connect external services to import documents and sync case data.
        </p>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {categories.filter(c => c !== "all").map(category => (
            <TabsTrigger key={category} value={category}>
              {categoryLabels[category] || category}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredConnectors.map((connector) => (
              <ConnectorCard
                key={connector.id}
                connector={connector}
                onConnect={() => connectMutation.mutate(connector.id)}
                onDisconnect={() => disconnectMutation.mutate(connector.id)}
                isConnecting={connectMutation.isPending}
                isDisconnecting={disconnectMutation.isPending}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Development Note</AlertTitle>
        <AlertDescription>
          These integrations are currently in development mode with placeholder implementations.
          OAuth flows and actual data sync are not yet functional.
        </AlertDescription>
      </Alert>
    </div>
  );
}

interface ConnectorCardProps {
  connector: ConnectorInfo;
  onConnect: () => void;
  onDisconnect: () => void;
  isConnecting: boolean;
  isDisconnecting: boolean;
}

function ConnectorCard({ 
  connector, 
  onConnect, 
  onDisconnect,
  isConnecting,
  isDisconnecting 
}: ConnectorCardProps) {
  const Icon = iconMap[connector.icon] || Cloud;
  const isConnected = connector.status === "connected";
  const hasError = connector.status === "error";

  return (
    <Card className={`border-border ${isConnected ? "border-green-500/30" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isConnected ? "bg-green-500/10" : "bg-muted"}`}>
              <Icon className={`w-5 h-5 ${isConnected ? "text-green-500" : "text-muted-foreground"}`} />
            </div>
            <div>
              <CardTitle className="text-lg">{connector.name}</CardTitle>
              <Badge 
                variant={isConnected ? "default" : hasError ? "destructive" : "secondary"}
                className="mt-1"
              >
                {connector.status === "connected" && <Check className="w-3 h-3 mr-1" />}
                {connector.status === "error" && <X className="w-3 h-3 mr-1" />}
                {connector.status.charAt(0).toUpperCase() + connector.status.slice(1)}
              </Badge>
            </div>
          </div>
          {connector.docsUrl && (
            <a
              href={connector.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <CardDescription>{connector.description}</CardDescription>
        
        {isConnected && connector.accountEmail && (
          <div className="text-sm space-y-1 p-3 rounded-lg bg-muted/50">
            <p className="font-medium">{connector.accountName}</p>
            <p className="text-muted-foreground">{connector.accountEmail}</p>
            {connector.lastSyncAt && (
              <p className="text-xs text-muted-foreground">
                Last sync: {new Date(connector.lastSyncAt).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {connector.id === "email" && isConnected && (
          <EmailForwardingInfo 
            email={connector.accountEmail || "case-xxxxx@ingest.casebrief.ai"} 
          />
        )}

        {hasError && connector.error && (
          <Alert variant="destructive" className="py-2">
            <AlertDescription className="text-xs">
              {connector.error}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2">
          {isConnected ? (
            <>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onDisconnect}
                disabled={isDisconnecting}
                data-testid={`button-disconnect-${connector.id}`}
              >
                {isDisconnecting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <X className="w-4 h-4 mr-2" />
                )}
                Disconnect
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid={`button-sync-${connector.id}`}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="w-full"
              onClick={onConnect}
              disabled={isConnecting || !connector.enabled}
              data-testid={`button-connect-${connector.id}`}
            >
              {isConnecting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Connect {connector.name}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EmailForwardingInfo({ email }: { email: string }) {
  const { toast } = useToast();

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    toast({
      title: "Copied!",
      description: "Forwarding email copied to clipboard.",
    });
  };

  return (
    <div className="space-y-2 p-3 rounded-lg bg-muted/50">
      <p className="text-xs text-muted-foreground">
        Forward emails with case documents to:
      </p>
      <div className="flex items-center gap-2">
        <code className="flex-1 text-xs bg-background px-2 py-1 rounded border border-border truncate">
          {email}
        </code>
        <Button
          variant="ghost"
          size="sm"
          onClick={copyEmail}
          data-testid="button-copy-email"
        >
          <Copy className="w-4 h-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Include the matter name in the subject line for automatic matching.
      </p>
    </div>
  );
}
