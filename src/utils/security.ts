/**
 * Security utilities for Hushh Tech Website.
 * Hardened AES-GCM implementation with key caching and payload versioning.
 */

const IV_LENGTH = 12; // Standard for AES-GCM
const KEY_LENGTH = 32; // AES-256
const PAYLOAD_VERSION = 0x01; // Allows future key rotation

// Cache the imported key to avoid expensive re-importing on every call
let cachedKey: CryptoKey | null = null;

/**
 * Retrieves and caches the encryption key from environment variables.
 */
async function getEncryptionKey(): Promise<CryptoKey> {
  if (cachedKey) return cachedKey;

  const rawKey = import.meta.env.VITE_ENCRYPTION_KEY;
  if (!rawKey || rawKey.length < KEY_LENGTH) {
    throw new Error('CRITICAL SECURITY ERROR: VITE_ENCRYPTION_KEY must be at least 32 characters long.');
  }

  const encoder = new TextEncoder();
  cachedKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(rawKey.slice(0, KEY_LENGTH)),
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
  return cachedKey;
}

/**
 * Clears the cached encryption key. Used for testing key rotation.
 */
export function __clearKeyCache() {
  cachedKey = null;
}

/**
 * Encrypts sensitive string data using AES-GCM.
 * Returns a Base64 string containing the version, IV and the ciphertext.
 */
export async function encryptSensitiveData(text: string): Promise<string> {
  if (!text) return '';

  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const keyMaterial = await getEncryptionKey();

  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const ciphertext = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    keyMaterial,
    data
  );

  // Payload structure: [1 byte version] [12 bytes IV] [n bytes ciphertext]
  const combined = new Uint8Array(1 + iv.length + ciphertext.byteLength);
  combined[0] = PAYLOAD_VERSION;
  combined.set(iv, 1);
  combined.set(new Uint8Array(ciphertext), 1 + iv.length);

  // Optimized Base64 encoding
  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypts data previously encrypted with AES-GCM.
 * Expects a Base64 string containing the version, IV and the ciphertext.
 */
export async function decryptSensitiveData(encryptedBase64: string): Promise<string> {
  if (!encryptedBase64) {
    throw new Error('Decryption failed: No input provided.');
  }


  try {
    const combined = new Uint8Array(
      atob(encryptedBase64)
        .split('')
        .map((char) => char.charCodeAt(0))
    );

    if (combined.length < 1 + IV_LENGTH) {
      throw new Error('Invalid payload size');
    }

    const version = combined[0];
    if (version !== PAYLOAD_VERSION) {
      throw new Error(`Unsupported payload version: ${version}`);
    }

    const iv = combined.slice(1, 1 + IV_LENGTH);
    const ciphertext = combined.slice(1 + IV_LENGTH);
    const keyMaterial = await getEncryptionKey();

    const decrypted = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      keyMaterial,
      ciphertext
    );

    return new TextDecoder().decode(decrypted);
  } catch (error: any) {
    const isConfigError = error.message?.includes('CRITICAL SECURITY ERROR');
    if (isConfigError) throw error;

    // SECURITY: Only log the error message, never the full error object or raw input
    console.error('[Security] Decryption failed:', error.message || 'Unknown error');
    throw new Error('Failed to decrypt sensitive data. Ensure the encryption key is correct and data is untampered.');
  }
}

export const DEFAULT_AUTH_REDIRECT = "/hushh-user-profile";

/**
 * Only allow same-origin, app-internal redirects.
 * External URLs, protocol-relative URLs, and malformed values fall back.
 */
export function sanitizeInternalRedirect(
  value: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
): string {
  if (!value) return fallback;

  const candidate = value.trim();
  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  try {
    const url = new URL(candidate, "https://hushh.local");
    if (url.origin !== "https://hushh.local") {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}` || fallback;
  } catch {
    return fallback;
  }
}
