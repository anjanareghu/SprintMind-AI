"use client";

import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { KanbanBoard } from "@/components/kanban/board";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Users } from "lucide-react";

export default function ProjectPage() {
  const params = useParams();
  const { projects, users } = useStore();
  
  const project = projects.find(p => p.id === params.id);
  
  if (!project) return <div>Project not found</div>;

  const projectMembers = users.filter(u => project.memberIds.includes(u.id));

  return (
    <div className="h-full flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary px-3">Active Project</Badge>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              Due {new Date(project.deadline).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">{project.title}</h1>
          <p className="text-muted-foreground leading-relaxed">
            {project.description}
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            Project Team
          </div>
          <div className="flex -space-x-2">
            {projectMembers.map((member) => (
              <Avatar key={member.id} className="h-8 w-8 border-2 border-background ring-2 ring-border/20">
                <AvatarImage src={member.avatar} />
                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden min-h-[600px]">
        <KanbanBoard projectId={project.id} />
      </div>
    </div>
  );
}
