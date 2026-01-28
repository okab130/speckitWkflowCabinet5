import { DataSource, Repository } from 'typeorm';
import { EndUserRegistrationRequest } from '../models/EndUserRegistrationRequest';
import { RegistrationRequestStatus } from '../models/enums';
import { User, UserType } from '../models/User';
import { UserDetail } from '../models/UserDetail';
import { FolderService } from './FolderService';
import { FolderType } from '../models/CabinetFolder';

/**
 * End User Approval Service
 * Handles end user registration approval workflow
 */
export class EndUserApprovalService {
  private requestRepository: Repository<EndUserRegistrationRequest>;
  private userRepository: Repository<User>;
  private userDetailRepository: Repository<UserDetail>;

  constructor(private dataSource: DataSource) {
    this.requestRepository = dataSource.getRepository(EndUserRegistrationRequest);
    this.userRepository = dataSource.getRepository(User);
    this.userDetailRepository = dataSource.getRepository(UserDetail);
  }

  /**
   * Approve end user registration
   * Creates User, UserDetail, and folder
   */
  async approveRegistration(requestId: string, adminUserId: string): Promise<User> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let user: User | null = null;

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

      // Create User
      user = this.userRepository.create({
        email: request.email,
        passwordHash: request.passwordHash,
        userType: UserType.ENDUSER,
        isActive: true,
      });

      await queryRunner.manager.save(user);

      // Create UserDetail
      const userDetail = this.userDetailRepository.create({
        userId: user.id,
        fullName: request.fullName,
        birthDate: request.birthDate,
        address: request.address,
        pdfEncryptionPassword: request.pdfEncryptionPassword,
      });

      await queryRunner.manager.save(userDetail);

      // Update registration request status
      request.status = RegistrationRequestStatus.APPROVED;
      request.processedAt = new Date();
      request.processedBy = adminUserId;
      request.userId = user.id;

      await queryRunner.manager.save(request);

      // Commit transaction
      await queryRunner.commitTransaction();

      // Create enduser folder (after transaction commit so user exists)
      try {
        const folderService = new FolderService(this.dataSource);
        await folderService.createFolder({
          name: user.email,
          parentId: null,
          folderType: FolderType.ENDUSER,
          partnerId: null,
          userId: user.id,
          createdBy: adminUserId,
        });
        console.log(`[EndUserApprovalService] Created enduser folder: /enduser/${user.email}`);
      } catch (folderError) {
        console.error('[EndUserApprovalService] Failed to create folder, but user is approved:', folderError);
        // Note: User is still approved even if folder creation fails
      }

      // Log email notification (console output for pilot)
      console.log(`
========================================
[EMAIL NOTIFICATION]
To: ${request.email}
Subject: 【承認】利用者登録が承認されました

${request.fullName} 様

利用者登録が承認されました。

以下の情報でログインしてください：
メールアドレス: ${request.email}
パスワード: 登録時のパスワード

ログインURL: http://localhost:3000/login

個人キャビネットフォルダ: /enduser/${request.email}

よろしくお願いいたします。
========================================
      `);

      console.log(`[EndUserApprovalService] End user approved: ${user.email}`);

      return user;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('[EndUserApprovalService] Approval failed:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Reject end user registration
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
To: ${request.email}
Subject: 【却下】利用者登録が却下されました

${request.fullName} 様

申し訳ございませんが、利用者登録が却下されました。

却下理由:
${reason}

ご不明な点がございましたら、管理者にお問い合わせください。
========================================
    `);

    console.log(`[EndUserApprovalService] End user rejected: ${request.email}`);
  }
}
