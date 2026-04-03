/**
 * Role-Based Access Control (RBAC) Configuration
 * 
 * Defines all system roles with their metadata and access levels.
 */

export const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  SOCIETY_ADMIN: 'SocietyAdmin',
  RESIDENT: 'Resident',
  SECURITY_GUARD: 'SecurityGuard',
  ACCOUNTANT: 'Accountant',
  MAINTENANCE_STAFF: 'MaintenanceStaff',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

/**
 * Human-readable role labels for UI display
 */
export const ROLE_LABELS: Record<string, string> = {
  SuperAdmin: 'Super Admin',
  SocietyAdmin: 'Society Admin',
  Resident: 'Resident',
  SecurityGuard: 'Security Guard',
  Accountant: 'Accountant',
  MaintenanceStaff: 'Maintenance Staff',
};

/**
 * Role descriptions explaining the purpose and scope of each role
 */
export const ROLE_DESCRIPTIONS: Record<string, string> = {
  SuperAdmin: 'Full system access across all societies. Can manage system settings, create societies, and override all permissions.',
  SocietyAdmin: 'Full administrative access within a society. Can manage users, billing, complaints, vendors, and all society operations.',
  Resident: 'Basic resident access. Can view own bills, make payments, raise complaints, and pre-approve visitors.',
  SecurityGuard: 'Security operations access. Can manage visitors, deliveries, and view announcements.',
  Accountant: 'Financial management access. Can manage billing, payments, expenses, and view financial reports.',
  MaintenanceStaff: 'Maintenance operations access. Can view and manage complaints, work orders, and vendor interactions.',
};

/**
 * Role hierarchy levels (higher number = more privileges)
 * Used for role comparison and access level checks
 */
export const ROLE_HIERARCHY: Record<string, number> = {
  SuperAdmin: 100,
  SocietyAdmin: 80,
  Accountant: 60,
  MaintenanceStaff: 40,
  SecurityGuard: 30,
  Resident: 10,
};

/**
 * Check if a role is an admin role (SuperAdmin or SocietyAdmin)
 */
export function isAdminRole(role: string): boolean {
  return role === ROLES.SUPER_ADMIN || role === ROLES.SOCIETY_ADMIN;
}

/**
 * Check if role1 has higher or equal hierarchy than role2
 */
export function hasHigherOrEqualRole(role1: string, role2: string): boolean {
  const level1 = ROLE_HIERARCHY[role1] || 0;
  const level2 = ROLE_HIERARCHY[role2] || 0;
  return level1 >= level2;
}

/**
 * Get the display color for a role badge
 */
export function getRoleColor(role: string): string {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return 'danger'; // Red
    case ROLES.SOCIETY_ADMIN:
      return 'primary'; // Blue
    case ROLES.ACCOUNTANT:
      return 'success'; // Green
    case ROLES.MAINTENANCE_STAFF:
      return 'warning'; // Yellow
    case ROLES.SECURITY_GUARD:
      return 'info'; // Light Blue
    case ROLES.RESIDENT:
      return 'secondary'; // Gray
    default:
      return 'secondary';
  }
}

/**
 * Get all available roles
 */
export function getAllRoles(): RoleName[] {
  return Object.values(ROLES);
}

/**
 * Get role label from role name
 */
export function getRoleLabel(role: string): string {
  return ROLE_LABELS[role] || role;
}

/**
 * Get role description
 */
export function getRoleDescription(role: string): string {
  return ROLE_DESCRIPTIONS[role] || 'No description available';
}

