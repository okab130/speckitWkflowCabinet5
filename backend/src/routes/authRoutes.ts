import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', AuthController.login);

/**
 * POST /api/auth/logout
 * Logout user
 */
router.post('/logout', authenticate, AuthController.logout);

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', authenticate, AuthController.getCurrentUser);

export default router;
