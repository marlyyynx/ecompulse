import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Client } from "pg";
import fs from "fs";
import path from "path";

const DATABASE_URL = process.env.DATABASE_URL;

describe.skipIf(!DATABASE_URL)("PostgreSQL RLS & Isolation Integration Tests", () => {
  let client: Client;

  const userA = "11111111-1111-1111-1111-111111111111";
  const userB = "22222222-2222-2222-2222-222222222222";
  let tenantA: string;
  let tenantB: string;
  let orderA: string;
  let orderB: string;

  beforeAll(async () => {
    client = new Client({ connectionString: DATABASE_URL });
    await client.connect();

    const m1 = fs.readFileSync(
      path.resolve(__dirname, "../supabase/migrations/0001_initial_schema.sql"),
      "utf-8"
    );
    const m2 = fs.readFileSync(
      path.resolve(__dirname, "../supabase/migrations/0002_rls_policies.sql"),
      "utf-8"
    );
    const m3 = fs.readFileSync(
      path.resolve(__dirname, "../supabase/migrations/0003_security_remediation.sql"),
      "utf-8"
    );

    await client.query(m1);
    await client.query(m2);
    await client.query(m3);

    // Provision Tenant A as User A
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userA]);
    const resA = await client.query(`SELECT public.provision_initial_tenant('Tenant A', 'tenant-a-test') AS id`);
    tenantA = resA.rows[0].id;

    // Provision Tenant B as User B
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userB]);
    const resB = await client.query(`SELECT public.provision_initial_tenant('Tenant B', 'tenant-b-test') AS id`);
    tenantB = resB.rows[0].id;

    // Seed orders
    const ordA = await client.query(
      `INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-A-1') RETURNING id`,
      [tenantA]
    );
    orderA = ordA.rows[0].id;

    const ordB = await client.query(
      `INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-B-1') RETURNING id`,
      [tenantB]
    );
    orderB = ordB.rows[0].id;
  });

  afterAll(async () => {
    if (client) {
      await client.end();
    }
  });

  it("Tenant A cannot read Tenant B's orders", async () => {
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userA]);
    const res = await client.query(`SELECT id FROM public.orders WHERE tenant_id = $1`, [tenantB]);
    expect(res.rowCount).toBe(0);
  });

  it("Tenant A cannot insert records into Tenant B", async () => {
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userA]);
    await expect(
      client.query(`INSERT INTO public.orders (tenant_id, youcan_order_id) VALUES ($1, 'YC-CROSS')`, [
        tenantB,
      ])
    ).rejects.toThrow();
  });

  it("Tenant A cannot update or delete Tenant B's records", async () => {
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userA]);
    const upd = await client.query(`UPDATE public.orders SET raw_status = 'hacked' WHERE id = $1`, [
      orderB,
    ]);
    expect(upd.rowCount).toBe(0);

    const del = await client.query(`DELETE FROM public.orders WHERE id = $1`, [orderB]);
    expect(del.rowCount).toBe(0);
  });

  it("Users cannot elevate their own roles", async () => {
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, false)`, [userA]);
    const upd = await client.query(
      `UPDATE public.memberships SET role = 'owner' WHERE user_id = $1 AND tenant_id = $2`,
      [userA, tenantA]
    );
    expect(upd.rowCount).toBe(0);
  });

  it("Cross-tenant foreign-key relationships are rejected", async () => {
    await expect(
      client.query(
        `INSERT INTO public.confirmation_records (tenant_id, order_id) VALUES ($1, $2)`,
        [tenantA, orderB]
      )
    ).rejects.toThrow();
  });

  it("Unauthorized users cannot access tenant data", async () => {
    await client.query(`SELECT set_config('request.jwt.claim.sub', '', false)`);
    const res = await client.query(`SELECT id FROM public.orders WHERE id = $1`, [orderA]);
    expect(res.rowCount).toBe(0);
  });
});
