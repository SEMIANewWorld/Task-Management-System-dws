import { connectToDatabase, ObjectId } from './mongodb';
import type {
  User, InsertUser,
  Project, InsertProject,
  Task, InsertTask,
  Comment, InsertComment,
  WeeklyUpdate, InsertWeeklyUpdate,
  Attachment, InsertAttachment,
  Notification, InsertNotification
} from './types';
import { ENV } from './_core/env';

// ============================================================================
// USER OPERATIONS
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await connectToDatabase();
  const usersCollection = db.collection<User>('users');

  try {
    const now = new Date();
    
    // Determine role
    let roleValue = 'user';
    if (user.role !== undefined) {
      roleValue = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      roleValue = 'admin';
    }

    // Check if user exists
    const existingUser = await usersCollection.findOne({ openId: user.openId });
    
    if (existingUser) {
      // Update existing user - only update provided fields
      const updateData: any = {
        openId: user.openId,
        updatedAt: now,
      };

      if (user.name !== undefined) updateData.name = user.name;
      if (user.email !== undefined) updateData.email = user.email;
      if (user.loginMethod !== undefined) updateData.loginMethod = user.loginMethod;
      if (user.role !== undefined) updateData.role = user.role;
      if (user.lastSignedIn !== undefined) updateData.lastSignedIn = user.lastSignedIn;

      await usersCollection.updateOne(
        { openId: user.openId },
        { $set: updateData }
      );
    } else {
      // Insert new user
      const newUser: any = {
        openId: user.openId,
        name: user.name || null,
        email: user.email || null,
        loginMethod: user.loginMethod || null,
        role: roleValue,
        createdAt: now,
        updatedAt: now,
        lastSignedIn: user.lastSignedIn || now,
      };

      await usersCollection.insertOne(newUser);
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string): Promise<User | null> {
  const db = await connectToDatabase();
  const usersCollection = db.collection<User>('users');
  
  const user = await usersCollection.findOne({ openId });
  return user;
}

export async function getUserById(id: string | ObjectId): Promise<User | null> {
  const db = await connectToDatabase();
  const usersCollection = db.collection<User>('users');
  
  const userId = typeof id === 'string' ? new ObjectId(id) : id;
  const user = await usersCollection.findOne({ _id: userId });
  return user;
}

export async function getAllUsers(): Promise<User[]> {
  const db = await connectToDatabase();
  const usersCollection = db.collection<User>('users');
  
  const users = await usersCollection.find({}).toArray();
  return users;
}

// ============================================================================
// PROJECT OPERATIONS
// ============================================================================

export async function createProject(project: InsertProject): Promise<ObjectId> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');

  const now = new Date();
  const newProject: Omit<Project, '_id'> = {
    name: project.name,
    description: project.description || null,
    ownerId: project.ownerId,
    collaboratorIds: project.collaboratorIds || [],
    status: project.status || 'not_started',
    assignDate: project.assignDate,
    dueDate: project.dueDate,
    createdAt: now,
    updatedAt: now,
  };

  const result = await projectsCollection.insertOne(newProject as Project);
  return result.insertedId;
}

export async function getProjectById(id: string | ObjectId): Promise<Project | null> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');
  
  const projectId = typeof id === 'string' ? new ObjectId(id) : id;
  const project = await projectsCollection.findOne({ _id: projectId });
  return project;
}

export async function getProjectsByUserId(userId: string | ObjectId): Promise<Project[]> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');
  
  const userObjectId = typeof userId === 'string' ? new ObjectId(userId) : userId;
  
  const projects = await projectsCollection.find({
    $or: [
      { ownerId: userObjectId },
      { collaboratorIds: userObjectId }
    ]
  }).toArray();
  
  return projects;
}

export async function getAllProjects(): Promise<Project[]> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');
  
  const projects = await projectsCollection.find({}).sort({ createdAt: -1 }).toArray();
  return projects;
}

export async function updateProject(id: string | ObjectId, updates: Partial<InsertProject>): Promise<void> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');
  
  const projectId = typeof id === 'string' ? new ObjectId(id) : id;
  
  await projectsCollection.updateOne(
    { _id: projectId },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      }
    }
  );
}

export async function deleteProject(id: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const projectsCollection = db.collection<Project>('projects');
  
  const projectId = typeof id === 'string' ? new ObjectId(id) : id;
  await projectsCollection.deleteOne({ _id: projectId });
}

// ============================================================================
// TASK OPERATIONS
// ============================================================================

export async function createTask(task: InsertTask): Promise<ObjectId> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');

  const now = new Date();
  const newTask: Omit<Task, '_id'> = {
    projectId: task.projectId,
    title: task.title,
    description: task.description || null,
    status: task.status || 'not_started',
    priority: task.priority || 'medium',
    ownerId: task.ownerId,
    assigneeId: task.assigneeId || null,
    collaboratorIds: task.collaboratorIds || [],
    assignDate: task.assignDate,
    dueDate: task.dueDate,
    createdAt: now,
    updatedAt: now,
  };

  const result = await tasksCollection.insertOne(newTask as Task);
  return result.insertedId;
}

export async function getTaskById(id: string | ObjectId): Promise<Task | null> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const taskId = typeof id === 'string' ? new ObjectId(id) : id;
  const task = await tasksCollection.findOne({ _id: taskId });
  return task;
}

export async function getTasksByProjectId(projectId: string | ObjectId): Promise<Task[]> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const projectObjectId = typeof projectId === 'string' ? new ObjectId(projectId) : projectId;
  const tasks = await tasksCollection.find({ projectId: projectObjectId }).toArray();
  return tasks;
}

export async function getTasksByUserId(userId: string | ObjectId): Promise<Task[]> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const userObjectId = typeof userId === 'string' ? new ObjectId(userId) : userId;
  
  const tasks = await tasksCollection.find({
    $or: [
      { ownerId: userObjectId },
      { assigneeId: userObjectId },
      { collaboratorIds: userObjectId }
    ]
  }).toArray();
  
  return tasks;
}

export async function getAllTasks(): Promise<Task[]> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const tasks = await tasksCollection.find({}).sort({ createdAt: -1 }).toArray();
  return tasks;
}

export async function updateTask(id: string | ObjectId, updates: Partial<InsertTask>): Promise<void> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const taskId = typeof id === 'string' ? new ObjectId(id) : id;
  
  await tasksCollection.updateOne(
    { _id: taskId },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      }
    }
  );
}

export async function deleteTask(id: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const tasksCollection = db.collection<Task>('tasks');
  
  const taskId = typeof id === 'string' ? new ObjectId(id) : id;
  await tasksCollection.deleteOne({ _id: taskId });
}

// ============================================================================
// COMMENT OPERATIONS
// ============================================================================

export async function createComment(comment: InsertComment): Promise<ObjectId> {
  const db = await connectToDatabase();
  const commentsCollection = db.collection<Comment>('comments');

  const now = new Date();
  const newComment: Omit<Comment, '_id'> = {
    taskId: comment.taskId,
    userId: comment.userId,
    content: comment.content,
    createdAt: now,
    updatedAt: now,
  };

  const result = await commentsCollection.insertOne(newComment as Comment);
  return result.insertedId;
}

export async function getCommentsByTaskId(taskId: string | ObjectId): Promise<Comment[]> {
  const db = await connectToDatabase();
  const commentsCollection = db.collection<Comment>('comments');
  
  const taskObjectId = typeof taskId === 'string' ? new ObjectId(taskId) : taskId;
  const comments = await commentsCollection.find({ taskId: taskObjectId }).sort({ createdAt: 1 }).toArray();
  return comments;
}

export async function deleteComment(id: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const commentsCollection = db.collection<Comment>('comments');
  
  const commentId = typeof id === 'string' ? new ObjectId(id) : id;
  await commentsCollection.deleteOne({ _id: commentId });
}

// ============================================================================
// WEEKLY UPDATE OPERATIONS
// ============================================================================

export async function createWeeklyUpdate(update: InsertWeeklyUpdate): Promise<ObjectId> {
  const db = await connectToDatabase();
  const updatesCollection = db.collection<WeeklyUpdate>('weeklyUpdates');

  const now = new Date();
  const newUpdate: Omit<WeeklyUpdate, '_id'> = {
    projectId: update.projectId,
    userId: update.userId,
    weekNumber: update.weekNumber,
    year: update.year,
    achievements: update.achievements,
    goals: update.goals,
    aiSummary: update.aiSummary || null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await updatesCollection.insertOne(newUpdate as WeeklyUpdate);
  return result.insertedId;
}

export async function getWeeklyUpdatesByProjectId(projectId: string | ObjectId): Promise<WeeklyUpdate[]> {
  const db = await connectToDatabase();
  const updatesCollection = db.collection<WeeklyUpdate>('weeklyUpdates');
  
  const projectObjectId = typeof projectId === 'string' ? new ObjectId(projectId) : projectId;
  const updates = await updatesCollection.find({ projectId: projectObjectId }).sort({ year: -1, weekNumber: -1 }).toArray();
  return updates;
}

export async function getAllWeeklyUpdates(): Promise<WeeklyUpdate[]> {
  const db = await connectToDatabase();
  const updatesCollection = db.collection<WeeklyUpdate>('weeklyUpdates');
  
  const updates = await updatesCollection.find({}).sort({ year: -1, weekNumber: -1 }).toArray();
  return updates;
}

export async function updateWeeklyUpdate(id: string | ObjectId, updates: Partial<InsertWeeklyUpdate>): Promise<void> {
  const db = await connectToDatabase();
  const updatesCollection = db.collection<WeeklyUpdate>('weeklyUpdates');
  
  const updateId = typeof id === 'string' ? new ObjectId(id) : id;
  
  await updatesCollection.updateOne(
    { _id: updateId },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      }
    }
  );
}

// ============================================================================
// NOTIFICATION OPERATIONS
// ============================================================================

export async function createNotification(notification: InsertNotification): Promise<ObjectId> {
  const db = await connectToDatabase();
  const notificationsCollection = db.collection<Notification>('notifications');

  const now = new Date();
  const newNotification: Omit<Notification, '_id'> = {
    userId: notification.userId,
    type: notification.type,
    title: notification.title,
    content: notification.content,
    relatedTaskId: notification.relatedTaskId || null,
    relatedProjectId: notification.relatedProjectId || null,
    isRead: notification.isRead || false,
    createdAt: now,
  };

  const result = await notificationsCollection.insertOne(newNotification as Notification);
  return result.insertedId;
}

export async function getNotificationsByUserId(userId: string | ObjectId): Promise<Notification[]> {
  const db = await connectToDatabase();
  const notificationsCollection = db.collection<Notification>('notifications');
  
  const userObjectId = typeof userId === 'string' ? new ObjectId(userId) : userId;
  const notifications = await notificationsCollection.find({ userId: userObjectId }).sort({ createdAt: -1 }).toArray();
  return notifications;
}

export async function markNotificationAsRead(id: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const notificationsCollection = db.collection<Notification>('notifications');
  
  const notificationId = typeof id === 'string' ? new ObjectId(id) : id;
  
  await notificationsCollection.updateOne(
    { _id: notificationId },
    { $set: { isRead: true } }
  );
}

export async function markAllNotificationsAsRead(userId: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const notificationsCollection = db.collection<Notification>('notifications');
  
  const userObjectId = typeof userId === 'string' ? new ObjectId(userId) : userId;
  
  await notificationsCollection.updateMany(
    { userId: userObjectId, isRead: false },
    { $set: { isRead: true } }
  );
}

// ============================================================================
// ATTACHMENT OPERATIONS
// ============================================================================

export async function createAttachment(attachment: InsertAttachment): Promise<ObjectId> {
  const db = await connectToDatabase();
  const attachmentsCollection = db.collection<Attachment>('attachments');

  const now = new Date();
  const newAttachment: Omit<Attachment, '_id'> = {
    taskId: attachment.taskId,
    userId: attachment.userId,
    fileName: attachment.fileName,
    fileKey: attachment.fileKey,
    fileUrl: attachment.fileUrl,
    mimeType: attachment.mimeType || null,
    fileSize: attachment.fileSize || null,
    createdAt: now,
  };

  const result = await attachmentsCollection.insertOne(newAttachment as Attachment);
  return result.insertedId;
}

export async function getAttachmentsByTaskId(taskId: string | ObjectId): Promise<Attachment[]> {
  const db = await connectToDatabase();
  const attachmentsCollection = db.collection<Attachment>('attachments');
  
  const taskObjectId = typeof taskId === 'string' ? new ObjectId(taskId) : taskId;
  const attachments = await attachmentsCollection.find({ taskId: taskObjectId }).sort({ createdAt: -1 }).toArray();
  return attachments;
}

export async function deleteAttachment(id: string | ObjectId): Promise<void> {
  const db = await connectToDatabase();
  const attachmentsCollection = db.collection<Attachment>('attachments');
  
  const attachmentId = typeof id === 'string' ? new ObjectId(id) : id;
  await attachmentsCollection.deleteOne({ _id: attachmentId });
}
