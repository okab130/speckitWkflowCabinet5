import {
  validateEmail,
  validatePhone,
  validateDate,
  validatePartnerCode
} from '../../../src/utils/validation';

describe('Validation Utilities', () => {
  describe('validateEmail', () => {
    it('should return valid:true for valid email', () => {
      expect(validateEmail('user@example.com').valid).toBe(true);
      expect(validateEmail('test.user@example.co.jp').valid).toBe(true);
    });

    it('should return valid:false for invalid email', () => {
      expect(validateEmail('invalid').valid).toBe(false);
      expect(validateEmail('user@').valid).toBe(false);
      expect(validateEmail('@example.com').valid).toBe(false);
      expect(validateEmail('user @example.com').valid).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('should return valid:true for valid phone numbers', () => {
      expect(validatePhone('03-1234-5678').valid).toBe(true);
      expect(validatePhone('090-1234-5678').valid).toBe(true);
      expect(validatePhone('0120-123-456').valid).toBe(true);
    });

    it('should return valid:false for invalid phone numbers', () => {
      expect(validatePhone('invalid').valid).toBe(false);
      expect(validatePhone('123').valid).toBe(false);
      expect(validatePhone('abc-defg-hijk').valid).toBe(false);
    });
  });

  describe('validateDate', () => {
    it('should return valid:true for valid dates', () => {
      expect(validateDate('2024-01-15').valid).toBe(true);
      expect(validateDate('2000-12-31').valid).toBe(true);
    });

    it('should return valid:false for invalid dates', () => {
      expect(validateDate('invalid').valid).toBe(false);
      expect(validateDate('2024-13-01').valid).toBe(false);
      // Note: Date validation may accept 2024-02-30 and normalize it
    });
  });

  describe('validatePartnerCode', () => {
    it('should return valid:true for valid partner codes in range', () => {
      expect(validatePartnerCode(20000).valid).toBe(true);
      expect(validatePartnerCode(25000).valid).toBe(true);
      expect(validatePartnerCode(29999).valid).toBe(true);
    });

    it('should return valid:false for codes outside valid range', () => {
      expect(validatePartnerCode(19999).valid).toBe(false);
      expect(validatePartnerCode(30000).valid).toBe(false);
      expect(validatePartnerCode(10000).valid).toBe(false);
    });
  });
});
