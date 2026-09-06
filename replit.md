# Crew HCM

Crew HCM is a single-organization people operations workspace for hiring, team capacity, and explainable work assignment.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/crew-hcm/src/App.tsx` — routed workspace UI for command center, hiring, people, work queue, and settings.
- `artifacts/crew-hcm/src/index.css` — Crew HCM visual tokens and responsive styling.
- `artifacts/api-server/src/routes/hcm.ts` — HCM API routes, seed data, Hiring Agent scoring, and Workforce Agent assignment.
- `lib/api-spec/openapi.yaml` — source of truth for the HCM API contract.
- `lib/db/src/schema/hcm.ts` — PostgreSQL schema for roles, candidates, employees, tasks, and activity.

## Architecture decisions

- The web app is a single internal organization workspace in the first release; authentication and multi-tenant boundaries are intentionally deferred.
- Candidate scoring and workload assignment are human-reviewable agent actions: the API persists the result and the UI explains why a recommendation was made.
- OpenRouter is called server-side with `OPENROUTER_API_KEY`; it is never exposed to the browser.
- A deterministic skills/capacity guardrail keeps the core flows usable when the AI provider is unavailable, and labels the fallback in the returned explanation.

## Product

- Command center with org health, department utilization, hiring momentum, unassigned work, and recent activity.
- Hiring room with open roles, candidate review, CSV import, resume/profile text upload, and AI scoring explanations.
- People & capacity directory with utilization, availability, skills, and CSV import.
- Work queue with manual assignment and Workforce Agent auto-assignment based on skills and current utilization.

## User preferences

- The first version is for one organization and uses manual entry plus CSV import.

## Gotchas

- API changes require `pnpm --filter @workspace/api-spec run codegen` before using the generated hooks.
- App workflows provide `PORT` and `BASE_PATH`; use managed workflow restarts instead of running artifact dev commands manually.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
