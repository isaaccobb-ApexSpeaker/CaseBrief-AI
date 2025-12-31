import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { usePracticeTemplates } from "@/hooks/use-practice-templates";
import { 
  Users, 
  HeartPulse, 
  Briefcase, 
  Scale, 
  Gavel, 
  Landmark,
  Loader2 
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { PracticeAreaType } from "@shared/practice-area-templates";

const iconMap = {
  Users,
  HeartPulse,
  Briefcase,
  Scale,
  Gavel,
  Landmark,
};

const formSchema = z.object({
  title: z.string().min(1, "Case title is required"),
  client: z.string().min(1, "Client name is required"),
  opposingParty: z.string().optional(),
  practiceArea: z.enum([
    "family_law",
    "personal_injury",
    "employment_law",
    "criminal_defense",
    "civil_litigation",
    "estate_planning",
  ]),
});

type FormValues = z.infer<typeof formSchema>;

interface NewMatterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewMatterDialog({ open, onOpenChange }: NewMatterDialogProps) {
  const { allTemplates } = usePracticeTemplates();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<PracticeAreaType | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      client: "",
      opposingParty: "",
      practiceArea: "family_law",
    },
  });

  const createMatterMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await fetch("/api/matters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          templateId: values.practiceArea,
          status: "Active",
        }),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to create matter");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matters"] });
      toast({
        title: "Matter created",
        description: "Your new matter has been created successfully.",
      });
      form.reset();
      setSelectedTemplate(null);
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: FormValues) => {
    createMatterMutation.mutate(values);
  };

  const handleTemplateSelect = (value: string) => {
    form.setValue("practiceArea", value as PracticeAreaType);
    setSelectedTemplate(value as PracticeAreaType);
  };

  const currentTemplate = allTemplates.find((t) => t.id === form.watch("practiceArea"));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">Create New Matter</DialogTitle>
          <DialogDescription>
            Select a practice area template to get started with pre-configured checklists and workflows.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Practice Area Template Selector */}
            <FormField
              control={form.control}
              name="practiceArea"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Practice Area Template</FormLabel>
                  <Select
                    onValueChange={handleTemplateSelect}
                    defaultValue={field.value}
                    data-testid="select-practice-area"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a practice area" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {allTemplates.map((template) => {
                        const Icon = iconMap[template.icon as keyof typeof iconMap];
                        return (
                          <SelectItem 
                            key={template.id} 
                            value={template.id}
                            data-testid={`option-${template.id}`}
                          >
                            <div className="flex items-center gap-2">
                              {Icon && <Icon className={`w-4 h-4 ${template.color}`} />}
                              <div>
                                <div className="font-medium">{template.name}</div>
                                <div className="text-xs text-muted-foreground">
                                  {template.description}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {currentTemplate && (
                    <FormDescription>
                      This template includes {currentTemplate.defaultIssues.length} default issues and{" "}
                      {currentTemplate.defaultMissingDocs.length} checklist items.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Matter Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Case Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., In re Marriage of Smith"
                      {...field}
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormDescription>
                    A descriptive title for this matter (e.g., case caption or internal reference)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Client Name */}
            <FormField
              control={form.control}
              name="client"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Jane Smith"
                      {...field}
                      data-testid="input-client"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Opposing Party */}
            <FormField
              control={form.control}
              name="opposingParty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opposing Party (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., John Smith"
                      {...field}
                      data-testid="input-opposing-party"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMatterMutation.isPending}
                data-testid="button-create-matter"
              >
                {createMatterMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Create Matter
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
