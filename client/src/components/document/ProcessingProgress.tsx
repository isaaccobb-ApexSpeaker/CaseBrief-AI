import { useDocumentProgress } from "@/hooks/use-document-progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";

export function ProcessingProgress() {
  const { progress, isConnected } = useDocumentProgress();

  const progressEntries = Object.entries(progress);

  if (progressEntries.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">
          Processing Documents
        </h3>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-muted-foreground">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {progressEntries.map(([documentId, update]) => (
        <Card key={documentId} className="border-border/50 bg-card/50">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {update.status === "queued" && (
                  <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                )}
                {update.status === "processing" && (
                  <Loader2 className="w-4 h-4 text-primary animate-spin flex-shrink-0" />
                )}
                {update.status === "completed" && (
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                )}
                {update.status === "failed" && (
                  <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                )}
                <CardTitle className="text-sm font-medium truncate">
                  {update.message || "Processing..."}
                </CardTitle>
              </div>
              
              <Badge
                variant={
                  update.status === "completed"
                    ? "default"
                    : update.status === "failed"
                    ? "destructive"
                    : "secondary"
                }
                className="flex-shrink-0"
              >
                {update.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{update.progress}%</span>
                {update.estimatedTimeRemaining && update.status === "processing" && (
                  <span>~{update.estimatedTimeRemaining}s remaining</span>
                )}
              </div>
              <Progress value={update.progress} className="h-2" />
            </div>

            {update.error && (
              <div className="flex items-start gap-2 p-2 rounded-md bg-destructive/10 border border-destructive/20">
                <AlertCircle className="w-3 h-3 text-destructive mt-0.5 flex-shrink-0" />
                <p className="text-xs text-destructive">{update.error}</p>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Job ID: {update.jobId.slice(0, 8)}...
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
