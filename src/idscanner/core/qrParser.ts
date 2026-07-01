import { IdData, createEmptyIdData } from '../../types/idData';
import { qrDateToDisplay } from './dateUtils';
import { isValidCccdNumber } from './validator';

// CCCD QR: cccd | oldCMND | name | dob(ddmmyyyy) | gender | address | issue(ddmmyyyy)
export function parseQrFront(raw: string): IdData | null {
  const parts = raw.split('|');
  if (parts.length !== 7) return null;
  const cccd = parts[0].trim();
  if (!isValidCccdNumber(cccd)) return null;
  return {
    ...createEmptyIdData('qr'),
    cccdNumber: cccd,
    oldIdNumber: parts[1].trim(),
    fullName: parts[2].trim(),
    dateOfBirth: qrDateToDisplay(parts[3].trim()),
    gender: parts[4].trim(),
    permanentAddress: parts[5].trim(),
    issueDate: qrDateToDisplay(parts[6].trim()),
  };
}
