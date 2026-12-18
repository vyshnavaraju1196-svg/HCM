import type { Plugin } from 'vite';

let nextJobId = 4;
let nextCandidateId = 4;
let nextEmployeeId = 6;
let nextTaskId = 4;

let jobs = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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

let candidates = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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

let employees = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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
    id: 5,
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

let tasks = [
  {
    id: 1,
    title: "Prepare Q3 onboarding research plan",
    department: "Product",
    priority: "High",
    effort: 24,
    deadline: "2026-10-12",
    status: "Unassigned",
    assigneeId: null,
    assigneeName: null,
    requiredSkills: ["Research", "Planning"],
    description: "Create a research plan for the next onboarding iteration.",
  },
  {
    id: 2,
    title: "Add accessibility checks to component CI",
    department: "Engineering",
    priority: "Medium",
    effort: 16,
    deadline: "2026-10-14",
    status: "Unassigned",
    assigneeId: null,
    assigneeName: null,
    requiredSkills: ["React", "Testing", "Accessibility"],
    description: "Add automated accessibility checks to the frontend pipeline.",
  },
  {
    id: 3,
    title: "Draft manager coaching pulse",
    department: "People",
    priority: "High",
    effort: 18,
    deadline: "2026-10-10",
    status: "Assigned",
    assigneeId: 3,
    assigneeName: "Sara Khan",
    requiredSkills: ["Coaching", "Analytics"],
    description: "Prepare a short pulse survey to understand manager support needs.",
  },
];

let activities = [
  { id: 1, title: "Hiring agent scored Ananya Rao", detail: "92 score · Senior Product Designer", time: "18 min ago", tone: "positive" },
  { id: 2, title: "New work needs an owner", detail: "Prepare Q3 onboarding research plan", time: "42 min ago", tone: "attention" },
  { id: 3, title: "Sara Khan is near capacity", detail: "82% utilized · People team", time: "1 hr ago", tone: "neutral" },
];

function readJsonBody(req: any): Promise<any> {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk: Buffer) => { data += chunk.toString(); });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export function mockApiPlugin(): Plugin {
  return {
    name: 'mock-hcm-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlObj = new URL(req.url || '/', 'http://localhost');
        const pathname = urlObj.pathname;
        const method = (req.method || 'GET').toUpperCase();

        if (!pathname.startsWith('/api')) {
          return next();
        }

        res.setHeader('Content-Type', 'application/json');

        if (pathname === '/api/healthz' && method === 'GET') {
          res.statusCode = 200;
          return res.end(JSON.stringify({ status: 'ok' }));
        }

        if (pathname === '/api/dashboard/summary' && method === 'GET') {
          const activePeople = employees.filter((e) => e.status === 'Active');
          const departments = [...new Set(activePeople.map((e) => e.department))];
          const summary = {
            openRoles: jobs.filter((j) => j.status === 'Open').length,
            candidatesInReview: candidates.filter((c) => ['New', 'Review', 'Interview'].includes(c.stage)).length,
            activePeople: activePeople.length,
            unassignedTasks: tasks.filter((t) => t.status === 'Unassigned').length,
            assignedTasks: tasks.filter((t) => t.status === 'Assigned').length,
            availabilityRate: activePeople.length
              ? Math.round((activePeople.filter((e) => e.availability === 'Available').length / activePeople.length) * 100)
              : 0,
            hiringVelocity: candidates.length ? Math.max(3, 12 - candidates.filter((c) => c.score >= 80).length * 2) : 0,
            departmentLoad: departments.map((department) => {
              const members = activePeople.filter((e) => e.department === department);
              const avgUtil = Math.round(members.reduce((s, m) => s + m.utilization, 0) / members.length);
              return {
                department,
                headcount: members.length,
                utilization: avgUtil,
                tone: avgUtil > 80 ? 'attention' : 'steady',
              };
            }),
            recentActivity: activities.slice(0, 6),
          };
          res.statusCode = 200;
          return res.end(JSON.stringify(summary));
        }

        if (pathname === '/api/activities' && method === 'GET') {
          res.statusCode = 200;
          return res.end(JSON.stringify(activities));
        }

        if (pathname === '/api/jobs') {
          if (method === 'GET') {
            res.statusCode = 200;
            return res.end(JSON.stringify(jobs));
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const newJob = {
              id: nextJobId++,
              title: body.title || 'Untitled Role',
              department: body.department || 'Operations',
              location: body.location || 'Remote',
              employmentType: body.employmentType || 'Full-time',
              priority: body.priority || 'Medium',
              status: 'Open',
              applicants: 0,
              skills: body.skills || [],
              description: body.description || '',
            };
            jobs.push(newJob);
            activities.unshift({
              id: activities.length + 1,
              title: 'New role opened',
              detail: `${newJob.title} · ${newJob.department}`,
              time: 'Just now',
              tone: 'positive',
            });
            res.statusCode = 201;
            return res.end(JSON.stringify(newJob));
          }
        }

        if (pathname === '/api/candidates') {
          if (method === 'GET') {
            const stage = urlObj.searchParams.get('stage');
            const search = (urlObj.searchParams.get('search') || '').toLowerCase();
            let filtered = candidates;
            if (stage) filtered = filtered.filter((c) => c.stage === stage);
            if (search) {
              filtered = filtered.filter((c) =>
                c.name.toLowerCase().includes(search) || c.role.toLowerCase().includes(search)
              );
            }
            res.statusCode = 200;
            return res.end(JSON.stringify(filtered));
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const newCandidate = {
              id: nextCandidateId++,
              name: body.name || 'Unnamed candidate',
              email: body.email || '',
              location: body.location || '',
              role: body.role || '',
              jobId: body.jobId ? Number(body.jobId) : null,
              stage: 'New',
              score: 0,
              match: 'Not scored',
              skills: [],
              experience: 'Not provided',
              appliedAt: 'Just now',
              summary: 'Candidate has not been scored yet.',
              highlights: [],
              gaps: [],
              resumeText: body.resumeText || '',
            };
            candidates.unshift(newCandidate);
            activities.unshift({
              id: activities.length + 1,
              title: 'New candidate added',
              detail: `${newCandidate.name} · ${newCandidate.role}`,
              time: 'Just now',
              tone: 'positive',
            });
            res.statusCode = 201;
            return res.end(JSON.stringify(newCandidate));
          }
        }

        const scoreMatch = pathname.match(/^\/api\/candidates\/(\d+)\/score$/);
        if (scoreMatch && method === 'POST') {
          const candidateId = Number(scoreMatch[1]);
          const candidate = candidates.find((c) => c.id === candidateId);
          if (!candidate) {
            res.statusCode = 404;
            return res.end(JSON.stringify({ error: 'Candidate not found' }));
          }
          const job = jobs.find((j) => j.id === candidate.jobId);
          const jobSkills = job?.skills || ['Leadership', 'Communication', 'Problem solving'];
          const resume = (candidate.resumeText || '').toLowerCase();
          const matchedSkills = jobSkills.filter((s) => resume.includes(s.toLowerCase()));
          const score = Math.min(96, Math.max(72, 54 + matchedSkills.length * 14));
          candidate.score = score;
          candidate.match = score >= 80 ? 'Strong match' : 'Good match';
          candidate.stage = 'Review';
          candidate.summary = `Evaluated candidate against ${jobSkills.length} key role competencies.`;
          candidate.highlights = matchedSkills.length
            ? matchedSkills.map((s) => `Demonstrated skill in ${s}`)
            : ['Strong foundation shown in experience profile'];
          candidate.gaps = jobSkills.filter((s) => !matchedSkills.includes(s)).map((s) => `Further inquiry suggested for ${s}`);
          candidate.skills = candidate.skills.length ? candidate.skills : jobSkills.slice(0, 3);

          activities.unshift({
            id: activities.length + 1,
            title: 'Hiring agent completed a review',
            detail: `${candidate.name} · ${candidate.score} score`,
            time: 'Just now',
            tone: 'positive',
          });
          res.statusCode = 200;
          return res.end(JSON.stringify(candidate));
        }

        if (pathname === '/api/employees') {
          if (method === 'GET') {
            res.statusCode = 200;
            return res.end(JSON.stringify(employees));
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const newEmp = {
              id: nextEmployeeId++,
              name: body.name || 'Unnamed',
              initials: (body.name || 'UN').split(' ').map((p: string) => p[0]).join('').slice(0, 2).toUpperCase(),
              role: body.role || 'Member',
              department: body.department || 'Operations',
              availability: body.availability || 'Available',
              capacity: Number(body.capacity) || 100,
              utilization: 0,
              skills: body.skills || [],
              status: 'Active',
              currentTask: null,
              workloadLabel: 'Available',
            };
            employees.push(newEmp);
            activities.unshift({
              id: activities.length + 1,
              title: 'Team member added',
              detail: `${newEmp.name} · ${newEmp.role}`,
              time: 'Just now',
              tone: 'positive',
            });
            res.statusCode = 201;
            return res.end(JSON.stringify(newEmp));
          }
        }

        if (pathname === '/api/tasks') {
          if (method === 'GET') {
            res.statusCode = 200;
            return res.end(JSON.stringify(tasks));
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const newTask = {
              id: nextTaskId++,
              title: body.title || 'Untitled task',
              department: body.department || 'Operations',
              priority: body.priority || 'Medium',
              effort: Number(body.effort) || 8,
              deadline: body.deadline || '',
              status: 'Unassigned',
              assigneeId: null,
              assigneeName: null,
              requiredSkills: body.requiredSkills || [],
              description: body.description || '',
            };
            tasks.unshift(newTask);
            activities.unshift({
              id: activities.length + 1,
              title: 'New work added to queue',
              detail: `${newTask.title} · ${newTask.department}`,
              time: 'Just now',
              tone: 'attention',
            });
            res.statusCode = 201;
            return res.end(JSON.stringify(newTask));
          }
        }

        const assignMatch = pathname.match(/^\/api\/tasks\/(\d+)\/assign$/);
        if (assignMatch && (method === 'PATCH' || method === 'POST')) {
          const taskId = Number(assignMatch[1]);
          const body = await readJsonBody(req);
          const task = tasks.find((t) => t.id === taskId);
          const emp = employees.find((e) => e.id === Number(body.employeeId));
          if (!task || !emp) {
            res.statusCode = 404;
            return res.end(JSON.stringify({ error: 'Task or employee not found' }));
          }
          task.status = 'Assigned';
          task.assigneeId = emp.id;
          task.assigneeName = emp.name;
          emp.utilization = Math.min(100, emp.utilization + 12);
          emp.workloadLabel = emp.utilization > 80 ? 'Near capacity' : 'Healthy load';
          activities.unshift({
            id: activities.length + 1,
            title: `Assigned task to ${emp.name}`,
            detail: task.title,
            time: 'Just now',
            tone: 'positive',
          });
          res.statusCode = 200;
          return res.end(JSON.stringify(task));
        }

        if (pathname === '/api/tasks/auto-assign' && method === 'POST') {
          const unassigned = tasks.filter((t) => !t.assigneeId);
          let assignedCount = 0;
          for (const task of unassigned) {
            const candidateEmp = employees.find((e) => e.availability === 'Available' && e.utilization < 75);
            if (candidateEmp) {
              task.status = 'Assigned';
              task.assigneeId = candidateEmp.id;
              task.assigneeName = candidateEmp.name;
              candidateEmp.utilization = Math.min(100, candidateEmp.utilization + 14);
              candidateEmp.workloadLabel = candidateEmp.utilization > 80 ? 'Near capacity' : 'Healthy load';
              assignedCount++;
            }
          }
          const summary = assignedCount > 0
            ? `Workforce agent auto-assigned ${assignedCount} tasks based on capacity and skill match.`
            : 'No unassigned tasks or matching capacity available.';
          activities.unshift({
            id: activities.length + 1,
            title: 'Workforce agent run',
            detail: summary,
            time: 'Just now',
            tone: 'positive',
          });
          res.statusCode = 200;
          return res.end(JSON.stringify({ summary, assignments: [] }));
        }

        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Not found' }));
      });
    },
  };
}
