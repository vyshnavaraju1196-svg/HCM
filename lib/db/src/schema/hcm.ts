import { createInsertSchema } from "drizzle-zod";
import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const jobsTable = pgTable("hcm_jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  location: text("location").notNull(),
  employmentType: text("employment_type").notNull(),
  priority: text("priority").notNull().default("Medium"),
  status: text("status").notNull().default("Open"),
  applicants: integer("applicants").notNull().default(0),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const candidatesTable = pgTable("hcm_candidates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  location: text("location").notNull(),
  role: text("role").notNull(),
  jobId: integer("job_id"),
  stage: text("stage").notNull().default("New"),
  score: integer("score").notNull().default(0),
  match: text("match").notNull().default("Not scored"),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  experience: text("experience").notNull().default("Not provided"),
  appliedAt: text("applied_at").notNull(),
  summary: text("summary").notNull().default("Candidate has not been scored yet."),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  gaps: jsonb("gaps").$type<string[]>().notNull().default([]),
  resumeText: text("resume_text"),
});

export const employeesTable = pgTable("hcm_employees", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  role: text("role").notNull(),
  department: text("department").notNull(),
  availability: text("availability").notNull().default("Available"),
  capacity: integer("capacity").notNull().default(100),
  utilization: integer("utilization").notNull().default(0),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("Active"),
  currentTask: text("current_task"),
  workloadLabel: text("workload_label").notNull().default("Available"),
});

export const tasksTable = pgTable("hcm_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  priority: text("priority").notNull().default("Medium"),
  effort: integer("effort").notNull().default(20),
  deadline: text("deadline").notNull(),
  status: text("status").notNull().default("Unassigned"),
  assigneeId: integer("assignee_id"),
  assigneeName: text("assignee_name"),
  requiredSkills: jsonb("required_skills").$type<string[]>().notNull().default([]),
  description: text("description").notNull(),
});

export const activitiesTable = pgTable("hcm_activities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  detail: text("detail").notNull(),
  time: text("time").notNull(),
  tone: text("tone").notNull().default("neutral"),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true });
export const insertCandidateSchema = createInsertSchema(candidatesTable).omit({ id: true });
export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true });
export const insertTaskSchema = createInsertSchema(tasksTable).omit({ id: true });

export type Job = typeof jobsTable.$inferSelect;
export type Candidate = typeof candidatesTable.$inferSelect;
export type Employee = typeof employeesTable.$inferSelect;
export type Task = typeof tasksTable.$inferSelect;
export type Activity = typeof activitiesTable.$inferSelect;