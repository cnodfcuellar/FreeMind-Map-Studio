/**
 * pathOutlineUtils.ts
 * Genera trazados SVG perimetrales reales (Zigzag y Ondulado) a lo largo de CUALQUIER
 * silueta cerrada `d` (nube festoneada, hull, rectángulo, burbuja, óvalo, hexágono, estrella)
 * desplazando puntos a lo largo de la normal unitaria del contorno.
 */

let sharedMeasurePath: SVGPathElement | null = null;

function getMeasurePath(d: string): SVGPathElement | null {
  if (typeof document === 'undefined' || !d) return null;
  if (!sharedMeasurePath) {
    const svgNS = 'http://www.w3.org/2000/svg';
    sharedMeasurePath = document.createElementNS(svgNS, 'path');
  }
  sharedMeasurePath.setAttribute('d', d);
  if (typeof sharedMeasurePath.getTotalLength !== 'function') return null;
  return sharedMeasurePath;
}

const outlineCache = new Map<string, string>();
const MAX_CACHE = 80;

function getNormal(el: SVGPathElement, s: number, total: number): { nx: number; ny: number; x: number; y: number } {
  const eps = 0.75;
  const p = el.getPointAtLength(s);
  const sPrev = (s - eps + total) % total;
  const sNext = (s + eps) % total;
  const pPrev = el.getPointAtLength(sPrev);
  const pNext = el.getPointAtLength(sNext);
  const dx = pNext.x - pPrev.x;
  const dy = pNext.y - pPrev.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: p.x, y: p.y, nx: -dy / len, ny: dx / len };
}

/**
 * Convierte cualquier trazado cerrado SVG `d` en un borde **Zigzag** real (dientes triangulares).
 */
export function generatePathZigzag(d: string, height: number = 9.5, freq: number = 19): string {
  const key = `zz|${height}|${freq}|${d}`;
  const cached = outlineCache.get(key);
  if (cached) return cached;

  const el = getMeasurePath(d);
  if (!el) return d;

  const total = el.getTotalLength();
  if (!total || !Number.isFinite(total) || total < 10) return d;

  const safeFreq = Math.max(6, freq);
  const numTeeth = Math.max(8, Math.round(total / safeFreq));
  const step = total / numTeeth;
  const amp = height / 2;

  const parts: string[] = [];
  for (let i = 0; i < numTeeth; i++) {
    const sBase = i * step;
    const sPeak = sBase + step * 0.5;
    const basePt = el.getPointAtLength(sBase);
    const peak = getNormal(el, sPeak, total);
    const dir = i % 2 === 0 ? 1 : -1;
    const px = peak.x + peak.nx * amp * dir;
    const py = peak.y + peak.ny * amp * dir;

    if (i === 0) {
      parts.push(`M ${basePt.x.toFixed(1)} ${basePt.y.toFixed(1)}`);
    } else {
      parts.push(`L ${basePt.x.toFixed(1)} ${basePt.y.toFixed(1)}`);
    }
    parts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  parts.push('Z');
  const result = parts.join(' ');

  if (outlineCache.size >= MAX_CACHE) {
    const firstKey = outlineCache.keys().next().value;
    if (firstKey !== undefined) outlineCache.delete(firstKey);
  }
  outlineCache.set(key, result);
  return result;
}

/**
 * Convierte cualquier trazado cerrado SVG `d` en un borde **Ondulado** real (senoidal suave).
 */
export function generatePathWavy(d: string, height: number = 10, wavelength: number = 36): string {
  const key = `wv|${height}|${wavelength}|${d}`;
  const cached = outlineCache.get(key);
  if (cached) return cached;

  const el = getMeasurePath(d);
  if (!el) return d;

  const total = el.getTotalLength();
  if (!total || !Number.isFinite(total) || total < 10) return d;

  const safeWave = Math.max(12, wavelength);
  const numWaves = Math.max(6, Math.round(total / safeWave));
  const effWave = total / numWaves;
  const samplesPerWave = 10;
  const totalSamples = numWaves * samplesPerWave;
  const step = total / totalSamples;
  const amp = height / 2;

  const parts: string[] = [];
  for (let i = 0; i < totalSamples; i++) {
    const s = i * step;
    const pt = getNormal(el, s, total);
    const offset = amp * Math.sin((2 * Math.PI * s) / effWave);
    const x = pt.x + pt.nx * offset;
    const y = pt.y + pt.ny * offset;
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  parts.push('Z');
  const result = parts.join(' ');

  if (outlineCache.size >= MAX_CACHE) {
    const firstKey = outlineCache.keys().next().value;
    if (firstKey !== undefined) outlineCache.delete(firstKey);
  }
  outlineCache.set(key, result);
  return result;
}

const diamondCache = new Map<string, string[]>();

/**
 * Genera puntos de polígonos rombo (`◆`) distribuidos uniformemente sobre cualquier silueta cerrada `d`.
 */
export function generatePathDiamonds(d: string, spacing: number = 9, size: number = 4): string[] {
  const key = `dm|${spacing}|${size}|${d}`;
  const cached = diamondCache.get(key);
  if (cached) return cached;

  const el = getMeasurePath(d);
  if (!el) return [];

  const total = el.getTotalLength();
  if (!total || !Number.isFinite(total) || total < 10) return [];

  const safeStep = Math.max(4, spacing);
  const count = Math.max(6, Math.round(total / safeStep));
  const step = total / count;
  const r = Math.max(2, size);

  const polygons: string[] = [];
  for (let i = 0; i < count; i++) {
    const s = i * step;
    const pt = getNormal(el, s, total);
    const tx = pt.ny;
    const ty = -pt.nx;
    const p1 = `${(pt.x + tx * r).toFixed(1)},${(pt.y + ty * r).toFixed(1)}`;
    const p2 = `${(pt.x + pt.nx * r).toFixed(1)},${(pt.y + pt.ny * r).toFixed(1)}`;
    const p3 = `${(pt.x - tx * r).toFixed(1)},${(pt.y - ty * r).toFixed(1)}`;
    const p4 = `${(pt.x - pt.nx * r).toFixed(1)},${(pt.y - pt.ny * r).toFixed(1)}`;
    polygons.push(`${p1} ${p2} ${p3} ${p4}`);
  }

  if (diamondCache.size >= MAX_CACHE) {
    const firstKey = diamondCache.keys().next().value;
    if (firstKey !== undefined) diamondCache.delete(firstKey);
  }
  diamondCache.set(key, polygons);
  return polygons;
}
