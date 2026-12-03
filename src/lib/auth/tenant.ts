import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import { hasPermission, type Permission, type TenantRole } from "@/lib/auth/rbac";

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

/**
 * Resolves the authenticated user and their active tenant membership server-side.
 * Never trusts client-provided tenant_id.
 */
export async function resolveTenantContext(requiredPermission?: Permission): Promise<TenantContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new AuthError("Unauthorized: authentication required", 401);
  }

  const { data: membership, error: membershipError } = await supabase
    .from("memberships")
    .select("tenant_id, role, status, tenants(id, name, slug, status)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    logger.error("Failed to resolve tenant membership", {
      userId: user.id,
      error: membershipError.message,
    });
    throw new AuthError("Failed to resolve tenant membership", 500);
  }

  if (!membership || !membership.tenants) {
    throw new AuthError("Forbidden: no active tenant membership found", 403);
  }

  const tenant = Array.isArray(membership.tenants)
    ? membership.tenants[0]
    : membership.tenants;

  if (!tenant || tenant.status !== "active") {
    throw new AuthError("Forbidden: tenant is not active", 403);
  }

  const role = membership.role as TenantRole;

  if (requiredPermission && !hasPermission(role, requiredPermission)) {
    throw new AuthError(`Forbidden: missing permission '${requiredPermission}'`, 403);
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    tenantId: membership.tenant_id,
    tenantName: tenant.name,
    tenantSlug: tenant.slug,
    role,
  };
}
