"use client";

import { DashboardOverview } from "@/components/dashboard/overview";
import { BrainCircuit } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-3 text-primary mb-1">
          <BrainCircuit className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest">Sprint Intelligence</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Overview</h1>
        <p className="text-muted-foreground max-w-2xl">
          Welcome back. Here is what is happening across your projects today.
        </p>
      </header>
      
      <DashboardOverview />
    </div>
  );
}
