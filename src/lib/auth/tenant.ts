import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import { hasPermission, type Permission, type TenantRole } from "@/lib/auth/rbac";

export const TENANT_COOKIE_NAME = "ecompulse_tenant_id";

export interface TenantContext {
  userId: string;
  email: string | null;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: TenantRole;
}

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

export interface MembershipRecord {
  tenant_id: string;
  role: string;
  status: string;
  tenants:
    | { id: string; name: string; slug: string; status: string }
    | { id: string; name: string; slug: string; status: string }[]
    | null;
}

/**
 * Pure helper to select and validate a single active tenant membership.
 * Never uses arbitrary LIMIT 1 selection when multiple active tenants exist.
 */
export function selectActiveMembership(
  memberships: MembershipRecord[],
  requestedTenantId?: string
): { tenantId: string; tenantName: string; tenantSlug: string; role: TenantRole } {
  const active = memberships.filter((m) => {
    if (m.status !== "active") return false;
    const t = Array.isArray(m.tenants) ? m.tenants[0] : m.tenants;
    return Boolean(t && t.status === "active");
  });

  if (active.length === 0) {
    throw new AuthError("Forbidden: no active tenant membership found", 403);
  }

  let chosen: MembershipRecord | undefined;

  if (requestedTenantId) {
    chosen = active.find((m) => m.tenant_id === requestedTenantId);
    if (!chosen) {
      if (active.length === 1) {
        chosen = active[0];
      } else {
        throw new AuthError(
          "Conflict: stale workspace selection; explicit tenant selection required",
          409
        );
      }
    }
  } else if (active.length > 1) {
    throw new AuthError(
      "Conflict: user belongs to multiple active tenants; explicit tenant selection required",
      409
    );
  } else {
    chosen = active[0];
  }

  const tenant = Array.isArray(chosen.tenants) ? chosen.tenants[0] : chosen.tenants!;

  return {
    tenantId: chosen.tenant_id,
    tenantName: tenant.name,
    tenantSlug: tenant.slug,
    role: chosen.role as TenantRole,
  };
}

/**
 * Resolves the authenticated user and their active tenant membership server-side.
 * Never trusts client-provided tenant_id without verifying active membership.
 */
export async function resolveTenantContext(
  requiredPermission?: Permission,
  requestedTenantId?: string
): Promise<TenantContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new AuthError("Unauthorized: authentication required", 401);
  }

  const { data: memberships, error: membershipError } = await supabase
    .from("memberships")
    .select("tenant_id, role, status, tenants(id, name, slug, status)")
    .eq("user_id", user.id);

  if (membershipError) {
    logger.error("Failed to resolve tenant memberships", {
      userId: user.id,
      error: membershipError.message,
    });
    throw new AuthError("Failed to resolve tenant memberships", 500);
  }

  let effectiveTenantId = requestedTenantId;
  if (!effectiveTenantId) {
    const cookieStore = await cookies();
    effectiveTenantId = cookieStore.get(TENANT_COOKIE_NAME)?.value;
  }

  const resolved = selectActiveMembership(
    (memberships ?? []) as MembershipRecord[],
    effectiveTenantId
  );

  if (requiredPermission && !hasPermission(resolved.role, requiredPermission)) {
    throw new AuthError(`Forbidden: missing permission '${requiredPermission}'`, 403);
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    ...resolved,
  };
}

export async function listActiveMemberships(): Promise<
  Array<{ tenantId: string; tenantName: string; tenantSlug: string; role: TenantRole }>
> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new AuthError("Unauthorized: authentication required", 401);
  }

  const { data: memberships, error } = await supabase
    .from("memberships")
    .select("tenant_id, role, status, tenants(id, name, slug, status)")
    .eq("user_id", user.id);

  if (error) {
    throw new AuthError("Failed to list tenant memberships", 500);
  }

  return ((memberships ?? []) as MembershipRecord[])
    .filter((m) => {
      if (m.status !== "active") return false;
      const t = Array.isArray(m.tenants) ? m.tenants[0] : m.tenants;
      return Boolean(t && t.status === "active");
    })
    .map((m) => {
      const t = Array.isArray(m.tenants) ? m.tenants[0] : m.tenants!;
      return {
        tenantId: m.tenant_id,
        tenantName: t.name,
        tenantSlug: t.slug,
        role: m.role as TenantRole,
      };
    });
}
