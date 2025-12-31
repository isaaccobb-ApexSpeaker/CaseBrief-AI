import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield,
  Lock,
  Key,
  Monitor,
  Download,
  Network,
  Clock,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Ban,
  Check,
  AlertCircle,
  Info,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

type SecuritySettings = {
  id: string;
  organizationId: string;
  doNotTrainOnData: boolean;
  enforceIpAllowlist: boolean;
  sessionTimeoutMinutes: number;
  requireMfaForAdmins: boolean;
  maxConcurrentSessions: number;
  downloadWatermark: boolean;
  auditLogRetentionDays: number;
  updatedAt: string;
};

type SessionLog = {
  id: string;
  userId: string;
  sessionToken: string;
  ipAddress: string;
  userAgent: string;
  location: string;
  status: string;
  createdAt: string;
  lastActivityAt: string;
};

type DownloadLogEntry = {
  id: string;
  userId: string;
  resourceType: string;
  resourceName: string;
  fileFormat: string;
  timestamp: string;
  ipAddress: string;
};

type IpAllowlistEntry = {
  id: string;
  ipAddress: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  expiresAt: string | null;
};

export function SecurityPanel() {
  const queryClient = useQueryClient();
  const [newIp, setNewIp] = useState("");
  const [newIpDescription, setNewIpDescription] = useState("");
  const [ipDialogOpen, setIpDialogOpen] = useState(false);

  const { data: settings, isLoading: settingsLoading } = useQuery<SecuritySettings>({
    queryKey: ["/api/security/settings"],
  });

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<SessionLog[]>({
    queryKey: ["/api/security/sessions"],
  });

  const { data: downloadLogs = [], isLoading: logsLoading } = useQuery<DownloadLogEntry[]>({
    queryKey: ["/api/security/download-logs"],
  });

  const { data: ipAllowlist = [], isLoading: ipLoading } = useQuery<IpAllowlistEntry[]>({
    queryKey: ["/api/security/ip-allowlist"],
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (updates: Partial<SecuritySettings>) =>
      apiRequest("PUT", "/api/security/settings", updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/settings"] });
    },
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      apiRequest("POST", `/api/security/sessions/${sessionId}/revoke`, { reason: "Manually revoked" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/sessions"] });
    },
  });

  const addIpMutation = useMutation({
    mutationFn: (data: { ipAddress: string; description: string }) =>
      apiRequest("POST", "/api/security/ip-allowlist", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/ip-allowlist"] });
      setNewIp("");
      setNewIpDescription("");
      setIpDialogOpen(false);
    },
  });

  const removeIpMutation = useMutation({
    mutationFn: (entryId: string) =>
      apiRequest("DELETE", `/api/security/ip-allowlist/${entryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/ip-allowlist"] });
    },
  });

  const handleSettingChange = (key: keyof SecuritySettings, value: any) => {
    updateSettingsMutation.mutate({ [key]: value });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const activeSessions = sessions.filter((s) => s.status === "active");

  return (
    <div className="space-y-6">
      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="settings" className="gap-2" data-testid="tab-security-settings">
            <Shield className="w-4 h-4" /> Settings
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-2" data-testid="tab-sessions">
            <Monitor className="w-4 h-4" /> Sessions
          </TabsTrigger>
          <TabsTrigger value="downloads" className="gap-2" data-testid="tab-downloads">
            <Download className="w-4 h-4" /> Download Logs
          </TabsTrigger>
          <TabsTrigger value="ip-allowlist" className="gap-2" data-testid="tab-ip-allowlist">
            <Network className="w-4 h-4" /> IP Allowlist
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-6 space-y-6">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                AI Data Training Controls
              </CardTitle>
              <CardDescription>
                Control how your data is used by AI systems
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base font-medium">Do Not Train on My Data</Label>
                  <p className="text-sm text-muted-foreground">
                    Opt out of having your documents used to train AI models. Your data remains
                    private and is never used for model improvement.
                  </p>
                </div>
                <Switch
                  checked={settings?.doNotTrainOnData ?? true}
                  onCheckedChange={(checked) => handleSettingChange("doNotTrainOnData", checked)}
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                  data-testid="switch-do-not-train"
                />
              </div>

              {settings?.doNotTrainOnData && (
                <Alert className="bg-green-500/10 border-green-500/30">
                  <Check className="w-4 h-4 text-green-500" />
                  <AlertDescription className="text-green-700 dark:text-green-400">
                    Your data is protected. None of your documents or case information will be used
                    to train AI models.
                  </AlertDescription>
                </Alert>
              )}

              <div className="pt-4 border-t">
                <a
                  href="/security"
                  target="_blank"
                  className="text-primary hover:underline flex items-center gap-1 text-sm"
                  data-testid="link-security-policy"
                >
                  View our full Security & Privacy Policy <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Session Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Session Timeout</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically log out inactive users after this period
                  </p>
                </div>
                <Select
                  value={String(settings?.sessionTimeoutMinutes ?? 480)}
                  onValueChange={(value) =>
                    handleSettingChange("sessionTimeoutMinutes", parseInt(value))
                  }
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                >
                  <SelectTrigger className="w-[180px]" data-testid="select-session-timeout">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="240">4 hours</SelectItem>
                    <SelectItem value="480">8 hours</SelectItem>
                    <SelectItem value="1440">24 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Max Concurrent Sessions</Label>
                  <p className="text-sm text-muted-foreground">
                    Maximum number of simultaneous logins per user
                  </p>
                </div>
                <Select
                  value={String(settings?.maxConcurrentSessions ?? 5)}
                  onValueChange={(value) =>
                    handleSettingChange("maxConcurrentSessions", parseInt(value))
                  }
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                >
                  <SelectTrigger className="w-[180px]" data-testid="select-max-sessions">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 session</SelectItem>
                    <SelectItem value="3">3 sessions</SelectItem>
                    <SelectItem value="5">5 sessions</SelectItem>
                    <SelectItem value="10">10 sessions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5 text-primary" />
                Access Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Enforce IP Allowlist</Label>
                  <p className="text-sm text-muted-foreground">
                    Only allow access from approved IP addresses
                  </p>
                </div>
                <Switch
                  checked={settings?.enforceIpAllowlist ?? false}
                  onCheckedChange={(checked) => handleSettingChange("enforceIpAllowlist", checked)}
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                  data-testid="switch-enforce-ip"
                />
              </div>

              {settings?.enforceIpAllowlist && (
                <Alert className="bg-amber-500/10 border-amber-500/30">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <AlertDescription className="text-amber-700 dark:text-amber-400">
                    IP allowlist is enabled. Make sure your current IP is on the list before
                    saving.
                  </AlertDescription>
                </Alert>
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Download Watermarking</Label>
                  <p className="text-sm text-muted-foreground">
                    Add user identification to downloaded documents
                  </p>
                </div>
                <Switch
                  checked={settings?.downloadWatermark ?? false}
                  onCheckedChange={(checked) => handleSettingChange("downloadWatermark", checked)}
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                  data-testid="switch-watermark"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base">Audit Log Retention</Label>
                  <p className="text-sm text-muted-foreground">
                    How long to keep security and access logs
                  </p>
                </div>
                <Select
                  value={String(settings?.auditLogRetentionDays ?? 365)}
                  onValueChange={(value) =>
                    handleSettingChange("auditLogRetentionDays", parseInt(value))
                  }
                  disabled={settingsLoading || updateSettingsMutation.isPending}
                >
                  <SelectTrigger className="w-[180px]" data-testid="select-audit-retention">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="180">6 months</SelectItem>
                    <SelectItem value="365">1 year</SelectItem>
                    <SelectItem value="730">2 years</SelectItem>
                    <SelectItem value="1825">5 years</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-primary" />
                  Active Sessions
                </span>
                <Badge variant="outline">{activeSessions.length} active</Badge>
              </CardTitle>
              <CardDescription>
                View and manage active login sessions across your organization
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sessionsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Monitor className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No session data available</p>
                  <p className="text-sm">Sessions will appear here as users log in</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device / Location</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => (
                      <TableRow key={session.id} data-testid={`row-session-${session.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Monitor className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-sm">
                                {session.userAgent?.includes("Chrome")
                                  ? "Chrome"
                                  : session.userAgent?.includes("Firefox")
                                  ? "Firefox"
                                  : session.userAgent?.includes("Safari")
                                  ? "Safari"
                                  : "Unknown Browser"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {session.location || "Unknown location"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{session.ipAddress}</TableCell>
                        <TableCell>{formatDate(session.lastActivityAt)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={session.status === "active" ? "default" : "secondary"}
                            className={
                              session.status === "active"
                                ? "bg-green-500/20 text-green-700"
                                : session.status === "revoked"
                                ? "bg-red-500/20 text-red-700"
                                : ""
                            }
                          >
                            {session.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {session.status === "active" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => revokeSessionMutation.mutate(session.id)}
                              disabled={revokeSessionMutation.isPending}
                              data-testid={`button-revoke-${session.id}`}
                            >
                              <Ban className="w-4 h-4 mr-1" />
                              Revoke
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="downloads" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5 text-primary" />
                Download Audit Log
              </CardTitle>
              <CardDescription>
                Track all document downloads and exports from your organization
              </CardDescription>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : downloadLogs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Download className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No downloads recorded yet</p>
                  <p className="text-sm">Downloads will be tracked here automatically</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resource</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {downloadLogs.map((log) => (
                      <TableRow key={log.id} data-testid={`row-download-${log.id}`}>
                        <TableCell className="font-medium">{log.resourceName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.resourceType}</Badge>
                        </TableCell>
                        <TableCell className="uppercase text-sm">{log.fileFormat}</TableCell>
                        <TableCell className="font-mono text-sm">{log.ipAddress}</TableCell>
                        <TableCell>{formatDate(log.timestamp)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ip-allowlist" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-primary" />
                  IP Allowlist
                </span>
                <Dialog open={ipDialogOpen} onOpenChange={setIpDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2" data-testid="button-add-ip">
                      <Plus className="w-4 h-4" /> Add IP
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add IP Address</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>IP Address or CIDR Range</Label>
                        <Input
                          placeholder="192.168.1.1 or 10.0.0.0/24"
                          value={newIp}
                          onChange={(e) => setNewIp(e.target.value)}
                          data-testid="input-new-ip"
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter a single IP or CIDR range (e.g., 192.168.1.0/24)
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Description (optional)</Label>
                        <Input
                          placeholder="e.g., Main Office, VPN"
                          value={newIpDescription}
                          onChange={(e) => setNewIpDescription(e.target.value)}
                          data-testid="input-ip-description"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIpDialogOpen(false)}
                        data-testid="button-cancel-ip"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() =>
                          addIpMutation.mutate({
                            ipAddress: newIp,
                            description: newIpDescription,
                          })
                        }
                        disabled={!newIp || addIpMutation.isPending}
                        data-testid="button-save-ip"
                      >
                        {addIpMutation.isPending ? "Adding..." : "Add IP"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardTitle>
              <CardDescription>
                Restrict access to your organization from specific IP addresses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!settings?.enforceIpAllowlist && (
                <Alert className="mb-4 bg-muted/50">
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    IP allowlist is not enforced. Enable "Enforce IP Allowlist" in Settings to
                    restrict access.
                  </AlertDescription>
                </Alert>
              )}

              {ipLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : ipAllowlist.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Network className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No IP addresses in allowlist</p>
                  <p className="text-sm">Add trusted IP addresses to restrict access</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Added</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ipAllowlist.map((entry) => (
                      <TableRow key={entry.id} data-testid={`row-ip-${entry.id}`}>
                        <TableCell className="font-mono">{entry.ipAddress}</TableCell>
                        <TableCell>{entry.description || "-"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={entry.isActive ? "default" : "secondary"}
                            className={entry.isActive ? "bg-green-500/20 text-green-700" : ""}
                          >
                            {entry.isActive ? "Active" : "Disabled"}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(entry.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => removeIpMutation.mutate(entry.id)}
                            disabled={removeIpMutation.isPending}
                            data-testid={`button-remove-ip-${entry.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
