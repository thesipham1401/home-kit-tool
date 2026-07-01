import { describe, it, expect } from 'vitest';
import { parseQrFront } from './qrParser';

const VALID =
  '001090012345|123456789|Nguyễn Văn A|05031990|Nam|123 Đường Lê Lợi, Hà Nội|01012021';

describe('parseQrFront', () => {
  it('parses all 7 fields and converts dates', () => {
    const d = parseQrFront(VALID)!;
    expect(d).not.toBeNull();
    expect(d.cccdNumber).toBe('001090012345');
    expect(d.oldIdNumber).toBe('123456789');
    expect(d.fullName).toBe('Nguyễn Văn A');
    expect(d.dateOfBirth).toBe('05/03/1990');
    expect(d.gender).toBe('Nam');
    expect(d.permanentAddress).toBe('123 Đường Lê Lợi, Hà Nội');
    expect(d.issueDate).toBe('01/01/2021');
    expect(d.source).toBe('qr');
  });

  it('returns null when field count is wrong (no throw)', () => {
    expect(parseQrFront('a|b|c')).toBeNull();
    expect(parseQrFront('')).toBeNull();
  });

  it('returns null when the CCCD number is invalid', () => {
    const bad = 'NOTANUMBER|123|Name|05031990|Nam|Addr|01012021';
    expect(parseQrFront(bad)).toBeNull();
  });
});
