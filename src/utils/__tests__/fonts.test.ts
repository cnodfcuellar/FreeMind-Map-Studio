import { describe, it, expect } from 'vitest';
import { FONT_CATALOG } from '../fonts';

describe('FONT_CATALOG', () => {
  it('incluye al menos las 12 familias libres propuestas con IDs únicos', () => {
    expect(FONT_CATALOG.length).toBeGreaterThanOrEqual(12);
    const ids = FONT_CATALOG.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('contiene las familias Adobe, Times, máquina de escribir, cómic, cursiva, manuscrita y LED', () => {
    const names = FONT_CATALOG.map((f) => f.name);
    for (const expected of [
      'Plus Jakarta Sans',
      'Source Sans 3',
      'Source Serif 4',
      'Source Code Pro',
      'JetBrains Mono',
      'Tinos',
      'Special Elite',
      'Comic Neue',
      'Bangers',
      'Dancing Script',
      'Caveat',
      'Orbitron',
      'VT323',
    ]) {
      expect(names).toContain(expected);
    }
  });

  it('todas las fuentes tienen family no vacío y licencia libre (SIL OFL 1.1 o Apache 2.0)', () => {
    for (const font of FONT_CATALOG) {
      expect(font.family.trim().length).toBeGreaterThan(0);
      expect(['SIL OFL 1.1', 'Apache 2.0']).toContain(font.license);
    }
  });
});
