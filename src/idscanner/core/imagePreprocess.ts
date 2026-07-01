/**
 * Preprocesses an image source for OCR:
 *  - Upscales to TARGET_WIDTH pixels wide (aspect-ratio preserved)
 *  - Converts to grayscale and applies a simple contrast boost
 *
 * @param source  Any CanvasImageSource (HTMLCanvasElement, HTMLImageElement, …)
 * @param srcW    Pixel width of the source
 * @param srcH    Pixel height of the source
 * @returns       A new HTMLCanvasElement ready for Tesseract
 */

const TARGET_WIDTH = 1000;

export function preprocessForOcr(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
): HTMLCanvasElement {
  if (srcW <= 0 || srcH <= 0) {
    const fallback = document.createElement('canvas');
    fallback.width = 1;
    fallback.height = 1;
    return fallback;
  }

  const scale = TARGET_WIDTH / srcW;
  const outW = TARGET_WIDTH;
  const outH = Math.round(srcH * scale);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;

  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

  // Draw the source image scaled to the output canvas
  ctx.drawImage(source, 0, 0, outW, outH);

  // Grayscale + contrast boost
  const imageData = ctx.getImageData(0, 0, outW, outH);
  const d = imageData.data;

  const CONTRAST = 1.5; // contrast factor

  for (let i = 0; i < d.length; i += 4) {
    // Luminance (perceived brightness)
    const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

    // Apply contrast around mid-point 128
    const contrasted = Math.min(255, Math.max(0, CONTRAST * (gray - 128) + 128));

    d[i] = contrasted;
    d[i + 1] = contrasted;
    d[i + 2] = contrasted;
    // alpha (d[i+3]) is left unchanged
  }

  ctx.putImageData(imageData, 0, 0);

  return canvas;
}
