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
  if (!rawKey || rawKey.length < 32) {
    throw new Error('CRITICAL SECURITY ERROR: VITE_ENCRYPTION_KEY must be at least 32 characters long.');
  }

  // Import the key using exactly 32 bytes
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(rawKey.slice(0, 32)),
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

  // Combine IV and Ciphertext into a single Uint8Array
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);

  // Robust Base64 encoding (avoids stack overflow on large inputs)
  let binary = '';
  for (let i = 0; i < combined.byteLength; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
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
