import { DataSource, Repository } from 'typeorm';
import { Partner } from '../models/Partner';
import { PartnerRegistrationRequest } from '../models/PartnerRegistrationRequest';
import { RegistrationRequestStatus } from '../models/enums';
import { User, UserType } from '../models/User';
import { FolderService } from './FolderService';
import { FolderType } from '../models/CabinetFolder';

/**
 * Partner Approval Service
 * Handles partner registration approval workflow
 */
export class PartnerApprovalService {
  private partnerRepository: Repository<Partner>;
  private requestRepository: Repository<PartnerRegistrationRequest>;
  private userRepository: Repository<User>;

  constructor(private dataSource: DataSource) {
    this.partnerRepository = dataSource.getRepository(Partner);
    this.requestRepository = dataSource.getRepository(PartnerRegistrationRequest);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Generate next partner code (20000-29999) using PostgreSQL SEQUENCE
   */
  private async generatePartnerCode(): Promise<number> {
    // Create sequence if not exists
    await this.dataSource.query(`
      CREATE SEQUENCE IF NOT EXISTS partner_code_seq
      START WITH 20000
      INCREMENT BY 1
      MINVALUE 20000
      MAXVALUE 29999
      CYCLE;
    `);

    // Get next value
    const result = await this.dataSource.query(`SELECT nextval('partner_code_seq') as code`);
    const code = parseInt(result[0].code, 10);

    // Check if code is in valid range
    if (code < 20000 || code > 29999) {
      throw new Error('Partner code range exhausted (20000-29999)');
    }

    // Check for collision
    const existing = await this.partnerRepository.findOne({ where: { code } });
    if (existing) {
      // Try next code
      return this.generatePartnerCode();
    }

    return code;
  }

  /**
   * Approve partner registration
   * Creates Partner, User accounts, and folder
   */
  async approveRegistration(requestId: string, adminUserId: string): Promise<Partner> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let partner: Partner | null = null;

    try {
      // Get registration request
      const request = await this.requestRepository.findOne({
        where: { id: requestId },
      });

      if (!request) {
        throw new Error('Registration request not found');
      }

      if (request.status !== RegistrationRequestStatus.PENDING) {
        throw new Error(`Registration request is already ${request.status}`);
      }

      // Generate partner code
      const code = await this.generatePartnerCode();

      // Create Partner
      partner = this.partnerRepository.create({
        code,
        name: request.companyName,
        address: request.companyAddress,
        folderName: code.toString(),
        pdfEncryptionPassword: request.pdfEncryptionPassword,
        isActive: true,
        approvedAt: new Date(),
        approvedBy: adminUserId,
      });

      await queryRunner.manager.save(partner);

      // Create User accounts for contacts
      const contacts: Array<{ name: string; email: string; passwordHash: string }> = [
        { name: request.contact1Name, email: request.contact1Email, passwordHash: request.contact1PasswordHash },
      ];

      if (request.contact2Email) {
        contacts.push({
          name: request.contact2Name!,
          email: request.contact2Email,
          passwordHash: request.contact2PasswordHash!,
        });
      }

      if (request.contact3Email) {
        contacts.push({
          name: request.contact3Name!,
          email: request.contact3Email,
          passwordHash: request.contact3PasswordHash!,
        });
      }

      for (const contact of contacts) {
        const user = this.userRepository.create({
          email: contact.email,
          passwordHash: contact.passwordHash,
          userType: UserType.PARTNER,
          partnerId: partner.id,
          isActive: true,
        });

        await queryRunner.manager.save(user);

        console.log(`[PartnerApprovalService] Created partner user: ${contact.email}`);
      }

      // Update registration request status
      request.status = RegistrationRequestStatus.APPROVED;
      request.processedAt = new Date();
      request.processedBy = adminUserId;
      request.partnerId = partner.id;

      await queryRunner.manager.save(request);

      // Commit transaction
      await queryRunner.commitTransaction();

      // Create partner folder (after transaction commit so partner exists)
      try {
        const folderService = new FolderService(this.dataSource);
        await folderService.createFolder({
          name: code.toString(),
          parentId: null,
          folderType: FolderType.PARTNER,
          partnerId: partner.id,
          userId: null,
          createdBy: adminUserId,
        });
        console.log(`[PartnerApprovalService] Created partner folder: /partner/${code}`);
      } catch (folderError) {
        console.error('[PartnerApprovalService] Failed to create folder, but partner is approved:', folderError);
        // Note: Partner is still approved even if folder creation fails
      }

      // Log email notification (console output for pilot)
      console.log(`
========================================
[EMAIL NOTIFICATION]
To: ${request.contact1Email}${request.contact2Email ? `, ${request.contact2Email}` : ''}${request.contact3Email ? `, ${request.contact3Email}` : ''}
Subject: 【承認】取引先登録が承認されました

${request.companyName} 様

取引先登録が承認されました。

取引先コード: ${code}
キャビネットフォルダ: /partner/${code}

以下の情報でログインしてください：
メールアドレス: 登録時のメールアドレス
パスワード: 登録時のパスワード

ログインURL: http://localhost:3000/login

よろしくお願いいたします。
========================================
      `);

      console.log(`[PartnerApprovalService] Partner approved: ${partner.name} (code: ${code})`);

      return partner;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('[PartnerApprovalService] Approval failed:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Reject partner registration
   */
  async rejectRegistration(requestId: string, adminUserId: string, reason: string): Promise<void> {
    const request = await this.requestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new Error('Registration request not found');
    }

    if (request.status !== RegistrationRequestStatus.PENDING) {
      throw new Error(`Registration request is already ${request.status}`);
    }

    // Update status
    request.status = RegistrationRequestStatus.REJECTED;
    request.rejectionReason = reason;
    request.processedAt = new Date();
    request.processedBy = adminUserId;

    await this.requestRepository.save(request);

    // Log email notification (console output for pilot)
    console.log(`
========================================
[EMAIL NOTIFICATION]
To: ${request.contact1Email}
Subject: 【却下】取引先登録が却下されました

${request.companyName} 様

申し訳ございませんが、取引先登録が却下されました。

却下理由:
${reason}

ご不明な点がございましたら、管理者にお問い合わせください。
========================================
    `);

    console.log(`[PartnerApprovalService] Partner rejected: ${request.companyName}`);
  }
}
