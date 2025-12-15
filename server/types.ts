import { ObjectId } from 'mongodb';

// User types
export interface User {
  _id: ObjectId;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  role: 'admin' | 'manager' | 'user';
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

export interface InsertUser {
  openId: string;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  role?: 'admin' | 'manager' | 'user';
  createdAt?: Date;
  updatedAt?: Date;
  lastSignedIn?: Date;
}

// Project types
export interface Project {
  _id: ObjectId;
  name: string;
  description: string | null;
  ownerId: ObjectId;
  collaboratorIds: ObjectId[];
  status: 'not_started' | 'in_progress' | 'completed' | 'on_hold';
  assignDate: Date;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface InsertProject {
  name: string;
  description?: string | null;
  ownerId: ObjectId;
  collaboratorIds?: ObjectId[];
  status?: 'not_started' | 'in_progress' | 'completed' | 'on_hold';
  assignDate: Date;
  dueDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Task types
export interface Task {
  _id: ObjectId;
  projectId: ObjectId;
  title: string;
  description: string | null;
  status: 'not_started' | 'in_progress' | 'blocked' | 'completed';
  priority: 'low' | 'medium' | 'high';
  ownerId: ObjectId;
  assigneeId: ObjectId | null;
  collaboratorIds: ObjectId[];
  assignDate: Date;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface InsertTask {
  projectId: ObjectId;
  title: string;
  description?: string | null;
  status?: 'not_started' | 'in_progress' | 'blocked' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  ownerId: ObjectId;
  assigneeId?: ObjectId | null;
  collaboratorIds?: ObjectId[];
  assignDate: Date;
  dueDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Comment types
export interface Comment {
  _id: ObjectId;
  taskId: ObjectId;
  userId: ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InsertComment {
  taskId: ObjectId;
  userId: ObjectId;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Weekly Update types
export interface WeeklyUpdate {
  _id: ObjectId;
  projectId: ObjectId;
  userId: ObjectId;
  weekNumber: number;
  year: number;
  achievements: string;
  goals: string;
  aiSummary: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InsertWeeklyUpdate {
  projectId: ObjectId;
  userId: ObjectId;
  weekNumber: number;
  year: number;
  achievements: string;
  goals: string;
  aiSummary?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

// Attachment types
export interface Attachment {
  _id: ObjectId;
  taskId: ObjectId;
  userId: ObjectId;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType: string | null;
  fileSize: number | null;
  createdAt: Date;
}

export interface InsertAttachment {
  taskId: ObjectId;
  userId: ObjectId;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType?: string | null;
  fileSize?: number | null;
  createdAt?: Date;
}

// Notification types
export interface Notification {
  _id: ObjectId;
  userId: ObjectId;
  type: 'task_assigned' | 'mention' | 'deadline_reminder' | 'comment' | 'status_change';
  title: string;
  content: string;
  relatedTaskId: ObjectId | null;
  relatedProjectId: ObjectId | null;
  isRead: boolean;
  createdAt: Date;
}

export interface InsertNotification {
  userId: ObjectId;
  type: 'task_assigned' | 'mention' | 'deadline_reminder' | 'comment' | 'status_change';
  title: string;
  content: string;
  relatedTaskId?: ObjectId | null;
  relatedProjectId?: ObjectId | null;
  isRead?: boolean;
  createdAt?: Date;
}
