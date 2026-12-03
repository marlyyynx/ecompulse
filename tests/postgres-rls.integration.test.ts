import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Client } from "pg";
import fs from "fs";
import path from "path";

const DATABASE_URL = process.env.DATABASE_URL;

describe("PostgreSQL RLS & Isolation Integration Tests", () => {
  let client: Client;

  const userA = "11111111-1111-1111-1111-111111111111";
  const userB = "22222222-2222-2222-2222-222222222222";
  const adminA = "33333333-3333-3333-3333-333333333333";
  let tenantA: string;
  let tenantB: string;
  let orderA: string;
  let orderB: string;

  async function withAuthenticatedUser<T>(
    userId: string,
    fn: (c: Client) => Promise<T>
  ): Promise<T> {
    await client.query("BEGIN");
    try {
      await client.query("SET LOCAL ROLE authenticated");
      await client.query(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [userId]);
      await client.query(`SELECT set_config('request.jwt.claim.role', 'authenticated', true)`);
      const result = await fn(client);
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    }
  }

  beforeAll(async () => {
    if (!DATABASE_URL) {
      throw new Error(
        "DATABASE_URL is required to run PostgreSQL RLS integration tests."
      );
    }

    const parsedUrl = new URL(DATABASE_URL);
    const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);
    const isLocalHost = localHosts.has(parsedUrl.hostname);
    const allowRemote = process.env.ECOMPULSE_ALLOW_REMOTE_TEST_DB === "true";

    if (!isLocalHost && !allowRemote) {
      throw new Error(
        `Refusing to run integration tests against non-local database host '${parsedUrl.hostname}'. Set ECOMPULSE_ALLOW_REMOTE_TEST_DB=true and mark the database as a disposable test environment.`
      );
    }

    client = new Client({ connectionString: DATABASE_URL });
    await client.connect();

    if (!isLocalHost) {
      const markerCheck = await client.query(
        `SELECT to_regclass('public.ecompulse_test_env_marker') AS tbl`
      );
      if (!markerCheck.rows[0]?.tbl) {
        throw new Error(
          "Refusing to run against remote database: missing public.ecompulse_test_env_marker table."
        );
      }
      const markerRow = await client.query(
        `SELECT value FROM public.ecompulse_test_env_marker WHERE key = 'is_disposable_test_db'`
      );
      if (markerRow.rows[0]?.value !== "true") {
        throw new Error(
          "Refusing to run against remote database: ecompulse_test_env_marker.is_disposable_test_db is not 'true'."
        );
      }
    }

    const has0001 = await client.query(`SELECT to_regclass('public.tenants') AS tbl`);
    if (!has0001.rows[0]?.tbl) {
      const m1 = fs.readFileSync(
        path.resolve(__dirname, "../supabase/migrations/0001_initial_schema.sql"),
        "utf-8"
      );
      await client.query(m1);
    }

    const has0002 = await client.query(`SELECT to_regprocedure('public.is_tenant_member(uuid)') AS fn`);
    if (!has0002.rows[0]?.fn) {
      const m2 = fs.readFileSync(
        path.resolve(__dirname, "../supabase/migrations/0002_rls_policies.sql"),
        "utf-8"
      );
      await client.query(m2);
    }

    const has0003 = await client.query(
      `SELECT to_regprocedure('public.provision_initial_tenant(text,text)') AS fn`
    );
    if (!has0003.rows[0]?.fn) {
      const m3 = fs.readFileSync(
        path.resolve(__dirname, "../supabase/migrations/0003_security_remediation.sql"),
        "utf-8"
      );
      await client.query(m3);
    }

    // Seed valid auth.users records
    await client.query(
      `INSERT INTO auth.users (id, email)
       VALUES ($1, 'usera@test.dz'), ($2, 'userb@test.dz'), ($3, 'admina@test.dz')
       ON CONFLICT (id) DO NOTHING`,
      [userA, userB, adminA]
    );

    // Provision Tenant A as User A (authenticated role)
    tenantA = await withAuthenticatedUser(userA, async (c) => {
      const res = await c.query(
        `SELECT public.provision_initial_tenant('Tenant A', 'tenant-a-test') AS id`
      );
      return res.rows[0].id;
    });

    // Provision Tenant B as User B (authenticated role)
    tenantB = await withAuthenticatedUser(userB, async (c) => {
      const res = await c.query(
        `SELECT public.provision_initial_tenant('Tenant B', 'tenant-b-test') AS id`
      );
      return res.rows[0].id;
    });

    // Add adminA as admin of Tenant A
    await withAuthenticatedUser(userA, async (c) => {
      await c.query(
        `INSERT INTO public.memberships (tenant_id, user_id, role, status)
         VALUES ($1, $2, 'admin', 'active')`,
        [tenantA, adminA]
      );
    });

    // Seed orders as authenticated owners
    orderA = await withAuthenticatedUser(userA, async (c) => {
      const res = await c.query(
        `INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-A-1') RETURNING id`,
        [tenantA]
      );
      return res.rows[0].id;
    });

    orderB = await withAuthenticatedUser(userB, async (c) => {
      const res = await c.query(
        `INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-B-1') RETURNING id`,
        [tenantB]
      );
      return res.rows[0].id;
    });
  });

  afterAll(async () => {
    if (client) {
      await client.query(`DELETE FROM public.tenants WHERE id IN ($1, $2)`, [tenantA, tenantB]);
      await client.query(`DELETE FROM auth.users WHERE id IN ($1, $2, $3)`, [
        userA,
        userB,
        adminA,
      ]);
      await client.end();
    }
  });

  it("Tenant A cannot read Tenant B's orders", async () => {
    const res = await withAuthenticatedUser(userA, (c) =>
      c.query(`SELECT id FROM public.orders WHERE tenant_id = $1`, [tenantB])
    );
    expect(res.rowCount).toBe(0);
  });

  it("Tenant A cannot insert records into Tenant B", async () => {
    await expect(
      withAuthenticatedUser(userA, (c) =>
        c.query(
          `INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-CROSS')`,
          [tenantB]
        )
      )
    ).rejects.toThrow();
  });

  it("Tenant A cannot update or delete Tenant B's records", async () => {
    const upd = await withAuthenticatedUser(userA, (c) =>
      c.query(`UPDATE public.orders SET raw_status = 'hacked' WHERE id = $1`, [orderB])
    );
    expect(upd.rowCount).toBe(0);

    const del = await withAuthenticatedUser(userA, (c) =>
      c.query(`DELETE FROM public.orders WHERE id = $1`, [orderB])
    );
    expect(del.rowCount).toBe(0);
  });

  it("Users cannot elevate their own roles or modify their own status", async () => {
    const upd = await withAuthenticatedUser(adminA, (c) =>
      c.query(
        `UPDATE public.memberships SET role = 'owner', status = 'suspended' WHERE user_id = $1 AND tenant_id = $2`,
        [adminA, tenantA]
      )
    );
    expect(upd.rowCount).toBe(0);
  });

  it("Admin cannot grant owner privileges", async () => {
    await expect(
      withAuthenticatedUser(adminA, (c) =>
        c.query(
          `INSERT INTO public.memberships (tenant_id, user_id, role, status)
           VALUES ($1, $2, 'owner', 'active')`,
          [tenantA, userB]
        )
      )
    ).rejects.toThrow();
  });

  it("Cross-tenant foreign-key relationships are rejected", async () => {
    await expect(
      withAuthenticatedUser(userA, (c) =>
        c.query(
          `INSERT INTO public.confirmation_records (tenant_id, order_id) VALUES ($1, $2)`,
          [tenantA, orderB]
        )
      )
    ).rejects.toThrow();
  });

  it("Deleting an integration sets only integration_id to NULL on import_jobs", async () => {
    await withAuthenticatedUser(userA, async (c) => {
      const intRes = await c.query(
        `INSERT INTO public.integrations (tenant_id, provider, display_name)
         VALUES ($1, 'google_sheets', 'Test Sheet') RETURNING id`,
        [tenantA]
      );
      const integrationId = intRes.rows[0].id;

      const jobRes = await c.query(
        `INSERT INTO public.import_jobs (tenant_id, integration_id, source_type)
         VALUES ($1, $2, 'google_sheets') RETURNING id`,
        [tenantA, integrationId]
      );
      const jobId = jobRes.rows[0].id;

      await c.query(`DELETE FROM public.integrations WHERE id = $1`, [integrationId]);

      const check = await c.query(
        `SELECT tenant_id, integration_id FROM public.import_jobs WHERE id = $1`,
        [jobId]
      );
      expect(check.rows[0].tenant_id).toBe(tenantA);
      expect(check.rows[0].integration_id).toBeNull();
    });
  });

  it("Unauthenticated (anon) access is denied", async () => {
    await client.query("BEGIN");
    try {
      await client.query("SET LOCAL ROLE anon");
      const res = await client.query(`SELECT id FROM public.orders WHERE id = $1`, [orderA]);
      expect(res.rowCount).toBe(0);
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    }
  });
});
