import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Case Studies Table
export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  department: text("department").notNull(), // Finance, Marketing, Operations, Strategy
  industry: text("industry").notNull(),
  difficulty: text("difficulty").notNull(), // Easy, Medium, Hard
  description: text("description").notNull(),
  context: text("context").notNull(),
  objectives: text("objectives").array().notNull(),
  keyQuestions: text("key_questions").array().notNull(),
  estimatedTime: integer("estimated_time").notNull(), // in minutes
  thumbnailCategory: text("thumbnail_category").notNull(), // finance, marketing, operations, strategy
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
});

export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Case = typeof cases.$inferSelect;

// Case Sessions Table
export const caseSessions = pgTable("case_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull(),
  startedAt: text("started_at").notNull(),
  completedAt: text("completed_at"),
  status: text("status").notNull(), // in_progress, completed
  messages: jsonb("messages").notNull().$type<Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    isHint?: boolean;
  }>>(),
  performance: jsonb("performance").$type<{
    score: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    timeSpent: number; // in minutes
  }>(),
});

export const insertCaseSessionSchema = createInsertSchema(caseSessions).omit({
  id: true,
});

export type InsertCaseSession = z.infer<typeof insertCaseSessionSchema>;
export type CaseSession = typeof caseSessions.$inferSelect;

// User Progress Table (for dashboard/tracking)
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  completedCases: integer("completed_cases").notNull().default(0),
  averageScore: integer("average_score").notNull().default(0),
  totalTimeSpent: integer("total_time_spent").notNull().default(0), // in minutes
  departmentStats: jsonb("department_stats").notNull().$type<{
    Finance: number;
    Marketing: number;
    Operations: number;
    Strategy: number;
  }>(),
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
