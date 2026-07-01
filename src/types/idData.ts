export interface IdData {
  cccdNumber: string;
  hometown: string;
  scanDate: string;
  source: 'manual' | 'qr';
}

export function createEmptyIdData(source: 'manual' | 'qr' = 'manual'): IdData {
  return {
    cccdNumber: '',
    hometown: '',
    scanDate: '',
    source,
  };
}
