/**
 * Trust-boundary contract tests for the hushh-ai-chat edge function.
 *
 * The previous implementation read `userId` from the request body and used
 * it as the rate-limit bucket key. Two abuse vectors followed:
 *   1. Omitting `userId` skipped the limit entirely (the source had a
 *      `if (userId)` guard around `checkRateLimit`).
 *   2. Rotating `userId` per request minted a fresh bucket per value, so a
 *      single abuser could exhaust the underlying Vertex AI quota at zero
 *      cost.
 *
 * The fix derives the rate-limit subject from the signature-verified
 * Supabase JWT in the Authorization header, falling back to remote-IP
 * keying when no valid token is present. These tests pin that contract
 * statically because the edge function runs on Deno and is awkward to
 * exercise from the vitest/Node runner.
 */

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const EDGE_SOURCE_PATH = resolve(
  __dirname,
  '..',
  'supabase',
  'functions',
  'hushh-ai-chat',
  'index.ts',
);

const source = readFileSync(EDGE_SOURCE_PATH, 'utf-8');

describe('hushh-ai-chat trust boundary', () => {
  it('does not destructure userId from the request body', () => {
    // Any line that pulls `userId` out of `body` is the original bug.
    const offending = source
      .split('\n')
      .filter((line) =>
        /const\s*\{[^}]*\buserId\b[^}]*\}\s*=\s*body/.test(line),
      );

    expect(
      offending,
      `userId must come from the verified JWT, not request body. Offending lines:\n${offending.join('\n')}`,
    ).toEqual([]);
  });

  it('declares no userId field on the RequestBody interface', () => {
    const interfaceMatch = source.match(/interface\s+RequestBody\s*\{[\s\S]*?\}/);
    expect(interfaceMatch, 'RequestBody interface must exist').not.toBeNull();
    expect(interfaceMatch![0]).not.toMatch(/^\s*userId\??\s*:/m);
  });

  it('verifies the bearer token via supabase.auth.getUser', () => {
    expect(source).toMatch(/auth\.getUser\(\s*token\s*\)/);
  });

  it('always invokes checkRateLimit (never gated on a client-supplied id)', () => {
    // Reject `if (userId)` directly preceding a checkRateLimit call.
    const guardedLimit =
      /if\s*\(\s*userId\s*\)\s*\{[\s\S]*?checkRateLimit/.test(source);

    expect(
      guardedLimit,
      'rate limit must run unconditionally; the previous `if (userId)` guard let an attacker skip it by omitting the field',
    ).toBe(false);
    expect(source).toMatch(/checkRateLimit\(/);
  });

  it('falls back to a remote-IP bucket when no valid bearer token is present', () => {
    expect(source).toMatch(/x-forwarded-for/);
    expect(source).toMatch(/['"`]ip:/);
  });

  it('reads the Authorization header (case-insensitively)', () => {
    expect(source).toMatch(/Authorization/);
    expect(source).toMatch(/authorization/);
  });
});
