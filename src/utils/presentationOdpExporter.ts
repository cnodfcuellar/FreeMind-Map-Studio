import JSZip from 'jszip';
import { MindMap, MindNode } from '../types/mindmap';
import { THEMES } from './themes';

export interface PresentationExportOptions {
  includeNotes?: boolean;
  includeCover?: boolean;
  aspectRatio?: '16:9' | '4:3';
  authorName?: string;
  themeId?: string;
  useDarkTheme?: boolean;
}

function escapeXML(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface SubtopicCardData {
  id: string;
  title: string;
  body?: string;
  icon?: string;
  color?: string;
}

export interface StructuredSlideData {
  id: string;
  type: 'cover' | 'content' | 'subtopics';
  title: string;
  subtitle?: string;
  body?: string;
  notes?: string;
  bullets: string[];
  cards?: SubtopicCardData[];
  depth: number;
  color?: string;
  pageIndex?: number;
  totalPages?: number;
  totalChildrenCount?: number;
}

export interface ResolvedPresentationTheme {
  isDark: boolean;
  bgColor: string;
  bgHex: string;
  textColor: string;
  textHex: string;
  subtitleColor: string;
  subtitleHex: string;
  accentColor: string;
  accentHex: string;
  cardBgColor: string;
  cardBgHex: string;
  cardBorderColor: string;
  cardBorderHex: string;
  cardTextColor: string;
  cardTextHex: string;
  cardBodyColor: string;
  cardBodyHex: string;
  badgeBgColor: string;
  badgeBgHex: string;
  badgeBorderColor: string;
  badgeBorderHex: string;
  badgeTextColor: string;
  badgeTextHex: string;
}

export function resolvePresentationTheme(
  mindMap: MindMap,
  options?: PresentationExportOptions
): ResolvedPresentationTheme {
  const isDark = options?.useDarkTheme !== false;

  if (isDark) {
    return {
      isDark: true,
      bgColor: '#0b132b',
      bgHex: '0b132b',
      textColor: '#f8fafc',
      textHex: 'f8fafc',
      subtitleColor: '#94a3b8',
      subtitleHex: '94a3b8',
      accentColor: '#38bdf8',
      accentHex: '38bdf8',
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
    };
  }

  return {
    isDark: false,
    bgColor: '#f8fafc',
    bgHex: 'f8fafc',
    textColor: '#0f172a',
    textHex: '0f172a',
    subtitleColor: '#64748b',
    subtitleHex: '64748b',
    accentColor: '#2563eb',
    accentHex: '2563eb',
    cardBgColor: '#ffffff',
    cardBgHex: 'ffffff',
    cardBorderColor: '#cbd5e1',
    cardBorderHex: 'cbd5e1',
    cardTextColor: '#0f172a',
    cardTextHex: '0f172a',
    cardBodyColor: '#475569',
    cardBodyHex: '475569',
    badgeBgColor: '#e0f2fe',
    badgeBgHex: 'e0f2fe',
    badgeBorderColor: '#0284c7',
    badgeBorderHex: '0284c7',
    badgeTextColor: '#0369a1',
    badgeTextHex: '0369a1',
  };
}

/**
 * Extracts structured presentation slides from mindmap hierarchy
 * Produces Content Slides (Title & Body) and Subtopics Exploration Slides (2x3 Grid Cards)
 */
export function extractStructuredSlides(mindMap: MindMap): StructuredSlideData[] {
  const slides: StructuredSlideData[] = [];
  const rootNode = mindMap.nodes[mindMap.rootId];
  if (!rootNode) return slides;

  function traverse(nodeId: string, depth: number) {
    const node = mindMap.nodes[nodeId];
    if (!node) return;

    const childNodes = (node.children || [])
      .map((cid) => mindMap.nodes[cid])
      .filter((c): c is MindNode => Boolean(c));

    const bullets = childNodes.map((c) => c.text.trim()).filter(Boolean);

    // 1. Content Slide (Spotlight on this node's Title & Body)
    slides.push({
      id: `${node.id}-content`,
      type: 'content',
      title: node.text.trim() || 'Sin título',
      body: node.body?.trim(),
      notes: node.note?.trim(),
      bullets,
      depth,
      color: node.color,
    });

    // 2. Subtopics Exploration Slide (Grid of Cards) if node has children
    if (childNodes.length > 0) {
      const MAX_CARDS = 6;
      const totalPages = Math.ceil(childNodes.length / MAX_CARDS);
      for (let p = 0; p < totalPages; p++) {
        const subset = childNodes.slice(p * MAX_CARDS, (p + 1) * MAX_CARDS);
        slides.push({
          id: `${node.id}-subtopics-${p}`,
          type: 'subtopics',
          title: node.text.trim() || 'Sin título',
          subtitle: 'Exploración de Subtemas',
          notes: node.note?.trim(),
          bullets,
          depth,
          color: node.color,
          pageIndex: p,
          totalPages,
          totalChildrenCount: childNodes.length,
          cards: subset.map((c) => ({
            id: c.id,
            title: c.text.trim() || 'Subtema',
            body: c.body?.trim(),
            icon: c.icons && c.icons.length > 0 ? c.icons[0] : undefined,
            color: c.color,
          })),
        });
      }
    }

    // Depth-first traversal into child nodes that have content or children
    childNodes.forEach((child) => {
      if ((child.children && child.children.length > 0) || child.body || child.note) {
        traverse(child.id, depth + 1);
      }
    });
  }

  traverse(rootNode.id, 0);
  return slides;
}

/**
 * Generates an ODF Presentation (.odp) standard package
 * Compliant with OASIS OpenDocument Standard ISO/IEC 26300
 * Renders Theme Background (Dark Navy / Light) and 2x3 Grid of Subtopic Cards
 */
export async function generateOdpBlob(
  mindMap: MindMap,
  options: PresentationExportOptions = {}
): Promise<Blob> {
  const zip = new JSZip();
  const theme = resolvePresentationTheme(mindMap, options);
  const slides = extractStructuredSlides(mindMap);
  const includeNotes = options.includeNotes ?? true;
  const includeCover = options.includeCover ?? true;
  const is16x9 = (options.aspectRatio || '16:9') === '16:9';

  // 16:9 Widescreen: 28.00cm x 15.75cm | 4:3 Standard: 28.00cm x 21.00cm
  const pageWidthCm = 28.0;
  const pageHeightCm = is16x9 ? 15.75 : 21.0;

  // 1. mimetype (Must be first, stored uncompressed in ODF packages)
  zip.file('mimetype', 'application/vnd.oasis.opendocument.presentation', {
    compression: 'STORE',
  });

  // 2. META-INF/manifest.xml
  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.presentation"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;
  zip.file('META-INF/manifest.xml', manifestXml);

  // 3. styles.xml
  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:text-properties fo:color="${theme.textColor}" fo:font-family="Plus Jakarta Sans, Arial, sans-serif" fo:font-size="14pt"/>
    </style:default-style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="PM-Screen">
      <style:page-layout-properties fo:page-width="${pageWidthCm}cm" fo:page-height="${pageHeightCm}cm"
        fo:margin-top="0cm" fo:margin-bottom="0cm" fo:margin-left="0cm" fo:margin-right="0cm"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Default" style:page-layout-name="PM-Screen"/>
  </office:master-styles>
</office:document-styles>`;
  zip.file('styles.xml', stylesXml);

  // 4. content.xml
  const dateStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const title = escapeXML(mindMap.title || 'Presentación Mapa Mental');

  const pagesXml: string[] = [];

  // Slide 1: Cover Slide
  if (includeCover) {
    pagesXml.push(`
    <draw:page draw:name="page-cover" draw:master-page-name="Default">
      <!-- Background Rect -->
      <draw:rect draw:style-name="SlideBg" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="${pageHeightCm}cm"/>
      <!-- Top Accent Bar -->
      <draw:rect draw:style-name="AccentStrip" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="0.35cm"/>

      <!-- Cover Title Box -->
      <draw:frame presentation:class="title" svg:x="2.5cm" svg:y="${is16x9 ? '4.5cm' : '6.0cm'}" svg:width="${pageWidthCm - 5}cm" svg:height="4cm">
        <draw:text-box>
          <text:p text:style-name="CoverTitle">
            <text:span text:style-name="CoverTitleSpan">${title}</text:span>
          </text:p>
          <text:p text:style-name="CoverSubtitle">
            <text:span text:style-name="CoverSubtitleSpan">Generado con FreeMind Map Studio • ${dateStr}</text:span>
          </text:p>
          ${options.authorName ? `<text:p text:style-name="CoverAuthor"><text:span>Autor: ${escapeXML(options.authorName)}</text:span></text:p>` : ''}
        </draw:text-box>
      </draw:frame>
    </draw:page>`);
  }

  // Slides 2..N: Node Slides
  slides.forEach((slide, idx) => {
    // If cover is included and this is the root content slide without body, skip to avoid immediate repetition
    if (slide.depth === 0 && slide.type === 'content' && !slide.body && includeCover) return;

    const pageName = `page-${idx + 1}`;
    const slideTitle = escapeXML(slide.title);

    const notesXml = includeNotes && slide.notes
      ? `
      <presentation:notes>
        <draw:frame svg:x="2cm" svg:y="2cm" svg:width="20cm" svg:height="10cm">
          <draw:text-box>
            <text:p text:style-name="NotesText">Notas del Orador: ${escapeXML(slide.notes)}</text:p>
          </draw:text-box>
        </draw:frame>
      </presentation:notes>`
      : '';

    // =========================================================================
    // SUBTOPICS SLIDE (2x3 Grid Cards, identical to in-app presentation)
    // =========================================================================
    if (slide.type === 'subtopics') {
      const badgeText = `Subtemas (${(slide.pageIndex || 0) * 6 + 1}-${Math.min(((slide.pageIndex || 0) + 1) * 6, slide.totalChildrenCount || 6)} de ${slide.totalChildrenCount || 6})`;

      const cardsXml = (slide.cards || []).map((card, cIdx) => {
        const row = Math.floor(cIdx / 3);
        const col = cIdx % 3;
        const colX = 1.8 + col * (7.6 + 0.8);
        const rowY = 3.6 + row * (5.0 + 0.7);

        return `
        <!-- Card ${cIdx + 1} Background Shape -->
        <draw:rect draw:style-name="CardBg" svg:x="${colX.toFixed(2)}cm" svg:y="${rowY.toFixed(2)}cm" svg:width="7.6cm" svg:height="5.0cm"/>

        <!-- Card ${cIdx + 1} Content Frame -->
        <draw:frame draw:style-name="TransparentFrame" svg:x="${(colX + 0.35).toFixed(2)}cm" svg:y="${(rowY + 0.35).toFixed(2)}cm" svg:width="6.9cm" svg:height="4.3cm">
          <draw:text-box>
            <text:p text:style-name="CardTitle">
              <text:span>${card.icon ? escapeXML(card.icon) + ' ' : '🔵 '}${escapeXML(card.title)}</text:span>
            </text:p>
            ${card.body ? `<text:p text:style-name="CardBody"><text:span>${escapeXML(card.body)}</text:span></text:p>` : ''}
          </draw:text-box>
        </draw:frame>`;
      }).join('\n');

      pagesXml.push(`
      <draw:page draw:name="${pageName}" draw:master-page-name="Default">
        <!-- Background -->
        <draw:rect draw:style-name="SlideBg" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="${pageHeightCm}cm"/>
        <draw:rect draw:style-name="AccentStrip" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="0.25cm"/>

        <!-- Header: Parent Title & Subtitle -->
        <draw:frame svg:x="1.8cm" svg:y="1.1cm" svg:width="${pageWidthCm - 9.0}cm" svg:height="2.0cm">
          <draw:text-box>
            <text:p text:style-name="SlideHeading">
              <text:span>${slideTitle}</text:span>
            </text:p>
            <text:p text:style-name="SlideSubheading">
              <text:span>Exploración de Subtemas</text:span>
            </text:p>
          </draw:text-box>
        </draw:frame>

        <!-- Header: Badge Pill Background Shape -->
        <draw:rect draw:style-name="BadgeBg" svg:x="${pageWidthCm - 6.6}cm" svg:y="1.2cm" svg:width="4.8cm" svg:height="0.9cm"/>

        <!-- Header: Badge Pill Content Frame -->
        <draw:frame draw:style-name="TransparentFrame" svg:x="${pageWidthCm - 6.6}cm" svg:y="1.32cm" svg:width="4.8cm" svg:height="0.75cm">
          <draw:text-box>
            <text:p text:style-name="BadgeText">
              <text:span>${badgeText}</text:span>
            </text:p>
          </draw:text-box>
        </draw:frame>

        <!-- 2x3 Grid of Subtopic Cards -->
        ${cardsXml}

        ${notesXml}
      </draw:page>`);
      return;
    }

    // =========================================================================
    // CONTENT SLIDE (Spotlight on node text & body with modern card styling)
    // =========================================================================
    const bodyCardXml = slide.body
      ? `
      <!-- Body Card Background Shape -->
      <draw:rect draw:style-name="CardBg" svg:x="1.8cm" svg:y="3.6cm" svg:width="${pageWidthCm - 3.6}cm" svg:height="2.6cm"/>

      <!-- Body Card Content Frame -->
      <draw:frame draw:style-name="TransparentFrame" svg:x="2.15cm" svg:y="3.85cm" svg:width="${pageWidthCm - 4.3}cm" svg:height="2.1cm">
        <draw:text-box>
          <text:p text:style-name="BodyParagraph">
            <text:span>${escapeXML(slide.body)}</text:span>
          </text:p>
        </draw:text-box>
      </draw:frame>`
      : '';

    const bulletCardsStartY = slide.body ? 6.8 : 3.8;
    const bulletCardsXml = slide.bullets.slice(0, 6).map((b, bIdx) => {
      const row = Math.floor(bIdx / 2);
      const col = bIdx % 2;
      const colX = 1.8 + col * (11.8 + 0.8);
      const rowY = bulletCardsStartY + row * (2.2 + 0.5);

      return `
      <!-- Bullet Card Background Shape -->
      <draw:rect draw:style-name="CardBg" svg:x="${colX.toFixed(2)}cm" svg:y="${rowY.toFixed(2)}cm" svg:width="11.8cm" svg:height="2.2cm"/>

      <!-- Bullet Card Content Frame -->
      <draw:frame draw:style-name="TransparentFrame" svg:x="${(colX + 0.35).toFixed(2)}cm" svg:y="${(rowY + 0.35).toFixed(2)}cm" svg:width="11.1cm" svg:height="1.5cm">
        <draw:text-box>
          <text:p text:style-name="CardTitle">
            <text:span>🔹 ${escapeXML(b)}</text:span>
          </text:p>
        </draw:text-box>
      </draw:frame>`;
    }).join('\n');

    pagesXml.push(`
    <draw:page draw:name="${pageName}" draw:master-page-name="Default">
      <!-- Background -->
      <draw:rect draw:style-name="SlideBg" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="${pageHeightCm}cm"/>
      <draw:rect draw:style-name="AccentStrip" svg:x="0cm" svg:y="0cm" svg:width="${pageWidthCm}cm" svg:height="0.25cm"/>

      <!-- Title Box -->
      <draw:frame presentation:class="title" svg:x="1.8cm" svg:y="1.1cm" svg:width="${pageWidthCm - 3.6}cm" svg:height="2.0cm">
        <draw:text-box>
          <text:p text:style-name="SlideHeading">
            <text:span>${slideTitle}</text:span>
          </text:p>
          <text:p text:style-name="SlideSubheading">
            <text:span>${slide.depth === 0 ? 'Tema Central' : `Nivel ${slide.depth}`}</text:span>
          </text:p>
        </draw:text-box>
      </draw:frame>

      <!-- Content Cards -->
      ${bodyCardXml}
      ${bulletCardsXml}

      ${notesXml}
    </draw:page>`);
  });

  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3">
  <office:automatic-styles>
    <!-- Shapes Styles -->
    <style:style style:name="SlideBg" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="${theme.bgColor}" draw:stroke="none"/>
    </style:style>
    <style:style style:name="AccentStrip" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="${theme.accentColor}" draw:stroke="none"/>
    </style:style>
    <style:style style:name="CardBg" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="${theme.cardBgColor}" draw:stroke="solid" svg:stroke-color="${theme.cardBorderColor}" svg:stroke-width="0.04cm" draw:corner-radius="0.35cm"/>
    </style:style>
    <style:style style:name="BadgeBg" style:family="graphic">
      <style:graphic-properties draw:fill="solid" draw:fill-color="${theme.badgeBgColor}" draw:stroke="solid" svg:stroke-color="${theme.badgeBorderColor}" svg:stroke-width="0.03cm" draw:corner-radius="0.25cm"/>
    </style:style>
    <style:style style:name="TransparentFrame" style:family="graphic">
      <style:graphic-properties draw:fill="none" draw:stroke="none" fo:padding="0cm" fo:margin-top="0cm" fo:margin-bottom="0cm" fo:margin-left="0cm" fo:margin-right="0cm"/>
    </style:style>

    <!-- Typography Styles -->
    <style:style style:name="CoverTitle" style:family="paragraph">
      <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.4cm"/>
      <style:text-properties fo:font-size="30pt" fo:font-weight="bold" fo:color="${theme.accentColor}"/>
    </style:style>
    <style:style style:name="CoverSubtitle" style:family="paragraph">
      <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.3cm"/>
      <style:text-properties fo:font-size="14pt" fo:color="${theme.subtitleColor}"/>
    </style:style>
    <style:style style:name="CoverAuthor" style:family="paragraph">
      <style:paragraph-properties fo:text-align="center"/>
      <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="${theme.textColor}"/>
    </style:style>
    <style:style style:name="SlideHeading" style:family="paragraph">
      <style:paragraph-properties fo:text-align="left" fo:margin-bottom="0.1cm"/>
      <style:text-properties fo:font-size="20pt" fo:font-weight="bold" fo:color="${theme.accentColor}"/>
    </style:style>
    <style:style style:name="SlideSubheading" style:family="paragraph">
      <style:paragraph-properties fo:text-align="left" fo:margin-bottom="0.2cm"/>
      <style:text-properties fo:font-size="11pt" fo:color="${theme.subtitleColor}"/>
    </style:style>
    <style:style style:name="BadgeText" style:family="paragraph">
      <style:paragraph-properties fo:text-align="center"/>
      <style:text-properties fo:font-size="9.5pt" fo:font-weight="bold" fo:color="${theme.badgeTextColor}"/>
    </style:style>
    <style:style style:name="CardTitle" style:family="paragraph">
      <style:paragraph-properties fo:text-align="left" fo:margin-bottom="0.15cm"/>
      <style:text-properties fo:font-size="11.5pt" fo:font-weight="bold" fo:color="${theme.cardTextColor}"/>
    </style:style>
    <style:style style:name="CardBody" style:family="paragraph">
      <style:paragraph-properties fo:text-align="left" fo:line-height="125%"/>
      <style:text-properties fo:font-size="9.5pt" fo:color="${theme.cardBodyColor}"/>
    </style:style>
    <style:style style:name="BodyParagraph" style:family="paragraph">
      <style:paragraph-properties fo:text-align="left" fo:line-height="130%"/>
      <style:text-properties fo:font-size="11pt" fo:color="${theme.cardBodyColor}"/>
    </style:style>
    <style:style style:name="NotesText" style:family="paragraph">
      <style:text-properties fo:font-size="11pt" fo:color="${theme.subtitleColor}" fo:font-style="italic"/>
    </style:style>
  </office:automatic-styles>
  <office:body>
    <office:presentation>
      ${pagesXml.join('\n')}
    </office:presentation>
  </office:body>
</office:document-content>`;

  zip.file('content.xml', contentXml);

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.oasis.opendocument.presentation',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

/**
 * Downloads presentation as native ODF (.odp) file
 */
export async function downloadOdpPresentation(
  mindMap: MindMap,
  options: PresentationExportOptions = {}
): Promise<void> {
  const blob = await generateOdpBlob(mindMap, options);
  const safeTitle = mindMap.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'presentacion';
  const filename = `${safeTitle}.odp`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
