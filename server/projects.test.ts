import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: "admin" | "manager" | "user" = "admin"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@dws.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Projects API", () => {
  it("should list projects for authenticated user", async () => {
    const { ctx } = createTestContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.projects.list();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should allow managers to create projects", async () => {
    const { ctx } = createTestContext("manager");
    const caller = appRouter.createCaller(ctx);

    const projectData = {
      name: "Test Project",
      description: "Test Description",
      assignDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "not_started" as const,
    };

    const result = await caller.projects.create(projectData);
    
    expect(result).toHaveProperty("projectId");
    expect(typeof result.projectId).toBe("number");
  });

  it("should prevent regular users from creating projects", async () => {
    const { ctx } = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    const projectData = {
      name: "Test Project",
      description: "Test Description",
      assignDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "not_started" as const,
    };

    await expect(caller.projects.create(projectData)).rejects.toThrow("Manager or admin access required");
  });
});

describe("Analytics API", () => {
  it("should return analytics dashboard data", async () => {
    const { ctx } = createTestContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analytics.dashboard();
    
    expect(result).toHaveProperty("projectCompletionRate");
    expect(result).toHaveProperty("taskCompletionRate");
    expect(result).toHaveProperty("totalProjects");
    expect(result).toHaveProperty("totalTasks");
    expect(result).toHaveProperty("tasksByStatus");
    expect(result).toHaveProperty("aiInsights");
  });
});
