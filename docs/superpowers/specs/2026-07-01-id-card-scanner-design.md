# Design: nongsanhoaduong.store Internal Tools Hub + Tool #1 ID Card Scanner

- **Date:** 2026-07-01
- **Site:** https://www.nongsanhoaduong.store
- **Audience:** 2–4 internal staff (low-tech friendly)
- **Status:** Approved design, ready for implementation plan

## 1. Purpose

Build a small internal web app where staff can pick a tool that helps them work
more efficiently. The first tool is a **Vietnamese ID card scanner** that reads a
person's information from their ID card and saves it to a shared Google Sheet.

The site is built as a **hub**: a simple launcher of tool cards. Tool #1 (ID
scanner) is specified in full here. Future tools are placeholders only and will
each get their own spec.

## 2. Goals & non-goals

### Goals
- One website, usable on **both phone and desktop**.
- Read ID data primarily from the card's **QR code** (exact, no OCR needed).
- Fall back to **in-browser OCR (Tesseract `vie`)** when there is no readable QR.
- Let staff **capture with the camera OR import an existing photo** from the phone.
- Always end on a **review/edit screen** so a human confirms before saving.
- Append confirmed records to a **fresh Google Sheet** via Google Apps Script.
- **Reject duplicates**: one row per person (by CCCD number) — see §8.
- Be **simple and low-tech friendly** (see §10).

### Non-goals (YAGNI)
- Per-user accounts / individual logins (one shared password instead).
- Editing or reading back past Sheet rows inside the app.
- Analytics / dashboards.
- A cloud OCR service (kept swappable for later, not built now).
- Native mobile app.

## 3. Architecture (Approach A: static app + Apps Script)

```
Browser (static SPA)                         Google
┌───────────────────────────────┐            ┌─────────────────────┐
│ Shared-password gate           │            │ Apps Script Web App │
│ Tool launcher                  │  HTTPS     │  doPost(secret,row) │
│ ID Scanner tool:               │ ─────────► │      ↓              │
│  Capture (camera / upload)     │   POST     │  Google Sheet       │
│  QrDecoder (ZXing)             │            └─────────────────────┘
│  IdOcrProvider → Tesseract     │
│  ReviewForm                    │
│  SheetSubmitter (+ local queue)│
└───────────────────────────────┘
```

- **Frontend:** React + Vite + TypeScript, built to static files.
- **Hosting:** any static host (Cloudflare Pages / Netlify / Vercel free tier)
  pointed at `nongsanhoaduong.store`. No server to run.
- **Backend:** existing-style Google Apps Script web app that appends a row to
  the Sheet, authenticated with a shared secret sent in the request body. Before
  appending it looks up the `cccdNumber` across the whole Sheet and **rejects
  duplicates** (see §8), returning the date the person was first saved.
- **All image processing is client-side.** ID photos are never uploaded to a
  server (privacy win, and the reason Tesseract was chosen over a cloud OCR).

### Component responsibilities

| Unit | Does | Depends on |
|------|------|------------|
| `AuthGate` | Check shared password, hold unlock flag in `sessionStorage` | — |
| `ToolLauncher` | Show tool cards, route to a tool | router |
| `Capture` | Phone: live camera + "pick photo"; Desktop: upload | browser camera/file APIs |
| `QrDecoder` | Decode a QR from a live frame or a still image | `@zxing/browser` |
| `qrParser` | Pure: pipe string → `IdData` (tolerant) | date utils, validator |
| `IdOcrProvider` | Interface: `extract(image) → Partial<IdData>` | — |
| `TesseractProvider` | `vie` OCR + field parser (current impl) | `tesseract.js` |
| `ocrPipeline` | Preprocess image → provider → fields | `IdOcrProvider` |
| `ReviewForm` | Prefilled editable form, validates before save | — |
| `SheetSubmitter` | POST confirmed record; queue locally on failure | Apps Script |

Each unit has one purpose and a defined interface so it can be tested alone and
the OCR engine can be swapped without touching the rest of the app.

## 4. Data model

```ts
interface IdData {
  cccdNumber: string;        // 12 digits
  oldIdNumber: string;       // old CMND (9 digits) if present
  fullName: string;
  dateOfBirth: string;       // dd/mm/yyyy for display
  gender: string;            // Nam / Nữ
  permanentAddress: string;
  issueDate: string;         // dd/mm/yyyy for display
  hometown: string;          // Quê quán (OCR/manual only; not in QR)
  scanDate: string;          // timestamp, set at save time
  source: 'qr' | 'ocr' | 'manual';
}
```

This is a **fresh Google Sheet**. The row/column order is defined by the app and
documented so the Apps Script and the app stay in sync. There is **no operator /
"who scanned it" field** — only the `scanDate` timestamp. `source` lets you see
in the Sheet how each row was captured. `cccdNumber` is the unique key used for
duplicate detection (§8).

## 5. ID card formats & QR parsing

### QR format (CCCD chip card / 2024 Căn cước)
The QR contains **7 pipe-separated fields**:

```
cccdNumber | oldCMND | fullName | DOB(ddmmyyyy) | gender | permanentAddress | issueDate(ddmmyyyy)
```

When the QR reads, the fields are **exact** — full Vietnamese accents preserved,
no OCR involved. This is the primary, preferred path.

### Robustness fix (lesson from the previous attempt)
The earlier parser did `if (parts.length != 7) throw FormatException(...)`, so a
single malformed QR broke the flow. The new `qrParser`:
- trims fields, validates the 12-digit `cccdNumber`, converts `ddmmyyyy → dd/mm/yyyy`;
- on **any** mismatch (wrong field count, bad number) does **not throw** — it
  returns "unrecognized" and the app falls back to the OCR/manual path.

### Cards without a usable QR
Old CMND cards or damaged/blurred QRs have no QR data → OCR or manual entry.

## 6. OCR pipeline — why it won't repeat the failure

The previous OCR failed for three specific reasons; each is fixed here.

1. **Wrong model.** It used Google ML Kit's *Latin* recognizer, which does not
   represent Vietnamese diacritics (`Nguyễn → Nguyen`, addresses corrupted).
   → Use Tesseract's actual **`vie`** trained data (`vie+eng` for mixed labels).
2. **No preprocessing.** Raw phone photos OCR poorly.
   → In-browser canvas pipeline before OCR: crop to the on-screen card frame,
   convert to grayscale, boost contrast, and upscale to ~1000px wide.
3. **Stripped accents from values + no human check.**
   → Diacritics are stripped **only to match labels** (e.g. `"ho va ten"`),
   never from the captured value. Every OCR scan then lands on the
   **Review/Edit screen** with low-confidence fields highlighted; nothing is
   saved until a person confirms. Imperfect OCR is acceptable because a human
   always reviews.

### Swappable engine
`IdOcrProvider` is an interface. `TesseractProvider` is the current
implementation. A `FptAiProvider` / `GoogleVisionProvider` (Vietnamese-ID cloud
OCR) can be dropped in later for higher accuracy without changing the UI or flow.

## 7. User flow

### Phone
1. Open site → enter shared password.
2. Tap **"Quét CCCD" (ID Card Scanner)**.
3. Choose **"Chụp ảnh"** (camera, with a card-frame overlay) or
   **"Chọn ảnh có sẵn"** (pick an existing photo).
4. App tries to **decode the QR** from the frame/photo → fields fill instantly.
   If no QR, it runs **preprocess + OCR**.
5. **Review/Edit** screen (prefilled). Staff fix anything, then **Confirm**.
6. Row appended to the Sheet → "Đã lưu. Quét tiếp?" (Saved. Scan next?).

### Desktop
Same flow, but **upload an image** instead of a live camera. Manual entry is
available at any time.

Both routes (camera and imported photo) run through the same QR-then-OCR logic.

## 8. Error handling

| Situation | Behaviour |
|-----------|-----------|
| Malformed / unreadable QR | Silent fallback to OCR/manual — never crashes |
| OCR empty or fails | Show blank Review form for manual entry |
| Apps Script unreachable | Save to `localStorage` queue; show pending count; auto-retry on next submit + manual "Retry" button |
| Camera permission denied | On-screen help + automatic fallback to photo upload |

There is **never a dead end** — staff can always type the fields in by hand.

### Duplicate handling (block & tell)
- **Source of truth = the Sheet.** On save, the Apps Script searches the whole
  Sheet for the `cccdNumber`. If it already exists, it **does not append a new
  row** and returns the original `scanDate`.
- The app then shows: *"Người này đã được lưu ngày [date]"* ("This person was
  already saved on [date]") and returns to scanning — no duplicate is created.
- **One row per person, guaranteed**, even across different staff/devices.
- A fast in-browser check also warns if the same `cccdNumber` was just scanned
  this session, so staff get instant feedback without a round-trip. The Apps
  Script check is authoritative.

## 9. Security & privacy (honest limits)

- HTTPS only.
- ID images are processed **in the browser and never uploaded** (Tesseract local).
- The shared password is a **front-end gate, not hard security** — adequate for
  an internal 2–4 person tool behind an obscure URL, plus the Apps Script shared
  secret on writes. If real per-user security is ever needed, that is Approach B
  (a small backend), out of scope here.

## 10. Simplicity / low-tech principles

This is the primary UX constraint, not an afterthought:
- **Vietnamese-language UI** throughout.
- **Large buttons, large readable text.**
- **One clear primary action per screen** (scan → confirm → done).
- **Fewest possible steps**; no settings screen, no jargon.
- **Forgiving:** every error path offers manual entry; nothing is lost.

## 11. Tech stack

- React + Vite + TypeScript (static build).
- `@zxing/browser` — QR decoding from live frames and still images.
- `tesseract.js` with the `vie` trained data — OCR fallback.
- Minimal styling (plain CSS or Tailwind), large-touch-target layout.
- Google Apps Script (existing approach) for the Sheet write endpoint.

## 12. Testing

TDD on the pure logic:
- `qrParser` — valid 7-field, malformed (no throw), bad number, date conversion.
- date conversion utilities.
- OCR field parser — label matching keeps accented values.
- Sheet payload builder — correct column order, `source` value, timestamp.
- Duplicate detection — Apps Script blocks an existing `cccdNumber` and returns
  the original date; a brand-new number is appended.

Camera capture and live scanning are verified manually on a phone.

## 13. Future tools (placeholders)

The launcher reserves space for additional efficiency tools (Tool #2+). Each
will be specified separately. Adding one is a new card + a new route; the hub
shell, auth gate, and Sheet-submit pattern are reusable.
