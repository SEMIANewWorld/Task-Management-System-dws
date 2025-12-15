import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { ObjectId } from "./mongodb";
import { generateWeeklySummary, generateAnalyticsInsights } from "./ai";

// Helper to convert string to ObjectId
const toObjectId = (id: string) => {
  try {
    return new ObjectId(id);
  } catch (error) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid ID format" });
  }
};

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Manager or admin procedure
const managerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin" && ctx.user.role !== "manager") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Manager or admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User management
  users: router({
    list: protectedProcedure.query(async () => {
      const users = await db.getAllUsers();
      return users;
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        const user = await db.getUserById(toObjectId(input.id));
        if (!user) {
          throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }
        return user;
      }),
  }),

  // Project management
  projects: router({
    list: protectedProcedure
      .input(z.object({
        search: z.string().optional(),
        status: z.enum(["not_started", "in_progress", "completed", "on_hold"]).optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        const allProjects = await db.getAllProjects();
        
        // Filter projects based on user role and access
        let userProjects = allProjects.filter(project => {
          // Admins and managers see all projects
          if (ctx.user.role === "admin" || ctx.user.role === "manager") {
            return true;
          }
          // Regular users see projects they own or collaborate on
          return project.ownerId.toString() === ctx.user._id.toString() ||
                 project.collaboratorIds.some(id => id.toString() === ctx.user._id.toString());
        });

        // Apply search filter
        if (input?.search) {
          const searchLower = input.search.toLowerCase();
          userProjects = userProjects.filter(p => 
            p.name.toLowerCase().includes(searchLower) ||
            p.description?.toLowerCase().includes(searchLower)
          );
        }

        // Apply status filter
        if (input?.status) {
          userProjects = userProjects.filter(p => p.status === input.status);
        }

        return userProjects;
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const project = await db.getProjectById(toObjectId(input.id));
        if (!project) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
        }

        // Check access
        const isOwner = project.ownerId.toString() === ctx.user._id.toString();
        const isCollaborator = project.collaboratorIds.some(id => id.toString() === ctx.user._id.toString());
        
        if (
          ctx.user.role !== "admin" &&
          ctx.user.role !== "manager" &&
          !isOwner &&
          !isCollaborator
        ) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        return project;
      }),

    create: managerProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        assignDate: z.date(),
        dueDate: z.date(),
        status: z.enum(["not_started", "in_progress", "completed", "on_hold"]).default("not_started"),
        collaboratorIds: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const collaboratorObjectIds = input.collaboratorIds?.map(id => toObjectId(id)) || [];
        
        const projectId = await db.createProject({
          name: input.name,
          description: input.description,
          ownerId: ctx.user._id,
          status: input.status,
          assignDate: input.assignDate,
          dueDate: input.dueDate,
          collaboratorIds: collaboratorObjectIds,
        });

        return { projectId: projectId.toString() };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        assignDate: z.date().optional(),
        dueDate: z.date().optional(),
        status: z.enum(["not_started", "in_progress", "completed", "on_hold"]).optional(),
        collaboratorIds: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const project = await db.getProjectById(toObjectId(input.id));
        if (!project) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Only owner, managers, and admins can update
        if (
          ctx.user.role !== "admin" &&
          ctx.user.role !== "manager" &&
          project.ownerId.toString() !== ctx.user._id.toString()
        ) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const { id, collaboratorIds, ...updateData } = input;
        const updates: any = updateData;
        
        if (collaboratorIds) {
          updates.collaboratorIds = collaboratorIds.map(id => toObjectId(id));
        }
        
        await db.updateProject(toObjectId(id), updates);
        return { success: true };
      }),

    delete: managerProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input }) => {
        await db.deleteProject(toObjectId(input.id));
        return { success: true };
      }),
  }),

  // Task management
  tasks: router({
    listAll: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role === "admin" || ctx.user.role === "manager") {
          // Admins and managers see all tasks
          return await db.getAllTasks();
        }
        
        // Regular users see only their tasks
        return await db.getTasksByUserId(ctx.user._id);
      }),

    listByProject: protectedProcedure
      .input(z.object({ projectId: z.string() }))
      .query(async ({ input, ctx }) => {
        // Check project access first
        const project = await db.getProjectById(toObjectId(input.projectId));
        if (!project) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        const tasks = await db.getTasksByProjectId(toObjectId(input.projectId));
        
        // Filter tasks based on visibility rules
        const visibleTasks = tasks.filter(task => {
          // Admins and managers see all
          if (ctx.user.role === "admin" || ctx.user.role === "manager") {
            return true;
          }
          // Project owner sees all tasks
          if (project.ownerId.toString() === ctx.user._id.toString()) {
            return true;
          }
          // Task owner, assignee, or collaborator see their tasks
          if (task.ownerId.toString() === ctx.user._id.toString()) {
            return true;
          }
          if (task.assigneeId?.toString() === ctx.user._id.toString()) {
            return true;
          }
          if (task.collaboratorIds.some(id => id.toString() === ctx.user._id.toString())) {
            return true;
          }
          return false;
        });

        return visibleTasks;
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const task = await db.getTaskById(toObjectId(input.id));
        if (!task) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Check access
        const project = await db.getProjectById(task.projectId);
        const isOwner = task.ownerId.toString() === ctx.user._id.toString();
        const isAssignee = task.assigneeId?.toString() === ctx.user._id.toString();
        const isCollaborator = task.collaboratorIds.some(id => id.toString() === ctx.user._id.toString());
        const isProjectOwner = project?.ownerId.toString() === ctx.user._id.toString();

        if (
          ctx.user.role !== "admin" &&
          ctx.user.role !== "manager" &&
          !isProjectOwner &&
          !isOwner &&
          !isAssignee &&
          !isCollaborator
        ) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const comments = await db.getCommentsByTaskId(task._id);
        const attachments = await db.getAttachmentsByTaskId(task._id);

        return { task, comments, attachments };
      }),

    create: protectedProcedure
      .input(z.object({
        projectId: z.string(),
        title: z.string().min(1),
        description: z.string().optional(),
        assigneeId: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        status: z.enum(["not_started", "in_progress", "blocked", "completed"]).default("not_started"),
        assignDate: z.date(),
        dueDate: z.date(),
        collaboratorIds: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const collaboratorObjectIds = input.collaboratorIds?.map(id => toObjectId(id)) || [];
        
        const taskId = await db.createTask({
          projectId: toObjectId(input.projectId),
          title: input.title,
          description: input.description,
          ownerId: ctx.user._id,
          assigneeId: input.assigneeId ? toObjectId(input.assigneeId) : null,
          priority: input.priority,
          status: input.status,
          assignDate: input.assignDate,
          dueDate: input.dueDate,
          collaboratorIds: collaboratorObjectIds,
        });

        // Create notification for assignee
        if (input.assigneeId && input.assigneeId !== ctx.user._id.toString()) {
          await db.createNotification({
            userId: toObjectId(input.assigneeId),
            type: "task_assigned",
            title: "New Task Assigned",
            content: `You have been assigned to task: ${input.title}`,
            relatedTaskId: taskId,
            relatedProjectId: toObjectId(input.projectId),
          });
        }

        return { taskId: taskId.toString() };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        assigneeId: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
        status: z.enum(["not_started", "in_progress", "blocked", "completed"]).optional(),
        assignDate: z.date().optional(),
        dueDate: z.date().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const task = await db.getTaskById(toObjectId(input.id));
        if (!task) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Check permission
        const project = await db.getProjectById(task.projectId);
        const isOwner = task.ownerId.toString() === ctx.user._id.toString();
        const isProjectOwner = project?.ownerId.toString() === ctx.user._id.toString();

        if (
          ctx.user.role !== "admin" &&
          ctx.user.role !== "manager" &&
          !isOwner &&
          !isProjectOwner
        ) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const { id, assigneeId, ...updateData } = input;
        const updates: any = updateData;
        
        if (assigneeId !== undefined) {
          updates.assigneeId = assigneeId ? toObjectId(assigneeId) : null;
          
          // Create notification if assignee changed
          if (assigneeId && assigneeId !== task.assigneeId?.toString()) {
            await db.createNotification({
              userId: toObjectId(assigneeId),
              type: "task_assigned",
              title: "Task Reassigned",
              content: `You have been assigned to task: ${task.title}`,
              relatedTaskId: task._id,
              relatedProjectId: task.projectId,
            });
          }
        }
        
        await db.updateTask(toObjectId(id), updates);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const task = await db.getTaskById(toObjectId(input.id));
        if (!task) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Only owner, project owner, managers, and admins can delete
        const project = await db.getProjectById(task.projectId);
        if (
          ctx.user.role !== "admin" &&
          ctx.user.role !== "manager" &&
          task.ownerId.toString() !== ctx.user._id.toString() &&
          project?.ownerId.toString() !== ctx.user._id.toString()
        ) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        await db.deleteTask(toObjectId(input.id));
        return { success: true };
      }),
  }),

  // Comments
  comments: router({
    listByTask: protectedProcedure
      .input(z.object({ taskId: z.string() }))
      .query(async ({ input }) => {
        return await db.getCommentsByTaskId(toObjectId(input.taskId));
      }),

    create: protectedProcedure
      .input(z.object({
        taskId: z.string(),
        content: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const task = await db.getTaskById(toObjectId(input.taskId));
        if (!task) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
        }

        const commentId = await db.createComment({
          taskId: toObjectId(input.taskId),
          userId: ctx.user._id,
          content: input.content,
        });

        // Notify task owner if not the commenter
        if (task.ownerId.toString() !== ctx.user._id.toString()) {
          await db.createNotification({
            userId: task.ownerId,
            type: "comment",
            title: "New Comment",
            content: `${ctx.user.name || 'Someone'} commented on task: ${task.title}`,
            relatedTaskId: task._id,
            relatedProjectId: task.projectId,
          });
        }

        return { commentId: commentId.toString() };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input }) => {
        await db.deleteComment(toObjectId(input.id));
        return { success: true };
      }),
  }),

  // Weekly Updates
  weeklyUpdates: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role === "admin" || ctx.user.role === "manager") {
          return await db.getAllWeeklyUpdates();
        }
        
        // Get updates for user's projects
        const projects = await db.getProjectsByUserId(ctx.user._id);
        const updates = [];
        for (const project of projects) {
          const projectUpdates = await db.getWeeklyUpdatesByProjectId(project._id);
          updates.push(...projectUpdates);
        }
        return updates;
      }),

    listByProject: protectedProcedure
      .input(z.object({ projectId: z.string() }))
      .query(async ({ input }) => {
        return await db.getWeeklyUpdatesByProjectId(toObjectId(input.projectId));
      }),

    create: protectedProcedure
      .input(z.object({
        projectId: z.string(),
        weekNumber: z.number(),
        year: z.number(),
        achievements: z.string(),
        goals: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Generate AI summary
        const aiSummary = await generateWeeklySummary(input.achievements, input.goals);

        const updateId = await db.createWeeklyUpdate({
          projectId: toObjectId(input.projectId),
          userId: ctx.user._id,
          weekNumber: input.weekNumber,
          year: input.year,
          achievements: input.achievements,
          goals: input.goals,
          aiSummary,
        });

        return { updateId: updateId.toString(), aiSummary };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        achievements: z.string().optional(),
        goals: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        
        // Regenerate AI summary if content changed
        if (updates.achievements || updates.goals) {
          const existing = await db.getWeeklyUpdatesByProjectId(toObjectId(id));
          const current = existing[0];
          if (current) {
            const newAchievements = updates.achievements || current.achievements;
            const newGoals = updates.goals || current.goals;
            const aiSummary = await generateWeeklySummary(newAchievements, newGoals);
            (updates as any).aiSummary = aiSummary;
          }
        }
        
        await db.updateWeeklyUpdate(toObjectId(id), updates);
        return { success: true };
      }),
  }),

  // Notifications
  notifications: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getNotificationsByUserId(ctx.user._id);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(toObjectId(input.id));
        return { success: true };
      }),

    markAllAsRead: protectedProcedure
      .mutation(async ({ ctx }) => {
        await db.markAllNotificationsAsRead(ctx.user._id);
        return { success: true };
      }),
  }),

  // Analytics
  analytics: router({
    dashboard: protectedProcedure
      .query(async ({ ctx }) => {
        const projects = ctx.user.role === "admin" || ctx.user.role === "manager"
          ? await db.getAllProjects()
          : await db.getProjectsByUserId(ctx.user._id);
        
        const tasks = ctx.user.role === "admin" || ctx.user.role === "manager"
          ? await db.getAllTasks()
          : await db.getTasksByUserId(ctx.user._id);

        // Calculate statistics
        const totalProjects = projects.length;
        const activeProjects = projects.filter(p => p.status === "in_progress").length;
        const completedProjects = projects.filter(p => p.status === "completed").length;
        
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === "completed").length;
        const inProgressTasks = tasks.filter(t => t.status === "in_progress").length;
        const overdueTasks = tasks.filter(t => 
          t.status !== "completed" && new Date(t.dueDate) < new Date()
        ).length;

        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        // Generate AI insights
        const insights = await generateAnalyticsInsights({
          totalProjects,
          activeProjects,
          completedProjects,
          totalTasks,
          completedTasks,
          inProgressTasks,
          overdueTasks,
          completionRate,
        });

        return {
          totalProjects,
          activeProjects,
          completedProjects,
          totalTasks,
          completedTasks,
          inProgressTasks,
          overdueTasks,
          completionRate,
          insights,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
