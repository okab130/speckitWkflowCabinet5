import { hashPassword, comparePassword, validatePasswordStrength } from '../../../src/utils/password';

describe('Password Utilities', () => {
  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const password = 'TestPass123';
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'TestPass123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching password', async () => {
      const password = 'TestPass123';
      const hash = await hashPassword(password);
      const result = await comparePassword(password, hash);
      
      expect(result).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = 'TestPass123';
      const hash = await hashPassword(password);
      const result = await comparePassword('WrongPass456', hash);
      
      expect(result).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should pass for valid password with all requirements', () => {
      const result = validatePasswordStrength('ValidPass123');
      
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should fail for password too short', () => {
      const result = validatePasswordStrength('Pass1');
      
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should fail for password without uppercase', () => {
      const result = validatePasswordStrength('password123');
      
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should fail for password without lowercase', () => {
      const result = validatePasswordStrength('PASSWORD123');
      
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should fail for password without digit', () => {
      const result = validatePasswordStrength('PasswordOnly');
      
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
