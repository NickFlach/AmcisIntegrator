import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertProjectSchema, insertCodebaseSchema } from "@shared/schema";
import { WebSocket, WebSocketServer } from "ws";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Setup WebSocket for real-time updates
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/ws'  // Add a specific path for WebSocket connections
  });
  
  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        // Handle real-time communication as needed
        console.log('Received message:', data);
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });
  
  function broadcast(event: string, data: any) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ event, data }));
      }
    });
  }

  // User Routes
  app.get('/api/users/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const user = await storage.getUser(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Don't send the password
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });
  
  app.get('/api/current-user', async (req: Request, res: Response) => {
    // For demo purposes, return the first user
    const user = await storage.getUser(1);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Don't send the password
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // Project Routes
  app.get('/api/projects', async (req: Request, res: Response) => {
    const userId = 1; // For demo, hardcode user ID to 1
    const projects = await storage.getProjectsByUserId(userId);
    res.json(projects);
  });
  
  app.get('/api/projects/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const project = await storage.getProject(id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    res.json(project);
  });
  
  app.post('/api/projects', async (req: Request, res: Response) => {
    try {
      const projectData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(projectData);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid project data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create project' });
    }
  });
  
  app.put('/api/projects/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const projectData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(id, projectData);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid project data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to update project' });
    }
  });
  
  app.delete('/api/projects/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const deleted = await storage.deleteProject(id);
    
    if (!deleted) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    res.status(204).send();
  });

  // Codebase Routes
  app.get('/api/projects/:projectId/codebases', async (req: Request, res: Response) => {
    const projectId = parseInt(req.params.projectId);
    const codebases = await storage.getCodebasesByProjectId(projectId);
    res.json(codebases);
  });
  
  app.get('/api/codebases/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const codebase = await storage.getCodebase(id);
    
    if (!codebase) {
      return res.status(404).json({ message: 'Codebase not found' });
    }
    
    res.json(codebase);
  });
  
  app.post('/api/codebases', async (req: Request, res: Response) => {
    try {
      const codebaseData = insertCodebaseSchema.parse(req.body);
      const codebase = await storage.createCodebase(codebaseData);
      res.status(201).json(codebase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid codebase data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create codebase' });
    }
  });
  
  app.put('/api/codebases/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const codebaseData = insertCodebaseSchema.partial().parse(req.body);
      const codebase = await storage.updateCodebase(id, codebaseData);
      
      if (!codebase) {
        return res.status(404).json({ message: 'Codebase not found' });
      }
      
      res.json(codebase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid codebase data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to update codebase' });
    }
  });
  
  app.delete('/api/codebases/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const deleted = await storage.deleteCodebase(id);
    
    if (!deleted) {
      return res.status(404).json({ message: 'Codebase not found' });
    }
    
    res.status(204).send();
  });

  // Conflict Routes
  app.get('/api/projects/:projectId/conflicts', async (req: Request, res: Response) => {
    const projectId = parseInt(req.params.projectId);
    const conflicts = await storage.getConflictsByProjectId(projectId);
    
    // Enhance conflicts with codebase names
    const enhancedConflicts = await Promise.all(
      conflicts.map(async (conflict) => {
        const codebase1 = conflict.codebase1Id 
          ? await storage.getCodebase(conflict.codebase1Id) 
          : undefined;
        const codebase2 = conflict.codebase2Id 
          ? await storage.getCodebase(conflict.codebase2Id) 
          : undefined;
        
        return {
          ...conflict,
          codebase1Name: codebase1?.name,
          codebase2Name: codebase2?.name
        };
      })
    );
    
    res.json(enhancedConflicts);
  });
  
  app.get('/api/conflicts/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const conflict = await storage.getConflict(id);
    
    if (!conflict) {
      return res.status(404).json({ message: 'Conflict not found' });
    }
    
    const codebase1 = conflict.codebase1Id 
      ? await storage.getCodebase(conflict.codebase1Id) 
      : undefined;
    const codebase2 = conflict.codebase2Id 
      ? await storage.getCodebase(conflict.codebase2Id) 
      : undefined;
    
    res.json({
      ...conflict,
      codebase1Name: codebase1?.name,
      codebase2Name: codebase2?.name
    });
  });
  
  app.put('/api/conflicts/:id/resolve', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const resolutionSchema = z.object({
      resolution: z.string(),
      resolvedCode: z.string()
    });
    
    try {
      const { resolution, resolvedCode } = resolutionSchema.parse(req.body);
      const conflict = await storage.updateConflict(id, {
        status: 'resolved',
        resolution,
        resolvedAt: new Date(),
        suggestedCode: resolvedCode
      });
      
      if (!conflict) {
        return res.status(404).json({ message: 'Conflict not found' });
      }
      
      broadcast('conflict_resolved', conflict);
      res.json(conflict);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid resolution data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to resolve conflict' });
    }
  });

  // Dependency Routes
  app.get('/api/projects/:projectId/dependencies', async (req: Request, res: Response) => {
    const projectId = parseInt(req.params.projectId);
    const dependencies = await storage.getDependenciesByProjectId(projectId);
    
    // Group dependencies by name to identify conflicts
    const dependencyMap = new Map<string, any[]>();
    for (const dep of dependencies) {
      if (!dependencyMap.has(dep.name)) {
        dependencyMap.set(dep.name, []);
      }
      
      const codebase = dep.codebaseId !== null ? await storage.getCodebase(dep.codebaseId) : undefined;
      if (dependencyMap.has(dep.name)) {
        dependencyMap.get(dep.name)?.push({
          ...dep,
          codebaseName: codebase?.name
        });
      }
    }
    
    // Format dependency conflicts
    const dependencyConflicts: any[] = [];
    // Convert the entries iterator to an array for better TypeScript compatibility
    const entries = Array.from(dependencyMap.entries());
    
    for (const [name, deps] of entries) {
      if (deps.length > 1) {
        const versions = new Set<string>(deps.map((d: any) => d.version));
        if (versions.size > 1) {
          // There's a conflict
          dependencyConflicts.push({
            name,
            versions: deps.map((d: any) => ({
              id: d.id,
              codebaseId: d.codebaseId,
              codebaseName: d.codebaseName,
              version: d.version
            })),
            // Recommend the highest version as default strategy
            recommendedVersion: Array.from(versions).sort().pop() || ''
          });
        }
      }
    }
    
    res.json(dependencyConflicts);
  });
  
  app.put('/api/dependencies/:id/resolve', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const resolutionSchema = z.object({
      resolvedVersion: z.string()
    });
    
    try {
      const { resolvedVersion } = resolutionSchema.parse(req.body);
      const dependency = await storage.updateDependency(id, {
        status: 'resolved',
        resolvedVersion
      });
      
      if (!dependency) {
        return res.status(404).json({ message: 'Dependency not found' });
      }
      
      broadcast('dependency_resolved', dependency);
      res.json(dependency);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid resolution data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to resolve dependency' });
    }
  });

  // Integration Routes
  app.post('/api/projects/:projectId/integration', async (req: Request, res: Response) => {
    const projectId = parseInt(req.params.projectId);
    
    try {
      // Create a new integration run
      const integration = await storage.createIntegration({
        projectId,
        status: 'running',
        conflictsDetected: 0,
        conflictsResolved: 0,
        dependenciesDetected: 0,
        dependenciesResolved: 0
      });
      
      // Get conflicts and dependencies for the project
      const conflicts = await storage.getConflictsByProjectId(projectId);
      const dependencies = await storage.getDependenciesByProjectId(projectId);
      
      // Count resolved conflicts and dependencies
      const resolvedConflicts = conflicts.filter(c => c.status === 'resolved').length;
      const resolvedDependencies = dependencies.filter(d => d.status === 'resolved').length;
      
      // Update the integration with real counts
      const updatedIntegration = await storage.updateIntegration(integration.id, {
        conflictsDetected: conflicts.length,
        conflictsResolved: resolvedConflicts,
        dependenciesDetected: dependencies.length,
        dependenciesResolved: resolvedDependencies
      });
      
      // Simulate integration process
      setTimeout(async () => {
        const completedIntegration = await storage.updateIntegration(integration.id, {
          status: 'completed',
          completedAt: new Date(),
          outputPath: '/path/to/merged/codebase',
          outputRepository: 'https://github.com/johndoe/integrated-project',
          outputBranch: 'main'
        });
        
        broadcast('integration_completed', completedIntegration);
      }, 3000);
      
      res.json(updatedIntegration);
    } catch (error) {
      console.error('Integration error:', error);
      res.status(500).json({ message: 'Failed to run integration' });
    }
  });
  
  app.get('/api/projects/:projectId/integrations', async (req: Request, res: Response) => {
    const projectId = parseInt(req.params.projectId);
    const integrations = await storage.getIntegrationsByProjectId(projectId);
    res.json(integrations);
  });
  
  app.get('/api/integrations/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const integration = await storage.getIntegration(id);
    
    if (!integration) {
      return res.status(404).json({ message: 'Integration not found' });
    }
    
    res.json(integration);
  });

  return httpServer;
}
