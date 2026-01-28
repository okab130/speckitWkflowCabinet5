import { PDFDocument } from 'pdf-lib';
import * as CryptoJS from 'crypto-js';

/**
 * PDF Encryption Service
 * Handles PDF encryption using pdf-lib and crypto-js
 */
export class PDFEncryptionService {
  /**
   * Encrypt PDF with password protection
   * If the file is not a PDF, returns original data with a warning
   */
  async encryptPDF(binaryData: Buffer, password: string): Promise<Buffer> {
    try {
      // Verify this is a PDF by checking magic bytes
      if (!this.isPDF(binaryData)) {
        console.warn('[PDFEncryptionService] File is not a PDF, returning original data');
        return binaryData;
      }

      // Verify PDF can be loaded
      await PDFDocument.load(binaryData);

      // pdf-lib doesn't directly support password encryption
      // Instead, we'll use crypto-js to encrypt the entire PDF
      const encrypted = this.encryptWithAES(binaryData, password);

      console.log('[PDFEncryptionService] PDF encrypted successfully');

      return encrypted;
    } catch (error) {
      console.error('[PDFEncryptionService] Error encrypting PDF:', error);
      throw new Error('Failed to encrypt PDF');
    }
  }

  /**
   * Check if file is a PDF by examining magic bytes
   */
  private isPDF(binaryData: Buffer): boolean {
    // PDF files start with %PDF
    if (binaryData.length < 4) {
      return false;
    }

    const header = binaryData.slice(0, 4).toString('utf-8');
    return header === '%PDF';
  }

  /**
   * Encrypt data using AES encryption
   */
  private encryptWithAES(binaryData: Buffer, password: string): Buffer {
    try {
      // Convert buffer to WordArray for crypto-js
      const wordArray = CryptoJS.lib.WordArray.create(binaryData as any);

      // Encrypt using AES
      const encrypted = CryptoJS.AES.encrypt(wordArray, password);

      // Convert encrypted data back to Buffer
      const encryptedString = encrypted.toString();
      const encryptedBuffer = Buffer.from(encryptedString, 'utf-8');

      return encryptedBuffer;
    } catch (error) {
      console.error('[PDFEncryptionService] Error with AES encryption:', error);
      throw new Error('Failed to apply AES encryption');
    }
  }

  /**
   * Decrypt PDF (for future use)
   */
  async decryptPDF(encryptedData: Buffer, password: string): Promise<Buffer> {
    try {
      // Convert buffer to string
      const encryptedString = encryptedData.toString('utf-8');

      // Decrypt using AES
      const decrypted = CryptoJS.AES.decrypt(encryptedString, password);

      // Convert back to Buffer
      const decryptedBuffer = Buffer.from(decrypted.toString(CryptoJS.enc.Base64), 'base64');

      console.log('[PDFEncryptionService] PDF decrypted successfully');

      return decryptedBuffer;
    } catch (error) {
      console.error('[PDFEncryptionService] Error decrypting PDF:', error);
      throw new Error('Failed to decrypt PDF - incorrect password or corrupted data');
    }
  }
}
