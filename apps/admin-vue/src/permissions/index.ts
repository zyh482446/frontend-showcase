/**
 * Single source of truth for role-based access control.
 * Shared by the session store, PermissionButton, route guards, and mock API handlers.
 */
export type Role = 'admin' | 'operator' | 'auditor';

export const ROLES: readonly Role[] = ['admin', 'operator', 'auditor'];

export const PERMISSIONS = [
  'dashboard.view',
  'orders.view',
  'orders.export',
  'orders.refund',
  'approvals.view',
  'approvals.approve',
  'approvals.reject',
  'approvals.override',
  'settings.manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: PERMISSIONS,
  operator: [
    'dashboard.view',
    'orders.view',
    'orders.export',
    'orders.refund',
    'approvals.view',
    'approvals.approve',
  ],
  auditor: ['dashboard.view', 'orders.view', 'approvals.view'],
};

export function isRole(value: unknown): value is Role {
  return value === 'admin' || value === 'operator' || value === 'auditor';
}

export function isPermission(value: unknown): value is Permission {
  return typeof value === 'string' && (PERMISSIONS as readonly string[]).includes(value);
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function roleHasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function roleHasAll(role: Role, required: readonly Permission[]): boolean {
  return required.every((permission) => roleHasPermission(role, permission));
}

export function missingPermissions(role: Role, required: readonly Permission[]): Permission[] {
  return required.filter((permission) => !roleHasPermission(role, permission));
}

export interface RoleUser {
  name: string;
  email: string;
  initials: string;
  role: Role;
}

export const ROLE_USERS: Record<Role, RoleUser> = {
  admin: { name: 'Yuhang Zhu', email: 'zyh482446@ops.showcase', initials: 'YZ', role: 'admin' },
  operator: { name: 'Mia Zhou', email: 'mia.zhou@ops.showcase', initials: 'MZ', role: 'operator' },
  auditor: { name: 'Noah Lin', email: 'noah.lin@ops.showcase', initials: 'NL', role: 'auditor' },
};
