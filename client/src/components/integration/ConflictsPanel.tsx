import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import ConflictItem from './ConflictItem';
import { Skeleton } from '@/components/ui/skeleton';

interface ConflictsPanelProps {
  projectId: number;
}

const ConflictsPanel = ({ projectId }: ConflictsPanelProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  const { data: conflicts, isLoading, refetch } = useQuery({
    queryKey: [`/api/projects/${projectId}/conflicts`],
  });

  const resolveAllMutation = useMutation({
    mutationFn: async () => {
      // This would resolve all conflicts at once in a real implementation
      // For now, we'll just show a toast message
      toast({
        title: 'Bulk resolution not implemented',
        description: 'This feature would resolve all conflicts at once in a production system',
        variant: 'default',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/conflicts`] });
    }
  });

  const filteredConflicts = conflicts?.filter(conflict => {
    if (filter === 'all') return true;
    return conflict.status === filter;
  });

  const pendingCount = conflicts?.filter(c => c.status === 'pending').length || 0;
  const resolvedCount = conflicts?.filter(c => c.status === 'resolved').length || 0;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-neutral-500">Detected Conflicts</h2>
        <div className="flex space-x-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => refetch()}
            className="text-neutral-400 hover:text-neutral-500"
          >
            <span className="mdi mdi-refresh text-xl"></span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => {
              const nextFilter = filter === 'all' ? 'pending' : filter === 'pending' ? 'resolved' : 'all';
              setFilter(nextFilter);
            }}
            className="text-neutral-400 hover:text-neutral-500"
          >
            <span className="mdi mdi-filter-variant text-xl"></span>
          </Button>
          <Button 
            className="bg-primary text-white px-3 py-1 rounded-md text-sm flex items-center shadow-sm hover:bg-primary-dark"
            onClick={() => resolveAllMutation.mutate()}
            disabled={resolveAllMutation.isPending || pendingCount === 0}
          >
            <span className="mdi mdi-auto-fix text-lg mr-1"></span>
            Resolve All
          </Button>
        </div>
      </div>
      
      {filter !== 'all' && (
        <div className="mb-4 text-sm text-neutral-400">
          Showing {filter === 'pending' ? pendingCount : resolvedCount} {filter} conflicts
        </div>
      )}
      
      {isLoading ? (
        <>
          <Skeleton className="w-full h-64 mb-6" />
          <Skeleton className="w-full h-64 mb-6" />
        </>
      ) : filteredConflicts && filteredConflicts.length > 0 ? (
        filteredConflicts.map(conflict => (
          <ConflictItem key={conflict.id} conflict={conflict} />
        ))
      ) : (
        <div className="text-center py-12 text-neutral-400">
          <div className="mdi mdi-check-circle text-5xl mb-4 text-success"></div>
          <h3 className="text-xl font-medium mb-2">No {filter !== 'all' ? filter : ''} conflicts found</h3>
          <p className="text-neutral-300">
            {filter === 'all' 
              ? 'There are no conflicts detected in your project.' 
              : filter === 'pending' 
                ? 'All conflicts have been resolved.' 
                : 'No resolved conflicts yet.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ConflictsPanel;
