// Language-specific types
export type SupportedLanguage = 'JavaScript' | 'Python' | 'Java' | 'C#' | 'Ruby' | 'TypeScript' | 'PHP' | 'Go' | 'Swift' | 'Kotlin';

export type PackageManager = 'npm' | 'pip' | 'maven' | 'nuget' | 'gem' | 'composer' | 'go' | 'cargo' | 'gradle';

export type ConflictType = 'function' | 'method' | 'class' | 'variable' | 'import' | 'dependency' | 'other';
export type ConflictStatus = 'pending' | 'resolved' | 'ignored';
export type ConflictPriority = 'low' | 'medium' | 'high' | 'critical';
export type ConflictResolutionType = 'rename' | 'merge' | 'namespace' | 'keep_both' | 'use_first' | 'use_second' | 'custom';

export type DependencyStatus = 'detected' | 'resolved' | 'conflicted';
export type IntegrationStatus = 'pending' | 'running' | 'completed' | 'failed';

// API request/response types
export interface ProjectRequest {
  name: string;
  description?: string;
}

export interface CodebaseRequest {
  projectId: number;
  name: string;
  language: SupportedLanguage;
  repositoryUrl?: string;
  branch?: string;
  fileContent?: string; // For direct upload
}

export interface ConflictResolutionRequest {
  conflictId: number;
  resolutionType: ConflictResolutionType;
  resolvedCode?: string;
}

export interface IntegrationRequest {
  projectId: number;
  outputRepositoryUrl?: string;
  outputBranch?: string;
}

export interface DependencyResolutionRequest {
  dependencyId: number;
  resolvedVersion: string;
}

// Error types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Git integration types
export interface GitRepository {
  url: string;
  owner: string;
  name: string;
  branch: string;
  token?: string;
}

// Code parsing types
export interface ParsedCodeEntity {
  type: ConflictType;
  name: string;
  startLine: number;
  endLine: number;
  code: string;
  dependencies?: string[];
}

export interface ConflictCandidate {
  entity1: ParsedCodeEntity;
  entity2: ParsedCodeEntity;
  codebase1Id: number;
  codebase2Id: number;
  filePath1: string;
  filePath2: string;
  type: ConflictType;
  name: string;
  priority: ConflictPriority;
}

export interface SuggestedResolution {
  type: ConflictResolutionType;
  suggestedCode: string;
  explanation: string;
}

export interface DependencyConflict {
  name: string;
  versions: {
    codebaseId: number;
    codebaseName: string;
    version: string;
  }[];
  recommendedVersion: string;
  priority: ConflictPriority;
}
