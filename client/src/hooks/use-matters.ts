import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Matter, InsertMatter } from "@shared/schema";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";
import { useToast } from "@/hooks/use-toast";

async function fetchMatters(): Promise<Matter[]> {
  const response = await fetch("/api/matters", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function createMatter(data: InsertMatter): Promise<Matter> {
  const response = await fetch("/api/matters", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export function useMatters() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: matters = [], isLoading, error } = useQuery<Matter[]>({
    queryKey: ["/api/matters"],
    queryFn: fetchMatters,
    retry: false,
    staleTime: 1000 * 60, // 1 minute
  });

  const createMutation = useMutation({
    mutationFn: createMatter,
    onSuccess: (newMatter) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matters"] });
      toast({
        title: "Matter created",
        description: `"${newMatter.title}" has been created successfully.`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        redirectToLogin(toast);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create matter. Please try again.",
        variant: "destructive" as const,
      });
    },
  });

  return {
    matters,
    isLoading,
    error,
    createMatter: createMutation.mutate,
    isCreating: createMutation.isPending,
  };
}
