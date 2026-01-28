import { Request, Response } from 'express';
import { body } from 'express-validator';
import { getDataSource } from '../config/database';
import { PartnerRegistrationService } from '../services/PartnerRegistrationService';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validator';

/**
 * Validation rules for partner registration
 */
export const partnerRegistrationValidation = [
  body('companyName').trim().notEmpty().withMessage('Company name is required'),
  body('companyAddress').trim().notEmpty().withMessage('Company address is required'),
  body('pdfEncryptionPassword')
    .notEmpty()
    .withMessage('PDF encryption password is required')
    .isLength({ min: 8 })
    .withMessage('PDF encryption password must be at least 8 characters'),
  body('contacts')
    .isArray({ min: 1, max: 3 })
    .withMessage('Partner registration must have 1-3 contact persons'),
  body('contacts.*.name').trim().notEmpty().withMessage('Contact name is required'),
  body('contacts.*.email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('contacts.*.password')
    .notEmpty()
    .withMessage('Contact password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

/**
 * POST /api/users/register/partner
 * Submit partner registration request (public)
 */
export const submitPartnerRegistration = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const dataSource = getDataSource();
    const service = new PartnerRegistrationService(dataSource);

    const { companyName, companyAddress, pdfEncryptionPassword, contacts } = req.body;

    const request = await service.submitRegistration({
      companyName,
      companyAddress,
      pdfEncryptionPassword,
      contacts,
    });

    res.status(201).json({
      message: 'Partner registration submitted successfully',
      data: {
        id: request.id,
        companyName: request.companyName,
        status: request.status,
        requestedAt: request.requestedAt,
      },
    });
  }
);

/**
 * GET /api/users/pending-registrations?type=partner
 * List pending partner registrations (admin only)
 */
export const getPendingPartnerRegistrations = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const dataSource = getDataSource();
    const service = new PartnerRegistrationService(dataSource);

    const requests = await service.getPendingRegistrations();

    res.json({
      requests: requests.map((r) => ({
        id: r.id,
        companyName: r.companyName,
        companyAddress: r.companyAddress,
        contact1Name: r.contact1Name,
        contact1Email: r.contact1Email,
        contact2Name: r.contact2Name,
        contact2Email: r.contact2Email,
        contact3Name: r.contact3Name,
        contact3Email: r.contact3Email,
        status: r.status,
        requestedAt: r.requestedAt,
      })),
      count: requests.length,
    });
  }
);

// Export controller with validation
export const PartnerRegistrationController = {
  submitPartnerRegistration: [
    validate(partnerRegistrationValidation),
    submitPartnerRegistration,
  ],
  getPendingPartnerRegistrations,
};
