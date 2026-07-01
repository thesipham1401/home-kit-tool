import { IdData } from '../../types/idData';
import { buildSheetPayload } from '../core/sheetPayload';

export type SubmitResult =
  | { status: 'ok' }
  | { status: 'duplicate'; firstScanDate: string }
  | { status: 'offline' }                         // fetch threw (network) — queue & retry
  | { status: 'server-error'; message: string };  // server responded, not ok/duplicate — do NOT queue

export async function submitToSheet(
  data: IdData,
  endpoint: string,
  secret: string,
  fetchFn: typeof fetch = fetch,
): Promise<SubmitResult> {
  try {
    const payload = buildSheetPayload(data, secret);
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
    return { status: 'server-error', message: String(json.message ?? 'Unknown error') };
  } catch {
    return { status: 'offline' };
  }
}
