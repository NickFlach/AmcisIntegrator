import { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';

interface DependencyGraphProps {
  dependencies: {
    name: string;
    versions: {
      id: number;
      codebaseId: number;
      codebaseName: string;
      version: string;
    }[];
    recommendedVersion: string;
  }[];
}

// This is a simplified visualization component
// In a real application, this would use a proper graph visualization library like d3.js, vis.js, or react-flow
const DependencyGraph = ({ dependencies }: DependencyGraphProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !dependencies || dependencies.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    // Clear the canvas
    ctx.clearRect(0, 0, rect.width, rect.height);
    
    // Set up the graph visualization
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const radius = Math.min(centerX, centerY) - 40;
    
    // Get unique codebases
    const codebases = new Set<string>();
    dependencies.forEach(dep => {
      dep.versions.forEach(v => {
        codebases.add(v.codebaseName);
      });
    });
    
    const codebaseArray = Array.from(codebases);
    
    // Draw codebases as nodes in a circle
    const codebaseNodes: { name: string; x: number; y: number }[] = [];
    codebaseArray.forEach((codebase, index) => {
      const angle = (index / codebaseArray.length) * 2 * Math.PI;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      codebaseNodes.push({ name: codebase, x, y });
      
      // Draw codebase node
      ctx.beginPath();
      ctx.arc(x, y, 25, 0, 2 * Math.PI);
      ctx.fillStyle = '#3f51b5';
      ctx.fill();
      
      // Draw codebase name
      ctx.font = '10px Arial';
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(codebase.substring(0, 10), x, y);
    });
    
    // Draw dependencies as edges
    dependencies.forEach(dep => {
      const depNodes: { codebase: string; version: string }[] = [];
      
      dep.versions.forEach(v => {
        depNodes.push({ codebase: v.codebaseName, version: v.version });
      });
      
      // Draw edges between codebases that share this dependency
      for (let i = 0; i < depNodes.length; i++) {
        for (let j = i + 1; j < depNodes.length; j++) {
          const node1 = codebaseNodes.find(n => n.name === depNodes[i].codebase);
          const node2 = codebaseNodes.find(n => n.name === depNodes[j].codebase);
          
          if (node1 && node2) {
            // Check if versions are different
            const isDifferent = depNodes[i].version !== depNodes[j].version;
            
            // Draw edge
            ctx.beginPath();
            ctx.moveTo(node1.x, node1.y);
            ctx.lineTo(node2.x, node2.y);
            ctx.strokeStyle = isDifferent ? '#f44336' : '#4caf50';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Draw dependency label
            const midX = (node1.x + node2.x) / 2;
            const midY = (node1.y + node2.y) / 2;
            
            // Draw label background
            const labelText = `${dep.name}`;
            ctx.font = '10px Arial';
            const labelWidth = ctx.measureText(labelText).width + 10;
            
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.roundRect(midX - labelWidth / 2, midY - 10, labelWidth, 20, 5);
            ctx.fill();
            
            // Draw label text
            ctx.fillStyle = isDifferent ? '#f44336' : '#4caf50';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(labelText, midX, midY);
          }
        }
      }
    });
    
    // Draw legend
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.beginPath();
    ctx.roundRect(10, 10, 150, 70, 5);
    ctx.fill();
    
    // Compatible dependency
    ctx.beginPath();
    ctx.moveTo(20, 30);
    ctx.lineTo(50, 30);
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'white';
    ctx.textAlign = 'left';
    ctx.font = '12px Arial';
    ctx.fillText('Compatible', 60, 30);
    
    // Conflicting dependency
    ctx.beginPath();
    ctx.moveTo(20, 50);
    ctx.lineTo(50, 50);
    ctx.strokeStyle = '#f44336';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'white';
    ctx.fillText('Version Conflict', 60, 50);
    
    // Codebase node
    ctx.beginPath();
    ctx.arc(35, 70, 10, 0, 2 * Math.PI);
    ctx.fillStyle = '#3f51b5';
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.fillText('Codebase', 60, 70);
  }, [dependencies]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      {dependencies && dependencies.length > 0 ? (
        <canvas 
          ref={canvasRef} 
          style={{ width: '100%', height: '100%' }}
          className="rounded-md"
        />
      ) : (
        <Card className="p-6 text-center">
          <p className="text-neutral-300">No dependencies to visualize</p>
        </Card>
      )}
    </div>
  );
};

export default DependencyGraph;
