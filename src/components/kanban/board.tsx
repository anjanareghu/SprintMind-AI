"use client";

import { useStore, TaskStatus, Task } from "@/lib/store";
import { TaskCard } from "./task-card";
import { Plus, Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aiSprintSummary } from "@/ai/flows/ai-sprint-summary";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface KanbanBoardProps {
  projectId: string;
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const { tasks, updateTask, currentUser } = useStore();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const projectTasks = tasks.filter(t => t.projectId === projectId);
  const statuses: TaskStatus[] = ['Todo', 'In Progress', 'Completed'];

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus });
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    try {
      const summary = await aiSprintSummary({
        tasks: projectTasks.map(t => ({
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate,
        })),
        currentDate: new Date().toISOString().split('T')[0],
      });
      
      toast({
        title: "AI Sprint Summary",
        description: summary,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate summary.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" className="gap-2 border-border/50 text-xs">
            <Filter className="w-3.5 h-3.5" />
            Filter
          </Button>
          <div className="text-xs text-muted-foreground">
            {projectTasks.length} total tasks
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={handleGenerateSummary}
            disabled={isGenerating}
            variant="outline" 
            size="sm" 
            className="gap-2 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 text-xs"
          >
            <Sparkles className={cn("w-3.5 h-3.5", isGenerating && "animate-pulse")} />
            {isGenerating ? "Generating..." : "AI Sprint Summary"}
          </Button>
          {currentUser?.role === 'Admin' && (
            <Button size="sm" className="gap-2 text-xs shadow-lg shadow-primary/20">
              <Plus className="w-3.5 h-3.5" />
              Add Task
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-x-auto pb-4">
        {statuses.map((status) => (
          <div key={status} className="flex flex-col gap-4 min-w-[300px]">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  status === 'Todo' ? "bg-muted-foreground" : 
                  status === 'In Progress' ? "bg-accent" : "bg-green-500"
                )} />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{status}</h3>
                <span className="text-[10px] font-bold bg-muted px-1.5 py-0.5 rounded-md">{projectTasks.filter(t => t.status === status).length}</span>
              </div>
            </div>

            <div 
              className="kanban-column"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const taskId = e.dataTransfer.getData("taskId");
                if (taskId) handleStatusChange(taskId, status);
              }}
            >
              {projectTasks.filter(t => t.status === status).map((task) => (
                <div 
                  key={task.id} 
                  draggable 
                  onDragStart={(e) => e.dataTransfer.setData("taskId", task.id)}
                >
                  <TaskCard task={task} />
                </div>
              ))}
              
              <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 text-xs py-6 border border-dashed border-border/50">
                <Plus className="w-3.5 h-3.5" />
                Add Task
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";
