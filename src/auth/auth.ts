const STORAGE_KEY = 'unlocked'

export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input)
  const buffer = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function checkPassword(input: string, expectedHash: string): Promise<boolean> {
  const hash = await sha256Hex(input)
  return hash === expectedHash
}

export function setUnlocked(): void {
  sessionStorage.setItem(STORAGE_KEY, '1')
}

export function isUnlocked(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === '1'
}
