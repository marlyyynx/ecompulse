-- EcomPulse Phase 1 Security Remediation
-- 1. Composite foreign keys for cross-tenant referential integrity
-- 2. Secure initial tenant provisioning RPC
-- 3. Privilege-escalation hardening on memberships

-- Add composite unique keys on parent tables to support composite FKs
ALTER TABLE public.orders
  ADD CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id);

ALTER TABLE public.import_jobs
  ADD CONSTRAINT uq_import_jobs_id_tenant UNIQUE (id, tenant_id);

ALTER TABLE public.integrations
  ADD CONSTRAINT uq_integrations_id_tenant UNIQUE (id, tenant_id);

-- Replace single-column FKs with composite (id, tenant_id) FKs
ALTER TABLE public.confirmation_records
  DROP CONSTRAINT IF EXISTS confirmation_records_order_id_fkey,
  ADD CONSTRAINT fk_confirmation_records_order_tenant
    FOREIGN KEY (order_id, tenant_id)
    REFERENCES public.orders (id, tenant_id)
    ON DELETE CASCADE;

ALTER TABLE public.delivery_shipments
  DROP CONSTRAINT IF EXISTS delivery_shipments_order_id_fkey,
  ADD CONSTRAINT fk_delivery_shipments_order_tenant
    FOREIGN KEY (order_id, tenant_id)
    REFERENCES public.orders (id, tenant_id)
    ON DELETE CASCADE;

ALTER TABLE public.import_errors
  DROP CONSTRAINT IF EXISTS import_errors_import_job_id_fkey,
  ADD CONSTRAINT fk_import_errors_job_tenant
    FOREIGN KEY (import_job_id, tenant_id)
    REFERENCES public.import_jobs (id, tenant_id)
    ON DELETE CASCADE;

ALTER TABLE public.import_jobs
  DROP CONSTRAINT IF EXISTS import_jobs_integration_id_fkey,
  ADD CONSTRAINT fk_import_jobs_integration_tenant
    FOREIGN KEY (integration_id, tenant_id)
    REFERENCES public.integrations (id, tenant_id)
    ON DELETE SET NULL (integration_id);

-- Secure initial tenant provisioning RPC
-- Allows a newly authenticated user to create a tenant and become its first owner
-- without opening INSERT on tenants or memberships to arbitrary client writes.
CREATE OR REPLACE FUNCTION public.provision_initial_tenant(
  p_name TEXT,
  p_slug TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_tenant_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: authentication required';
  END IF;

  IF length(trim(p_name)) < 2 THEN
    RAISE EXCEPTION 'Invalid tenant name';
  END IF;

  IF p_slug !~ '^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$' THEN
    RAISE EXCEPTION 'Invalid tenant slug format';
  END IF;

  INSERT INTO public.tenants (name, slug, status)
  VALUES (trim(p_name), p_slug, 'active')
  RETURNING id INTO v_tenant_id;

  INSERT INTO public.memberships (tenant_id, user_id, role, status)
  VALUES (v_tenant_id, v_user_id, 'owner', 'active');

  INSERT INTO public.audit_logs (tenant_id, actor_user_id, action, resource_type, resource_id, metadata)
  VALUES (
    v_tenant_id,
    v_user_id,
    'tenant.provisioned',
    'tenants',
    v_tenant_id::text,
    jsonb_build_object('slug', p_slug)
  );

  RETURN v_tenant_id;
END;
$$;

REVOKE ALL ON FUNCTION public.provision_initial_tenant(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.provision_initial_tenant(TEXT, TEXT) TO authenticated;

-- Harden memberships policies against privilege escalation:
-- 1. Only owners can assign the 'owner' role.
-- 2. Users cannot update their own membership role/status.
DROP POLICY IF EXISTS memberships_insert_owner_admin ON public.memberships;
CREATE POLICY memberships_insert_owner_admin ON public.memberships
  FOR INSERT
  WITH CHECK (
    (
      role = 'owner'
      AND public.has_tenant_role(tenant_id, ARRAY['owner'])
    )
    OR (
      role <> 'owner'
      AND public.has_tenant_role(tenant_id, ARRAY['owner', 'admin'])
    )
  );

DROP POLICY IF EXISTS memberships_update_owner_admin ON public.memberships;
CREATE POLICY memberships_update_owner_admin ON public.memberships
  FOR UPDATE
  USING (
    user_id <> auth.uid()
    AND public.has_tenant_role(tenant_id, ARRAY['owner', 'admin'])
  )
  WITH CHECK (
    user_id <> auth.uid()
    AND (
      (role = 'owner' AND public.has_tenant_role(tenant_id, ARRAY['owner']))
      OR (role <> 'owner' AND public.has_tenant_role(tenant_id, ARRAY['owner', 'admin']))
    )
  );
