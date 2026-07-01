import { describe, it, expect } from 'vitest';
import { parseOcrLines } from './ocrFieldParser';

const LINES = [
  'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
  'Số / No: 001090012345',
  'Họ và tên / Full name: Nguyễn Văn A',
  'Ngày sinh / Date of birth: 05/03/1990',
  'Giới tính / Sex: Nam',
  'Quê quán / Place of origin: Hà Nội',
  'Nơi thường trú / Place of residence: 123 Đường Lê Lợi',
];

describe('parseOcrLines', () => {
  it('extracts fields and keeps Vietnamese accents in values', () => {
    const d = parseOcrLines(LINES);
    expect(d.cccdNumber).toBe('001090012345');
    expect(d.fullName).toBe('Nguyễn Văn A');
    expect(d.dateOfBirth).toBe('05/03/1990');
    expect(d.gender).toBe('Nam');
    expect(d.hometown).toBe('Hà Nội');
    expect(d.permanentAddress).toBe('123 Đường Lê Lợi');
  });

  it('falls back to any 12-digit run for the CCCD number', () => {
    const d = parseOcrLines(['garbage 001090012345 garbage']);
    expect(d.cccdNumber).toBe('001090012345');
  });

  it('finds a spaced 12-digit CCCD number via the fallback', () => {
    const d = parseOcrLines(['001 090 012 345']);
    expect(d.cccdNumber).toBe('001090012345');
  });

  it('leaves fields empty when not found', () => {
    const d = parseOcrLines(['random text']);
    expect(d.fullName).toBe('');
    expect(d.cccdNumber).toBe('');
  });
});
