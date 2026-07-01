import { IdData } from '../../types/idData';
import { stripVietnameseDiacritics } from './textUtils';

type LabelNeedles = string[];

function extractAfterLabel(
  stripped: string,
  original: string,
  needles: LabelNeedles,
): string {
  for (const needle of needles) {
    const idx = stripped.indexOf(needle);
    if (idx !== -1) {
      // Slice original using the index from stripped. This is correct because
      // stripVietnameseDiacritics maps each NFC-precomposed Vietnamese code point
      // 1:1 to one ASCII char, keeping stripped/original indices aligned.
      // NFD-decomposed input (where one glyph spans multiple code units) could
      // misalign these indices and must be NFC-normalised before calling this function.
      const afterNeedle = original.slice(idx + needle.length);
      const colonIdx = afterNeedle.indexOf(':');
      const value = colonIdx !== -1
        ? afterNeedle.slice(colonIdx + 1).trim()
        : afterNeedle.trim();
      if (value) return value;
    }
  }
  return '';
}

const CCCD_NEEDLES: LabelNeedles = ['so /', 'so/', 'no:'];
const NAME_NEEDLES: LabelNeedles = ['ho va ten', 'full name'];
const DOB_NEEDLES: LabelNeedles = ['ngay sinh', 'date of birth'];
const GENDER_NEEDLES: LabelNeedles = ['gioi tinh', 'sex'];
const ADDRESS_NEEDLES: LabelNeedles = ['noi thuong tru', 'place of residence'];
const HOMETOWN_NEEDLES: LabelNeedles = ['que quan', 'place of origin'];

export function parseOcrLines(lines: string[]): Partial<IdData> {
  let cccdNumber = '';
  let fullName = '';
  let dateOfBirth = '';
  let gender = '';
  let permanentAddress = '';
  let hometown = '';

  for (const line of lines) {
    const stripped = stripVietnameseDiacritics(line);

    if (!cccdNumber) {
      const val = extractAfterLabel(stripped, line, CCCD_NEEDLES);
      if (val) {
        const match = val.match(/\d{12}/);
        if (match) cccdNumber = match[0];
      }
    }

    if (!fullName) {
      fullName = extractAfterLabel(stripped, line, NAME_NEEDLES);
    }

    if (!dateOfBirth) {
      dateOfBirth = extractAfterLabel(stripped, line, DOB_NEEDLES);
    }

    if (!gender) {
      gender = extractAfterLabel(stripped, line, GENDER_NEEDLES);
    }

    if (!permanentAddress) {
      permanentAddress = extractAfterLabel(stripped, line, ADDRESS_NEEDLES);
    }

    if (!hometown) {
      hometown = extractAfterLabel(stripped, line, HOMETOWN_NEEDLES);
    }
  }

  // Fallback: scan all lines for any 12-digit run.
  // Strip spaces first so OCR output like "001 090 012 345" still matches.
  if (!cccdNumber) {
    for (const line of lines) {
      const compacted = line.replace(/ /g, '');
      const match = compacted.match(/\d{12}/);
      if (match) {
        cccdNumber = match[0];
        break;
      }
    }
  }

  return {
    cccdNumber,
    fullName,
    dateOfBirth,
    gender,
    permanentAddress,
    hometown,
  };
}
