import { describe, it, expect } from 'vitest';
import { FONT_CATALOG } from '../fonts';

describe('FONT_CATALOG', () => {
  it('incluye las 18 familias libres propuestas con IDs únicos', () => {
    expect(FONT_CATALOG.length).toBe(18);
    const ids = FONT_CATALOG.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('contiene las familias Adobe, Times, máquina de escribir, cómic, cursiva, manuscrita, consola, gótica y reloj LCD/LED', () => {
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
      'Inconsolata',
      'IBM Plex Mono',
      'UnifrakturMaguntia',
      'Pirata One',
      'DSEG14 Classic',
    ]) {
      expect(names).toContain(expected);
    }
  });

  it('todas las fuentes tienen family no vacío, licencia libre (SIL OFL 1.1 o Apache 2.0) y origen en GitHub', () => {
    for (const font of FONT_CATALOG) {
      expect(font.family.trim().length).toBeGreaterThan(0);
      expect(['SIL OFL 1.1', 'Apache 2.0']).toContain(font.license);
      expect(font.sourceRepo.trim().length).toBeGreaterThan(0);
      expect(font.sourceUrl.startsWith('https://github.com/')).toBe(true);
    }
  });
});
