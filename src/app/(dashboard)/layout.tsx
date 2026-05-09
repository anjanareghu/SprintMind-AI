"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { useStore } from "@/lib/store";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (!currentUser) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Sidebar />
      <main className="flex-1 pl-64 transition-all">
        <div className="max-w-[1400px] mx-auto p-8 min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
