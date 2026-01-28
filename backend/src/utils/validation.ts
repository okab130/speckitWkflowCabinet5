/**
 * Validation utilities for user input
 */

/**
 * Validate email format
 * @param email Email address to validate
 * @returns Validation result
 */
export const validateEmail = (email: string): { valid: boolean; error?: string } => {
  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email is required' };
  }

  // RFC 5322 simplified email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  // Additional checks
  if (email.length > 254) {
    return { valid: false, error: 'Email is too long (max 254 characters)' };
  }

  const [localPart] = email.split('@');
  if (localPart.length > 64) {
    return { valid: false, error: 'Email local part is too long (max 64 characters)' };
  }

  return { valid: true };
};

/**
 * Validate password policy: 8+ chars, uppercase, lowercase, digit
 * @param password Password to validate
 * @returns Validation result
 */
export const validatePassword = (
  password: string
): { valid: boolean; error?: string } => {
  if (!password || password.length === 0) {
    return { valid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long' };
  }

  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' };
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' };
  }

  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one digit' };
  }

  return { valid: true };
};

/**
 * Validate required string field
 * @param value Value to validate
 * @param fieldName Field name for error message
 * @param minLength Minimum length (default: 1)
 * @param maxLength Maximum length (optional)
 * @returns Validation result
 */
export const validateRequired = (
  value: string | undefined | null,
  fieldName: string,
  minLength = 1,
  maxLength?: number
): { valid: boolean; error?: string } => {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: `${fieldName} is required` };
  }

  if (value.trim().length < minLength) {
    return {
      valid: false,
      error: `${fieldName} must be at least ${minLength} characters`,
    };
  }

  if (maxLength && value.length > maxLength) {
    return {
      valid: false,
      error: `${fieldName} must be at most ${maxLength} characters`,
    };
  }

  return { valid: true };
};

/**
 * Validate phone number (Japanese format)
 * @param phone Phone number to validate
 * @returns Validation result
 */
export const validatePhone = (
  phone: string | undefined | null
): { valid: boolean; error?: string } => {
  if (!phone) {
    return { valid: true }; // Phone is optional
  }

  // Japanese phone format: 0X-XXXX-XXXX or 0XX-XXX-XXXX
  const phoneRegex = /^0\d{1,4}-?\d{1,4}-?\d{4}$/;

  if (!phoneRegex.test(phone.replace(/-/g, ''))) {
    return { valid: false, error: 'Invalid phone number format' };
  }

  return { valid: true };
};

/**
 * Validate date format (ISO 8601: YYYY-MM-DD)
 * @param date Date string to validate
 * @returns Validation result
 */
export const validateDate = (
  date: string | undefined | null
): { valid: boolean; error?: string } => {
  if (!date) {
    return { valid: true }; // Date is optional in some contexts
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  if (!dateRegex.test(date)) {
    return { valid: false, error: 'Invalid date format (use YYYY-MM-DD)' };
  }

  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    return { valid: false, error: 'Invalid date value' };
  }

  return { valid: true };
};

/**
 * Validate partner code range (20000-29999)
 * @param code Partner code to validate
 * @returns Validation result
 */
export const validatePartnerCode = (
  code: number
): { valid: boolean; error?: string } => {
  if (code < 20000 || code > 29999) {
    return {
      valid: false,
      error: 'Partner code must be between 20000 and 29999',
    };
  }

  return { valid: true };
};

/**
 * Sanitize filename (remove special characters)
 * @param filename Original filename
 * @returns Sanitized filename
 */
export const sanitizeFilename = (filename: string): string => {
  // Remove path separators and special characters
  return filename
    .replace(/[\/\\:*?"<>|]/g, '_')
    .replace(/\s+/g, '_')
    .trim();
};
