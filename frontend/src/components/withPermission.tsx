/**
 * withPermission HOC
 * Higher-Order Component to conditionally render components based on permissions
 */

import React, { ReactNode } from 'react';
import { Empty, Spin, Button } from 'antd';
import { useAuthStore } from '../stores/authStore';
import { PermissionLevel, hasMinimumPermission } from '../types/permission';

interface WithPermissionProps {
  /**
   * Child component or render function
   */
  children: ReactNode | ((hasPermission: boolean) => ReactNode);

  /**
   * Required permission level
   */
  requiredLevel?: PermissionLevel;

  /**
   * Screen ID to check permissions for
   */
  screenId?: string;

  /**
   * Folder ID to check permissions for
   */
  folderId?: string;

  /**
   * Fallback component to show when permission denied
   */
  fallback?: ReactNode;

  /**
   * Show loading state while checking permissions
   */
  loading?: boolean;

  /**
   * Show error message instead of empty
   */
  showError?: boolean;
}

/**
 * Hook to check if user has permission
 */
export const usePermission = (
  requiredLevel: PermissionLevel = PermissionLevel.READ
): boolean => {
  // Mock implementation - in production, fetch from API or store
  const { user } = useAuthStore();

  if (!user) {
    return false;
  }

  // Admin and internal users have all permissions
  if (user.userType === 'admin' || user.userType === 'internal') {
    return true;
  }

  // In a real implementation, check against user's permissions store
  // This is a placeholder that always returns true for authenticated users
  return hasMinimumPermission(PermissionLevel.READ, requiredLevel);
};

/**
 * Hook to check if user has folder permission
 */
export const useFolderPermission = (
  folderId?: string,
  requiredLevel: PermissionLevel = PermissionLevel.READ
): boolean => {
  // Mock implementation - in production, fetch from API or store
  const { user } = useAuthStore();

  if (!user || !folderId) {
    return false;
  }

  // Admin and internal users have all permissions
  if (user.userType === 'admin' || user.userType === 'internal') {
    return true;
  }

  // In a real implementation, check against user's permissions store
  return hasMinimumPermission(PermissionLevel.READ, requiredLevel);
};

/**
 * withPermission HOC Component
 */
const withPermission = <P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    requiredLevel?: PermissionLevel;
    fallback?: ReactNode;
  }
): React.FC<P> => {
  return (props: P) => {
    const hasPermission = usePermission(
      options?.requiredLevel || PermissionLevel.READ
    );

    if (!hasPermission) {
      return (
        options?.fallback || (
          <Empty
            description="アクセス権限がありません"
            style={{ marginTop: 48, marginBottom: 48 }}
          >
            <Button type="primary" onClick={() => window.history.back()}>
              戻る
            </Button>
          </Empty>
        )
      );
    }

    return <Component {...props} />;
  };
};

/**
 * PermissionGuard Component
 * Conditional rendering component for checking permissions
 */
export const PermissionGuard: React.FC<WithPermissionProps> = ({
  children,
  requiredLevel = PermissionLevel.READ,
  screenId,
  folderId,
  fallback,
  loading = false,
}) => {
  const hasScreenPermission = usePermission(requiredLevel);
  const hasFolderPermission = useFolderPermission(folderId, requiredLevel);

  const hasPermission = screenId ? hasScreenPermission : hasFolderPermission;

  if (loading) {
    return <Spin />;
  }

  if (!hasPermission) {
    return fallback || (
      <Empty
        description="アクセス権限がありません"
        style={{ marginTop: 48, marginBottom: 48 }}
      />
    );
  }

  if (typeof children === 'function') {
    return <>{children(hasPermission)}</>;
  }

  return <>{children}</>;
};

export const usePermissions = (
  requiredPermissions: Array<{
    folderId?: string;
    level: PermissionLevel;
  }>
): Record<string, boolean> => {
  const permissions: Record<string, boolean> = {};

  requiredPermissions.forEach((perm, index) => {
    const folderPermission = useFolderPermission(perm.folderId, perm.level);
    const key = perm.folderId || `permission-${index}`;
    permissions[key] = folderPermission;
  });

  return permissions;
};

export default withPermission;
