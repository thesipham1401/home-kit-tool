import { describe, it, expect } from 'vitest';
import { stripVietnameseDiacritics } from './textUtils';

describe('stripVietnameseDiacritics', () => {
  it('removes accents and lowercases', () => {
    expect(stripVietnameseDiacritics('Họ và tên')).toBe('ho va ten');
    expect(stripVietnameseDiacritics('Giới tính')).toBe('gioi tinh');
  });
  it('maps đ/Đ to d', () => {
    expect(stripVietnameseDiacritics('Đường')).toBe('duong');
  });
});
