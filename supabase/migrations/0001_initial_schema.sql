-- EcomPulse Phase 1: Initial Multi-Tenant Schema
-- Every tenant-owned table includes tenant_id (UUID) and UUID primary keys.
-- Order identifiers are strictly separated:
--   id (Internal EcomPulse Order UUID)
--   youcan_order_id (Original YouCan identifier)
--   ecotrack_export_ref (Temporary daily Ecotrack export reference - NOT permanent)
--   dhd_tracking_id (DHD tracking identifier)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Tenants
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  default_currency TEXT NOT NULL DEFAULT 'DZD',
  timezone TEXT NOT NULL DEFAULT 'Africa/Algiers',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Memberships (maps auth.users to tenants with RBAC roles)
CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'analyst', 'operator', 'viewer')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);

CREATE INDEX idx_memberships_user_id ON public.memberships(user_id);
CREATE INDEX idx_memberships_tenant_id ON public.memberships(tenant_id);

CREATE TRIGGER trg_memberships_updated_at
  BEFORE UPDATE ON public.memberships
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Integrations (server-side only credentials & config)
CREATE TABLE IF NOT EXISTS public.integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google_sheets', 'dhd_ecotrack', 'youcan')),
  display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error', 'pending')),
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  encrypted_credentials TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_integrations_tenant_id ON public.integrations(tenant_id);

CREATE TRIGGER trg_integrations_updated_at
  BEFORE UPDATE ON public.integrations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  youcan_order_id TEXT NOT NULL,
  ecotrack_export_ref TEXT,
  dhd_tracking_id TEXT,
  customer_name TEXT,
  customer_phone_hash TEXT,
  wilaya_code TEXT,
  wilaya_name TEXT,
  commune TEXT,
  delivery_method TEXT CHECK (delivery_method IN ('home', 'stopdesk')),
  product_name TEXT,
  product_sku TEXT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  total_amount_dzd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  raw_status TEXT,
  normalized_status TEXT NOT NULL DEFAULT 'unmapped',
  ordered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, youcan_order_id)
);

CREATE INDEX idx_orders_tenant_id ON public.orders(tenant_id);
CREATE INDEX idx_orders_youcan_id ON public.orders(tenant_id, youcan_order_id);
CREATE INDEX idx_orders_dhd_tracking ON public.orders(tenant_id, dhd_tracking_id) WHERE dhd_tracking_id IS NOT NULL;
CREATE INDEX idx_orders_wilaya ON public.orders(tenant_id, wilaya_code);
CREATE INDEX idx_orders_ordered_at ON public.orders(tenant_id, ordered_at DESC);

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Confirmation Records
CREATE TABLE IF NOT EXISTS public.confirmation_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  confirmer_name TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  confirmation_status TEXT NOT NULL DEFAULT 'pending',
  confirmed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_confirmation_records_tenant_id ON public.confirmation_records(tenant_id);
CREATE INDEX idx_confirmation_records_order_id ON public.confirmation_records(order_id);

CREATE TRIGGER trg_confirmation_records_updated_at
  BEFORE UPDATE ON public.confirmation_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Delivery Shipments
CREATE TABLE IF NOT EXISTS public.delivery_shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  carrier TEXT NOT NULL DEFAULT 'dhd_ecotrack',
  ecotrack_export_ref TEXT,
  dhd_tracking_id TEXT,
  delivery_method TEXT CHECK (delivery_method IN ('home', 'stopdesk')),
  shipment_status TEXT NOT NULL DEFAULT 'pending',
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  returned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_delivery_shipments_tenant_id ON public.delivery_shipments(tenant_id);
CREATE INDEX idx_delivery_shipments_order_id ON public.delivery_shipments(order_id);
CREATE INDEX idx_delivery_shipments_tracking ON public.delivery_shipments(tenant_id, dhd_tracking_id) WHERE dhd_tracking_id IS NOT NULL;

CREATE TRIGGER trg_delivery_shipments_updated_at
  BEFORE UPDATE ON public.delivery_shipments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Import Jobs
CREATE TABLE IF NOT EXISTS public.import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  integration_id UUID REFERENCES public.integrations(id) ON DELETE SET NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('google_sheets', 'dhd_ecotrack', 'csv_manual')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'partial')),
  total_rows INTEGER NOT NULL DEFAULT 0,
  processed_rows INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  triggered_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_import_jobs_tenant_id ON public.import_jobs(tenant_id);

CREATE TRIGGER trg_import_jobs_updated_at
  BEFORE UPDATE ON public.import_jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Import Errors
CREATE TABLE IF NOT EXISTS public.import_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  import_job_id UUID NOT NULL REFERENCES public.import_jobs(id) ON DELETE CASCADE,
  row_number INTEGER,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_code TEXT NOT NULL,
  error_message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_import_errors_tenant_id ON public.import_errors(tenant_id);
CREATE INDEX idx_import_errors_job_id ON public.import_errors(import_job_id);

-- 9. Status Mappings
CREATE TABLE IF NOT EXISTS public.status_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  source_system TEXT NOT NULL CHECK (source_system IN ('youcan', 'google_sheets', 'dhd_ecotrack')),
  raw_status TEXT NOT NULL,
  normalized_status TEXT NOT NULL,
  is_terminal BOOLEAN NOT NULL DEFAULT FALSE,
  is_return BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, source_system, raw_status)
);

CREATE INDEX idx_status_mappings_tenant_id ON public.status_mappings(tenant_id);

CREATE TRIGGER trg_status_mappings_updated_at
  BEFORE UPDATE ON public.status_mappings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_tenant_id ON public.audit_logs(tenant_id, created_at DESC);
