import { describe, it, expect } from 'vitest';
import { createEmptyIdData } from './idData';

describe('createEmptyIdData', () => {
  it('returns all-empty fields with default source manual', () => {
    const d = createEmptyIdData();
    expect(d.cccdNumber).toBe('');
    expect(d.hometown).toBe('');
    expect(d.scanDate).toBe('');
    expect(d.source).toBe('manual');
  });

  it('honors the provided source', () => {
    expect(createEmptyIdData('qr').source).toBe('qr');
  });
});
