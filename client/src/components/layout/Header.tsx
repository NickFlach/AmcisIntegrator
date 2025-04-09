import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const { data: user } = useQuery({
    queryKey: ['/api/current-user'],
    queryOptions: {
      staleTime: Infinity
    }
  });

  return (
    <header className="bg-[#3f51b5] text-white shadow-md z-10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button id="sidebar-toggle" className="lg:hidden p-1">
            <span className="mdi mdi-menu text-2xl"></span>
          </button>
          <h1 className="text-xl font-medium flex items-center">
            <span className="mdi mdi-code-braces text-2xl mr-2"></span>
            AMCIS
          </h1>
        </div>
        
        <div className="flex items-center space-x-6">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center text-sm p-1">
              <span className="mdi mdi-source-branch text-xl mr-1"></span>
              <span>main</span>
              <span className="mdi mdi-chevron-down ml-1"></span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Switch Branch</DropdownMenuLabel>
              <DropdownMenuItem>main</DropdownMenuItem>
              <DropdownMenuItem>develop</DropdownMenuItem>
              <DropdownMenuItem>feature/integration</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <div className="relative">
            <button className="flex items-center text-sm p-1">
              <span className="mdi mdi-github text-xl mr-1"></span>
              <span>{user?.githubUsername || "johndoe"}</span>
            </button>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger className="p-1">
              <span className="mdi mdi-bell text-xl"></span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <div className="text-sm">
                  <div className="font-medium">Conflict resolved</div>
                  <div className="text-xs text-neutral-500">2 minutes ago</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="text-sm">
                  <div className="font-medium">Integration completed</div>
                  <div className="text-xs text-neutral-500">1 hour ago</div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger className="p-1">
              <span className="mdi mdi-help-circle text-xl"></span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Documentation</DropdownMenuItem>
              <DropdownMenuItem>Get Support</DropdownMenuItem>
              <DropdownMenuItem>About AMCIS</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center p-1">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">
                {user?.username?.substring(0, 2)?.toUpperCase() || "JD"}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
