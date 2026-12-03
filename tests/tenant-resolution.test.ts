import { describe, it, expect } from "vitest";
import { selectActiveMembership, type MembershipRecord } from "@/lib/auth/tenant";

describe("Tenant resolution (selectActiveMembership)", () => {
  const activeTenantA: MembershipRecord = {
    tenant_id: "tenant-a",
    role: "owner",
    status: "active",
    tenants: { id: "tenant-a", name: "Tenant A", slug: "tenant-a", status: "active" },
  };

  const activeTenantB: MembershipRecord = {
    tenant_id: "tenant-b",
    role: "analyst",
    status: "active",
    tenants: { id: "tenant-b", name: "Tenant B", slug: "tenant-b", status: "active" },
  };

  const suspendedMembership: MembershipRecord = {
    tenant_id: "tenant-c",
    role: "owner",
    status: "suspended",
    tenants: { id: "tenant-c", name: "Tenant C", slug: "tenant-c", status: "active" },
  };

  it("rejects suspended or inactive memberships", () => {
    expect(() => selectActiveMembership([suspendedMembership])).toThrow(
      /no active tenant membership found/
    );
  });

  it("throws 409 Conflict when user belongs to multiple active tenants without explicit selection", () => {
    expect(() => selectActiveMembership([activeTenantA, activeTenantB])).toThrow(
      /multiple active tenants/
    );
  });

  it("resolves the requested tenant when user has an active membership for it", () => {
    const resolved = selectActiveMembership([activeTenantA, activeTenantB], "tenant-b");
    expect(resolved.tenantId).toBe("tenant-b");
    expect(resolved.role).toBe("analyst");
  });

  it("falls back to the single active workspace when cookie contains a stale tenant ID", () => {
    const resolved = selectActiveMembership([activeTenantA], "stale-tenant-id");
    expect(resolved.tenantId).toBe("tenant-a");
    expect(resolved.role).toBe("owner");
  });

  it("throws 409 Conflict when cookie is stale and user has multiple active workspaces", () => {
    expect(() =>
      selectActiveMembership([activeTenantA, activeTenantB], "stale-tenant-id")
    ).toThrow(/stale workspace selection/);
  });
});
