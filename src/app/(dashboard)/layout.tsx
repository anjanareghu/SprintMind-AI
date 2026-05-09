
"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { useStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = useStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !currentUser) {
      router.push("/login");
    }
  }, [mounted, currentUser, router]);

  // Prevent hydration mismatch by waiting for the component to mount
  if (!mounted) {
    return (
      <div className="flex min-h-screen bg-background items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // While waiting for the redirection effect to trigger, return null or a skeleton
  if (!currentUser) {
    return null;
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
