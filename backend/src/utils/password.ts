import * as bcrypt from 'bcrypt';

// Bcrypt salt rounds (higher = more secure but slower)
const SALT_ROUNDS = 10;

/**
 * Hash a plain text password using bcrypt
 * @param password Plain text password
 * @returns Hashed password
 */
export const hashPassword = async (password: string): Promise<string> => {
  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash;
  } catch (error) {
    console.error('[Password] Hashing error:', error);
    throw new Error('Failed to hash password');
  }
};

/**
 * Compare a plain text password with a hashed password
 * @param password Plain text password
 * @param hash Hashed password to compare against
 * @returns True if passwords match, false otherwise
 */
export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  try {
    const isMatch = await bcrypt.compare(password, hash);
    return isMatch;
  } catch (error) {
    console.error('[Password] Comparison error:', error);
    throw new Error('Failed to compare password');
  }
};

/**
 * Validate password strength (called before hashing)
 * @param password Plain text password to validate
 * @returns Validation result with success flag and error message
 */
export const validatePasswordStrength = (
  password: string
): { valid: boolean; error?: string } => {
  if (!password || password.length < 8) {
    return {
      valid: false,
      error: 'Password must be at least 8 characters long',
    };
  }

  // Check for uppercase letter
  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      error: 'Password must contain at least one uppercase letter',
    };
  }

  // Check for lowercase letter
  if (!/[a-z]/.test(password)) {
    return {
      valid: false,
      error: 'Password must contain at least one lowercase letter',
    };
  }

  // Check for digit
  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      error: 'Password must contain at least one digit',
    };
  }

  return { valid: true };
};
