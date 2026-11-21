import { MindMap } from '../types/mindmap';
import {
  extractStructuredSlides,
  StructuredSlideData,
  resolvePresentationTheme,
  ResolvedPresentationTheme,
  PresentationExportOptions,
} from './presentationOdpExporter';

export interface VideoRecordOptions {
  secondsPerSlide?: number;
  width?: number;
  height?: number;
  fps?: number;
  useDarkTheme?: boolean;
  onProgress?: (current: number, total: number, percent: number) => void;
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
    // Header: Parent Title & Subtitle
    ctx.fillStyle = theme.accentColor;
    ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
    ctx.fillText(slide.title, 80, 95);

    ctx.fillStyle = theme.subtitleColor;
    ctx.font = '22px system-ui, -apple-system, sans-serif';
    ctx.fillText('Exploración de Subtemas', 80, 138);

    // Header: Badge Pill
    const badgeText = `Subtemas (${(slide.pageIndex || 0) * 6 + 1}-${Math.min(((slide.pageIndex || 0) + 1) * 6, slide.totalChildrenCount || 6)} de ${slide.totalChildrenCount || 6})`;
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 36;
    const badgeX = width - 80 - badgeW;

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

  // Footer
  ctx.fillStyle = theme.subtitleColor;
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${mindMapTitle} • FreeMind Map Studio`, 80, height - 45);

  const pageStr = `${index + 1} / ${total}`;
  const pageMetrics = ctx.measureText(pageStr);
  ctx.fillText(pageStr, width - 80 - pageMetrics.width, height - 45);
}

/**
 * Generates an animated presentation video (strictly visual, NO audio track)
 * Returns a Blob with the recorded .webm video
 */
export async function recordPresentationVideo(
  mindMap: MindMap,
  options: VideoRecordOptions = {}
): Promise<Blob> {
  const slides = extractStructuredSlides(mindMap);
  const totalSlides = slides.length;
  if (totalSlides === 0) {
    throw new Error('El mapa mental no contiene diapositivas para grabar.');
  }

  const width = options.width || 1920;
  const height = options.height || 1080;
  const fps = options.fps || 30;
  const secondsPerSlide = options.secondsPerSlide || 4;
  const framesPerSlide = fps * secondsPerSlide;

  const theme = resolvePresentationTheme(mindMap, { useDarkTheme: options.useDarkTheme });
  const mindMapTitle = mindMap.title || 'Presentación';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
  }

  // Pure video stream (strictly NO audio track)
  const stream = canvas.captureStream(fps);

  let mimeType = 'video/webm;codecs=vp9';
  if (typeof MediaRecorder !== 'undefined') {
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')) {
      mimeType = 'video/mp4;codecs=avc1';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
      mimeType = 'video/webm;codecs=vp9';
    } else if (MediaRecorder.isTypeSupported('video/webm')) {
      mimeType = 'video/webm';
    }
  }

  const recordedChunks: Blob[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: mimeType.split(';')[0],
    videoBitsPerSecond: 4_000_000, // 4 Mbps Full HD
  });

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  return new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      const videoBlob = new Blob(recordedChunks, { type: mimeType.split(';')[0] });
      resolve(videoBlob);
    };

    recorder.onerror = (err) => {
      reject(err);
    };

    recorder.start(100);

    let currentSlideIdx = 0;
    let currentFrameInSlide = 0;
    const totalFrames = totalSlides * framesPerSlide;
    let absoluteFrame = 0;

    const interval = setInterval(() => {
      if (currentFrameInSlide === 0) {
        renderSlideToCanvas(
          ctx,
          slides[currentSlideIdx],
          currentSlideIdx,
          totalSlides,
          mindMapTitle,
          theme,
          width,
          height
        );
      }

      currentFrameInSlide++;
      absoluteFrame++;

      if (options.onProgress) {
        const percent = Math.min(100, Math.round((absoluteFrame / totalFrames) * 100));
        options.onProgress(currentSlideIdx + 1, totalSlides, percent);
      }

      if (currentFrameInSlide >= framesPerSlide) {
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
