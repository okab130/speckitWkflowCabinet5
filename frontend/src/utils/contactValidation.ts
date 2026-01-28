import { PartnerContact } from '../types/changeRequest';

/**
 * Contact Validation Utility
 * Provides validation functions for contact information
 */

/**
 * Validate minimum contacts requirement
 * @param contacts Array of contact information
 * @param minCount Minimum number of contacts required (default: 1)
 * @returns Error message if validation fails, undefined if successful
 */
export const validateMinContacts = (
  contacts: PartnerContact[],
  minCount: number = 1
): string | undefined => {
  if (!contacts || contacts.length < minCount) {
    return `最低${minCount}人以上の連絡先が必要です`;
  }
  return undefined;
};

/**
 * Validate unique emails in contact list
 * @param contacts Array of contact information
 * @returns Error message if validation fails, undefined if successful
 */
export const validateUniqueEmails = (contacts: PartnerContact[]): string | undefined => {
  if (!contacts) return undefined;

  const emails = contacts.map((c) => c.email?.toLowerCase().trim()).filter(Boolean);
  const uniqueEmails = new Set(emails);

  if (emails.length !== uniqueEmails.size) {
    return 'メールアドレスは重複してはいけません';
  }
  return undefined;
};

/**
 * Validate email format
 * @param email Email address to validate
 * @returns Error message if validation fails, undefined if successful
 */
export const validateEmail = (email: string): string | undefined => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return '有効なメールアドレスを入力してください';
  }
  return undefined;
};

/**
 * Validate password policy for end users
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 * @param password Password to validate
 * @returns Error message if validation fails, undefined if successful
 */
export const validatePasswordPolicy = (password: string): string | undefined => {
  if (!password) {
    return 'パスワードは必須です';
  }

  if (password.length < 8) {
    return 'パスワードは8文字以上である必要があります';
  }

  if (!/[A-Z]/.test(password)) {
    return 'パスワードは大文字を含む必要があります';
  }

  if (!/[a-z]/.test(password)) {
    return 'パスワードは小文字を含む必要があります';
  }

  if (!/[0-9]/.test(password)) {
    return 'パスワードは数字を含む必要があります';
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return 'パスワードは特殊文字を含む必要があります';
  }

  return undefined;
};

/**
 * Validate phone number format (Japanese)
 * @param phoneNumber Phone number to validate
 * @returns Error message if validation fails, undefined if successful
 */
export const validatePhoneNumber = (phoneNumber: string): string | undefined => {
  if (!phoneNumber) return undefined;

  // Simple phone number validation for Japanese format
  const phoneRegex = /^(\+81|0)[0-9\-]{9,}$/;
  if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
    return '有効な電話番号を入力してください';
  }
  return undefined;
};

/**
 * Validate birth date
 * @param birthDate Birth date in YYYY-MM-DD format
 * @returns Error message if validation fails, undefined if successful
 */
export const validateBirthDate = (birthDate: string): string | undefined => {
  if (!birthDate) return undefined;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(birthDate)) {
    return '日付はYYYY-MM-DD形式である必要があります';
  }

  const date = new Date(birthDate);
  const today = new Date();

  if (date > today) {
    return '生年月日は今日より前である必要があります';
  }

  // Check if age is at least 18
  const age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    if (age < 18) {
      return '18歳以上である必要があります';
    }
  }

  return undefined;
};

/**
 * Validate required field
 * @param value Value to check
 * @param fieldName Field name for error message
 * @returns Error message if validation fails, undefined if successful
 */
export const validateRequired = (value: any, fieldName: string = '項目'): string | undefined => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${fieldName}は必須です`;
  }
  return undefined;
};

/**
 * Validate all contacts
 * @param contacts Array of contact information
 * @returns Array of error messages, empty array if all valid
 */
export const validateAllContacts = (contacts: PartnerContact[]): string[] => {
  const errors: string[] = [];

  // Check minimum contacts
  const minError = validateMinContacts(contacts, 1);
  if (minError) errors.push(minError);

  // Check unique emails
  const uniqueError = validateUniqueEmails(contacts);
  if (uniqueError) errors.push(uniqueError);

  // Check individual contact fields
  contacts.forEach((contact, index) => {
    if (!contact.name || !contact.name.trim()) {
      errors.push(`連絡先${index + 1}の名前は必須です`);
    }

    const emailError = validateEmail(contact.email);
    if (emailError) {
      errors.push(`連絡先${index + 1}: ${emailError}`);
    }

    if (contact.phoneNumber) {
      const phoneError = validatePhoneNumber(contact.phoneNumber);
      if (phoneError) {
        errors.push(`連絡先${index + 1}: ${phoneError}`);
      }
    }
  });

  return errors;
};
