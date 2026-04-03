import { type ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import type { PermissionKey } from '@/config/permissions';

/**
 * Component to conditionally render children based on user roles
 * 
 * @example
 * ```tsx
 * <HasRole roles={['SuperAdmin', 'SocietyAdmin']}>
 *   <AdminPanel />
 * </HasRole>
 * ```
 */
interface HasRoleProps {
  roles: string | string[];
  children: ReactNode;
  fallback?: ReactNode;
  matchAll?: boolean; // If true, user must have ALL roles. Default is ANY role.
}

export function HasRole({ roles, children, fallback = null, matchAll = false }: HasRoleProps) {
  const { hasRole, hasAnyRole } = useAuth();

  const roleArray = Array.isArray(roles) ? roles : [roles];
  
  const hasAccess = matchAll
    ? roleArray.every((role) => hasRole(role))
    : hasAnyRole(roleArray);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to conditionally render children based on user permissions
 * 
 * @example
 * ```tsx
 * <HasPermission permission="users.create">
 *   <CreateUserButton />
 * </HasPermission>
 * ```
 */
interface HasPermissionProps {
  permission: PermissionKey | PermissionKey[];
  children: ReactNode;
  fallback?: ReactNode;
  matchAll?: boolean; // If true, user must have ALL permissions. Default is ANY permission.
}

export function HasPermission({
  permission,
  children,
  fallback = null,
  matchAll = false,
}: HasPermissionProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  const permissionArray = Array.isArray(permission) ? permission : [permission];

  const hasAccess = matchAll
    ? hasAllPermissions(permissionArray)
    : permissionArray.length === 1
    ? hasPermission(permissionArray[0])
    : hasAnyPermission(permissionArray);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for admin users
 * 
 * @example
 * ```tsx
 * <AdminOnly>
 *   <AdminDashboard />
 * </AdminOnly>
 * ```
 */
interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin } = useAuth();
  return isAdmin() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for SuperAdmin users
 * 
 * @example
 * ```tsx
 * <SuperAdminOnly>
 *   <SystemSettings />
 * </SuperAdminOnly>
 * ```
 */
interface SuperAdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function SuperAdminOnly({ children, fallback = null }: SuperAdminOnlyProps) {
  const { isSuperAdmin } = useAuth();
  return isSuperAdmin() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children for authenticated users
 * (This is different from ProtectedRoute which handles navigation)
 * 
 * @example
 * ```tsx
 * <AuthenticatedOnly>
 *   <UserProfile />
 * </AuthenticatedOnly>
 * ```
 */
interface AuthenticatedOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AuthenticatedOnly({ children, fallback = null }: AuthenticatedOnlyProps) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <>{fallback}</>;
}
