import { describe, it, expect } from 'vitest';
import { isValidCccdNumber } from './validator';

describe('isValidCccdNumber', () => {
  it('accepts exactly 12 digits', () => {
    expect(isValidCccdNumber('012345678901')).toBe(true);
  });
  it('trims whitespace before checking', () => {
    expect(isValidCccdNumber(' 012345678901 ')).toBe(true);
  });
  it('rejects wrong length', () => {
    expect(isValidCccdNumber('01234567890')).toBe(false);   // 11 digits
    expect(isValidCccdNumber('0123456789012')).toBe(false); // 13 digits
  });
  it('rejects non-digit characters', () => {
    expect(isValidCccdNumber('01234567890a')).toBe(false);
  });
  it('rejects empty string', () => {
    expect(isValidCccdNumber('')).toBe(false);
  });
});
