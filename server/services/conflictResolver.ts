import { ConflictType, ConflictResolutionType, SuggestedResolution } from '@shared/types';

/**
 * Service for resolving conflicts between codebases
 */
export class ConflictResolverService {
  /**
   * Generate a suggested resolution for a conflict
   * @param type The type of the conflicting entity
   * @param name The name of the conflicting entity
   * @param code1 Code from the first codebase
   * @param code2 Code from the second codebase
   * @param filePath1 Path of the first file
   * @param filePath2 Path of the second file
   */
  suggestResolution(
    type: ConflictType,
    name: string,
    code1: string,
    code2: string,
    filePath1: string,
    filePath2: string
  ): SuggestedResolution {
    // In a real implementation, this would use more sophisticated code analysis
    // For this demo, we'll use a rule-based approach
    
    switch (type) {
      case 'function':
      case 'method':
        return this.suggestFunctionResolution(name, code1, code2, filePath1, filePath2);
        
      case 'class':
        return this.suggestClassResolution(name, code1, code2, filePath1, filePath2);
        
      case 'variable':
        return this.suggestVariableResolution(name, code1, code2, filePath1, filePath2);
        
      default:
        // Default to renaming
        return {
          type: 'rename',
          suggestedCode: this.generateRenamedVersion(code1, name, `${name}_codebase1`),
          explanation: `Rename the ${type} in one codebase to avoid conflict.`
        };
    }
  }
  
  /**
   * Suggest a resolution for conflicting functions
   */
  private suggestFunctionResolution(
    name: string,
    code1: string,
    code2: string,
    filePath1: string,
    filePath2: string
  ): SuggestedResolution {
    // Check if the functions are identical or very similar
    if (this.areFunctionsEquivalent(code1, code2)) {
      return {
        type: 'use_first',
        suggestedCode: code1,
        explanation: 'The functions appear to be equivalent. Keep only one version.'
      };
    }
    
    // Check if one function calls the other
    if (code1.includes(name) && !this.isFunctionSignature(code1, name)) {
      return {
        type: 'rename',
        suggestedCode: this.generateRenamedVersion(code1, name, `${name}_${this.extractFilePrefix(filePath1)}`),
        explanation: `The function in ${filePath1} appears to call itself or other methods. Rename it to avoid conflict.`
      };
    } else if (code2.includes(name) && !this.isFunctionSignature(code2, name)) {
      return {
        type: 'rename',
        suggestedCode: this.generateRenamedVersion(code2, name, `${name}_${this.extractFilePrefix(filePath2)}`),
        explanation: `The function in ${filePath2} appears to call itself or other methods. Rename it to avoid conflict.`
      };
    }
    
    // Default to renaming with file prefix
    return {
      type: 'rename',
      suggestedCode: this.generateRenamedVersion(code1, name, `${name}_${this.extractFilePrefix(filePath1)}`),
      explanation: `Rename the function in ${filePath1} based on its file name to distinguish it from the function in ${filePath2}.`
    };
  }
  
  /**
   * Suggest a resolution for conflicting classes
   */
  private suggestClassResolution(
    name: string,
    code1: string,
    code2: string,
    filePath1: string,
    filePath2: string
  ): SuggestedResolution {
    // Check if the classes can be merged
    if (this.canClassesBeMerged(code1, code2)) {
      return {
        type: 'merge',
        suggestedCode: this.mergeClasses(name, code1, code2),
        explanation: 'The classes have complementary methods. Merge them to combine functionality.'
      };
    }
    
    // Check if they should use namespacing
    if (filePath1.includes('/') && filePath2.includes('/')) {
      const namespace1 = this.extractNamespaceFromPath(filePath1);
      const namespace2 = this.extractNamespaceFromPath(filePath2);
      
      if (namespace1 !== namespace2) {
        return {
          type: 'namespace',
          suggestedCode: this.generateNamespacedVersion(code1, name, namespace1),
          explanation: `Use namespaces to differentiate classes from different module paths (${namespace1} vs ${namespace2}).`
        };
      }
    }
    
    // Default to renaming with file prefix
    return {
      type: 'rename',
      suggestedCode: this.generateRenamedVersion(code1, name, `${name}_${this.extractFilePrefix(filePath1)}`),
      explanation: `Rename the class in ${filePath1} based on its file name to distinguish it from the class in ${filePath2}.`
    };
  }
  
  /**
   * Suggest a resolution for conflicting variables
   */
  private suggestVariableResolution(
    name: string,
    code1: string,
    code2: string,
    filePath1: string,
    filePath2: string
  ): SuggestedResolution {
    // Default to renaming with file prefix
    return {
      type: 'rename',
      suggestedCode: this.generateRenamedVersion(code1, name, `${name}_${this.extractFilePrefix(filePath1)}`),
      explanation: `Rename the variable in ${filePath1} based on its file name to distinguish it from the variable in ${filePath2}.`
    };
  }
  
  /**
   * Check if two functions are essentially equivalent
   */
  private areFunctionsEquivalent(code1: string, code2: string): boolean {
    // Simplistic check - in a real implementation, this would analyze the AST
    const normalized1 = this.normalizeCode(code1);
    const normalized2 = this.normalizeCode(code2);
    
    return normalized1 === normalized2 || 
      this.similarity(normalized1, normalized2) > 0.8;
  }
  
  /**
   * Normalize code by removing whitespace and comments
   */
  private normalizeCode(code: string): string {
    return code
      .replace(/\/\/.*$/gm, '') // Remove single-line comments
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }
  
  /**
   * Calculate similarity between two strings (0-1)
   */
  private similarity(s1: string, s2: string): number {
    // Simple Levenshtein distance implementation
    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    
    if (longer.length === 0) {
      return 1.0;
    }
    
    const distances = new Array(shorter.length + 1).fill(null).map(() => 
      new Array(longer.length + 1).fill(null)
    );
    
    for (let i = 0; i <= longer.length; i++) {
      distances[0][i] = i;
    }
    
    for (let i = 0; i <= shorter.length; i++) {
      distances[i][0] = i;
    }
    
    for (let i = 1; i <= shorter.length; i++) {
      for (let j = 1; j <= longer.length; j++) {
        const cost = shorter[i - 1] === longer[j - 1] ? 0 : 1;
        distances[i][j] = Math.min(
          distances[i - 1][j] + 1,
          distances[i][j - 1] + 1,
          distances[i - 1][j - 1] + cost
        );
      }
    }
    
    return 1 - distances[shorter.length][longer.length] / longer.length;
  }
  
  /**
   * Check if the pattern is just a function signature and not a call
   */
  private isFunctionSignature(code: string, name: string): boolean {
    const regex = new RegExp(`(function|def)\\s+${name}\\s*\\(`, 'i');
    return regex.test(code);
  }
  
  /**
   * Generate a renamed version of the code
   */
  private generateRenamedVersion(code: string, oldName: string, newName: string): string {
    if (code.includes('function ')) {
      // JavaScript function
      return code.replace(
        new RegExp(`function\\s+${oldName}\\s*\\(`), 
        `function ${newName}(`
      );
    } else if (code.includes('def ')) {
      // Python function
      return code.replace(
        new RegExp(`def\\s+${oldName}\\s*\\(`), 
        `def ${newName}(`
      );
    } else if (code.includes('class ')) {
      // Class (general)
      return code.replace(
        new RegExp(`class\\s+${oldName}(\\s+|:|\\{|extends)`), 
        `class ${newName}$1`
      );
    } else {
      // General variable replacement
      return code.replace(
        new RegExp(`\\b${oldName}\\b`, 'g'), 
        newName
      );
    }
  }
  
  /**
   * Generate a namespaced version of the code
   */
  private generateNamespacedVersion(code: string, className: string, namespace: string): string {
    if (code.includes('namespace') || code.includes('package')) {
      // Already has namespace or package
      return code;
    }
    
    if (code.includes('class ')) {
      // Add namespace based on language
      if (code.includes('public class')) {
        // Java
        return `package ${namespace};\n\n${code}`;
      } else if (code.includes('class') && code.includes('{')) {
        // C#, JavaScript/TypeScript
        return `namespace ${namespace} {\n${code}\n}`;
      } else if (code.includes('class') && code.includes(':')) {
        // Python
        const lines = code.split('\n');
        const indentedLines = lines.map(line => `    ${line}`);
        return `class ${namespace}:\n    """\n    Namespace for ${className}\n    """\n${indentedLines.join('\n')}`;
      }
    }
    
    // Default
    return `/* Namespace: ${namespace} */\n${code}`;
  }
  
  /**
   * Extract a file prefix (for renaming)
   */
  private extractFilePrefix(filePath: string): string {
    const fileName = filePath.split('/').pop() || filePath;
    const baseName = fileName.split('.')[0];
    // Convert kebab-case or snake_case to camelCase
    return baseName
      .replace(/[-_]([a-z])/g, (_, c) => c.toUpperCase())
      .replace(/\W/g, ''); // Remove non-word characters
  }
  
  /**
   * Extract a namespace from a file path
   */
  private extractNamespaceFromPath(filePath: string): string {
    const parts = filePath.split('/');
    if (parts.length <= 1) return 'DefaultNamespace';
    
    // Use the parent directory as the namespace
    const dirName = parts[parts.length - 2];
    return dirName.charAt(0).toUpperCase() + dirName.slice(1);
  }
  
  /**
   * Check if two classes can be merged
   */
  private canClassesBeMerged(code1: string, code2: string): boolean {
    // In a real implementation, this would parse the methods and check for compatibility
    // Simplified version checks for different method names or fields
    
    // Extract method names using a basic regex
    const getMethodNames = (code: string): string[] => {
      const methodRegex = /(?:def|function|public|private)\s+(\w+)\s*\(/g;
      const methods: string[] = [];
      let match;
      
      while ((match = methodRegex.exec(code)) !== null) {
        methods.push(match[1]);
      }
      
      return methods;
    };
    
    const methods1 = new Set(getMethodNames(code1));
    const methods2 = new Set(getMethodNames(code2));
    
    let commonMethods = 0;
    let uniqueMethods = 0;
    
    methods1.forEach(method => {
      if (methods2.has(method)) {
        commonMethods++;
      } else {
        uniqueMethods++;
      }
    });
    
    methods2.forEach(method => {
      if (!methods1.has(method)) {
        uniqueMethods++;
      }
    });
    
    // If there are more unique methods than common ones, merging might make sense
    return uniqueMethods > commonMethods;
  }
  
  /**
   * Merge two classes
   */
  private mergeClasses(className: string, code1: string, code2: string): string {
    // This is a simplified implementation for demo purposes
    
    if (code1.includes('def ') && code2.includes('def ')) {
      // Python classes
      return this.mergePythonClasses(className, code1, code2);
    } else if (code1.includes('function ') && code2.includes('function ')) {
      // JavaScript classes
      return this.mergeJavaScriptClasses(className, code1, code2);
    } else if (code1.includes('public class') && code2.includes('public class')) {
      // Java classes
      return this.mergeJavaClasses(className, code1, code2);
    } else {
      // Generic merge (simplified)
      return `// Merged class from two codebases\n${code1}\n\n// Additional methods from second codebase:\n${code2}`;
    }
  }
  
  /**
   * Merge two Python classes
   */
  private mergePythonClasses(className: string, code1: string, code2: string): string {
    // Split the class content and indent
    const getClassContent = (code: string): string => {
      const lines = code.split('\n');
      const classLine = lines.findIndex(line => line.trim().startsWith('class '));
      if (classLine === -1) return code;
      
      // Get indented content
      return lines.slice(classLine + 1)
        .filter(line => line.trim() || line.includes('    ')) // Keep indented lines
        .join('\n');
    };
    
    const content1 = getClassContent(code1);
    const content2 = getClassContent(code2);
    
    // Create merged docstring for the class
    const docString = `"""Base ${className} class with merged functionality from both codebases"""`;
    
    // Simple implementation - would need to be more sophisticated for a real merger
    return `class ${className}:
    ${docString}
${content1}
    
    # Additional functionality merged from second implementation
${content2}`;
  }
  
  /**
   * Merge two JavaScript classes
   */
  private mergeJavaScriptClasses(className: string, code1: string, code2: string): string {
    // For JS, extract the class body content
    const getClassContent = (code: string): string => {
      const startIdx = code.indexOf('{') + 1;
      const endIdx = code.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1) return code;
      
      return code.substring(startIdx, endIdx).trim();
    };
    
    const content1 = getClassContent(code1);
    const content2 = getClassContent(code2);
    
    // Simple implementation - would need to be more sophisticated for a real merger
    return `class ${className} {
  // Base class with merged functionality from both codebases
  
  ${content1}
  
  // Additional functionality merged from second implementation
  ${content2}
}`;
  }
  
  /**
   * Merge two Java classes
   */
  private mergeJavaClasses(className: string, code1: string, code2: string): string {
    // Similar to JS but with Java syntax
    const getClassContent = (code: string): string => {
      const startIdx = code.indexOf('{') + 1;
      const endIdx = code.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1) return code;
      
      return code.substring(startIdx, endIdx).trim();
    };
    
    const content1 = getClassContent(code1);
    const content2 = getClassContent(code2);
    
    // Simple implementation - would need to be more sophisticated for a real merger
    return `/**
 * Base ${className} class with merged functionality from both codebases
 */
public class ${className} {
  ${content1}
  
  // Additional functionality merged from second implementation
  ${content2}
}`;
  }
}
