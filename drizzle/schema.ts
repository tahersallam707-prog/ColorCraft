import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, tinyint } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  template: varchar("template", { length: 32 }).notNull().default("login"),
  primaryColor: varchar("primaryColor", { length: 7 }).notNull().default("#7257FF"),
  opacity: int("opacity").notNull().default(100),
  paletteJson: text("paletteJson").notNull(),
  elementsJson: text("elementsJson").notNull(),
  isPublic: tinyint("isPublic").notNull().default(0),
  shareToken: varchar("shareToken", { length: 48 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const projectColors = mysqlTable("projectColors", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  hex: varchar("hex", { length: 7 }).notNull(),
  label: varchar("label", { length: 80 }),
  position: int("position").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;
export type ProjectColor = typeof projectColors.$inferSelect;
export type InsertProjectColor = typeof projectColors.$inferInsert;
