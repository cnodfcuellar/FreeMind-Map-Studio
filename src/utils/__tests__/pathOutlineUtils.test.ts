import { describe, it, expect, afterEach } from 'vitest';
import {
  generatePathZigzag,
  generatePathWavy,
  generatePathDiamonds,
} from '../pathOutlineUtils';

describe('pathOutlineUtils', () => {
  const rectPath = 'M 0 0 H 100 V 100 H 0 Z';
  const origTotalLength = Object.getOwnPropertyDescriptor(SVGElement.prototype, 'getTotalLength');
  const origPointAtLength = Object.getOwnPropertyDescriptor(SVGElement.prototype, 'getPointAtLength');

  afterEach(() => {
    if (origTotalLength) {
      Object.defineProperty(SVGElement.prototype, 'getTotalLength', origTotalLength);
    } else {
      delete (SVGElement.prototype as unknown as Record<string, unknown>).getTotalLength;
    }
    if (origPointAtLength) {
      Object.defineProperty(SVGElement.prototype, 'getPointAtLength', origPointAtLength);
    } else {
      delete (SVGElement.prototype as unknown as Record<string, unknown>).getPointAtLength;
    }
  });

  function mockSquarePerimeter(side = 100) {
    const total = side * 4;
    Object.defineProperty(SVGElement.prototype, 'getTotalLength', {
      configurable: true,
      value: () => total,
    });
    Object.defineProperty(SVGElement.prototype, 'getPointAtLength', {
      configurable: true,
      value: (s: number) => {
        const d = ((s % total) + total) % total;
        if (d <= side) return { x: d, y: 0 };
        if (d <= side * 2) return { x: side, y: d - side };
        if (d <= side * 3) return { x: side - (d - side * 2), y: side };
        return { x: 0, y: side - (d - side * 3) };
      },
    });
  }

  it('hace fallback seguro en jsdom cuando getTotalLength no existe', () => {
    expect(generatePathZigzag(rectPath, 8, 16)).toBe(rectPath);
    expect(generatePathWavy(rectPath, 8, 24)).toBe(rectPath);
    expect(generatePathDiamonds(rectPath, 10, 4)).toEqual([]);
  });

  it('generatePathZigzag genera comandos M, L y Z sobre un perímetro medible', () => {
    mockSquarePerimeter(100);
    const out = generatePathZigzag('M 0 0 L 100 0 L 100 100 L 0 100 Z', 10, 20);
    expect(out.startsWith('M ')).toBe(true);
    expect(out.includes(' L ')).toBe(true);
    expect(out.endsWith('Z')).toBe(true);
  });

  it('generatePathWavy genera una onda senoidal cerrada', () => {
    mockSquarePerimeter(120);
    const out = generatePathWavy('M 0 0 L 120 0 L 120 120 L 0 120 Z', 8, 30);
    expect(out.startsWith('M ')).toBe(true);
    expect(out.split(' L ').length).toBeGreaterThan(20);
    expect(out.endsWith('Z')).toBe(true);
  });

  it('generatePathDiamonds devuelve polígonos rombo de 4 vértices', () => {
    mockSquarePerimeter(100);
    const diamonds = generatePathDiamonds('M 0 0 L 100 0 L 100 100 L 0 100 Z', 20, 4);
    expect(diamonds.length).toBe(20);
    diamonds.forEach((pts) => {
      expect(pts.trim().split(/\s+/).length).toBe(4);
    });
  });
});
