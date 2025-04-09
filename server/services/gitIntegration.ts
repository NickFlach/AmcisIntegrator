import { GitRepository } from '@shared/types';
import { simpleGit, SimpleGit, SimpleGitOptions } from 'simple-git';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

/**
 * Service for integrating with Git repositories
 */
export class GitIntegrationService {
  private baseDir: string;
  private git: SimpleGit;
  
  /**
   * Initialize the Git integration service
   */
  constructor() {
    // Create temp directory for Git operations
    this.baseDir = path.join(os.tmpdir(), 'amcis-git-repos');
    
    // Configure simple-git
    const options: SimpleGitOptions = {
      baseDir: this.baseDir,
      binary: 'git',
      maxConcurrentProcesses: 6,
    };
    
    this.git = simpleGit(options);
    
    // Ensure the base directory exists
    this.ensureBaseDir();
  }
  
  /**
   * Clone a Git repository
   * @param repository The repository information
   * @returns Path to the cloned repository
   */
  async cloneRepository(repository: GitRepository): Promise<string> {
    await this.ensureBaseDir();
    
    const repoDir = this.getRepoDir(repository);
    
    // Check if repo already exists
    try {
      await fs.access(repoDir);
      
      // Repo exists, pull latest changes
      const git = simpleGit(repoDir);
      await git.fetch('origin');
      await git.checkout(repository.branch);
      await git.pull('origin', repository.branch);
      
      return repoDir;
    } catch (error) {
      // Repo doesn't exist, clone it
      const cloneOptions: string[] = ['--depth=1'];
      
      if (repository.branch) {
        cloneOptions.push(`--branch=${repository.branch}`);
      }
      
      // Add authentication if token is provided
      let cloneUrl = repository.url;
      if (repository.token) {
        // Insert token into URL for GitHub/GitLab
        cloneUrl = cloneUrl.replace(
          /^https:\/\//,
          `https://${repository.token}@`
        );
      }
      
      await this.git.clone(cloneUrl, repoDir, cloneOptions);
      return repoDir;
    }
  }
  
  /**
   * Get file content from a repository
   * @param repository The repository information
   * @param filePath Path to the file within the repository
   * @returns File content as string
   */
  async getFileContent(repository: GitRepository, filePath: string): Promise<string> {
    const repoDir = await this.cloneRepository(repository);
    const fullPath = path.join(repoDir, filePath);
    
    try {
      return await fs.readFile(fullPath, 'utf8');
    } catch (error) {
      throw new Error(`Failed to read file ${filePath}: ${error}`);
    }
  }
  
  /**
   * Write file content to a repository
   * @param repository The repository information
   * @param filePath Path to the file within the repository
   * @param content Content to write
   */
  async writeFileContent(repository: GitRepository, filePath: string, content: string): Promise<void> {
    const repoDir = await this.cloneRepository(repository);
    const fullPath = path.join(repoDir, filePath);
    
    // Ensure directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    
    try {
      await fs.writeFile(fullPath, content, 'utf8');
    } catch (error) {
      throw new Error(`Failed to write file ${filePath}: ${error}`);
    }
  }
  
  /**
   * Commit and push changes to a repository
   * @param repository The repository information
   * @param message Commit message
   * @param filePaths Specific files to commit (or undefined for all changes)
   */
  async commitAndPush(repository: GitRepository, message: string, filePaths?: string[]): Promise<void> {
    const repoDir = await this.cloneRepository(repository);
    const git = simpleGit(repoDir);
    
    if (filePaths && filePaths.length > 0) {
      await git.add(filePaths);
    } else {
      await git.add('.');
    }
    
    await git.commit(message);
    
    // Set up remote authentication if token is provided
    if (repository.token) {
      const remoteUrl = repository.url.replace(
        /^https:\/\//,
        `https://${repository.token}@`
      );
      await git.removeRemote('origin').catch(() => {/* Ignore if it doesn't exist */});
      await git.addRemote('origin', remoteUrl);
    }
    
    await git.push('origin', repository.branch);
  }
  
  /**
   * Create a new branch in a repository
   * @param repository The repository information
   * @param newBranch Name of the new branch
   * @param baseBranch Base branch to create from (defaults to repository branch)
   */
  async createBranch(repository: GitRepository, newBranch: string, baseBranch?: string): Promise<void> {
    const repoDir = await this.cloneRepository(repository);
    const git = simpleGit(repoDir);
    
    // Checkout the base branch
    const base = baseBranch || repository.branch;
    await git.checkout(base);
    
    // Create and checkout the new branch
    await git.checkoutBranch(newBranch, base);
    
    // Update the repository object to use the new branch
    repository.branch = newBranch;
  }
  
  /**
   * Create a pull/merge request (via API, not git command)
   * @param repository The repository information
   * @param sourceBranch Source branch
   * @param targetBranch Target branch
   * @param title PR title
   * @param description PR description
   */
  async createPullRequest(
    repository: GitRepository,
    sourceBranch: string,
    targetBranch: string,
    title: string,
    description: string
  ): Promise<string> {
    // This would be implemented using GitHub/GitLab API
    // For demo purposes, return a mock URL
    
    const isGitHub = repository.url.includes('github.com');
    const isGitLab = repository.url.includes('gitlab.com');
    
    if (isGitHub) {
      return `https://github.com/${repository.owner}/${repository.name}/pull/new/${sourceBranch}`;
    } else if (isGitLab) {
      return `https://gitlab.com/${repository.owner}/${repository.name}/-/merge_requests/new?merge_request[source_branch]=${sourceBranch}&merge_request[target_branch]=${targetBranch}`;
    } else {
      return `Pull request created: ${title} (${sourceBranch} → ${targetBranch})`;
    }
  }
  
  /**
   * Ensure the base directory exists
   */
  private async ensureBaseDir(): Promise<void> {
    try {
      await fs.access(this.baseDir);
    } catch (error) {
      await fs.mkdir(this.baseDir, { recursive: true });
    }
  }
  
  /**
   * Get the directory for a specific repository
   */
  private getRepoDir(repository: GitRepository): string {
    // Extract owner and name from URL if not provided
    const owner = repository.owner || this.extractOwnerFromUrl(repository.url);
    const name = repository.name || this.extractNameFromUrl(repository.url);
    
    return path.join(this.baseDir, `${owner}_${name}`);
  }
  
  /**
   * Extract repository owner from URL
   */
  private extractOwnerFromUrl(url: string): string {
    // Handle GitHub or GitLab style URLs
    const match = url.match(/github\.com[\/:]([^\/]+)\/|gitlab\.com[\/:]([^\/]+)\/|bitbucket\.org[\/:]([^\/]+)\//);
    return match ? match[1] || match[2] || match[3] || 'unknown' : 'unknown';
  }
  
  /**
   * Extract repository name from URL
   */
  private extractNameFromUrl(url: string): string {
    // Handle GitHub or GitLab style URLs
    const match = url.match(/github\.com[\/:](?:[^\/]+)\/([^\/\.]+)|gitlab\.com[\/:](?:[^\/]+)\/([^\/\.]+)|bitbucket\.org[\/:](?:[^\/]+)\/([^\/\.]+)/);
    return match ? match[1] || match[2] || match[3] || 'repo' : 'repo';
  }
}
