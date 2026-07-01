export type IdSource = 'qr' | 'ocr' | 'manual';

export interface IdData {
  cccdNumber: string;
  oldIdNumber: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  permanentAddress: string;
  issueDate: string;
  hometown: string;
  scanDate: string;
  source: IdSource;
}

export function createEmptyIdData(source: IdSource = 'manual'): IdData {
  return {
    cccdNumber: '',
    oldIdNumber: '',
    fullName: '',
    dateOfBirth: '',
    gender: '',
    permanentAddress: '',
    issueDate: '',
    hometown: '',
    scanDate: '',
    source,
  };
}
