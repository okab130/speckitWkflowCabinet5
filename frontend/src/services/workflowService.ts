import api from './api';
import {
  WorkflowApplication,
  ApplicationType,
  ApplicationStatus,
  WorkApplicationData,
  ConstructionApplicationData,
  ApplicationFilters,
  ApplicationStats,
  WorkflowAction,
} from '../types/workflow';

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Submit a new workflow application
 */
export const submitApplication = async (
  applicationType: ApplicationType,
  applicationData: WorkApplicationData | ConstructionApplicationData,
  attachments?: File[]
): Promise<WorkflowApplication> => {
  const formData = new FormData();
  formData.append('applicationType', applicationType);
  formData.append('applicationData', JSON.stringify(applicationData));

  if (attachments && attachments.length > 0) {
    attachments.forEach((file) => {
      formData.append('attachments', file);
    });
  }

  const response = await api.post<APIResponse<WorkflowApplication>>(
    '/workflow/applications',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data.data;
};

/**
 * Get applications with filters
 */
export const getApplications = async (
  filters?: ApplicationFilters
): Promise<{ applications: WorkflowApplication[]; pagination: any }> => {
  const params = new URLSearchParams();

  if (filters?.status) {
    params.append('status', filters.status);
  }
  if (filters?.applicationType) {
    params.append('applicationType', filters.applicationType);
  }
  if (filters?.page) {
    params.append('page', filters.page.toString());
  }
  if (filters?.limit) {
    params.append('limit', filters.limit.toString());
  }

  const response = await api.get<APIResponse<WorkflowApplication[]>>(
    `/workflow/applications?${params.toString()}`
  );

  return {
    applications: response.data.data,
    pagination: response.data.pagination || {},
  };
};

/**
 * Get application by ID
 */
export const getApplicationById = async (id: string): Promise<WorkflowApplication> => {
  const response = await api.get<APIResponse<WorkflowApplication>>(`/workflow/applications/${id}`);
  return response.data.data;
};

/**
 * Approve an application
 */
export const approveApplication = async (
  id: string,
  comment?: string
): Promise<WorkflowApplication> => {
  const response = await api.post<APIResponse<WorkflowApplication>>(
    `/workflow/applications/${id}/approve`,
    { comment }
  );
  return response.data.data;
};

/**
 * Reject an application
 */
export const rejectApplication = async (
  id: string,
  reason: string
): Promise<WorkflowApplication> => {
  const response = await api.post<APIResponse<WorkflowApplication>>(
    `/workflow/applications/${id}/reject`,
    { reason }
  );
  return response.data.data;
};

/**
 * Complete work on an application
 */
export const completeApplication = async (
  id: string,
  comment?: string
): Promise<WorkflowApplication> => {
  const response = await api.post<APIResponse<WorkflowApplication>>(
    `/workflow/applications/${id}/complete`,
    { comment }
  );
  return response.data.data;
};

/**
 * Cancel an application
 */
export const cancelApplication = async (
  id: string,
  reason?: string
): Promise<WorkflowApplication> => {
  const response = await api.post<APIResponse<WorkflowApplication>>(
    `/workflow/applications/${id}/cancel`,
    { reason }
  );
  return response.data.data;
};

/**
 * Process an application with a specific action
 */
export const processApplication = async (
  id: string,
  action: WorkflowAction,
  comment?: string
): Promise<WorkflowApplication> => {
  const response = await api.post<APIResponse<WorkflowApplication>>(
    `/workflow/applications/${id}/process`,
    { action, comment }
  );
  return response.data.data;
};

/**
 * Get workflow statistics for current user
 */
export const getWorkflowStats = async (): Promise<ApplicationStats> => {
  const response = await api.get<APIResponse<ApplicationStats>>('/workflow/stats');
  return response.data.data;
};

/**
 * Check for concurrent access on an application
 */
export const checkConcurrentAccess = async (
  id: string,
  version: number
): Promise<{ hasConflict: boolean; currentVersion: number }> => {
  const response = await api.get<
    APIResponse<{ hasConflict: boolean; currentVersion: number }>
  >(`/workflow/concurrent-check/${id}?version=${version}`);
  return response.data.data;
};

/**
 * Notification service - polling for concurrent access notifications
 */
let pollingInterval: NodeJS.Timeout | null = null;

export const startNotificationPolling = (
  applicationId: string,
  currentVersion: number,
  onConflict: () => void
): void => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
  }

  pollingInterval = setInterval(async () => {
    try {
      const result = await checkConcurrentAccess(applicationId, currentVersion);
      if (result.hasConflict) {
        onConflict();
        stopNotificationPolling();
      }
    } catch (error) {
      console.error('Error checking concurrent access:', error);
    }
  }, 5000); // Poll every 5 seconds
};

export const stopNotificationPolling = (): void => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
};
