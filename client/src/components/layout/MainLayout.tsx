import { useEffect } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useToast } from "@/hooks/use-toast";

type MainLayoutProps = {
  children: React.ReactNode;
};

const MainLayout = ({ children }: MainLayoutProps) => {
  const { toast } = useToast();

  // Setup mobile sidebar toggle
  useEffect(() => {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle && sidebar) {
      const toggleSidebar = () => {
        sidebar.classList.toggle('hidden');
      };
      
      sidebarToggle.addEventListener('click', toggleSidebar);
      
      // Cleanup
      return () => {
        sidebarToggle.removeEventListener('click', toggleSidebar);
      };
    }
  }, []);

  // Setup WebSocket for real-time updates
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connection established');
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // Handle different event types
        switch (data.event) {
          case 'conflict_resolved':
            toast({
              title: "Conflict resolved successfully",
              description: "The conflict has been merged and the codebase updated.",
              variant: "default",
            });
            break;
            
          case 'dependency_resolved':
            toast({
              title: "Dependency conflict resolved",
              description: `The dependency ${data.data.name} has been updated to version ${data.data.resolvedVersion}.`,
              variant: "default",
            });
            break;
            
          case 'integration_completed':
            toast({
              title: "Integration completed",
              description: "The codebases have been successfully integrated.",
              variant: "default",
            });
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    ws.onclose = () => {
      console.log('WebSocket connection closed');
    };
    
    // Cleanup
    return () => {
      ws.close();
    };
  }, [toast]);

  return (
    <div className="bg-neutral-100 font-sans text-neutral-500 h-screen flex flex-col">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
