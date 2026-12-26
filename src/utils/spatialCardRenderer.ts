import type { MindMap, SpatialSlideCard } from '../types/mindmap';
import { THEMES } from './themes';
import { rasterizeSvgToPngDataUrl } from './dynamicFrameRenderer';

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const clean = (text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > maxCharsPerLine && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      } else {
        current = candidate;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  return lines;
}

/**
 * Generates a faithful SVG representation of a single SpatialSlideCard
 * (gradients, SVG patterns, border, radius, alignment, tags, progress, sub-items, notes).
 */
export function generateSpatialCardSvg(
  card: SpatialSlideCard,
  aspectRatio: '16:9' | '4:3' = '16:9',
  boardBg?: string,
  options?: { cardOnly?: boolean }
): string {
  const isCardOnly = Boolean(options?.cardOnly);
  const w = isCardOnly ? Math.max(320, Math.round(card.spatial.width || 720)) : (aspectRatio === '16:9' ? 1920 : 1600);
  const h = isCardOnly ? Math.max(220, Math.round(card.spatial.height || 440)) : (aspectRatio === '16:9' ? 1080 : 1200);

  const theme = THEMES[card.style?.themeId || 'default'] || THEMES.default;
  const isRoot = card.order === 1;
  const baseBg = card.style?.backgroundColor || (isRoot ? theme.rootBg : theme.nodeBg);
  const textColor = card.style?.textColor || (isRoot ? theme.rootText : theme.nodeText);
  const borderColor = card.style?.borderColor || (isRoot ? '#2563eb' : theme.nodeBorder);
  const borderWidth = card.style?.borderWidth ?? (isRoot ? 3 : 2);
  const borderRadius = card.style?.borderRadius ?? 24;
  const isCenter = card.style?.contentAlign === 'center';
  const sceneBg = boardBg || theme.background || '#0f172a';

  // Compute card rectangle inside canvas
  const padX = isCardOnly ? 0 : Math.round(w * 0.08);
  const padY = isCardOnly ? 0 : Math.round(h * 0.09);
  const cx = padX;
  const cy = padY;
  const cw = w - padX * 2;
  const ch = h - padY * 2;
  const scaleFactor = isCardOnly ? 1 : cw / Math.max(480, card.spatial.width || 720);

  // Rich background definitions (gradient / pattern)
  const defs: string[] = [];
  let cardFill = escapeXml(baseBg);
  let patternOverlay = '';
  const s = card.style;

  if (s?.bgType === 'gradient') {
    const g1 = escapeXml(s.gradientColor1 || baseBg);
    const g2 = escapeXml(s.gradientColor2 || '#1e293b');
    const dir = s.gradientDirection || 'to-br';
    if (dir === 'radial') {
      defs.push(
        `<radialGradient id="cardGrad" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="${g1}"/><stop offset="100%" stop-color="${g2}"/></radialGradient>`
      );
    } else {
      const coords =
        dir === 'to-r'
          ? 'x1="0%" y1="0%" x2="100%" y2="0%"'
          : dir === 'to-b'
          ? 'x1="0%" y1="0%" x2="0%" y2="100%"'
          : 'x1="0%" y1="0%" x2="100%" y2="100%"';
      defs.push(
        `<linearGradient id="cardGrad" ${coords}><stop offset="0%" stop-color="${g1}"/><stop offset="100%" stop-color="${g2}"/></linearGradient>`
      );
    }
    cardFill = 'url(#cardGrad)';
  } else if (s?.bgType === 'pattern' && s.pattern) {
    const patColor = escapeXml(s.patternColor || '#94a3b8');
    const size = Math.max(12, Math.round((s.patternSize || 24) * scaleFactor * 0.8));
    const opacity = s.patternOpacity ?? 0.45;
    if (s.pattern === 'dots') {
      defs.push(
        `<pattern id="cardPat" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><circle cx="${size / 2}" cy="${size / 2}" r="${Math.max(1.5, size * 0.08)}" fill="${patColor}" fill-opacity="${opacity}"/></pattern>`
      );
    } else if (s.pattern === 'squares') {
      defs.push(
        `<pattern id="cardPat" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${patColor}" stroke-width="1" stroke-opacity="${opacity}"/></pattern>`
      );
    } else if (s.pattern === 'stripes') {
      defs.push(
        `<pattern id="cardPat" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${size}" stroke="${patColor}" stroke-width="1.5" stroke-opacity="${opacity}"/></pattern>`
      );
    } else {
      const r = size;
      const pw = Number((r * 1.732).toFixed(1));
      const ph = Number((r * 3).toFixed(1));
      defs.push(
        `<pattern id="cardPat" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse"><path d="M 0,0 v ${r * 0.5} l ${pw / 2},${r * 0.5} v ${r} l -${pw / 2},${r * 0.5} v ${r * 0.5} M ${pw},0 v ${r * 0.5} l -${pw / 2},${r * 0.5} v ${r} l ${pw / 2},${r * 0.5} v ${r * 0.5}" fill="none" stroke="${patColor}" stroke-width="1.2" stroke-opacity="${opacity}"/></pattern>`
      );
    }
    patternOverlay = `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${Math.round(borderRadius * scaleFactor)}" fill="url(#cardPat)"/>`;
  }

  defs.push(
    `<clipPath id="cardClip"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${Math.round(borderRadius * scaleFactor)}"/></clipPath>`
  );

  // Content layout inside card
  const innerPadX = Math.round(cw * 0.07);
  const innerPadY = Math.round(ch * 0.09);
  const contentX = isCenter ? cx + cw / 2 : cx + innerPadX;
  const textAnchor = isCenter ? 'middle' : 'start';
  const titleFontSize = Math.round(Math.max(24, 34 * scaleFactor));
  const bodyFontSize = Math.round(Math.max(15, 19 * scaleFactor));
  const smallFontSize = Math.round(Math.max(12, 15 * scaleFactor));

  const titleText = (card.content.titleText || card.title || `Tarjeta ${card.order}`).trim();
  const titleLines = wrapLines(titleText, Math.max(18, Math.floor((cw - innerPadX * 2) / (titleFontSize * 0.56))), 2);

  let cursorY = cy + innerPadY + titleFontSize;
  const elements: string[] = [];

  // Optional note badge
  if (card.isNoteSlide) {
    elements.push(
      `<text x="${contentX}" y="${cursorY - Math.round(titleFontSize * 0.8)}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${smallFontSize}" font-weight="700" fill="${escapeXml(textColor)}" fill-opacity="0.7">NOTAS DE DIAPOSITIVA</text>`
    );
    cursorY += Math.round(smallFontSize * 0.8);
  }

  // Title
  titleLines.forEach((line) => {
    elements.push(
      `<text x="${contentX}" y="${cursorY}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${titleFontSize}" font-weight="800" fill="${escapeXml(textColor)}">${escapeXml(line)}</text>`
    );
    cursorY += Math.round(titleFontSize * 1.24);
  });

  // Body or note content
  const bodySource = (card.content.bodyText || (card.isNoteSlide ? card.content.notesMarkdown : '') || '').trim();
  if (bodySource) {
    cursorY += Math.round(bodyFontSize * 0.5);
    const bodyLines = wrapLines(
      bodySource.replace(/[#*_`>]/g, ''),
      Math.max(28, Math.floor((cw - innerPadX * 2) / (bodyFontSize * 0.52))),
      7
    );
    bodyLines.forEach((line) => {
      if (cursorY > cy + ch - innerPadY) return;
      elements.push(
        `<text x="${contentX}" y="${cursorY}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${bodyFontSize}" fill="${escapeXml(textColor)}" fill-opacity="0.88">${escapeXml(line)}</text>`
      );
      cursorY += Math.round(bodyFontSize * 1.42);
    });
  }

  // Optional sub-items
  if (card.content.subItems && card.content.subItems.length > 0 && cursorY < cy + ch - innerPadY * 1.5) {
    cursorY += Math.round(bodyFontSize * 0.6);
    const maxItems = Math.min(6, card.content.subItems.length);
    for (let i = 0; i < maxItems; i++) {
      const item = card.content.subItems[i];
      if (cursorY > cy + ch - innerPadY) break;
      const dotColor = escapeXml(item.color || borderColor);
      const itemLabel = wrapLines(item.text, Math.max(24, Math.floor((cw - innerPadX * 2.4) / (bodyFontSize * 0.52))), 1)[0] || '';
      if (isCenter) {
        elements.push(
          `<text x="${contentX}" y="${cursorY}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${bodyFontSize}" font-weight="600" fill="${escapeXml(textColor)}">• ${escapeXml(itemLabel)}</text>`
        );
      } else {
        elements.push(
          `<circle cx="${cx + innerPadX + Math.round(smallFontSize * 0.35)}" cy="${cursorY - Math.round(bodyFontSize * 0.32)}" r="${Math.max(4, Math.round(bodyFontSize * 0.22))}" fill="${dotColor}"/>`
        );
        elements.push(
          `<text x="${cx + innerPadX + Math.round(bodyFontSize * 1.0)}" y="${cursorY}" text-anchor="start" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${bodyFontSize}" font-weight="600" fill="${escapeXml(textColor)}">${escapeXml(itemLabel)}</text>`
        );
      }
      cursorY += Math.round(bodyFontSize * 1.55);
    }
  }

  // Optional progress bar
  if (typeof card.content.progress === 'number') {
    const pct = Math.max(0, Math.min(100, card.content.progress));
    const barW = Math.min(cw - innerPadX * 2, Math.round(cw * 0.55));
    const barH = Math.max(10, Math.round(12 * scaleFactor));
    const barX = isCenter ? cx + (cw - barW) / 2 : cx + innerPadX;
    const barY = cy + ch - innerPadY - barH;
    elements.push(
      `<rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${Math.round(barH / 2)}" fill="${escapeXml(borderColor)}" fill-opacity="0.22"/>`
    );
    elements.push(
      `<rect x="${barX}" y="${barY}" width="${Math.round((barW * pct) / 100)}" height="${barH}" rx="${Math.round(barH / 2)}" fill="${escapeXml(borderColor)}"/>`
    );
    elements.push(
      `<text x="${barX + barW + 12}" y="${barY + barH}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${smallFontSize}" font-weight="700" fill="${escapeXml(textColor)}">${pct}%</text>`
    );
  }

  // Optional tags footer
  if (card.content.tags && card.content.tags.length > 0) {
    const tagStr = card.content.tags.slice(0, 5).map((t) => (t.startsWith('#') ? t : `#${t}`)).join('   ');
    const tagY = cy + ch - Math.round(innerPadY * 0.45);
    elements.push(
      `<text x="${contentX}" y="${tagY}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${smallFontSize}" font-weight="700" fill="${escapeXml(textColor)}" fill-opacity="0.72">${escapeXml(tagStr)}</text>`
    );
  }

  const rx = Math.round(borderRadius * scaleFactor);
  const sw = Math.max(2, Math.round(borderWidth * scaleFactor));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>${defs.join('')}</defs>
  ${isCardOnly ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${escapeXml(sceneBg)}"/>`}
  <g clip-path="url(#cardClip)">
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${rx}" fill="${cardFill}"/>
    ${patternOverlay}
    ${elements.join('\n    ')}
  </g>
  <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${rx}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="${sw}"/>
</svg>`;
}

/**
 * Renders every SpatialSlideCard into a PNG data URL map keyed by card.id.
 */
export async function renderSpatialCardsToImages(
  mindMap: MindMap,
  cards: SpatialSlideCard[],
  aspectRatio: '16:9' | '4:3' = '16:9',
  onProgress?: (current: number, total: number) => void
): Promise<Record<string, string>> {
  const width = aspectRatio === '16:9' ? 1920 : 1600;
  const height = aspectRatio === '16:9' ? 1080 : 1200;
  const theme = THEMES[mindMap.themeId] || THEMES.default;
  const boardBg = mindMap.backgroundColor || theme.background || '#0f172a';
  const ordered = [...cards].sort((a, b) => a.order - b.order);
  const images: Record<string, string> = {};

  for (let i = 0; i < ordered.length; i++) {
    const card = ordered[i];
    const svg = generateSpatialCardSvg(card, aspectRatio, boardBg);
    images[card.id] = await rasterizeSvgToPngDataUrl(svg, width, height, boardBg);
    if (onProgress) onProgress(i + 1, ordered.length);
  }

  return images;
}

/**
 * Renders a compact card-only canvas texture for smooth spatial board camera flight.
 */
export async function renderSpatialCardTexture(
  card: SpatialSlideCard
): Promise<HTMLImageElement> {
  const w = Math.max(320, Math.round(card.spatial.width || 720));
  const h = Math.max(220, Math.round(card.spatial.height || 440));
  const svg = generateSpatialCardSvg(card, '16:9', undefined, { cardOnly: true });
  const dataUrl = await rasterizeSvgToPngDataUrl(svg, w, h, 'rgba(0,0,0,0)');

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar la textura de la tarjeta ${card.title}`));
    img.src = dataUrl;
  });
}
