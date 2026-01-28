import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { comparePassword } from '../utils/password';
import { signToken, JwtPayload } from '../utils/jwt';
import { AuthenticationError } from '../middleware/errorHandler';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Login user with email and password
   * @param email User email
   * @param password Plain text password
   * @returns JWT token and user info
   */
  async login(
    email: string,
    password: string
  ): Promise<{ token: string; user: Partial<User> }> {
    // Find user by email
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
      select: ['id', 'email', 'passwordHash', 'userType', 'isActive', 'partnerId'],
    });

    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AuthenticationError('Account is disabled');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Update last login
    user.lastLogin = new Date();
    await this.userRepository.save(user);

    // Create JWT payload
    const payload: JwtPayload = {
      id: user.id,
      userId: user.id,
      email: user.email,
      userType: user.userType,
      partnerId: user.partnerId || undefined,
      permissions: [], // Will be populated with actual permissions in later phases
    };

    // Generate token
    const token = signToken(payload);

    // Return token and user info (excluding password)
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        partnerId: user.partnerId,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
      },
    };
  }

  /**
   * Get current user info from JWT payload
   * @param userId User ID from JWT
   * @returns User info
   */
  async getCurrentUser(userId: string): Promise<Partial<User>> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'email', 'userType', 'isActive', 'partnerId', 'lastLogin', 'createdAt'],
    });

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is disabled');
    }

    return {
      id: user.id,
      email: user.email,
      userType: user.userType,
      partnerId: user.partnerId,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };
  }

  /**
   * Logout (mainly for cleanup, token invalidation happens client-side)
   */
  async logout(): Promise<void> {
    // In production, you might want to add token to blacklist here
    // For now, logout is handled by clearing the cookie client-side
    return Promise.resolve();
  }
}
