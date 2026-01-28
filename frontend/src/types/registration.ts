/**
 * Registration Request Status
 */
export enum RequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * Contact Information for Partner Registration
 */
export interface ContactInfo {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
}

/**
 * Partner Registration Request Entity
 */
export interface PartnerRegistrationRequest {
  id: string;
  companyName: string;
  companyAddress: string;
  pdfEncryptionPassword: string;
  contact1Name: string;
  contact1Email: string;
  contact1PhoneNumber: string;
  contact2Name?: string;
  contact2Email?: string;
  contact2PhoneNumber?: string;
  contact3Name?: string;
  contact3Email?: string;
  contact3PhoneNumber?: string;
  status: RequestStatus;
  rejectionReason?: string;
  requestedAt: string;
  processedAt?: string;
}

/**
 * End User Registration Request Entity
 */
export interface EndUserRegistrationRequest {
  id: string;
  email: string;
  fullName: string;
  birthDate: string;
  address: string;
  pdfEncryptionPassword: string;
  status: RequestStatus;
  rejectionReason?: string;
  requestedAt: string;
  processedAt?: string;
}

/**
 * Partner Registration Form Data
 */
export interface PartnerRegistrationData {
  companyName: string;
  companyAddress: string;
  pdfEncryptionPassword: string;
  contacts: ContactInfo[];
}

/**
 * End User Registration Form Data
 */
export interface EndUserRegistrationData {
  email: string;
  password: string;
  fullName: string;
  birthDate: string;
  address: string;
  pdfEncryptionPassword: string;
}
