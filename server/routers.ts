import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "Invalid HEX color");
const projectInput = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional().nullable(),
  template: z.enum(["login", "landing", "dashboard", "store"]),
  primaryColor: hex,
  opacity: z.number().int().min(10).max(100),
  palette: z.array(hex).min(1).max(12),
  elements: z.record(z.string(), hex),
});

function publicProjectView(project: db.ProjectView) {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    template: project.template,
    primaryColor: project.primaryColor,
    opacity: project.opacity,
    palette: project.palette,
    elements: project.elements,
    isPublic: Boolean(project.isPublic),
    shareToken: project.shareToken,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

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
  projects: router({
    list: protectedProcedure.query(async ({ ctx }) => (await db.listProjectsByUser(ctx.user.id)).map(publicProjectView)),
    get: protectedProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const project = await db.getProjectByIdForUser(input.id, ctx.user.id);
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      return publicProjectView(project);
    }),
    create: protectedProcedure.input(projectInput).mutation(async ({ ctx, input }) => publicProjectView(await db.createProject(ctx.user.id, input))),
    update: protectedProcedure.input(z.object({ id: z.number().int().positive(), data: projectInput })).mutation(async ({ ctx, input }) => {
      const project = await db.updateProject(ctx.user.id, input.id, input.data);
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      return publicProjectView(project);
    }),
    remove: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const removed = await db.removeProject(ctx.user.id, input.id);
      if (!removed) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      return { success: true };
    }),
    toggleShare: protectedProcedure.input(z.object({ id: z.number().int().positive(), enabled: z.boolean() })).mutation(async ({ ctx, input }) => {
      const token = input.enabled ? crypto.randomUUID().replaceAll("-", "") : null;
      const project = await db.setProjectShare(ctx.user.id, input.id, input.enabled, token);
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      return publicProjectView(project);
    }),
    shared: publicProcedure.input(z.object({ token: z.string().min(12).max(48) })).query(async ({ input }) => {
      const project = await db.getSharedProject(input.token);
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Shared palette not found" });
      return publicProjectView(project);
    }),
  }),
  admin: router({
    stats: adminProcedure.query(() => db.adminStats()),
    users: adminProcedure.query(() => db.adminListUsers()),
    projects: adminProcedure.query(() => db.adminListProjects()),
    setUserRole: adminProcedure.input(z.object({ id: z.number().int().positive(), role: z.enum(["user", "admin"]) })).mutation(async ({ input }) => {
      await db.adminSetUserRole(input.id, input.role);
      return { success: true };
    }),
    removeProject: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      await db.adminRemoveProject(input.id);
      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
