import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  githubUsername: text("github_username"),
  githubToken: text("github_token"),
});

// Project model representing a multi-codebase integration project
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: integer("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Codebase model representing a single codebase within a project
export const codebases = pgTable("codebases", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  name: text("name").notNull(),
  language: text("language").notNull(),
  repositoryUrl: text("repository_url"),
  branch: text("branch").default("main"),
  path: text("path"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Conflict model representing detected conflicts between codebases
export const conflicts = pgTable("conflicts", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  type: text("type").notNull(), // function, class, variable, etc.
  name: text("name").notNull(), // name of the conflicting entity
  codebase1Id: integer("codebase1_id").references(() => codebases.id),
  codebase2Id: integer("codebase2_id").references(() => codebases.id),
  file1Path: text("file1_path"),
  file2Path: text("file2_path"),
  code1: text("code1"),
  code2: text("code2"),
  status: text("status").default("pending"), // pending, resolved, ignored
  resolution: text("resolution"), // how the conflict was resolved
  suggestedCode: text("suggested_code"), // suggested resolution code
  priority: text("priority").default("medium"), // low, medium, high, critical
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Dependency model representing detected dependencies in codebases
export const dependencies = pgTable("dependencies", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  codebaseId: integer("codebase_id").references(() => codebases.id),
  name: text("name").notNull(),
  version: text("version").notNull(),
  packageManager: text("package_manager"), // npm, pip, maven, etc.
  status: text("status").default("detected"), // detected, resolved, conflicted
  resolvedVersion: text("resolved_version"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Integration model representing an integration run
export const integrations = pgTable("integrations", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  status: text("status").default("pending"), // pending, running, completed, failed
  conflictsDetected: integer("conflicts_detected").default(0),
  conflictsResolved: integer("conflicts_resolved").default(0),
  dependenciesDetected: integer("dependencies_detected").default(0),
  dependenciesResolved: integer("dependencies_resolved").default(0),
  outputPath: text("output_path"),
  outputRepository: text("output_repository"),
  outputBranch: text("output_branch"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users);
export const insertProjectSchema = createInsertSchema(projects);
export const insertCodebaseSchema = createInsertSchema(codebases);
export const insertConflictSchema = createInsertSchema(conflicts);
export const insertDependencySchema = createInsertSchema(dependencies);
export const insertIntegrationSchema = createInsertSchema(integrations);

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type InsertCodebase = z.infer<typeof insertCodebaseSchema>;
export type InsertConflict = z.infer<typeof insertConflictSchema>;
export type InsertDependency = z.infer<typeof insertDependencySchema>;
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;

export type User = typeof users.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Codebase = typeof codebases.$inferSelect;
export type Conflict = typeof conflicts.$inferSelect;
export type Dependency = typeof dependencies.$inferSelect;
export type Integration = typeof integrations.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  codebases: many(codebases),
  conflicts: many(conflicts),
  dependencies: many(dependencies),
  integrations: many(integrations),
}));

export const codebasesRelations = relations(codebases, ({ one, many }) => ({
  project: one(projects, {
    fields: [codebases.projectId],
    references: [projects.id],
  }),
  dependencies: many(dependencies),
  conflictsAsCodebase1: many(conflicts, { relationName: "codebase1" }),
  conflictsAsCodebase2: many(conflicts, { relationName: "codebase2" }),
}));

export const conflictsRelations = relations(conflicts, ({ one }) => ({
  project: one(projects, {
    fields: [conflicts.projectId],
    references: [projects.id],
  }),
  codebase1: one(codebases, {
    fields: [conflicts.codebase1Id],
    references: [codebases.id],
    relationName: "codebase1",
  }),
  codebase2: one(codebases, {
    fields: [conflicts.codebase2Id],
    references: [codebases.id],
    relationName: "codebase2",
  }),
}));

export const dependenciesRelations = relations(dependencies, ({ one }) => ({
  project: one(projects, {
    fields: [dependencies.projectId],
    references: [projects.id],
  }),
  codebase: one(codebases, {
    fields: [dependencies.codebaseId],
    references: [codebases.id],
  }),
}));

export const integrationsRelations = relations(integrations, ({ one }) => ({
  project: one(projects, {
    fields: [integrations.projectId],
    references: [projects.id],
  }),
}));
