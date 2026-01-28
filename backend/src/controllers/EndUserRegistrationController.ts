import { Request, Response } from 'express';
import { body } from 'express-validator';
import { getDataSource } from '../config/database';
import { EndUserRegistrationService } from '../services/EndUserRegistrationService';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validator';

/**
 * Validation rules for end user registration
 */
export const endUserRegistrationValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('birthDate')
    .notEmpty()
    .withMessage('Birth date is required')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('address').optional().trim(),
  body('pdfEncryptionPassword')
    .notEmpty()
    .withMessage('PDF encryption password is required')
    .isLength({ min: 8 })
    .withMessage('PDF encryption password must be at least 8 characters'),
];

/**
 * POST /api/users/register/enduser
 * Submit end user registration request (public)
 */
export const submitEndUserRegistration = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const dataSource = getDataSource();
    const service = new EndUserRegistrationService(dataSource);

    const { email, password, fullName, birthDate, address, pdfEncryptionPassword } = req.body;

    const request = await service.submitRegistration({
      email,
      password,
      fullName,
      birthDate: new Date(birthDate),
      address,
      pdfEncryptionPassword,
    });

    res.status(201).json({
      message: 'End user registration submitted successfully',
      data: {
        id: request.id,
        email: request.email,
        fullName: request.fullName,
        status: request.status,
        requestedAt: request.requestedAt,
      },
    });
  }
);

/**
 * GET /api/users/pending-registrations?type=enduser
 * List pending end user registrations (admin only)
 */
export const getPendingEndUserRegistrations = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const dataSource = getDataSource();
    const service = new EndUserRegistrationService(dataSource);

    const requests = await service.getPendingRegistrations();

    res.json({
      requests: requests.map((r) => ({
        id: r.id,
        email: r.email,
        fullName: r.fullName,
        birthDate: r.birthDate,
        address: r.address,
        status: r.status,
        requestedAt: r.requestedAt,
      })),
      count: requests.length,
    });
  }
);

// Export controller with validation
export const EndUserRegistrationController = {
  submitEndUserRegistration: [
    validate(endUserRegistrationValidation),
    submitEndUserRegistration,
  ],
  getPendingEndUserRegistrations,
};
