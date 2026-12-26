import PptxGenJS from 'pptxgenjs';
import type { MindMap } from '../types/mindmap';
import {
  buildExportDeck,
  PresentationExportOptions,
  resolvePresentationTheme,
} from './presentationOdpExporter';

/**
 * Generates and triggers download of native Microsoft PowerPoint (.pptx) file
 * Compatible with Google Slides, Apple Keynote, and Microsoft Office
 * Renders Theme Background (Dark Navy / Light) and 2x3 Grid of Subtopic Cards
 */
export async function downloadPptxPresentation(
  mindMap: MindMap,
  options: PresentationExportOptions = {}
): Promise<void> {
  const pptx = new PptxGenJS();
  const theme = resolvePresentationTheme(mindMap, options);
  const slidesData = buildExportDeck(mindMap, options);

  const is16x9 = (options.aspectRatio || '16:9') === '16:9';
  pptx.layout = is16x9 ? 'LAYOUT_WIDE' : 'LAYOUT_4x3';

  // Widescreen 16:9 (13.333 x 7.5 in) vs Standard 4:3 (10.0 x 7.5 in)
  const slideW = is16x9 ? 13.333 : 10.0;
  const slideH = 7.5;
  const marginX = 0.8;
  const contentW = slideW - marginX * 2;

  const dateStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

  // 1. Cover Slide
  if (options.includeCover !== false) {
    const coverSlide = pptx.addSlide();
    coverSlide.background = { color: theme.bgHex };

    // Accent header ribbon
    coverSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: '100%',
      h: 0.25,
      fill: { color: theme.accentHex },
    });

    // Title
    coverSlide.addText(mindMap.title || 'Presentación Mapa Mental', {
      x: marginX,
      y: 2.0,
      w: contentW,
      h: 1.5,
      fontSize: 34,
      fontFace: 'Arial',
      bold: true,
      color: theme.accentHex,
      align: 'center',
    });

    // Subtitle
    coverSlide.addText(`Generado con FreeMind Map Studio • ${dateStr}`, {
      x: marginX,
      y: 3.6,
      w: contentW,
      h: 0.6,
      fontSize: 14,
      fontFace: 'Arial',
      color: theme.subtitleHex,
      align: 'center',
    });

    if (options.authorName) {
      coverSlide.addText(`Autor: ${options.authorName}`, {
        x: marginX,
        y: 4.3,
        w: contentW,
        h: 0.5,
        fontSize: 13,
        fontFace: 'Arial',
        bold: true,
        color: theme.textHex,
        align: 'center',
      });
    }
  }

  // 2. Content & Subtopics Slides
  slidesData.forEach((s) => {
    // If cover is included and this is the root content slide without body or image, skip
    if (s.depth === 0 && s.type === 'content' && !s.body && !s.imageDataUrl && options.includeCover !== false) return;

    const slide = pptx.addSlide();
    slide.background = { color: theme.bgHex };

    // Full-bleed captured slide image (Dynamic frame / Spatial card)
    if (s.imageDataUrl) {
      slide.addImage({
        data: s.imageDataUrl,
        x: 0,
        y: 0,
        w: slideW,
        h: slideH,
      });
      if (options.includeNotes !== false && s.notes) {
        slide.addNotes(s.notes);
      }
      return;
    }

    // Top thin accent bar
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: '100%',
      h: 0.12,
      fill: { color: theme.accentHex },
    });

    // =========================================================================
    // SUBTOPICS SLIDE (2x3 Grid Cards, identical to in-app presentation)
    // =========================================================================
    if (s.type === 'subtopics') {
      const badgeW = 2.8;
      const badgeH = 0.45;
      const badgeX = slideW - marginX - badgeW;
      const badgeY = 0.55;

      // Header: Title & Subtitle
      slide.addText([
        { text: s.title + '\n', options: { fontSize: 22, bold: true, color: theme.accentHex } },
        { text: 'Exploración de Subtemas', options: { fontSize: 11, color: theme.subtitleHex } },
      ], {
        x: marginX,
        y: 0.45,
        w: contentW - badgeW - 0.4,
        h: 0.9,
        valign: 'middle',
        fontFace: 'Arial',
      });

      // Header: Badge Pill
      const badgeText = `Subtemas (${(s.pageIndex || 0) * 6 + 1}-${Math.min(((s.pageIndex || 0) + 1) * 6, s.totalChildrenCount || 6)} de ${s.totalChildrenCount || 6})`;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: badgeX,
        y: badgeY,
        w: badgeW,
        h: badgeH,
        fill: { color: theme.badgeBgHex },
        line: { color: theme.badgeBorderHex, width: 1.2 },
        rectRadius: 0.2,
      });

      slide.addText(badgeText, {
        x: badgeX,
        y: badgeY,
        w: badgeW,
        h: badgeH,
        fontSize: 10,
        bold: true,
        color: theme.badgeTextHex,
        align: 'center',
        valign: 'middle',
        fontFace: 'Arial',
      });

      // 2x3 Grid of Subtopic Cards (up to 6 cards)
      const gapX = 0.35;
      const gapY = 0.35;
      const cardW = (contentW - 2 * gapX) / 3;
      const cardH = 2.45;
      const startX = marginX;
      const startY = 1.65;

      (s.cards || []).forEach((card, cIdx) => {
        const row = Math.floor(cIdx / 3);
        const col = cIdx % 3;
        const colX = startX + col * (cardW + gapX);
        const rowY = startY + row * (cardH + gapY);

        // Card Shape
        slide.addShape(pptx.ShapeType.roundRect, {
          x: colX,
          y: rowY,
          w: cardW,
          h: cardH,
          fill: { color: theme.cardBgHex },
          line: { color: theme.cardBorderHex, width: 1.5 },
          rectRadius: 0.15,
        });

        // Card Content
        const cardTitleText = (card.icon ? card.icon + ' ' : '🔵 ') + card.title;
        const cardTagsText =
          card.tags && card.tags.length > 0
            ? card.tags.slice(0, 4).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ')
            : '';
        const cardProgressText =
          typeof card.progress === 'number' ? `Avance: ${card.progress}%` : '';
        const cardMetaText = [cardProgressText, cardTagsText].filter(Boolean).join(' • ');

        slide.addText([
          {
            text: cardTitleText + '\n\n',
            options: { fontSize: 12.5, bold: true, color: theme.cardTextHex },
          },
          {
            text: card.body || '',
            options: { fontSize: 10, color: theme.cardBodyHex, lineSpacing: 14 },
          },
          ...(cardMetaText
            ? [{ text: '\n\n' + cardMetaText, options: { fontSize: 8.5, bold: true, color: theme.accentHex } }]
            : []),
        ], {
          x: colX + 0.2,
          y: rowY + 0.2,
          w: cardW - 0.4,
          h: cardH - 0.4,
          valign: 'top',
          fontFace: 'Arial',
        });
      });

      if (options.includeNotes !== false && s.notes) {
        slide.addNotes(`[Notas del Orador]:\n${s.notes}`);
      }
      return;
    }

    // =========================================================================
    // CONTENT SLIDE (Spotlight on node text & body with modern card styling)
    // =========================================================================
    // Optional embedded node image (PNG/JPEG data URL)
    const hasNodeImage = Boolean(
      s.nodeImageUrl &&
        (s.nodeImageUrl.startsWith('data:image/png;base64,') ||
          s.nodeImageUrl.startsWith('data:image/jpeg;base64,'))
    );
    if (hasNodeImage && s.nodeImageUrl) {
      slide.addImage({
        data: s.nodeImageUrl,
        x: slideW - marginX - 2.6,
        y: 0.4,
        w: 2.6,
        h: 1.45,
        sizing: { type: 'contain', w: 2.6, h: 1.45 },
      });
    }

    // Content Slide Title
    slide.addText([
      { text: s.title + '\n', options: { fontSize: 24, bold: true, color: theme.accentHex } },
      { text: s.depth === 0 ? 'Tema Central' : `Nivel ${s.depth}`, options: { fontSize: 12, color: theme.subtitleHex } },
    ], {
      x: marginX,
      y: 0.45,
      w: hasNodeImage ? contentW - 2.9 : contentW,
      h: 0.9,
      valign: 'middle',
      fontFace: 'Arial',
    });

    // Optional progress & tags footer on content slide
    const slideTagsText =
      s.tags && s.tags.length > 0
        ? s.tags.slice(0, 6).map((t) => (t.startsWith('#') ? t : `#${t}`)).join('  ')
        : '';
    const slideProgressText = typeof s.progress === 'number' ? `Avance: ${s.progress}%` : '';
    if (slideTagsText || slideProgressText) {
      slide.addText([slideProgressText, slideTagsText].filter(Boolean).join('   •   '), {
        x: marginX,
        y: slideH - 0.65,
        w: contentW,
        h: 0.4,
        fontSize: 10,
        bold: true,
        color: theme.accentHex,
        fontFace: 'Arial',
      });
    }

    let currentY = 1.6;

    // Body Card (if any)
    if (s.body) {
      const hasBullets = s.bullets && s.bullets.length > 0;
      const bodyH = hasBullets ? 1.3 : Math.min(4.8, 2.0 + Math.ceil(s.body.length / 100) * 0.7);

      slide.addShape(pptx.ShapeType.roundRect, {
        x: marginX,
        y: currentY,
        w: contentW,
        h: bodyH,
        fill: { color: theme.cardBgHex },
        line: { color: theme.cardBorderHex, width: 1.5 },
        rectRadius: 0.15,
      });

      slide.addText(s.body, {
        x: marginX + 0.25,
        y: currentY + 0.15,
        w: contentW - 0.5,
        h: bodyH - 0.3,
        fontSize: hasBullets ? 12 : 14.5,
        color: theme.cardBodyHex,
        fontFace: 'Arial',
        valign: hasBullets ? 'middle' : 'top',
      });

      currentY += bodyH + 0.25;
    }

    // Child Bullets / Subitems as Feature Cards (2 columns, up to 6 cards)
    if (s.bullets && s.bullets.length > 0) {
      const gapX = 0.35;
      const gapY = 0.18;
      const colW = (contentW - gapX) / 2;
      const cardH = s.body ? 0.95 : 1.35;

      s.bullets.slice(0, 6).forEach((bullet, bIdx) => {
        const row = Math.floor(bIdx / 2);
        const col = bIdx % 2;
        const colX = marginX + col * (colW + gapX);
        const rowY = currentY + row * (cardH + gapY);

        slide.addShape(pptx.ShapeType.roundRect, {
          x: colX,
          y: rowY,
          w: colW,
          h: cardH,
          fill: { color: theme.cardBgHex },
          line: { color: theme.cardBorderHex, width: 1.2 },
          rectRadius: 0.15,
        });

        slide.addText('🔹 ' + bullet, {
          x: colX + 0.2,
          y: rowY + 0.1,
          w: colW - 0.4,
          h: cardH - 0.2,
          fontSize: 11.5,
          bold: true,
          color: theme.cardTextHex,
          valign: 'middle',
          fontFace: 'Arial',
        });
      });
    }

    // Injected Speaker Notes
    if (options.includeNotes !== false && s.notes) {
      slide.addNotes(`[Notas del Orador]:\n${s.notes}`);
    }
  });

  const safeTitle = mindMap.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'presentacion';
  await pptx.writeFile({ fileName: `${safeTitle}.pptx` });
}
