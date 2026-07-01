export function qrDateToDisplay(raw: string): string {
  const trimmed = raw.trim();
  if (!/^\d{8}$/.test(trimmed)) return '';
  return `${trimmed.slice(0, 2)}/${trimmed.slice(2, 4)}/${trimmed.slice(4)}`;
}
