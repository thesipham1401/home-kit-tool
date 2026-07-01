import { describe, it, expect } from 'vitest';
import { qrDateToDisplay } from './dateUtils';

describe('qrDateToDisplay', () => {
  it('converts 8-digit ddmmyyyy to dd/mm/yyyy', () => {
    expect(qrDateToDisplay('05031990')).toBe('05/03/1990');
  });
  it('trims whitespace', () => {
    expect(qrDateToDisplay(' 05031990 ')).toBe('05/03/1990');
  });
  it('returns empty string for invalid input', () => {
    expect(qrDateToDisplay('1990')).toBe('');
    expect(qrDateToDisplay('abcdefgh')).toBe('');
    expect(qrDateToDisplay('')).toBe('');
  });
});
