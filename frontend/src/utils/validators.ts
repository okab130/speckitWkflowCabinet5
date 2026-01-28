/**
 * Frontend validation utilities
 * Client-side validation for forms
 */

/**
 * Email format validation
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Password policy validation
 * Requirements: Min 8 characters, at least one uppercase, one lowercase, one digit
 */
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (!password || password.length < 8) {
    errors.push('パスワードは8文字以上である必要があります');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('パスワードは少なくとも1つの大文字を含む必要があります');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('パスワードは少なくとも1つの小文字を含む必要があります');
  }

  if (!/\d/.test(password)) {
    errors.push('パスワードは少なくとも1つの数字を含む必要があります');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Required field validation
 */
export const validateRequired = (value: any, fieldName: string): string | undefined => {
  if (!value || (typeof value === 'string' && value.trim().length === 0)) {
    return `${fieldName}は必須です`;
  }
  return undefined;
};

/**
 * Password confirmation validation
 */
export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): string | undefined => {
  if (password !== confirmPassword) {
    return 'パスワードが一致しません';
  }
  return undefined;
};

/**
 * Phone number validation (Japanese format)
 */
export const validatePhoneNumber = (phone: string): boolean => {
  // Allow formats: 03-1234-5678, 090-1234-5678, 0312345678, 09012345678
  const phoneRegex = /^0\d{1,4}-?\d{1,4}-?\d{4}$/;
  return phoneRegex.test(phone);
};

/**
 * Date validation (not in future)
 */
export const validateBirthDate = (date: Date): string | undefined => {
  const now = new Date();
  if (date > now) {
    return '生年月日は未来の日付にできません';
  }
  return undefined;
};
