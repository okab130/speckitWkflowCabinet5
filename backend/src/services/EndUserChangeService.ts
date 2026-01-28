import { DataSource } from 'typeorm';
import { EndUserChangeRequest, ChangeRequestStatus } from '../models/EndUserChangeRequest';
import { User } from '../models/User';

/**
 * EndUserChangeService
 * Handles end user information change requests
 */
export class EndUserChangeService {
  private changeRequestRepository;
  private userRepository;

  // @ts-ignore - Used for dependency injection
  constructor(private dataSource: DataSource) {
    this.changeRequestRepository = dataSource.getRepository(EndUserChangeRequest);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Submit an end user information change request
   */
  async submitChangeRequest(
    userId: string,
    requestedBy: string,
    changeType: string,
    changeData: Record<string, any>
  ): Promise<EndUserChangeRequest> {
    // Validate user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Validate change data
    this.validateChangeData(changeData);

    // Create change request
    const changeRequest = this.changeRequestRepository.create({
      userId,
      changeType,
      changeData,
      status: ChangeRequestStatus.PENDING,
      requestedBy,
      requestedAt: new Date(),
    } as any);

    return await this.changeRequestRepository.save(changeRequest as any);
  }

  /**
   * Validate end user change data
   */
  private validateChangeData(changeData: Record<string, any>): void {
    // At least one field must be provided
    const hasChanges =
      changeData.fullName ||
      changeData.fullNameKana ||
      changeData.birthDate ||
      changeData.address ||
      changeData.phoneNumber ||
      changeData.password ||
      changeData.pdfEncryptionPassword;

    if (!hasChanges) {
      throw new Error('At least one field must be provided for update');
    }

    // Validate password if provided
    if (changeData.password) {
      // Password policy: 8+ chars, uppercase, lowercase, digit
      if (changeData.password.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }
      if (!/[A-Z]/.test(changeData.password)) {
        throw new Error('Password must contain at least one uppercase letter');
      }
      if (!/[a-z]/.test(changeData.password)) {
        throw new Error('Password must contain at least one lowercase letter');
      }
      if (!/[0-9]/.test(changeData.password)) {
        throw new Error('Password must contain at least one digit');
      }
    }

    // Validate email format if provided
    if (changeData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(changeData.email)) {
        throw new Error('Invalid email format');
      }
    }

    // Validate birth date if provided
    if (changeData.birthDate) {
      const birthDate = new Date(changeData.birthDate);
      if (isNaN(birthDate.getTime())) {
        throw new Error('Invalid birth date format');
      }

      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18 || age > 120) {
        throw new Error('Birth date must be for someone between 18 and 120 years old');
      }
    }

    // Validate phone number if provided
    if (changeData.phoneNumber) {
      const phoneRegex = /^[0-9-]+$/;
      if (!phoneRegex.test(changeData.phoneNumber)) {
        throw new Error('Phone number must contain only digits and hyphens');
      }
    }
  }

  /**
   * Get all pending change requests with pagination
   */
  async getPendingChangeRequests(
    status: string,
    offset: number,
    limit: number
  ): Promise<{ data: EndUserChangeRequest[]; total: number }> {
    const where: any = { status };

    const [data, total] = await this.changeRequestRepository.findAndCount({
      where,
      relations: ['user', 'processor'],
      order: { requestedAt: 'DESC' },
      skip: offset,
      take: limit,
    });

    return { data, total };
  }

  /**
   * Get change history for a specific user
   */
  async getChangeHistory(
    userId: string,
    offset: number,
    limit: number
  ): Promise<{ data: EndUserChangeRequest[]; total: number }> {
    const [data, total] = await this.changeRequestRepository.findAndCount({
      where: { userId },
      relations: ['user', 'processor'],
      order: { requestedAt: 'DESC' },
      skip: offset,
      take: limit,
    });

    return { data, total };
  }

  /**
   * Get change request by ID
   */
  async getChangeRequestById(id: string): Promise<EndUserChangeRequest | null> {
    return await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['user', 'processor'],
    });
  }
}

export default new EndUserChangeService(require('../config/database').AppDataSource);
