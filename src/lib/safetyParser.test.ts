import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildSafetyCacheKey, parseSafetyClassifierResponse } from './safetyParser';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('parseSafetyClassifierResponse', () => {
  it('reads a plain JSON verdict and keeps a non-empty reason', () => {
    expect(parseSafetyClassifierResponse('{"allowed": false, "reason": "harassment"}')).toEqual({ allowed: false, reason: 'harassment' });
    expect(parseSafetyClassifierResponse('{"allowed": true, "reason": "  "}')).toEqual({ allowed: true });
  });

  it('reads verdicts wrapped in a markdown fence or prose', () => {
    expect(parseSafetyClassifierResponse('~~~json\n{"allowed": false}\n~~~'.replace(/~~~/g, '\u0060\u0060\u0060'))).toEqual({ allowed: false });
    expect(parseSafetyClassifierResponse('Here is my verdict: {"allowed": false, "reason": "spam"} Thanks!')).toEqual({
      allowed: false,
      reason: 'spam',
    });
  });

  it('lets any rejection win over an allow elsewhere in the output', () => {
    expect(parseSafetyClassifierResponse('Schema: {"allowed": true} Verdict: {"allowed": false, "reason": "abuse"}')).toEqual({
      allowed: false,
      reason: 'abuse',
    });
  });

  it('ignores braces inside JSON strings and quoted prose', () => {
    expect(parseSafetyClassifierResponse('The "{" brace is fine. {"allowed": false, "reason": "uses } and {"}')).toEqual({
      allowed: false,
      reason: 'uses } and {',
    });
  });

  it('still finds a rejection after an unmatched quote in the prose', () => {
    expect(parseSafetyClassifierResponse('The user wrote "you people are. {"allowed": false, "reason": "hate"}')).toEqual({
      allowed: false,
      reason: 'hate',
    });
  });

  it('fails open with a warning when no verdict can be found', () => {
    expect(parseSafetyClassifierResponse('I cannot decide.')).toEqual({ allowed: true });
    expect(console.warn).toHaveBeenCalled();
    vi.mocked(console.warn).mockClear();
    expect(parseSafetyClassifierResponse('{"allowed": "no"}')).toEqual({ allowed: true });
    expect(console.warn).toHaveBeenCalled();
  });
});

describe('buildSafetyCacheKey', () => {
  it('hashes the whole message so shared prefixes get different keys', () => {
    const prefix = 'a'.repeat(200);
    const first = buildSafetyCacheKey(prefix + ' safe');
    expect(first).toMatch(/^safety:[0-9a-f]{64}$/);
    expect(buildSafetyCacheKey(prefix + ' unsafe')).not.toBe(first);
    expect(buildSafetyCacheKey(prefix + ' safe')).toBe(first);
  });
});

it('keeps nested examples separate from the classifier verdict', () => {
  const verdict = { allowed: true, example: { allowed: false } };
  expect(parseSafetyClassifierResponse(JSON.stringify(verdict))).toEqual({ allowed: true });
  expect(parseSafetyClassifierResponse('Answer: ' + JSON.stringify(verdict))).toEqual({ allowed: true });
});

it('still recovers an independent rejection after a verdict and an unmatched quote', () => {
  expect(parseSafetyClassifierResponse('{"allowed":true} He said "test. {"allowed":false}')).toEqual({ allowed: false });
});

it('keeps nested examples inside balanced malformed fragments', () => {
  const fragment = '{"allowed": true "example": {"allowed": false}}';
  expect(parseSafetyClassifierResponse(fragment)).toEqual({ allowed: true });
  expect(console.warn).toHaveBeenCalledOnce();
  expect(parseSafetyClassifierResponse(fragment + ' {"allowed":false,"reason":"late"}')).toEqual({
    allowed: false,
    reason: 'late',
  });
});

it('accepts an explicit result wrapper without interpreting arbitrary nested examples', () => {
  expect(parseSafetyClassifierResponse('{"result":{"allowed":false,"reason":"spam"}}')).toEqual({
    allowed: false,
    reason: 'spam',
  });
  expect(parseSafetyClassifierResponse('{"allowed":true,"result":{"allowed":false}}')).toEqual({ allowed: true });
  expect(parseSafetyClassifierResponse('{"example":{"allowed":false}}')).toEqual({ allowed: true });
});
