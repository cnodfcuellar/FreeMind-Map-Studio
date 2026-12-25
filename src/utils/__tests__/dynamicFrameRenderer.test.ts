import { describe, it, expect } from 'vitest';
import { computeFrameViewBox, generateDynamicFrameSvg, getFrameViewportRect } from '../dynamicFrameRenderer';
import { easeInOutCubic, interpolateViewport } from '../presentationVideoRecorder';
import { BLANK_MAP } from '../sampleMaps';
import type { SlideFrame } from '../../types/mindmap';

describe('dynamicFrameRenderer', () => {
  const baseFrame: SlideFrame = {
    id: 'f1',
    order: 1,
    title: 'Encuadre Test',
    type: 'custom_area',
    bounds: { x: 100, y: 200, width: 400, height: 400 },
  };

  it('ajusta el viewBox al ratio 16:9 sin recortar el marco cuadrado', () => {
    const vb = computeFrameViewBox(baseFrame, '16:9', 0.1);
    const [vx, vy, vw, vh] = vb.split(' ').map(Number);
    expect(vw / vh).toBeCloseTo(16 / 9, 2);
    // El encuadre original [100..500] x [200..600] debe quedar contenido dentro del viewBox
    expect(vx).toBeLessThanOrEqual(100);
    expect(vy).toBeLessThanOrEqual(200);
    expect(vx + vw).toBeGreaterThanOrEqual(500);
    expect(vy + vh).toBeGreaterThanOrEqual(600);
  });

  it('ajusta el viewBox al ratio 4:3 sin recortar un marco panorámico', () => {
    const wideFrame: SlideFrame = {
      ...baseFrame,
      bounds: { x: 0, y: 0, width: 1000, height: 300 },
    };
    const vb = computeFrameViewBox(wideFrame, '4:3', 0.05);
    const [vx, vy, vw, vh] = vb.split(' ').map(Number);
    expect(vw / vh).toBeCloseTo(4 / 3, 2);
    expect(vx).toBeLessThanOrEqual(0);
    expect(vy).toBeLessThanOrEqual(0);
    expect(vx + vw).toBeGreaterThanOrEqual(1000);
    expect(vy + vh).toBeGreaterThanOrEqual(300);
  });

  it('genera SVG vectorial con el viewBox del marco y el contenido del mapa', () => {
    const map = structuredClone(BLANK_MAP);
    map.nodes[map.rootId].text = 'Nodo Raíz Dinámico';
    const svg = generateDynamicFrameSvg(map, baseFrame, '16:9');
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox=');
    expect(svg).toContain('Nodo Raíz Dinámico');
  });

  it('interpola suavemente el viewport de cámara entre dos marcos con easeInOutCubic', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 5);
    expect(easeInOutCubic(1)).toBe(1);
    const a = getFrameViewportRect(baseFrame, '16:9', 0);
    const b = getFrameViewportRect(
      { ...baseFrame, bounds: { x: 1100, y: 200, width: 400, height: 400 } },
      '16:9',
      0
    );
    const mid = interpolateViewport(a, b, 0.5);
    expect(mid.x).toBeCloseTo((a.x + b.x) / 2, 1);
    expect(mid.y).toBeCloseTo(a.y, 1);
    expect(mid.width).toBeCloseTo(a.width, 1);
  });
});
