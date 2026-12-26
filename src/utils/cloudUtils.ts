import type { NodeCloud } from '../types/mindmap';

export type CloudShadowPreset = 'soft' | 'island' | 'deep' | 'glow';

export interface CloudShadowConfig {
  enabled: boolean;
  blur: number;
  offsetY: number;
  opacity: number;
  color: string;
}

/**
 * Returns structured shadow configuration for cloud island shadows.
 * Fixes transparency dilution when cloud body opacity is very low (e.g. 0.08).
 */
export function getCloudShadowConfig(cloud?: NodeCloud): CloudShadowConfig | undefined {
  if (!cloud || !cloud.shadow) return undefined;

  const preset = cloud.shadowPreset || 'island';
  const blur =
    cloud.shadowBlur ??
    (preset === 'soft' ? 14 : preset === 'island' ? 24 : preset === 'deep' ? 36 : 18);
  const offsetY =
    cloud.shadowOffsetY ??
    (preset === 'soft' ? 4 : preset === 'island' ? 10 : preset === 'deep' ? 16 : 0);
  const opacity =
    cloud.shadowOpacity ??
    (preset === 'soft' ? 0.22 : preset === 'island' ? 0.38 : preset === 'deep' ? 0.58 : 0.65);

  const defaultColor =
    preset === 'glow'
      ? (cloud.borderColor || '#3b82f6')
      : '#0f172a'; // Tono profundo neutro
  const color = cloud.shadowColor || defaultColor;

  return {
    enabled: true,
    blur,
    offsetY,
    opacity,
    color,
  };
}

/**
 * Computes CSS drop-shadow filter string for SVG clouds (Islas Conceptuales)
 */
export function computeCloudShadowFilter(cloud?: NodeCloud): string | undefined {
  const cfg = getCloudShadowConfig(cloud);
  if (!cfg) return undefined;

  if (cloud?.shadowPreset === 'glow') {
    return `drop-shadow(0 0 ${cfg.blur}px ${cfg.color})`;
  }
  return `drop-shadow(0 ${cfg.offsetY}px ${cfg.blur}px ${cfg.color})`;
}

import type { Point2D } from '../types/mindmap';
export type { Point2D };

export interface NodeBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CloudScallopOptions {
  style?: 'classic' | 'organic' | 'soft';
  arcSize?: number; // 20..90 px
  puffiness?: number; // 0.10..0.55
  seed?: number;
}

/** Deterministic FNV-1a 32-bit hash for stable organic silhouettes. */
export function hashStringSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32 deterministic PRNG in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Andrew's monotone chain convex hull (returns vertices in clockwise SVG screen order
 * because SVG Y points downward).
 */
export function computeConvexHull(points: Point2D[]): Point2D[] {
  if (points.length <= 2) return [...points];
  const sorted = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o: Point2D, a: Point2D, b: Point2D) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower: Point2D[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Walks any closed clockwise polygon in SVG screen coordinates and emits scalloped
 * quadratic Bézier puffs bulging outward along every edge normal.
 */
function buildScallopedPolygonPath(
  vertices: Point2D[],
  options: CloudScallopOptions,
  seedKey: string
): string {
  if (vertices.length < 3) return '';
  const style = options.style || 'classic';
  const defaultArc = style === 'soft' ? 72 : style === 'organic' ? 40 : 36;
  const defaultPuff = style === 'soft' ? 0.16 : style === 'organic' ? 0.36 : 0.28;
  const arcSize = Math.max(20, Math.min(90, options.arcSize ?? defaultArc));
  const puffiness = Math.max(0.1, Math.min(0.55, options.puffiness ?? defaultPuff));
  const rand = seededRandom(hashStringSeed(`${seedKey}:${options.seed ?? 0}`));

  // Ensure outward normal points away from polygon centroid (handles either winding order)
  const cx = vertices.reduce((acc, v) => acc + v.x, 0) / vertices.length;
  const cy = vertices.reduce((acc, v) => acc + v.y, 0) / vertices.length;

  const cmds: string[] = [`M ${vertices[0].x.toFixed(1)} ${vertices[0].y.toFixed(1)}`];

  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const edgeLen = Math.hypot(dx, dy);
    if (edgeLen < 1) continue;

    // Candidate outward unit normal
    let nx = dy / edgeLen;
    let ny = -dx / edgeLen;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    if ((mx - cx) * nx + (my - cy) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }

    const segCount = Math.max(1, Math.round(edgeLen / arcSize));
    // Generate segment break fractions (uniform for classic/soft, varied for organic)
    const weights: number[] = [];
    for (let s = 0; s < segCount; s++) {
      weights.push(style === 'organic' ? 0.6 + rand() * 0.8 : 1);
    }
    const weightSum = weights.reduce((acc, v) => acc + v, 0);

    let tPrev = 0;
    for (let s = 0; s < segCount; s++) {
      const tNext = s === segCount - 1 ? 1 : tPrev + weights[s] / weightSum;
      const sx = a.x + dx * tPrev;
      const sy = a.y + dy * tPrev;
      const ex = a.x + dx * tNext;
      const ey = a.y + dy * tNext;
      const segLen = Math.hypot(ex - sx, ey - sy);
      const puffVar = style === 'organic' ? 0.65 + rand() * 0.85 : 1;
      const bulge = segLen * puffiness * puffVar;
      const cpx = (sx + ex) / 2 + nx * bulge;
      const cpy = (sy + ey) / 2 + ny * bulge;
      cmds.push(`Q ${cpx.toFixed(1)} ${cpy.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      tPrev = tNext;
    }
  }

  cmds.push('Z');
  return cmds.join(' ');
}

/**
 * Generates a scalloped SVG path around a rectangular bounding box (Caja mode).
 */
export function generateCloudScallopPath(
  x: number,
  y: number,
  w: number,
  h: number,
  options: CloudScallopOptions = {},
  seedKey: string = 'cloud'
): string {
  const vertices: Point2D[] = [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
  return buildScallopedPolygonPath(vertices, options, seedKey);
}

/**
 * Generates a scalloped organic SVG path hugging the real node boxes (Ceñida / Hull mode).
 */
export function generateCloudHullPath(
  nodeBoxes: NodeBox[],
  paddingX: number,
  paddingY: number,
  options: CloudScallopOptions = {},
  seedKey: string = 'cloud'
): string {
  if (nodeBoxes.length === 0) return '';
  const padX = Math.max(8, paddingX);
  const padY = Math.max(8, paddingY);
  const cornerPoints: Point2D[] = [];
  for (const box of nodeBoxes) {
    cornerPoints.push(
      { x: box.x - padX, y: box.y - padY },
      { x: box.x + box.width + padX, y: box.y - padY },
      { x: box.x + box.width + padX, y: box.y + box.height + padY },
      { x: box.x - padX, y: box.y + box.height + padY }
    );
  }
  const hull = computeConvexHull(cornerPoints);
  return buildScallopedPolygonPath(hull, options, seedKey);
}
