import { DataSource } from 'typeorm';
import { EndUserChangeRequest, ChangeRequestStatus } from '../models/EndUserChangeRequest';
import { User } from '../models/User';
import { UserDetail } from '../models/UserDetail';
import bcrypt from 'bcrypt';

/**
 * EndUserChangeApprovalService
 * Handles approval and rejection of end user change requests
 */
export class EndUserChangeApprovalService {
  private changeRequestRepository;
  private userRepository;
  private userDetailRepository;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.changeRequestRepository = dataSource.getRepository(EndUserChangeRequest);
    this.userRepository = dataSource.getRepository(User);
    this.userDetailRepository = dataSource.getRepository(UserDetail);
  }

  /**
   * Get details of a specific change request
   */
  async getChangeRequestDetails(id: string): Promise<EndUserChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    return changeRequest;
  }

  /**
   * Cancel a pending change request
   */
  async cancelChangeRequest(id: string, cancelledBy: string): Promise<EndUserChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    if (changeRequest.status !== ChangeRequestStatus.PENDING) {
      throw new Error('Change request has already been processed');
    }

    // Update change request status
    changeRequest.status = ChangeRequestStatus.CANCELLED;
    changeRequest.cancelledAt = new Date();
    changeRequest.cancelledBy = cancelledBy;

    const result = await this.changeRequestRepository.save(changeRequest);

    // Log to console (pilot phase email simulation)
    console.log('📧 Email: End user change request cancelled');
    console.log(`To: ${changeRequest.user.email}`);
    console.log(`Cancelled by: ${cancelledBy}`);
    console.log(`Cancelled at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Approve an end user change request
   */
  async approveChangeRequest(id: string, processedBy: string): Promise<EndUserChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['user', 'user.detail'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    if (changeRequest.status !== ChangeRequestStatus.PENDING) {
      throw new Error('Change request has already been processed');
    }

    // Apply changes
    await this.applyChanges(changeRequest);

    // Update change request status
    changeRequest.status = ChangeRequestStatus.APPROVED;
    changeRequest.processedAt = new Date();
    changeRequest.processedBy = processedBy;

    const result = await this.changeRequestRepository.save(changeRequest);

    // Log to console (pilot phase email simulation)
    console.log('📧 Email: End user change request approved');
    console.log(`To: ${changeRequest.user.email}`);
    console.log(`Changes applied to user profile`);
    console.log(`Processed by: ${processedBy}`);
    console.log(`Processed at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Reject an end user change request
   */
  async rejectChangeRequest(
    id: string,
    processedBy: string,
    rejectionReason: string
  ): Promise<EndUserChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    if (changeRequest.status !== ChangeRequestStatus.PENDING) {
      throw new Error('Change request has already been processed');
    }

    // Update change request status
    changeRequest.status = ChangeRequestStatus.REJECTED;
    changeRequest.rejectionReason = rejectionReason;
    changeRequest.processedAt = new Date();
    changeRequest.processedBy = processedBy;

    const result = await this.changeRequestRepository.save(changeRequest);

    // Log to console (pilot phase email simulation)
    console.log('📧 Email: End user change request rejected');
    console.log(`To: ${changeRequest.user.email}`);
    console.log(`Reason: ${rejectionReason}`);
    console.log(`Processed by: ${processedBy}`);
    console.log(`Processed at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Apply approved changes to user and user detail
   */
  private async applyChanges(changeRequest: EndUserChangeRequest): Promise<void> {
    const { userId, changeData } = changeRequest;

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['detail'],
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Update user email if changed
    if (changeData.email && changeData.email !== user.email) {
      // Check if email is already taken
      const existingUser = await this.userRepository.findOne({
        where: { email: changeData.email },
      });
      if (existingUser && existingUser.id !== userId) {
        throw new Error('Email already in use');
      }

      user.email = changeData.email;
      await this.userRepository.save(user);
    }

    // Update password if provided
    if (changeData.password) {
      const hashedPassword = await bcrypt.hash(changeData.password, 10);
      user.passwordHash = hashedPassword;
      await this.userRepository.save(user);
    }

    // Update user detail
    if (user.detail) {
      if (changeData.fullName !== undefined) {
        user.detail.fullName = changeData.fullName;
      }
      if (changeData.fullNameKana !== undefined) {
        user.detail.fullNameKana = changeData.fullNameKana;
      }
      if (changeData.phoneNumber !== undefined) {
        user.detail.phoneNumber = changeData.phoneNumber;
      }
      if (changeData.birthDate !== undefined) {
        user.detail.birthDate = new Date(changeData.birthDate);
      }
      if (changeData.address !== undefined) {
        user.detail.address = changeData.address;
      }
      if (changeData.pdfEncryptionPassword !== undefined) {
        user.detail.pdfEncryptionPassword = changeData.pdfEncryptionPassword;
      }

      user.detail.updatedAt = new Date();
      await this.userDetailRepository.save(user.detail);
    } else {
      // Create user detail if it doesn't exist
      const userDetail = this.userDetailRepository.create({
        userId: user.id,
        fullName: changeData.fullName || '',
        fullNameKana: changeData.fullNameKana || null,
        phoneNumber: changeData.phoneNumber || null,
        birthDate: changeData.birthDate ? new Date(changeData.birthDate) : null,
        address: changeData.address || null,
        pdfEncryptionPassword: changeData.pdfEncryptionPassword || null,
      });
      await this.userDetailRepository.save(userDetail);
    }
  }
}

export default new EndUserChangeApprovalService(require('../config/database').AppDataSource);
