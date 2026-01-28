import api from './api';
import {
  PartnerRegistrationRequest,
  EndUserRegistrationRequest,
  PartnerRegistrationData,
  EndUserRegistrationData,
} from '../types/registration';

/**
 * Registration Service
 * Handles all registration-related API calls
 */

export interface RegistrationResponse {
  success: boolean;
  message: string;
  requestId?: string;
}

/**
 * Submit partner registration request
 */
export const submitPartnerRegistration = async (
  data: PartnerRegistrationData
): Promise<RegistrationResponse> => {
  try {
    const response = await api.post<RegistrationResponse>('/users/register/partner', data);
    return response.data;
  } catch (error) {
    console.error('[RegistrationService] Failed to submit partner registration:', error);
    throw error;
  }
};

/**
 * Submit end user registration request
 */
export const submitEndUserRegistration = async (
  data: EndUserRegistrationData
): Promise<RegistrationResponse> => {
  try {
    const response = await api.post<RegistrationResponse>('/users/register/enduser', data);
    return response.data;
  } catch (error) {
    console.error('[RegistrationService] Failed to submit end user registration:', error);
    throw error;
  }
};

/**
 * Get all pending partner registration requests (Admin only)
 */
export const getPendingPartnerRegistrations = async (): Promise<PartnerRegistrationRequest[]> => {
  try {
    const response = await api.get<{ requests: PartnerRegistrationRequest[] }>(
      '/users/pending-registrations?type=partner'
    );
    return response.data.requests;
  } catch (error) {
    console.error('[RegistrationService] Failed to get pending partner registrations:', error);
    throw error;
  }
};

/**
 * Get all pending end user registration requests (Admin only)
 */
export const getPendingEndUserRegistrations = async (): Promise<EndUserRegistrationRequest[]> => {
  try {
    const response = await api.get<{ requests: EndUserRegistrationRequest[] }>(
      '/users/pending-registrations?type=enduser'
    );
    return response.data.requests;
  } catch (error) {
    console.error('[RegistrationService] Failed to get pending end user registrations:', error);
    throw error;
  }
};

/**
 * Approve a registration request (Admin only)
 */
export const approveRegistration = async (
  id: string,
  type: 'partner' | 'enduser'
): Promise<RegistrationResponse> => {
  try {
    const response = await api.post<RegistrationResponse>(
      `/users/registrations/${id}/approve?type=${type}`
    );
    return response.data;
  } catch (error) {
    console.error(`[RegistrationService] Failed to approve ${type} registration:`, error);
    throw error;
  }
};

/**
 * Reject a registration request (Admin only)
 */
export const rejectRegistration = async (
  id: string,
  type: 'partner' | 'enduser',
  reason: string
): Promise<RegistrationResponse> => {
  try {
    const response = await api.post<RegistrationResponse>(
      `/users/registrations/${id}/reject?type=${type}`,
      { reason }
    );
    return response.data;
  } catch (error) {
    console.error(`[RegistrationService] Failed to reject ${type} registration:`, error);
    throw error;
  }
};

const registrationService = {
  submitPartnerRegistration,
  submitEndUserRegistration,
  getPendingPartnerRegistrations,
  getPendingEndUserRegistrations,
  approveRegistration,
  rejectRegistration,
};

export default registrationService;
