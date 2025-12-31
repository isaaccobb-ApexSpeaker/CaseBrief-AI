import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Users, Building, Scale, ArrowRight, Gavel, FileWarning } from "lucide-react";
import { contradictions, keyPeople, Entity } from "@/lib/mockData";

export function AnalysisView() {
  const getIconForType = (type: Entity['type']) => {
    switch (type) {
      case 'Person': return Users;
      case 'Organization': return Building;
      case 'Judge': return Gavel;
      case 'Attorney': return Scale;
      default: return Users;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      <div className="space-y-6">
        {/* Contradictions Section */}
        <Card className="border-red-500/30 bg-red-500/5 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Detected Contradictions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contradictions.map((c) => (
              <div key={c.id} className="p-4 rounded-lg bg-background/60 border border-red-500/20 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-foreground">{c.title}</h4>
                  <Badge variant="outline" className="border-red-500/50 text-red-500 bg-red-500/10">
                    {c.severity} Severity
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{c.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-muted/50 border border-border">
                    <span className="font-semibold text-primary block mb-1">Source A</span>
                    {c.sourceA}
                  </div>
                  <div className="p-2 rounded bg-muted/50 border border-border">
                    <span className="font-semibold text-primary block mb-1">Source B</span>
                    {c.sourceB}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Missing Documents Risk */}
        <Alert className="bg-yellow-500/10 border-yellow-500/20">
          <FileWarning className="w-4 h-4 text-yellow-500" />
          <AlertTitle className="text-yellow-500 font-semibold">Critical Documents Missing</AlertTitle>
          <AlertDescription className="text-yellow-500/80 text-sm mt-1">
            Analysis suggests 3 key documents are missing which may impact the "Income Discrepancy" claim. See "Actions" tab to request them.
          </AlertDescription>
        </Alert>
      </div>

      <div className="space-y-6">
        {/* Entity Extraction */}
        <Card className="border-border bg-card h-full">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Extracted Entities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {keyPeople.map((person) => {
                const Icon = getIconForType(person.type);
                return (
                  <div key={person.id} className="flex items-center justify-between p-3 rounded-md hover:bg-muted/30 border border-transparent hover:border-border transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-medium text-foreground">{person.name}</h5>
                        <p className="text-xs text-muted-foreground">{person.role} • {person.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                        {person.mentions} mentions
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 p-4 rounded-lg bg-secondary/30 border border-border text-center">
              <p className="text-sm text-muted-foreground mb-2">Want to map relationships?</p>
              <span className="text-xs font-medium text-primary cursor-pointer hover:underline flex items-center justify-center gap-1">
                View Knowledge Graph <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
