import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { integrations } from "@/lib/enhancedMockData";
import { Shield, Database, Users, Plug, Cloud, HardDrive, Check, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Settings() {
  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Settings & Administration</h1>
            <p className="text-muted-foreground mt-1">Manage organization preferences, integrations, and security policies.</p>
        </div>

        <Tabs defaultValue="general" className="w-full">
            <TabsList className="w-full justify-start border-b border-border bg-transparent p-0 rounded-none h-12">
                <TabsTrigger value="general" className="px-6 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary">General</TabsTrigger>
                <TabsTrigger value="integrations" className="px-6 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary">Integrations</TabsTrigger>
                <TabsTrigger value="team" className="px-6 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary">Team & Roles</TabsTrigger>
                <TabsTrigger value="security" className="px-6 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary">Security & Data</TabsTrigger>
            </TabsList>

            <div className="mt-8">
                {/* General Tab */}
                <TabsContent value="general" className="space-y-6">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle>Organization Profile</CardTitle>
                            <CardDescription>Update your firm's details and branding.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Firm Name</Label>
                                <div className="p-2 border border-border rounded bg-muted/50">Smith & Associates LLP</div>
                            </div>
                            <div className="grid gap-2">
                                <Label>Practice Areas</Label>
                                <div className="flex gap-2">
                                    <Badge variant="outline">Family Law</Badge>
                                    <Badge variant="outline">Civil Litigation</Badge>
                                    <Badge className="cursor-pointer bg-primary text-primary-foreground">+ Add</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Integrations Tab */}
                <TabsContent value="integrations" className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        {integrations.map((int) => (
                            <Card key={int.id} className="bg-card border-border">
                                <CardContent className="p-6 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                                            <Plug className="w-6 h-6 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold">{int.name}</h4>
                                            <p className="text-xs text-muted-foreground">{int.type}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        {int.status === 'Connected' ? (
                                            <Button variant="outline" size="sm" className="border-green-500/30 text-green-500 hover:bg-green-500/10 gap-2">
                                                <Check className="w-3 h-3" /> Connected
                                            </Button>
                                        ) : (
                                            <Button size="sm" variant="secondary">Connect</Button>
                                        )}
                                        {int.lastSync && <p className="text-[10px] text-muted-foreground mt-1">Synced {int.lastSync}</p>}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                {/* Team Tab */}
                <TabsContent value="team" className="space-y-6">
                     <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle>User Management</CardTitle>
                            <CardDescription>Manage access and roles for your firm.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[
                                    { name: "John Doe", role: "Owner", email: "john@firm.com" },
                                    { name: "Jane Smith", role: "Attorney", email: "jane@firm.com" },
                                    { name: "Mike Ross", role: "Paralegal", email: "mike@firm.com" },
                                ].map((user, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 border border-border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{user.name}</p>
                                                <p className="text-xs text-muted-foreground">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Select defaultValue={user.role}>
                                                <SelectTrigger className="w-[120px]">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Owner">Owner</SelectItem>
                                                    <SelectItem value="Attorney">Attorney</SelectItem>
                                                    <SelectItem value="Paralegal">Paralegal</SelectItem>
                                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">Remove</Button>
                                        </div>
                                    </div>
                                ))}
                                <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80">Invite New Member</Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> Data Retention & Compliance</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Label className="text-base">Data Retention Policy</Label>
                                    <p className="text-sm text-muted-foreground">Automatically delete closed matters after a set period.</p>
                                </div>
                                <Select defaultValue="90">
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="30">30 Days</SelectItem>
                                        <SelectItem value="90">90 Days</SelectItem>
                                        <SelectItem value="365">1 Year</SelectItem>
                                        <SelectItem value="forever">Indefinite</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Separator />
                             <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Label className="text-base">Export All Data</Label>
                                    <p className="text-sm text-muted-foreground">Download a complete archive of all matters and documents.</p>
                                </div>
                                <Button variant="outline" className="gap-2">
                                    <HardDrive className="w-4 h-4" /> Request Archive
                                </Button>
                            </div>
                            <Separator />
                            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <AlertCircle className="w-5 h-5 text-destructive" />
                                    <div>
                                        <h5 className="font-bold text-destructive text-sm">Delete Workspace</h5>
                                        <p className="text-xs text-destructive/80">Permanently remove all data and cancel subscription.</p>
                                    </div>
                                </div>
                                <Button variant="destructive" size="sm">Delete</Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}
