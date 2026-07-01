import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadQueue,
  saveQueue,
  enqueue,
  clearQueue,
  queueCount,
  flushQueue,
} from './offlineQueue';
import { createEmptyIdData } from '../../types/idData';

describe('offlineQueue', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty', () => {
    expect(queueCount()).toBe(0);
  });

  it('enqueues and loads items', () => {
    enqueue(createEmptyIdData('qr'));
    enqueue(createEmptyIdData('ocr'));
    expect(queueCount()).toBe(2);
    const items = loadQueue();
    expect(items).toHaveLength(2);
    expect(items[0].source).toBe('qr');
    expect(items[1].source).toBe('ocr');
  });

  it('clears the queue', () => {
    enqueue(createEmptyIdData('manual'));
    clearQueue();
    expect(queueCount()).toBe(0);
  });

  it('returns [] on corrupt storage', () => {
    localStorage.setItem('pendingScans', 'not-valid-json');
    expect(loadQueue()).toEqual([]);
  });
});

describe('flushQueue', () => {
  beforeEach(() => localStorage.clear());

  it('empties queue and returns 0 when send returns ok', async () => {
    enqueue(createEmptyIdData('qr'));
    enqueue(createEmptyIdData('manual'));
    const count = await flushQueue(() => Promise.resolve({ status: 'ok' }));
    expect(count).toBe(0);
    expect(queueCount()).toBe(0);
  });

  it('keeps all items when send returns offline', async () => {
    enqueue(createEmptyIdData('qr'));
    enqueue(createEmptyIdData('ocr'));
    const count = await flushQueue(() => Promise.resolve({ status: 'offline' }));
    expect(count).toBe(2);
    expect(queueCount()).toBe(2);
  });

  it('drops server-error items (non-retryable) and keeps only offline ones', async () => {
    const item1 = { ...createEmptyIdData('qr'), cccdNumber: 'aaa' };
    const item2 = { ...createEmptyIdData('ocr'), cccdNumber: 'bbb' };
    const item3 = { ...createEmptyIdData('manual'), cccdNumber: 'ccc' };
    enqueue(item1);
    enqueue(item2);
    enqueue(item3);

    let call = 0;
    const count = await flushQueue(() => {
      call++;
      if (call === 1) return Promise.resolve({ status: 'server-error' });
      if (call === 2) return Promise.resolve({ status: 'offline' });
      return Promise.resolve({ status: 'ok' });
    });

    // item2 (offline) kept; item1 (server-error) and item3 (ok) dropped
    expect(count).toBe(1);
    expect(queueCount()).toBe(1);
    const remaining = loadQueue();
    expect(remaining[0].cccdNumber).toBe('bbb');
  });
});
