import { Router, type IRouter, type Request } from "express";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  or,
} from "drizzle-orm";
import {
  activitiesTable,
  candidatesTable,
  db,
  employeesTable,
  jobsTable,
  tasksTable,
  type Candidate,
  type Employee,
  type Task,
} from "@workspace/db";
import {
  AssignTaskBody,
  AssignTaskParams,
  CreateCandidateBody,
  CreateEmployeeBody,
  CreateJobBody,
  CreateTaskBody,
  ListCandidatesQueryParams,
  ScoreCandidateParams,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const seedJobs = [
  {
    title: "Senior Product Designer",
    department: "Product",
    location: "Bengaluru / Hybrid",
    employmentType: "Full-time",
    priority: "High",
    status: "Open",
    applicants: 12,
    skills: ["Figma", "Research", "Systems thinking"],
    description: "Own end-to-end product design for the crew operations platform.",
  },
  {
    title: "People Operations Lead",
    department: "People",
    location: "Remote · India",
    employmentType: "Full-time",
    priority: "Medium",
    status: "Open",
    applicants: 8,
    skills: ["People ops", "Analytics", "Coaching"],
    description: "Build thoughtful programs that help our crew do their best work.",
  },
  {
    title: "Frontend Engineer",
    department: "Engineering",
    location: "Bengaluru / Hybrid",
    employmentType: "Full-time",
    priority: "Medium",
    status: "Open",
    applicants: 17,
    skills: ["React", "TypeScript", "Testing"],
    description: "Ship accessible, high-quality interfaces for internal and customer-facing tools.",
  },
];

const seedCandidates = [
  {
    name: "Ananya Rao",
    email: "ananya.rao@example.com",
    location: "Bengaluru, India",
    role: "Senior Product Designer",
    jobId: 1,
    stage: "Review",
    score: 92,
    match: "Strong match",
    skills: ["Figma", "Design systems", "User research"],
    experience: "7 years",
    appliedAt: "Today",
    summary: "Design leader with a strong systems practice and a track record of improving product clarity.",
    highlights: ["Led a design system used across 4 product teams", "Strong research-to-prototype loop", "Mentors two junior designers"],
    gaps: ["Limited B2B operations experience"],
    resumeText: "Seven years of product design, Figma, research, design systems, and team leadership.",
  },
  {
    name: "Rohan Mehta",
    email: "rohan.mehta@example.com",
    location: "Pune, India",
    role: "Frontend Engineer",
    jobId: 3,
    stage: "Interview",
    score: 86,
    match: "Strong match",
    skills: ["React", "TypeScript", "Accessibility"],
    experience: "5 years",
    appliedAt: "Yesterday",
    summary: "Frontend engineer who pairs strong React fundamentals with a thoughtful accessibility practice.",
    highlights: ["Built TypeScript component library", "Improved Lighthouse accessibility score to 98"],
    gaps: ["No direct people-tech domain experience"],
    resumeText: "Five years building React and TypeScript products with a focus on accessibility and testing.",
  },
  {
    name: "Maya Iyer",
    email: "maya.iyer@example.com",
    location: "Mumbai, India",
    role: "People Operations Lead",
    jobId: 2,
    stage: "New",
    score: 0,
    match: "Not scored",
    skills: ["Operations", "Coaching", "Analytics"],
    experience: "6 years",
    appliedAt: "2 days ago",
    summary: "Ready for AI review.",
    highlights: [],
    gaps: [],
    resumeText: "Six years in people operations, manager coaching, engagement programs, and workforce analytics.",
  },
];

const seedEmployees = [
  {
    name: "Priya Shah",
    initials: "PS",
    role: "Product Designer",
    department: "Product",
    availability: "Available",
    capacity: 100,
    utilization: 64,
    skills: ["Figma", "Research", "Prototyping"],
    status: "Active",
    currentTask: "Refresh onboarding flow",
    workloadLabel: "Healthy load",
  },
  {
    name: "Arjun Nair",
    initials: "AN",
    role: "Frontend Engineer",
    department: "Engineering",
    availability: "Available",
    capacity: 100,
    utilization: 48,
    skills: ["React", "TypeScript", "Testing"],
    status: "Active",
    currentTask: "API reliability sprint",
    workloadLabel: "Room for work",
  },
  {
    name: "Sara Khan",
    initials: "SK",
    role: "People Partner",
    department: "People",
    availability: "Away",
    capacity: 100,
    utilization: 82,
    skills: ["Coaching", "People ops", "Analytics"],
    status: "Active",
    currentTask: "Quarterly growth reviews",
    workloadLabel: "Near capacity",
  },
  {
    name: "Dev Malhotra",
    initials: "DM",
    role: "Product Manager",
    department: "Product",
    availability: "Available",
    capacity: 100,
    utilization: 28,
    skills: ["Planning", "Research", "Stakeholder management"],
    status: "Active",
    currentTask: null,
    workloadLabel: "Available",
  },
  {
    name: "Nisha Thomas",
    initials: "NT",
    role: "Frontend Engineer",
    department: "Engineering",
    availability: "Available",
    capacity: 100,
    utilization: 36,
    skills: ["React", "TypeScript", "Design systems"],
    status: "Active",
    currentTask: null,
    workloadLabel: "Available",
  },
];

const seedTasks = [
  {
    title: "Prepare Q3 onboarding research plan",
    department: "Product",
    priority: "High",
    effort: 24,
    deadline: "Sep 12",
    status: "Unassigned",
    assigneeId: null,
    assigneeName: null,
    requiredSkills: ["Research", "Planning"],
    description: "Create a research plan for the next onboarding iteration.",
  },
  {
    title: "Add accessibility checks to component CI",
    department: "Engineering",
    priority: "Medium",
    effort: 16,
    deadline: "Sep 14",
    status: "Unassigned",
    assigneeId: null,
    assigneeName: null,
    requiredSkills: ["React", "Testing", "Accessibility"],
    description: "Add automated accessibility checks to the frontend pipeline.",
  },
  {
    title: "Draft manager coaching pulse",
    department: "People",
    priority: "High",
    effort: 18,
    deadline: "Sep 10",
    status: "Assigned",
    assigneeId: 3,
    assigneeName: "Sara Khan",
    requiredSkills: ["Coaching", "Analytics"],
    description: "Prepare a short pulse survey to understand manager support needs.",
  },
];

let seedPromise: Promise<void> | undefined;

async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [{ count: jobCount }] = await db.select({ count: count() }).from(jobsTable);
      if (Number(jobCount) === 0) {
        await db.insert(jobsTable).values(seedJobs);
        await db.insert(candidatesTable).values(seedCandidates);
        await db.insert(employeesTable).values(seedEmployees);
        await db.insert(tasksTable).values(seedTasks);
        await db.insert(activitiesTable).values([
          { title: "Hiring agent scored Ananya Rao", detail: "92 score · Senior Product Designer", time: "18 min ago", tone: "positive" },
          { title: "New work needs an owner", detail: "Prepare Q3 onboarding research plan", time: "42 min ago", tone: "attention" },
          { title: "Sara Khan is near capacity", detail: "82% utilized · People team", time: "1 hr ago", tone: "neutral" },
        ]);
      }
    })().catch((error) => {
      seedPromise = undefined;
      throw error;
    });
  }
  await seedPromise;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function parseJsonContent(content: string) {
  const clean = content.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  return JSON.parse(start >= 0 && end >= 0 ? clean.slice(start, end + 1) : clean);
}

async function askOpenRouter(system: string, user: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured");
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://replit.com",
      "X-Title": "Crew HCM",
    },
    body: JSON.stringify({
      model: "qwen/qwen3.8-27b",
      max_tokens: 8192,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`OpenRouter request failed with ${response.status}`);
  }
  const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenRouter returned no content");
  return parseJsonContent(content);
}

async function addActivity(title: string, detail: string, tone: string) {
  await db.insert(activitiesTable).values({ title, detail, time: "Just now", tone });
}

async function scoreWithGuardrail(candidate: Candidate, jobDescription: string, jobSkills: string[]) {
  try {
    return await askOpenRouter(
      "You are the Hiring Agent for an HCM system. Evaluate candidates against the role fairly, only using job-relevant evidence. Return strict JSON with score (0-100 integer), match (Strong match|Good match|Needs review), summary (one sentence), highlights (string array), gaps (string array), skills (string array), experience (string). Never infer protected traits.",
      JSON.stringify({
        role: candidate.role,
        jobDescription,
        requiredSkills: jobSkills,
        candidate: { name: candidate.name, resume: candidate.resumeText, existingSkills: candidate.skills, experience: candidate.experience },
      }),
    );
  } catch (error) {
    logger.warn({ error }, "Hiring agent unavailable; using transparent scoring guardrail");
    const resume = (candidate.resumeText ?? "").toLowerCase();
    const matchedSkills = jobSkills.filter((skill) => resume.includes(skill.toLowerCase()));
    const score = Math.min(98, 48 + matchedSkills.length * 14 + (candidate.experience !== "Not provided" ? 10 : 0));
    return {
      score,
      match: score >= 80 ? "Strong match" : score >= 65 ? "Good match" : "Needs review",
      summary: `Guardrail score based on ${matchedSkills.length} matching role skills; run AI review again when the agent is available.`,
      highlights: matchedSkills.map((skill) => `Evidence of ${skill}`),
      gaps: jobSkills.filter((skill) => !matchedSkills.includes(skill)).map((skill) => `No clear ${skill} evidence found`),
      skills: matchedSkills.length ? matchedSkills : candidate.skills,
      experience: candidate.experience,
    };
  }
}

function skillOverlap(task: Task, employee: Employee) {
  const skills = new Set(employee.skills.map((skill) => skill.toLowerCase()));
  return task.requiredSkills.filter((skill) => skills.has(skill.toLowerCase())).length;
}

async function chooseAssignments(tasks: Task[], employees: Employee[]) {
  const available = employees.filter((employee) => employee.availability === "Available" && employee.status === "Active" && employee.utilization < 82);
  const assignments = tasks.map((task) => {
    const options = available
      .filter((employee) => employee.department === task.department || skillOverlap(task, employee) > 0)
      .sort((a, b) => skillOverlap(task, b) - skillOverlap(task, a) || a.utilization - b.utilization);
    const employee = options[0];
    return employee
      ? { taskId: task.id, taskTitle: task.title, employeeId: employee.id, employeeName: employee.name, reason: `${skillOverlap(task, employee)} matching skills and ${employee.utilization}% current utilization.` }
      : null;
  }).filter((assignment): assignment is NonNullable<typeof assignment> => Boolean(assignment));

  try {
    const aiResult = await askOpenRouter(
      "You are the Workforce Agent for an HCM system. Recommend fair, skills-aware assignments without overloading people. Return strict JSON with assignments, an array of objects containing taskId and employeeId only, and summary. Only use the supplied ids.",
      JSON.stringify({ tasks, employees: available }),
    );
    const valid = Array.isArray(aiResult.assignments)
      ? aiResult.assignments.filter((item: { taskId?: number; employeeId?: number }) =>
          tasks.some((task) => task.id === item.taskId) && available.some((employee) => employee.id === item.employeeId),
        )
      : [];
    if (valid.length) {
      return valid.map((item: { taskId: number; employeeId: number }) => {
        const task = tasks.find((entry) => entry.id === item.taskId)!;
        const employee = available.find((entry) => entry.id === item.employeeId)!;
        return {
          taskId: task.id,
          taskTitle: task.title,
          employeeId: employee.id,
          employeeName: employee.name,
          reason: `AI-selected for ${skillOverlap(task, employee)} matching skills and ${employee.utilization}% current utilization.`,
        };
      });
    }
  } catch (error) {
    logger.warn({ error }, "Workforce agent unavailable; using transparent matching guardrail");
  }
  return assignments;
}

router.get("/dashboard/summary", async (_req, res) => {
  await ensureSeeded();
  const [jobs, candidates, employees, tasks, recentActivity] = await Promise.all([
    db.select().from(jobsTable),
    db.select().from(candidatesTable),
    db.select().from(employeesTable),
    db.select().from(tasksTable),
    db.select().from(activitiesTable).orderBy(desc(activitiesTable.id)).limit(6),
  ]);
  const activePeople = employees.filter((employee) => employee.status === "Active");
  const departments = [...new Set(activePeople.map((employee) => employee.department))];
  res.json({
    openRoles: jobs.filter((job) => job.status === "Open").length,
    candidatesInReview: candidates.filter((candidate) => ["New", "Review", "Interview"].includes(candidate.stage)).length,
    activePeople: activePeople.length,
    unassignedTasks: tasks.filter((task) => task.status === "Unassigned").length,
    assignedTasks: tasks.filter((task) => task.status === "Assigned").length,
    availabilityRate: activePeople.length ? Math.round(activePeople.filter((employee) => employee.availability === "Available").length / activePeople.length * 100) : 0,
    hiringVelocity: candidates.length ? Math.max(3, 12 - candidates.filter((candidate) => candidate.score >= 80).length * 2) : 0,
    departmentLoad: departments.map((department) => {
      const members = activePeople.filter((employee) => employee.department === department);
      return { department, headcount: members.length, utilization: Math.round(members.reduce((sum, employee) => sum + employee.utilization, 0) / members.length), tone: members.some((employee) => employee.utilization > 80) ? "attention" : "steady" };
    }),
    recentActivity,
  });
});

router.get("/activities", async (_req, res) => {
  await ensureSeeded();
  res.json(await db.select().from(activitiesTable).orderBy(desc(activitiesTable.id)).limit(20));
});

router.get("/candidates", async (req, res) => {
  await ensureSeeded();
  const parsed = ListCandidatesQueryParams.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid candidate filters" });
  const { stage, search } = parsed.data;
  const filters = [];
  if (stage) filters.push(eq(candidatesTable.stage, stage));
  if (search) filters.push(or(ilike(candidatesTable.name, `%${search}%`), ilike(candidatesTable.role, `%${search}%`)));
  const query = db.select().from(candidatesTable);
  return res.json(filters.length ? await query.where(and(...filters)).orderBy(desc(candidatesTable.id)) : await query.orderBy(desc(candidatesTable.id)));
});

router.post("/candidates", async (req, res) => {
  await ensureSeeded();
  const parsed = CreateCandidateBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid candidate payload" });
  const [candidate] = await db.insert(candidatesTable).values({
    ...parsed.data,
    appliedAt: "Just now",
    skills: [],
    stage: "New",
    score: 0,
    match: "Not scored",
    experience: "Not provided",
    summary: "Candidate has not been scored yet.",
    highlights: [],
    gaps: [],
  }).returning();
  await addActivity("New candidate added", `${candidate.name} · ${candidate.role}`, "positive");
  return res.status(201).json(candidate);
});

router.post("/candidates/:id/score", async (req, res) => {
  await ensureSeeded();
  const params = ScoreCandidateParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid candidate id" });
  const [candidate] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, params.data.id));
  if (!candidate) return res.status(404).json({ error: "Candidate not found" });
  const job = candidate.jobId ? (await db.select().from(jobsTable).where(eq(jobsTable.id, candidate.jobId)))[0] : undefined;
  const scored = await scoreWithGuardrail(candidate, job?.description ?? `Role: ${candidate.role}`, job?.skills ?? candidate.skills);
  const [updated] = await db.update(candidatesTable).set({ ...scored, stage: candidate.stage === "New" ? "Review" : candidate.stage }).where(eq(candidatesTable.id, candidate.id)).returning();
  await addActivity("Hiring agent completed a review", `${updated.name} · ${updated.score} score`, "positive");
  return res.json(updated);
});

router.get("/jobs", async (_req, res) => {
  await ensureSeeded();
  res.json(await db.select().from(jobsTable).orderBy(asc(jobsTable.id)));
});

router.post("/jobs", async (req, res) => {
  await ensureSeeded();
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid job payload" });
  const [job] = await db.insert(jobsTable).values(parsed.data).returning();
  await addActivity("New role opened", `${job.title} · ${job.department}`, "positive");
  return res.status(201).json(job);
});

router.get("/employees", async (_req, res) => {
  await ensureSeeded();
  res.json(await db.select().from(employeesTable).orderBy(asc(employeesTable.id)));
});

router.post("/employees", async (req, res) => {
  await ensureSeeded();
  const parsed = CreateEmployeeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid employee payload" });
  const [employee] = await db.insert(employeesTable).values({
    ...parsed.data,
    initials: initials(parsed.data.name),
    status: "Active",
    utilization: 0,
    currentTask: null,
    workloadLabel: "Available",
  }).returning();
  await addActivity("Crew member added", `${employee.name} · ${employee.department}`, "positive");
  return res.status(201).json(employee);
});

router.get("/tasks", async (_req, res) => {
  await ensureSeeded();
  res.json(await db.select().from(tasksTable).orderBy(desc(tasksTable.id)));
});

router.post("/tasks", async (req, res) => {
  await ensureSeeded();
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid task payload" });
  const [task] = await db.insert(tasksTable).values({ ...parsed.data, status: "Unassigned", assigneeId: null, assigneeName: null }).returning();
  await addActivity("New work entered the queue", task.title, "attention");
  return res.status(201).json(task);
});

router.post("/tasks/:id/assign", async (req, res) => {
  await ensureSeeded();
  const params = AssignTaskParams.safeParse(req.params);
  const body = AssignTaskBody.safeParse(req.body);
  if (!params.success || !body.success) return res.status(400).json({ error: "Invalid assignment payload" });
  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, params.data.id));
  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, body.data.employeeId));
  if (!task || !employee) return res.status(404).json({ error: "Task or employee not found" });
  const [updated] = await db.update(tasksTable).set({ status: "Assigned", assigneeId: employee.id, assigneeName: employee.name }).where(eq(tasksTable.id, task.id)).returning();
  await db.update(employeesTable).set({
    utilization: Math.min(100, employee.utilization + task.effort),
    currentTask: task.title,
    workloadLabel: employee.utilization + task.effort >= 82 ? "Near capacity" : "Healthy load",
  }).where(eq(employeesTable.id, employee.id));
  await addActivity("Work assigned", `${task.title} → ${employee.name}`, "positive");
  return res.json(updated);
});

router.post("/agents/auto-assign", async (_req, res) => {
  await ensureSeeded();
  const tasks = await db.select().from(tasksTable).where(eq(tasksTable.status, "Unassigned"));
  const employees = await db.select().from(employeesTable);
  const assignments = await chooseAssignments(tasks, employees);
  for (const assignment of assignments) {
    const task = tasks.find((item) => item.id === assignment.taskId);
    const employee = employees.find((item) => item.id === assignment.employeeId);
    if (!task || !employee) continue;
    await db.update(tasksTable).set({ status: "Assigned", assigneeId: employee.id, assigneeName: employee.name }).where(eq(tasksTable.id, task.id));
    await db.update(employeesTable).set({
      utilization: Math.min(100, employee.utilization + task.effort),
      currentTask: task.title,
      workloadLabel: employee.utilization + task.effort >= 82 ? "Near capacity" : "Healthy load",
    }).where(eq(employeesTable.id, employee.id));
    employee.utilization += task.effort;
  }
  if (assignments.length) await addActivity("Workforce agent assigned new work", `${assignments.length} task${assignments.length === 1 ? "" : "s"} matched to available crew`, "positive");
  res.json({
    assignments,
    summary: assignments.length
      ? `Assigned ${assignments.length} task${assignments.length === 1 ? "" : "s"} to available people using skills and current utilization.`
      : "No safe assignment found. The queue needs more capacity or a broader skill match.",
  });
});

export default router;