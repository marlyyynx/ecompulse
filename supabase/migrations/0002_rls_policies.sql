-- EcomPulse Phase 1: Row-Level Security (RLS) Policies
-- Enforces strict tenant isolation on every tenant-owned table.

-- Enable RLS on all tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confirmation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current authenticated user is an active member of a tenant
CREATE OR REPLACE FUNCTION public.is_tenant_member(target_tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.tenant_id = target_tenant_id
      AND m.user_id = auth.uid()
      AND m.status = 'active'
  );
$$;

-- Helper function: check if current authenticated user has one of the allowed roles in a tenant
CREATE OR REPLACE FUNCTION public.has_tenant_role(target_tenant_id UUID, allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.tenant_id = target_tenant_id
      AND m.user_id = auth.uid()
      AND m.status = 'active'
      AND m.role = ANY(allowed_roles)
  );
$$;

-- 1. Tenants policies
CREATE POLICY tenants_select_member ON public.tenants
  FOR SELECT
  USING (public.is_tenant_member(id));

CREATE POLICY tenants_update_owner_admin ON public.tenants
  FOR UPDATE
  USING (public.has_tenant_role(id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_tenant_role(id, ARRAY['owner', 'admin']));

-- 2. Memberships policies
CREATE POLICY memberships_select_member ON public.memberships
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY memberships_insert_owner_admin ON public.memberships
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY memberships_update_owner_admin ON public.memberships
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY memberships_delete_owner_admin ON public.memberships
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 3. Integrations policies (restricted to owner/admin)
CREATE POLICY integrations_select_admin ON public.integrations
  FOR SELECT
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY integrations_insert_admin ON public.integrations
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY integrations_update_admin ON public.integrations
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY integrations_delete_admin ON public.integrations
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 4. Orders policies
CREATE POLICY orders_select_member ON public.orders
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY orders_insert_operator ON public.orders
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY orders_update_operator ON public.orders
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY orders_delete_admin ON public.orders
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 5. Confirmation Records policies
CREATE POLICY confirmation_records_select_member ON public.confirmation_records
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY confirmation_records_insert_operator ON public.confirmation_records
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY confirmation_records_update_operator ON public.confirmation_records
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY confirmation_records_delete_admin ON public.confirmation_records
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 6. Delivery Shipments policies
CREATE POLICY delivery_shipments_select_member ON public.delivery_shipments
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY delivery_shipments_insert_operator ON public.delivery_shipments
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY delivery_shipments_update_operator ON public.delivery_shipments
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY delivery_shipments_delete_admin ON public.delivery_shipments
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 7. Import Jobs policies
CREATE POLICY import_jobs_select_member ON public.import_jobs
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY import_jobs_insert_operator ON public.import_jobs
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

CREATE POLICY import_jobs_update_operator ON public.import_jobs
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

-- 8. Import Errors policies
CREATE POLICY import_errors_select_member ON public.import_errors
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY import_errors_insert_operator ON public.import_errors
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'operator']));

-- 9. Status Mappings policies
CREATE POLICY status_mappings_select_member ON public.status_mappings
  FOR SELECT
  USING (public.is_tenant_member(tenant_id));

CREATE POLICY status_mappings_insert_admin ON public.status_mappings
  FOR INSERT
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'analyst']));

CREATE POLICY status_mappings_update_admin ON public.status_mappings
  FOR UPDATE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'analyst']))
  WITH CHECK (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin', 'analyst']));

CREATE POLICY status_mappings_delete_admin ON public.status_mappings
  FOR DELETE
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

-- 10. Audit Logs policies (append-only for members/server, readable by owner/admin)
CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT
  USING (public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']));

CREATE POLICY audit_logs_insert_member ON public.audit_logs
  FOR INSERT
  WITH CHECK (public.is_tenant_member(tenant_id));
