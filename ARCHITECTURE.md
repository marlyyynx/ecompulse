# EcomPulse — Architecture

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript strict mode)
- **Styling**: Tailwind CSS v4 + shadcn/ui-style primitives
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **Validation**: Zod
- **Testing**: Vitest

## Directory Structure
- `src/app/` — App Router pages (`/login`, `/dashboard/*`, `/api/health`, `/api/tenant/context`, `/auth/callback`)
- `src/components/layout/` — Sidebar, DashboardShell, SectionPlaceholder
- `src/components/ui/` — Card, Badge, Button
- `src/lib/env.ts` — Public and server-only Zod environment validation
- `src/lib/logger.ts` — Structured JSON logger with automatic secret redaction
- `src/lib/supabase/` — Browser, Server, Admin (service-role), and Middleware clients
- `src/lib/auth/` — RBAC (`rbac.ts`) and server-side tenant resolution (`tenant.ts`)
- `supabase/migrations/` — SQL schema (`0001_initial_schema.sql`) and RLS policies (`0002_rls_policies.sql`)
- `tests/` — Automated Vitest suite
