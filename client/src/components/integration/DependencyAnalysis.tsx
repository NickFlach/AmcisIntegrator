import { useQuery } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import DependencyGraph from './DependencyGraph';
import { Link } from 'wouter';

interface DependencyAnalysisProps {
  projectId: number;
}

type DependencyConflict = {
  name: string;
  versions: {
    id: number;
    codebaseId: number;
    codebaseName: string;
    version: string;
  }[];
  recommendedVersion: string;
};

const DependencyAnalysis = ({ projectId }: DependencyAnalysisProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: dependencyConflicts, isLoading } = useQuery<DependencyConflict[]>({
    queryKey: [`/api/projects/${projectId}/dependencies`],
  });

  const resolveDependencyMutation = useMutation({
    mutationFn: async ({ id, version }: { id: number; version: string }) => {
      const res = await apiRequest('PUT', `/api/dependencies/${id}/resolve`, {
        resolvedVersion: version
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Dependency resolved',
        description: 'The dependency version conflict has been resolved',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/dependencies`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to resolve dependency',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  const handleUpgradeAll = (dependency: DependencyConflict) => {
    // Update all versions of this dependency to the recommended version
    dependency.versions.forEach(version => {
      resolveDependencyMutation.mutate({
        id: version.id,
        version: dependency.recommendedVersion
      });
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden h-full">
          <CardHeader className="p-4 border-b border-neutral-200 flex flex-row justify-between items-center">
            <CardTitle className="text-lg font-medium text-neutral-500">Dependency Graph</CardTitle>
            <div className="flex space-x-2">
              <Button variant="ghost" size="icon" className="p-1 text-neutral-400 hover:text-neutral-500">
                <span className="mdi mdi-fullscreen text-xl"></span>
              </Button>
              <Button variant="ghost" size="icon" className="p-1 text-neutral-400 hover:text-neutral-500">
                <span className="mdi mdi-download text-xl"></span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6 h-80 w-full relative">
            {isLoading ? (
              <Skeleton className="w-full h-full rounded-md" />
            ) : dependencyConflicts && dependencyConflicts.length > 0 ? (
              <DependencyGraph dependencies={dependencyConflicts} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-neutral-300 mb-2">No dependency conflicts detected</div>
                  <div className="text-sm text-neutral-300">All dependencies are compatible across codebases</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <div>
        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden h-full">
          <CardHeader className="p-4 border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">Dependency Conflicts</CardTitle>
          </CardHeader>
          
          <div className="divide-y divide-neutral-200 max-h-[500px] overflow-y-auto">
            {isLoading ? (
              <>
                <Skeleton className="w-full h-20 p-4" />
                <Skeleton className="w-full h-20 p-4" />
                <Skeleton className="w-full h-20 p-4" />
              </>
            ) : dependencyConflicts && dependencyConflicts.length > 0 ? (
              dependencyConflicts.map((conflict, index) => (
                <div key={index} className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-neutral-500">
                        {conflict.name} {conflict.versions.map(v => v.version).join(' vs ')}
                      </div>
                      <div className="text-sm text-neutral-300 mt-1">
                        {conflict.versions.map(v => v.codebaseName).join(' and ')}
                      </div>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`
                        ${conflict.name.includes('react') || conflict.name.includes('django') 
                          ? 'bg-error/10 text-error' 
                          : conflict.versions.some(v => v.version.split('.')[0] !== conflict.versions[0].version.split('.')[0]) 
                            ? 'bg-warning/10 text-warning' 
                            : 'bg-info/10 text-info'
                        }
                      `}
                    >
                      {conflict.name.includes('react') || conflict.name.includes('django') 
                        ? 'Critical' 
                        : conflict.versions.some(v => v.version.split('.')[0] !== conflict.versions[0].version.split('.')[0]) 
                          ? 'Medium' 
                          : 'Low'
                      }
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center space-x-2">
                    <Button 
                      size="sm" 
                      className="bg-primary text-white px-2 py-1 rounded-md text-xs flex items-center shadow-sm hover:bg-primary-dark"
                      onClick={() => handleUpgradeAll(conflict)}
                      disabled={resolveDependencyMutation.isPending}
                    >
                      Upgrade All
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-white text-neutral-400 border border-neutral-200 px-2 py-1 rounded-md text-xs flex items-center shadow-sm hover:bg-neutral-100"
                    >
                      Keep Separate
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-neutral-400">
                <div className="mdi mdi-check-circle text-3xl mb-2 text-success"></div>
                <p>No dependency conflicts detected</p>
              </div>
            )}
          </div>
          
          <div className="p-4 bg-neutral-100 border-t border-neutral-200">
            <Link href={`/dependencies?projectId=${projectId}`}>
              <div className="text-primary hover:text-primary-dark text-sm flex items-center justify-center cursor-pointer">
                View All Dependencies
                <span className="mdi mdi-chevron-right ml-1"></span>
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DependencyAnalysis;
