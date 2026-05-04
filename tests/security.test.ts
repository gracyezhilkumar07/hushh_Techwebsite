import { describe, it, expect, vi, beforeEach } from 'vitest';
import { encryptSensitiveData, decryptSensitiveData, __clearKeyCache } from '../src/utils/security';

// Mock Web Crypto API for Node environment if not available
if (!globalThis.crypto) {
  const { webcrypto } = await import('node:crypto');
  // @ts-ignore
  globalThis.crypto = webcrypto;
}

// Mock Vite environment variables
vi.mock('import.meta.env', () => ({
  VITE_ENCRYPTION_KEY: 'test-key-must-be-at-least-32-chars-long'
}));

describe('Security Utilities - Decryption', () => {
  const VALID_KEY = 'a-secure-key-that-is-32-chars-long!!';
  const WRONG_KEY = 'another-secure-key-32-chars-long!!';
  const PLAIN_TEXT = 'Sensitive user data 123';

  beforeEach(() => {
    __clearKeyCache();
    vi.stubEnv('VITE_ENCRYPTION_KEY', VALID_KEY);
  });


  it('should successfully decrypt a valid encrypted string', async () => {
    const encrypted = await encryptSensitiveData(PLAIN_TEXT);
    const decrypted = await decryptSensitiveData(encrypted);
    expect(decrypted).toBe(PLAIN_TEXT);
  });

  it('should throw an error for invalid/corrupted base64 input', async () => {
    const corruptedInput = 'not-a-valid-base64-string!!!';
    await expect(decryptSensitiveData(corruptedInput)).rejects.toThrow('Failed to decrypt sensitive data');
  });

  it('should throw an error if the authentication tag is invalid (AES-GCM failure)', async () => {
    const encrypted = await encryptSensitiveData(PLAIN_TEXT);
    
    // Decode base64, flip a bit in the ciphertext/tag area, and re-encode
    const combined = new Uint8Array(
      atob(encrypted).split('').map(c => c.charCodeAt(0))
    );
    // Flip the very last bit (part of the GCM tag)
    combined[combined.length - 1] ^= 1;
    const tamperedEncrypted = btoa(String.fromCharCode(...combined));

    await expect(decryptSensitiveData(tamperedEncrypted)).rejects.toThrow('Failed to decrypt sensitive data');
  });

  it('should throw an error if decrypted with a different key', async () => {
    const encrypted = await encryptSensitiveData(PLAIN_TEXT);
    
    // Change the key in the environment
    vi.stubEnv('VITE_ENCRYPTION_KEY', WRONG_KEY);
    __clearKeyCache();
    
    await expect(decryptSensitiveData(encrypted)).rejects.toThrow('Failed to decrypt sensitive data');
  });

  it('should throw a critical error if VITE_ENCRYPTION_KEY is missing or too short', async () => {
    const encrypted = await encryptSensitiveData(PLAIN_TEXT);
    
    // Set an invalid key
    vi.stubEnv('VITE_ENCRYPTION_KEY', 'too-short');
    __clearKeyCache();
    
    await expect(decryptSensitiveData(encrypted)).rejects.toThrow('VITE_ENCRYPTION_KEY must be at least 32 characters long');
  });


  it('should handle null or undefined input gracefully (runtime check)', async () => {
    // @ts-ignore - testing runtime robustness against invalid types
    await expect(decryptSensitiveData(null)).rejects.toThrow();
    // @ts-ignore
    await expect(decryptSensitiveData(undefined)).rejects.toThrow();
  });

  it('should handle empty string input', async () => {
    await expect(decryptSensitiveData('')).rejects.toThrow();
  });

  it('should verify that IV is unique for every encryption (security best practice)', async () => {
    const enc1 = await encryptSensitiveData(PLAIN_TEXT);
    const enc2 = await encryptSensitiveData(PLAIN_TEXT);
    
    // Even with the same plaintext and key, AES-GCM output should differ due to random IV
    expect(enc1).not.toBe(enc2);
    
    // Both should still decrypt to the same original text
    expect(await decryptSensitiveData(enc1)).toBe(PLAIN_TEXT);
    expect(await decryptSensitiveData(enc2)).toBe(PLAIN_TEXT);
  });
});
