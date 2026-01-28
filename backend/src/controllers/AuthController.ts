import { Request, Response } from 'express';
import { body } from 'express-validator';
import { AuthService } from '../services/AuthService';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validator';

const authService = new AuthService();

/**
 * Validation rules for login
 */
export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * POST /api/auth/login
 * Login user with email and password
 */
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  // Authenticate user
  const { token, user } = await authService.login(email, password);

  // Set httpOnly cookie
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  });

  // Return user info
  res.json({
    success: true,
    message: 'Login successful',
    user,
  });
});

/**
 * POST /api/auth/logout
 * Logout user (clear cookie)
 */
export const logout = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  await authService.logout();

  // Clear cookie
  res.clearCookie('token');

  res.json({
    success: true,
    message: 'Logout successful',
  });
});

/**
 * GET /api/auth/me
 * Get current user info
 */
export const getCurrentUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const user = await authService.getCurrentUser(req.user.userId);

    res.json({
      user,
    });
  }
);

// Export controller with validation
export const AuthController = {
  login: [validate(loginValidation), login],
  logout,
  getCurrentUser,
};
