import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent 
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type ProjectMetricsProps = {
  projectId: number;
};

const ProjectMetrics = ({ projectId }: ProjectMetricsProps) => {
  const { data: codebases, isLoading: isLoadingCodebases } = useQuery({
    queryKey: [`/api/projects/${projectId}/codebases`],
  });

  const { data: conflicts, isLoading: isLoadingConflicts } = useQuery({
    queryKey: [`/api/projects/${projectId}/conflicts`],
  });

  const { data: dependencies, isLoading: isLoadingDependencies } = useQuery({
    queryKey: [`/api/projects/${projectId}/dependencies`],
  });

  const resolvedConflictsCount = conflicts?.filter(c => c.status === 'resolved').length || 0;
  const pendingConflictsCount = conflicts?.length 
    ? conflicts.length - resolvedConflictsCount 
    : 0;
  
  const resolvedDependenciesCount = dependencies?.length 
    ? dependencies.reduce((count, dep) => count + (dep.status === 'resolved' ? 1 : 0), 0)
    : 0;
  const conflictedDependenciesCount = dependencies?.length || 0;

  // Get unique languages from codebases
  const languages = codebases 
    ? Array.from(new Set(codebases.map(c => c.language))) 
    : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-neutral-300 text-sm">Codebases</p>
              {isLoadingCodebases ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <p className="text-2xl font-medium mt-1 text-neutral-500">
                  {codebases?.length || 0}
                </p>
              )}
            </div>
            <div className="p-2 bg-primary-light/10 text-primary rounded-md">
              <span className="mdi mdi-source-repository-multiple text-xl"></span>
            </div>
          </div>
          <div className="flex items-center space-x-2 mt-3 text-sm flex-wrap gap-1">
            {isLoadingCodebases ? (
              <>
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </>
            ) : (
              languages.map(lang => (
                <span key={lang} className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-400">
                  {lang}
                </span>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-neutral-300 text-sm">Conflicts Detected</p>
              {isLoadingConflicts ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <p className="text-2xl font-medium mt-1 text-neutral-500">
                  {conflicts?.length || 0}
                </p>
              )}
            </div>
            <div className="p-2 bg-error/10 text-error rounded-md">
              <span className="mdi mdi-alert-circle text-xl"></span>
            </div>
          </div>
          {isLoadingConflicts ? (
            <Skeleton className="h-6 w-full mt-3" />
          ) : (
            <>
              <div className="h-1 bg-neutral-100 rounded-full mt-3 overflow-hidden">
                <div 
                  className="h-full bg-error" 
                  style={{ 
                    width: conflicts?.length 
                      ? `${(resolvedConflictsCount / conflicts.length) * 100}%` 
                      : '0%' 
                  }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-neutral-300 mt-1">
                <span>{resolvedConflictsCount} resolved</span>
                <span>{pendingConflictsCount} pending</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-neutral-300 text-sm">Dependencies</p>
              {isLoadingDependencies ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <p className="text-2xl font-medium mt-1 text-neutral-500">
                  {conflictedDependenciesCount}
                </p>
              )}
            </div>
            <div className="p-2 bg-info/10 text-info rounded-md">
              <span className="mdi mdi-package-variant-closed text-xl"></span>
            </div>
          </div>
          {isLoadingDependencies ? (
            <Skeleton className="h-6 w-full mt-3" />
          ) : (
            <div className="flex items-center space-x-2 mt-3 text-sm">
              <div className="flex items-center text-success">
                <span className="mdi mdi-check-circle text-lg mr-1"></span>
                <span>{resolvedDependenciesCount} resolved</span>
              </div>
              <div className="w-px h-4 bg-neutral-200"></div>
              <div className="flex items-center text-warning">
                <span className="mdi mdi-alert text-lg mr-1"></span>
                <span>{conflictedDependenciesCount - resolvedDependenciesCount} conflicts</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectMetrics;
