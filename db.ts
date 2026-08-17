import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Task, TaskStatus, TaskPriority } from '../src/types';

export interface DatabaseSchema {
  users: UserRecord[];
  tasks: TaskRecord[];
}

export interface UserRecord extends User {
  passwordHash: string;
}

export type TaskRecord = Task;

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'tasks_db.json');

// Simple secure hash helper using sha256 + salt
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + 'task_salt_secure_2026').digest('hex');
}

// Initial default seed data
const initialUsers: UserRecord[] = [
  {
    id: 'usr_admin_1',
    name: 'Admin Manager',
    email: 'admin@tasks.io',
    role: 'admin',
    createdAt: '2026-08-01T09:00:00.000Z',
    passwordHash: hashPassword('admin123')
  },
  {
    id: 'usr_alex_2',
    name: 'Alex Morgan',
    email: 'alex@tasks.io',
    role: 'user',
    createdAt: '2026-08-05T10:30:00.000Z',
    passwordHash: hashPassword('alex123')
  },
  {
    id: 'usr_jordan_3',
    name: 'Jordan Lee',
    email: 'jordan@tasks.io',
    role: 'user',
    createdAt: '2026-08-10T14:15:00.000Z',
    passwordHash: hashPassword('jordan123')
  }
];

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const initialTasks: TaskRecord[] = [
  {
    id: 'tsk_101',
    userId: 'usr_admin_1',
    userEmail: 'admin@tasks.io',
    userName: 'Admin Manager',
    title: 'Audit MySQL database connection pooling & query indexing',
    description: 'Review schema.sql indexes on task.user_id, task.status and optimize connection pool thresholds in config.py.',
    status: 'in-progress',
    priority: 'high',
    dueDate: tomorrow,
    createdAt: '2026-08-12T08:00:00.000Z',
    updatedAt: '2026-08-14T11:00:00.000Z',
    tags: ['Database', 'Backend', 'Optimization'],
    subtasks: [
      { id: 'sub_1', title: 'Check indexes on task.status column', completed: true },
      { id: 'sub_2', title: 'Stress test connection pool size', completed: false }
    ]
  },
  {
    id: 'tsk_102',
    userId: 'usr_alex_2',
    userEmail: 'alex@tasks.io',
    userName: 'Alex Morgan',
    title: 'Implement asynchronous JS fetch() task status toggles',
    description: 'Ensure status transitions (Pending -> In-Progress -> Done) happen smoothly without requiring full page refresh.',
    status: 'done',
    priority: 'urgent',
    dueDate: yesterday,
    createdAt: '2026-08-11T12:00:00.000Z',
    updatedAt: '2026-08-15T16:00:00.000Z',
    tags: ['Frontend', 'JavaScript', 'AJAX'],
    subtasks: [
      { id: 'sub_3', title: 'Write fetch() PATCH handler', completed: true },
      { id: 'sub_4', title: 'Add DOM status badge animation', completed: true }
    ]
  },
  {
    id: 'tsk_103',
    userId: 'usr_alex_2',
    userEmail: 'alex@tasks.io',
    userName: 'Alex Morgan',
    title: 'Design clean task form modal with due date validation',
    description: 'Add validation for mandatory title and prevent setting past due dates without user confirmation warning.',
    status: 'pending',
    priority: 'medium',
    dueDate: nextWeek,
    createdAt: '2026-08-15T09:30:00.000Z',
    updatedAt: '2026-08-15T09:30:00.000Z',
    tags: ['UI/UX', 'Forms'],
    subtasks: [
      { id: 'sub_5', title: 'Add datepicker preset shortcuts', completed: false },
      { id: 'sub_6', title: 'Format error alerts inline', completed: false }
    ]
  },
  {
    id: 'tsk_104',
    userId: 'usr_jordan_3',
    userEmail: 'jordan@tasks.io',
    userName: 'Jordan Lee',
    title: 'Setup Flask authentication blueprint & session security',
    description: 'Configure bcrypt hashing in user_model.py and secure session cookies in config.py.',
    status: 'in-progress',
    priority: 'high',
    dueDate: today,
    createdAt: '2026-08-13T15:00:00.000Z',
    updatedAt: '2026-08-15T18:00:00.000Z',
    tags: ['Security', 'Flask', 'Auth'],
    subtasks: [
      { id: 'sub_7', title: 'Implement login decorator', completed: true },
      { id: 'sub_8', title: 'Test invalid password rate limiting', completed: false }
    ]
  },
  {
    id: 'tsk_105',
    userId: 'usr_admin_1',
    userEmail: 'admin@tasks.io',
    userName: 'Admin Manager',
    title: 'Generate system statistics and user workload metrics',
    description: 'Build aggregated reporting API showing total tasks, completion percentage, and overdue items per user.',
    status: 'pending',
    priority: 'low',
    dueDate: nextWeek,
    createdAt: '2026-08-14T10:00:00.000Z',
    updatedAt: '2026-08-14T10:00:00.000Z',
    tags: ['Admin', 'Analytics'],
    subtasks: []
  }
];

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      users: [...initialUsers],
      tasks: [...initialTasks]
    };
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.tasks) {
          this.data = parsed;
          return;
        }
      }
      // Save initial data
      this.saveToDisk();
    } catch (err) {
      console.warn('Could not read persistent db, using memory:', err);
    }
  }

  private saveToDisk() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Could not write to db file:', err);
    }
  }

  // Users
  getUsers(): UserRecord[] {
    return this.data.users;
  }

  getUserById(id: string): UserRecord | undefined {
    return this.data.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): UserRecord | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: Omit<UserRecord, 'id' | 'createdAt'>): UserRecord {
    const newUser: UserRecord = {
      ...user,
      id: 'usr_' + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.saveToDisk();
    return newUser;
  }

  deleteUser(id: string): boolean {
    const prevLen = this.data.users.length;
    this.data.users = this.data.users.filter(u => u.id !== id);
    // Also remove user tasks
    this.data.tasks = this.data.tasks.filter(t => t.userId !== id);
    this.saveToDisk();
    return this.data.users.length < prevLen;
  }

  // Tasks
  getTasks(): TaskRecord[] {
    return this.data.tasks;
  }

  getTasksByUserId(userId: string): TaskRecord[] {
    return this.data.tasks.filter(t => t.userId === userId);
  }

  getTaskById(id: string): TaskRecord | undefined {
    return this.data.tasks.find(t => t.id === id);
  }

  createTask(task: Omit<TaskRecord, 'id' | 'createdAt' | 'updatedAt'>): TaskRecord {
    const now = new Date().toISOString();
    const newTask: TaskRecord = {
      ...task,
      id: 'tsk_' + crypto.randomUUID().slice(0, 8),
      createdAt: now,
      updatedAt: now
    };
    this.data.tasks.unshift(newTask);
    this.saveToDisk();
    return newTask;
  }

  updateTask(id: string, updates: Partial<Omit<TaskRecord, 'id' | 'createdAt'>>): TaskRecord | null {
    const index = this.data.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    const updated: TaskRecord = {
      ...this.data.tasks[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.data.tasks[index] = updated;
    this.saveToDisk();
    return updated;
  }

  deleteTask(id: string): boolean {
    const prevLen = this.data.tasks.length;
    this.data.tasks = this.data.tasks.filter(t => t.id !== id);
    this.saveToDisk();
    return this.data.tasks.length < prevLen;
  }

  deleteMultipleTasks(ids: string[]): number {
    const prevLen = this.data.tasks.length;
    const set = new Set(ids);
    this.data.tasks = this.data.tasks.filter(t => !set.has(t.id));
    this.saveToDisk();
    return prevLen - this.data.tasks.length;
  }

  updateMultipleTaskStatus(ids: string[], status: TaskStatus): number {
    const set = new Set(ids);
    let count = 0;
    const now = new Date().toISOString();
    this.data.tasks = this.data.tasks.map(t => {
      if (set.has(t.id)) {
        count++;
        return { ...t, status, updatedAt: now };
      }
      return t;
    });
    this.saveToDisk();
    return count;
  }

  resetToDefault() {
    this.data = {
      users: [...initialUsers],
      tasks: [...initialTasks]
    };
    this.saveToDisk();
  }
}

export const db = new Database();
