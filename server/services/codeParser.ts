import { SupportedLanguage, ParsedCodeEntity, ConflictType, ConflictPriority, ConflictCandidate } from '@shared/types';
import type { Codebase } from '@shared/schema';

/**
 * Service for parsing codebases and extracting entities that could have conflicts
 */
export class CodeParserService {
  /**
   * Parse code content and extract entities (functions, classes, etc.)
   * @param content The content of the file to parse
   * @param language The programming language of the code
   * @param filePath The path of the file
   */
  parseEntities(content: string, language: SupportedLanguage, filePath: string): ParsedCodeEntity[] {
    // In a real implementation, this would use language-specific parsers
    // For this demo, we'll use a simplified approach with regex
    
    const entities: ParsedCodeEntity[] = [];
    
    switch (language) {
      case 'JavaScript':
      case 'TypeScript':
        // Extract functions
        const functionRegex = /function\s+(\w+)\s*\([^)]*\)\s*\{([\s\S]*?)\}/g;
        let match;
        while ((match = functionRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'function',
            name,
            startLine,
            endLine,
            code
          });
        }
        
        // Extract classes
        const classRegex = /class\s+(\w+)(?:\s+extends\s+\w+)?\s*\{([\s\S]*?)\}/g;
        while ((match = classRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'class',
            name,
            startLine,
            endLine,
            code
          });
        }
        break;
        
      case 'Python':
        // Extract functions
        const pyFunctionRegex = /def\s+(\w+)\s*\([^)]*\)(?:\s*->.*?)?\s*:([\s\S]*?)(?=\n\S|$)/g;
        while ((match = pyFunctionRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'function',
            name,
            startLine,
            endLine,
            code
          });
        }
        
        // Extract classes
        const pyClassRegex = /class\s+(\w+)(?:\s*\([^)]*\))?\s*:([\s\S]*?)(?=\n\S|$)/g;
        while ((match = pyClassRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'class',
            name,
            startLine,
            endLine,
            code
          });
        }
        break;
        
      case 'Java':
        // Extract methods
        const javaMethodRegex = /(?:public|protected|private|static|\s) +[\w\<\>\[\]]+\s+(\w+) *\([^)]*\) *(?:\{|throws [^{]+\{)([\s\S]*?)}/g;
        while ((match = javaMethodRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'method',
            name,
            startLine,
            endLine,
            code
          });
        }
        
        // Extract classes
        const javaClassRegex = /(?:public|protected|private|static|\s) +class +(\w+)(?:\s+extends\s+\w+)?(?:\s+implements\s+[^{]+)? *\{([\s\S]*?)}/g;
        while ((match = javaClassRegex.exec(content)) !== null) {
          const name = match[1];
          const code = match[0];
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, match.index + code.length);
          
          entities.push({
            type: 'class',
            name,
            startLine,
            endLine,
            code
          });
        }
        break;
        
      default:
        // For other languages, provide a basic implementation
        console.log(`Full parsing not implemented for ${language}, using basic extraction`);
        
        // Extract anything that looks like a function/method definition
        const genericFunctionRegex = /(?:function|def|public|private|protected)\s+(\w+)\s*\(/g;
        while ((match = genericFunctionRegex.exec(content)) !== null) {
          const name = match[1];
          // Get an approximate code block (this is a simplification)
          const approxEndIndex = content.indexOf('\n\n', match.index);
          const endIndex = approxEndIndex > match.index ? approxEndIndex : content.length;
          const code = content.substring(match.index, endIndex);
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, endIndex);
          
          entities.push({
            type: 'function',
            name,
            startLine,
            endLine,
            code
          });
        }
        
        // Extract anything that looks like a class definition
        const genericClassRegex = /class\s+(\w+)/g;
        while ((match = genericClassRegex.exec(content)) !== null) {
          const name = match[1];
          // Get an approximate code block (this is a simplification)
          const approxEndIndex = content.indexOf('\n\n', match.index);
          const endIndex = approxEndIndex > match.index ? approxEndIndex : content.length;
          const code = content.substring(match.index, endIndex);
          const startLine = this.getLineNumber(content, match.index);
          const endLine = this.getLineNumber(content, endIndex);
          
          entities.push({
            type: 'class',
            name,
            startLine,
            endLine,
            code
          });
        }
    }
    
    return entities;
  }
  
  /**
   * Find potential conflicts between two codebases
   * @param codebase1Entities Entities from the first codebase
   * @param codebase2Entities Entities from the second codebase
   * @param codebase1 First codebase metadata
   * @param codebase2 Second codebase metadata
   */
  findConflicts(
    codebase1Entities: Map<string, ParsedCodeEntity[]>, 
    codebase2Entities: Map<string, ParsedCodeEntity[]>,
    codebase1: Codebase,
    codebase2: Codebase
  ): ConflictCandidate[] {
    const conflicts: ConflictCandidate[] = [];
    
    // Flatten the entities from file paths into a single array
    const flattenEntities = (entitiesMap: Map<string, ParsedCodeEntity[]>): { entity: ParsedCodeEntity, filePath: string }[] => {
      const result: { entity: ParsedCodeEntity, filePath: string }[] = [];
      for (const [filePath, entities] of entitiesMap.entries()) {
        for (const entity of entities) {
          result.push({ entity, filePath });
        }
      }
      return result;
    };
    
    const entities1 = flattenEntities(codebase1Entities);
    const entities2 = flattenEntities(codebase2Entities);
    
    // Find entities with the same name and type
    for (const { entity: entity1, filePath: filePath1 } of entities1) {
      for (const { entity: entity2, filePath: filePath2 } of entities2) {
        if (entity1.name === entity2.name && entity1.type === entity2.type) {
          // Determine conflict priority
          let priority: ConflictPriority = 'medium';
          
          // Simplistic priority logic - could be more sophisticated in a real implementation
          if (entity1.type === 'class' || entity1.name.startsWith('process') || entity1.name.startsWith('handle')) {
            priority = 'high';
          } else if (entity1.name.startsWith('get') || entity1.name.startsWith('set')) {
            priority = 'low';
          }
          
          conflicts.push({
            entity1,
            entity2,
            codebase1Id: codebase1.id,
            codebase2Id: codebase2.id,
            filePath1,
            filePath2,
            type: entity1.type as ConflictType,
            name: entity1.name,
            priority
          });
        }
      }
    }
    
    return conflicts;
  }
  
  /**
   * Extract dependencies from package files
   * @param content The content of the package file
   * @param packageManager The package manager (npm, pip, etc.)
   */
  extractDependencies(content: string, packageManager: string): Map<string, string> {
    const dependencies = new Map<string, string>();
    
    switch (packageManager) {
      case 'npm':
        try {
          // Parse package.json
          const packageJson = JSON.parse(content);
          const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
          
          for (const [name, version] of Object.entries(deps)) {
            dependencies.set(name, version as string);
          }
        } catch (error) {
          console.error('Error parsing package.json:', error);
        }
        break;
        
      case 'pip':
        // Parse requirements.txt
        const lines = content.split('\n');
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine && !trimmedLine.startsWith('#')) {
            const parts = trimmedLine.split('==');
            if (parts.length === 2) {
              dependencies.set(parts[0].trim(), parts[1].trim());
            } else {
              // Handle other formats like >= or just the package name
              const name = trimmedLine.split(/[><=]/)[0].trim();
              dependencies.set(name, 'latest');
            }
          }
        }
        break;
        
      // Add more package managers as needed
      
      default:
        console.log(`Dependency extraction not implemented for ${packageManager}`);
    }
    
    return dependencies;
  }
  
  /**
   * Get the line number for a position in the text
   * @param text The full text
   * @param position The character position
   */
  private getLineNumber(text: string, position: number): number {
    const textBefore = text.substring(0, position);
    return (textBefore.match(/\n/g) || []).length + 1;
  }
}
