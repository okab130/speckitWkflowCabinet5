import { DataSource } from 'typeorm';
import { PartnerChangeRequest, PartnerChangeType, ChangeRequestStatus } from '../models/PartnerChangeRequest';
import { Partner } from '../models/Partner';
import { User, UserType } from '../models/User';

/**
 * PartnerChangeService
 * Handles partner information change requests
 */
export class PartnerChangeService {
  private changeRequestRepository;
  private partnerRepository;
  private userRepository;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.changeRequestRepository = dataSource.getRepository(PartnerChangeRequest);
    this.partnerRepository = dataSource.getRepository(Partner);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Submit a partner information change request
   */
  async submitChangeRequest(
    partnerId: string,
    requestedBy: string,
    changeType: PartnerChangeType,
    changeData: Record<string, any>
  ): Promise<PartnerChangeRequest> {
    // Validate partner exists
    const partner = await this.partnerRepository.findOne({ where: { id: partnerId } });
    if (!partner) {
      throw new Error('Partner not found');
    }

    // Validate requester
    const requester = await this.userRepository.findOne({ where: { id: requestedBy } });
    if (!requester) {
      throw new Error('Requester not found');
    }

    // Validate based on change type
    await this.validateChangeData(changeType, changeData, partnerId);

    // Create change request
    const changeRequest = this.changeRequestRepository.create({
      partnerId,
      requestedBy,
      changeType,
      changeData,
      status: ChangeRequestStatus.PENDING,
    });

    return await this.changeRequestRepository.save(changeRequest);
  }

  /**
   * Validate change data based on type
   */
  private async validateChangeData(
    changeType: PartnerChangeType,
    changeData: Record<string, any>,
    partnerId: string
  ): Promise<void> {
    switch (changeType) {
      case PartnerChangeType.INFO_UPDATE:
        // Validate partner info fields
        if (!changeData.name && !changeData.address && !changeData.pdfEncryptionPassword) {
          throw new Error('At least one field must be provided for update');
        }
        break;

      case PartnerChangeType.CONTACT_ADD:
        // Validate new contact data
        this.validateContactData(changeData);
        
        // Check we don't exceed 3 contacts
        const existingContacts = await this.userRepository.count({
          where: { partnerId, userType: 'partner_user' as UserType },
        });
        if (existingContacts >= 3) {
          throw new Error('Cannot add more than 3 contacts per partner');
        }
        break;

      case PartnerChangeType.CONTACT_UPDATE:
        // Validate contact update data
        if (!changeData.contactId) {
          throw new Error('Contact ID is required for update');
        }
        this.validateContactData(changeData);
        break;

      case PartnerChangeType.CONTACT_DELETE:
        // Validate contact delete data
        if (!changeData.contactId) {
          throw new Error('Contact ID is required for deletion');
        }
        
        // Ensure at least 1 contact remains
        const totalContacts = await this.userRepository.count({
          where: { partnerId, userType: 'partner_user' as UserType },
        });
        if (totalContacts <= 1) {
          throw new Error('Cannot delete last contact. At least 1 contact must remain');
        }
        break;

      default:
        throw new Error('Invalid change type');
    }
  }

  /**
   * Validate contact data fields
   */
  private validateContactData(contactData: Record<string, any>): void {
    if (contactData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactData.email)) {
        throw new Error('Invalid email format');
      }
    }

    if (contactData.password) {
      // Password policy: 8+ chars, uppercase, lowercase, digit
      if (contactData.password.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }
      if (!/[A-Z]/.test(contactData.password)) {
        throw new Error('Password must contain at least one uppercase letter');
      }
      if (!/[a-z]/.test(contactData.password)) {
        throw new Error('Password must contain at least one lowercase letter');
      }
      if (!/[0-9]/.test(contactData.password)) {
        throw new Error('Password must contain at least one digit');
      }
    }
  }

  /**
   * Get all pending change requests for a partner with pagination
   */
  async getPendingChangeRequests(
    status: string,
    offset: number,
    limit: number
  ): Promise<{ data: PartnerChangeRequest[]; total: number }> {
    const where: any = { status };

    const [data, total] = await this.changeRequestRepository.findAndCount({
      where,
      relations: ['partner', 'requester', 'processor'],
      order: { requestedAt: 'DESC' },
      skip: offset,
      take: limit,
    });

    return { data, total };
  }

  /**
   * Get change history for a specific partner
   */
  async getChangeHistory(
    partnerId: string,
    offset: number,
    limit: number
  ): Promise<{ data: PartnerChangeRequest[]; total: number }> {
    const [data, total] = await this.changeRequestRepository.findAndCount({
      where: { partnerId },
      relations: ['partner', 'requester', 'processor'],
      order: { requestedAt: 'DESC' },
      skip: offset,
      take: limit,
    });

    return { data, total };
  }

  /**
   * Get change request by ID
   */
  async getChangeRequestById(id: string): Promise<PartnerChangeRequest | null> {
    return await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['partner', 'requester', 'processor'],
    });
  }
}

export default new PartnerChangeService(require('../config/database').AppDataSource);
