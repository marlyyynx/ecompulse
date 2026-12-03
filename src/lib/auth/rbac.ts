export const TENANT_ROLES = ["owner", "admin", "analyst", "operator", "viewer"] as const;
export type TenantRole = (typeof TENANT_ROLES)[number];

export type Permission =
  | "tenant:read"
  | "tenant:update"
  | "members:read"
  | "members:manage"
  | "integrations:read"
  | "integrations:manage"
  | "orders:read"
  | "orders:write"
  | "orders:delete"
  | "analytics:read"
  | "status_mappings:manage"
  | "audit_logs:read";

const ROLE_PERMISSIONS: Record<TenantRole, ReadonlySet<Permission>> = {
  owner: new Set<Permission>([
    "tenant:read",
    "tenant:update",
    "members:read",
    "members:manage",
    "integrations:read",
    "integrations:manage",
    "orders:read",
    "orders:write",
    "orders:delete",
    "analytics:read",
    "status_mappings:manage",
    "audit_logs:read",
  ]),
  admin: new Set<Permission>([
    "tenant:read",
    "tenant:update",
    "members:read",
    "members:manage",
    "integrations:read",
    "integrations:manage",
    "orders:read",
    "orders:write",
    "orders:delete",
    "analytics:read",
    "status_mappings:manage",
    "audit_logs:read",
  ]),
  analyst: new Set<Permission>([
    "tenant:read",
    "members:read",
    "orders:read",
    "analytics:read",
    "status_mappings:manage",
  ]),
  operator: new Set<Permission>([
    "tenant:read",
    "members:read",
    "orders:read",
    "orders:write",
    "analytics:read",
  ]),
  viewer: new Set<Permission>([
    "tenant:read",
    "members:read",
    "orders:read",
    "analytics:read",
  ]),
};

export function hasPermission(role: TenantRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function assertPermission(role: TenantRole, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Forbidden: role '${role}' lacks permission '${permission}'`);
  }
}
