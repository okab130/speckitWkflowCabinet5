import { create } from 'zustand';
import {
  WorkflowApplication,
  ApplicationFilters,
  ApplicationStatus,
  ApplicationType,
  ApplicationStats,
} from '../types/workflow';
import * as workflowService from '../services/workflowService';

interface WorkflowStore {
  // State
  applications: WorkflowApplication[];
  selectedApplication: WorkflowApplication | null;
  filters: ApplicationFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  stats: ApplicationStats | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchApplications: () => Promise<void>;
  fetchApplicationById: (id: string) => Promise<void>;
  submitApplication: (
    applicationType: ApplicationType,
    applicationData: any,
    attachments?: File[]
  ) => Promise<void>;
  approveApplication: (id: string, comment?: string) => Promise<void>;
  rejectApplication: (id: string, reason: string) => Promise<void>;
  completeApplication: (id: string, comment?: string) => Promise<void>;
  cancelApplication: (id: string, reason?: string) => Promise<void>;
  fetchStats: () => Promise<void>;
  setFilters: (filters: Partial<ApplicationFilters>) => void;
  setPage: (page: number) => void;
  clearError: () => void;
  clearSelectedApplication: () => void;
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  // Initial state
  applications: [],
  selectedApplication: null,
  filters: {
    page: 1,
    limit: 20,
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },
  stats: null,
  loading: false,
  error: null,

  // Fetch all applications with current filters
  fetchApplications: async () => {
    set({ loading: true, error: null });
    try {
      const { applications, pagination } = await workflowService.getApplications(get().filters);
      set({ applications, pagination, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch applications', loading: false });
    }
  },

  // Fetch single application by ID
  fetchApplicationById: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const application = await workflowService.getApplicationById(id);
      set({ selectedApplication: application, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch application', loading: false });
    }
  },

  // Submit new application
  submitApplication: async (applicationType, applicationData, attachments) => {
    set({ loading: true, error: null });
    try {
      await workflowService.submitApplication(applicationType, applicationData, attachments);
      set({ loading: false });
      // Refresh applications list
      await get().fetchApplications();
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to submit application', loading: false });
      throw error;
    }
  },

  // Approve application
  approveApplication: async (id, comment) => {
    set({ loading: true, error: null });
    try {
      const application = await workflowService.approveApplication(id, comment);
      set({ selectedApplication: application, loading: false });
      // Refresh applications list
      await get().fetchApplications();
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to approve application', loading: false });
      throw error;
    }
  },

  // Reject application
  rejectApplication: async (id, reason) => {
    set({ loading: true, error: null });
    try {
      const application = await workflowService.rejectApplication(id, reason);
      set({ selectedApplication: application, loading: false });
      // Refresh applications list
      await get().fetchApplications();
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to reject application', loading: false });
      throw error;
    }
  },

  // Complete application
  completeApplication: async (id, comment) => {
    set({ loading: true, error: null });
    try {
      const application = await workflowService.completeApplication(id, comment);
      set({ selectedApplication: application, loading: false });
      // Refresh applications list
      await get().fetchApplications();
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to complete application', loading: false });
      throw error;
    }
  },

  // Cancel application
  cancelApplication: async (id, reason) => {
    set({ loading: true, error: null });
    try {
      const application = await workflowService.cancelApplication(id, reason);
      set({ selectedApplication: application, loading: false });
      // Refresh applications list
      await get().fetchApplications();
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to cancel application', loading: false });
      throw error;
    }
  },

  // Fetch workflow statistics
  fetchStats: async () => {
    try {
      const stats = await workflowService.getWorkflowStats();
      set({ stats });
    } catch (error: any) {
      console.error('Failed to fetch workflow stats:', error);
    }
  },

  // Set filters
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters, page: 1 }, // Reset to page 1 when filters change
    }));
    get().fetchApplications();
  },

  // Set page
  setPage: (page) => {
    set((state) => ({
      filters: { ...state.filters, page },
    }));
    get().fetchApplications();
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Clear selected application
  clearSelectedApplication: () => set({ selectedApplication: null }),
}));
