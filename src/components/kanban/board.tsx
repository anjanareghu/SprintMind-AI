"use client";

import { useStore, TaskStatus, Task, TaskPriority } from "@/lib/store";
import { TaskCard } from "./task-card";
import { Plus, Sparkles, Filter, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aiSprintSummary } from "@/ai/flows/ai-sprint-summary";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface KanbanBoardProps {
  projectId: string;
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const { tasks, updateTask, currentUser, addTask, users } = useStore();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Task form state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>("Medium");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [targetStatus, setTargetStatus] = useState<TaskStatus>("Todo");

  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  const statuses: TaskStatus[] = ["Todo", "In Progress", "Completed"];

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    const updates: Partial<Task> = { status: newStatus };
    if (newStatus === "Completed") {
      updates.progress = 100;
    }
    updateTask(taskId, updates);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskAssignee || !newTaskDueDate) return;

    setIsSubmitting(true);
    setTimeout(() => {
      addTask({
        projectId,
        title: newTaskTitle,
        description: newTaskDesc,
        status: targetStatus,
        priority: newTaskPriority,
        assignedTo: newTaskAssignee,
        dueDate: newTaskDueDate,
      });
      setIsSubmitting(false);
      setIsAddTaskOpen(false);
      resetTaskForm();
    }, 500);
  };

  const resetTaskForm = () => {
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskPriority("Medium");
    setNewTaskAssignee("");
    setNewTaskDueDate("");
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    try {
      const summary = await aiSprintSummary({
        tasks: projectTasks.map((t) => ({
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate,
        })),
        currentDate: new Date().toISOString().split("T")[0],
      });

      toast({
        title: "AI Sprint Summary",
        description: summary,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to generate summary.",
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

          <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
            <DialogTrigger asChild>
              {currentUser?.role === "Admin" && (
                <Button
                  size="sm"
                  className="gap-2 text-xs shadow-lg shadow-primary/20"
                  onClick={() => setTargetStatus("Todo")}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </Button>
              )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleAddTask}>
                <DialogHeader>
                  <DialogTitle>Create New Task</DialogTitle>
                  <DialogDescription>
                    Fill in the details for the new task.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="task-title">Title</Label>
                    <Input
                      id="task-title"
                      placeholder="e.g., Fix navbar bug"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-desc">Description</Label>
                    <Textarea
                      id="task-desc"
                      placeholder="Details about the task..."
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="task-priority">Priority</Label>
                      <Select
                        value={newTaskPriority}
                        onValueChange={(v: TaskPriority) => setNewTaskPriority(v)}
                      >
                        <SelectTrigger id="task-priority">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="task-status">Status</Label>
                      <Select
                        value={targetStatus}
                        onValueChange={(v: TaskStatus) => setTargetStatus(v)}
                      >
                        <SelectTrigger id="task-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Todo">Todo</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-assignee">Assignee</Label>
                    <Select
                      value={newTaskAssignee}
                      onValueChange={setNewTaskAssignee}
                    >
                      <SelectTrigger id="task-assignee">
                        <SelectValue placeholder="Select a member" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="task-due">Due Date</Label>
                    <Input
                      id="task-due"
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Task"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-x-auto pb-4">
        {statuses.map((status) => (
          <div key={status} className="flex flex-col gap-4 min-w-[300px]">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    status === "Todo"
                      ? "bg-muted-foreground"
                      : status === "In Progress"
                      ? "bg-accent"
                      : "bg-green-500"
                  )}
                />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {status}
                </h3>
                <span className="text-[10px] font-bold bg-muted px-1.5 py-0.5 rounded-md">
                  {projectTasks.filter((t) => t.status === status).length}
                </span>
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
              {projectTasks
                .filter((t) => t.status === status)
                .map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("taskId", task.id)}
                  >
                    <TaskCard task={task} />
                  </div>
                ))}

              {currentUser?.role === "Admin" && (
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 text-xs py-6 border border-dashed border-border/50"
                  onClick={() => {
                    setTargetStatus(status);
                    setIsAddTaskOpen(true);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
