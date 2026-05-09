"use client";

import { useStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Shield, UserPlus, MoreVertical, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function TeamPage() {
  const { users, currentUser } = useStore();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Team Members</h1>
          <p className="text-muted-foreground mt-1">Manage your team's access and roles in one place.</p>
        </div>
        {currentUser?.role === 'Admin' && (
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <UserPlus className="w-4 h-4" />
            Invite Member
          </Button>
        )}
      </header>

      <div className="flex items-center gap-4 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search members..." className="pl-10 bg-muted/30 border-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((member) => (
          <Card key={member.id} className="glass-card border-none group overflow-hidden">
            <CardHeader className="p-6">
              <div className="flex justify-between items-start">
                <Avatar className="h-16 w-16 border-2 border-primary/20 p-1">
                  <AvatarImage src={member.avatar} />
                  <AvatarFallback className="text-xl font-bold">{member.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2 items-end">
                  <Badge 
                    variant={member.role === 'Admin' ? 'default' : 'secondary'}
                    className="gap-1 px-3 py-1"
                  >
                    {member.role === 'Admin' && <Shield className="w-3 h-3" />}
                    {member.role}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <CardTitle className="text-xl font-bold">{member.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5 mt-1">
                  <Mail className="w-3.5 h-3.5" />
                  {member.email}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                <div className="text-center">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Active Tasks</p>
                  <p className="text-lg font-bold">4</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Completed</p>
                  <p className="text-lg font-bold text-green-500">12</p>
                </div>
              </div>
              <Link href={`/team/${member.id}`} className="block w-full">
                <Button variant="outline" className="w-full mt-6 text-xs h-9 border-border/50 hover:bg-primary/5 hover:text-primary transition-colors">
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
