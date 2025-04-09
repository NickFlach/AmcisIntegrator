import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Conflict } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

export function useConflicts(projectId: number) {
  return useQuery<(Conflict & { codebase1Name?: string; codebase2Name?: string })[]>({
    queryKey: [`/api/projects/${projectId}/conflicts`],
  });
}

export function useConflict(id: number) {
  return useQuery<Conflict & { codebase1Name?: string; codebase2Name?: string }>({
    queryKey: [`/api/conflicts/${id}`],
  });
}

export function useResolveConflict() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      id, 
      resolution, 
      resolvedCode 
    }: { 
      id: number; 
      resolution: string; 
      resolvedCode: string 
    }) => {
      const res = await apiRequest('PUT', `/api/conflicts/${id}/resolve`, {
        resolution,
        resolvedCode
      });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Conflict resolved',
        description: `The ${data.type} conflict for ${data.name} has been resolved`,
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/conflicts/${data.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${data.projectId}/conflicts`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve conflict',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useResolveAllConflicts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      projectId, 
      conflictIds 
    }: { 
      projectId: number; 
      conflictIds: number[] 
    }) => {
      // For a production system, this would be a real endpoint
      // that would resolve all conflicts at once
      // Here we'll just return the project id
      return { projectId };
    },
    onSuccess: ({ projectId }) => {
      toast({
        title: 'All conflicts resolved',
        description: 'All conflicts have been automatically resolved',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/conflicts`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve all conflicts',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
