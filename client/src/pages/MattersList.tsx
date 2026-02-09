import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Loader2, Briefcase } from "lucide-react";
import { Link } from "wouter";
import { NewMatterDialog } from "@/components/matters/NewMatterDialog";
import { useQuery } from "@tanstack/react-query";
import type { Matter } from "@shared/schema";

const practiceAreaLabels: Record<string, string> = {
  family_law: "Family Law",
  personal_injury: "Personal Injury",
  employment_law: "Employment Law",
  criminal_defense: "Criminal Defense",
  civil_litigation: "Civil Litigation",
  estate_planning: "Estate Planning",
};

export default function MattersList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [newMatterOpen, setNewMatterOpen] = useState(false);

  const { data: matters = [], isLoading } = useQuery<Matter[]>({
    queryKey: ["/api/matters"],
    queryFn: async () => {
      const res = await fetch("/api/matters", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch matters");
      return res.json();
    },
  });

  const filteredMatters = matters.filter(m =>
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.client.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout>
      <NewMatterDialog open={newMatterOpen} onOpenChange={setNewMatterOpen} />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-foreground" data-testid="text-matters-title">Matters</h1>
            <p className="text-muted-foreground mt-1">Manage your cases and access automated summaries.</p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-lg shadow-primary/20"
            onClick={() => setNewMatterOpen(true)}
            data-testid="button-new-matter"
          >
            <Plus className="w-4 h-4 mr-2" /> New Matter
          </Button>
        </div>

        <div className="flex items-center gap-4 bg-card/50 p-4 rounded-lg border border-border backdrop-blur-sm">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by case name or client..."
              className="pl-9 bg-background border-border focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search-matters"
            />
          </div>
          <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" /> Filter
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredMatters.length === 0 ? (
          <div className="text-center py-16">
            <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground/40" />
            <h3 className="text-xl font-semibold mb-2">
              {searchTerm ? "No matches found" : "No matters yet"}
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              {searchTerm
                ? "Try adjusting your search terms."
                : "Create your first matter to get started with AI-powered case analysis."}
            </p>
            {!searchTerm && (
              <Button
                className="bg-primary text-primary-foreground"
                onClick={() => setNewMatterOpen(true)}
                data-testid="button-create-first-matter"
              >
                <Plus className="w-4 h-4 mr-2" /> Create First Matter
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-[300px] text-muted-foreground font-medium">Case Name</TableHead>
                  <TableHead className="text-muted-foreground font-medium">Practice Area</TableHead>
                  <TableHead className="text-muted-foreground font-medium">Status</TableHead>
                  <TableHead className="text-muted-foreground font-medium">Client</TableHead>
                  <TableHead className="text-muted-foreground font-medium">Created</TableHead>
                  <TableHead className="text-right text-muted-foreground font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMatters.map((matter) => (
                  <TableRow key={matter.id} className="border-border hover:bg-muted/30 transition-colors" data-testid={`row-matter-${matter.id}`}>
                    <TableCell className="font-medium">
                      <Link href={`/matter/${matter.id}`}>
                        <div className="cursor-pointer hover:text-primary transition-colors">
                          <span className="text-base font-serif font-semibold">{matter.title}</span>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-normal border border-white/5">
                        {practiceAreaLabels[matter.practiceArea] || matter.practiceArea}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${matter.status === "Active" ? "bg-green-500" : "bg-gray-500"}`} />
                        {matter.status}
                      </div>
                    </TableCell>
                    <TableCell>{matter.client}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(matter.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/matter/${matter.id}`}>
                        <Button variant="ghost" size="sm" className="hover:text-primary" data-testid={`button-view-${matter.id}`}>View</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
