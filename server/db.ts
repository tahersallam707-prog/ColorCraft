import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertProject, InsertProjectColor, InsertUser, Project, User, projectColors, projects, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId && ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  values.lastSignedIn ??= new Date();
  updateSet.lastSignedIn ??= new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function parseJson<T>(value: string, fallback: T): T {
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

export type ProjectView = Project & { palette: string[]; elements: Record<string, string> };
export function toProjectView(project: Project): ProjectView {
  return {
    ...project,
    palette: parseJson<string[]>(project.paletteJson, []),
    elements: parseJson<Record<string, string>>(project.elementsJson, {}),
  };
}

export async function listProjectsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt));
  return rows.map(toProjectView);
}

export async function getProjectByIdForUser(projectId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db.select().from(projects).where(and(eq(projects.id, projectId), eq(projects.userId, userId))).limit(1);
  return rows[0] ? toProjectView(rows[0]) : undefined;
}

export async function getSharedProject(shareToken: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db.select().from(projects).where(and(eq(projects.shareToken, shareToken), eq(projects.isPublic, 1))).limit(1);
  return rows[0] ? toProjectView(rows[0]) : undefined;
}

export type ProjectWrite = {
  name: string;
  description?: string | null;
  template: string;
  primaryColor: string;
  opacity: number;
  palette: string[];
  elements: Record<string, string>;
};

export async function createProject(userId: number, input: ProjectWrite) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.insert(projects).values({
    userId,
    name: input.name,
    description: input.description ?? null,
    template: input.template,
    primaryColor: input.primaryColor,
    opacity: input.opacity,
    paletteJson: JSON.stringify(input.palette),
    elementsJson: JSON.stringify(input.elements),
  });
  const created = await getProjectByIdForUser(Number(result[0].insertId), userId);
  if (!created) throw new Error("Project was not created");
  await syncProjectColors(created.id, input.palette);
  return created;
}

export async function updateProject(userId: number, projectId: number, input: ProjectWrite) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.update(projects).set({
    name: input.name,
    description: input.description ?? null,
    template: input.template,
    primaryColor: input.primaryColor,
    opacity: input.opacity,
    paletteJson: JSON.stringify(input.palette),
    elementsJson: JSON.stringify(input.elements),
    updatedAt: new Date(),
  }).where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  if (result[0].affectedRows === 0) return undefined;
  await syncProjectColors(projectId, input.palette);
  return getProjectByIdForUser(projectId, userId);
}

export async function syncProjectColors(projectId: number, palette: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(projectColors).where(eq(projectColors.projectId, projectId));
  if (palette.length) {
    const values: InsertProjectColor[] = palette.map((hex, position) => ({ projectId, hex, position, label: `Color ${position + 1}` }));
    await db.insert(projectColors).values(values);
  }
}

export async function removeProject(userId: number, projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(projectColors).where(eq(projectColors.projectId, projectId));
  const result = await db.delete(projects).where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  return result[0].affectedRows > 0;
}

export async function setProjectShare(userId: number, projectId: number, isPublic: boolean, shareToken: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.update(projects).set({ isPublic: isPublic ? 1 : 0, shareToken, updatedAt: new Date() }).where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  if (result[0].affectedRows === 0) return undefined;
  return getProjectByIdForUser(projectId, userId);
}

export async function adminStats() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const [userCount, projectCount, publicCount, recentUsers] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(projects),
    db.select({ value: count() }).from(projects).where(eq(projects.isPublic, 1)),
    db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn }).from(users).orderBy(desc(users.createdAt)).limit(8),
  ]);
  return { users: Number(userCount[0]?.value ?? 0), projects: Number(projectCount[0]?.value ?? 0), publicProjects: Number(publicCount[0]?.value ?? 0), recentUsers };
}

export async function adminListUsers() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn }).from(users).orderBy(desc(users.createdAt));
}

export async function adminListProjects() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select({ id: projects.id, name: projects.name, userId: projects.userId, isPublic: projects.isPublic, updatedAt: projects.updatedAt, ownerName: users.name, ownerEmail: users.email }).from(projects).leftJoin(users, eq(projects.userId, users.id)).orderBy(desc(projects.updatedAt));
}

export async function adminSetUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, userId));
  return true;
}

export async function adminRemoveProject(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(projectColors).where(eq(projectColors.projectId, projectId));
  await db.delete(projects).where(eq(projects.id, projectId));
  return true;
}
