export function isValidCccdNumber(value: string): boolean {
  return /^\d{12}$/.test(value.trim());
}
