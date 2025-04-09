import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const IntegrationHistory = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(1);

  const { data: projects, isLoading: isLoadingProjects } = useQuery({
    queryKey: ['/api/projects'],
  });

  const { data: integrations, isLoading: isLoadingIntegrations } = useQuery({
    queryKey: [`/api/projects/${selectedProjectId}/integrations`],
    enabled: selectedProjectId !== null,
  });

  return (
    <div>
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium text-neutral-500 mb-1">Integration History</h1>
            <p className="text-neutral-300">View past integrations and their results</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <select 
              className="p-2 border border-neutral-200 rounded-md text-neutral-500 bg-white"
              value={selectedProjectId || ''}
              onChange={(e) => setSelectedProjectId(e.target.value ? parseInt(e.target.value) : null)}
            >
              <option value="" disabled>Select Project</option>
              {isLoadingProjects ? (
                <option value="" disabled>Loading projects...</option>
              ) : projects && projects.length > 0 ? (
                projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))
              ) : (
                <option value="" disabled>No projects available</option>
              )}
            </select>
            <Button 
              className="bg-primary text-white flex items-center shadow-sm hover:bg-primary-dark"
              disabled={selectedProjectId === null}
            >
              <span className="mdi mdi-refresh text-lg mr-1"></span>
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
        <CardHeader className="border-b border-neutral-200">
          <CardTitle className="text-lg font-medium text-neutral-500">Integration Summary</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col">
              <span className="text-sm text-neutral-300 mb-1">Total Integrations</span>
              {isLoadingIntegrations ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <span className="text-2xl font-medium text-neutral-500">{integrations?.length || 0}</span>
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-neutral-300 mb-1">Success Rate</span>
              {isLoadingIntegrations ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <span className="text-2xl font-medium text-success">
                  {integrations && integrations.length > 0 
                    ? `${Math.round((integrations.filter(i => i.status === 'completed').length / integrations.length) * 100)}%` 
                    : '0%'}
                </span>
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-neutral-300 mb-1">Latest Integration</span>
              {isLoadingIntegrations ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <span className="text-lg font-medium text-neutral-500">
                  {integrations && integrations.length > 0 
                    ? new Date(integrations[0].startedAt).toLocaleString() 
                    : 'No integrations yet'}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <CardHeader className="border-b border-neutral-200">
          <CardTitle className="text-lg font-medium text-neutral-500">Integration History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingIntegrations ? (
            <div className="p-4">
              <Skeleton className="w-full h-12 mb-2" />
              <Skeleton className="w-full h-12 mb-2" />
              <Skeleton className="w-full h-12" />
            </div>
          ) : integrations && integrations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started At</TableHead>
                  <TableHead>Completed At</TableHead>
                  <TableHead>Conflicts</TableHead>
                  <TableHead>Dependencies</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map((integration) => (
                  <TableRow key={integration.id}>
                    <TableCell className="font-medium">#{integration.id}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`
                          ${integration.status === 'completed' 
                            ? 'bg-success/10 text-success' 
                            : integration.status === 'failed' 
                              ? 'bg-error/10 text-error' 
                              : integration.status === 'running' 
                                ? 'bg-warning/10 text-warning' 
                                : 'bg-neutral-100 text-neutral-500'
                          }
                        `}
                      >
                        {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(integration.startedAt).toLocaleString()}</TableCell>
                    <TableCell>
                      {integration.completedAt 
                        ? new Date(integration.completedAt).toLocaleString() 
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">
                          {integration.conflictsResolved} / {integration.conflictsDetected}
                        </span>
                        <Progress 
                          value={integration.conflictsDetected > 0 
                            ? (integration.conflictsResolved / integration.conflictsDetected) * 100 
                            : 100
                          } 
                          className="h-1 mt-1"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">
                          {integration.dependenciesResolved} / {integration.dependenciesDetected}
                        </span>
                        <Progress 
                          value={integration.dependenciesDetected > 0 
                            ? (integration.dependenciesResolved / integration.dependenciesDetected) * 100 
                            : 100
                          } 
                          className="h-1 mt-1"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <span className="mdi mdi-information-outline text-lg"></span>
                        </Button>
                        {integration.status === 'completed' && (
                          <Button variant="outline" size="sm">
                            <span className="mdi mdi-download text-lg"></span>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-8 text-center">
              <p className="text-neutral-300 mb-4">No integration history found for this project</p>
              <Link href={selectedProjectId ? `/projects/${selectedProjectId}` : '/'}>
                <Button className="bg-primary text-white">Run an Integration</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationHistory;
