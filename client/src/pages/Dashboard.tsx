import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Project } from '@shared/schema';
import { NewProjectModal } from '@/components/dashboard/NewProjectModal';

const Dashboard = () => {
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });

  return (
    <div>
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium text-neutral-500 mb-1">Dashboard</h1>
            <p className="text-neutral-300">Manage your multi-codebase integration projects</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button 
              className="bg-primary text-white flex items-center shadow-sm hover:bg-primary-dark"
              onClick={() => setIsNewProjectModalOpen(true)}
            >
              <span className="mdi mdi-plus text-lg mr-1"></span>
              New Project
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-300 text-sm">Total Projects</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-medium mt-1 text-neutral-500">
                    {projects?.length || 0}
                  </p>
                )}
              </div>
              <div className="p-2 bg-primary-light/10 text-primary rounded-md">
                <span className="mdi mdi-folder-multiple text-xl"></span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-300 text-sm">Active Integrations</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-medium mt-1 text-neutral-500">
                    1
                  </p>
                )}
              </div>
              <div className="p-2 bg-info/10 text-info rounded-md">
                <span className="mdi mdi-sync text-xl"></span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-300 text-sm">GitHub Repositories</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-medium mt-1 text-neutral-500">
                    3
                  </p>
                )}
              </div>
              <div className="p-2 bg-neutral-500/10 text-neutral-500 rounded-md">
                <span className="mdi mdi-github text-xl"></span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
        <CardHeader className="border-b border-neutral-200">
          <CardTitle className="text-lg font-medium text-neutral-500">Recent Projects</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <Skeleton className="w-full h-20 mb-4" />
              <Skeleton className="w-full h-20" />
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="divide-y divide-neutral-200">
              {projects.map((project) => (
                <div key={project.id} className="p-4 hover:bg-neutral-50">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                      <Link href={`/projects/${project.id}`}>
                        <div className="text-lg font-medium text-primary hover:underline cursor-pointer">{project.name}</div>
                      </Link>
                      <p className="text-sm text-neutral-300 mt-1">{project.description}</p>
                    </div>
                    <div className="flex items-center space-x-4 mt-3 md:mt-0">
                      <Badge variant="outline" className="bg-success/10 text-success">
                        Active
                      </Badge>
                      <div className="text-xs text-neutral-300">
                        Last updated: {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : 'N/A'}
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="bg-white text-neutral-400 border border-neutral-200"
                      >
                        <span className="mdi mdi-open-in-new text-lg"></span>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-neutral-300 mb-4">No projects found</p>
              <Button 
                className="bg-primary text-white"
                onClick={() => setIsNewProjectModalOpen(true)}
              >
                Create Your First Project
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">Recent Integrations</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Web E-Commerce Integration</p>
                  <p className="text-sm text-neutral-300">Completed 2 hours ago</p>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success">Success</Badge>
              </div>
              <div className="h-1 bg-neutral-100 rounded-full overflow-hidden">
                <div className="h-full bg-success" style={{ width: '100%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">System Status</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="mdi mdi-check-circle text-lg text-success mr-2"></span>
                  <span>GitHub Integration</span>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success">Operational</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="mdi mdi-check-circle text-lg text-success mr-2"></span>
                  <span>Dependency Resolution</span>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success">Operational</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="mdi mdi-check-circle text-lg text-success mr-2"></span>
                  <span>Code Analysis</span>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success">Operational</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Project Modal */}
      <NewProjectModal 
        open={isNewProjectModalOpen} 
        onOpenChange={setIsNewProjectModalOpen} 
      />
    </div>
  );
};

export default Dashboard;
