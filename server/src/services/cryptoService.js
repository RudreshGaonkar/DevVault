const crypto = require('crypto');
const logger = require('../config/logger');

const algorithm = 'aes-256-cbc';
// SHA-256 always produces 32 bytes regardless of ENCRYPTION_KEY string length
const key = crypto.createHash('sha256').update(process.env.ENCRYPTION_KEY || 'devvault_fallback_key').digest();
const ivSize = 16;

/**
 * Encrypt a plaintext string using AES-256-CBC
 * @param {string} text - The plaintext to encrypt
 * @returns {string} - The IV and ciphertext concatenated and Base64 encoded
 */
const encrypt = (text) => {
  try {
    const iv = crypto.randomBytes(ivSize);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    
    // Prepend IV to ciphertext and return as single Base64 string
    const result = Buffer.concat([iv, Buffer.from(encrypted, 'base64')]).toString('base64');
    return result;
  } catch (error) {
    logger.error('Encryption failed', { error: error.message });
    throw new Error('Encryption failed');
  }
};

/**
 * Decrypt a Base64 encoded string containing IV and ciphertext
 * @param {string} encryptedData - Base64 encoded string (IV + ciphertext)
 * @returns {string} - The decrypted plaintext
 */
const decrypt = (encryptedData) => {
  try {
    const combined = Buffer.from(encryptedData, 'base64');
    
    // Extract IV (first 16 bytes) and ciphertext
    const iv = combined.subarray(0, ivSize);
    const ciphertext = combined.subarray(ivSize);
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    
    let decrypted = decipher.update(ciphertext, 'binary', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    logger.error('Decryption failed', { error: error.message });
    throw new Error('Decryption failed');
  }
};

module.exports = {
  encrypt,
  decrypt
};
