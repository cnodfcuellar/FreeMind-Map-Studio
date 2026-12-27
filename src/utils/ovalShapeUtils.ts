import type { MindNode, OvalPreset, OvalRatio } from '../types/mindmap';

export interface OvalConfig {
  rotation: number;
  keepTextHorizontal: boolean;
  preset?: OvalPreset;
  ratio: OvalRatio;
}

/**
 * Resolves configuration for oval / ellipse shape nodes
 */
export const resolveOvalConfig = (node: MindNode): OvalConfig => {
  const rotation = typeof node.ovalRotation === 'number' ? node.ovalRotation : 0;
  const keepTextHorizontal = node.ovalKeepTextHorizontal !== false;
  const ratio: OvalRatio = node.ovalRatio || 'classic';

  return {
    rotation,
    keepTextHorizontal,
    preset: node.ovalPreset,
    ratio,
  };
};

/**
 * Checks whether the oval requires SVG overlay rendering (when rotated while keeping text horizontal)
 */
export const isOvalSvgShape = (node: MindNode): boolean => {
  if (node.shape !== 'oval') return false;
  const config = resolveOvalConfig(node);
  return config.rotation !== 0 && config.keepTextHorizontal;
};

/**
 * Computes CSS padding for an oval based on its ratio / slender proportion.
 * When width and height are provided, enforces an inscribed box (0.70W × 0.70H)
 * whose corners stay strictly inside the ellipse (0.70² + 0.70² = 0.98 < 1).
 */
export const computeOvalPadding = (
  node: MindNode,
  width?: number,
  height?: number
): {
  paddingLeft: string;
  paddingRight: string;
  paddingTop: string;
  paddingBottom: string;
} => {
  const ratio = node.ovalRatio || 'classic';
  const baseX = ratio === 'slender' ? 34 : ratio === 'capsule' ? 14 : 22;
  const baseY = ratio === 'slender' ? 5 : ratio === 'capsule' ? 10 : 6;

  if (width && width > 0 && height && height > 0) {
    const padX = Math.max(baseX, Math.round(width * 0.15));
    const padY = Math.max(baseY, Math.round(height * 0.15));
    return {
      paddingLeft: `${padX}px`,
      paddingRight: `${padX}px`,
      paddingTop: `${padY}px`,
      paddingBottom: `${padY}px`,
    };
  }

  return {
    paddingLeft: `${baseX}px`,
    paddingRight: `${baseX}px`,
    paddingTop: `${baseY}px`,
    paddingBottom: `${baseY}px`,
  };
};

/**
 * Computes CSS padding for a capsule (pill) shape so text stays strictly
 * inside the semicircular end caps at any node height.
 */
export const computePillPadding = (
  width?: number,
  height?: number
): {
  paddingLeft: string;
  paddingRight: string;
  paddingTop: string;
  paddingBottom: string;
} => {
  if (width && width > 0 && height && height > 0) {
    const R = Math.min(width, height) / 2;
    const padX = Math.min(Math.round(width * 0.28), Math.max(20, Math.round(R * 0.62)));
    const padY = Math.max(8, Math.round(R * 0.16));
    return {
      paddingLeft: `${padX}px`,
      paddingRight: `${padX}px`,
      paddingTop: `${padY}px`,
      paddingBottom: `${padY}px`,
    };
  }
  return {
    paddingLeft: '20px',
    paddingRight: '20px',
    paddingTop: '6px',
    paddingBottom: '6px',
  };
};

/**
 * Computes SVG rotation transform string for an ellipse centered at (w/2, h/2)
 */
export const computeOvalSvgTransform = (w: number, h: number, rotation: number): string => {
  const cx = +(w / 2).toFixed(2);
  const cy = +(h / 2).toFixed(2);
  return `rotate(${rotation} ${cx} ${cy})`;
};
