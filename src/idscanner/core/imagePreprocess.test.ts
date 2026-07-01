import { beforeAll, describe, it, expect, vi } from 'vitest';

beforeAll(() => {
  // jsdom has no 2D canvas backend; stub just enough for the sizing logic.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    return {
      drawImage: () => {},
      getImageData: () => ({
        data: new Uint8ClampedArray(this.width * this.height * 4),
      }),
      putImageData: () => {},
    } as unknown as CanvasRenderingContext2D;
  });
});

import { preprocessForOcr } from './imagePreprocess';

describe('preprocessForOcr', () => {
  it('scales output canvas to 1000 px wide, preserving aspect ratio', () => {
    const src = document.createElement('canvas');
    src.width = 2000;
    src.height = 1000;

    const out = preprocessForOcr(src, 2000, 1000);

    expect(out.width).toBe(1000);
    expect(out.height).toBe(500);
  });
});
