import { describe, it, expect } from 'vitest';
import { generateSpatialCardSvg } from '../spatialCardRenderer';
import { lerpAngleDeg, interpolateSpatialCamera, resolveSlideDurationFrames } from '../presentationVideoRecorder';
import type { SpatialSlideCard } from '../../types/mindmap';

describe('spatialCardRenderer', () => {
  const sampleCard: SpatialSlideCard = {
    id: 'sp-1',
    order: 1,
    title: 'Estrategia Q1',
    spatial: { x: 100, y: 200, width: 720, height: 440, scale: 1, rotation: 350 },
    content: {
      titleText: 'Estrategia Q1',
      bodyText: 'Expandir adopción en equipos remotos.',
      tags: ['Estrategia', 'Q1'],
      progress: 75,
      subItems: [
        { id: 'i1', text: 'Lanzamiento beta', color: '#38bdf8' },
        { id: 'i2', text: 'Métricas de retención', color: '#10b981' },
      ],
    },
    style: {
      bgType: 'gradient',
      gradientColor1: '#0f172a',
      gradientColor2: '#1e3a8a',
      gradientDirection: 'to-br',
      textColor: '#f8fafc',
      borderColor: '#38bdf8',
      borderWidth: 3,
      borderRadius: 24,
    },
  };

  it('genera SVG fiel con gradiente, título, cuerpo, sub-items, progreso y etiquetas', () => {
    const svg = generateSpatialCardSvg(sampleCard, '16:9', '#0b132b');
    expect(svg).toContain('<svg');
    expect(svg).toContain('linearGradient');
    expect(svg).toContain('Estrategia Q1');
    expect(svg).toContain('Expandir adopción');
    expect(svg).toContain('Lanzamiento beta');
    expect(svg).toContain('75%');
    expect(svg).toContain('#Estrategia');
  });

  it('genera patrón SVG cuando bgType es pattern (dots)', () => {
    const patternCard: SpatialSlideCard = {
      ...sampleCard,
      style: {
        ...sampleCard.style,
        bgType: 'pattern',
        pattern: 'dots',
        patternColor: '#94a3b8',
        patternSize: 20,
        patternOpacity: 0.4,
      },
    };
    const svg = generateSpatialCardSvg(patternCard, '4:3', '#f8fafc');
    expect(svg).toContain('<pattern id="cardPat"');
    expect(svg).toContain('viewBox="0 0 1600 1200"');
  });

  it('interpola rotaciones por el camino más corto (350° -> 10° pasa por 0°)', () => {
    expect(lerpAngleDeg(350, 10, 0.5)).toBeCloseTo(360, 5);
    expect(lerpAngleDeg(10, 350, 0.5)).toBeCloseTo(0, 5);
  });

  it('interpola la cámara espacial (centro, zoom y rotación) suavemente', () => {
    const cam = interpolateSpatialCamera(
      { cx: 0, cy: 0, zoom: 1, rotation: 350 },
      { cx: 400, cy: 200, zoom: 2, rotation: 10 },
      0.5
    );
    expect(cam.cx).toBeCloseTo(200, 3);
    expect(cam.cy).toBeCloseTo(100, 3);
    expect(cam.zoom).toBeCloseTo(1.5, 3);
    expect(cam.rotation).toBeCloseTo(360, 3);
  });

  it('resuelve la duración individual por diapositiva (con fallback y clamping 1..60s)', () => {
    expect(resolveSlideDurationFrames('s1', 4, 30, { s1: 8 })).toBe(240);
    expect(resolveSlideDurationFrames('s2', 4, 30, { s1: 8 })).toBe(120);
    expect(resolveSlideDurationFrames('s3', 4, 30, { s3: 0 })).toBe(30);
    expect(resolveSlideDurationFrames('s4', 4, 30, { s4: 120 })).toBe(1800);
  });
});
