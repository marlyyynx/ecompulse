# EcomPulse — Security

## Implemented Controls
- **Row-Level Security (RLS)**: Enabled on all 10 tables in `supabase/migrations/0002_rls_policies.sql`.
- **Composite Foreign Keys (`0003_security_remediation.sql`)**: Enforces `(id, tenant_id)` referential integrity between `orders` -> `confirmation_records`/`delivery_shipments`, `import_jobs` -> `import_errors`, and `integrations` -> `import_jobs`.
- **Secure Initial Tenant Provisioning**: `public.provision_initial_tenant(p_name, p_slug)` (`SECURITY DEFINER`) atomically creates a tenant, assigns the caller as `owner`, and logs to `audit_logs` without opening `INSERT` on `tenants` or `memberships` to arbitrary client writes.
- **Privilege Escalation Prevention**: Only existing `owner`s can assign the `owner` role; users cannot update their own membership role or status.
- **Tenant Resolution (`src/lib/auth/tenant.ts`)**: Rejects suspended/inactive memberships, never uses `LIMIT 1` for multi-tenant users (returns `409 Conflict` if explicit selection is missing), and verifies membership on every protected route including `src/app/dashboard/layout.tsx`.
- **Service-Role Boundary**: `src/lib/supabase/admin.ts` imports `"server-only"` to prevent client-bundle inclusion at build time.
- **Auth Callback Validation**: `src/app/auth/callback/route.ts` sanitizes `next` redirects to block open-redirect attacks.
- **Secure Logging**: `src/lib/logger.ts` recursively redacts sensitive keys across nested objects, arrays, and error contexts.

## Remaining Limitations
- Live PostgreSQL / Supabase RLS integration tests (`tests/postgres-rls.integration.test.ts`) require a running PostgreSQL/Supabase instance (`DATABASE_URL`) and were skipped in the offline sandbox.
