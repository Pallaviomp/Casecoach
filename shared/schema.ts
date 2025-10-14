import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => ({
    expireIndex: sql`CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "sessions" ("expire")`,
  })
);

// Users Table (Replit Auth compatible)
export const users = pgTable("users", {
  id: varchar("id").primaryKey(), // Replit provides the ID from OIDC claims.sub
  username: varchar("username"),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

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
  frameworks: text("frameworks").array().notNull().default(sql`ARRAY[]::text[]`), // Recommended frameworks like MECE, 4Ps, etc.
  estimatedTime: integer("estimated_time").notNull(), // in minutes
  thumbnailCategory: text("thumbnail_category").notNull(), // finance, marketing, operations, strategy
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
});

export const updateCaseSchema = z.object({
  title: z.string().optional(),
  department: z.string().optional(),
  industry: z.string().optional(),
  difficulty: z.string().optional(),
  description: z.string().optional(),
  context: z.string().optional(),
  objectives: z.array(z.string()).optional(),
  keyQuestions: z.array(z.string()).optional(),
  frameworks: z.array(z.string()).optional(),
  estimatedTime: z.number().optional(),
  thumbnailCategory: z.string().optional(),
});

export type InsertCase = z.infer<typeof insertCaseSchema>;
export type UpdateCase = z.infer<typeof updateCaseSchema>;
export type Case = typeof cases.$inferSelect;

// Case Sessions Table
export const caseSessions = pgTable("case_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  startedAt: text("started_at"),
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
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  completedCases: integer("completed_cases").notNull().default(0),
  averageScore: integer("average_score").notNull().default(0),
  totalTimeSpent: integer("total_time_spent").notNull().default(0), // in minutes
  departmentStats: jsonb("department_stats").notNull().$type<{
    Finance: number;
    Marketing: number;
    Operations: number;
    Strategy: number;
  }>(),
  // Gamification fields
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: text("last_active_date"),
  totalPoints: integer("total_points").notNull().default(0),
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;

// Bookmarks Table
export const bookmarks = pgTable("bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  // Prevent duplicate bookmarks for same user/case combination
  uniqueUserCase: sql`UNIQUE (user_id, case_id)`,
}));

export const insertBookmarkSchema = createInsertSchema(bookmarks).omit({
  id: true,
  createdAt: true,
});

export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type Bookmark = typeof bookmarks.$inferSelect;

// Session Notes Table
export const sessionNotes = pgTable("session_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => caseSessions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSessionNoteSchema = createInsertSchema(sessionNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSessionNote = z.infer<typeof insertSessionNoteSchema>;
export type SessionNote = typeof sessionNotes.$inferSelect;

// Achievements Table
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementType: text("achievement_type").notNull(), // FIRST_CASE, DEPARTMENT_MASTER_FINANCE, PERFECT_SCORE, etc.
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
}, (table) => ({
  // Prevent duplicate achievements
  uniqueUserAchievement: sql`UNIQUE (user_id, achievement_type)`,
}));

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

// Achievement definitions (for reference)
export const ACHIEVEMENT_TYPES = {
  // First achievements
  FIRST_CASE: { type: 'FIRST_CASE', name: 'Case Solver', description: 'Complete your first case', icon: '🎯', points: 100 },
  
  // Department mastery
  DEPARTMENT_MASTER_FINANCE: { type: 'DEPARTMENT_MASTER_FINANCE', name: 'Finance Master', description: 'Complete all Finance cases', icon: '💰', points: 500 },
  DEPARTMENT_MASTER_MARKETING: { type: 'DEPARTMENT_MASTER_MARKETING', name: 'Marketing Master', description: 'Complete all Marketing cases', icon: '📢', points: 500 },
  DEPARTMENT_MASTER_OPERATIONS: { type: 'DEPARTMENT_MASTER_OPERATIONS', name: 'Operations Master', description: 'Complete all Operations cases', icon: '⚙️', points: 500 },
  DEPARTMENT_MASTER_STRATEGY: { type: 'DEPARTMENT_MASTER_STRATEGY', name: 'Strategy Master', description: 'Complete all Strategy cases', icon: '🎯', points: 500 },
  
  // Performance achievements
  PERFECT_SCORE: { type: 'PERFECT_SCORE', name: 'Perfect Score', description: 'Score 95% or higher on a case', icon: '💯', points: 200 },
  SPEED_DEMON: { type: 'SPEED_DEMON', name: 'Speed Demon', description: 'Complete a case 30% faster than estimated', icon: '⚡', points: 150 },
  FRAMEWORK_EXPERT: { type: 'FRAMEWORK_EXPERT', name: 'Framework Expert', description: 'Use recommended frameworks in 10 cases', icon: '📊', points: 300 },
  
  // Streak achievements
  STREAK_3: { type: 'STREAK_3', name: '3-Day Streak', description: 'Solve cases for 3 consecutive days', icon: '🔥', points: 150 },
  STREAK_7: { type: 'STREAK_7', name: '7-Day Streak', description: 'Solve cases for 7 consecutive days', icon: '🔥', points: 300 },
  STREAK_30: { type: 'STREAK_30', name: '30-Day Streak', description: 'Solve cases for 30 consecutive days', icon: '🔥', points: 1000 },
  
  // Volume achievements
  CASE_MARATHON: { type: 'CASE_MARATHON', name: 'Case Marathon', description: 'Complete 5 cases in one day', icon: '🏃', points: 400 },
  CENTURY_CLUB: { type: 'CENTURY_CLUB', name: 'Century Club', description: 'Complete 100 cases', icon: '💯', points: 2000 },
} as const;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(caseSessions),
  progress: many(userProgress),
  bookmarks: many(bookmarks),
  notes: many(sessionNotes),
  achievements: many(achievements),
}));

export const casesRelations = relations(cases, ({ many }) => ({
  sessions: many(caseSessions),
  bookmarks: many(bookmarks),
}));

export const caseSessionsRelations = relations(caseSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [caseSessions.userId],
    references: [users.id],
  }),
  case: one(cases, {
    fields: [caseSessions.caseId],
    references: [cases.id],
  }),
  notes: many(sessionNotes),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
  case: one(cases, {
    fields: [bookmarks.caseId],
    references: [cases.id],
  }),
}));

export const sessionNotesRelations = relations(sessionNotes, ({ one }) => ({
  user: one(users, {
    fields: [sessionNotes.userId],
    references: [users.id],
  }),
  session: one(caseSessions, {
    fields: [sessionNotes.sessionId],
    references: [caseSessions.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));
