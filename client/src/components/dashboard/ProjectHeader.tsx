import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type ProjectHeaderProps = {
  projectId: number;
  name: string;
  description: string;
};

const ProjectHeader = ({ projectId, name, description }: ProjectHeaderProps) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const runIntegrationMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/projects/${projectId}/integration`, {});
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Integration started',
        description: 'The integration process has been initiated',
        variant: 'default',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/integrations`] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to start integration',
        description: error.message || 'An error occurred',
        variant: 'destructive',
      });
    }
  });

  return (
    <div className="mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-neutral-500 mb-1">{name}</h1>
          <p className="text-neutral-300">{description}</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <Button 
            variant="outline" 
            className="bg-white text-neutral-400 border border-neutral-200 px-4 py-2 flex items-center shadow-sm hover:bg-neutral-100"
          >
            <span className="mdi mdi-source-branch text-lg mr-1"></span>
            Change Branch
          </Button>
          <Button 
            className="bg-primary text-white px-4 py-2 flex items-center shadow-sm hover:bg-primary-dark"
            onClick={() => runIntegrationMutation.mutate()}
            disabled={runIntegrationMutation.isPending}
          >
            <span className="mdi mdi-play text-lg mr-1"></span>
            Run Integration
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectHeader;
