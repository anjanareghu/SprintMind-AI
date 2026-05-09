"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Kanban, 
  Settings, 
  LogOut, 
  Plus, 
  FolderKanban,
  BrainCircuit,
  Users
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, projects } = useStore();

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Projects", icon: FolderKanban, href: "/projects" },
    { label: "Team", icon: Users, href: "/team" },
  ];

  if (!currentUser) return null;

  return (
    <div className="w-64 border-r border-border bg-sidebar h-screen flex flex-col fixed left-0 top-0 z-20">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
          <BrainCircuit className="w-5 h-5" />
        </div>
        <span className="font-bold text-lg tracking-tight text-foreground">SprintMind AI</span>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-6">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 ml-2">Main Menu</p>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                    pathname.startsWith(item.href) 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2 ml-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Active Projects</p>
              {currentUser.role === 'Admin' && (
                <Button variant="ghost" size="icon" className="h-4 w-4 text-muted-foreground hover:text-primary">
                  <Plus className="w-3 h-3" />
                </Button>
              )}
            </div>
            <nav className="space-y-1">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors group",
                    pathname === `/projects/${project.id}` 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <div className="w-2 h-2 rounded-full bg-accent/40 group-hover:bg-accent transition-colors" />
                  <span className="truncate">{project.title}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-sidebar-accent/50 border border-border/50">
          <Avatar className="h-8 w-8 border border-border">
            <AvatarImage src={currentUser.avatar} />
            <AvatarFallback className="text-[10px]">{currentUser.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate text-foreground">{currentUser.name}</p>
            <p className="text-[10px] text-muted-foreground capitalize">{currentUser.role}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
