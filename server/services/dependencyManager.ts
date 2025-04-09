import { SupportedLanguage, PackageManager, DependencyConflict, ConflictPriority } from '@shared/types';
import type { Dependency, Codebase } from '@shared/schema';

/**
 * Service for managing dependencies across codebases
 */
export class DependencyManagerService {
  /**
   * Get the appropriate package manager for a language
   * @param language The programming language
   */
  getPackageManagerForLanguage(language: SupportedLanguage): PackageManager {
    switch (language) {
      case 'JavaScript':
      case 'TypeScript':
        return 'npm';
      case 'Python':
        return 'pip';
      case 'Java':
        return 'maven';
      case 'C#':
        return 'nuget';
      case 'Ruby':
        return 'gem';
      case 'PHP':
        return 'composer';
      case 'Go':
        return 'go';
      case 'Swift':
      case 'Kotlin':
        return 'gradle';
      default:
        return 'npm'; // Default to npm for unknown languages
    }
  }
  
  /**
   * Get the default package file for a package manager
   * @param packageManager The package manager
   */
  getPackageFileForManager(packageManager: PackageManager): string {
    switch (packageManager) {
      case 'npm':
        return 'package.json';
      case 'pip':
        return 'requirements.txt';
      case 'maven':
        return 'pom.xml';
      case 'nuget':
        return 'packages.config';
      case 'gem':
        return 'Gemfile';
      case 'composer':
        return 'composer.json';
      case 'go':
        return 'go.mod';
      case 'cargo':
        return 'Cargo.toml';
      case 'gradle':
        return 'build.gradle';
      default:
        return '';
    }
  }
  
  /**
   * Detect dependency conflicts across codebases
   * @param dependencies List of all dependencies
   * @param codebases List of all codebases
   */
  detectConflicts(dependencies: Dependency[], codebases: Map<number, Codebase>): DependencyConflict[] {
    const conflicts: DependencyConflict[] = [];
    
    // Group dependencies by name
    const dependencyMap = new Map<string, Dependency[]>();
    
    for (const dep of dependencies) {
      if (!dependencyMap.has(dep.name)) {
        dependencyMap.set(dep.name, []);
      }
      dependencyMap.get(dep.name)!.push(dep);
    }
    
    // Find conflicts (dependencies with the same name but different versions)
    for (const [name, deps] of dependencyMap.entries()) {
      if (deps.length > 1) {
        const versions = new Set(deps.map(d => d.version));
        
        if (versions.size > 1) {
          // Create conflict information
          const conflictVersions = deps.map(dep => ({
            codebaseId: dep.codebaseId,
            codebaseName: codebases.get(dep.codebaseId)?.name || `Codebase ${dep.codebaseId}`,
            version: dep.version
          }));
          
          const recommendedVersion = this.recommendVersion(deps);
          const priority = this.assessPriority(name, deps);
          
          conflicts.push({
            name,
            versions: conflictVersions,
            recommendedVersion,
            priority
          });
        }
      }
    }
    
    return conflicts;
  }
  
  /**
   * Recommend a version to resolve a dependency conflict
   * @param dependencies Conflicting dependencies
   */
  recommendVersion(dependencies: Dependency[]): string {
    // In a real implementation, this would use semantic versioning rules
    // and consider compatibility, security updates, etc.
    
    // For this demo, we'll use a simple heuristic - prefer the newest version
    // based on simple version string comparison
    
    const versions = dependencies.map(d => d.version);
    
    // Try to extract semantic versions (x.y.z)
    const semanticVersions = versions.filter(v => /^\d+\.\d+\.\d+$/.test(v));
    
    if (semanticVersions.length > 0) {
      // Sort by version components
      return semanticVersions.sort((a, b) => {
        const aParts = a.split('.').map(Number);
        const bParts = b.split('.').map(Number);
        
        for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
          const aVal = i < aParts.length ? aParts[i] : 0;
          const bVal = i < bParts.length ? bParts[i] : 0;
          
          if (aVal !== bVal) {
            return bVal - aVal; // Descending order, return newest first
          }
        }
        
        return 0;
      })[0];
    }
    
    // Handle non-semantic versions
    return versions.sort()[versions.length - 1]; // Simple lexicographic sort, get the "highest"
  }
  
  /**
   * Assess the priority of a dependency conflict
   * @param name Dependency name
   * @param dependencies Conflicting dependencies
   */
  assessPriority(name: string, dependencies: Dependency[]): ConflictPriority {
    // In a real implementation, this would consider factors like:
    // - How major the version difference is
    // - Whether this is a core framework or minor utility
    // - Whether the package is known to have breaking changes
    // - Security implications
    
    // For this demo, use some simple heuristics
    
    // Major framework detection
    const majorFrameworks = ['react', 'angular', 'vue', 'django', 'flask', 'spring', 'laravel', 'express'];
    if (majorFrameworks.includes(name.toLowerCase())) {
      return 'high';
    }
    
    // Check for major version differences
    const versions = dependencies.map(d => d.version);
    const majorVersions = new Set(versions.map(v => {
      const match = v.match(/^(\d+)\./);
      return match ? match[1] : v;
    }));
    
    if (majorVersions.size > 1) {
      return 'high';
    }
    
    // Check for minor version differences
    const minorVersions = new Set(versions.map(v => {
      const match = v.match(/^(\d+\.\d+)\./);
      return match ? match[1] : v;
    }));
    
    if (minorVersions.size > 1) {
      return 'medium';
    }
    
    // Default to low priority for patch-level differences
    return 'low';
  }
  
  /**
   * Generate merged dependency file content
   * @param dependencies List of resolved dependencies
   * @param packageManager The package manager to generate for
   */
  generateMergedDependencies(dependencies: Dependency[], packageManager: PackageManager): string {
    // Group dependencies by name and take the resolved version
    const mergedDeps = new Map<string, string>();
    
    for (const dep of dependencies) {
      const version = dep.resolvedVersion || dep.version;
      mergedDeps.set(dep.name, version);
    }
    
    // Generate appropriate file content for the package manager
    switch (packageManager) {
      case 'npm':
        return this.generateNpmDependencies(mergedDeps);
      case 'pip':
        return this.generatePipDependencies(mergedDeps);
      case 'maven':
        return this.generateMavenDependencies(mergedDeps);
      // Add more package managers as needed
      default:
        return `# Generated dependencies for ${packageManager}\n# Format not implemented, please review\n` +
          Array.from(mergedDeps.entries())
            .map(([name, version]) => `${name}: ${version}`)
            .join('\n');
    }
  }
  
  /**
   * Generate package.json dependencies section
   */
  private generateNpmDependencies(dependencies: Map<string, string>): string {
    const depObject: Record<string, string> = {};
    
    for (const [name, version] of dependencies.entries()) {
      depObject[name] = version;
    }
    
    return JSON.stringify({
      dependencies: depObject
    }, null, 2);
  }
  
  /**
   * Generate requirements.txt content
   */
  private generatePipDependencies(dependencies: Map<string, string>): string {
    return Array.from(dependencies.entries())
      .map(([name, version]) => `${name}==${version}`)
      .join('\n');
  }
  
  /**
   * Generate Maven dependencies XML
   */
  private generateMavenDependencies(dependencies: Map<string, string>): string {
    let xml = '<dependencies>\n';
    
    for (const [name, version] of dependencies.entries()) {
      // Assume a simple groupId:artifactId pattern
      const parts = name.split(':');
      const groupId = parts.length > 1 ? parts[0] : 'unknown';
      const artifactId = parts.length > 1 ? parts[1] : name;
      
      xml += `  <dependency>\n`;
      xml += `    <groupId>${groupId}</groupId>\n`;
      xml += `    <artifactId>${artifactId}</artifactId>\n`;
      xml += `    <version>${version}</version>\n`;
      xml += `  </dependency>\n`;
    }
    
    xml += '</dependencies>';
    return xml;
  }
}
