import { BrowserMultiFormatReader } from '@zxing/browser';

const reader = new BrowserMultiFormatReader();

export async function decodeQrFromImageElement(
  img: HTMLImageElement,
): Promise<string | null> {
  try {
    const result = await reader.decodeFromImageElement(img);
    return result.getText();
  } catch {
    return null;
  }
}
