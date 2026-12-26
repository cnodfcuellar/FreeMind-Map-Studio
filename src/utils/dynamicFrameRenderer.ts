import type { MindMap, SlideFrame } from '../types/mindmap';
import { computeMapBoundingBox, generateMindMapVectorSvg } from './pdfExporter';

/**
 * Computes a viewBox string matching the requested aspect ratio (16:9 or 4:3),
 * centered on the frame's bounds so nothing is cropped or distorted.
 */
export function computeFrameViewBox(
  frame: SlideFrame,
  aspectRatio: '16:9' | '4:3' = '16:9',
  paddingRatio: number = 0.08,
  mindMap?: MindMap
): string {
  const targetAspect = aspectRatio === '16:9' ? 16 / 9 : 4 / 3;

  let { x, y, width, height } = frame.bounds;

  // Fallback to full map bounding box if frame bounds are missing/degenerate
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 1 || height <= 1) {
    if (mindMap) {
      const { box } = computeMapBoundingBox(mindMap, 60);
      x = box.minX;
      y = box.minY;
      width = box.width;
      height = box.height;
    } else {
      x = 0;
      y = 0;
      width = 1280;
      height = 720;
    }
  }

  // Apply balanced padding around the frame
  const padX = width * paddingRatio;
  const padY = height * paddingRatio;
  let vx = x - padX;
  let vy = y - padY;
  let vw = width + padX * 2;
  let vh = height + padY * 2;

  // Adjust to exact target aspect ratio without cropping any content
  const currentAspect = vw / vh;
  if (currentAspect > targetAspect) {
    const newH = vw / targetAspect;
    vy -= (newH - vh) / 2;
    vh = newH;
  } else if (currentAspect < targetAspect) {
    const newW = vh * targetAspect;
    vx -= (newW - vw) / 2;
    vw = newW;
  }

  return `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
}

/**
 * Generates a vector SVG capturing the exact dynamic slide frame from the mind map.
 */
export function generateDynamicFrameSvg(
  mindMap: MindMap,
  frame: SlideFrame,
  aspectRatio: '16:9' | '4:3' = '16:9'
): string {
  const viewBox = computeFrameViewBox(frame, aspectRatio, 0.08, mindMap);
  return generateMindMapVectorSvg(mindMap, viewBox, {
    includeBackground: true,
  });
}

/**
 * Rasterizes an SVG string into a PNG data URL at the requested pixel dimensions.
 */
export async function rasterizeSvgToPngDataUrl(
  svgString: string,
  width: number,
  height: number,
  fallbackBg: string = '#ffffff'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
  }

  ctx.fillStyle = fallbackBg;
  ctx.fillRect(0, 0, width, height);

  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo rasterizar el marco de la presentación dinámica.'));
    };

    img.src = url;
  });
}

export interface ViewportRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Computes a numeric viewport rectangle matching the requested aspect ratio (16:9 or 4:3),
 * centered on the frame's bounds so nothing is cropped or distorted.
 */
export function getFrameViewportRect(
  frame: SlideFrame,
  aspectRatio: '16:9' | '4:3' = '16:9',
  paddingRatio: number = 0.08,
  mindMap?: MindMap
): ViewportRect {
  const vb = computeFrameViewBox(frame, aspectRatio, paddingRatio, mindMap);
  const [x, y, width, height] = vb.split(' ').map(Number);
  return { x, y, width, height };
}

/**
 * Renders the full mind map once as a capped-resolution master canvas (max 2560px)
 * for smooth camera pan/zoom video animations without exceeding browser memory.
 */
export async function renderMasterMapTexture(
  mindMap: MindMap,
  maxDimension: number = 2560
): Promise<{ canvas: HTMLCanvasElement; bounds: ViewportRect }> {
  const { box } = computeMapBoundingBox(mindMap, 120);
  const safeW = Math.max(100, box.width);
  const safeH = Math.max(100, box.height);
  const scale = Math.min(2, maxDimension / Math.max(safeW, safeH));
  const targetW = Math.max(100, Math.round(safeW * scale));
  const targetH = Math.max(100, Math.round(safeH * scale));

  const viewBox = `${box.minX} ${box.minY} ${safeW} ${safeH}`;
  const svgString = generateMindMapVectorSvg(mindMap, viewBox, { includeBackground: true });

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D para la textura maestra del mapa.');
  }

  ctx.fillStyle = mindMap.backgroundColor || '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);

  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  await new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve();
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo rasterizar la textura maestra del mapa.'));
    };
    img.src = url;
  });

  return {
    canvas,
    bounds: { x: box.minX, y: box.minY, width: safeW, height: safeH },
  };
}

/**
 * Renders every dynamic SlideFrame in order into a PNG data URL map keyed by frame.id.
 */
export async function renderDynamicFramesToImages(
  mindMap: MindMap,
  slides: SlideFrame[],
  aspectRatio: '16:9' | '4:3' = '16:9',
  onProgress?: (current: number, total: number) => void
): Promise<Record<string, string>> {
  const width = aspectRatio === '16:9' ? 1920 : 1600;
  const height = aspectRatio === '16:9' ? 1080 : 1200;
  const ordered = [...slides].sort((a, b) => a.order - b.order);
  const images: Record<string, string> = {};

  for (let i = 0; i < ordered.length; i++) {
    const frame = ordered[i];
    const svg = generateDynamicFrameSvg(mindMap, frame, aspectRatio);
    images[frame.id] = await rasterizeSvgToPngDataUrl(
      svg,
      width,
      height,
      mindMap.backgroundColor || '#ffffff'
    );
    if (onProgress) onProgress(i + 1, ordered.length);
  }

  return images;
}
