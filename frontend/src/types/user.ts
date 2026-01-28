/**
 * User Type Enum
 */
export enum UserType {
  ADMIN = 'admin',
  INTERNAL = 'internal',
  PARTNER = 'partner',
  ENDUSER = 'enduser',
}

/**
 * User Entity
 */
export interface User {
  id: string;
  email: string;
  userType: UserType;
  isActive: boolean;
  partnerId?: string;
  createdAt: string;
  lastLogin?: string;
  detail?: UserDetail;
}

/**
 * User Detail Entity
 */
export interface UserDetail {
  id: string;
  userId: string;
  fullName: string;
  fullNameKana?: string;
  phoneNumber?: string;
  birthDate?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Type guard for checking user type
 */
export const isAdmin = (user: User | null): boolean => {
  return user?.userType === UserType.ADMIN;
};

export const isInternal = (user: User | null): boolean => {
  return user?.userType === UserType.INTERNAL;
};

export const isPartner = (user: User | null): boolean => {
  return user?.userType === UserType.PARTNER;
};

export const isEndUser = (user: User | null): boolean => {
  return user?.userType === UserType.ENDUSER;
};

export const isExternalUser = (user: User | null): boolean => {
  return isPartner(user) || isEndUser(user);
};
