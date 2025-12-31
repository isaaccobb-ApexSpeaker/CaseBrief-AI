import { useState } from "react";
import { matters, DEMO_LABEL } from "@/lib/mockData";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, FlaskConical } from "lucide-react";
import { Link } from "wouter";
import { NewMatterDialog } from "@/components/matters/NewMatterDialog";

export default function MattersList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [newMatterOpen, setNewMatterOpen] = useState(false);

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
            <h1 className="font-serif text-3xl font-bold text-foreground">Matters</h1>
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

        {/* Filters */}
        <div className="flex items-center gap-4 bg-card/50 p-4 rounded-lg border border-border backdrop-blur-sm">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by case name or client..." 
              className="pl-9 bg-background border-border focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground">
            <Filter className="w-4 h-4 mr-2" /> Filter
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-[300px] text-muted-foreground font-medium">Case Name</TableHead>
                <TableHead className="text-muted-foreground font-medium">Type</TableHead>
                <TableHead className="text-muted-foreground font-medium">Status</TableHead>
                <TableHead className="text-muted-foreground font-medium">Client</TableHead>
                <TableHead className="text-muted-foreground font-medium">Last Updated</TableHead>
                <TableHead className="text-right text-muted-foreground font-medium">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMatters.map((matter) => (
                <TableRow key={matter.id} className={`border-border hover:bg-muted/30 transition-colors ${matter.isDemo ? 'bg-amber-500/5' : ''}`}>
                  <TableCell className="font-medium">
                    <Link href={`/matter/${matter.id}`}>
                      <div className="cursor-pointer hover:text-primary transition-colors">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-serif font-semibold">{matter.title}</span>
                          {matter.isDemo && (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-500/30 text-[10px] gap-1" data-testid={`badge-demo-${matter.id}`}>
                              <FlaskConical className="w-3 h-3" /> {DEMO_LABEL}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{matter.jurisdiction}</div>
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-normal border border-white/5">
                      {matter.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${matter.status === 'Active' ? 'bg-green-500' : 'bg-gray-500'}`} />
                        {matter.status}
                     </div>
                  </TableCell>
                  <TableCell>{matter.client}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(matter.lastUpdated).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/matter/${matter.id}`}>
                      <Button variant="ghost" size="sm" className="hover:text-primary">View</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  );
}
