import { DataSource, Repository } from 'typeorm';
import { EndUserRegistrationRequest } from '../models/EndUserRegistrationRequest';
import { RegistrationRequestStatus } from '../models/enums';
import { User } from '../models/User';
import { hashPassword } from '../utils/password';
import { validateEmail, validatePassword } from '../utils/validation';

/**
 * End User Registration Service
 * Handles end user registration submission and validation
 */
export class EndUserRegistrationService {
  private requestRepository: Repository<EndUserRegistrationRequest>;
  private userRepository: Repository<User>;

  // @ts-ignore - Used for dependency injection in constructor
  constructor(private dataSource: DataSource) {
    this.requestRepository = dataSource.getRepository(EndUserRegistrationRequest);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Submit end user registration request
   */
  async submitRegistration(data: {
    email: string;
    password: string;
    fullName: string;
    birthDate: Date;
    address?: string;
    pdfEncryptionPassword: string;
  }): Promise<EndUserRegistrationRequest> {
    // Validate email
    if (!validateEmail(data.email)) {
      throw new Error('Invalid email format');
    }

    // Check email uniqueness against existing users
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Check email uniqueness against pending requests
    const existingRequest = await this.requestRepository.findOne({
      where: { email: data.email },
    });
    if (existingRequest && existingRequest.status === RegistrationRequestStatus.PENDING) {
      throw new Error('Email already in pending registration');
    }

    // Validate password
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.valid) {
      throw new Error(`Invalid password: ${passwordValidation.error}`);
    }

    // Validate PDF encryption password
    const pdfPasswordValidation = validatePassword(data.pdfEncryptionPassword);
    if (!pdfPasswordValidation.valid) {
      throw new Error(`Invalid PDF encryption password: ${pdfPasswordValidation.error}`);
    }

    // Validate full name
    if (!data.fullName || data.fullName.trim().length === 0) {
      throw new Error('Full name is required');
    }

    // Validate birth date
    if (!data.birthDate) {
      throw new Error('Birth date is required');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create registration request
    const request = this.requestRepository.create({
      email: data.email,
      passwordHash,
      fullName: data.fullName,
      birthDate: data.birthDate,
      address: data.address,
      pdfEncryptionPassword: data.pdfEncryptionPassword,
      status: RegistrationRequestStatus.PENDING,
    });

    await this.requestRepository.save(request);

    console.log(`[EndUserRegistrationService] New registration request submitted: ${data.email}`);

    return request;
  }

  /**
   * Get pending end user registrations
   */
  async getPendingRegistrations(): Promise<EndUserRegistrationRequest[]> {
    return this.requestRepository.find({
      where: { status: RegistrationRequestStatus.PENDING },
      order: { requestedAt: 'DESC' },
    });
  }

  /**
   * Get registration by ID
   */
  async getRegistrationById(id: string): Promise<EndUserRegistrationRequest | null> {
    return this.requestRepository.findOne({ where: { id } });
  }
}
