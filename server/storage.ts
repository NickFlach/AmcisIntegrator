import {
  users, type User, type InsertUser,
  projects, type Project, type InsertProject,
  codebases, type Codebase, type InsertCodebase,
  conflicts, type Conflict, type InsertConflict,
  dependencies, type Dependency, type InsertDependency,
  integrations, type Integration, type InsertIntegration
} from "@shared/schema";
import { db } from './db';
import { and, eq } from 'drizzle-orm';

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Project methods
  getProject(id: number): Promise<Project | undefined>;
  getProjectsByUserId(userId: number): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;
  
  // Codebase methods
  getCodebase(id: number): Promise<Codebase | undefined>;
  getCodebasesByProjectId(projectId: number): Promise<Codebase[]>;
  createCodebase(codebase: InsertCodebase): Promise<Codebase>;
  updateCodebase(id: number, codebase: Partial<InsertCodebase>): Promise<Codebase | undefined>;
  deleteCodebase(id: number): Promise<boolean>;
  
  // Conflict methods
  getConflict(id: number): Promise<Conflict | undefined>;
  getConflictsByProjectId(projectId: number): Promise<Conflict[]>;
  createConflict(conflict: InsertConflict): Promise<Conflict>;
  updateConflict(id: number, conflict: Partial<InsertConflict>): Promise<Conflict | undefined>;
  deleteConflict(id: number): Promise<boolean>;
  
  // Dependency methods
  getDependency(id: number): Promise<Dependency | undefined>;
  getDependenciesByProjectId(projectId: number): Promise<Dependency[]>;
  getDependenciesByCodebaseId(codebaseId: number): Promise<Dependency[]>;
  createDependency(dependency: InsertDependency): Promise<Dependency>;
  updateDependency(id: number, dependency: Partial<InsertDependency>): Promise<Dependency | undefined>;
  deleteDependency(id: number): Promise<boolean>;
  
  // Integration methods
  getIntegration(id: number): Promise<Integration | undefined>;
  getIntegrationsByProjectId(projectId: number): Promise<Integration[]>;
  createIntegration(integration: InsertIntegration): Promise<Integration>;
  updateIntegration(id: number, integration: Partial<InsertIntegration>): Promise<Integration | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private projects: Map<number, Project>;
  private codebases: Map<number, Codebase>;
  private conflicts: Map<number, Conflict>;
  private dependencies: Map<number, Dependency>;
  private integrations: Map<number, Integration>;
  
  private currentUserId: number;
  private currentProjectId: number;
  private currentCodebaseId: number;
  private currentConflictId: number;
  private currentDependencyId: number;
  private currentIntegrationId: number;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.codebases = new Map();
    this.conflicts = new Map();
    this.dependencies = new Map();
    this.integrations = new Map();
    
    this.currentUserId = 1;
    this.currentProjectId = 1;
    this.currentCodebaseId = 1;
    this.currentConflictId = 1;
    this.currentDependencyId = 1;
    this.currentIntegrationId = 1;
    
    // Initialize with a default user
    this.createUser({
      username: 'johndoe',
      password: 'password123',
      email: 'john@example.com',
      githubUsername: 'johndoe',
      githubToken: ''
    });
    
    // Initialize with a demo project
    this.createProject({
      name: 'Web E-Commerce Integration',
      description: 'Integration of 3 codebases: front-end, payment API, and admin dashboard',
      userId: 1
    });
    
    // Initialize with demo codebases
    this.createCodebase({
      projectId: 1,
      name: 'Frontend Codebase',
      language: 'JavaScript',
      repositoryUrl: 'https://github.com/johndoe/frontend',
      branch: 'main'
    });
    
    this.createCodebase({
      projectId: 1,
      name: 'Payment API Codebase',
      language: 'JavaScript',
      repositoryUrl: 'https://github.com/johndoe/payment-api',
      branch: 'main'
    });
    
    this.createCodebase({
      projectId: 1,
      name: 'Admin Dashboard Codebase',
      language: 'Python',
      repositoryUrl: 'https://github.com/johndoe/admin-dashboard',
      branch: 'main'
    });
    
    // Initialize with demo conflicts
    this.createConflict({
      projectId: 1,
      type: 'function',
      name: 'processPayment()',
      codebase1Id: 1,
      codebase2Id: 2,
      file1Path: 'payment-service.js',
      file2Path: 'checkout-api.js',
      code1: `function processPayment(paymentDetails) {
  // Validate payment information
  if (!validateCard(paymentDetails.card)) {
    return { success: false, error: "Invalid card" };
  }
  
  // Process the payment
  const result = api.submitPayment(paymentDetails);
  
  // Return transaction result
  return { 
    success: result.status === "approved",
    transactionId: result.id
  };
}`,
      code2: `function processPayment(payment) {
  // Security verification
  const verified = securityUtils.verifyRequest(payment);
  if (!verified) {
    throw new SecurityException("Verification failed");
  }
  
  // Send to payment processor
  const response = gateway.processPayment({
    amount: payment.amount,
    currency: payment.currency,
    cardToken: payment.token
  });
  
  return {
    success: response.approved,
    reference: response.reference
  };
}`,
      status: 'pending',
      priority: 'high',
      suggestedCode: `function processFrontendPayment(paymentDetails) {
  // Validate payment information
  if (!validateCard(paymentDetails.card)) {
    return { success: false, error: "Invalid card" };
  }
  
  // Process the payment
  const result = api.submitPayment(paymentDetails);
  
  // Return transaction result
  return { 
    success: result.status === "approved",
    transactionId: result.id
  };
}`
    });
    
    this.createConflict({
      projectId: 1,
      type: 'class',
      name: 'User',
      codebase1Id: 3,
      codebase2Id: 2,
      file1Path: 'admin/models.py',
      file2Path: 'api/users.py',
      code1: `class User:
    def __init__(self, id, username, email, is_admin=False):
        self.id = id
        self.username = username
        self.email = email
        self.is_admin = is_admin
        
    def has_permission(self, permission):
        if self.is_admin:
            return True
        # Check specific permissions
        return False`,
      code2: `class User:
    def __init__(self, user_id, name, email, role="user"):
        self.user_id = user_id
        self.name = name
        self.email = email
        self.role = role
        self.created_at = datetime.now()
    
    def to_dict(self):
        return {
            "id": self.user_id,
            "name": self.name,
            "email": self.email,
            "role": self.role
        }`,
      status: 'resolved',
      resolution: 'merge',
      priority: 'medium',
      resolvedAt: new Date(),
      suggestedCode: `class User:
    """Base user class with merged functionality from both codebases"""
    def __init__(self, user_id, username, email, role="user", is_admin=False):
        self.user_id = user_id
        self.username = username
        self.email = email
        self.role = role
        self.is_admin = is_admin
        self.created_at = datetime.now()
    
    def has_permission(self, permission):
        if self.is_admin:
            return True
        # Check specific permissions
        return False
        
    def to_dict(self):
        return {
            "id": self.user_id,
            "name": self.username,
            "email": self.email,
            "role": self.role
        }`
    });
    
    // Initialize with demo dependencies
    this.createDependency({
      projectId: 1,
      codebaseId: 1,
      name: 'react',
      version: '16.8.0',
      packageManager: 'npm',
      status: 'conflicted'
    });
    
    this.createDependency({
      projectId: 1,
      codebaseId: 3,
      name: 'react',
      version: '18.2.0',
      packageManager: 'npm',
      status: 'conflicted'
    });
    
    this.createDependency({
      projectId: 1,
      codebaseId: 1,
      name: 'axios',
      version: '0.21.0',
      packageManager: 'npm',
      status: 'conflicted'
    });
    
    this.createDependency({
      projectId: 1,
      codebaseId: 2,
      name: 'axios',
      version: '1.0.0',
      packageManager: 'npm',
      status: 'conflicted'
    });
    
    this.createDependency({
      projectId: 1,
      codebaseId: 2,
      name: 'django',
      version: '3.2.0',
      packageManager: 'pip',
      status: 'conflicted'
    });
    
    this.createDependency({
      projectId: 1,
      codebaseId: 3,
      name: 'django',
      version: '4.1.0',
      packageManager: 'pip',
      status: 'conflicted'
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Project methods
  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjectsByUserId(userId: number): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(
      (project) => project.userId === userId
    );
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const now = new Date();
    const project: Project = { 
      ...insertProject, 
      id, 
      createdAt: now, 
      updatedAt: now 
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: number, partialProject: Partial<InsertProject>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const updatedProject = { 
      ...project, 
      ...partialProject, 
      updatedAt: new Date() 
    };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: number): Promise<boolean> {
    return this.projects.delete(id);
  }

  // Codebase methods
  async getCodebase(id: number): Promise<Codebase | undefined> {
    return this.codebases.get(id);
  }

  async getCodebasesByProjectId(projectId: number): Promise<Codebase[]> {
    return Array.from(this.codebases.values()).filter(
      (codebase) => codebase.projectId === projectId
    );
  }

  async createCodebase(insertCodebase: InsertCodebase): Promise<Codebase> {
    const id = this.currentCodebaseId++;
    const now = new Date();
    const codebase: Codebase = { 
      ...insertCodebase, 
      id, 
      createdAt: now
    };
    this.codebases.set(id, codebase);
    return codebase;
  }

  async updateCodebase(id: number, partialCodebase: Partial<InsertCodebase>): Promise<Codebase | undefined> {
    const codebase = this.codebases.get(id);
    if (!codebase) return undefined;
    
    const updatedCodebase = { 
      ...codebase, 
      ...partialCodebase
    };
    this.codebases.set(id, updatedCodebase);
    return updatedCodebase;
  }

  async deleteCodebase(id: number): Promise<boolean> {
    return this.codebases.delete(id);
  }

  // Conflict methods
  async getConflict(id: number): Promise<Conflict | undefined> {
    return this.conflicts.get(id);
  }

  async getConflictsByProjectId(projectId: number): Promise<Conflict[]> {
    return Array.from(this.conflicts.values()).filter(
      (conflict) => conflict.projectId === projectId
    );
  }

  async createConflict(insertConflict: InsertConflict): Promise<Conflict> {
    const id = this.currentConflictId++;
    const now = new Date();
    const conflict: Conflict = { 
      ...insertConflict, 
      id, 
      createdAt: now
    };
    this.conflicts.set(id, conflict);
    return conflict;
  }

  async updateConflict(id: number, partialConflict: Partial<InsertConflict>): Promise<Conflict | undefined> {
    const conflict = this.conflicts.get(id);
    if (!conflict) return undefined;
    
    const updatedConflict = { 
      ...conflict, 
      ...partialConflict
    };
    this.conflicts.set(id, updatedConflict);
    return updatedConflict;
  }

  async deleteConflict(id: number): Promise<boolean> {
    return this.conflicts.delete(id);
  }

  // Dependency methods
  async getDependency(id: number): Promise<Dependency | undefined> {
    return this.dependencies.get(id);
  }

  async getDependenciesByProjectId(projectId: number): Promise<Dependency[]> {
    return Array.from(this.dependencies.values()).filter(
      (dependency) => dependency.projectId === projectId
    );
  }

  async getDependenciesByCodebaseId(codebaseId: number): Promise<Dependency[]> {
    return Array.from(this.dependencies.values()).filter(
      (dependency) => dependency.codebaseId === codebaseId
    );
  }

  async createDependency(insertDependency: InsertDependency): Promise<Dependency> {
    const id = this.currentDependencyId++;
    const now = new Date();
    const dependency: Dependency = { 
      ...insertDependency, 
      id, 
      createdAt: now
    };
    this.dependencies.set(id, dependency);
    return dependency;
  }

  async updateDependency(id: number, partialDependency: Partial<InsertDependency>): Promise<Dependency | undefined> {
    const dependency = this.dependencies.get(id);
    if (!dependency) return undefined;
    
    const updatedDependency = { 
      ...dependency, 
      ...partialDependency
    };
    this.dependencies.set(id, updatedDependency);
    return updatedDependency;
  }

  async deleteDependency(id: number): Promise<boolean> {
    return this.dependencies.delete(id);
  }

  // Integration methods
  async getIntegration(id: number): Promise<Integration | undefined> {
    return this.integrations.get(id);
  }

  async getIntegrationsByProjectId(projectId: number): Promise<Integration[]> {
    return Array.from(this.integrations.values()).filter(
      (integration) => integration.projectId === projectId
    );
  }

  async createIntegration(insertIntegration: InsertIntegration): Promise<Integration> {
    const id = this.currentIntegrationId++;
    const now = new Date();
    const integration: Integration = { 
      ...insertIntegration, 
      id, 
      startedAt: now
    };
    this.integrations.set(id, integration);
    return integration;
  }

  async updateIntegration(id: number, partialIntegration: Partial<InsertIntegration>): Promise<Integration | undefined> {
    const integration = this.integrations.get(id);
    if (!integration) return undefined;
    
    const updatedIntegration = { 
      ...integration, 
      ...partialIntegration
    };
    this.integrations.set(id, updatedIntegration);
    return updatedIntegration;
  }
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Project methods
  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getProjectsByUserId(userId: number): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.userId, userId));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: number, partialProject: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...partialProject, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return result.count > 0;
  }

  // Codebase methods
  async getCodebase(id: number): Promise<Codebase | undefined> {
    const [codebase] = await db.select().from(codebases).where(eq(codebases.id, id));
    return codebase;
  }

  async getCodebasesByProjectId(projectId: number): Promise<Codebase[]> {
    return await db.select().from(codebases).where(eq(codebases.projectId, projectId));
  }

  async createCodebase(insertCodebase: InsertCodebase): Promise<Codebase> {
    const [codebase] = await db.insert(codebases).values(insertCodebase).returning();
    return codebase;
  }

  async updateCodebase(id: number, partialCodebase: Partial<InsertCodebase>): Promise<Codebase | undefined> {
    const [codebase] = await db
      .update(codebases)
      .set(partialCodebase)
      .where(eq(codebases.id, id))
      .returning();
    return codebase;
  }

  async deleteCodebase(id: number): Promise<boolean> {
    const result = await db.delete(codebases).where(eq(codebases.id, id));
    return result.count > 0;
  }

  // Conflict methods
  async getConflict(id: number): Promise<Conflict | undefined> {
    const [conflict] = await db.select().from(conflicts).where(eq(conflicts.id, id));
    return conflict;
  }

  async getConflictsByProjectId(projectId: number): Promise<Conflict[]> {
    return await db.select().from(conflicts).where(eq(conflicts.projectId, projectId));
  }

  async createConflict(insertConflict: InsertConflict): Promise<Conflict> {
    const [conflict] = await db.insert(conflicts).values(insertConflict).returning();
    return conflict;
  }

  async updateConflict(id: number, partialConflict: Partial<InsertConflict>): Promise<Conflict | undefined> {
    const [conflict] = await db
      .update(conflicts)
      .set(partialConflict)
      .where(eq(conflicts.id, id))
      .returning();
    return conflict;
  }

  async deleteConflict(id: number): Promise<boolean> {
    const result = await db.delete(conflicts).where(eq(conflicts.id, id));
    return result.count > 0;
  }

  // Dependency methods
  async getDependency(id: number): Promise<Dependency | undefined> {
    const [dependency] = await db.select().from(dependencies).where(eq(dependencies.id, id));
    return dependency;
  }

  async getDependenciesByProjectId(projectId: number): Promise<Dependency[]> {
    return await db.select().from(dependencies).where(eq(dependencies.projectId, projectId));
  }

  async getDependenciesByCodebaseId(codebaseId: number): Promise<Dependency[]> {
    return await db.select().from(dependencies).where(eq(dependencies.codebaseId, codebaseId));
  }

  async createDependency(insertDependency: InsertDependency): Promise<Dependency> {
    const [dependency] = await db.insert(dependencies).values(insertDependency).returning();
    return dependency;
  }

  async updateDependency(id: number, partialDependency: Partial<InsertDependency>): Promise<Dependency | undefined> {
    const [dependency] = await db
      .update(dependencies)
      .set(partialDependency)
      .where(eq(dependencies.id, id))
      .returning();
    return dependency;
  }

  async deleteDependency(id: number): Promise<boolean> {
    const result = await db.delete(dependencies).where(eq(dependencies.id, id));
    return result.count > 0;
  }

  // Integration methods
  async getIntegration(id: number): Promise<Integration | undefined> {
    const [integration] = await db.select().from(integrations).where(eq(integrations.id, id));
    return integration;
  }

  async getIntegrationsByProjectId(projectId: number): Promise<Integration[]> {
    return await db.select().from(integrations).where(eq(integrations.projectId, projectId));
  }

  async createIntegration(insertIntegration: InsertIntegration): Promise<Integration> {
    const [integration] = await db.insert(integrations).values(insertIntegration).returning();
    return integration;
  }

  async updateIntegration(id: number, partialIntegration: Partial<InsertIntegration>): Promise<Integration | undefined> {
    const [integration] = await db
      .update(integrations)
      .set(partialIntegration)
      .where(eq(integrations.id, id))
      .returning();
    return integration;
  }
}

// Use DatabaseStorage instead of MemStorage
export const storage = new DatabaseStorage();
