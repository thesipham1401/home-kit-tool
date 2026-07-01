import { describe, it, expect } from 'vitest';
import { buildSheetRow, buildSheetPayload } from './sheetPayload';
import { IdData } from '../../types/idData';

const data: IdData = {
  cccdNumber: '001090012345',
  oldIdNumber: '123456789',
  fullName: 'Nguyễn Văn A',
  dateOfBirth: '05/03/1990',
  gender: 'Nam',
  permanentAddress: '123 Đường Lê Lợi',
  issueDate: '01/01/2021',
  hometown: 'Hà Nội',
  scanDate: '2026-07-01T08:00:00.000Z',
  source: 'qr',
};

describe('buildSheetRow', () => {
  it('emits columns in the fixed order', () => {
    expect(buildSheetRow(data)).toEqual([
      '001090012345', '123456789', 'Nguyễn Văn A', '05/03/1990', 'Nam',
      '123 Đường Lê Lợi', '01/01/2021', 'Hà Nội', 'qr',
      '2026-07-01T08:00:00.000Z',
    ]);
  });
});

describe('buildSheetPayload', () => {
  it('wraps the row with secret and cccdNumber', () => {
    const p = buildSheetPayload(data, 's3cret');
    expect(p.secret).toBe('s3cret');
    expect(p.cccdNumber).toBe('001090012345');
    expect(p.row.length).toBe(10);
  });
});
