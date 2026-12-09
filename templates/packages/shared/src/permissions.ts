/**
 * Permissões vivem no CÓDIGO (fonte única). O banco guarda só o papel -> lista de chaves.
 * Para criar uma permissão: adicione aqui; use @RequirePermission na API e hasPermission no front.
 */
export const PERMISSIONS = [
  "users.manage",
  "roles.manage",
  // "items.read", "items.write", ...
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const SYSTEM_ROLES: Record<string, readonly Permission[]> = {
  admin: PERMISSIONS,
  viewer: [],
};

export function hasPermission(
  user: { permissions?: readonly string[] } | null | undefined,
  permission: Permission,
): boolean {
  return Boolean(user?.permissions?.includes(permission));
}
