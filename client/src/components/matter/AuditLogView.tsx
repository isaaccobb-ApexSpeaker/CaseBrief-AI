import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { auditLog } from "@/lib/verificationData";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileClock, User, Shield, Hash } from "lucide-react";

export function AuditLogView() {
  return (
    <Card className="border-border bg-card h-full flex flex-col">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Chain of Custody Audit Log
        </CardTitle>
        <CardDescription>Immutable record of all actions, uploads, and generations.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 p-0">
        <ScrollArea className="h-full px-6 pb-6">
          <div className="relative border-l border-border ml-4 space-y-8 py-4">
            {auditLog.map((log) => (
              <div key={log.id} className="pl-6 relative group">
                <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-muted-foreground/30 group-hover:bg-primary transition-colors" />
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                    <FileClock className="w-3 h-3" />
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                  
                  <div className="flex items-center gap-2">
                     <h4 className="font-semibold text-sm text-foreground">{log.action} Action</h4>
                     <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground flex items-center gap-1">
                        <User className="w-3 h-3" /> {log.user}
                     </span>
                  </div>
                  
                  <p className="text-sm text-muted-foreground">{log.details}</p>
                  
                  {log.hash && (
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground/50 truncate max-w-md flex items-center gap-1 bg-muted/10 p-1 rounded w-fit">
                          <Hash className="w-3 h-3" />
                          {log.hash}
                      </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
