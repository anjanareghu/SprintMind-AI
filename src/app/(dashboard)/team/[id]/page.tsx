"use client";

import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, Shield, CheckCircle2, Clock, Calendar } from "lucide-react";
import { TaskCard } from "@/components/kanban/task-card";

export default function MemberProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { users, tasks } = useStore();
  
  const member = users.find(u => u.id === params.id);
  
  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <p className="text-muted-foreground">Member not found</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const memberTasks = tasks.filter(t => t.assignedTo === member.id);
  const completedTasks = memberTasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = memberTasks.filter(t => t.status === 'In Progress').length;
  const todoTasks = memberTasks.filter(t => t.status === 'Todo').length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Button 
        variant="ghost" 
        className="gap-2 text-muted-foreground hover:text-foreground"
        onClick={() => router.back()}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Team
      </Button>

      <header className="flex flex-col md:flex-row gap-8 items-start">
        <Avatar className="h-32 w-32 border-4 border-primary/20 p-1.5 shadow-2xl">
          <AvatarImage src={member.avatar} />
          <AvatarFallback className="text-4xl font-bold">{member.name.charAt(0)}</AvatarFallback>
        </Avatar>
        
        <div className="space-y-4 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight">{member.name}</h1>
            <Badge 
              variant={member.role === 'Admin' ? 'default' : 'secondary'}
              className="gap-1.5 px-4 py-1 text-xs font-bold uppercase tracking-wider"
            >
              {member.role === 'Admin' && <Shield className="w-3 h-3" />}
              {member.role}
            </Badge>
          </div>
          
          <div className="flex flex-wrap gap-6 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>{member.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Joined October 2024</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Completed", value: completedTasks, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10" },
          { label: "In Progress", value: inProgressTasks, icon: Clock, color: "text-accent", bg: "bg-accent/10" },
          { label: "Total Tasks", value: memberTasks.length, icon: Calendar, color: "text-primary", bg: "bg-primary/10" },
        ].map((stat) => (
          <Card key={stat.label} className="glass-card border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <h3 className="text-2xl font-bold">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">Active Assignments</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memberTasks.length > 0 ? (
            memberTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center glass-card rounded-xl border-dashed border-2">
              <p className="text-muted-foreground">No active tasks assigned to this member.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
