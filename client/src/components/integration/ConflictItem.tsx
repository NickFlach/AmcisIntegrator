import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Conflict } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import CodeBlock from '@/components/codeeditor/CodeBlock';

interface ConflictItemProps {
  conflict: Conflict & { codebase1Name?: string; codebase2Name?: string };
}

const ConflictItem = ({ conflict }: ConflictItemProps) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(true);

  const resolveConflictMutation = useMutation({
    mutationFn: async (resolution: string) => {
      const res = await apiRequest('PUT', `/api/conflicts/${conflict.id}/resolve`, {
        resolution,
        resolvedCode: conflict.suggestedCode
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Conflict resolved successfully',
        description: `The ${conflict.type} conflict for ${conflict.name} was resolved`,
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${conflict.projectId}/conflicts`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve conflict',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  const getPriorityBadge = () => {
    switch (conflict.priority) {
      case 'high':
      case 'critical':
        return (
          <Badge variant="outline" className="bg-error/10 text-error flex items-center gap-1">
            <span className="mdi mdi-alert-circle text-sm"></span>
            {conflict.priority === 'critical' ? 'Critical' : 'High Priority'}
          </Badge>
        );
      case 'medium':
        return (
          <Badge variant="outline" className="bg-warning/10 text-warning flex items-center gap-1">
            <span className="mdi mdi-alert text-sm"></span>
            Medium Priority
          </Badge>
        );
      case 'low':
        return (
          <Badge variant="outline" className="bg-info/10 text-info flex items-center gap-1">
            <span className="mdi mdi-information text-sm"></span>
            Low Priority
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = () => {
    if (conflict.status === 'resolved') {
      return (
        <Badge variant="outline" className="bg-success/10 text-success flex items-center gap-1">
          <span className="mdi mdi-check-circle text-sm"></span>
          Resolved
        </Badge>
      );
    }
    return getPriorityBadge();
  };

  const handleAcceptSuggestion = () => {
    resolveConflictMutation.mutate('suggested');
  };

  const handleKeepBoth = () => {
    resolveConflictMutation.mutate('keep_both');
  };

  return (
    <div className="mb-6 border border-neutral-200 rounded-lg overflow-hidden">
      <div className="bg-neutral-100 p-4 flex justify-between items-center">
        <div>
          <h3 className="font-medium text-neutral-500">
            {conflict.type} name conflict: <code className="bg-neutral-200 px-1 py-0.5 rounded font-mono">{conflict.name}</code>
          </h3>
          <p className="text-sm text-neutral-300 mt-1">
            Detected in {conflict.file1Path} and {conflict.file2Path}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge()}
          <button 
            className="text-neutral-400 hover:text-neutral-500"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <span className={`mdi ${isExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'} text-xl`}></span>
          </button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4 border-t border-neutral-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm font-medium text-neutral-400">{conflict.file1Path}</div>
                <div className="text-xs text-neutral-300">{conflict.codebase1Name}</div>
              </div>
              <CodeBlock 
                code={conflict.code1 || ''} 
                language={conflict.file1Path?.split('.').pop() || 'javascript'}
                status={conflict.status === 'pending' ? 'conflict' : 'resolved'}
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm font-medium text-neutral-400">{conflict.file2Path}</div>
                <div className="text-xs text-neutral-300">{conflict.codebase2Name}</div>
              </div>
              <CodeBlock 
                code={conflict.code2 || ''} 
                language={conflict.file2Path?.split('.').pop() || 'javascript'}
                status={conflict.status === 'pending' ? 'conflict' : 'resolved'}
              />
            </div>
          </div>
          
          {(conflict.suggestedCode && conflict.status === 'pending') && (
            <div className="mt-4 border-t border-neutral-200 pt-4">
              <h4 className="font-medium text-neutral-500 mb-2">Suggested Resolution</h4>
              <div className="bg-success/5 border border-success/20 rounded-md p-4">
                <div className="mb-2 flex items-center text-success font-medium">
                  <span className="mdi mdi-check-circle text-lg mr-2"></span>
                  <span>
                    {conflict.resolution === 'rename' && `Rename ${conflict.type} in ${conflict.file1Path}`}
                    {conflict.resolution === 'merge' && `Merge ${conflict.type}s with combined functionality`}
                    {conflict.resolution === 'namespace' && `Use namespace separation for ${conflict.type}`}
                    {!conflict.resolution && `Suggested resolution for ${conflict.type}`}
                  </span>
                </div>
                <CodeBlock 
                  code={conflict.suggestedCode} 
                  language={conflict.file1Path?.split('.').pop() || 'javascript'}
                  status="suggested"
                />
              </div>
            </div>
          )}
          
          {(conflict.status === 'resolved' && conflict.suggestedCode) && (
            <div className="mt-4 border-t border-neutral-200 pt-4">
              <h4 className="font-medium text-neutral-500 mb-2">Applied Resolution</h4>
              <div className="bg-success/5 border border-success/20 rounded-md p-4">
                <div className="mb-2 flex items-center text-success font-medium">
                  <span className="mdi mdi-check-circle text-lg mr-2"></span>
                  <span>
                    {conflict.resolution === 'rename' && `Renamed ${conflict.type} in ${conflict.file1Path}`}
                    {conflict.resolution === 'merge' && `Merged ${conflict.type}s with namespace separation`}
                    {conflict.resolution === 'namespace' && `Used namespace separation for ${conflict.type}`}
                    {conflict.resolution === 'keep_both' && `Kept both implementations`}
                    {!conflict.resolution && `Applied resolution for ${conflict.type}`}
                  </span>
                </div>
                <CodeBlock 
                  code={conflict.suggestedCode} 
                  language={conflict.file1Path?.split('.').pop() || 'javascript'}
                  status="success"
                />
              </div>
            </div>
          )}
          
          <div className="mt-4 flex justify-end space-x-3">
            {conflict.status === 'pending' ? (
              <>
                <Button variant="outline" className="bg-white text-neutral-400 border border-neutral-200 shadow-sm hover:bg-neutral-100">
                  Edit Manually
                </Button>
                <Button 
                  variant="outline" 
                  className="bg-neutral-100 text-neutral-400 border border-neutral-200 shadow-sm hover:bg-neutral-200"
                  onClick={handleKeepBoth}
                  disabled={resolveConflictMutation.isPending}
                >
                  Keep Both
                </Button>
                <Button 
                  className="bg-primary text-white shadow-sm hover:bg-primary-dark"
                  onClick={handleAcceptSuggestion}
                  disabled={resolveConflictMutation.isPending}
                >
                  Accept Suggestion
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="bg-white text-neutral-400 border border-neutral-200 shadow-sm hover:bg-neutral-100">
                  View Details
                </Button>
                <Button variant="outline" className="bg-neutral-100 text-neutral-400 border border-neutral-200 shadow-sm hover:bg-neutral-200">
                  Revert Changes
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConflictItem;
