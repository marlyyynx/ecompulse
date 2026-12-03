# EcomPulse — Security

## Mandatory Controls Implemented
- **Row-Level Security (RLS)**: Enabled on all 10 tables in `supabase/migrations/0002_rls_policies.sql`.
- **Tenant Isolation**: Helper functions `public.is_tenant_member(UUID)` and `public.has_tenant_role(UUID, TEXT[])` enforce membership and role checks at the database layer.
- **Server-Side Tenant Resolution**: `resolveTenantContext()` in `src/lib/auth/tenant.ts` derives `tenant_id` from `auth.uid()` and `memberships` — client-supplied `tenant_id` is never trusted.
- **Service-Role Key Protection**: `SUPABASE_SERVICE_ROLE_KEY` is only accessed in `src/lib/env.ts` (`getServerEnv()`) and `src/lib/supabase/admin.ts`, both guarded against browser execution.
- **Secure Logging**: `src/lib/logger.ts` recursively redacts `token`, `secret`, `password`, `service_role`, `encrypted_credentials`, and `authorization`.
- **No Secrets in Git**: `.env*` is excluded via `.gitignore`; `.env.example` contains placeholders only.
