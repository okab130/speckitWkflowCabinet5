import api from './api';
import {
  PartnerChangeRequest,
  EndUserChangeRequest,
  ChangeRequest,
  PartnerInfoChangePayload,
  EndUserInfoChangePayload,
  ChangeStatus,
} from '../types/changeRequest';

/**
 * Change Request Service
 * Handles API calls for user information change requests
 */

/**
 * Submit a partner information change request
 * @param partnerId The partner ID
 * @param payload The change request payload
 * @returns Promise with the created change request
 */
export const submitPartnerChange = async (
  partnerId: string,
  payload: PartnerInfoChangePayload
): Promise<{ data: PartnerChangeRequest }> => {
  return api.post(`/changes/partner/${partnerId}`, payload);
};

/**
 * Submit an end user information change request
 * @param userId The user ID
 * @param payload The change request payload
 * @returns Promise with the created change request
 */
export const submitEndUserChange = async (
  userId: string,
  payload: EndUserInfoChangePayload
): Promise<{ data: EndUserChangeRequest }> => {
  return api.post(`/changes/enduser/${userId}`, payload);
};

/**
 * Get pending changes
 * @param type The type of change request ('partner' or 'enduser')
 * @param status Optional status filter
 * @returns Promise with list of pending changes
 */
export const getPendingChanges = async (
  type: 'partner' | 'enduser',
  status: ChangeStatus = ChangeStatus.PENDING
): Promise<{ data: ChangeRequest[] }> => {
  return api.get(`/changes/${type}`, {
    params: { status },
  });
};

/**
 * Get partner changes for a specific partner
 * @param partnerId The partner ID
 * @param status Optional status filter
 * @returns Promise with list of partner changes
 */
export const getPartnerChanges = async (
  partnerId: string,
  status?: ChangeStatus
): Promise<{ data: PartnerChangeRequest[] }> => {
  const params = status ? { status } : {};
  return api.get(`/changes/partner/${partnerId}`, { params });
};

/**
 * Get end user changes for a specific user
 * @param userId The user ID
 * @param status Optional status filter
 * @returns Promise with list of end user changes
 */
export const getEndUserChanges = async (
  userId: string,
  status?: ChangeStatus
): Promise<{ data: EndUserChangeRequest[] }> => {
  const params = status ? { status } : {};
  return api.get(`/changes/enduser/${userId}`, { params });
};

/**
 * Approve a change request
 * @param id The change request ID
 * @param comment Optional approval comment
 * @returns Promise with the updated change request
 */
export const approveChange = async (
  id: string,
  comment?: string
): Promise<{ data: ChangeRequest }> => {
  return api.post(`/changes/${id}/approve`, {
    comment,
  });
};

/**
 * Reject a change request
 * @param id The change request ID
 * @param reason The reason for rejection
 * @returns Promise with the updated change request
 */
export const rejectChange = async (
  id: string,
  reason: string
): Promise<{ data: ChangeRequest }> => {
  return api.post(`/changes/${id}/reject`, {
    reason,
  });
};

/**
 * Get a specific change request details
 * @param id The change request ID
 * @returns Promise with the change request details
 */
export const getChangeDetails = async (id: string): Promise<{ data: ChangeRequest }> => {
  return api.get(`/changes/${id}`);
};

export default {
  submitPartnerChange,
  submitEndUserChange,
  getPendingChanges,
  getPartnerChanges,
  getEndUserChanges,
  approveChange,
  rejectChange,
  getChangeDetails,
};
