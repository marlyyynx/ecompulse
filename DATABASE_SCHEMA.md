# EcomPulse — Database Schema

All tenant-owned tables use UUID primary keys and include `tenant_id UUID NOT NULL REFERENCES public.tenants(id)`.

## Tables (`supabase/migrations/0001_initial_schema.sql`)
1. `tenants` — Root tenant organizations (`DZD`, `Africa/Algiers` defaults).
2. `memberships` — Maps `auth.users` to `tenants` with roles (`owner`, `admin`, `analyst`, `operator`, `viewer`).
3. `integrations` — Server-side integration configs and encrypted credentials (`google_sheets`, `dhd_ecotrack`, `youcan`).
4. `orders` — Core order ledger with strictly separated identifiers:
   - `id` (Internal EcomPulse UUID)
   - `youcan_order_id` (Original YouCan identifier)
   - `ecotrack_export_ref` (Temporary daily Ecotrack export reference — not permanent)
   - `dhd_tracking_id` (DHD tracking identifier)
5. `confirmation_records` — Call-center confirmation attempts and outcomes.
6. `delivery_shipments` — Carrier shipment lifecycle (`home` vs `stopdesk`).
7. `import_jobs` — Ingestion job tracking.
8. `import_errors` — Row-level ingestion error logs.
9. `status_mappings` — Tenant-scoped raw-to-normalized status mappings.
10. `audit_logs` — Append-only security and operational audit trail.
