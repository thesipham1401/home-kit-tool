import { describe, it, expect, beforeEach } from 'vitest'
import { sha256Hex, checkPassword, setUnlocked, isUnlocked } from './auth'

describe('sha256Hex', () => {
  it('hashes "test" to the known SHA-256', async () => {
    const hash = await sha256Hex('test')
    expect(hash).toBe('9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08')
  })
})

describe('checkPassword', () => {
  it('returns true when input matches expected hash', async () => {
    const result = await checkPassword('test', '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08')
    expect(result).toBe(true)
  })
  it('returns false when input does not match', async () => {
    const result = await checkPassword('wrong', '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08')
    expect(result).toBe(false)
  })
})

describe('setUnlocked / isUnlocked', () => {
  beforeEach(() => sessionStorage.clear())
  it('starts locked', () => {
    expect(isUnlocked()).toBe(false)
  })
  it('is unlocked after setUnlocked()', () => {
    setUnlocked()
    expect(isUnlocked()).toBe(true)
  })
})
