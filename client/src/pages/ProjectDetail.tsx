import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import ProjectHeader from '@/components/dashboard/ProjectHeader';
import ProjectMetrics from '@/components/dashboard/ProjectMetrics';
import ConflictsPanel from '@/components/integration/ConflictsPanel';
import DependencyAnalysis from '@/components/integration/DependencyAnalysis';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';

const ProjectDetail = () => {
  const { id } = useParams();
  const projectId = parseInt(id);
  const [activeTab, setActiveTab] = useState('conflicts');

  const { data: project, isLoading: isLoadingProject } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  if (isLoadingProject) {
    return (
      <div>
        <div className="mb-6">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-[600px] mb-6" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <h2 className="text-2xl font-medium text-neutral-500 mb-4">Project not found</h2>
          <p className="text-neutral-300">The project you are looking for does not exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ProjectHeader 
        projectId={projectId} 
        name={project.name} 
        description={project.description || ''}
      />
      
      <ProjectMetrics projectId={projectId} />
      
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6 overflow-hidden">
        <Tabs defaultValue="conflicts" onValueChange={setActiveTab} value={activeTab}>
          <div className="border-b border-neutral-200">
            <TabsList className="flex overflow-x-auto">
              <TabsTrigger 
                value="conflicts" 
                className="px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-medium data-[state=inactive]:text-neutral-400"
              >
                Conflicts
              </TabsTrigger>
              <TabsTrigger 
                value="dependencies" 
                className="px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-medium data-[state=inactive]:text-neutral-400"
              >
                Dependencies
              </TabsTrigger>
              <TabsTrigger 
                value="codeAnalysis" 
                className="px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-medium data-[state=inactive]:text-neutral-400"
              >
                Code Analysis
              </TabsTrigger>
              <TabsTrigger 
                value="outputPreview" 
                className="px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-medium data-[state=inactive]:text-neutral-400"
              >
                Output Preview
              </TabsTrigger>
              <TabsTrigger 
                value="settings" 
                className="px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-medium data-[state=inactive]:text-neutral-400"
              >
                Settings
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="conflicts">
            <ConflictsPanel projectId={projectId} />
          </TabsContent>
          
          <TabsContent value="dependencies">
            <div className="p-6">
              <DependencyAnalysis projectId={projectId} />
            </div>
          </TabsContent>
          
          <TabsContent value="codeAnalysis">
            <div className="p-6">
              <h2 className="text-lg font-medium text-neutral-500 mb-4">Code Analysis</h2>
              <div className="bg-neutral-50 p-8 rounded-lg border border-dashed border-neutral-200 text-center">
                <div className="mdi mdi-code-tags text-4xl text-neutral-300 mb-4"></div>
                <h3 className="text-lg font-medium text-neutral-400 mb-2">Code Analysis</h3>
                <p className="text-neutral-300 mb-4">Analyze the code structure and quality across codebases.</p>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="outputPreview">
            <div className="p-6">
              <h2 className="text-lg font-medium text-neutral-500 mb-4">Output Preview</h2>
              <div className="bg-neutral-50 p-8 rounded-lg border border-dashed border-neutral-200 text-center">
                <div className="mdi mdi-file-tree text-4xl text-neutral-300 mb-4"></div>
                <h3 className="text-lg font-medium text-neutral-400 mb-2">Output Preview</h3>
                <p className="text-neutral-300 mb-4">Preview the integrated codebase structure and files.</p>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="settings">
            <div className="p-6">
              <h2 className="text-lg font-medium text-neutral-500 mb-4">Project Settings</h2>
              <div className="bg-neutral-50 p-8 rounded-lg border border-dashed border-neutral-200 text-center">
                <div className="mdi mdi-cog text-4xl text-neutral-300 mb-4"></div>
                <h3 className="text-lg font-medium text-neutral-400 mb-2">Settings</h3>
                <p className="text-neutral-300 mb-4">Configure integration settings and preferences.</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {activeTab === 'dependencies' && (
        <DependencyAnalysis projectId={projectId} />
      )}
    </div>
  );
};

export default ProjectDetail;
