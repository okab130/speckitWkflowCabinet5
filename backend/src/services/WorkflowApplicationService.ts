import { AppDataSource } from '../config/database';
import {
  WorkflowApplication,
  ApplicationStatus,
  WorkApplicationData,
  ConstructionApplicationData,
} from '../models/WorkflowApplication';
import { WorkflowAttachment } from '../models/WorkflowAttachment';
import { WorkflowRouteService } from './WorkflowRouteService';
import { FolderService } from './FolderService';
import { FileUploadService } from './FileUploadService';
import { ApplicationType } from '../models/WorkflowRoute';

export interface ApplicationSubmission {
  applicationType: ApplicationType;
  applicantId: string;
  partnerId?: string;
  applicationData: WorkApplicationData | ConstructionApplicationData;
  attachments?: Express.Multer.File[];
}

export class WorkflowApplicationService {
  private applicationRepository = AppDataSource.getRepository(WorkflowApplication);
  private attachmentRepository = AppDataSource.getRepository(WorkflowAttachment);
  private routeService = new WorkflowRouteService();
  private folderService = new FolderService(AppDataSource);
  private fileUploadService = new FileUploadService(AppDataSource);

  /**
   * Submit a new workflow application
   */
  async submitApplication(submission: ApplicationSubmission): Promise<WorkflowApplication> {
    // Validate application data
    this.validateApplicationData(submission.applicationData, submission.applicationType);

    // Get the appropriate workflow route
    const route = await this.routeService.getRouteByApplicationType(submission.applicationType);

    // Create the application
    const application = this.applicationRepository.create({
      route_id: route.id,
      application_type: submission.applicationType,
      applicant_id: submission.applicantId,
      partner_id: submission.partnerId,
      application_data: submission.applicationData,
      current_node: 1,
      status: ApplicationStatus.SUBMITTED,
    });

    const savedApplication = await this.applicationRepository.save(application);

    // Handle attachments if provided
    if (submission.attachments && submission.attachments.length > 0 && submission.partnerId) {
      await this.saveAttachments(
        savedApplication.id,
        submission.partnerId,
        submission.attachments,
        submission.applicantId
      );
    }

    return savedApplication;
  }

  /**
   * Validate application data based on type
   * @ts-ignore - type parameter may be used for future enhancements
   */
  private validateApplicationData(
    data: WorkApplicationData | ConstructionApplicationData,
    _type: ApplicationType
  ): void {
    // Required fields for all applications
    const requiredFields = [
      'application_date',
      'applicant_company',
      'applicant_name',
      'phone_number',
      'work_type',
      'work_name',
      'work_target',
      'work_schedule_start',
      'work_schedule_end',
      'work_location',
      'workers',
      'work_supervisor',
      'work_content',
      'contact_person',
      'contact_phone',
    ];

    for (const field of requiredFields) {
      if (!data[field as keyof typeof data]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate date formats
    const startDate = new Date(data.work_schedule_start);
    const endDate = new Date(data.work_schedule_end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format for work schedule');
    }

    if (endDate < startDate) {
      throw new Error('Work end date must be after start date');
    }

    // Validate phone number format (Japanese)
    const phoneRegex = /^[\d-]+$/;
    if (!phoneRegex.test(data.phone_number) || !phoneRegex.test(data.contact_phone)) {
      throw new Error('Invalid phone number format');
    }
  }

  /**
   * Save attachments to partner folder
   */
  private async saveAttachments(
    applicationId: string,
    partnerCode: string,
    files: Express.Multer.File[],
    uploadedBy: string
  ): Promise<void> {
    // Get or create the attachment folder for the partner
    const attachmentFolderPath = `/partner/${partnerCode}/申請添付ファイル`;
    let attachmentFolder = await this.folderService.getFolderByPath(attachmentFolderPath);

    if (!attachmentFolder) {
      const partnerFolderPath = `/partner/${partnerCode}`;
      const partnerFolder = await this.folderService.getFolderByPath(partnerFolderPath);

      if (!partnerFolder) {
        throw new Error(`Partner folder not found: ${partnerFolderPath}`);
      }

      attachmentFolder = await this.folderService.createFolder({
        name: '申請添付ファイル',
        parentId: partnerFolder.id,
        folderType: 'shared' as any,
        createdBy: uploadedBy,
      });
    }

    // Upload each file and create attachment record
    for (const file of files) {
      const uploadedFile = await this.fileUploadService.uploadFile({
        folderId: attachmentFolder.id,
        filename: file.originalname || 'upload',
        extension: file.originalname?.split('.').pop() || 'bin',
        binaryData: file.buffer,
        mimeType: file.mimetype || 'application/octet-stream',
        uploadedBy,
      });

      const attachment = this.attachmentRepository.create({
        application_id: applicationId,
        file_id: uploadedFile.id,
      });

      await this.attachmentRepository.save(attachment);
    }
  }

  /**
   * Get application by ID with relations
   */
  async getApplicationById(applicationId: string): Promise<WorkflowApplication | null> {
    return await this.applicationRepository.findOne({
      where: { id: applicationId },
      relations: ['route', 'applicant', 'partner', 'history', 'history.actor', 'attachments', 'attachments.file'],
    });
  }

  /**
   * Get applications with filters
   */
  async getApplications(filters: {
    applicantId?: string;
    partnerId?: string;
    status?: ApplicationStatus;
    applicationType?: ApplicationType;
    page?: number;
    limit?: number;
  }): Promise<{ applications: WorkflowApplication[]; total: number }> {
    const queryBuilder = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.route', 'route')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.partner', 'partner');

    if (filters.applicantId) {
      queryBuilder.andWhere('application.applicant_id = :applicantId', {
        applicantId: filters.applicantId,
      });
    }

    if (filters.partnerId) {
      queryBuilder.andWhere('application.partner_id = :partnerId', {
        partnerId: filters.partnerId,
      });
    }

    if (filters.status) {
      queryBuilder.andWhere('application.status = :status', { status: filters.status });
    }

    if (filters.applicationType) {
      queryBuilder.andWhere('application.application_type = :applicationType', {
        applicationType: filters.applicationType,
      });
    }

    const total = await queryBuilder.getCount();

    queryBuilder.orderBy('application.submitted_at', 'DESC');

    if (filters.page && filters.limit) {
      queryBuilder.skip((filters.page - 1) * filters.limit).take(filters.limit);
    }

    const applications = await queryBuilder.getMany();

    return { applications, total };
  }
}
