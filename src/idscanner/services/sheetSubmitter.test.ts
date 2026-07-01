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
