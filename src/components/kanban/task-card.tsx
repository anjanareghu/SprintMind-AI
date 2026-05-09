"use client";

import { Task, useStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Calendar, 
  AlertCircle, 
  MessageSquare, 
  MoreVertical,
  ChevronRight
} from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const { users, updateTask, deleteTask } = useStore();
  const assignee = users.find(u => u.id === task.assignedTo);
  
  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Completed';
  const risk = isOverdue ? 'High' : (new Date(task.dueDate).getTime() - new Date().getTime() < 86400000 * 2 ? 'Medium' : 'Low');

  const priorityColors = {
    High: "bg-red-500/10 text-red-500 border-red-500/20",
    Medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    Low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  };

  const riskColors = {
    High: "text-red-500",
    Medium: "text-amber-500",
    Low: "text-green-500",
  };

  return (
    <Card className="glass-card group cursor-grab active:cursor-grabbing border-none">
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start gap-2">
          <Badge variant="outline" className={cn("text-[10px] h-5 font-bold uppercase", priorityColors[task.priority])}>
            {task.priority}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => updateTask(task.id, { priority: 'High' })}>Set High Priority</DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateTask(task.id, { priority: 'Medium' })}>Set Medium Priority</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => deleteTask(task.id)}>Delete Task</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardTitle className="text-sm font-semibold mt-2 line-clamp-2 leading-tight">
          {task.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
          {task.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span className={isOverdue ? "text-red-500 font-bold" : ""}>
                {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </div>
            {risk !== 'Low' && (
              <div className={cn("flex items-center gap-1 text-[10px] font-bold", riskColors[risk])}>
                <AlertCircle className="w-3 h-3" />
                {risk} Risk
              </div>
            )}
          </div>

          <Avatar className="h-6 w-6 border border-border">
            <AvatarImage src={assignee?.avatar} />
            <AvatarFallback className="text-[8px]">{assignee?.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </CardContent>
    </Card>
  );
}
