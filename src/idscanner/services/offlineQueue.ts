import type { IdData } from '../../types/idData';

const KEY = 'pendingScans';

export function loadQueue(): IdData[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as IdData[];
  } catch {
    return [];
  }
}

export function saveQueue(items: IdData[]): void {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function enqueue(item: IdData): void {
  const items = loadQueue();
  items.push(item);
  saveQueue(items);
}

export function clearQueue(): void {
  localStorage.removeItem(KEY);
}

export function queueCount(): number {
  return loadQueue().length;
}
