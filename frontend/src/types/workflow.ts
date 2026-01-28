/**
 * Workflow TypeScript type definitions
 */

export enum ApplicationType {
  WORK = 'work',
  CONSTRUCTION = 'construction',
}

export enum ApplicationStatus {
  SUBMITTED = 'submitted',
  RECEPTION_DONE = 'reception_done',
  APPROVED = 'approved',
  WORK_STARTED = 'work_started',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum WorkflowAction {
  APPROVE = 'approve',
  REJECT = 'reject',
  DONE = 'done',
  CANCEL = 'cancel',
}

export interface WorkApplicationData {
  application_date: string;
  applicant_company: string;
  applicant_name: string;
  phone_number: string;
  work_type: string;
  project_number?: string;
  work_name: string;
  work_target: string;
  work_schedule_start: string;
  work_schedule_end: string;
  work_location: string;
  workers: string;
  work_supervisor: string;
  work_content: string;
  department?: string;
  contact_person: string;
  contact_phone: string;
}

export interface ConstructionApplicationData extends WorkApplicationData {
  construction_permit_number?: string;
  safety_measures?: string;
}

export interface WorkflowNode {
  step: number;
  name: string;
  type: string;
  role_id: string | null;
  actions: string[];
}

export interface NodeConfig {
  nodes: WorkflowNode[];
}

export interface WorkflowRoute {
  id: string;
  name: string;
  application_type: ApplicationType;
  node_config: NodeConfig;
  is_active: boolean;
  created_at: string;
}

export interface WorkflowHistory {
  id: string;
  application_id: string;
  node_name: string;
  action: WorkflowAction;
  actor_id: string;
  actor?: {
    id: string;
    email: string;
  };
  comment?: string;
  performed_at: string;
}

export interface WorkflowAttachment {
  id: string;
  application_id: string;
  file_id: string;
  file?: {
    id: string;
    filename: string;
    extension: string;
    size_bytes: number;
  };
}

export interface WorkflowApplication {
  id: string;
  route_id: string;
  route?: WorkflowRoute;
  application_type: ApplicationType;
  applicant_id: string;
  applicant?: {
    id: string;
    email: string;
  };
  partner_id?: string;
  partner?: {
    id: string;
    code: string;
    name: string;
  };
  application_data: WorkApplicationData | ConstructionApplicationData;
  current_node: number;
  status: ApplicationStatus;
  version: number;
  submitted_at: string;
  updated_at: string;
  history?: WorkflowHistory[];
  attachments?: WorkflowAttachment[];
}

export interface ApplicationFilters {
  status?: ApplicationStatus;
  applicationType?: ApplicationType;
  page?: number;
  limit?: number;
}

export interface ApplicationStats {
  pending: number;
  reception: number;
  approval: number;
  inProgress: number;
  completed: number;
}

export interface ConcurrentAccessNotification {
  applicationId: string;
  actorEmail: string;
  action: string;
  timestamp: Date;
}
