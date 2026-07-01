import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadQueue,
  saveQueue,
  enqueue,
  clearQueue,
  queueCount,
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
