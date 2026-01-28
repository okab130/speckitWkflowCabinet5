/**
 * Change Type Enum
 * Defines the types of changes that can be requested
 */
export enum ChangeType {
  INFO_UPDATE = 'info_update',
  CONTACT_ADD = 'contact_add',
  CONTACT_UPDATE = 'contact_update',
  CONTACT_DELETE = 'contact_delete',
}

/**
 * Change Status Enum
 * Defines the status of a change request
 */
export enum ChangeStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * Contact Information for Partner
 */
export interface PartnerContact {
  id?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Partner Change Request
 * Represents a change request for partner company information
 */
export interface PartnerChangeRequest {
  id: string;
  partnerId: string;
  changeType: ChangeType;
  status: ChangeStatus;
  currentValue?: any;
  requestedValue?: any;
  contactId?: string;
  comment?: string;
  rejectionReason?: string;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewComment?: string;
}

/**
 * End User Profile Change Request
 * Represents a change request for end user profile information
 */
export interface EndUserChangeRequest {
  id: string;
  userId: string;
  status: ChangeStatus;
  currentValue?: any;
  requestedValue?: any;
  fieldName: string;
  comment?: string;
  rejectionReason?: string;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewComment?: string;
}

/**
 * Combined Change Request for display purposes
 */
export interface ChangeRequest {
  id: string;
  type: 'partner' | 'enduser';
  partnerId?: string;
  userId?: string;
  changeType?: ChangeType;
  fieldName?: string;
  status: ChangeStatus;
  currentValue?: any;
  requestedValue?: any;
  comment?: string;
  rejectionReason?: string;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewComment?: string;
}

/**
 * Partner Info Change Payload
 */
export interface PartnerInfoChangePayload {
  changeType: ChangeType;
  contactId?: string;
  contact?: PartnerContact;
  comment?: string;
}

/**
 * End User Info Change Payload
 */
export interface EndUserInfoChangePayload {
  fullName?: string;
  birthDate?: string;
  address?: string;
  newPassword?: string;
  confirmPassword?: string;
  comment?: string;
}
