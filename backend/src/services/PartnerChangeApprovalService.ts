import { DataSource } from 'typeorm';
import { PartnerChangeRequest, PartnerChangeType, ChangeRequestStatus } from '../models/PartnerChangeRequest';
import { Partner } from '../models/Partner';
import { User } from '../models/User';
import { UserDetail } from '../models/UserDetail';
import bcrypt from 'bcrypt';

/**
 * PartnerChangeApprovalService
 * Handles approval and rejection of partner change requests
 */
export class PartnerChangeApprovalService {
  private changeRequestRepository;
  private partnerRepository;
  private userRepository;
  private userDetailRepository;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.changeRequestRepository = dataSource.getRepository(PartnerChangeRequest);
    this.partnerRepository = dataSource.getRepository(Partner);
    this.userRepository = dataSource.getRepository(User);
    this.userDetailRepository = dataSource.getRepository(UserDetail);
  }

  /**
   * Get details of a specific change request
   */
  async getChangeRequestDetails(id: string): Promise<PartnerChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['partner'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    return changeRequest;
  }

  /**
   * Cancel a pending change request
   */
  async cancelChangeRequest(id: string, cancelledBy: string): Promise<PartnerChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['partner'],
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
    console.log('📧 Email: Partner change request cancelled');
    console.log(`To: ${changeRequest.partner.name}`);
    console.log(`Change Type: ${changeRequest.changeType}`);
    console.log(`Cancelled by: ${cancelledBy}`);
    console.log(`Cancelled at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Approve a partner change request
   */
  async approveChangeRequest(id: string, processedBy: string): Promise<PartnerChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['partner'],
    });

    if (!changeRequest) {
      throw new Error('Change request not found');
    }

    if (changeRequest.status !== ChangeRequestStatus.PENDING) {
      throw new Error('Change request has already been processed');
    }

    // Apply changes based on type
    await this.applyChanges(changeRequest);

    // Update change request status
    changeRequest.status = ChangeRequestStatus.APPROVED;
    changeRequest.processedAt = new Date();
    changeRequest.processedBy = processedBy;

    const result = await this.changeRequestRepository.save(changeRequest);

    // Log to console (pilot phase email simulation)
    console.log('📧 Email: Partner change request approved');
    console.log(`To: ${changeRequest.partner.name}`);
    console.log(`Change Type: ${changeRequest.changeType}`);
    console.log(`Processed by: ${processedBy}`);
    console.log(`Processed at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Reject a partner change request
   */
  async rejectChangeRequest(
    id: string,
    processedBy: string,
    rejectionReason: string
  ): Promise<PartnerChangeRequest> {
    const changeRequest = await this.changeRequestRepository.findOne({
      where: { id },
      relations: ['partner'],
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
    console.log('📧 Email: Partner change request rejected');
    console.log(`To: ${changeRequest.partner.name}`);
    console.log(`Change Type: ${changeRequest.changeType}`);
    console.log(`Reason: ${rejectionReason}`);
    console.log(`Processed by: ${processedBy}`);
    console.log(`Processed at: ${new Date().toISOString()}`);

    return result;
  }

  /**
   * Apply approved changes to partner and related entities
   */
  private async applyChanges(changeRequest: PartnerChangeRequest): Promise<void> {
    const { changeType, changeData, partnerId } = changeRequest;

    switch (changeType) {
      case PartnerChangeType.INFO_UPDATE:
        await this.applyInfoUpdate(partnerId, changeData);
        break;

      case PartnerChangeType.CONTACT_ADD:
        await this.applyContactAdd(partnerId, changeData);
        break;

      case PartnerChangeType.CONTACT_UPDATE:
        await this.applyContactUpdate(changeData);
        break;

      case PartnerChangeType.CONTACT_DELETE:
        await this.applyContactDelete(changeData);
        break;

      default:
        throw new Error('Invalid change type');
    }
  }

  /**
   * Apply partner information update
   */
  private async applyInfoUpdate(partnerId: string, changeData: Record<string, any>): Promise<void> {
    const partner = await this.partnerRepository.findOne({ where: { id: partnerId } });
    if (!partner) {
      throw new Error('Partner not found');
    }

    if (changeData.name) {
      partner.name = changeData.name;
    }
    if (changeData.address) {
      partner.address = changeData.address;
    }
    if (changeData.pdfEncryptionPassword) {
      partner.pdfEncryptionPassword = changeData.pdfEncryptionPassword;
    }

    await this.partnerRepository.save(partner);
  }

  /**
   * Add new contact to partner
   */
  private async applyContactAdd(partnerId: string, changeData: Record<string, any>): Promise<void> {
    const hashedPassword = await bcrypt.hash(changeData.password, 10);

    // Create user
    const user = this.userRepository.create({
      email: changeData.email,
      passwordHash: hashedPassword,
      userType: 'partner_user' as any,
      partnerId,
      isActive: true,
    });
    const savedUser = await this.userRepository.save(user);

    // Create user detail
    const userDetail = this.userDetailRepository.create({
      userId: savedUser.id,
      fullName: changeData.fullName,
      fullNameKana: changeData.fullNameKana || null,
      phoneNumber: changeData.phoneNumber,
      birthDate: changeData.birthDate ? new Date(changeData.birthDate) : null,
      address: changeData.address || null,
      pdfEncryptionPassword: changeData.pdfEncryptionPassword || null,
    });
    await this.userDetailRepository.save(userDetail);
  }

  /**
   * Update existing contact
   */
  private async applyContactUpdate(changeData: Record<string, any>): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: changeData.contactId },
      relations: ['detail'],
    });

    if (!user) {
      throw new Error('Contact not found');
    }

    // Update user email if changed
    if (changeData.email && changeData.email !== user.email) {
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
      if (changeData.fullName) user.detail.fullName = changeData.fullName;
      if (changeData.fullNameKana) user.detail.fullNameKana = changeData.fullNameKana;
      if (changeData.phoneNumber) user.detail.phoneNumber = changeData.phoneNumber;
      if (changeData.birthDate) user.detail.birthDate = new Date(changeData.birthDate);
      if (changeData.address) user.detail.address = changeData.address;
      if (changeData.pdfEncryptionPassword) {
        user.detail.pdfEncryptionPassword = changeData.pdfEncryptionPassword;
      }

      await this.userDetailRepository.save(user.detail);
    }
  }

  /**
   * Delete contact from partner
   */
  private async applyContactDelete(changeData: Record<string, any>): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: changeData.contactId },
    });

    if (!user) {
      throw new Error('Contact not found');
    }

    // Soft delete by deactivating
    user.isActive = false;
    await this.userRepository.save(user);
  }
}

export default new PartnerChangeApprovalService(require('../config/database').AppDataSource);
