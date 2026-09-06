---
name: HCM runtime quirks
description: Environment-specific lessons from the first Crew HCM build.
---

Drizzle's `$count` helper is not available in this workspace's runtime version; use the standard `count()` aggregate from `drizzle-orm` for seed checks and dashboard counts.

**Why:** The first live dashboard requests failed even though TypeScript accepted the code, so runtime compatibility matters for this repo's Drizzle version.

**How to apply:** Prefer explicit aggregate helpers imported from `drizzle-orm` in API routes and verify the live workflow after schema-backed changes.