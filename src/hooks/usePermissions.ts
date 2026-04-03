import { useAuth } from './useAuth';
import { ROLE_PERMISSIONS, type PermissionKey } from '@/config/permissions';

/**
 * Custom hook for permission-based access control
 * 
 * Provides methods to check if the current user has specific permissions
 * based on their assigned roles.
 * 
 * @example
 * ```tsx
 * const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
 * 
 * if (hasPermission('users.create')) {
 *   // Show create user button
 * }
 * ```
 */
export function usePermissions() {
  const { user } = useAuth();

  /**
   * Get all permissions for the current user based on their roles
   */
  const getUserPermissions = (): PermissionKey[] => {
    if (!user?.roles || user.roles.length === 0) {
      return [];
    }

    const permissions = new Set<PermissionKey>();
    
    user.roles.forEach((role) => {
      const rolePermissions = ROLE_PERMISSIONS[role] || [];
      rolePermissions.forEach((permission) => permissions.add(permission));
    });

    return Array.from(permissions);
  };

  /**
   * Check if user has a specific permission
   * 
   * @param permission - Permission key to check
   * @returns true if user has the permission
   */
  const hasPermission = (permission: PermissionKey): boolean => {
    if (!user?.roles) return false;

    // SuperAdmin has all permissions
    if (user.roles.includes('SuperAdmin')) return true;

    const userPermissions = getUserPermissions();
    return userPermissions.includes(permission);
  };

  /**
   * Check if user has any of the specified permissions
   * 
   * @param permissions - Array of permission keys
   * @returns true if user has at least one permission
   */
  const hasAnyPermission = (permissions: PermissionKey[]): boolean => {
    if (!user?.roles) return false;

    // SuperAdmin has all permissions
    if (user.roles.includes('SuperAdmin')) return true;

    const userPermissions = getUserPermissions();
    return permissions.some((permission) => userPermissions.includes(permission));
  };

  /**
   * Check if user has all of the specified permissions
   * 
   * @param permissions - Array of permission keys
   * @returns true if user has all permissions
   */
  const hasAllPermissions = (permissions: PermissionKey[]): boolean => {
    if (!user?.roles) return false;

    // SuperAdmin has all permissions
    if (user.roles.includes('SuperAdmin')) return true;

    const userPermissions = getUserPermissions();
    return permissions.every((permission) => userPermissions.includes(permission));
  };

  /**
   * Get all permissions for a specific role
   */
  const getRolePermissions = (role: string): PermissionKey[] => {
    return ROLE_PERMISSIONS[role] || [];
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getUserPermissions,
    getRolePermissions,
  };
}
