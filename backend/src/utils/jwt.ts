import * as jwt from 'jsonwebtoken';

// JWT payload interface
export interface JwtPayload {
  id: string;  // Add id field for backward compatibility
  userId: string;
  email: string;
  userType: 'admin' | 'internal' | 'partner' | 'enduser';
  partnerId?: string;
  permissions?: string[]; // Cached permissions for performance
  isInternal?: boolean; // Helper flag for internal users
  isAdmin?: boolean; // Helper flag for admin users
}

// JWT secret from environment
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Sign a JWT token with user payload
 * @param payload User information to encode
 * @returns Signed JWT token
 */
export const signToken = (payload: JwtPayload): string => {
  if (!JWT_SECRET || JWT_SECRET === 'default-secret-change-in-production') {
    console.warn('[JWT] WARNING: Using default JWT secret. Set JWT_SECRET in production!');
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as string | number,
    algorithm: 'HS256',
  } as jwt.SignOptions);
};

/**
 * Verify and decode a JWT token
 * @param token JWT token to verify
 * @returns Decoded payload or null if invalid
 */
export const verifyToken = (token: string): JwtPayload | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
    }) as JwtPayload;
    
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      console.warn('[JWT] Token expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      console.warn('[JWT] Invalid token');
    } else {
      console.error('[JWT] Token verification error:', error);
    }
    return null;
  }
};

/**
 * Decode token without verification (for debugging only)
 * @param token JWT token to decode
 * @returns Decoded payload or null
 */
export const decodeToken = (token: string): JwtPayload | null => {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch (error) {
    console.error('[JWT] Token decode error:', error);
    return null;
  }
};

/**
 * Refresh token (generates new token with updated expiration)
 * @param payload User payload
 * @returns New JWT token
 */
export const refreshToken = (payload: JwtPayload): string => {
  // Remove old token metadata
  const { iat, exp, ...cleanPayload } = payload as any;
  return signToken(cleanPayload);
};
