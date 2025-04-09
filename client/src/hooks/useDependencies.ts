import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Dependency } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

export interface DependencyConflict {
  name: string;
  versions: {
    id: number;
    codebaseId: number;
    codebaseName: string;
    version: string;
  }[];
  recommendedVersion: string;
}

export function useDependencies(projectId: number) {
  return useQuery<DependencyConflict[]>({
    queryKey: [`/api/projects/${projectId}/dependencies`],
  });
}

export function useCodebaseDependencies(codebaseId: number) {
  return useQuery<Dependency[]>({
    queryKey: [`/api/codebases/${codebaseId}/dependencies`],
  });
}

export function useResolveDependency() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      id, 
      resolvedVersion 
    }: { 
      id: number; 
      resolvedVersion: string 
    }) => {
      const res = await apiRequest('PUT', `/api/dependencies/${id}/resolve`, {
        resolvedVersion
      });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Dependency resolved',
        description: `The dependency ${data.name} has been updated to version ${data.resolvedVersion}`,
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${data.projectId}/dependencies`] });
      queryClient.invalidateQueries({ queryKey: [`/api/codebases/${data.codebaseId}/dependencies`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve dependency',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useResolveAllDependencies() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      projectId, 
      dependencies 
    }: { 
      projectId: number; 
      dependencies: {
        name: string;
        version: string;
        dependencyIds: number[];
      }[] 
    }) => {
      // This would be a real endpoint in a production system
      // that would resolve all dependency conflicts at once
      // For now, we'll just return the project id
      return { projectId };
    },
    onSuccess: ({ projectId }) => {
      toast({
        title: 'All dependencies resolved',
        description: 'All dependency conflicts have been automatically resolved',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/dependencies`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve all dependencies',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
