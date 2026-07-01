import Tesseract from 'tesseract.js';
import { IdData } from '../../types/idData';
import { IdOcrProvider } from './ocrProvider';
import { parseOcrLines } from './ocrFieldParser';

/**
 * OCR provider backed by Tesseract.js using the Vietnamese language model.
 */
export class TesseractProvider implements IdOcrProvider {
  async extract(canvas: HTMLCanvasElement): Promise<Partial<IdData>> {
    const result = await Tesseract.recognize(canvas, 'vie');
    const lines = result.data.text.split('\n');
    return parseOcrLines(lines);
  }
}
