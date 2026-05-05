/**
 * Safely parses JSON string without throwing.
 * Returns fallback value if parsing fails.
 */
export function safeJsonParse<T = unknown>(
  value: string,
  fallback: T
): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}