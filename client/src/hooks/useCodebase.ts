import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Codebase, InsertCodebase } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

export function useCodebases(projectId: number) {
  return useQuery<Codebase[]>({
    queryKey: [`/api/projects/${projectId}/codebases`],
  });
}

export function useCodebase(id: number) {
  return useQuery<Codebase>({
    queryKey: [`/api/codebases/${id}`],
  });
}

export function useCreateCodebase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (codebase: InsertCodebase) => {
      const res = await apiRequest('POST', '/api/codebases', codebase);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Codebase created',
        description: 'The codebase has been added to the project',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${data.projectId}/codebases`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create codebase',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateCodebase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertCodebase> }) => {
      const res = await apiRequest('PUT', `/api/codebases/${id}`, data);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Codebase updated',
        description: 'The codebase information has been updated',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/codebases/${data.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${data.projectId}/codebases`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to update codebase',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteCodebase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: number; projectId: number }) => {
      await apiRequest('DELETE', `/api/codebases/${id}`, undefined);
      return { id, projectId };
    },
    onSuccess: ({ projectId }) => {
      toast({
        title: 'Codebase deleted',
        description: 'The codebase has been removed from the project',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/codebases`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to delete codebase',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
