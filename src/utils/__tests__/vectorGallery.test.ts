import { describe, it, expect } from 'vitest';
import { VECTOR_GALLERY, VECTOR_GALLERY_ACCENTS, VECTOR_COLLECTION_SOURCES } from '../vectorGallery';

describe('VECTOR_GALLERY', () => {
  it('contiene 297 ilustraciones (34 temáticas, 10 bocetos, 6 personajes, 48 marcas, 48 videojuegos y 151 doodles) con IDs únicos', () => {
    const tematicas = VECTOR_GALLERY.filter((i) => i.collection === 'tematicas');
    const bocetos = VECTOR_GALLERY.filter((i) => i.collection === 'bocetos');
    const personajes = VECTOR_GALLERY.filter((i) => i.collection === 'personajes');
    const marcas = VECTOR_GALLERY.filter((i) => i.collection === 'marcas');
    const videojuegos = VECTOR_GALLERY.filter((i) => i.collection === 'videojuegos');
    const doodles = VECTOR_GALLERY.filter((i) => i.collection === 'doodles');

    expect(tematicas.length).toBe(34);
    expect(bocetos.length).toBe(10);
    expect(personajes.length).toBe(6);
    expect(marcas.length).toBe(48);
    expect(videojuegos.length).toBe(48);
    expect(doodles.length).toBe(151);
    expect(VECTOR_GALLERY.length).toBe(297);

    const ids = VECTOR_GALLERY.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('todas las ilustraciones devuelven un data URI SVG válido', () => {
    for (const item of VECTOR_GALLERY) {
      const uri = item.getDataUri();
      expect(uri.startsWith('data:image/svg+xml;utf8,')).toBe(true);
      const decoded = decodeURIComponent(uri.replace('data:image/svg+xml;utf8,', ''));
      expect(decoded).toContain('<svg');
      expect(decoded).toContain('</svg>');
    }
  });

  it('los bocetos, personajes y videojuegos aplican dinámicamente el color de acento elegido', () => {
    const accent = '#db2777';
    expect(VECTOR_GALLERY_ACCENTS.some((a) => a.hex === accent)).toBe(true);

    const accentItems = VECTOR_GALLERY.filter((i) => i.supportsAccent);
    expect(accentItems.length).toBe(64);

    for (const item of accentItems) {
      const decoded = decodeURIComponent(item.getDataUri(accent).replace('data:image/svg+xml;utf8,', ''));
      expect(decoded).toContain(accent);
    }
  });

  it('todas las ilustraciones incluyen origen y licencia, con repositorio GitHub en colecciones externas', () => {
    for (const item of VECTOR_GALLERY) {
      expect(item.source.name.trim().length).toBeGreaterThan(0);
      expect(item.source.license.trim().length).toBeGreaterThan(0);
    }

    for (const external of ['marcas', 'videojuegos', 'doodles'] as const) {
      const src = VECTOR_COLLECTION_SOURCES[external];
      expect(src.repo).toBeTruthy();
      expect(src.url?.startsWith('https://github.com/')).toBe(true);
    }
  });
});
