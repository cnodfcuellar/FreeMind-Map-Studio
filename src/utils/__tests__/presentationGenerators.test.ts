import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { generateDefaultPresentationSlides } from '../presentationGenerator';
import { generateDefaultSpatialSlides } from '../spatialPresentationGenerator';
import {
  buildExportDeck,
  generateOdpBlob,
  resolvePresentationTheme,
  sliceSlidesByRange,
} from '../presentationOdpExporter';
import { computeMindMapLayout } from '../layoutEngine';
import { BLANK_MAP } from '../sampleMaps';
import { THEMES } from '../themes';
import type { SlideFrame, SpatialSlideCard } from '../../types/mindmap';

describe('presentationGenerator', () => {
  const layoutMap = computeMindMapLayout(structuredClone(BLANK_MAP));

  it('devuelve vacío si la raíz no está en el layout', () => {
    expect(generateDefaultPresentationSlides(structuredClone(BLANK_MAP), new Map())).toEqual([]);
  });

  it('primera slide es overview con pad 120 y segunda el nodo raíz', () => {
    const slides = generateDefaultPresentationSlides(structuredClone(BLANK_MAP), layoutMap);
    expect(slides[0].type).toBe('overview');
    expect(slides[0].id).toBe('slide-overview');
    expect(slides[0].bounds.width).toBeGreaterThanOrEqual(400);
    expect(slides[1].type).toBe('node');
    expect(slides[1].nodeId).toBe('root');
  });

  it('genera slides por rama con orden creciente', () => {
    const slides = generateDefaultPresentationSlides(structuredClone(BLANK_MAP), layoutMap);
    expect(slides.length).toBeGreaterThan(2);
    const orders = slides.map((s) => s.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });
});

describe('spatialPresentationGenerator', () => {
  it('devuelve vacío sin raíz válida', () => {
    const bad = structuredClone(BLANK_MAP);
    bad.rootId = 'fantasma';
    expect(generateDefaultSpatialSlides(bad)).toEqual([]);
  });

  it('genera tarjetas 720x440 en espiral por defecto', () => {
    const slides = generateDefaultSpatialSlides(structuredClone(BLANK_MAP));
    expect(slides.length).toBeGreaterThan(0);
    for (const s of slides) {
      expect(s.spatial.width).toBe(720);
      expect(s.spatial.height).toBe(440);
    }
  });

  it('soporta constellation y grid con posiciones distintas', () => {
    const spiral = generateDefaultSpatialSlides(structuredClone(BLANK_MAP), 'spiral');
    const grid = generateDefaultSpatialSlides(structuredClone(BLANK_MAP), 'grid');
    const constellation = generateDefaultSpatialSlides(structuredClone(BLANK_MAP), 'constellation');
    expect(spiral.length).toBe(grid.length);
    expect(constellation.length).toBe(spiral.length);
    const pos = (s: typeof spiral) => s.map((c) => `${c.spatial.x},${c.spatial.y}`).join('|');
    expect(pos(grid)).not.toBe(pos(spiral));
  });

  it('las tarjetas extraen contenido del nodo (título y subitems)', () => {
    const slides = generateDefaultSpatialSlides(structuredClone(BLANK_MAP));
    const root = slides.find((s) => s.content.nodeId === 'root');
    expect(root?.content.titleText).toBe('Idea Central');
    expect(root?.content.subItems?.length).toBe(2);
  });
});

describe('buildExportDeck y verificación real de paquete .odp', () => {
  it('resolvePresentationTheme usa el tema real del mapa cuando useMapTheme es true', () => {
    const forestMap = { ...structuredClone(BLANK_MAP), themeId: 'forest', backgroundColor: THEMES.forest.background };
    const resolved = resolvePresentationTheme(forestMap, { useMapTheme: true });
    expect(resolved.bgColor).toBe(THEMES.forest.background);
    expect(resolved.accentColor).toBe(THEMES.forest.rootBg);
    expect(resolved.isDark).toBe(false);

    const darkMap = { ...structuredClone(BLANK_MAP), themeId: 'dark', backgroundColor: THEMES.dark.background };
    const resolvedDark = resolvePresentationTheme(darkMap, { useMapTheme: true });
    expect(resolvedDark.bgColor).toBe(THEMES.dark.background);
    expect(resolvedDark.isDark).toBe(true);
  });

  it('dinámico respeta el orden personalizado de SlideFrame[]', () => {
    const frames: SlideFrame[] = [
      { id: 'f2', order: 2, title: 'Segundo Marco', type: 'node', nodeId: 'root', bounds: { x: 0, y: 0, width: 200, height: 100 } },
      { id: 'f1', order: 1, title: 'Primer Marco', type: 'overview', bounds: { x: 0, y: 0, width: 400, height: 200 } },
    ];
    const deck = buildExportDeck(structuredClone(BLANK_MAP), { sourceMode: 'dynamic', dynamicSlides: frames });
    expect(deck.map((s) => s.title)).toEqual(['Primer Marco', 'Segundo Marco']);
  });

  it('elaborada respeta el orden, títulos y notas propias de SpatialSlideCard[] y se refleja en content.xml del .odp', async () => {
    const cards: SpatialSlideCard[] = [
      {
        id: 'c2',
        order: 2,
        title: 'Impacto',
        spatial: { x: 100, y: 0, width: 720, height: 440, scale: 1, rotation: 5 },
        content: { titleText: 'Impacto Final', bodyText: 'Crecimiento 3x', notesMarkdown: 'Nota impacto' },
      },
      {
        id: 'c1',
        order: 1,
        title: 'Problema',
        spatial: { x: 0, y: 0, width: 720, height: 440, scale: 1, rotation: -4 },
        content: { titleText: 'Problema Clave', bodyText: 'Fricción alta', notesMarkdown: 'Nota problema' },
      },
    ];
    const map = { ...structuredClone(BLANK_MAP), themeId: 'sunset', backgroundColor: THEMES.sunset.background };
    const blob = await generateOdpBlob(map, {
      sourceMode: 'elaborate',
      spatialSlides: cards,
      useMapTheme: true,
      includeCover: false,
      includeNotes: true,
    });
    const zip = await JSZip.loadAsync(blob);
    const contentXml = await zip.file('content.xml')!.async('string');

    expect(contentXml.indexOf('Problema Clave')).toBeGreaterThan(-1);
    expect(contentXml.indexOf('Impacto Final')).toBeGreaterThan(contentXml.indexOf('Problema Clave'));
    expect(contentXml).toContain('Nota problema');
    expect(contentXml).toContain('Nota impacto');
    expect(contentXml).toContain(THEMES.sunset.rootBg);
    expect(contentXml.match(/<draw:page /g)?.length).toBe(2);
  });

  it('incrusta imágenes reales de marcos dinámicos en Pictures/, manifest.xml y content.xml del .odp', async () => {
    const map = structuredClone(BLANK_MAP);
    map.nodes[map.rootId].note = 'Nota del marco real';
    // 1x1 transparent PNG data URL
    const tinyPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const blob = await generateOdpBlob(map, {
      sourceMode: 'dynamic',
      dynamicSlides: [
        {
          id: 'dyn-1',
          order: 1,
          title: 'Encuadre Principal',
          type: 'branch',
          nodeId: map.rootId,
          bounds: { x: 0, y: 0, width: 800, height: 450 },
          showNotes: true,
        },
      ],
      frameImages: { 'dyn-1': tinyPng },
      includeCover: false,
      includeNotes: true,
    });
    const zip = await JSZip.loadAsync(blob);
    const picFile = zip.file('Pictures/slide_1.png');
    expect(picFile).not.toBeNull();
    const manifestXml = await zip.file('META-INF/manifest.xml')!.async('string');
    expect(manifestXml).toContain('manifest:full-path="Pictures/slide_1.png"');
    expect(manifestXml).toContain('manifest:media-type="image/png"');
    const contentXml = await zip.file('content.xml')!.async('string');
    expect(contentXml).toContain('xmlns:xlink="http://www.w3.org/1999/xlink"');
    expect(contentXml).toContain('xlink:href="Pictures/slide_1.png"');
    expect(contentXml).toContain('Nota del marco real');
    expect(contentXml).not.toContain('Exploración de Subtemas');
  });

  it('recorta diapositivas por rango Desde/Hasta en cualquier modo (sliceSlidesByRange y buildExportDeck)', () => {
    expect(sliceSlidesByRange(['a', 'b', 'c', 'd', 'e'], 2, 4)).toEqual(['b', 'c', 'd']);
    expect(sliceSlidesByRange(['a', 'b', 'c'], 0, 99)).toEqual(['a', 'b', 'c']);
    const frames: SlideFrame[] = [
      { id: 'f1', order: 1, title: 'Uno', type: 'node', bounds: { x: 0, y: 0, width: 100, height: 100 } },
      { id: 'f2', order: 2, title: 'Dos', type: 'node', bounds: { x: 0, y: 0, width: 100, height: 100 } },
      { id: 'f3', order: 3, title: 'Tres', type: 'node', bounds: { x: 0, y: 0, width: 100, height: 100 } },
      { id: 'f4', order: 4, title: 'Cuatro', type: 'node', bounds: { x: 0, y: 0, width: 100, height: 100 } },
    ];
    const sliced = buildExportDeck(BLANK_MAP, {
      sourceMode: 'dynamic',
      dynamicSlides: frames,
      startSlide: 2,
      endSlide: 3,
    });
    expect(sliced.map((s) => s.title)).toEqual(['Dos', 'Tres']);
  });

  it('incrusta #etiquetas, progreso % e imagen adjunta en Clásica (.odp)', async () => {
    const map = structuredClone(BLANK_MAP);
    const tinyPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    map.nodes[map.rootId].body = 'Resumen ejecutivo';
    map.nodes[map.rootId].tags = ['Estrategia', 'Q1'];
    map.nodes[map.rootId].progress = 75;
    map.nodes[map.rootId].imageUrl = tinyPng;

    const blob = await generateOdpBlob(map, {
      sourceMode: 'classic',
      includeCover: false,
      includeNotes: false,
    });
    const zip = await JSZip.loadAsync(blob);
    const pic = zip.file('Pictures/node_1.png');
    expect(pic).not.toBeNull();
    const manifestXml = await zip.file('META-INF/manifest.xml')!.async('string');
    expect(manifestXml).toContain('manifest:full-path="Pictures/node_1.png"');
    const contentXml = await zip.file('content.xml')!.async('string');
    expect(contentXml).toContain('Avance: 75%');
    expect(contentXml).toContain('#Estrategia');
    expect(contentXml).toContain('xlink:href="Pictures/node_1.png"');
  });
});
