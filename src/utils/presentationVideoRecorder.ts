import type { MindMap, SlideFrame, SpatialSlideCard } from '../types/mindmap';
import {
  buildExportDeck,
  StructuredSlideData,
  resolvePresentationTheme,
  ResolvedPresentationTheme,
} from './presentationOdpExporter';
import {
  ViewportRect,
  getFrameViewportRect,
  renderMasterMapTexture,
} from './dynamicFrameRenderer';
import { renderSpatialCardTexture } from './spatialCardRenderer';
import { THEMES } from './themes';

export type VideoFormat = 'webm' | 'mp4';

export interface VideoRecordOptions {
  format?: VideoFormat;
  secondsPerSlide?: number;
  /** Optional per-slide duration overrides in seconds, keyed by slide/frame/card id. */
  slideDurations?: Record<string, number>;
  width?: number;
  height?: number;
  fps?: number;
  useDarkTheme?: boolean;
  onProgress?: (current: number, total: number, percent: number) => void;
}

/**
 * Resolves the hold duration in frames for a given slide id (clamped between 1s and 60s).
 */
export function resolveSlideDurationFrames(
  slideId: string,
  defaultSeconds: number,
  fps: number,
  slideDurations?: Record<string, number>
): number {
  const raw = slideDurations?.[slideId] ?? defaultSeconds;
  const clamped = Math.max(1, Math.min(60, Number.isFinite(raw) ? raw : defaultSeconds));
  return Math.max(1, Math.round(fps * clamped));
}

/**
 * Checks if browser supports MediaRecorder for client-side video export
 */
export function isVideoExportSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined';
}

/**
 * Renders a single slide onto a 2D canvas context (Full HD 1920x1080)
 * Replicates the Dark Navy Theme and 2x3 Grid of Subtopic Cards from the in-app viewer
 */
export function renderSlideToCanvas(
  ctx: CanvasRenderingContext2D,
  slide: StructuredSlideData,
  index: number,
  total: number,
  mindMapTitle: string,
  themeOrColor: ResolvedPresentationTheme | string,
  width: number = 1920,
  height: number = 1080
): void {
  const theme: ResolvedPresentationTheme = typeof themeOrColor === 'string'
    ? {
        isDark: true,
        bgColor: '#0b132b',
        bgHex: '0b132b',
        textColor: '#f8fafc',
        textHex: 'f8fafc',
        subtitleColor: '#94a3b8',
        subtitleHex: '94a3b8',
        accentColor: themeOrColor,
        accentHex: themeOrColor.replace('#', ''),
        cardBgColor: '#16223f',
        cardBgHex: '16223f',
        cardBorderColor: '#273860',
        cardBorderHex: '273860',
        cardTextColor: '#f8fafc',
        cardTextHex: 'f8fafc',
        cardBodyColor: '#cbd5e1',
        cardBodyHex: 'cbd5e1',
        badgeBgColor: '#0c2744',
        badgeBgHex: '0c2744',
        badgeBorderColor: '#0284c7',
        badgeBorderHex: '0284c7',
        badgeTextColor: '#38bdf8',
        badgeTextHex: '38bdf8',
      }
    : themeOrColor;

  // 1. Background
  ctx.fillStyle = theme.bgColor;
  ctx.fillRect(0, 0, width, height);

  // 2. Top accent bar
  ctx.fillStyle = theme.accentColor;
  ctx.fillRect(0, 0, width, 10);

  // Helper for text wrapping
  const wrapText = (text: string, maxWidth: number, font: string): string[] => {
    ctx.font = font;
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    for (const w of words) {
      const testLine = currentLine ? currentLine + ' ' + w : w;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = w;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  // =========================================================================
  // SUBTOPICS SLIDE (2x3 Grid of Cards, identical to in-app presentation)
  // =========================================================================
  if (slide.type === 'subtopics') {
    // Header: Badge Pill (measure first so title wraps safely without overlapping)
    const badgeText = `Subtemas (${(slide.pageIndex || 0) * 6 + 1}-${Math.min(((slide.pageIndex || 0) + 1) * 6, slide.totalChildrenCount || 6)} de ${slide.totalChildrenCount || 6})`;
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 36;
    const badgeX = width - 80 - badgeW;

    // Header: Parent Title & Subtitle with safe maxWidth wrapping
    const maxTitleW = Math.max(260, badgeX - 110);
    const titleFont = 'bold 42px system-ui, -apple-system, sans-serif';
    const titleLines = wrapText(slide.title, maxTitleW, titleFont).slice(0, 2);
    ctx.fillStyle = theme.accentColor;
    ctx.font = titleFont;
    titleLines.forEach((line, i) => {
      const displayLine = i === 1 && wrapText(slide.title, maxTitleW, titleFont).length > 2
        ? `${line.slice(0, -1)}…`
        : line;
      ctx.fillText(displayLine, 80, 92 + i * 46, maxTitleW);
    });

    ctx.fillStyle = theme.subtitleColor;
    ctx.font = '22px system-ui, -apple-system, sans-serif';
    ctx.fillText(slide.subtitle || 'Exploración de Subtemas', 80, titleLines.length > 1 ? 176 : 138, maxTitleW);

    ctx.fillStyle = theme.badgeBgColor;
    ctx.strokeStyle = theme.badgeBorderColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(badgeX, 75, badgeW, 46, 23);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.badgeTextColor;
    ctx.fillText(badgeText, badgeX + 18, 105);

    // 2x3 Grid of Cards
    const cardW = 546;
    const cardH = 345;
    const gapX = 40;
    const gapY = 35;
    const startX = 80;
    const startY = 195;

    (slide.cards || []).forEach((card, cIdx) => {
      const row = Math.floor(cIdx / 3);
      const col = cIdx % 3;
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      // Card Background & Border
      ctx.fillStyle = theme.cardBgColor;
      ctx.strokeStyle = theme.cardBorderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      // Card Title
      ctx.fillStyle = theme.cardTextColor;
      ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
      const cardTitle = (card.icon ? card.icon + ' ' : '🔵 ') + card.title;
      ctx.fillText(cardTitle, x + 30, y + 60);

      // Card Body
      if (card.body) {
        ctx.fillStyle = theme.cardBodyColor;
        const bodyLines = wrapText(card.body, cardW - 60, '20px system-ui, -apple-system, sans-serif');
        bodyLines.slice(0, 4).forEach((line, lIdx) => {
          ctx.fillText(line, x + 30, y + 115 + lIdx * 34);
        });
      }
    });

    // Footer
    ctx.fillStyle = theme.subtitleColor;
    ctx.font = '22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${mindMapTitle} • FreeMind Map Studio`, 80, height - 45);

    const pageStr = `${index + 1} / ${total}`;
    const pageMetrics = ctx.measureText(pageStr);
    ctx.fillText(pageStr, width - 80 - pageMetrics.width, height - 45);
    return;
  }

  // =========================================================================
  // CONTENT SLIDE (Spotlight on node text & body with modern card styling)
  // =========================================================================
  // Depth Badge
  ctx.fillStyle = theme.badgeBgColor;
  ctx.strokeStyle = theme.badgeBorderColor;
  ctx.lineWidth = 1.5;
  const badgeText = slide.depth === 0 ? 'TEMA CENTRAL' : `NIVEL ${slide.depth}`;
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  const badgeWidth = ctx.measureText(badgeText).width + 36;
  ctx.beginPath();
  ctx.roundRect(80, 50, badgeWidth, 40, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.badgeTextColor;
  ctx.fillText(badgeText, 98, 77);

  // Slide Title
  ctx.fillStyle = theme.accentColor;
  ctx.font = 'bold 52px system-ui, -apple-system, sans-serif';
  ctx.fillText(slide.title, 80, 160);

  // Subtle separator line
  ctx.strokeStyle = theme.cardBorderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 200);
  ctx.lineTo(width - 80, 200);
  ctx.stroke();

  let currentY = 250;

  // Body Card
  if (slide.body) {
    const bodyW = width - 160;
    const bodyLines = wrapText(slide.body, bodyW - 60, '28px system-ui, -apple-system, sans-serif');
    const bodyH = Math.max(120, bodyLines.length * 42 + 50);

    ctx.fillStyle = theme.cardBgColor;
    ctx.strokeStyle = theme.cardBorderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, currentY, bodyW, bodyH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.cardBodyColor;
    ctx.font = '28px system-ui, -apple-system, sans-serif';
    bodyLines.forEach((line, lIdx) => {
      ctx.fillText(line, 110, currentY + 50 + lIdx * 42);
    });

    currentY += bodyH + 35;
  }

  // Bullet Feature Cards (2 columns)
  if (slide.bullets && slide.bullets.length > 0) {
    const colW = (width - 160 - 35) / 2;
    const bulletH = 90;
    slide.bullets.slice(0, 6).forEach((bullet, bIdx) => {
      const row = Math.floor(bIdx / 2);
      const col = bIdx % 2;
      const x = 80 + col * (colW + 35);
      const y = currentY + row * (bulletH + 20);

      ctx.fillStyle = theme.cardBgColor;
      ctx.strokeStyle = theme.cardBorderColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, colW, bulletH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.cardTextColor;
      ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('🔹 ' + bullet, x + 24, y + 54);
    });
  }

  // Optional progress bar & tags footer on content slide
  const slideTagsLine =
    slide.tags && slide.tags.length > 0
      ? slide.tags.slice(0, 6).map((t) => (t.startsWith('#') ? t : `#${t}`)).join('   ')
      : '';
  if (typeof slide.progress === 'number' || slideTagsLine) {
    const metaY = height - 108;
    if (typeof slide.progress === 'number') {
      const pct = Math.max(0, Math.min(100, slide.progress));
      ctx.fillStyle = theme.cardBorderColor;
      ctx.beginPath();
      ctx.roundRect(80, metaY - 14, 240, 12, 6);
      ctx.fill();
      ctx.fillStyle = theme.accentColor;
      ctx.beginPath();
      ctx.roundRect(80, metaY - 14, Math.round((240 * pct) / 100), 12, 6);
      ctx.fill();
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${pct}%`, 334, metaY - 1);
    }
    if (slideTagsLine) {
      ctx.fillStyle = theme.accentColor;
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(slideTagsLine, typeof slide.progress === 'number' ? 405 : 80, metaY - 1);
    }
  }

  // Footer
  ctx.fillStyle = theme.subtitleColor;
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${mindMapTitle} • FreeMind Map Studio`, 80, height - 45);

  const pageStr = `${index + 1} / ${total}`;
  const pageMetrics = ctx.measureText(pageStr);
  ctx.fillText(pageStr, width - 80 - pageMetrics.width, height - 45);
}

/**
 * Creates a MediaRecorder using the first mimeType actually accepted by the browser
 * (keeps the full codec string and falls back cleanly on NotSupportedError).
 */
const WEBM_CANDIDATES = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
];

const MP4_CANDIDATES = [
  'video/mp4;codecs=avc1',
  'video/mp4;codecs=h264',
  'video/mp4',
];

/**
 * Checks which video container formats (.webm / .mp4) are supported by MediaRecorder in this browser.
 */
export function getSupportedVideoFormats(): { webm: boolean; mp4: boolean } {
  if (!isVideoExportSupported() || typeof MediaRecorder.isTypeSupported !== 'function') {
    return { webm: false, mp4: false };
  }
  return {
    webm: WEBM_CANDIDATES.some((m) => MediaRecorder.isTypeSupported(m)),
    mp4: MP4_CANDIDATES.some((m) => MediaRecorder.isTypeSupported(m)),
  };
}

export function createSafeMediaRecorder(
  stream: MediaStream,
  videoBitsPerSecond: number,
  preferredFormat?: VideoFormat
): { recorder: MediaRecorder; mimeType: string } {
  const candidates =
    preferredFormat === 'mp4'
      ? [...MP4_CANDIDATES, ...WEBM_CANDIDATES]
      : [...WEBM_CANDIDATES, ...MP4_CANDIDATES];

  for (const candidate of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(candidate)) {
      try {
        const recorder = new MediaRecorder(stream, {
          mimeType: candidate,
          videoBitsPerSecond,
        });
        return { recorder, mimeType: candidate };
      } catch {
        // Try next candidate
      }
    }
  }

  // Final browser-default fallback
  const recorder = new MediaRecorder(stream);
  return { recorder, mimeType: recorder.mimeType || 'video/webm' };
}

/**
 * Generates an animated presentation video (strictly visual, NO audio track)
 * Returns a Blob with the recorded .webm/.mp4 video
 */
export async function recordPresentationVideo(
  mindMap: MindMap,
  options: VideoRecordOptions = {}
): Promise<Blob> {
  const slides = buildExportDeck(mindMap, options);
  const totalSlides = slides.length;
  if (totalSlides === 0) {
    throw new Error('El mapa mental no contiene diapositivas para grabar.');
  }

  const width = options.width || 1920;
  const height = options.height || 1080;
  const fps = options.fps || 30;
  const secondsPerSlide = options.secondsPerSlide || 4;
  const slideHoldFrames = slides.map((s) =>
    resolveSlideDurationFrames(s.id, secondsPerSlide, fps, options.slideDurations)
  );
  const totalFrames = slideHoldFrames.reduce((acc, n) => acc + n, 0);

  const theme = resolvePresentationTheme(mindMap, options);
  const mindMapTitle = mindMap.title || 'Presentación';

  // Preload any full-bleed captured slide images (Dynamic frames / Spatial cards)
  const preloadedImages: Record<string, HTMLImageElement> = {};
  await Promise.all(
    slides.map(
      (s) =>
        new Promise<void>((resolve) => {
          if (!s.imageDataUrl) {
            resolve();
            return;
          }
          const img = new Image();
          img.onload = () => {
            preloadedImages[s.id] = img;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = s.imageDataUrl;
        })
    )
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
  }

  // Pure video stream (strictly NO audio track)
  const stream = canvas.captureStream(fps);

  const { recorder, mimeType } = createSafeMediaRecorder(stream, 4_000_000, options.format);
  const blobType = mimeType.split(';')[0] || 'video/webm';

  const recordedChunks: Blob[] = [];

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  return new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      if (recordedChunks.length === 0) {
        reject(new Error('El navegador no generó datos de video. Prueba con 720p o en Chrome/Edge.'));
        return;
      }
      resolve(new Blob(recordedChunks, { type: blobType }));
    };

    recorder.onerror = (err) => {
      clearInterval(interval);
      reject(err);
    };

    // Draw first frame before starting recorder so the stream starts with content
    try {
      const firstSlide = slides[0];
      const firstImg = preloadedImages[firstSlide.id];
      if (firstImg) {
        ctx.fillStyle = theme.bgColor;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(firstImg, 0, 0, width, height);
      } else {
        renderSlideToCanvas(ctx, firstSlide, 0, totalSlides, mindMapTitle, theme, width, height);
      }
    } catch (drawErr) {
      reject(drawErr);
      return;
    }

    recorder.start(100);

    let currentSlideIdx = 0;
    let currentFrameInSlide = 0;
    let absoluteFrame = 0;

    const interval = setInterval(() => {
      try {
        if (currentFrameInSlide === 0 && currentSlideIdx > 0) {
          const currentSlide = slides[currentSlideIdx];
          const preloaded = preloadedImages[currentSlide.id];
          if (preloaded) {
            ctx.fillStyle = theme.bgColor;
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(preloaded, 0, 0, width, height);
          } else {
            renderSlideToCanvas(
              ctx,
              currentSlide,
              currentSlideIdx,
              totalSlides,
              mindMapTitle,
              theme,
              width,
              height
            );
          }
        }
      } catch (drawErr) {
        clearInterval(interval);
        try {
          recorder.stop();
        } catch {
          // ignore
        }
        reject(drawErr);
        return;
      }

      currentFrameInSlide++;
      absoluteFrame++;

      if (options.onProgress) {
        const percent = Math.min(100, Math.round((absoluteFrame / totalFrames) * 100));
        options.onProgress(currentSlideIdx + 1, totalSlides, percent);
      }

      if (currentFrameInSlide >= slideHoldFrames[currentSlideIdx]) {
        currentFrameInSlide = 0;
        currentSlideIdx++;

        if (currentSlideIdx >= totalSlides) {
          clearInterval(interval);
          setTimeout(() => {
            recorder.stop();
          }, 200);
        }
      }
    }, 1000 / fps);
  });
}

/**
 * Cubic ease-in-out curve for smooth camera flights.
 */
export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Smoothly interpolates between two camera viewport rectangles (center + size).
 */
export function interpolateViewport(
  from: ViewportRect,
  to: ViewportRect,
  rawT: number
): ViewportRect {
  const t = easeInOutCubic(rawT);
  const fromCx = from.x + from.width / 2;
  const fromCy = from.y + from.height / 2;
  const toCx = to.x + to.width / 2;
  const toCy = to.y + to.height / 2;
  const cx = fromCx + (toCx - fromCx) * t;
  const cy = fromCy + (toCy - fromCy) * t;
  const width = from.width + (to.width - from.width) * t;
  const height = from.height + (to.height - from.height) * t;
  return {
    x: cx - width / 2,
    y: cy - height / 2,
    width,
    height,
  };
}

/**
 * Records a smooth, uncut camera-flight video across dynamic SlideFrames (capped at <= 1080p).
 * Holds on each frame for `secondsPerSlide` and smoothly pans/zooms for `transitionSeconds` to the next.
 */
export async function recordDynamicCameraVideo(
  mindMap: MindMap,
  frames: SlideFrame[],
  options: VideoRecordOptions & { transitionSeconds?: number; aspectRatio?: '16:9' | '4:3' } = {}
): Promise<Blob> {
  if (!isVideoExportSupported()) {
    throw new Error('Tu navegador no soporta la grabación de video local (MediaRecorder API).');
  }

  const ordered = [...frames].sort((a, b) => a.order - b.order);
  if (ordered.length === 0) {
    throw new Error('No hay marcos dinámicos para grabar.');
  }

  // Strictly cap output resolution at 1080p or lower
  const width = Math.min(1920, options.width || 1920);
  const height = Math.min(1080, options.height || 1080);
  const fps = options.fps || 30;
  const secondsPerSlide = Math.max(1, options.secondsPerSlide || 4);
  const transitionSeconds = Math.max(0.4, options.transitionSeconds ?? 1.0);
  const aspectRatio: '16:9' | '4:3' = options.aspectRatio || (width / height < 1.5 ? '4:3' : '16:9');

  const holdFramesList = ordered.map((f) =>
    resolveSlideDurationFrames(f.id, secondsPerSlide, fps, options.slideDurations)
  );
  const transFrames = Math.round(fps * transitionSeconds);
  const viewports = ordered.map((f) => getFrameViewportRect(f, aspectRatio, 0.08, mindMap));

  // Single capped-resolution master texture (max 2560px) for silky smooth camera flight
  const { canvas: masterCanvas, bounds: masterBounds } = await renderMasterMapTexture(mindMap, 2560);
  const texScaleX = masterCanvas.width / masterBounds.width;
  const texScaleY = masterCanvas.height / masterBounds.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
  }

  const bgColor = mindMap.backgroundColor || '#ffffff';

  const drawViewport = (vp: ViewportRect) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
    const sx = (vp.x - masterBounds.x) * texScaleX;
    const sy = (vp.y - masterBounds.y) * texScaleY;
    const sw = vp.width * texScaleX;
    const sh = vp.height * texScaleY;
    // Map source rectangle to destination rectangle (clamped cleanly by browser, preserves aspect)
    const dstScaleX = width / sw;
    const dstScaleY = height / sh;
    ctx.save();
    ctx.scale(dstScaleX, dstScaleY);
    ctx.drawImage(masterCanvas, -sx, -sy);
    ctx.restore();
  };

  // Build timeline: hold_0, trans_0->1, hold_1, trans_1->2, ..., hold_{n-1}
  const totalFrames =
    holdFramesList.reduce((acc, n) => acc + n, 0) + Math.max(0, ordered.length - 1) * transFrames;

  const stream = canvas.captureStream(fps);
  const { recorder, mimeType } = createSafeMediaRecorder(
    stream,
    width >= 1920 ? 4_000_000 : 2_500_000,
    options.format
  );
  const blobType = mimeType.split(';')[0] || 'video/webm';

  const recordedChunks: Blob[] = [];

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  return new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      if (recordedChunks.length === 0) {
        reject(new Error('El navegador no generó datos de video. Prueba con 720p o en Chrome/Edge.'));
        return;
      }
      resolve(new Blob(recordedChunks, { type: blobType }));
    };
    recorder.onerror = (err) => {
      clearInterval(interval);
      reject(err);
    };

    // Draw initial frame before starting recorder
    drawViewport(viewports[0]);
    recorder.start(100);

    let segIdx = 0;
    let inSeg = 0;
    let frameIdx = 0;

    const interval = setInterval(() => {
      const segHold = holdFramesList[segIdx];
      if (inSeg < segHold || segIdx === ordered.length - 1) {
        drawViewport(viewports[segIdx]);
      } else {
        const t = (inSeg - segHold) / Math.max(1, transFrames);
        const vp = interpolateViewport(viewports[segIdx], viewports[segIdx + 1], t);
        drawViewport(vp);
      }

      frameIdx++;
      inSeg++;
      const segTotal = segIdx < ordered.length - 1 ? segHold + transFrames : segHold;
      if (inSeg >= segTotal && segIdx < ordered.length - 1) {
        segIdx++;
        inSeg = 0;
      }

      if (options.onProgress) {
        const percent = Math.min(100, Math.round((frameIdx / totalFrames) * 100));
        options.onProgress(segIdx + 1, ordered.length, percent);
      }

      if (frameIdx >= totalFrames) {
        clearInterval(interval);
        setTimeout(() => recorder.stop(), 200);
      }
    }, 1000 / fps);
  });
}

export interface SpatialCameraState {
  cx: number;
  cy: number;
  zoom: number;
  rotation: number; // degrees
}

/**
 * Shortest-angle interpolation between two angles in degrees.
 */
export function lerpAngleDeg(from: number, to: number, t: number): number {
  const delta = ((((to - from) % 360) + 540) % 360) - 180;
  return from + delta * t;
}

/**
 * Smoothly interpolates spatial camera position, zoom, and rotation (shortest path).
 */
export function interpolateSpatialCamera(
  from: SpatialCameraState,
  to: SpatialCameraState,
  rawT: number
): SpatialCameraState {
  const t = easeInOutCubic(rawT);
  return {
    cx: from.cx + (to.cx - from.cx) * t,
    cy: from.cy + (to.cy - from.cy) * t,
    zoom: from.zoom + (to.zoom - from.zoom) * t,
    rotation: lerpAngleDeg(from.rotation, to.rotation, t),
  };
}

/**
 * Records a smooth, uncut Prezi-style camera flight across Elaborada 3D SpatialSlideCards
 * (pan + zoom + rotation, capped at <= 1080p).
 */
export async function recordSpatialCameraVideo(
  mindMap: MindMap,
  cards: SpatialSlideCard[],
  options: VideoRecordOptions & { transitionSeconds?: number } = {}
): Promise<Blob> {
  if (!isVideoExportSupported()) {
    throw new Error('Tu navegador no soporta la grabación de video local (MediaRecorder API).');
  }

  const ordered = [...cards].sort((a, b) => a.order - b.order);
  if (ordered.length === 0) {
    throw new Error('No hay tarjetas espaciales para grabar.');
  }

  // Strictly cap output resolution at 1080p or lower
  const width = Math.min(1920, options.width || 1920);
  const height = Math.min(1080, options.height || 1080);
  const fps = options.fps || 30;
  const secondsPerSlide = Math.max(1, options.secondsPerSlide || 4);
  const transitionSeconds = Math.max(0.5, options.transitionSeconds ?? 1.1);

  const holdFramesList = ordered.map((c) =>
    resolveSlideDurationFrames(c.id, secondsPerSlide, fps, options.slideDurations)
  );
  const transFrames = Math.round(fps * transitionSeconds);

  const theme = THEMES[mindMap.themeId] || THEMES.default;
  const boardBg = mindMap.backgroundColor || theme.background || '#0f172a';

  // Render each spatial card texture once
  const cardTextures = await Promise.all(ordered.map((c) => renderSpatialCardTexture(c)));

  // Compute target camera state framing each card upright at ~82% of viewport
  const cameraTargets: SpatialCameraState[] = ordered.map((c) => {
    const cw = Math.max(320, c.spatial.width || 720) * (c.spatial.scale || 1);
    const ch = Math.max(220, c.spatial.height || 440) * (c.spatial.scale || 1);
    const zoomX = (width * 0.82) / cw;
    const zoomY = (height * 0.82) / ch;
    return {
      cx: c.spatial.x,
      cy: c.spatial.y,
      zoom: Math.min(zoomX, zoomY),
      rotation: c.spatial.rotation || 0,
    };
  });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
  }

  const drawScene = (cam: SpatialCameraState, activeIndex: number, isTransitioning: boolean, transitionT: number = 0) => {
    ctx.fillStyle = boardBg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.rotate((-cam.rotation * Math.PI) / 180);
    ctx.translate(-cam.cx, -cam.cy);

    ordered.forEach((card, idx) => {
      // Only draw active card during hold (zero ghost/shadow of upcoming slides);
      // during flight cross-fade smoothly between outgoing and incoming cards.
      let alpha = 0;
      if (!isTransitioning) {
        alpha = idx === activeIndex ? 1 : 0;
      } else if (idx === activeIndex) {
        alpha = Math.max(0, 1 - transitionT);
      } else if (idx === activeIndex + 1) {
        alpha = Math.min(1, transitionT);
      }
      if (alpha <= 0.005) return;

      const tex = cardTextures[idx];
      const w = Math.max(320, card.spatial.width || 720);
      const h = Math.max(220, card.spatial.height || 440);
      const s = card.spatial.scale || 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(card.spatial.x, card.spatial.y);
      ctx.rotate(((card.spatial.rotation || 0) * Math.PI) / 180);
      ctx.scale(s, s);
      ctx.drawImage(tex, -w / 2, -h / 2, w, h);
      ctx.restore();
    });

    ctx.restore();
  };

  const totalFrames =
    holdFramesList.reduce((acc, n) => acc + n, 0) + Math.max(0, ordered.length - 1) * transFrames;

  const stream = canvas.captureStream(fps);
  const { recorder, mimeType } = createSafeMediaRecorder(
    stream,
    width >= 1920 ? 4_000_000 : 2_500_000,
    options.format
  );
  const blobType = mimeType.split(';')[0] || 'video/webm';

  const recordedChunks: Blob[] = [];

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  return new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      if (recordedChunks.length === 0) {
        reject(new Error('El navegador no generó datos de video. Prueba con 720p o en Chrome/Edge.'));
        return;
      }
      resolve(new Blob(recordedChunks, { type: blobType }));
    };
    recorder.onerror = (err) => {
      clearInterval(interval);
      reject(err);
    };

    drawScene(cameraTargets[0], 0, false);
    recorder.start(100);

    let segIdx = 0;
    let inSeg = 0;
    let frameIdx = 0;

    const interval = setInterval(() => {
      const segHold = holdFramesList[segIdx];
      if (inSeg < segHold || segIdx === ordered.length - 1) {
        drawScene(cameraTargets[segIdx], segIdx, false, 0);
      } else {
        const t = (inSeg - segHold) / Math.max(1, transFrames);
        const easedT = easeInOutCubic(t);
        const cam = interpolateSpatialCamera(cameraTargets[segIdx], cameraTargets[segIdx + 1], t);
        drawScene(cam, segIdx, true, easedT);
      }

      frameIdx++;
      inSeg++;
      const segTotal = segIdx < ordered.length - 1 ? segHold + transFrames : segHold;
      if (inSeg >= segTotal && segIdx < ordered.length - 1) {
        segIdx++;
        inSeg = 0;
      }

      if (options.onProgress) {
        const percent = Math.min(100, Math.round((frameIdx / totalFrames) * 100));
        options.onProgress(segIdx + 1, ordered.length, percent);
      }

      if (frameIdx >= totalFrames) {
        clearInterval(interval);
        setTimeout(() => recorder.stop(), 200);
      }
    }, 1000 / fps);
  });
}

/**
 * Helper to download recorded video file
 */
export function downloadRecordedVideo(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
