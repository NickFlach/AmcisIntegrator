import { SupportedLanguage, ParsedCodeEntity, ConflictType, ConflictCandidate } from '@shared/types';

/**
 * Client-side utilities for code parsing and analysis
 * These functions are simplified versions of what would be in a full implementation
 */

/**
 * Extract function and class names from code using regex
 * This is a simplified parser - in a real app, you'd use a proper AST parser
 */
export function extractEntities(code: string, language: SupportedLanguage): ParsedCodeEntity[] {
  const entities: ParsedCodeEntity[] = [];
  
  // Simple regex-based extraction
  if (language === 'JavaScript' || language === 'TypeScript') {
    // Extract functions
    const functionRegex = /function\s+(\w+)\s*\([^)]*\)\s*\{/g;
    let match;
    while ((match = functionRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 5; // Approximation
      
      entities.push({
        type: 'function',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
    
    // Extract classes
    const classRegex = /class\s+(\w+)(?:\s+extends\s+\w+)?\s*\{/g;
    while ((match = classRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 10; // Approximation
      
      entities.push({
        type: 'class',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
  } else if (language === 'Python') {
    // Extract functions
    const functionRegex = /def\s+(\w+)\s*\(/g;
    let match;
    while ((match = functionRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 5; // Approximation
      
      entities.push({
        type: 'function',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
    
    // Extract classes
    const classRegex = /class\s+(\w+)(?:\s*\([^)]*\))?\s*:/g;
    while ((match = classRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 10; // Approximation
      
      entities.push({
        type: 'class',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
  } else if (language === 'Java') {
    // Extract methods
    const methodRegex = /(?:public|protected|private|static)\s+\w+\s+(\w+)\s*\(/g;
    let match;
    while ((match = methodRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 5; // Approximation
      
      entities.push({
        type: 'method',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
    
    // Extract classes
    const classRegex = /(?:public|protected|private)\s+class\s+(\w+)/g;
    while ((match = classRegex.exec(code)) !== null) {
      const name = match[1];
      const startLine = getLineNumber(code, match.index);
      const endLine = startLine + 15; // Approximation
      
      entities.push({
        type: 'class',
        name,
        startLine,
        endLine,
        code: match[0]
      });
    }
  }
  
  return entities;
}

/**
 * Get line number for a position in text
 */
function getLineNumber(text: string, position: number): number {
  return text.substring(0, position).split('\n').length;
}

/**
 * Detect potential conflicts between two code snippets
 */
export function detectConflicts(
  code1: string, 
  code2: string, 
  language1: SupportedLanguage,
  language2: SupportedLanguage,
  filePath1: string,
  filePath2: string
): ConflictCandidate[] {
  // Extract entities from both code snippets
  const entities1 = extractEntities(code1, language1);
  const entities2 = extractEntities(code2, language2);
  
  const conflicts: ConflictCandidate[] = [];
  
  // Compare entities for name conflicts
  for (const entity1 of entities1) {
    for (const entity2 of entities2) {
      if (entity1.name === entity2.name && entity1.type === entity2.type) {
        // They have the same name and type, potential conflict
        let priority: 'low' | 'medium' | 'high' | 'critical' = 'medium';
        
        // Simple priority heuristic
        if (entity1.type === 'class' || entity1.name.startsWith('process')) {
          priority = 'high';
        } else if (entity1.name.startsWith('get') || entity1.name.startsWith('set')) {
          priority = 'low';
        }
        
        conflicts.push({
          entity1,
          entity2,
          codebase1Id: 0, // These would be real IDs in a full implementation
          codebase2Id: 0,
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
 * Generate a suggested resolution for a conflict
 */
export function suggestResolution(
  conflict: ConflictCandidate
): { code: string; explanation: string } {
  // This is a simplified implementation
  // In a real app, this would use more sophisticated techniques
  
  const { entity1, entity2, type, name, filePath1 } = conflict;
  
  if (type === 'function' || type === 'method') {
    // Suggest renaming the function with file prefix
    const fileName = filePath1.split('/').pop()?.split('.')[0] || 'file1';
    const newName = `${name}_${fileName}`;
    
    let newCode = entity1.code;
    
    if (entity1.code.includes('function ')) {
      // JavaScript function
      newCode = entity1.code.replace(
        new RegExp(`function\\s+${name}\\s*\\(`), 
        `function ${newName}(`
      );
    } else if (entity1.code.includes('def ')) {
      // Python function
      newCode = entity1.code.replace(
        new RegExp(`def\\s+${name}\\s*\\(`), 
        `def ${newName}(`
      );
    } else {
      // Java/other method
      newCode = entity1.code.replace(
        new RegExp(`\\s${name}\\s*\\(`), 
        ` ${newName}(`
      );
    }
    
    return {
      code: newCode,
      explanation: `Renamed the ${type} '${name}' to '${newName}' to avoid conflict with the same ${type} in another codebase.`
    };
  } else if (type === 'class') {
    // For classes, suggest merging if they seem compatible
    if (entity1.code.length < 300 && entity2.code.length < 300) {
      // Simple classes might be mergeable (simplistic heuristic)
      if (entity1.code.includes('__init__') || entity1.code.includes('constructor')) {
        // Class with constructor - suggest namespace approach
        const fileName = filePath1.split('/').pop()?.split('.')[0] || 'file1';
        const namespacedName = `${fileName.charAt(0).toUpperCase() + fileName.slice(1)}${name}`;
        
        let newCode = entity1.code;
        
        if (entity1.code.includes('class ')) {
          newCode = entity1.code.replace(
            new RegExp(`class\\s+${name}\\b`), 
            `class ${namespacedName}`
          );
        }
        
        return {
          code: newCode,
          explanation: `Renamed the class '${name}' to '${namespacedName}' using namespace approach to avoid conflict.`
        };
      }
    }
    
    // Default fallback for classes
    const fileName = filePath1.split('/').pop()?.split('.')[0] || 'file1';
    const newName = `${name}_${fileName}`;
    
    let newCode = entity1.code.replace(
      new RegExp(`class\\s+${name}\\b`), 
      `class ${newName}`
    );
    
    return {
      code: newCode,
      explanation: `Renamed the class '${name}' to '${newName}' to avoid conflict with the same class in another codebase.`
    };
  }
  
  // Default fallback for other types
  return {
    code: entity1.code,
    explanation: `No automated resolution suggestion available for this ${type} conflict. Manual review recommended.`
  };
}

/**
 * Parse dependencies from package file content
 */
export function parseDependencies(
  content: string, 
  packageManager: 'npm' | 'pip' | 'maven' | string
): Record<string, string> {
  const dependencies: Record<string, string> = {};
  
  if (packageManager === 'npm') {
    try {
      const packageJson = JSON.parse(content);
      return {
        ...packageJson.dependencies || {},
        ...packageJson.devDependencies || {}
      };
    } catch (e) {
      console.error('Error parsing package.json:', e);
    }
  } else if (packageManager === 'pip') {
    // Parse requirements.txt
    const lines = content.split('\n');
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const parts = trimmedLine.split('==');
        if (parts.length === 2) {
          dependencies[parts[0].trim()] = parts[1].trim();
        }
      }
    }
  }
  
  return dependencies;
}
