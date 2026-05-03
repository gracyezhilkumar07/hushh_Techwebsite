/**
 * Security utilities for Hushh Tech Website.
 * Implements AES-GCM encryption using the Web Crypto API.
 */

/**
 * Encrypts sensitive string data using AES-GCM.
 * Returns a Base64 string containing the IV and the ciphertext.
 */
 export async function encryptSensitiveData(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);

  const rawKey = import.meta.env.VITE_ENCRYPTION_KEY;
  if (!rawKey) {
    throw new Error('CRITICAL SECURITY ERROR: VITE_ENCRYPTION_KEY is not defined. Application cannot proceed with insecure data handling.');
  }

  // Import the key
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(rawKey.padEnd(32, '0').slice(0, 32)),
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );

  // Generate a random IV
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  // Encrypt the data
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    keyMaterial,
    data
  );

  // Combine IV and Ciphertext into a single Base64 string for storage
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return btoa(String.fromCharCode(...combined));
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
