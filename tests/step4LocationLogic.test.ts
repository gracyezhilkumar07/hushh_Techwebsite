/**
 * DEPRECATED — Step 4 Location Logic Tests
 *
 * These tests previously covered useStep4Logic and
 * getTrustedStep4Countries from the old step-4 flow.
 *
 * After refactoring, country + address steps were merged
 * into the combined step-3 flow. All coverage has moved to:
 * @see tests/step6LocationFlow.test.ts
 *
 * This file is intentionally kept for historical reference
 * and will be removed in a future cleanup PR.
 */
import { describe, it } from 'vitest';

describe('Step 4 location refresh logic (deprecated)', () => {
  it.skip(
    'tests moved to combined step-3 — see step6LocationFlow.test.ts',
    () => {}
  );
});