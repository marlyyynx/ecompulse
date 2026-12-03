import { describe, it, expect } from "vitest";
import { assertPermission, hasPermission } from "@/lib/auth/rbac";

describe("RBAC permissions", () => {
  it("grants owner and admin full integration management", () => {
    expect(hasPermission("owner", "integrations:manage")).toBe(true);
    expect(hasPermission("admin", "integrations:manage")).toBe(true);
  });

  it("denies viewer and analyst from writing orders or managing integrations", () => {
    expect(hasPermission("viewer", "orders:write")).toBe(false);
    expect(hasPermission("viewer", "integrations:manage")).toBe(false);
    expect(hasPermission("analyst", "orders:write")).toBe(false);
    expect(hasPermission("analyst", "integrations:manage")).toBe(false);
  });

  it("allows operator to write orders but not delete them", () => {
    expect(hasPermission("operator", "orders:write")).toBe(true);
    expect(hasPermission("operator", "orders:delete")).toBe(false);
  });

  it("assertPermission throws on unauthorized role", () => {
    expect(() => assertPermission("viewer", "tenant:update")).toThrow(/Forbidden/);
  });
});
