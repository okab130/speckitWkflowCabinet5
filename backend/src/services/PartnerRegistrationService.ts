import { DataSource, Repository } from 'typeorm';
import { PartnerRegistrationRequest } from '../models/PartnerRegistrationRequest';
import { RegistrationRequestStatus } from '../models/enums';
import { User } from '../models/User';
import { hashPassword } from '../utils/password';
import { validateEmail, validatePassword } from '../utils/validation';

/**
 * Partner Registration Service
 * Handles partner registration submission and validation
 */
export class PartnerRegistrationService {
  private requestRepository: Repository<PartnerRegistrationRequest>;
  private userRepository: Repository<User>;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.requestRepository = dataSource.getRepository(PartnerRegistrationRequest);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Submit partner registration request
   */
  async submitRegistration(data: {
    companyName: string;
    companyAddress: string;
    pdfEncryptionPassword: string;
    contacts: Array<{
      name: string;
      email: string;
      password: string;
    }>;
  }): Promise<PartnerRegistrationRequest> {
    // Validate number of contacts (1-3)
    if (!data.contacts || data.contacts.length < 1 || data.contacts.length > 3) {
      throw new Error('Partner registration must have 1-3 contact persons');
    }

    // Validate all contact emails
    for (const contact of data.contacts) {
      if (!validateEmail(contact.email)) {
        throw new Error(`Invalid email format: ${contact.email}`);
      }

      // Check email uniqueness against existing users
      const existingUser = await this.userRepository.findOne({
        where: { email: contact.email },
      });
      if (existingUser) {
        throw new Error(`Email already registered: ${contact.email}`);
      }

      // Check email uniqueness against pending requests
      const existingRequest = await this.requestRepository.findOne({
        where: [
          { contact1Email: contact.email },
          { contact2Email: contact.email },
          { contact3Email: contact.email },
        ],
      });
      if (existingRequest && existingRequest.status === RegistrationRequestStatus.PENDING) {
        throw new Error(`Email already in pending registration: ${contact.email}`);
      }

      // Validate password
      const passwordValidation = validatePassword(contact.password);
      if (!passwordValidation.valid) {
        throw new Error(`Invalid password for ${contact.email}: ${passwordValidation.error}`);
      }
    }

    // Validate PDF encryption password
    const pdfPasswordValidation = validatePassword(data.pdfEncryptionPassword);
    if (!pdfPasswordValidation.valid) {
      throw new Error(`Invalid PDF encryption password: ${pdfPasswordValidation.error}`);
    }

    // Hash passwords
    const contact1PasswordHash = await hashPassword(data.contacts[0].password);
    const contact2PasswordHash = data.contacts[1] ? await hashPassword(data.contacts[1].password) : undefined;
    const contact3PasswordHash = data.contacts[2] ? await hashPassword(data.contacts[2].password) : undefined;

    // Create registration request
    const request = this.requestRepository.create({
      companyName: data.companyName,
      companyAddress: data.companyAddress,
      pdfEncryptionPassword: data.pdfEncryptionPassword,
      contact1Name: data.contacts[0].name,
      contact1Email: data.contacts[0].email,
      contact1PasswordHash,
      contact2Name: data.contacts[1]?.name,
      contact2Email: data.contacts[1]?.email,
      contact2PasswordHash,
      contact3Name: data.contacts[2]?.name,
      contact3Email: data.contacts[2]?.email,
      contact3PasswordHash,
      status: RegistrationRequestStatus.PENDING,
    });

    await this.requestRepository.save(request);

    console.log(`[PartnerRegistrationService] New registration request submitted: ${data.companyName}`);

    return request;
  }

  /**
   * Get pending partner registrations
   */
  async getPendingRegistrations(): Promise<PartnerRegistrationRequest[]> {
    return this.requestRepository.find({
      where: { status: RegistrationRequestStatus.PENDING },
      order: { requestedAt: 'DESC' },
    });
  }

  /**
   * Get registration by ID
   */
  async getRegistrationById(id: string): Promise<PartnerRegistrationRequest | null> {
    return this.requestRepository.findOne({ where: { id } });
  }
}
