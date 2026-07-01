import { IdData } from '../../types/idData';

export interface SheetPayload {
  secret: string;
  row: string[];
  cccdNumber: string;
}

export function buildSheetRow(data: IdData): string[] {
  return [
    data.cccdNumber,
    data.oldIdNumber,
    data.fullName,
    data.dateOfBirth,
    data.gender,
    data.permanentAddress,
    data.issueDate,
    data.hometown,
    data.source,
    data.scanDate,
  ];
}

export function buildSheetPayload(data: IdData, secret: string): SheetPayload {
  return {
    secret,
    row: buildSheetRow(data),
    cccdNumber: data.cccdNumber,
  };
}
