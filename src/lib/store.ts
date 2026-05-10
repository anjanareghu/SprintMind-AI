
"use client";

import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, onSnapshot, query } from 'firebase/firestore';

export type UserRole = 'Admin' | 'Member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatar?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  memberIds: string[];
  createdBy: string;
  deadline: string;
  createdAt: string;
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Completed';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: string;
  dueDate: string;
  createdAt: string;
  progress?: number;
}

// Initial Mock Data
const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alex Admin', email: 'admin@sprintmind.ai', role: 'Admin', password: 'password', avatar: 'https://picsum.photos/seed/u1/100/100' },
  { id: 'u2', name: 'Jordan Member', email: 'jordan@sprintmind.ai', role: 'Member', password: 'password', avatar: 'https://picsum.photos/seed/u2/100/100' },
  { id: 'u3', name: 'Casey QA', email: 'casey@sprintmind.ai', role: 'Member', password: 'password', avatar: 'https://picsum.photos/seed/u3/100/100' },
];

const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'SprintMind AI Platform',
    description: 'Developing the next-generation AI-powered task manager.',
    memberIds: ['u1', 'u2', 'u3'],
    createdBy: 'u1',
    deadline: '2024-12-31',
    createdAt: '2024-10-01',
  },
  {
    id: 'p2',
    title: 'Marketing Site Redesign',
    description: 'Complete overhaul of the public-facing marketing site.',
    memberIds: ['u1', 'u3'],
    createdBy: 'u1',
    deadline: '2024-11-15',
    createdAt: '2024-10-15',
  }
];

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    title: 'Integrate GenAI Flow',
    description: 'Connect the frontend to the sprint summary generation AI flow.',
    status: 'In Progress',
    priority: 'High',
    assignedTo: 'u2',
    dueDate: '2024-10-25',
    createdAt: '2024-10-20',
    progress: 45,
  },
  {
    id: 't2',
    projectId: 'p1',
    title: 'Design Kanban UI',
    description: 'Create a smooth drag-and-drop experience for status updates.',
    status: 'Todo',
    priority: 'Medium',
    assignedTo: 'u2',
    dueDate: '2024-10-28',
    createdAt: '2024-10-21',
  },
  {
    id: 't3',
    projectId: 'p1',
    title: 'User Authentication',
    description: 'Implement JWT based secure login system.',
    status: 'Completed',
    priority: 'High',
    assignedTo: 'u1',
    dueDate: '2024-10-18',
    createdAt: '2024-10-10',
    progress: 100,
  },
  {
    id: 't4',
    projectId: 'p2',
    title: 'Hero Section Design',
    description: 'Draft the main hero section with glassmorphism style.',
    status: 'In Progress',
    priority: 'Medium',
    assignedTo: 'u3',
    dueDate: '2024-11-05',
    createdAt: '2024-10-22',
    progress: 10,
  }
];

// Simple Event-based Store
class Store {
  private users = [...MOCK_USERS];
  private projects = [...MOCK_PROJECTS];
  private tasks = [...MOCK_TASKS];
  private currentUser: User | null = null;
  private listeners: (() => void)[] = [];

  constructor() {
    // Listen to Firebase users collection
    if (typeof window !== "undefined") {
      const q = query(collection(db, 'users'));
      onSnapshot(q, (snapshot) => {
        const dbUsers: User[] = [];
        snapshot.forEach((doc) => {
          dbUsers.push({ id: doc.id, ...doc.data() } as User);
        });
        
        // Merge mock users with DB users, preferring DB users if IDs match
        const mergedUsers = [...MOCK_USERS];
        dbUsers.forEach(dbUser => {
          const existingIndex = mergedUsers.findIndex(u => u.id === dbUser.id || u.email === dbUser.email);
          if (existingIndex !== -1) {
            mergedUsers[existingIndex] = dbUser;
          } else {
            mergedUsers.push(dbUser);
          }
        });

        this.users = mergedUsers;
        this.notify();
      });
    }
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getUsers() { return this.users; }
  getProjects() { return this.projects; }
  getTasks() { return this.tasks; }
  getCurrentUser() { return this.currentUser; }

  setCurrentUser(user: User | null) {
    this.currentUser = user;
    this.notify();
  }

  async addUser(user: Omit<User, 'id'>): Promise<User> {
    const newUser = {
      ...user,
      avatar: user.avatar || `https://picsum.photos/seed/${user.email}/100/100`,
    };
    
    // Optimistic UI update
    const optimisticUser = { ...newUser, id: `temp-${Date.now()}` };
    this.users = [...this.users, optimisticUser];
    this.notify();

    // Store in Firebase
    try {
      const docRef = await addDoc(collection(db, 'users'), newUser);
      return { ...newUser, id: docRef.id };
    } catch (error) {
      console.error("Error adding user to database:", error);
      return optimisticUser;
    }
  }

  addTask(task: Omit<Task, 'id' | 'createdAt'>) {
    const newTask = {
      ...task,
      id: `t${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.tasks = [newTask, ...this.tasks];
    this.notify();
  }

  updateTask(taskId: string, updates: Partial<Task>) {
    this.tasks = this.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t);
    this.notify();
  }

  deleteTask(taskId: string) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.notify();
  }

  addProject(project: Omit<Project, 'id' | 'createdAt'>) {
    const newProject = {
      ...project,
      id: `p${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.projects = [newProject, ...this.projects];
    this.notify();
  }
}

export const globalStore = new Store();

export function useStore() {
  const [data, setData] = useState({
    users: globalStore.getUsers(),
    projects: globalStore.getProjects(),
    tasks: globalStore.getTasks(),
    currentUser: globalStore.getCurrentUser(),
  });

  useEffect(() => {
    return globalStore.subscribe(() => {
      setData({
        users: globalStore.getUsers(),
        projects: globalStore.getProjects(),
        tasks: globalStore.getTasks(),
        currentUser: globalStore.getCurrentUser(),
      });
    });
  }, []);

  return {
    ...data,
    setCurrentUser: (user: User | null) => globalStore.setCurrentUser(user),
    addUser: async (user: Omit<User, 'id'>) => await globalStore.addUser(user),
    addTask: (task: Omit<Task, 'id' | 'createdAt'>) => globalStore.addTask(task),
    updateTask: (taskId: string, updates: Partial<Task>) => globalStore.updateTask(taskId, updates),
    deleteTask: (taskId: string) => globalStore.deleteTask(taskId),
    addProject: (project: Omit<Project, 'id' | 'createdAt'>) => globalStore.addProject(project),
  };
}
