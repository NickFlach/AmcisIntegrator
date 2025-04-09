import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  language?: string;
  status?: 'conflict' | 'resolved' | 'suggested' | 'success';
}

const CodeBlock = ({ code, language = 'javascript', status = 'conflict' }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  
  // Determine the status marker color
  const getStatusMarkerColor = () => {
    switch (status) {
      case 'conflict':
        return 'bg-error';
      case 'resolved':
        return 'bg-warning';
      case 'suggested':
      case 'success':
        return 'bg-success';
      default:
        return 'bg-neutral-300';
    }
  };

  return (
    <div className="code-block bg-neutral-500 text-white rounded-md relative group">
      <div className={cn("code-status-marker", getStatusMarkerColor())}></div>
      
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={copyToClipboard} 
          className="h-8 w-8 p-0 text-white/70 hover:text-white hover:bg-white/10"
        >
          <span className={`mdi ${copied ? 'mdi-check' : 'mdi-content-copy'} text-lg`}></span>
        </Button>
      </div>

      <pre className="p-4 text-sm font-mono overflow-x-auto pl-6">
        <code className={`language-${language}`}>
          {code}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock;
