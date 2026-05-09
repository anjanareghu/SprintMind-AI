"use client";

import { useStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, FolderKanban, Calendar, Users, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ProjectsPage() {
  const { projects, users, currentUser } = useStore();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor all your active team workspaces.</p>
        </div>
        {currentUser?.role === 'Admin' && (
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => {
          const members = users.filter(u => project.memberIds.includes(u.id));
          return (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="glass-card group hover:scale-[1.02] transition-all duration-300 border-none h-full flex flex-col">
                <CardHeader className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-bold border-accent/20 text-accent bg-accent/5">ACTIVE</Badge>
                  </div>
                  <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">{project.title}</CardTitle>
                  <CardDescription className="line-clamp-2 mt-2 leading-relaxed">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0 mt-auto">
                  <div className="space-y-4 pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        Due {new Date(project.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="flex -space-x-2">
                        {members.slice(0, 3).map((m) => (
                          <Avatar key={m.id} className="h-6 w-6 border-2 border-card ring-1 ring-border">
                            <AvatarImage src={m.avatar} />
                            <AvatarFallback className="text-[8px]">{m.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                        ))}
                        {members.length > 3 && (
                          <div className="h-6 w-6 rounded-full bg-muted border-2 border-card flex items-center justify-center text-[8px] font-bold">
                            +{members.length - 3}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-end text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      View Board
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
