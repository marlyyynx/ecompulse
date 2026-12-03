import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const TENANT_TABLES = [
  "tenants",
  "memberships",
  "integrations",
  "orders",
  "confirmation_records",
  "delivery_shipments",
  "import_jobs",
  "import_errors",
  "status_mappings",
  "audit_logs",
];

describe("SQL Schema & RLS Policy Verification", () => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, "../supabase/migrations/0001_initial_schema.sql"),
    "utf-8"
  );
  const rlsSql = fs.readFileSync(
    path.resolve(__dirname, "../supabase/migrations/0002_rls_policies.sql"),
    "utf-8"
  );

  it("defines all 10 required tables in 0001_initial_schema.sql", () => {
    for (const table of TENANT_TABLES) {
      expect(schemaSql).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
    }
  });

  it("separates internal, YouCan, Ecotrack export, and DHD tracking IDs on orders", () => {
    expect(schemaSql).toContain("youcan_order_id TEXT NOT NULL");
    expect(schemaSql).toContain("ecotrack_export_ref TEXT");
    expect(schemaSql).toContain("dhd_tracking_id TEXT");
  });

  it("enables ROW LEVEL SECURITY on all 10 tables in 0002_rls_policies.sql", () => {
    for (const table of TENANT_TABLES) {
      expect(rlsSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("defines tenant isolation helper functions", () => {
    expect(rlsSql).toContain("CREATE OR REPLACE FUNCTION public.is_tenant_member");
    expect(rlsSql).toContain("CREATE OR REPLACE FUNCTION public.has_tenant_role");
  });
});
