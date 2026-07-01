# ID Card Scanner (nongsanhoaduong.store) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static web app at nongsanhoaduong.store where 2–4 staff log in with a shared password, scan a Vietnamese ID card (QR-first, in-browser OCR fallback, or imported photo), review/edit the fields, and append one row per person to a fresh Google Sheet.

**Architecture:** A React + Vite + TypeScript single-page app served as static files. All QR decoding and OCR run in the browser (images never leave the device). The only backend is a Google Apps Script web app that appends rows to a Google Sheet and rejects duplicate CCCD numbers. Logic is split into small pure modules (parsers, utils, services) that are unit-tested, plus thin UI components verified manually on a phone.

**Tech Stack:** React 18, Vite, TypeScript, react-router-dom, @zxing/browser (QR), tesseract.js with the `vie` model (OCR), Vitest + @testing-library/react (tests), Google Apps Script (backend).

## Global Constraints

- Spec: `docs/superpowers/specs/2026-07-01-id-card-scanner-design.md`.
- All UI copy is **Vietnamese**, large buttons, one primary action per screen, never a dead end (manual entry always reachable).
- Images are processed **in-browser only**; nothing is uploaded except the final confirmed text record.
- Google Sheet is **fresh**. Fixed column order: `cccdNumber, oldIdNumber, fullName, dateOfBirth, gender, permanentAddress, issueDate, hometown, source, scanDate`.
- **No operator field** — `scanDate` timestamp only.
- `cccdNumber` is the unique key; duplicates are **blocked** with a "already saved on [date]" message (authoritative check in Apps Script).
- QR format: 7 pipe-separated fields `cccd | oldCMND | name | dob(ddmmyyyy) | gender | address | issue(ddmmyyyy)`. Malformed QR must **never throw** — return `null` and fall back.
- Display dates are `dd/mm/yyyy`.
- OCR keeps Vietnamese accents in values; diacritics are stripped **only** for label matching.
- Commit after every task. End commit messages with:
  `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`

---

### Task 1: Project scaffolding & tooling

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `vitest.setup.ts`, `.gitignore`
- Create: `src/main.tsx`, `src/App.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: a runnable Vite app and a working `npm test` (Vitest + jsdom).

- [ ] **Step 1: Initialize git and Vite React-TS project files**

Run:
```bash
cd /d/home-kit-tools
git init
npm create vite@latest . -- --template react-ts
```
If `npm create` refuses because the folder is non-empty, create the files manually per the steps below.

- [ ] **Step 2: Install dependencies**

Run:
```bash
npm install react-router-dom @zxing/browser @zxing/library tesseract.js
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @vitejs/plugin-react typescript
```

- [ ] **Step 3: Configure Vitest (jsdom) in `vite.config.ts`**

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
  },
});
```

- [ ] **Step 4: Create `vitest.setup.ts`**

```ts
import '@testing-library/jest-dom';
```

- [ ] **Step 5: Add the test script to `package.json`**

Ensure `"scripts"` contains:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 6: Write a smoke test `src/smoke.test.ts`**

```ts
import { describe, it, expect } from 'vitest';

describe('toolchain', () => {
  it('runs tests', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 7: Run the smoke test**

Run: `npm test`
Expected: PASS, 1 test passed.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite React-TS app with Vitest

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 2: IdData type & factory

**Files:**
- Create: `src/types/idData.ts`
- Test: `src/types/idData.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `type IdSource = 'qr' | 'ocr' | 'manual'`
  - `interface IdData { cccdNumber, oldIdNumber, fullName, dateOfBirth, gender, permanentAddress, issueDate, hometown: string; scanDate: string; source: IdSource }`
  - `function createEmptyIdData(source?: IdSource): IdData`

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- idData`
Expected: FAIL — cannot find module './idData'.

- [ ] **Step 3: Write the implementation**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- idData`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/idData.ts src/types/idData.test.ts
git commit -m "feat: add IdData type and empty factory

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 3: Date & number utilities

**Files:**
- Create: `src/idscanner/core/dateUtils.ts`, `src/idscanner/core/validator.ts`
- Test: `src/idscanner/core/dateUtils.test.ts`, `src/idscanner/core/validator.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `function qrDateToDisplay(raw: string): string` — `'ddmmyyyy'` → `'dd/mm/yyyy'`, `''` if not 8 digits.
  - `function isValidCccdNumber(value: string): boolean` — true iff exactly 12 digits.

- [ ] **Step 1: Write the failing tests**

`dateUtils.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { qrDateToDisplay } from './dateUtils';

describe('qrDateToDisplay', () => {
  it('converts 8-digit ddmmyyyy to dd/mm/yyyy', () => {
    expect(qrDateToDisplay('05031990')).toBe('05/03/1990');
  });
  it('trims whitespace', () => {
    expect(qrDateToDisplay(' 05031990 ')).toBe('05/03/1990');
  });
  it('returns empty string for invalid input', () => {
    expect(qrDateToDisplay('1990')).toBe('');
    expect(qrDateToDisplay('abcdefgh')).toBe('');
    expect(qrDateToDisplay('')).toBe('');
  });
});
```

`validator.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { isValidCccdNumber } from './validator';

describe('isValidCccdNumber', () => {
  it('accepts exactly 12 digits', () => {
    expect(isValidCccdNumber('001090012345')).toBe(true);
  });
  it('rejects wrong length or non-digits', () => {
    expect(isValidCccdNumber('12345')).toBe(false);
    expect(isValidCccdNumber('00109001234X')).toBe(false);
    expect(isValidCccdNumber('')).toBe(false);
  });
  it('trims whitespace before checking', () => {
    expect(isValidCccdNumber(' 001090012345 ')).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- core/dateUtils core/validator`
Expected: FAIL — modules not found.

- [ ] **Step 3: Write the implementations**

`dateUtils.ts`:
```ts
// QR dates arrive as 'ddmmyyyy' (8 digits). Convert to display 'dd/mm/yyyy'.
// Returns '' for anything that is not exactly 8 digits.
export function qrDateToDisplay(raw: string): string {
  const s = raw.trim();
  if (!/^\d{8}$/.test(s)) return '';
  return `${s.slice(0, 2)}/${s.slice(2, 4)}/${s.slice(4, 8)}`;
}
```

`validator.ts`:
```ts
export function isValidCccdNumber(value: string): boolean {
  return /^\d{12}$/.test(value.trim());
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- core/dateUtils core/validator`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/core/dateUtils.ts src/idscanner/core/dateUtils.test.ts src/idscanner/core/validator.ts src/idscanner/core/validator.test.ts
git commit -m "feat: add QR date conversion and CCCD number validator

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 4: QR parser (tolerant, never throws)

**Files:**
- Create: `src/idscanner/core/qrParser.ts`
- Test: `src/idscanner/core/qrParser.test.ts`

**Interfaces:**
- Consumes: `IdData`, `createEmptyIdData` (Task 2); `qrDateToDisplay` (Task 3); `isValidCccdNumber` (Task 3).
- Produces: `function parseQrFront(raw: string): IdData | null` — returns a populated `IdData` with `source: 'qr'`, or `null` on any malformed input.

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- core/qrParser`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- core/qrParser`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/core/qrParser.ts src/idscanner/core/qrParser.test.ts
git commit -m "feat: add tolerant CCCD QR parser

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 5: Vietnamese diacritics helper

**Files:**
- Create: `src/idscanner/core/textUtils.ts`
- Test: `src/idscanner/core/textUtils.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `function stripVietnameseDiacritics(input: string): string` — lowercased, accents removed, `đ/Đ → d`. Used **only** for matching labels, never for stored values.

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- core/textUtils`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
export function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- core/textUtils`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/core/textUtils.ts src/idscanner/core/textUtils.test.ts
git commit -m "feat: add Vietnamese diacritics strip helper

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 6: OCR field parser (keeps accents in values)

**Files:**
- Create: `src/idscanner/core/ocrFieldParser.ts`
- Test: `src/idscanner/core/ocrFieldParser.test.ts`

**Interfaces:**
- Consumes: `IdData` (Task 2); `stripVietnameseDiacritics` (Task 5).
- Produces: `function parseOcrLines(lines: string[]): Partial<IdData>` — fills `cccdNumber, fullName, dateOfBirth, gender, permanentAddress, hometown` from OCR text lines, preserving accented values.

- [ ] **Step 1: Write the failing test**

```ts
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

  it('leaves fields empty when not found', () => {
    const d = parseOcrLines(['random text']);
    expect(d.fullName).toBe('');
    expect(d.cccdNumber).toBe('');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- core/ocrFieldParser`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
import { IdData } from '../../types/idData';
import { stripVietnameseDiacritics } from './textUtils';

function valueAfterColon(line: string): string {
  const i = line.indexOf(':');
  return i >= 0 ? line.slice(i + 1).trim() : '';
}

function findByLabel(lines: string[], needles: string[]): string {
  for (const line of lines) {
    const norm = stripVietnameseDiacritics(line);
    if (needles.some((n) => norm.includes(n))) {
      const v = valueAfterColon(line);
      if (v) return v;
    }
  }
  return '';
}

const TWELVE_DIGITS = /\d{12}/;

function findCccdNumber(lines: string[]): string {
  const labelled = findByLabel(lines, ['so /', 'so/', 'no:']);
  const m1 = TWELVE_DIGITS.exec(labelled);
  if (m1) return m1[0];
  for (const line of lines) {
    const m = TWELVE_DIGITS.exec(line.replace(/ /g, ''));
    if (m) return m[0];
  }
  return '';
}

export function parseOcrLines(lines: string[]): Partial<IdData> {
  return {
    cccdNumber: findCccdNumber(lines),
    fullName: findByLabel(lines, ['ho va ten', 'full name']),
    dateOfBirth: findByLabel(lines, ['ngay sinh', 'date of birth']),
    gender: findByLabel(lines, ['gioi tinh', 'sex']),
    permanentAddress: findByLabel(lines, ['noi thuong tru', 'place of residence']),
    hometown: findByLabel(lines, ['que quan', 'place of origin']),
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- core/ocrFieldParser`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/core/ocrFieldParser.ts src/idscanner/core/ocrFieldParser.test.ts
git commit -m "feat: add OCR line field parser preserving accents

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 7: Sheet payload builder

**Files:**
- Create: `src/idscanner/core/sheetPayload.ts`
- Test: `src/idscanner/core/sheetPayload.test.ts`

**Interfaces:**
- Consumes: `IdData` (Task 2).
- Produces:
  - `interface SheetPayload { secret: string; row: string[]; cccdNumber: string }`
  - `function buildSheetRow(data: IdData): string[]` — fixed column order from Global Constraints.
  - `function buildSheetPayload(data: IdData, secret: string): SheetPayload`

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- core/sheetPayload`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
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
  return { secret, row: buildSheetRow(data), cccdNumber: data.cccdNumber };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- core/sheetPayload`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/core/sheetPayload.ts src/idscanner/core/sheetPayload.test.ts
git commit -m "feat: add Google Sheet payload builder

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 8: Offline queue (localStorage)

**Files:**
- Create: `src/idscanner/services/offlineQueue.ts`
- Test: `src/idscanner/services/offlineQueue.test.ts`

**Interfaces:**
- Consumes: `IdData` (Task 2).
- Produces: `loadQueue(): IdData[]`, `saveQueue(items: IdData[]): void`, `enqueue(item: IdData): void`, `clearQueue(): void`, `queueCount(): number`. Backed by `localStorage` key `pendingScans`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { loadQueue, enqueue, clearQueue, queueCount } from './offlineQueue';
import { createEmptyIdData } from '../../types/idData';

beforeEach(() => localStorage.clear());

describe('offlineQueue', () => {
  it('starts empty', () => {
    expect(loadQueue()).toEqual([]);
    expect(queueCount()).toBe(0);
  });

  it('enqueues and counts items', () => {
    enqueue(createEmptyIdData('ocr'));
    enqueue(createEmptyIdData('manual'));
    expect(queueCount()).toBe(2);
    expect(loadQueue()[0].source).toBe('ocr');
  });

  it('clears the queue', () => {
    enqueue(createEmptyIdData());
    clearQueue();
    expect(queueCount()).toBe(0);
  });

  it('returns [] on corrupt storage', () => {
    localStorage.setItem('pendingScans', 'not json');
    expect(loadQueue()).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- offlineQueue`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
import { IdData } from '../../types/idData';

const KEY = 'pendingScans';

export function loadQueue(): IdData[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as IdData[]) : [];
  } catch {
    return [];
  }
}

export function saveQueue(items: IdData[]): void {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function enqueue(item: IdData): void {
  const q = loadQueue();
  q.push(item);
  saveQueue(q);
}

export function clearQueue(): void {
  localStorage.removeItem(KEY);
}

export function queueCount(): number {
  return loadQueue().length;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- offlineQueue`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/services/offlineQueue.ts src/idscanner/services/offlineQueue.test.ts
git commit -m "feat: add localStorage offline queue

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 9: Sheet submitter (POST + duplicate handling)

**Files:**
- Create: `src/idscanner/services/sheetSubmitter.ts`
- Test: `src/idscanner/services/sheetSubmitter.test.ts`

**Interfaces:**
- Consumes: `IdData` (Task 2); `buildSheetPayload` (Task 7).
- Produces:
  - `type SubmitResult = { status: 'ok' } | { status: 'duplicate'; firstScanDate: string } | { status: 'error'; message: string }`
  - `async function submitToSheet(data, endpoint, secret, fetchFn?): Promise<SubmitResult>` — POSTs JSON as `text/plain` (avoids CORS preflight against Apps Script). `fetchFn` defaults to global `fetch` (injectable for tests).

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect, vi } from 'vitest';
import { submitToSheet } from './sheetSubmitter';
import { createEmptyIdData } from '../../types/idData';

const data = { ...createEmptyIdData('qr'), cccdNumber: '001090012345' };

function fakeFetch(json: unknown) {
  return vi.fn().mockResolvedValue({ json: () => Promise.resolve(json) }) as unknown as typeof fetch;
}

describe('submitToSheet', () => {
  it('returns ok on success', async () => {
    const r = await submitToSheet(data, 'url', 's', fakeFetch({ status: 'ok' }));
    expect(r.status).toBe('ok');
  });

  it('returns duplicate with firstScanDate', async () => {
    const r = await submitToSheet(
      data, 'url', 's', fakeFetch({ status: 'duplicate', firstScanDate: '2026-06-01' }),
    );
    expect(r).toEqual({ status: 'duplicate', firstScanDate: '2026-06-01' });
  });

  it('returns error when the network throws', async () => {
    const throwing = vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
    const r = await submitToSheet(data, 'url', 's', throwing);
    expect(r.status).toBe('error');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- sheetSubmitter`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
import { IdData } from '../../types/idData';
import { buildSheetPayload } from '../core/sheetPayload';

export type SubmitResult =
  | { status: 'ok' }
  | { status: 'duplicate'; firstScanDate: string }
  | { status: 'error'; message: string };

export async function submitToSheet(
  data: IdData,
  endpoint: string,
  secret: string,
  fetchFn: typeof fetch = fetch,
): Promise<SubmitResult> {
  const payload = buildSheetPayload(data, secret);
  try {
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as Record<string, unknown>;
    if (json.status === 'duplicate') {
      return { status: 'duplicate', firstScanDate: String(json.firstScanDate ?? '') };
    }
    if (json.status === 'ok') return { status: 'ok' };
    return { status: 'error', message: String(json.message ?? 'Unknown error') };
  } catch (e) {
    return { status: 'error', message: (e as Error).message };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- sheetSubmitter`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/services/sheetSubmitter.ts src/idscanner/services/sheetSubmitter.test.ts
git commit -m "feat: add sheet submitter with duplicate handling

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 10: Shared-password auth

**Files:**
- Create: `src/auth/auth.ts`
- Test: `src/auth/auth.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `async function sha256Hex(input: string): Promise<string>`
  - `async function checkPassword(input: string, expectedHash: string): Promise<boolean>`
  - `setUnlocked(): void`, `isUnlocked(): boolean` (backed by `sessionStorage` key `unlocked`).

- [ ] **Step 1: Write the failing test**

The known SHA-256 of the string `test` is
`9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08`.

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { sha256Hex, checkPassword, setUnlocked, isUnlocked } from './auth';

const TEST_HASH = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';

beforeEach(() => sessionStorage.clear());

describe('auth', () => {
  it('hashes with SHA-256', async () => {
    expect(await sha256Hex('test')).toBe(TEST_HASH);
  });
  it('checks password against a hash', async () => {
    expect(await checkPassword('test', TEST_HASH)).toBe(true);
    expect(await checkPassword('wrong', TEST_HASH)).toBe(false);
  });
  it('tracks unlock state in sessionStorage', () => {
    expect(isUnlocked()).toBe(false);
    setUnlocked();
    expect(isUnlocked()).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- auth`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

```ts
const UNLOCK_KEY = 'unlocked';

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkPassword(input: string, expectedHash: string): Promise<boolean> {
  return (await sha256Hex(input)) === expectedHash;
}

export function setUnlocked(): void {
  sessionStorage.setItem(UNLOCK_KEY, '1');
}

export function isUnlocked(): boolean {
  return sessionStorage.getItem(UNLOCK_KEY) === '1';
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- auth`
Expected: PASS. (If `crypto.subtle` is undefined under jsdom, ensure Node ≥ 20; it exposes `globalThis.crypto`.)

- [ ] **Step 5: Commit**

```bash
git add src/auth/auth.ts src/auth/auth.test.ts
git commit -m "feat: add shared-password auth helpers

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 11: App config

**Files:**
- Create: `src/config.ts`, `src/config.example.ts`
- Modify: `.gitignore` (add `src/config.ts`)

**Interfaces:**
- Consumes: nothing.
- Produces: exported constants `APPS_SCRIPT_URL: string`, `SHARED_SECRET: string`, `PASSWORD_HASH: string`. (No test — these are deployment values.)

- [ ] **Step 1: Create `src/config.example.ts`**

```ts
// Copy to src/config.ts and fill in real values. Do NOT commit src/config.ts.
export const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/XXXX/exec';
export const SHARED_SECRET = 'change-me-shared-secret';
// SHA-256 hex of the staff password. Generate with:
//   node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('YOURPASS')).then(b=>console.log(Buffer.from(b).toString('hex')))"
export const PASSWORD_HASH = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
```

- [ ] **Step 2: Create `src/config.ts` from the example with placeholder values**

Copy `config.example.ts` to `config.ts` unchanged for now (real values filled at deploy, Task 18).

- [ ] **Step 3: Ignore the real config**

Append to `.gitignore`:
```
src/config.ts
```

- [ ] **Step 4: Commit**

```bash
git add src/config.example.ts .gitignore
git commit -m "chore: add config example and ignore real config

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 12: Image preprocessing + Tesseract OCR provider

**Files:**
- Create: `src/idscanner/core/imagePreprocess.ts`, `src/idscanner/core/ocrProvider.ts`, `src/idscanner/core/tesseractProvider.ts`
- Test: `src/idscanner/core/imagePreprocess.test.ts`

**Interfaces:**
- Consumes: `IdData` (Task 2); `parseOcrLines` (Task 6).
- Produces:
  - `function preprocessForOcr(source: CanvasImageSource, srcW: number, srcH: number): HTMLCanvasElement` — grayscale + contrast, upscaled to 1000px wide.
  - `interface IdOcrProvider { extract(canvas: HTMLCanvasElement): Promise<Partial<IdData>> }`
  - `class TesseractProvider implements IdOcrProvider` using the `vie` model.

- [ ] **Step 1: Write the failing test (preprocess sizing)**

```ts
import { describe, it, expect } from 'vitest';
import { preprocessForOcr } from './imagePreprocess';

describe('preprocessForOcr', () => {
  it('scales width to 1000 and keeps aspect ratio', () => {
    const src = document.createElement('canvas');
    src.width = 2000;
    src.height = 1000;
    const out = preprocessForOcr(src, 2000, 1000);
    expect(out.width).toBe(1000);
    expect(out.height).toBe(500);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- imagePreprocess`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `imagePreprocess.ts`**

```ts
// Grayscale + contrast boost, upscaled to a fixed width for steadier OCR.
export function preprocessForOcr(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
): HTMLCanvasElement {
  const targetW = 1000;
  const scale = targetW / srcW;
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = Math.round(srcH * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const contrast = 1.4;
  const intercept = 128 * (1 - contrast);
  for (let i = 0; i < d.length; i += 4) {
    const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, contrast * gray + intercept));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- imagePreprocess`
Expected: PASS. (jsdom provides canvas sizing; pixel ops are not asserted here.)

- [ ] **Step 5: Implement `ocrProvider.ts` (interface) and `tesseractProvider.ts`**

`ocrProvider.ts`:
```ts
import { IdData } from '../../types/idData';

export interface IdOcrProvider {
  extract(canvas: HTMLCanvasElement): Promise<Partial<IdData>>;
}
```

`tesseractProvider.ts`:
```ts
import Tesseract from 'tesseract.js';
import { IdData } from '../../types/idData';
import { IdOcrProvider } from './ocrProvider';
import { parseOcrLines } from './ocrFieldParser';

export class TesseractProvider implements IdOcrProvider {
  async extract(canvas: HTMLCanvasElement): Promise<Partial<IdData>> {
    const { data } = await Tesseract.recognize(canvas, 'vie');
    const lines = data.text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return parseOcrLines(lines);
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add src/idscanner/core/imagePreprocess.ts src/idscanner/core/imagePreprocess.test.ts src/idscanner/core/ocrProvider.ts src/idscanner/core/tesseractProvider.ts
git commit -m "feat: add image preprocessing and Tesseract OCR provider

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 13: QR decoder (ZXing wrapper)

**Files:**
- Create: `src/idscanner/core/qrDecoder.ts`

**Interfaces:**
- Consumes: `@zxing/browser`.
- Produces:
  - `async function decodeQrFromImageElement(img: HTMLImageElement): Promise<string | null>`

This task is an integration wrapper around a browser API; it is verified through the Capture component (Task 18) rather than a unit test.

- [ ] **Step 1: Implement `qrDecoder.ts`**

```ts
import { BrowserMultiFormatReader } from '@zxing/browser';

const reader = new BrowserMultiFormatReader();

export async function decodeQrFromImageElement(
  img: HTMLImageElement,
): Promise<string | null> {
  try {
    const result = await reader.decodeFromImageElement(img);
    return result.getText();
  } catch {
    return null;
  }
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/idscanner/core/qrDecoder.ts
git commit -m "feat: add ZXing QR decoder wrapper

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 14: Google Apps Script backend + setup notes

**Files:**
- Create: `apps-script/Code.gs`, `apps-script/README.md`

**Interfaces:**
- Consumes: the JSON `SheetPayload` (`{ secret, row, cccdNumber }`) posted by Task 9.
- Produces: a deployed Web App URL and shared secret used in `src/config.ts` (Task 18). Returns `{status:'ok'}`, `{status:'duplicate', firstScanDate}`, or `{status:'error', message}`.

- [ ] **Step 1: Write `apps-script/Code.gs`**

```js
var SECRET = 'change-me-shared-secret'; // must equal SHARED_SECRET in src/config.ts
var SHEET_NAME = 'Scans';
var CCCD_COL = 1;       // column A
var SCANDATE_COL = 10;  // column J

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) {
      return jsonOut({ status: 'error', message: 'Unauthorized' });
    }
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    var existingDate = findScanDateByCccd(sheet, String(body.cccdNumber));
    if (existingDate !== null) {
      return jsonOut({ status: 'duplicate', firstScanDate: existingDate });
    }
    sheet.appendRow(body.row);
    return jsonOut({ status: 'ok' });
  } catch (err) {
    return jsonOut({ status: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function findScanDateByCccd(sheet, cccd) {
  var last = sheet.getLastRow();
  if (last < 2) return null; // row 1 is the header
  var values = sheet.getRange(2, 1, last - 1, SCANDATE_COL).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][CCCD_COL - 1]) === cccd) {
      return String(values[i][SCANDATE_COL - 1]);
    }
  }
  return null;
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

- [ ] **Step 2: Write `apps-script/README.md` (deploy steps)**

```markdown
# Apps Script backend

1. Create a new Google Sheet. Rename the first tab to `Scans`.
2. In row 1 add headers (column order is fixed):
   cccdNumber | oldIdNumber | fullName | dateOfBirth | gender |
   permanentAddress | issueDate | hometown | source | scanDate
3. Extensions → Apps Script. Paste `Code.gs`. Set `SECRET` to a long random
   string. Save.
4. Deploy → New deployment → type "Web app".
   - Execute as: Me
   - Who has access: Anyone
   - Deploy, copy the `/exec` URL.
5. Put the URL in `src/config.ts` as `APPS_SCRIPT_URL` and the same secret as
   `SHARED_SECRET`.
```

- [ ] **Step 3: Manual verification**

After deploying, from a terminal:
```bash
curl -L -X POST "$APPS_SCRIPT_URL" -H 'Content-Type: text/plain' \
  -d '{"secret":"<your secret>","cccdNumber":"001090012345","row":["001090012345","","Test","","","","","","manual","2026-07-01"]}'
```
Expected: `{"status":"ok"}` first time, `{"status":"duplicate","firstScanDate":"2026-07-01"}` if repeated. Confirm a row appears in the Sheet.

- [ ] **Step 4: Commit**

```bash
git add apps-script/Code.gs apps-script/README.md
git commit -m "feat: add Apps Script backend with duplicate rejection

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 15: AuthGate component

**Files:**
- Create: `src/auth/AuthGate.tsx`
- Test: `src/auth/AuthGate.test.tsx`

**Interfaces:**
- Consumes: `checkPassword`, `setUnlocked`, `isUnlocked` (Task 10); `PASSWORD_HASH` (Task 11).
- Produces: `function AuthGate({ children }: { children: React.ReactNode }): JSX.Element` — renders a Vietnamese password form until unlocked, then renders `children`.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthGate } from './AuthGate';

vi.mock('../config', () => ({
  // SHA-256 of "test"
  PASSWORD_HASH: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  APPS_SCRIPT_URL: 'url',
  SHARED_SECRET: 's',
}));

beforeEach(() => sessionStorage.clear());

describe('AuthGate', () => {
  it('hides children until the correct password is entered', async () => {
    render(<AuthGate><div>SECRET CONTENT</div></AuthGate>);
    expect(screen.queryByText('SECRET CONTENT')).toBeNull();

    await userEvent.type(screen.getByLabelText(/mật khẩu/i), 'test');
    await userEvent.click(screen.getByRole('button', { name: /đăng nhập/i }));

    expect(await screen.findByText('SECRET CONTENT')).toBeInTheDocument();
  });

  it('shows an error on a wrong password', async () => {
    render(<AuthGate><div>SECRET CONTENT</div></AuthGate>);
    await userEvent.type(screen.getByLabelText(/mật khẩu/i), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /đăng nhập/i }));
    expect(await screen.findByText(/sai mật khẩu/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- AuthGate`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `AuthGate.tsx`**

```tsx
import { useState } from 'react';
import { checkPassword, setUnlocked, isUnlocked } from './auth';
import { PASSWORD_HASH } from '../config';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlockedState] = useState(isUnlocked());
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');

  if (unlocked) return <>{children}</>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (await checkPassword(pw, PASSWORD_HASH)) {
      setUnlocked();
      setUnlockedState(true);
    } else {
      setError('Sai mật khẩu');
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 360, margin: '15vh auto', padding: 16 }}>
      <h1 style={{ fontSize: 24 }}>Đăng nhập</h1>
      <label htmlFor="pw" style={{ display: 'block', fontSize: 18, marginTop: 16 }}>
        Mật khẩu
      </label>
      <input
        id="pw"
        type="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        style={{ width: '100%', fontSize: 20, padding: 12, marginTop: 8 }}
      />
      {error && <p style={{ color: 'crimson', fontSize: 16 }}>{error}</p>}
      <button type="submit" style={{ width: '100%', fontSize: 20, padding: 14, marginTop: 16 }}>
        Đăng nhập
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- AuthGate`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/auth/AuthGate.tsx src/auth/AuthGate.test.tsx
git commit -m "feat: add shared-password AuthGate component

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 16: ReviewForm component

**Files:**
- Create: `src/idscanner/ReviewForm.tsx`
- Test: `src/idscanner/ReviewForm.test.tsx`

**Interfaces:**
- Consumes: `IdData` (Task 2).
- Produces: `function ReviewForm({ value, onConfirm }: { value: IdData; onConfirm: (data: IdData) => void }): JSX.Element` — editable Vietnamese form prefilled from `value`; calls `onConfirm` with the edited data.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReviewForm } from './ReviewForm';
import { createEmptyIdData } from '../types/idData';

describe('ReviewForm', () => {
  it('prefills fields and confirms edited data', async () => {
    const value = { ...createEmptyIdData('ocr'), fullName: 'Nguyễn Văn A' };
    const onConfirm = vi.fn();
    render(<ReviewForm value={value} onConfirm={onConfirm} />);

    const name = screen.getByLabelText(/họ và tên/i) as HTMLInputElement;
    expect(name.value).toBe('Nguyễn Văn A');

    await userEvent.clear(name);
    await userEvent.type(name, 'Trần Thị B');
    await userEvent.click(screen.getByRole('button', { name: /lưu/i }));

    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({ fullName: 'Trần Thị B', source: 'ocr' }),
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ReviewForm`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `ReviewForm.tsx`**

```tsx
import { useState } from 'react';
import { IdData } from '../types/idData';

const FIELDS: { key: keyof IdData; label: string }[] = [
  { key: 'cccdNumber', label: 'Số CCCD' },
  { key: 'oldIdNumber', label: 'Số CMND cũ' },
  { key: 'fullName', label: 'Họ và tên' },
  { key: 'dateOfBirth', label: 'Ngày sinh' },
  { key: 'gender', label: 'Giới tính' },
  { key: 'permanentAddress', label: 'Nơi thường trú' },
  { key: 'issueDate', label: 'Ngày cấp' },
  { key: 'hometown', label: 'Quê quán' },
];

export function ReviewForm({
  value,
  onConfirm,
}: {
  value: IdData;
  onConfirm: (data: IdData) => void;
}) {
  const [data, setData] = useState<IdData>(value);

  function set(key: keyof IdData, v: string) {
    setData((d) => ({ ...d, [key]: v }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(data);
      }}
      style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}
    >
      <h2 style={{ fontSize: 22 }}>Kiểm tra thông tin</h2>
      {FIELDS.map(({ key, label }) => (
        <div key={key} style={{ marginTop: 12 }}>
          <label htmlFor={key} style={{ display: 'block', fontSize: 16 }}>
            {label}
          </label>
          <input
            id={key}
            value={String(data[key] ?? '')}
            onChange={(e) => set(key, e.target.value)}
            style={{ width: '100%', fontSize: 18, padding: 10 }}
          />
        </div>
      ))}
      <button type="submit" style={{ width: '100%', fontSize: 20, padding: 14, marginTop: 16 }}>
        Lưu
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ReviewForm`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/idscanner/ReviewForm.tsx src/idscanner/ReviewForm.test.tsx
git commit -m "feat: add ReviewForm for confirming scanned fields

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 17: ToolLauncher component

**Files:**
- Create: `src/launcher/ToolLauncher.tsx`
- Test: `src/launcher/ToolLauncher.test.tsx`

**Interfaces:**
- Consumes: `react-router-dom` (`Link`).
- Produces: `function ToolLauncher(): JSX.Element` — a grid of tool cards; the ID scanner links to `/id-scanner`. Future tools are disabled placeholders.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToolLauncher } from './ToolLauncher';

describe('ToolLauncher', () => {
  it('shows the ID scanner tool linking to /id-scanner', () => {
    render(
      <MemoryRouter>
        <ToolLauncher />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: /quét cccd/i });
    expect(link).toHaveAttribute('href', '/id-scanner');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ToolLauncher`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `ToolLauncher.tsx`**

```tsx
import { Link } from 'react-router-dom';

export function ToolLauncher() {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 16 }}>
      <h1 style={{ fontSize: 26 }}>Công cụ nội bộ</h1>
      <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
        <Link
          to="/id-scanner"
          style={{
            display: 'block', padding: 24, fontSize: 22, textAlign: 'center',
            border: '2px solid #2563eb', borderRadius: 12, textDecoration: 'none',
          }}
        >
          🪪 Quét CCCD
        </Link>
        <div
          aria-disabled="true"
          style={{
            padding: 24, fontSize: 20, textAlign: 'center', color: '#9ca3af',
            border: '2px dashed #d1d5db', borderRadius: 12,
          }}
        >
          (Công cụ khác — sắp có)
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ToolLauncher`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/launcher/ToolLauncher.tsx src/launcher/ToolLauncher.test.tsx
git commit -m "feat: add tool launcher with ID scanner card

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 18: Capture component (camera + photo import)

**Files:**
- Create: `src/idscanner/Capture.tsx`

**Interfaces:**
- Consumes: `decodeQrFromImageElement` (Task 13); `preprocessForOcr` (Task 12); `TesseractProvider` (Task 12); `parseQrFront` (Task 4); `createEmptyIdData` (Task 2); `IdData` (Task 2).
- Produces: `function Capture({ onResult }: { onResult: (data: IdData) => void }): JSX.Element` — offers "Chụp ảnh" (live camera with card frame), "Chọn ảnh có sẵn" (file input `accept="image/*"`), and "Nhập tay" (manual). For any captured/selected image it tries QR first, then OCR, and calls `onResult` with the best `IdData`.

This is a device-integration component, verified manually (Task 19). Keep logic thin; delegate to the tested modules.

- [ ] **Step 1: Implement `Capture.tsx`**

```tsx
import { useRef, useState } from 'react';
import { IdData, createEmptyIdData } from '../types/idData';
import { parseQrFront } from './core/qrParser';
import { decodeQrFromImageElement } from './core/qrDecoder';
import { preprocessForOcr } from './core/imagePreprocess';
import { TesseractProvider } from './core/tesseractProvider';

const ocr = new TesseractProvider();

async function imageFromFile(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = rej;
    img.src = url;
  });
  return img;
}

export function Capture({ onResult }: { onResult: (data: IdData) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  async function handleImage(img: HTMLImageElement) {
    setBusy(true);
    try {
      setStatus('Đang tìm mã QR…');
      const qr = await decodeQrFromImageElement(img);
      const parsed = qr ? parseQrFront(qr) : null;
      if (parsed) {
        onResult(parsed);
        return;
      }
      setStatus('Không có QR. Đang đọc chữ (OCR)…');
      const canvas = preprocessForOcr(img, img.naturalWidth, img.naturalHeight);
      const fields = await ocr.extract(canvas);
      onResult({ ...createEmptyIdData('ocr'), ...fields });
    } finally {
      setBusy(false);
      setStatus('');
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImage(await imageFromFile(file));
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <h2 style={{ fontSize: 22 }}>Quét CCCD</h2>
      {busy && <p style={{ fontSize: 18 }}>{status}</p>}

      <button
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        style={{ width: '100%', fontSize: 20, padding: 16, marginTop: 12 }}
      >
        📷 Chụp ảnh / Chọn ảnh có sẵn
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFile}
        style={{ display: 'none' }}
      />

      <button
        onClick={() => onResult(createEmptyIdData('manual'))}
        disabled={busy}
        style={{ width: '100%', fontSize: 18, padding: 14, marginTop: 12 }}
      >
        ✍️ Nhập tay
      </button>

      <p style={{ fontSize: 14, color: '#6b7280', marginTop: 12 }}>
        Mẹo: chụp rõ, đủ sáng, lấy hết thẻ trong khung. Nếu sai, bạn vẫn sửa
        được ở bước sau.
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/idscanner/Capture.tsx
git commit -m "feat: add capture component (QR-first, OCR fallback, manual)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 19: ID scanner page, app routing & duplicate UX

**Files:**
- Create: `src/idscanner/IdScannerPage.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: `Capture` (Task 18); `ReviewForm` (Task 16); `submitToSheet` (Task 9); `enqueue`, `queueCount` (Task 8); `ToolLauncher` (Task 17); `AuthGate` (Task 15); `APPS_SCRIPT_URL`, `SHARED_SECRET` (Task 11); `IdData` (Task 2).
- Produces: a wired SPA — `AuthGate` wraps a router with `/` (launcher) and `/id-scanner` (scan → review → save).

- [ ] **Step 1: Implement `IdScannerPage.tsx`**

```tsx
import { useState } from 'react';
import { IdData } from '../types/idData';
import { Capture } from './Capture';
import { ReviewForm } from './ReviewForm';
import { submitToSheet } from './services/sheetSubmitter';
import { enqueue, queueCount } from './services/offlineQueue';
import { APPS_SCRIPT_URL, SHARED_SECRET } from '../config';

type Stage = 'capture' | 'review' | 'saved' | 'duplicate';

export function IdScannerPage() {
  const [stage, setStage] = useState<Stage>('capture');
  const [draft, setDraft] = useState<IdData | null>(null);
  const [message, setMessage] = useState('');

  function reset() {
    setDraft(null);
    setMessage('');
    setStage('capture');
  }

  async function confirm(data: IdData) {
    const withDate: IdData = { ...data, scanDate: new Date().toISOString() };
    const r = await submitToSheet(withDate, APPS_SCRIPT_URL, SHARED_SECRET);
    if (r.status === 'ok') {
      setStage('saved');
    } else if (r.status === 'duplicate') {
      setMessage(`Người này đã được lưu ngày ${r.firstScanDate}`);
      setStage('duplicate');
    } else {
      enqueue(withDate);
      setMessage(`Mất mạng — đã lưu tạm (${queueCount()} chờ gửi).`);
      setStage('saved');
    }
  }

  if (stage === 'capture') {
    return (
      <Capture
        onResult={(d) => {
          setDraft(d);
          setStage('review');
        }}
      />
    );
  }
  if (stage === 'review' && draft) {
    return <ReviewForm value={draft} onConfirm={confirm} />;
  }
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16, textAlign: 'center' }}>
      <h2 style={{ fontSize: 22 }}>{stage === 'duplicate' ? 'Đã có sẵn' : 'Đã lưu'}</h2>
      {message && <p style={{ fontSize: 18 }}>{message}</p>}
      <button onClick={reset} style={{ width: '100%', fontSize: 20, padding: 14, marginTop: 16 }}>
        Quét tiếp
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Wire `src/App.tsx`**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthGate } from './auth/AuthGate';
import { ToolLauncher } from './launcher/ToolLauncher';
import { IdScannerPage } from './idscanner/IdScannerPage';

export default function App() {
  return (
    <AuthGate>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ToolLauncher />} />
          <Route path="/id-scanner" element={<IdScannerPage />} />
        </Routes>
      </BrowserRouter>
    </AuthGate>
  );
}
```

- [ ] **Step 3: Ensure `src/main.tsx` mounts `App`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 4: Run the full test suite and type-check**

Run: `npm test && npx tsc --noEmit`
Expected: all tests PASS, no type errors.

- [ ] **Step 5: Manual end-to-end check**

Run: `npm run dev`, open on a phone (same network or via tunnel).
- Enter the shared password → launcher appears.
- Tap "Quét CCCD" → tap capture → take a photo of a CCCD with a QR → fields prefill → "Lưu" → "Đã lưu" → confirm a row in the Sheet.
- Scan the same card again → "Người này đã được lưu ngày …" (duplicate blocked).
- Import a gallery photo and a no-QR/old card → OCR fills the form, accents intact, editable.

- [ ] **Step 6: Commit**

```bash
git add src/idscanner/IdScannerPage.tsx src/App.tsx src/main.tsx
git commit -m "feat: wire scanner flow, routing, and duplicate UX

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 20: Build & deploy

**Files:**
- Create: `DEPLOY.md`

**Interfaces:**
- Consumes: everything above.
- Produces: a static build deployed to a host pointed at nongsanhoaduong.store.

- [ ] **Step 1: Fill real values into `src/config.ts`**

Set `APPS_SCRIPT_URL`, `SHARED_SECRET` (must match `Code.gs` `SECRET`), and `PASSWORD_HASH` (SHA-256 of the chosen staff password — see comment in `config.example.ts`).

- [ ] **Step 2: Production build**

Run: `npm run build`
Expected: a `dist/` folder, no errors.

- [ ] **Step 3: Local preview**

Run: `npm run preview` and re-check the end-to-end flow from Task 19 Step 5.

- [ ] **Step 4: Write `DEPLOY.md`**

```markdown
# Deploy

1. Deploy the Apps Script backend (see `apps-script/README.md`); copy the URL.
2. Fill `src/config.ts` (APPS_SCRIPT_URL, SHARED_SECRET, PASSWORD_HASH).
3. `npm run build` → upload `dist/` to a static host
   (Cloudflare Pages / Netlify / Vercel). SPA fallback: route all paths to
   `index.html`.
4. Point `nongsanhoaduong.store` at the host. HTTPS only.
5. Share the URL + the staff password with the 2–4 staff.
```

- [ ] **Step 5: Commit**

```bash
git add DEPLOY.md
git commit -m "docs: add deployment guide

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review Notes

- **Spec coverage:** hub shell (Tasks 15, 17, 19) ✓; shared-password login (10, 15) ✓; QR-first parse (4, 13) ✓; tolerant parser/no-throw (4) ✓; Tesseract `vie` OCR + preprocess + swappable provider (12) ✓; camera + photo import (18) ✓; manual entry / never a dead end (16, 18) ✓; review-before-save (16, 19) ✓; fresh Sheet fixed columns + timestamp, no operator (7, 14) ✓; block-and-tell duplicates authoritative in Apps Script + session-safe (9, 14, 19) ✓; offline queue (8, 19) ✓; privacy/in-browser only (12, 18) ✓; Vietnamese low-tech UI (15, 16, 17, 18, 19) ✓; future-tool placeholder (17) ✓; tests on pure logic (3–10, 12) ✓.
- **Placeholder scan:** none — every code step has complete content.
- **Type consistency:** `IdData`/`createEmptyIdData`, `parseQrFront → IdData|null`, `parseOcrLines → Partial<IdData>`, `buildSheetPayload → SheetPayload`, `submitToSheet → SubmitResult`, `IdOcrProvider.extract(canvas)` are used identically across producing and consuming tasks.
