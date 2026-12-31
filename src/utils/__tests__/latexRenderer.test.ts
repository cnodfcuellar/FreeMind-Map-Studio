import { describe, it, expect } from 'vitest';
import { hasLatexDelimiters, parseLatexSegments } from '../latexRenderer';

describe('latexRenderer (v3.4 #11b)', () => {
  it('detecta fórmulas inline $...$ y bloque $$...$$', () => {
    expect(hasLatexDelimiters('Energía $E = mc^2$')).toBe(true);
    expect(hasLatexDelimiters('$$\\frac{a+b}{2}$$')).toBe(true);
    expect(hasLatexDelimiters('Cuesta $100 hoy')).toBe(false);
    expect(hasLatexDelimiters('Precio $10 y $20')).toBe(false);
    expect(hasLatexDelimiters('Sin dólar')).toBe(false);
  });

  it('separa correctamente texto, escapado \\$ y bloques matemáticos', () => {
    const segs = parseLatexSegments('Valor \\$5 y $x^2 + 1$ luego $$\\sum_{i=1}^n i$$.');
    expect(segs).toEqual([
      { type: 'text', value: 'Valor $5 y ' },
      { type: 'math', value: 'x^2 + 1', display: false },
      { type: 'text', value: ' luego ' },
      { type: 'math', value: '\\sum_{i=1}^n i', display: true },
      { type: 'text', value: '.' },
    ]);
  });
});
