import { IdData } from '../../types/idData';

/**
 * Contract for any OCR provider that extracts ID-card fields from a canvas.
 */
export interface IdOcrProvider {
  extract(canvas: HTMLCanvasElement): Promise<Partial<IdData>>;
}
