import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

type SidebarLinkProps = {
  href: string;
  icon: string;
  children: React.ReactNode;
  badge?: number;
  isCurrent?: boolean;
};

const SidebarLink = ({ href, icon, children, badge, isCurrent }: SidebarLinkProps) => {
  return (
    <li>
      <Link href={href}>
        <div
          className={cn(
            "flex items-center rounded-md px-3 py-2 hover:bg-primary-light/10 hover:text-primary cursor-pointer",
            isCurrent ? "bg-primary-light/10 text-primary" : "text-neutral-400"
          )}
        >
          <span className={`mdi ${icon} text-xl mr-3`}></span>
          {children}
          {badge !== undefined && (
            <span className="ml-auto bg-error text-white text-xs px-1.5 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
};

const Sidebar = () => {
  const [location] = useLocation();

  return (
    <aside
      id="sidebar"
      className="bg-white shadow-md w-64 flex-shrink-0 h-full hidden lg:block transition-all duration-300 overflow-y-auto"
    >
      <nav className="p-4">
        <div className="mb-6">
          <div className="text-sm font-medium text-neutral-300 mb-2">MAIN NAVIGATION</div>
          <ul className="space-y-1">
            <SidebarLink 
              href="/" 
              icon="mdi-view-dashboard" 
              isCurrent={location === "/"}>
              Dashboard
            </SidebarLink>
            <SidebarLink 
              href="/projects/1" 
              icon="mdi-source-repository-multiple" 
              isCurrent={location.startsWith("/projects/")}>
              Projects
            </SidebarLink>
            <SidebarLink 
              href="/integration-history" 
              icon="mdi-history" 
              isCurrent={location === "/integration-history"}>
              Integration History
            </SidebarLink>
            <SidebarLink 
              href="/language-settings" 
              icon="mdi-code-tags" 
              isCurrent={location === "/language-settings"}>
              Language Settings
            </SidebarLink>
            <SidebarLink 
              href="/settings" 
              icon="mdi-cog" 
              isCurrent={location === "/settings"}>
              Settings
            </SidebarLink>
          </ul>
        </div>
        
        <div className="mb-6">
          <div className="text-sm font-medium text-neutral-300 mb-2">INTEGRATION</div>
          <ul className="space-y-1">
            <SidebarLink 
              href="/dependencies" 
              icon="mdi-package-variant-closed" 
              isCurrent={location === "/dependencies"}>
              Dependencies
            </SidebarLink>
            <SidebarLink 
              href="/conflicts" 
              icon="mdi-alert-circle" 
              badge={4} 
              isCurrent={location === "/conflicts"}>
              Conflicts
            </SidebarLink>
            <SidebarLink 
              href="/code-review" 
              icon="mdi-file-code" 
              isCurrent={location === "/code-review"}>
              Code Review
            </SidebarLink>
          </ul>
        </div>
        
        <div>
          <div className="text-sm font-medium text-neutral-300 mb-2">HELP</div>
          <ul className="space-y-1">
            <SidebarLink 
              href="/documentation" 
              icon="mdi-book-open-variant" 
              isCurrent={location === "/documentation"}>
              Documentation
            </SidebarLink>
            <SidebarLink 
              href="/faq" 
              icon="mdi-help-circle-outline" 
              isCurrent={location === "/faq"}>
              FAQ
            </SidebarLink>
          </ul>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
