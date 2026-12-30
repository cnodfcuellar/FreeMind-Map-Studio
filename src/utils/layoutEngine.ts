import type { MindMap, MindNode, CalculatedNodeLayout, EdgeProfile } from '../types/mindmap';
import { isSquareRotated } from './rectangleCornerUtils';
import { parseEdgePathPoints, dist, Point2D } from './edgeUtils';
import { getNodeImages, getImagesForSlot, CORNER_POSITIONS, isCornerPosition } from './nodeImages';
import { hasAnyChildLayoutOverride, computeHybridMindMapLayout } from './hybridLayout';

const HORIZONTAL_GAP = 54;
const VERTICAL_GAP = 14;

// Optional synchronous DOM-measured heights active only during a computeMindMapLayout pass
let activeMeasuredHeights: ReadonlyMap<string, number> | null = null;
// Nodes excluded from standard tree layout (summary nodes & free-floating nodes)
let activeExcludedIds: ReadonlySet<string> | null = null;

function isTreeExcluded(nodeId: string, nodes: Record<string, MindNode>): boolean {
  if (activeExcludedIds?.has(nodeId)) return true;
  const n = nodes[nodeId];
  return Boolean(n?.isFreeFloating || n?.isSummaryNode);
}

function withMeasuredHeight(
  nodeId: string,
  size: { width: number; height: number }
): { width: number; height: number } {
  const realH = activeMeasuredHeights?.get(nodeId);
  if (realH && Number.isFinite(realH) && realH > size.height) {
    return { width: size.width, height: Math.ceil(realH) };
  }
  return size;
}

// Estimation of node size based on text and components
export function estimateNodeSize(
  node: MindNode,
  mapOptions?: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    showAllNotesInline?: boolean;
  }
): { width: number; height: number } {
  const baseSize = estimateNodeSizeBase(node, mapOptions);
  if (node.customHeight && node.customHeight > 0) {
    return baseSize;
  }
  return withMeasuredHeight(node.id, baseSize);
}

function estimateNodeSizeBase(
  node: MindNode,
  mapOptions?: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    showAllNotesInline?: boolean;
  }
): { width: number; height: number } {
  const boxShape = !node.shape || node.shape === 'bubble' || node.shape === 'rectangle';
  const hasCustomW = Boolean(node.customWidth && node.customWidth > 0);
  const hasCustomH = Boolean(node.customHeight && node.customHeight > 0);

  // Con ambas dimensiones personalizadas manda el usuario.
  if (hasCustomW && hasCustomH) {
    return estimateNodeSizeInner(node, mapOptions, undefined);
  }

  // Solo ancho personalizado: la altura es la natural envuelta (ceñida).
  if (boxShape && hasCustomW && !hasCustomH) {
    return estimateNodeSizeInner(node, mapOptions, undefined);
  }

  // Solo alto personalizado: el ancho es el natural (ceñido).
  if (boxShape && !hasCustomW && hasCustomH) {
    return estimateNodeSizeInner(node, mapOptions, undefined);
  }

  // Totalmente automático en forma de caja: 4:3 como GUÍA de envoltura.
  // Se calcula el tamaño natural, se deriva un ancho objetivo de igual área
  // en 4:3 y se re-envuelve el texto a ese ancho. La altura resultante es
  // la natural envuelta (el nodo se ciñe al contenido, sin huecos).
  if (boxShape) {
    const natural = estimateNodeSizeInner(node, mapOptions, undefined);
    const targetW = Math.min(420, Math.max(80, Math.round(Math.sqrt(natural.width * natural.height * (4 / 3)))));
    return estimateNodeSizeInner(node, mapOptions, targetW);
  }

  // Hexágono automático: el contenido visible es el 68% (polígono en punta),
  // así que se envuelve angosto y la CAJA se deriva del contenido acotado:
  // si hay mucho contenido, el nodo crece en vez de desbordar.
  if (!hasCustomW && !hasCustomH && node.shape === 'hexagon') {
    const natural = estimateNodeSizeInner(node, mapOptions, undefined);
    const guide = Math.min(420, Math.max(80, Math.round(Math.sqrt(natural.width * natural.height * (4 / 3)))));
    const targetW = Math.min(300, Math.max(100, Math.round(guide * 0.72)));
    const wrapped = estimateNodeSizeInner(node, mapOptions, targetW);
    return {
      width: Math.max(wrapped.width, Math.round(targetW / 0.68)),
      height: wrapped.height,
    };
  }

  // Rombo adaptativo (45°): ancho y alto adaptados al contenido en proporción ~1.55:1,
  // garantizando que el texto quede 100% dentro, ceñido, centrado y sin espacio desperdiciado.
  if (!hasCustomW && !hasCustomH && isSquareRotated(node)) {
    const natural = estimateNodeSizeInner(node, mapOptions, undefined);
    const targetW = Math.min(320, Math.max(90, Math.round(Math.sqrt(natural.width * natural.height * 1.1))));
    return estimateNodeSizeInner(node, mapOptions, targetW);
  }

  // Square/circle automáticos: cuadrado MÍNIMO que encaja el contenido
  // (búsqueda binaria del ancho menor cuya altura envuelta cabe en el lado),
  // en vez del lado máximo que dejaba huecos.
  if (!hasCustomW && !hasCustomH && (node.shape === 'square' || node.shape === 'circle')) {
    const natural = estimateNodeSizeInner(node, mapOptions, undefined);
    let lo = 48;
    let hi = Math.max(natural.width, natural.height, 48);
    for (let i = 0; i < 8; i++) {
      const mid = Math.round((lo + hi) / 2);
      const probe = estimateNodeSizeInner(node, mapOptions, mid);
      if (probe.height <= mid) hi = mid;
      else lo = mid + 1;
      if (lo >= hi) break;
    }
    return { width: hi, height: hi };
  }

  return estimateNodeSizeInner(node, mapOptions, undefined);
}

function estimateNodeSizeInner(
  node: MindNode,
  mapOptions: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    showAllNotesInline?: boolean;
  } | undefined,
  forcedWidth?: number
): { width: number; height: number } {
  const isRoot = !node.parentId;
  const fontSize = node.fontSize || (isRoot ? 16 : 14);
  
  const isBodyHidden = node.hideBody || mapOptions?.hideAllBodies;
  const isImageHidden = node.hideImage || mapOptions?.hideAllImages;
  const isTagsHidden = node.hideTags || mapOptions?.hideAllTags;
  const isIconsHidden = node.hideIcons || mapOptions?.hideAllIcons;
  const isLinkHidden = node.hideLink || mapOptions?.hideAllLinks;
  const isProgressHidden = node.hideProgress;

  // Base padding (ceñido: acompaña al padding visual del nodo)
  const paddingX = isRoot ? 16 : 10;
  const paddingY = isRoot ? 8 : 6;
  
  // Extra width / height for icons, progress, badges
  const iconPos = node.iconPosition || 'top';
  const progPos = node.progressPosition || 'top';

  let extraWidth = 0;
  let iconExtraHeight = 0;

  if (!isIconsHidden && node.icons && node.icons.length > 0) {
    if (iconPos === 'left') {
      extraWidth += node.icons.length * 20 + 6;
    } else {
      iconExtraHeight = Math.max(iconExtraHeight, 22);
    }
  }
  if (!isProgressHidden && node.progress !== undefined) {
    if (progPos === 'left') {
      extraWidth += 24;
    } else {
      iconExtraHeight = Math.max(iconExtraHeight, 22);
    }
  }
  if (!isLinkHidden && node.link) {
    extraWidth += 18;
  }
  if (node.note) {
    extraWidth += 18;
  }

  // Node Image dimensions (hexágono: tope 96px como en el render)
  let imageExtraHeight = 0;
  let imageMinWidth = 0;
  const hexImgCap = node.shape === 'hexagon' ? 96 : Number.POSITIVE_INFINITY;
  const nodeImages = !isImageHidden ? getNodeImages(node) : [];
  const imageLayoutMode = node.imageLayoutMode || 'grouped';
  if (!isImageHidden && nodeImages.length > 0) {
    const rawPos: string | undefined = node.imagePosition;
    if (
      nodeImages.length === 1 &&
      imageLayoutMode === 'grouped' &&
      !isCornerPosition(rawPos)
    ) {
      // Exact legacy 1-image estimation (0 regressions)
      const firstUrl = nodeImages[0].url;
      if (node.imagePosition === 'background') {
        imageMinWidth = 70;
        imageExtraHeight = 20;
      } else if (node.imagePosition === 'left' || node.imagePosition === 'right') {
        const imgW = Math.min(node.imageWidth || 100, hexImgCap);
        const imgH = node.imageHeight || Math.round(imgW * 0.75);
        extraWidth += imgW + 10;
        imageExtraHeight = Math.max(0, imgH - 28);
      } else {
        // 'top', 'bottom', 'between', 'fit'
        const imgW = Math.min(node.imageWidth || 140, hexImgCap);
        const isSvgOrSquare =
          firstUrl.startsWith('data:image/svg') || /\.svg(\?|$)/i.test(firstUrl);
        const imgH = node.imageHeight || Math.round(imgW * (isSvgOrSquare ? 1.0 : 0.85));
        imageExtraHeight = imgH + 18;
        imageMinWidth = imgW + 16;
      }
    } else if (node.imagePosition !== 'background' || imageLayoutMode === 'per-slot') {
      const estimateSlotBox = (
        slot: 'top' | 'bottom' | 'left' | 'right' | 'between'
      ): { w: number; h: number } | null => {
        const res = getImagesForSlot(node, slot);
        if (res.items.length === 0) return null;
        const isSide = slot === 'left' || slot === 'right';

        if (!res.isGrouped) {
          const fallbackW = isSide ? 56 : 72;
          const widths = res.items.map((it) => Math.min(it.width || fallbackW, hexImgCap));
          const count = widths.length;
          if (count <= 2) {
            return {
              w: widths.reduce((a, b) => a + b, 0) + Math.max(0, count - 1) * 6,
              h: Math.round(Math.max(...widths) * 0.85),
            };
          }
          const row1W = widths[0] + widths[1] + 6;
          const row2W = (widths[2] || 0) + (widths[3] || 0) + (widths[3] ? 6 : 0);
          const row1H = Math.round(Math.max(widths[0], widths[1]) * 0.85);
          const row2H = Math.round(Math.max(widths[2] || 0, widths[3] || 0) * 0.85);
          return {
            w: Math.max(row1W, row2W),
            h: row1H + row2H + 6,
          };
        }

        const baseW = Math.min(node.imageWidth || (isSide ? 100 : 140), hexImgCap);

        const count = res.items.length;
        if (res.preset === 'grid-2x2') {
          const cellW = Math.max(28, Math.floor((baseW - 6) / 2));
          const rows = count > 2 ? 2 : 1;
          return { w: baseW, h: rows * cellW + (rows - 1) * 6 };
        }
        if (res.preset === 'hero') {
          const rest = Math.max(0, count - 1);
          const miniW = rest > 0 ? Math.max(24, Math.floor((baseW - (rest - 1) * 6) / rest)) : 0;
          return { w: baseW, h: Math.round(baseW * 0.72) + (rest > 0 ? miniW + 6 : 0) };
        }
        if (res.preset === 'column') {
          const colW = Math.min(baseW, 88);
          return { w: colW, h: count * Math.round(colW * 0.85) + (count - 1) * 6 };
        }
        if (res.preset === 'bento') {
          const mainW = Math.max(48, Math.floor(baseW * 0.6));
          const sideW = Math.max(26, Math.floor(baseW * 0.36));
          const rest = Math.max(0, count - 1);
          const sideH = rest > 0 ? rest * Math.round(sideW * 0.8) + (rest - 1) * 4 : 0;
          return { w: baseW, h: Math.max(Math.round(mainW * 0.85), sideH) };
        }
        if (res.preset === 'stack') {
          const size = Math.max(30, Math.min(54, Math.floor(baseW * 0.44)));
          return { w: size + Math.max(0, count - 1) * Math.max(18, size - 12), h: size + 6 };
        }
        if (res.preset === 'fan') {
          const cardW = Math.max(28, Math.floor(baseW * 0.44));
          return { w: Math.min(baseW + 24, cardW * Math.min(count, 3) + 12), h: cardW + 22 };
        }
        if (res.preset === 'arc') {
          const cellW = Math.max(24, Math.floor((baseW - (count - 1) * 6) / count));
          return { w: baseW, h: cellW + (count >= 3 ? 16 : 4) };
        }
        if (res.preset === 'collage') {
          const cardW = Math.max(30, Math.floor(baseW * 0.56));
          return { w: Math.min(baseW + 24, cardW * Math.min(count, 3)), h: cardW + 18 };
        }
        // 'row'
        const cellW = Math.max(24, Math.floor((baseW - (count - 1) * 6) / count));
        return { w: baseW, h: cellW };
      };

      const leftBox = estimateSlotBox('left');
      const rightBox = estimateSlotBox('right');
      if (leftBox) {
        extraWidth += leftBox.w + 10;
        imageExtraHeight = Math.max(imageExtraHeight, Math.max(0, leftBox.h - 40));
      }
      if (rightBox) {
        extraWidth += rightBox.w + 10;
        imageExtraHeight = Math.max(imageExtraHeight, Math.max(0, rightBox.h - 40));
      }

      for (const vSlot of ['top', 'between', 'bottom'] as const) {
        const box = estimateSlotBox(vSlot);
        if (box) {
          imageExtraHeight += box.h + 16;
          imageMinWidth = Math.max(imageMinWidth, box.w + 16);
        }
      }

      const hasCorners = CORNER_POSITIONS.some(
        (corner) => getImagesForSlot(node, corner).items.length > 0
      );
      if (hasCorners) {
        imageExtraHeight += 14;
        imageMinWidth = Math.max(imageMinWidth, 120);
      }
    }
  }

  // Tags are rendered in the bottom row of the node
  let extraHeight = 0;
  let tagMinWidth = 0;
  if (!isTagsHidden && node.tags && node.tags.length > 0) {
    extraHeight += 22; // Tag bar height + top border/margin
    // En hexágono la columna es angosta: reserva una fila extra de tags
    if (node.shape === 'hexagon') extraHeight += 22;
    tagMinWidth = Math.min(node.tags.reduce((acc, t) => acc + t.length * 7 + 16, 0), 280);
  }

  // Links are rendered with a dedicated badge
  let linkExtraHeight = 0;
  let linkMinWidth = 0;
  if (!isLinkHidden && node.link && node.link.trim().length > 0) {
    linkExtraHeight += 24;
    const cleanUrl = node.link.replace(/^https?:\/\//, '').replace(/^www\./, '');
    linkMinWidth = Math.min(cleanUrl.length * 6.5 + 28, 220);
  }
  
  const charWidth = fontSize * 0.58;
  const lines = (node.text || ' ').split('\n');

  // Check if there is a specified custom width or symmetrical 1:1 shape
  // (forcedWidth re-envuelve el texto para el 4:3 compacto sin tocar el nodo)
  let customW = node.customWidth ?? forcedWidth;
  if ((node.shape === 'square' && !isSquareRotated(node)) || node.shape === 'circle') {
    customW = Math.max(node.customWidth || 0, node.customHeight || 0, forcedWidth || 0);
  }

  let titleWidth = 0;
  let titleHeight = 0;

  if (customW && customW > 0) {
    // Width is constrained by user slider: wrap lines according to available width
    const isRot = isSquareRotated(node);
    const availTextWidth = isRot
      ? Math.max(Math.round(customW * 0.65), 30)
      : Math.max(customW - (paddingX * 2 + extraWidth), 30);
    const charsPerLine = Math.max(Math.floor(availTextWidth / charWidth), 1);
    let wrappedTitleLines = 0;
    for (const l of lines) {
      wrappedTitleLines += Math.max(Math.ceil((l.length || 1) / charsPerLine), 1);
    }
    titleWidth = availTextWidth;
    titleHeight = wrappedTitleLines * (fontSize * 1.38);
  } else {
    // Width is unconstrained / auto
    const maxLineLength = Math.max(...lines.map(l => l.length), 1);
    titleWidth = Math.min(Math.max(maxLineLength * charWidth, 40), 400);
    titleHeight = lines.length * (fontSize * 1.35);
  }

  // Body text dimensions
  let bodyWidth = 0;
  let bodyHeight = 0;
  if (!isBodyHidden && node.body && node.body.trim().length > 0) {
    const bodyFontSize = node.bodyFontSize || (isRoot ? 13 : 12);
    const bodyLines = node.body.split('\n');
    const bodyCharWidth = bodyFontSize * 0.56;

    if (customW && customW > 0) {
      const isRot = isSquareRotated(node);
      const availBodyWidth = isRot
        ? Math.max(Math.round(customW * 0.65), 30)
        : Math.max(customW - (paddingX * 2), 30);
      const bodyCharsPerLine = Math.max(Math.floor(availBodyWidth / bodyCharWidth), 1);
      let wrappedBodyLines = 0;
      for (const bl of bodyLines) {
        wrappedBodyLines += Math.max(Math.ceil((bl.length || 1) / bodyCharsPerLine), 1);
      }
      bodyWidth = availBodyWidth;
      bodyHeight = wrappedBodyLines * (bodyFontSize * 1.4) + 6;
    } else {
      const maxBodyLineLength = Math.max(...bodyLines.map(l => l.length), 1);
      bodyWidth = Math.min(Math.max(maxBodyLineLength * bodyCharWidth, 40), 420);
      bodyHeight = bodyLines.length * (bodyFontSize * 1.4) + 6;
    }
  }

  // Inline Note dimensions (when showNoteInline is active)
  const isNoteInline = Boolean((node.showNoteInline || mapOptions?.showAllNotesInline) && node.note && node.note.trim().length > 0);
  let noteInlineWidth = 0;
  let noteInlineHeight = 0;
  if (isNoteInline) {
    const noteLines = (node.note || '').split('\n');
    const noteCharWidth = 6.2;
    if (customW && customW > 0) {
      const availNoteWidth = Math.max(customW - (paddingX * 2), 40);
      const noteCharsPerLine = Math.max(Math.floor(availNoteWidth / noteCharWidth), 1);
      let wrappedNoteLines = 0;
      for (const nl of noteLines) {
        wrappedNoteLines += Math.max(Math.ceil((nl.length || 1) / noteCharsPerLine), 1);
      }
      noteInlineWidth = availNoteWidth;
      noteInlineHeight = wrappedNoteLines * 16 + 14;
    } else {
      const maxNoteLineLength = Math.max(...noteLines.map(l => l.length), 1);
      noteInlineWidth = Math.min(Math.max(maxNoteLineLength * noteCharWidth, 60), 400);
      noteInlineHeight = Math.min(noteLines.length * 16 + 14, 250);
    }
  }

  const contentWidth = Math.max(titleWidth, bodyWidth, noteInlineWidth);
  const contentHeight = titleHeight + bodyHeight + noteInlineHeight;

  let width = Math.round(Math.max(contentWidth + paddingX * 2 + extraWidth, tagMinWidth + paddingX * 2, linkMinWidth + paddingX * 2, imageMinWidth + paddingX * 2));
  let height = Math.round(Math.max(contentHeight + paddingY * 2 + extraHeight + iconExtraHeight + linkExtraHeight + imageExtraHeight, (isRoot ? 48 : 34) + extraHeight + iconExtraHeight + linkExtraHeight + imageExtraHeight));

  // Custom User-Defined Width and Height (manda el usuario incluso si reduce por debajo del tamaño natural)
  if (node.customWidth && node.customWidth > 0) {
    width = Math.max(48, node.customWidth);
  }
  if (node.customHeight && node.customHeight > 0) {
    height = Math.max(28, node.customHeight);
  }

  // Shape specific dimensions adjustments
  if ((node.bgType === 'image' && node.bgImageMode === 'fit') || (node.imageUrl && node.imagePosition === 'fit')) {
    const scale = node.customWidth || node.imageWidth || 160;
    width = scale;
    height = node.customHeight || Math.round(scale * 0.75);
  } else if (node.shape === 'square' || node.shape === 'circle') {
    if (isSquareRotated(node)) {
      const effW = Math.max(contentWidth + extraWidth, tagMinWidth, linkMinWidth, imageMinWidth, 36);
      const effH = Math.max(contentHeight + extraHeight + iconExtraHeight + linkExtraHeight + imageExtraHeight, isRoot ? 32 : 20);
      const R = 1.55;
      const minW = (effW + R * effH) / 0.86 + 10;
      const baseW = Math.max(76, Math.round(minW));
      const baseH = Math.max(48, Math.round(baseW / R));
      if (node.customWidth && !node.customHeight) {
        width = node.customWidth;
        height = Math.max(48, Math.round(node.customWidth / R));
      } else if (!node.customWidth && node.customHeight) {
        height = node.customHeight;
        width = Math.max(76, Math.round(node.customHeight * R));
      } else {
        width = node.customWidth || baseW;
        height = node.customHeight || baseH;
      }
    } else {
      const hasManualSide = Boolean((node.customWidth && node.customWidth > 0) || (node.customHeight && node.customHeight > 0));
      const dim = hasManualSide
        ? Math.max(node.customWidth || 0, node.customHeight || 0, 48)
        : Math.max(width, height, 48);
      width = dim;
      height = dim;
    }
  } else if (node.shape === 'star') {
    const baseW = Math.max(width + 48, 100);
    width = node.customWidth || baseW;
    // Double default star height so it's upright and tall rather than flat
    height = node.customHeight || Math.round(Math.max(height * 2.2, width * 0.95, 96));
  } else if (node.shape === 'bubble') {
    width = node.customWidth || (width + 36);
    height = node.customHeight || (height + 20);
  } else if (node.shape === 'hexagon') {
    width = node.customWidth || (width + 48);
    height = node.customHeight || Math.max(height, 42);
  } else if (node.shape === 'arrow') {
    const isVertical = node.arrowDirection === 'up' || node.arrowDirection === 'down';
    if (isVertical) {
      width = node.customWidth || Math.max(width + 24, 60);
      height = node.customHeight || Math.max(height + 48, 56);
    } else {
      width = node.customWidth || (width + Math.max(72, Math.round(height * 0.75)));
      height = node.customHeight || Math.max(height, 42);
    }
  } else if (node.shape === 'pill') {
    const pillExtraX = Math.max(36, Math.round(height * 0.62));
    width = node.customWidth || (width + pillExtraX);
    height = node.customHeight || Math.max(height + 10, 38);
  } else if (node.shape === 'oval') {
    const ratio = node.ovalRatio || 'classic';
    const wFactor = ratio === 'slender' ? 1.44 : ratio === 'capsule' ? 1.28 : 1.36;
    const hFactor = ratio === 'slender' ? 1.28 : ratio === 'capsule' ? 1.42 : 1.36;
    width = node.customWidth || Math.round(Math.max(width * wFactor, width + 44));
    height = node.customHeight || Math.round(Math.max(height * hFactor, height + 20));
  }

  return { width, height };
}

// ----------------------------------------------------
// 1. HORIZONTAL SUBTREE METRICS (Standard, Left, Right)
// ----------------------------------------------------
interface SubTreeLayout {
  id: string;
  width: number;
  height: number;
  subtreeHeight: number;
  childrenLayouts: SubTreeLayout[];
}

export function nodeOrDescendantHasCloud(nodeId: string, nodes: Record<string, MindNode>): boolean {
  const node = nodes[nodeId];
  if (!node) return false;
  if (node.cloud?.enabled) return true;
  if (node.children && !node.folded) {
    for (const cid of node.children) {
      if (nodeOrDescendantHasCloud(cid, nodes)) return true;
    }
  }
  return false;
}

function calculateSubTreeMetrics(
  nodeId: string,
  nodes: Record<string, MindNode>,
  verticalGap: number = VERTICAL_GAP,
  mapOptions?: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
  }
): SubTreeLayout {
  const node = nodes[nodeId];
  if (!node) {
    return { id: nodeId, width: 60, height: 30, subtreeHeight: 30, childrenLayouts: [] };
  }

  const { width, height } = estimateNodeSize(node, mapOptions);
  const hasCloud = Boolean(node.cloud?.enabled);
  const cloudPad = hasCloud ? 36 : 0;

  if (node.folded || !node.children || node.children.length === 0) {
    return {
      id: nodeId,
      width: width + cloudPad,
      height: height + cloudPad,
      subtreeHeight: height + cloudPad,
      childrenLayouts: [],
    };
  }

  const childrenLayouts = node.children
    .filter(childId => Boolean(nodes[childId]) && !isTreeExcluded(childId, nodes))
    .map(childId => calculateSubTreeMetrics(childId, nodes, verticalGap, mapOptions));

  let totalChildrenHeight = 0;
  for (let i = 0; i < childrenLayouts.length; i++) {
    totalChildrenHeight += childrenLayouts[i].subtreeHeight;
    if (i < childrenLayouts.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? verticalGap + 36
        : (currHasCloud || nextHasCloud)
        ? verticalGap + 24
        : verticalGap;
      totalChildrenHeight += gap;
    }
  }

  const subtreeHeight = Math.max(height + cloudPad, totalChildrenHeight + cloudPad);

  return {
    id: nodeId,
    width: width + cloudPad,
    height: height + cloudPad,
    subtreeHeight,
    childrenLayouts,
  };
}

// ----------------------------------------------------
// 2. VERTICAL SUBTREE METRICS (Top, Bottom, Balanced-Horizontal)
// ----------------------------------------------------
interface SubTreeVerticalLayout {
  id: string;
  width: number;
  height: number;
  subtreeWidth: number;
  childrenLayouts: SubTreeVerticalLayout[];
}

function calculateSubTreeVerticalMetrics(
  nodeId: string,
  nodes: Record<string, MindNode>,
  horizontalGap: number = HORIZONTAL_GAP,
  mapOptions?: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
  }
): SubTreeVerticalLayout {
  const node = nodes[nodeId];
  if (!node) {
    return { id: nodeId, width: 60, height: 30, subtreeWidth: 60, childrenLayouts: [] };
  }

  const { width, height } = estimateNodeSize(node, mapOptions);
  const hasCloud = Boolean(node.cloud?.enabled);
  const cloudPad = hasCloud ? 36 : 0;

  if (node.folded || !node.children || node.children.length === 0) {
    return {
      id: nodeId,
      width: width + cloudPad,
      height: height + cloudPad,
      subtreeWidth: width + cloudPad,
      childrenLayouts: [],
    };
  }

  const childrenLayouts = node.children
    .filter(childId => Boolean(nodes[childId]) && !isTreeExcluded(childId, nodes))
    .map(childId => calculateSubTreeVerticalMetrics(childId, nodes, horizontalGap, mapOptions));

  let totalChildrenWidth = 0;
  for (let i = 0; i < childrenLayouts.length; i++) {
    totalChildrenWidth += childrenLayouts[i].subtreeWidth;
    if (i < childrenLayouts.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? horizontalGap + 36
        : (currHasCloud || nextHasCloud)
        ? horizontalGap + 24
        : horizontalGap;
      totalChildrenWidth += gap;
    }
  }

  const subtreeWidth = Math.max(width + cloudPad, totalChildrenWidth + cloudPad);

  return {
    id: nodeId,
    width: width + cloudPad,
    height: height + cloudPad,
    subtreeWidth,
    childrenLayouts,
  };
}

// ----------------------------------------------------
// 3. MAIN COMPUTE LAYOUT FUNCTION
// ----------------------------------------------------
export function computeMindMapLayout(
  mindMap: MindMap,
  canvasCenter: { x: number; y: number } = { x: 0, y: 0 },
  measuredHeights?: ReadonlyMap<string, number>
): Map<string, CalculatedNodeLayout> {
  const prevMeasured = activeMeasuredHeights;
  const prevExcluded = activeExcludedIds;
  activeMeasuredHeights = measuredHeights && measuredHeights.size > 0 ? measuredHeights : null;
  const summaryNodeIds = new Set<string>();
  (mindMap.summaries || []).forEach((s) => summaryNodeIds.add(s.summaryNodeId));
  Object.values(mindMap.nodes).forEach((n) => {
    if (n.isSummaryNode) summaryNodeIds.add(n.id);
  });
  activeExcludedIds = summaryNodeIds.size > 0 ? summaryNodeIds : null;
  try {
  const layoutMap = new Map<string, CalculatedNodeLayout>();
  const rootNode = mindMap.nodes[mindMap.rootId];
  
  if (!rootNode) return layoutMap;

  const hGap = mindMap.horizontalGap !== undefined ? mindMap.horizontalGap : HORIZONTAL_GAP;
  const vGap = mindMap.verticalGap !== undefined ? mindMap.verticalGap : VERTICAL_GAP;
  const rootHGap = Math.max(48, Math.round(hGap * 1.3));

  // Vertical layout specific gaps (generous vertical levels and sibling horizontal breathing room)
  const vertSiblingHGap = Math.max(20, Math.round(hGap * 0.9 + 10));
  const vertLevelVGap = Math.max(50, Math.round(vGap * 2.8 + 45));
  const vertRootVGap = Math.max(70, Math.round(vGap * 3.4 + 60));

  const mapOptions = {
    hideAllBodies: mindMap.hideAllBodies,
    hideAllImages: mindMap.hideAllImages,
    hideAllTags: mindMap.hideAllTags,
    hideAllIcons: mindMap.hideAllIcons,
    hideAllLinks: mindMap.hideAllLinks,
  };
  const rootSize = estimateNodeSize(rootNode, mapOptions);
  const rootLayout: CalculatedNodeLayout = {
    id: rootNode.id,
    x: canvasCenter.x - rootSize.width / 2,
    y: canvasCenter.y - rootSize.height / 2,
    width: rootSize.width,
    height: rootSize.height,
    side: 'root',
    depth: 0,
    branchIndex: 0,
    bounds: {
      minX: canvasCenter.x - rootSize.width / 2,
      maxX: canvasCenter.x + rootSize.width / 2,
      minY: canvasCenter.y - rootSize.height / 2,
      maxY: canvasCenter.y + rootSize.height / 2,
    },
  };
  layoutMap.set(rootNode.id, rootLayout);

  const layoutType = mindMap.layout || 'standard';
  const useHybridEngine =
    hasAnyChildLayoutOverride(mindMap) && layoutType !== 'radial' && layoutType !== 'circular';

  if (!rootNode.folded && rootNode.children && rootNode.children.length > 0) {
  const validChildren = rootNode.children.filter(
    id => Boolean(mindMap.nodes[id]) && !isTreeExcluded(id, mindMap.nodes)
  );

  // ------------------------------------------------------------------
  // MODE 0: MOTOR HÍBRIDO DE 2 PASADAS (#11 Layout por Rama y Global)
  // ------------------------------------------------------------------
  if (useHybridEngine) {
    const hybridMap = computeHybridMindMapLayout(
      mindMap,
      canvasCenter,
      summaryNodeIds,
      { estimateNodeSize, nodeOrDescendantHasCloud },
      mapOptions
    );
    hybridMap.forEach((val, key) => layoutMap.set(key, val));
  }
  // ------------------------------------------------------------------
  // MODE 1: RADIAL (Hijos agrupados alrededor de su propio padre local)
  // ------------------------------------------------------------------
  else if (layoutType === 'radial') {
    layoutRadialTree(rootLayout, validChildren, mindMap.nodes, layoutMap, canvasCenter, hGap, vGap);
  }
  // ------------------------------------------------------------------
  // MODE 2: CIRCULAR CONCÉNTRICO (Capas concéntricas alrededor de la raíz)
  // ------------------------------------------------------------------
  else if (layoutType === 'circular') {
    layoutCircularTree(rootLayout, validChildren, mindMap.nodes, layoutMap, canvasCenter, hGap, vGap);
  }
  // ------------------------------------------------------------------
  // MODE 3: HACIA ABAJO (Expansión ancha descendente)
  // ------------------------------------------------------------------
  else if (layoutType === 'bottom') {
    layoutVerticalBranch(validChildren, 'bottom', rootLayout, mindMap.nodes, layoutMap, vertRootVGap, vertSiblingHGap, vertLevelVGap);
  }
  // ------------------------------------------------------------------
  // MODE 3B: ÁRBOL COMPACTO ↓ (Nivel 1 horizontal + niveles 2+ en columna con sangría)
  // ------------------------------------------------------------------
  else if (layoutType === 'tree-down') {
    layoutCompactTreeDown(validChildren, rootLayout, mindMap.nodes, layoutMap, vertRootVGap, vertSiblingHGap, vGap);
  }
  // ------------------------------------------------------------------
  // MODE 4: HACIA ARRIBA (Organigrama ascendente / Tree Up)
  // ------------------------------------------------------------------
  else if (layoutType === 'top') {
    layoutVerticalBranch(validChildren, 'top', rootLayout, mindMap.nodes, layoutMap, vertRootVGap, vertSiblingHGap, vertLevelVGap);
  }
  // ------------------------------------------------------------------
  // MODE 5: EQUILIBRADO HORIZONTAL (Doble lado Arriba / Abajo)
  // ------------------------------------------------------------------
  else if (layoutType === 'balanced-horizontal') {
    const topChildren: string[] = [];
    const bottomChildren: string[] = [];

    validChildren.forEach((childId, idx) => {
      const child = mindMap.nodes[childId];
      if (child.side === 'top') {
        topChildren.push(childId);
      } else if (child.side === 'bottom') {
        bottomChildren.push(childId);
      } else {
        if (idx % 2 === 0) {
          bottomChildren.push(childId);
        } else {
          topChildren.push(childId);
        }
      }
    });

    layoutVerticalBranch(topChildren, 'top', rootLayout, mindMap.nodes, layoutMap, vertRootVGap, vertSiblingHGap, vertLevelVGap);
    layoutVerticalBranch(bottomChildren, 'bottom', rootLayout, mindMap.nodes, layoutMap, vertRootVGap, vertSiblingHGap, vertLevelVGap);
  }
  // ------------------------------------------------------------------
  // MODE 6, 7 & 8: EQUILIBRADO VERTICAL (STANDARD), SOLO DERECHA, SOLO IZQUIERDA
  // ------------------------------------------------------------------
  else {
    let rightChildren: string[] = [];
    let leftChildren: string[] = [];

    if (layoutType === 'right') {
      rightChildren = validChildren;
    } else if (layoutType === 'left') {
      leftChildren = validChildren;
    } else {
      // Standard dual layout (Equilibrado vertical)
      validChildren.forEach((childId, idx) => {
        const child = mindMap.nodes[childId];
        if (child.side === 'left') {
          leftChildren.push(childId);
        } else if (child.side === 'right') {
          rightChildren.push(childId);
        } else {
          if (idx % 2 === 0) {
            rightChildren.push(childId);
          } else {
            leftChildren.push(childId);
          }
        }
      });
    }

    // Layout Right Subtrees
    layoutBranchSide(rightChildren, 'right', rootLayout, mindMap.nodes, layoutMap, rootHGap, hGap, vGap);

    // Layout Left Subtrees
    layoutBranchSide(leftChildren, 'left', rootLayout, mindMap.nodes, layoutMap, rootHGap, hGap, vGap);
  }
  }

  // Layout any free floating nodes (and their non-excluded descendants)
  Object.values(mindMap.nodes).forEach(node => {
    if (node.isFreeFloating && !layoutMap.has(node.id)) {
      const size = estimateNodeSize(node, mapOptions);
      const pos = node.freePosition || { x: canvasCenter.x + 200, y: canvasCenter.y - 150 };
      const freeLayout: CalculatedNodeLayout = {
        id: node.id,
        x: pos.x,
        y: pos.y,
        width: size.width,
        height: size.height,
        side: 'right',
        depth: 1,
        branchIndex: 99,
        bounds: { minX: pos.x, maxX: pos.x + size.width, minY: pos.y, maxY: pos.y + size.height },
      };
      layoutMap.set(node.id, freeLayout);
      if (!node.folded && node.children && node.children.length > 0) {
        const freeChildren = node.children.filter(
          (cid) => Boolean(mindMap.nodes[cid]) && !isTreeExcluded(cid, mindMap.nodes)
        );
        if (freeChildren.length > 0) {
          layoutBranchSide(freeChildren, 'right', freeLayout, mindMap.nodes, layoutMap, hGap, hGap, vGap);
        }
      }
    }
  });

  // Layout Summary Nodes (#02 Nodos Resumen con llave)
  if (mindMap.summaries && mindMap.summaries.length > 0) {
    mindMap.summaries.forEach((summary, idx) => {
      const summaryNode = mindMap.nodes[summary.summaryNodeId];
      if (!summaryNode || layoutMap.has(summary.summaryNodeId)) return;

      const memberLayouts = summary.childIds
        .map((cid) => layoutMap.get(cid))
        .filter((l): l is CalculatedNodeLayout => Boolean(l));
      if (memberLayouts.length === 0) return;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      memberLayouts.forEach((l) => {
        minX = Math.min(minX, l.x);
        maxX = Math.max(maxX, l.x + l.width);
        minY = Math.min(minY, l.y);
        maxY = Math.max(maxY, l.y + l.height);
      });

      const primarySide = memberLayouts[0].side;
      const size = estimateNodeSize(summaryNode, mapOptions);
      const braceGap = 52;
      let sx = maxX + braceGap;
      let sy = (minY + maxY) / 2 - size.height / 2;
      let side: CalculatedNodeLayout['side'] = 'right';

      if (primarySide === 'left') {
        sx = minX - braceGap - size.width;
        side = 'left';
      } else if (primarySide === 'bottom') {
        sx = (minX + maxX) / 2 - size.width / 2;
        sy = maxY + braceGap;
        side = 'bottom';
      } else if (primarySide === 'top') {
        sx = (minX + maxX) / 2 - size.width / 2;
        sy = minY - braceGap - size.height;
        side = 'top';
      }

      const summaryLayout: CalculatedNodeLayout = {
        id: summaryNode.id,
        x: sx,
        y: sy,
        width: size.width,
        height: size.height,
        side,
        depth: memberLayouts[0].depth,
        branchIndex: memberLayouts[0].branchIndex + idx,
        bounds: {
          minX: sx,
          maxX: sx + size.width,
          minY: sy,
          maxY: sy + size.height,
        },
      };
      layoutMap.set(summaryNode.id, summaryLayout);

      if (!summaryNode.folded && summaryNode.children && summaryNode.children.length > 0) {
        const sChildren = summaryNode.children.filter(
          (cid) => Boolean(mindMap.nodes[cid]) && !isTreeExcluded(cid, mindMap.nodes)
        );
        if (sChildren.length > 0) {
          layoutBranchSide(
            sChildren,
            side === 'left' ? 'left' : 'right',
            summaryLayout,
            mindMap.nodes,
            layoutMap,
            hGap,
            hGap,
            vGap
          );
        }
      }
    });
  }

  // Universal collision resolution pass across all layout types (hybrid engine is already collision-free)
  if (!useHybridEngine) {
    resolveLayoutCollisions(layoutMap, mindMap, canvasCenter, layoutType, hGap, vGap);
  }

  return layoutMap;
  } finally {
    activeMeasuredHeights = prevMeasured;
    activeExcludedIds = prevExcluded;
  }
}

// ----------------------------------------------------
// HORIZONTAL BRANCH LAYOUT (Right / Left)
// ----------------------------------------------------
function layoutBranchSide(
  childIds: string[],
  side: 'right' | 'left',
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  rootHorizontalGap: number,
  horizontalGap: number,
  verticalGap: number
) {
  if (childIds.length === 0) return;

  const metricsList = childIds.map(id => calculateSubTreeMetrics(id, nodes, verticalGap));
  
  let totalHeight = 0;
  for (let i = 0; i < metricsList.length; i++) {
    totalHeight += metricsList[i].subtreeHeight;
    if (i < metricsList.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(metricsList[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(metricsList[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? verticalGap + 36
        : (currHasCloud || nextHasCloud)
        ? verticalGap + 24
        : verticalGap;
      totalHeight += gap;
    }
  }

  let startY = parentLayout.y + parentLayout.height / 2 - totalHeight / 2;

  metricsList.forEach((metric, branchIdx) => {
    const node = nodes[metric.id];
    const nodeY = startY + metric.subtreeHeight / 2 - metric.height / 2;
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraHGap = hasCloud ? 16 : 0;
    
    let nodeX = 0;
    if (side === 'right') {
      nodeX = parentLayout.x + parentLayout.width + rootHorizontalGap + extraHGap;
    } else {
      nodeX = parentLayout.x - metric.width - rootHorizontalGap - extraHGap;
    }

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: nodeX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side,
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: nodeX,
        maxX: nodeX + metric.width,
        minY: startY,
        maxY: startY + metric.subtreeHeight,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutDescendants(metric.childrenLayouts, side, calculatedLayout, nodes, layoutMap, branchIdx, horizontalGap, verticalGap);
    }

    const nextMetric = metricsList[branchIdx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const gap = (currHasCloud && nextHasCloud)
      ? verticalGap + 36
      : (currHasCloud || nextHasCloud)
      ? verticalGap + 24
      : verticalGap;
    startY += metric.subtreeHeight + gap;
  });
}

function layoutDescendants(
  childrenMetrics: SubTreeLayout[],
  side: 'right' | 'left',
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  branchIdx: number,
  horizontalGap: number,
  verticalGap: number
) {
  let totalHeight = 0;
  for (let i = 0; i < childrenMetrics.length; i++) {
    totalHeight += childrenMetrics[i].subtreeHeight;
    if (i < childrenMetrics.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(childrenMetrics[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(childrenMetrics[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? verticalGap + 36
        : (currHasCloud || nextHasCloud)
        ? verticalGap + 24
        : verticalGap;
      totalHeight += gap;
    }
  }

  let startY = parentLayout.y + parentLayout.height / 2 - totalHeight / 2;

  childrenMetrics.forEach((metric, idx) => {
    const node = nodes[metric.id];
    const nodeY = startY + metric.subtreeHeight / 2 - metric.height / 2;
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraHGap = hasCloud ? 14 : 0;

    let nodeX = 0;
    if (side === 'right') {
      nodeX = parentLayout.x + parentLayout.width + horizontalGap + extraHGap;
    } else {
      nodeX = parentLayout.x - metric.width - horizontalGap - extraHGap;
    }

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: nodeX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side,
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: nodeX,
        maxX: nodeX + metric.width,
        minY: startY,
        maxY: startY + metric.subtreeHeight,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutDescendants(metric.childrenLayouts, side, calculatedLayout, nodes, layoutMap, branchIdx, horizontalGap, verticalGap);
    }

    const nextMetric = childrenMetrics[idx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const gap = (currHasCloud && nextHasCloud)
      ? verticalGap + 36
      : (currHasCloud || nextHasCloud)
      ? verticalGap + 24
      : verticalGap;
    startY += metric.subtreeHeight + gap;
  });
}

// ----------------------------------------------------
// VERTICAL BRANCH LAYOUT (Bottom / Top)
// ----------------------------------------------------
function layoutVerticalBranch(
  childIds: string[],
  direction: 'top' | 'bottom',
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  rootVerticalGap: number,
  horizontalGap: number,
  verticalGap: number
) {
  if (childIds.length === 0) return;

  const metricsList = childIds.map(id => calculateSubTreeVerticalMetrics(id, nodes, horizontalGap));
  
  let totalWidth = 0;
  for (let i = 0; i < metricsList.length; i++) {
    totalWidth += metricsList[i].subtreeWidth;
    if (i < metricsList.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(metricsList[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(metricsList[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? horizontalGap + 36
        : (currHasCloud || nextHasCloud)
        ? horizontalGap + 24
        : horizontalGap;
      totalWidth += gap;
    }
  }

  let startX = parentLayout.x + parentLayout.width / 2 - totalWidth / 2;

  metricsList.forEach((metric, branchIdx) => {
    const node = nodes[metric.id];
    const nodeX = startX + metric.subtreeWidth / 2 - metric.width / 2;
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraVGap = hasCloud ? 16 : 0;
    
    let nodeY = 0;
    if (direction === 'bottom') {
      nodeY = parentLayout.y + parentLayout.height + rootVerticalGap + extraVGap;
    } else {
      nodeY = parentLayout.y - metric.height - rootVerticalGap - extraVGap;
    }

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: nodeX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side: direction,
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: startX,
        maxX: startX + metric.subtreeWidth,
        minY: nodeY,
        maxY: nodeY + metric.height,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutVerticalDescendants(metric.childrenLayouts, direction, calculatedLayout, nodes, layoutMap, branchIdx, horizontalGap, verticalGap);
    }

    const nextMetric = metricsList[branchIdx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const gap = (currHasCloud && nextHasCloud)
      ? horizontalGap + 36
      : (currHasCloud || nextHasCloud)
      ? horizontalGap + 24
      : horizontalGap;
    startX += metric.subtreeWidth + gap;
  });
}

function layoutVerticalDescendants(
  childrenMetrics: SubTreeVerticalLayout[],
  direction: 'top' | 'bottom',
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  branchIdx: number,
  horizontalGap: number,
  verticalGap: number
) {
  let totalWidth = 0;
  for (let i = 0; i < childrenMetrics.length; i++) {
    totalWidth += childrenMetrics[i].subtreeWidth;
    if (i < childrenMetrics.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(childrenMetrics[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(childrenMetrics[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? horizontalGap + 36
        : (currHasCloud || nextHasCloud)
        ? horizontalGap + 24
        : horizontalGap;
      totalWidth += gap;
    }
  }

  let startX = parentLayout.x + parentLayout.width / 2 - totalWidth / 2;

  childrenMetrics.forEach((metric, idx) => {
    const node = nodes[metric.id];
    const nodeX = startX + metric.subtreeWidth / 2 - metric.width / 2;
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraVGap = hasCloud ? 14 : 0;

    let nodeY = 0;
    if (direction === 'bottom') {
      nodeY = parentLayout.y + parentLayout.height + verticalGap + extraVGap;
    } else {
      nodeY = parentLayout.y - metric.height - verticalGap - extraVGap;
    }

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: nodeX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side: direction,
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: startX,
        maxX: startX + metric.subtreeWidth,
        minY: nodeY,
        maxY: nodeY + metric.height,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutVerticalDescendants(metric.childrenLayouts, direction, calculatedLayout, nodes, layoutMap, branchIdx, horizontalGap, verticalGap);
    }

    const nextMetric = childrenMetrics[idx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const gap = (currHasCloud && nextHasCloud)
      ? horizontalGap + 36
      : (currHasCloud || nextHasCloud)
      ? horizontalGap + 24
      : horizontalGap;
    startX += metric.subtreeWidth + gap;
  });
}

// ----------------------------------------------------
// 3B. COMPACT TREE-DOWN LAYOUT (Nivel 1 en fila + niveles 2+ apilados con sangría)
// ----------------------------------------------------
const TREE_INDENT = 34;

interface CompactTreeMetrics {
  id: string;
  width: number;
  height: number;
  subtreeWidth: number;
  subtreeHeight: number;
  childrenLayouts: CompactTreeMetrics[];
}

function calculateCompactTreeMetrics(
  nodeId: string,
  nodes: Record<string, MindNode>,
  indent: number,
  verticalGap: number
): CompactTreeMetrics {
  const node = nodes[nodeId];
  if (!node) {
    return { id: nodeId, width: 60, height: 30, subtreeWidth: 60, subtreeHeight: 30, childrenLayouts: [] };
  }

  const { width, height } = estimateNodeSize(node);
  const hasCloud = Boolean(node.cloud?.enabled);
  const cloudPad = hasCloud ? 36 : 0;
  const nodeW = width + cloudPad;
  const nodeH = height + cloudPad;

  if (node.folded || !node.children || node.children.length === 0) {
    return {
      id: nodeId,
      width: nodeW,
      height: nodeH,
      subtreeWidth: nodeW,
      subtreeHeight: nodeH,
      childrenLayouts: [],
    };
  }

  const childrenLayouts = node.children
    .filter(childId => Boolean(nodes[childId]))
    .map(childId => calculateCompactTreeMetrics(childId, nodes, indent, verticalGap));

  let maxChildWidth = 0;
  let totalChildrenHeight = 0;
  for (let i = 0; i < childrenLayouts.length; i++) {
    maxChildWidth = Math.max(maxChildWidth, indent + childrenLayouts[i].subtreeWidth);
    totalChildrenHeight += childrenLayouts[i].subtreeHeight;
    if (i < childrenLayouts.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(childrenLayouts[i + 1].id, nodes);
      const siblingGap = (currHasCloud && nextHasCloud)
        ? verticalGap + 36
        : (currHasCloud || nextHasCloud)
        ? verticalGap + 24
        : verticalGap;
      totalChildrenHeight += siblingGap;
    }
  }

  return {
    id: nodeId,
    width: nodeW,
    height: nodeH,
    subtreeWidth: Math.max(nodeW, maxChildWidth),
    subtreeHeight: nodeH + verticalGap + totalChildrenHeight,
    childrenLayouts,
  };
}

function layoutCompactTreeDown(
  childIds: string[],
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  rootVerticalGap: number,
  horizontalGap: number,
  verticalGap: number
) {
  if (childIds.length === 0) return;

  const metricsList = childIds.map(id => calculateCompactTreeMetrics(id, nodes, TREE_INDENT, verticalGap));

  let totalWidth = 0;
  for (let i = 0; i < metricsList.length; i++) {
    totalWidth += metricsList[i].subtreeWidth;
    if (i < metricsList.length - 1) {
      const currHasCloud = nodeOrDescendantHasCloud(metricsList[i].id, nodes);
      const nextHasCloud = nodeOrDescendantHasCloud(metricsList[i + 1].id, nodes);
      const gap = (currHasCloud && nextHasCloud)
        ? horizontalGap + 36
        : (currHasCloud || nextHasCloud)
        ? horizontalGap + 24
        : horizontalGap;
      totalWidth += gap;
    }
  }

  let colStartX = parentLayout.x + parentLayout.width / 2 - totalWidth / 2;

  metricsList.forEach((metric, branchIdx) => {
    const node = nodes[metric.id];
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraVGap = hasCloud ? 16 : 0;
    const nodeY = parentLayout.y + parentLayout.height + rootVerticalGap + extraVGap;

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: colStartX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side: 'tree-down',
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: colStartX,
        maxX: colStartX + metric.subtreeWidth,
        minY: nodeY,
        maxY: nodeY + metric.subtreeHeight,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutCompactTreeDescendants(metric.childrenLayouts, calculatedLayout, nodes, layoutMap, branchIdx, verticalGap);
    }

    const nextMetric = metricsList[branchIdx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const gap = (currHasCloud && nextHasCloud)
      ? horizontalGap + 36
      : (currHasCloud || nextHasCloud)
      ? horizontalGap + 24
      : horizontalGap;
    colStartX += metric.subtreeWidth + gap;
  });
}

function layoutCompactTreeDescendants(
  childrenMetrics: CompactTreeMetrics[],
  parentLayout: CalculatedNodeLayout,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  branchIdx: number,
  verticalGap: number
) {
  let cursorY = parentLayout.y + parentLayout.height + verticalGap;
  const childX = parentLayout.x + TREE_INDENT;

  childrenMetrics.forEach((metric, idx) => {
    const node = nodes[metric.id];
    const hasCloud = Boolean(node.cloud?.enabled);
    const extraVGap = hasCloud ? 14 : 0;
    const nodeY = cursorY + extraVGap;

    const calculatedLayout: CalculatedNodeLayout = {
      id: metric.id,
      x: childX,
      y: nodeY,
      width: metric.width,
      height: metric.height,
      side: 'tree-down',
      depth: parentLayout.depth + 1,
      branchIndex: branchIdx,
      bounds: {
        minX: childX,
        maxX: childX + metric.subtreeWidth,
        minY: nodeY,
        maxY: nodeY + metric.subtreeHeight,
      },
    };

    layoutMap.set(metric.id, calculatedLayout);

    if (!node.folded && metric.childrenLayouts.length > 0) {
      layoutCompactTreeDescendants(metric.childrenLayouts, calculatedLayout, nodes, layoutMap, branchIdx, verticalGap);
    }

    const nextMetric = childrenMetrics[idx + 1];
    const currHasCloud = nodeOrDescendantHasCloud(metric.id, nodes);
    const nextHasCloud = nextMetric ? nodeOrDescendantHasCloud(nextMetric.id, nodes) : false;
    const siblingGap = (currHasCloud && nextHasCloud)
      ? verticalGap + 36
      : (currHasCloud || nextHasCloud)
      ? verticalGap + 24
      : verticalGap;
    cursorY = nodeY + metric.subtreeHeight + siblingGap;
  });
}

// ----------------------------------------------------
// 4. RADIAL LAYOUT (Distribución angular uniforme de 360° y expansión radial concéntrica)
// ----------------------------------------------------
function layoutRadialTree(
  rootLayout: CalculatedNodeLayout,
  rootChildren: string[],
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  canvasCenter: { x: number; y: number },
  horizontalGap: number,
  verticalGap: number
) {
  if (rootChildren.length === 0) return;

  const count = rootChildren.length;

  // Measure maximum child dimensions
  let maxChildW = 90;
  let maxChildH = 34;
  rootChildren.forEach(cid => {
    const node = nodes[cid];
    if (node) {
      const size = estimateNodeSize(node);
      maxChildW = Math.max(maxChildW, size.width);
      maxChildH = Math.max(maxChildH, size.height);
    }
  });

  // Calculate base radius for level 1 (root to children)
  const sectorSpan = (2 * Math.PI) / count;
  const chordRequired = Math.max(maxChildW, maxChildH) + verticalGap + 28;
  const chordRadius = chordRequired / (2 * Math.sin(Math.max(0.04, sectorSpan / 2)));
  const rootClearance = (rootLayout.width + maxChildW) / 2 + horizontalGap + 50;
  const baseRadius = Math.max(190, chordRadius, rootClearance);

  // Distribute 360 degrees UNIFORMLY among all root children starting from top (-PI/2)
  rootChildren.forEach((childId, idx) => {
    const childNode = nodes[childId];
    if (!childNode) return;

    const startAngle = -Math.PI / 2 + idx * sectorSpan;
    const endAngle = startAngle + sectorSpan;
    const midAngle = startAngle + sectorSpan / 2;

    const childSize = estimateNodeSize(childNode);
    const centerX = canvasCenter.x + baseRadius * Math.cos(midAngle);
    const centerY = canvasCenter.y + baseRadius * Math.sin(midAngle);

    const childX = centerX - childSize.width / 2;
    const childY = centerY - childSize.height / 2;

    const childLayout: CalculatedNodeLayout = {
      id: childId,
      x: childX,
      y: childY,
      width: childSize.width,
      height: childSize.height,
      side: 'radial',
      depth: 1,
      branchIndex: idx,
      bounds: {
        minX: childX,
        maxX: childX + childSize.width,
        minY: childY,
        maxY: childY + childSize.height,
      },
    };

    layoutMap.set(childId, childLayout);

    if (!childNode.folded && childNode.children && childNode.children.length > 0) {
      layoutRadialSubtree(
        childId,
        childLayout,
        startAngle,
        endAngle,
        baseRadius,
        2,
        nodes,
        layoutMap,
        canvasCenter,
        horizontalGap,
        verticalGap
      );
    }
  });
}

function layoutRadialSubtree(
  parentId: string,
  parentLayout: CalculatedNodeLayout,
  startAngle: number,
  endAngle: number,
  parentRadius: number,
  depth: number,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  canvasCenter: { x: number; y: number },
  horizontalGap: number,
  verticalGap: number
) {
  const parentNode = nodes[parentId];
  if (!parentNode || parentNode.folded || !parentNode.children || parentNode.children.length === 0) return;

  const validChildren = parentNode.children.filter(id => Boolean(nodes[id]));
  if (validChildren.length === 0) return;

  const count = validChildren.length;

  let maxChildW = 90;
  let maxChildH = 34;
  validChildren.forEach(cid => {
    const node = nodes[cid];
    if (node) {
      const size = estimateNodeSize(node);
      maxChildW = Math.max(maxChildW, size.width);
      maxChildH = Math.max(maxChildH, size.height);
    }
  });

  const sectorSpan = endAngle - startAngle;
  const availableSpan = Math.min(sectorSpan * 0.92, Math.PI * 0.85);
  const stepDist = (parentLayout.width + maxChildW) / 2 + horizontalGap + 40;
  
  // Calculate minimum radius so that adjacent siblings at this level do not overlap
  const childSlice = availableSpan / count;
  const reqChord = maxChildH + verticalGap + 18;
  const minChordRadius = reqChord / (2 * Math.sin(Math.max(0.04, childSlice / 2)));
  const currentRadius = Math.max(parentRadius + stepDist, minChordRadius);

  const parentMidAngle = (startAngle + endAngle) / 2;

  validChildren.forEach((childId, idx) => {
    const childNode = nodes[childId];
    if (!childNode) return;

    let midAngle = parentMidAngle;
    let childStartAngle = startAngle;
    let childEndAngle = endAngle;

    if (count === 1) {
      midAngle = parentMidAngle;
      childStartAngle = parentMidAngle - sectorSpan / 2;
      childEndAngle = parentMidAngle + sectorSpan / 2;
    } else {
      midAngle = parentMidAngle - availableSpan / 2 + (idx + 0.5) * childSlice;
      childStartAngle = midAngle - childSlice / 2;
      childEndAngle = midAngle + childSlice / 2;
    }

    const childSize = estimateNodeSize(childNode);
    const centerX = canvasCenter.x + currentRadius * Math.cos(midAngle);
    const centerY = canvasCenter.y + currentRadius * Math.sin(midAngle);

    const childX = centerX - childSize.width / 2;
    const childY = centerY - childSize.height / 2;

    const childLayout: CalculatedNodeLayout = {
      id: childId,
      x: childX,
      y: childY,
      width: childSize.width,
      height: childSize.height,
      side: 'radial',
      depth,
      branchIndex: idx,
      bounds: {
        minX: childX,
        maxX: childX + childSize.width,
        minY: childY,
        maxY: childY + childSize.height,
      },
    };

    layoutMap.set(childId, childLayout);

    if (!childNode.folded && childNode.children && childNode.children.length > 0) {
      layoutRadialSubtree(
        childId,
        childLayout,
        childStartAngle,
        childEndAngle,
        currentRadius,
        depth + 1,
        nodes,
        layoutMap,
        canvasCenter,
        horizontalGap,
        verticalGap
      );
    }
  });
}

// ----------------------------------------------------
// 5. CIRCULAR CONCENTRIC LAYOUT (Concéntrico por capas con partición angular)
// ----------------------------------------------------
function getSubtreeLeafWeight(nodeId: string, nodes: Record<string, MindNode>): number {
  const node = nodes[nodeId];
  if (!node || node.folded || !node.children || node.children.length === 0) {
    return 1;
  }
  const validChildren = node.children.filter(cid => Boolean(nodes[cid]));
  if (validChildren.length === 0) return 1;

  return validChildren.reduce((acc, cid) => acc + getSubtreeLeafWeight(cid, nodes), 0);
}

function layoutCircularTree(
  rootLayout: CalculatedNodeLayout,
  rootChildren: string[],
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  canvasCenter: { x: number; y: number },
  horizontalGap: number,
  verticalGap: number
) {
  if (rootChildren.length === 0) return;

  const count = rootChildren.length;
  
  // Calculate maximum dimensions
  let maxChildW = 100;
  let maxChildH = 36;
  rootChildren.forEach(cid => {
    const node = nodes[cid];
    if (node) {
      const size = estimateNodeSize(node);
      maxChildW = Math.max(maxChildW, size.width);
      maxChildH = Math.max(maxChildH, size.height);
    }
  });

  const sectorSpan = (2 * Math.PI) / count;
  const reqChord = Math.max(maxChildW, maxChildH) + verticalGap + 36;
  const chordRadius = reqChord / (2 * Math.sin(Math.max(0.04, sectorSpan / 2)));
  const rootClearanceRadius = (rootLayout.width + maxChildW) / 2 + horizontalGap + 80;
  const baseRadius = Math.max(280, chordRadius, rootClearanceRadius);
  const ringStep = Math.max(220, horizontalGap * 2.5 + 100);

  rootChildren.forEach((childId, idx) => {
    const childNode = nodes[childId];
    if (!childNode) return;

    const startA = -Math.PI / 2 + (2 * Math.PI * idx) / count;
    const endA = startA + sectorSpan;
    const midA = (startA + endA) / 2;

    const childSize = estimateNodeSize(childNode);

    const centerX = canvasCenter.x + baseRadius * Math.cos(midA);
    const centerY = canvasCenter.y + baseRadius * Math.sin(midA);

    const childX = centerX - childSize.width / 2;
    const childY = centerY - childSize.height / 2;

    const childLayout: CalculatedNodeLayout = {
      id: childId,
      x: childX,
      y: childY,
      width: childSize.width,
      height: childSize.height,
      side: 'circular',
      depth: 1,
      branchIndex: idx,
      bounds: {
        minX: childX,
        maxX: childX + childSize.width,
        minY: childY,
        maxY: childY + childSize.height,
      },
    };

    layoutMap.set(childId, childLayout);

    if (!childNode.folded && childNode.children && childNode.children.length > 0) {
      layoutCircularDescendants(
        childId,
        childLayout,
        startA,
        endA,
        2,
        baseRadius + ringStep,
        ringStep,
        canvasCenter,
        nodes,
        layoutMap,
        horizontalGap,
        verticalGap
      );
    }
  });
}

function layoutCircularDescendants(
  parentId: string,
  parentLayout: CalculatedNodeLayout,
  startAngle: number,
  endAngle: number,
  depth: number,
  currentRadius: number,
  ringStep: number,
  canvasCenter: { x: number; y: number },
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>,
  horizontalGap: number,
  verticalGap: number
) {
  const parentNode = nodes[parentId];
  if (!parentNode || parentNode.folded || !parentNode.children || parentNode.children.length === 0) return;

  const validChildren = parentNode.children.filter(cid => Boolean(nodes[cid]));
  if (validChildren.length === 0) return;

  const weights = validChildren.map(cid => Math.max(1, getSubtreeLeafWeight(cid, nodes)));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0) || 1;
  const totalSpan = endAngle - startAngle;

  let currA = startAngle;

  validChildren.forEach((childId, idx) => {
    const childNode = nodes[childId];
    if (!childNode) return;

    const weight = weights[idx];
    const arcSpan = (weight / totalWeight) * totalSpan;
    const subStart = currA;
    const subEnd = currA + arcSpan;
    const midA = (subStart + subEnd) / 2;

    const childSize = estimateNodeSize(childNode);

    // Guaranteed clearance on concentric ring
    const minChord = childSize.height + verticalGap + 24;
    const angleDelta = Math.max(0.03, arcSpan / 2);
    const chordClearance = minChord / (2 * Math.sin(angleDelta));
    const effectiveRadius = Math.max(currentRadius, chordClearance);

    const centerX = canvasCenter.x + effectiveRadius * Math.cos(midA);
    const centerY = canvasCenter.y + effectiveRadius * Math.sin(midA);

    const childX = centerX - childSize.width / 2;
    const childY = centerY - childSize.height / 2;

    const childLayout: CalculatedNodeLayout = {
      id: childId,
      x: childX,
      y: childY,
      width: childSize.width,
      height: childSize.height,
      side: 'circular',
      depth,
      branchIndex: idx,
      bounds: {
        minX: childX,
        maxX: childX + childSize.width,
        minY: childY,
        maxY: childY + childSize.height,
      },
    };

    layoutMap.set(childId, childLayout);

    if (!childNode.folded && childNode.children && childNode.children.length > 0) {
      layoutCircularDescendants(
        childId,
        childLayout,
        subStart,
        subEnd,
        depth + 1,
        effectiveRadius + ringStep,
        ringStep,
        canvasCenter,
        nodes,
        layoutMap,
        horizontalGap,
        verticalGap
      );
    }

    currA += arcSpan;
  });
}

// ----------------------------------------------------
// 6. UNIVERSAL COLLISION RESOLUTION PASS (Prevents overlaps across all layouts)
// ----------------------------------------------------
function shiftSubtree(
  nodeId: string,
  dx: number,
  dy: number,
  layoutMap: Map<string, CalculatedNodeLayout>,
  getDescendantIds: (id: string) => string[]
) {
  const allIds = [nodeId, ...getDescendantIds(nodeId)];
  for (const id of allIds) {
    const layout = layoutMap.get(id);
    if (layout) {
      layout.x += dx;
      layout.y += dy;
      layout.bounds.minX += dx;
      layout.bounds.maxX += dx;
      layout.bounds.minY += dy;
      layout.bounds.maxY += dy;
    }
  }
}

function resolveLayoutCollisions(
  layoutMap: Map<string, CalculatedNodeLayout>,
  mindMap: MindMap,
  canvasCenter: { x: number; y: number },
  layoutType: string,
  horizontalGap: number,
  verticalGap: number
) {
  const rootId = mindMap.rootId;
  const nodeIds = Array.from(layoutMap.keys()).filter(id => id !== rootId);
  if (nodeIds.length < 2) return;

  const minGapX = Math.max(20, Math.round(horizontalGap * 0.4));
  const minGapY = Math.max(16, Math.round(verticalGap * 0.7));

  // Build tree hierarchy map (nodeId -> all descendant IDs)
  const descendantsMap = new Map<string, string[]>();
  function getDescendantIds(id: string): string[] {
    if (descendantsMap.has(id)) return descendantsMap.get(id)!;
    const node = mindMap.nodes[id];
    let list: string[] = [];
    if (node && node.children) {
      for (const cid of node.children) {
        if (layoutMap.has(cid)) {
          list.push(cid);
          list = list.concat(getDescendantIds(cid));
        }
      }
    }
    descendantsMap.set(id, list);
    return list;
  }

  // Helper to check if childId is inside parentId's subtree
  function isDescendantOf(childId: string, parentId: string): boolean {
    const descs = getDescendantIds(parentId);
    return descs.includes(childId);
  }

  // Iterative relaxation passes
  const MAX_PASSES = 32;
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    let hasCollision = false;

    // Pass 0: Ensure no node overlaps the root node (root stays anchored; push overlapping child subtrees away)
    const rootLayoutObj = layoutMap.get(rootId);
    if (rootLayoutObj) {
      const rCx = rootLayoutObj.x + rootLayoutObj.width / 2;
      const rCy = rootLayoutObj.y + rootLayoutObj.height / 2;
      for (const nId of nodeIds) {
        const n = layoutMap.get(nId);
        if (!n) continue;
        const nCx = n.x + n.width / 2;
        const nCy = n.y + n.height / 2;
        const overlapX = (rootLayoutObj.width / 2 + n.width / 2 + minGapX) - Math.abs(rCx - nCx);
        const overlapY = (rootLayoutObj.height / 2 + n.height / 2 + minGapY) - Math.abs(rCy - nCy);
        if (overlapX > 0 && overlapY > 0) {
          hasCollision = true;
          let dx = 0;
          let dy = 0;
          if (layoutType === 'bottom' || layoutType === 'tree-down') {
            dy = overlapY;
          } else if (layoutType === 'top') {
            dy = -overlapY;
          } else if (Math.abs(nCy - rCy) >= Math.abs(nCx - rCx)) {
            dy = nCy >= rCy ? overlapY : -overlapY;
          } else {
            dx = nCx >= rCx ? overlapX : -overlapX;
          }
          n.x += dx;
          n.y += dy;
          n.bounds.minX += dx;
          n.bounds.maxX += dx;
          n.bounds.minY += dy;
          n.bounds.maxY += dy;
          for (const dId of getDescendantIds(nId)) {
            const d = layoutMap.get(dId);
            if (!d) continue;
            d.x += dx;
            d.y += dy;
            d.bounds.minX += dx;
            d.bounds.maxX += dx;
            d.bounds.minY += dy;
            d.bounds.maxY += dy;
          }
        }
      }
    }

    // Pass A: Node vs Node collisions
    for (let i = 0; i < nodeIds.length; i++) {
      const aId = nodeIds[i];
      const a = layoutMap.get(aId);
      if (!a) continue;
      const aCenter = { x: a.x + a.width / 2, y: a.y + a.height / 2 };

      for (let j = i + 1; j < nodeIds.length; j++) {
        const bId = nodeIds[j];
        const b = layoutMap.get(bId);
        if (!b) continue;
        const bCenter = { x: b.x + b.width / 2, y: b.y + b.height / 2 };

        // Check if bounding boxes with safety margins overlap
        const overlapX = (a.width / 2 + b.width / 2 + minGapX) - Math.abs(aCenter.x - bCenter.x);
        const overlapY = (a.height / 2 + b.height / 2 + minGapY) - Math.abs(aCenter.y - bCenter.y);

        if (overlapX > 0 && overlapY > 0) {
          hasCollision = true;

          // Determine direction of resolution based on layout type
          if (layoutType === 'standard' || layoutType === 'left' || layoutType === 'right') {
            // Horizontal trees: push apart along Y
            const pushY = (overlapY / 2) + 3;
            const sign = aCenter.y <= bCenter.y ? -1 : 1;
            shiftSubtree(a.id, 0, sign * pushY, layoutMap, getDescendantIds);
            shiftSubtree(b.id, 0, -sign * pushY, layoutMap, getDescendantIds);
          } else if (layoutType === 'tree-down') {
            if (a.branchIndex === b.branchIndex) {
              // Same column: push the lower node (and its subtree) down along Y
              const lower = aCenter.y >= bCenter.y ? a : b;
              shiftSubtree(lower.id, 0, overlapY + 4, layoutMap, getDescendantIds);
            } else {
              // Different columns: push apart along X
              const pushX = (overlapX / 2) + 3;
              const sign = aCenter.x <= bCenter.x ? -1 : 1;
              shiftSubtree(a.id, sign * pushX, 0, layoutMap, getDescendantIds);
              shiftSubtree(b.id, -sign * pushX, 0, layoutMap, getDescendantIds);
            }
          } else if (
            layoutType === 'top' ||
            layoutType === 'bottom' ||
            layoutType === 'balanced-horizontal'
          ) {
            // Vertical trees: push apart along X
            const pushX = (overlapX / 2) + 3;
            const sign = aCenter.x <= bCenter.x ? -1 : 1;
            shiftSubtree(a.id, sign * pushX, 0, layoutMap, getDescendantIds);
            shiftSubtree(b.id, -sign * pushX, 0, layoutMap, getDescendantIds);
          } else {
            // Radial & Circular: push outward away from canvas center and each other
            let dx = bCenter.x - aCenter.x;
            let dy = bCenter.y - aCenter.y;
            if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
              dx = bCenter.x - canvasCenter.x || 1;
              dy = bCenter.y - canvasCenter.y || 1;
            }
            const dist = Math.hypot(dx, dy) || 1;
            const pushDist = Math.max(overlapX, overlapY) / 2 + 5;

            const nx = dx / dist;
            const ny = dy / dist;

            if (a.depth > b.depth) {
              shiftSubtree(a.id, -nx * pushDist * 1.5, -ny * pushDist * 1.5, layoutMap, getDescendantIds);
            } else if (b.depth > a.depth) {
              shiftSubtree(b.id, nx * pushDist * 1.5, ny * pushDist * 1.5, layoutMap, getDescendantIds);
            } else {
              shiftSubtree(a.id, -nx * pushDist, -ny * pushDist, layoutMap, getDescendantIds);
              shiftSubtree(b.id, nx * pushDist, ny * pushDist, layoutMap, getDescendantIds);
            }
          }
        }
      }
    }

    // Pass B: Cloud vs Node & Cloud vs Cloud collision resolution
    const cloudNodes = nodeIds.filter(id => Boolean(mindMap.nodes[id]?.cloud?.enabled));
    if (cloudNodes.length > 0) {
      const cloudGap = 16;
      for (const cId of cloudNodes) {
        const cBounds = computeCloudBounds(cId, mindMap.nodes, layoutMap);
        if (!cBounds) continue;
        const cCenter = { x: cBounds.x + cBounds.width / 2, y: cBounds.y + cBounds.height / 2 };

        // 1. Cloud vs external Nodes
        for (const nId of nodeIds) {
          if (nId === cId || isDescendantOf(nId, cId) || isDescendantOf(cId, nId)) continue;
          const nodeLayout = layoutMap.get(nId);
          if (!nodeLayout) continue;
          const nCenter = { x: nodeLayout.x + nodeLayout.width / 2, y: nodeLayout.y + nodeLayout.height / 2 };

          const overlapX = (cBounds.width / 2 + nodeLayout.width / 2 + cloudGap) - Math.abs(cCenter.x - nCenter.x);
          const overlapY = (cBounds.height / 2 + nodeLayout.height / 2 + cloudGap) - Math.abs(cCenter.y - nCenter.y);

          if (overlapX > 0 && overlapY > 0) {
            hasCollision = true;
            if (layoutType === 'standard' || layoutType === 'left' || layoutType === 'right') {
              const pushY = (overlapY / 2) + 4;
              const sign = cCenter.y <= nCenter.y ? -1 : 1;
              shiftSubtree(cId, 0, sign * pushY, layoutMap, getDescendantIds);
              shiftSubtree(nId, 0, -sign * pushY, layoutMap, getDescendantIds);
            } else if (
              layoutType === 'top' ||
              layoutType === 'bottom' ||
              layoutType === 'balanced-horizontal' ||
              layoutType === 'tree-down'
            ) {
              const pushX = (overlapX / 2) + 4;
              const sign = cCenter.x <= nCenter.x ? -1 : 1;
              shiftSubtree(cId, sign * pushX, 0, layoutMap, getDescendantIds);
              shiftSubtree(nId, -sign * pushX, 0, layoutMap, getDescendantIds);
            } else {
              const dx = nCenter.x - cCenter.x || 1;
              const dy = nCenter.y - cCenter.y || 1;
              const dist = Math.hypot(dx, dy) || 1;
              const pushDist = Math.max(overlapX, overlapY) / 2 + 6;
              shiftSubtree(cId, -(dx / dist) * pushDist, -(dy / dist) * pushDist, layoutMap, getDescendantIds);
              shiftSubtree(nId, (dx / dist) * pushDist, (dy / dist) * pushDist, layoutMap, getDescendantIds);
            }
          }
        }

        // 2. Cloud vs other Clouds
        for (const oId of cloudNodes) {
          if (oId === cId || isDescendantOf(oId, cId) || isDescendantOf(cId, oId)) continue;
          const oBounds = computeCloudBounds(oId, mindMap.nodes, layoutMap);
          if (!oBounds) continue;
          const oCenter = { x: oBounds.x + oBounds.width / 2, y: oBounds.y + oBounds.height / 2 };

          const overlapX = (cBounds.width / 2 + oBounds.width / 2 + cloudGap) - Math.abs(cCenter.x - oCenter.x);
          const overlapY = (cBounds.height / 2 + oBounds.height / 2 + cloudGap) - Math.abs(cCenter.y - oCenter.y);

          if (overlapX > 0 && overlapY > 0) {
            hasCollision = true;
            if (layoutType === 'standard' || layoutType === 'left' || layoutType === 'right') {
              const pushY = (overlapY / 2) + 4;
              const sign = cCenter.y <= oCenter.y ? -1 : 1;
              shiftSubtree(cId, 0, sign * pushY, layoutMap, getDescendantIds);
              shiftSubtree(oId, 0, -sign * pushY, layoutMap, getDescendantIds);
            } else if (
              layoutType === 'top' ||
              layoutType === 'bottom' ||
              layoutType === 'balanced-horizontal' ||
              layoutType === 'tree-down'
            ) {
              const pushX = (overlapX / 2) + 4;
              const sign = cCenter.x <= oCenter.x ? -1 : 1;
              shiftSubtree(cId, sign * pushX, 0, layoutMap, getDescendantIds);
              shiftSubtree(oId, -sign * pushX, 0, layoutMap, getDescendantIds);
            } else {
              const dx = oCenter.x - cCenter.x || 1;
              const dy = oCenter.y - cCenter.y || 1;
              const dist = Math.hypot(dx, dy) || 1;
              const pushDist = Math.max(overlapX, overlapY) / 2 + 6;
              shiftSubtree(cId, -(dx / dist) * pushDist, -(dy / dist) * pushDist, layoutMap, getDescendantIds);
              shiftSubtree(oId, (dx / dist) * pushDist, (dy / dist) * pushDist, layoutMap, getDescendantIds);
            }
          }
        }
      }
    }

    if (!hasCollision) break;
  }
}

// ----------------------------------------------------
// 6. 360° RAY & BOX INTERSECTION FOR RADIAL / CIRCULAR EDGES
// ----------------------------------------------------
function getBoxRayIntersection(
  box: { x: number; y: number; width: number; height: number },
  targetCenter: { x: number; y: number }
): { x: number; y: number } {
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const dx = targetCenter.x - centerX;
  const dy = targetCenter.y - centerY;

  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
    return { x: centerX, y: centerY };
  }

  const halfW = box.width / 2;
  const halfH = box.height / 2;

  if (Math.abs(dx) * halfH > Math.abs(dy) * halfW) {
    const signX = dx > 0 ? 1 : -1;
    const x = centerX + signX * halfW;
    const y = centerY + signX * halfW * (dy / dx);
    return { x, y };
  } else {
    const signY = dy > 0 ? 1 : -1;
    const y = centerY + signY * halfH;
    const x = centerX + signY * halfH * (dx / dy);
    return { x, y };
  }
}

// ----------------------------------------------------
// 7. EDGE PATH GENERATION
// ----------------------------------------------------
export function generateEdgePath(
  parentLayout: CalculatedNodeLayout,
  childLayout: CalculatedNodeLayout,
  edgeStyle: string = 'bezier',
  childShape: string = 'bubble'
): string {
  if (edgeStyle === 'hidden') return '';

  const parentCenterX = parentLayout.x + parentLayout.width / 2;
  const parentCenterY = parentLayout.y + parentLayout.height / 2;
  const childCenterX = childLayout.x + childLayout.width / 2;
  const childCenterY = childLayout.y + childLayout.height / 2;

  // Case A: Radial or Circular layout
  if (childLayout.side === 'radial' || childLayout.side === 'circular') {
    const start = getBoxRayIntersection(parentLayout, { x: childCenterX, y: childCenterY });
    const end = getBoxRayIntersection(childLayout, { x: parentCenterX, y: parentCenterY });

    if (edgeStyle === 'linear') {
      return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
    }

    if (edgeStyle === 'sharp') {
      const midX = (start.x + end.x) / 2;
      const _midY = (start.y + end.y) / 2;
      return `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`;
    }

    if (edgeStyle === 'horizontal') {
      const midX = (start.x + end.x) / 2;
      return `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`;
    }

    if (edgeStyle === 'bracket' || edgeStyle === 'bracket-bevel-45') {
      const midX = (start.x + end.x) / 2;
      const dx = Math.abs(end.x - start.x);
      const dy = Math.abs(end.y - start.y);
      if (dy <= 3 || dx <= 3) {
        return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
      }
      const delta = Math.min(14, dx / 4, dy / 4);
      const signX = end.x > start.x ? 1 : -1;
      const signY = end.y > start.y ? 1 : -1;
      return `M ${start.x} ${start.y} L ${midX - signX * delta} ${start.y} L ${midX} ${start.y + signY * delta} L ${midX} ${end.y - signY * delta} L ${midX + signX * delta} ${end.y} L ${end.x} ${end.y}`;
    }

    if (edgeStyle === 'bracket-square') {
      const midX = (start.x + end.x) / 2;
      return `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`;
    }

    // Default: Organic cubic bezier along vector
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const cx1 = start.x + dx * 0.4;
    const cy1 = start.y + dy * 0.4;
    const cx2 = start.x + dx * 0.6;
    const cy2 = start.y + dy * 0.6;

    return `M ${start.x} ${start.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${end.x} ${end.y}`;
  }

  // Case B0: Compact tree-down (soporta todos los estilos globales de arista)
  if (childLayout.side === 'tree-down') {
    if (parentLayout.depth === 0) {
      const x1 = parentCenterX;
      const y1 = parentLayout.y + parentLayout.height;
      const x2 = childCenterX;
      const y2 = childShape === 'fork' ? childLayout.y + childLayout.height - 2 : childLayout.y;

      if (edgeStyle === 'linear') {
        return `M ${x1} ${y1} L ${x2} ${y2}`;
      }

      if (edgeStyle === 'sharp' || edgeStyle === 'bracket-square') {
        const midY = (y1 + y2) / 2;
        return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
      }

      if (edgeStyle === 'horizontal') {
        const stepY = y1 + Math.min(24, Math.abs(y2 - y1) * 0.4);
        return `M ${x1} ${y1} L ${x1} ${stepY} L ${x2} ${stepY} L ${x2} ${y2}`;
      }

      if (edgeStyle === 'bracket' || edgeStyle === 'bracket-bevel-45') {
        const dx = Math.abs(x2 - x1);
        const dy = Math.abs(y2 - y1);
        if (dx <= 3) {
          return `M ${x1} ${y1} L ${x2} ${y2}`;
        }
        const trunkLen = Math.min(24, Math.max(8, dy * 0.25));
        const maxDelta = Math.min(16, (dy - trunkLen) / 2.5, dx / 2);
        const delta = Math.max(4, maxDelta);
        const signX = x2 > x1 ? 1 : -1;
        const ySplit = y1 + trunkLen;
        const yBus = ySplit + delta;
        const yEntry = yBus + delta;
        const xChamfer1 = x1 + signX * delta;
        const xChamfer2 = x2 - signX * delta;
        if (dx < 2 * delta) {
          const midX = (x1 + x2) / 2;
          return `M ${x1} ${y1} L ${x1} ${ySplit} L ${midX} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
        }
        return `M ${x1} ${y1} L ${x1} ${ySplit} L ${xChamfer1} ${yBus} L ${xChamfer2} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
      }

      const dy = Math.max(Math.abs(y2 - y1), 20);
      const cy1 = y1 + dy * 0.45;
      const cy2 = y2 - dy * 0.45;
      return `M ${x1} ${y1} C ${x1} ${cy1}, ${x2} ${cy2}, ${x2} ${y2}`;
    }

    const spineX = Math.min(parentLayout.x + 16, childLayout.x - 10);
    const y1 = parentLayout.y + parentLayout.height;
    const x2 = childLayout.x;
    const y2 = childShape === 'fork' ? childLayout.y + childLayout.height - 2 : childLayout.y + childLayout.height / 2;

    if (edgeStyle === 'linear') {
      return `M ${spineX} ${y1} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'sharp' || edgeStyle === 'bracket-square') {
      return `M ${spineX} ${y1} L ${spineX} ${y2} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'horizontal') {
      const midX = (spineX + x2) / 2;
      return `M ${spineX} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'bracket' || edgeStyle === 'bracket-bevel-45') {
      const delta = Math.max(0, Math.min(10, Math.abs(x2 - spineX) * 0.6, Math.abs(y2 - y1) * 0.4));
      return `M ${spineX} ${y1} L ${spineX} ${y2 - delta} L ${spineX + delta} ${y2} L ${x2} ${y2}`;
    }

    const r = Math.max(0, Math.min(18, Math.abs(x2 - spineX), Math.abs(y2 - y1) * 0.5));
    return `M ${spineX} ${y1} L ${spineX} ${y2 - r} C ${spineX} ${y2}, ${spineX + r * 0.4} ${y2}, ${x2} ${y2}`;
  }

  // Case B: Vertical layout (top or bottom)
  if (childLayout.side === 'bottom') {
    const x1 = parentCenterX;
    const y1 = parentLayout.y + parentLayout.height;
    const x2 = childCenterX;
    let y2 = childLayout.y;
    if (childShape === 'fork') {
      y2 = childLayout.y + childLayout.height - 2;
    }

    if (edgeStyle === 'linear') {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'sharp') {
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'horizontal') {
      const stepY = y1 + Math.min(24, Math.abs(y2 - y1) * 0.4);
      return `M ${x1} ${y1} L ${x1} ${stepY} L ${x2} ${stepY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'bracket-square') {
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'bracket' || edgeStyle === 'bracket-bevel-45') {
      const dx = Math.abs(x2 - x1);
      const dy = Math.abs(y2 - y1);
      if (dx <= 3) {
        return `M ${x1} ${y1} L ${x2} ${y2}`;
      }
      const trunkLen = Math.min(24, Math.max(8, dy * 0.25));
      const maxDelta = Math.min(16, (dy - trunkLen) / 2.5, dx / 2);
      const delta = Math.max(4, maxDelta);
      const signX = x2 > x1 ? 1 : -1;
      const ySplit = y1 + trunkLen;
      const yBus = ySplit + delta;
      const yEntry = yBus + delta;
      const xChamfer1 = x1 + signX * delta;
      const xChamfer2 = x2 - signX * delta;
      if (dx < 2 * delta) {
        const midX = (x1 + x2) / 2;
        return `M ${x1} ${y1} L ${x1} ${ySplit} L ${midX} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
      }
      return `M ${x1} ${y1} L ${x1} ${ySplit} L ${xChamfer1} ${yBus} L ${xChamfer2} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
    }

    const dy = Math.max(Math.abs(y2 - y1), 20);
    const cy1 = y1 + dy * 0.45;
    const cy2 = y2 - dy * 0.45;
    return `M ${x1} ${y1} C ${x1} ${cy1}, ${x2} ${cy2}, ${x2} ${y2}`;
  }

  if (childLayout.side === 'top') {
    const x1 = parentCenterX;
    const y1 = parentLayout.y;
    const x2 = childCenterX;
    let y2 = childLayout.y + childLayout.height;
    if (childShape === 'fork') {
      y2 = childLayout.y + childLayout.height - 2;
    }

    if (edgeStyle === 'linear') {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'sharp') {
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'horizontal') {
      const stepY = y1 - Math.min(24, Math.abs(y2 - y1) * 0.4);
      return `M ${x1} ${y1} L ${x1} ${stepY} L ${x2} ${stepY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'bracket-square') {
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
    }

    if (edgeStyle === 'bracket' || edgeStyle === 'bracket-bevel-45') {
      const dx = Math.abs(x2 - x1);
      const dy = Math.abs(y2 - y1);
      if (dx <= 3) {
        return `M ${x1} ${y1} L ${x2} ${y2}`;
      }
      const trunkLen = Math.min(24, Math.max(8, dy * 0.25));
      const maxDelta = Math.min(16, (dy - trunkLen) / 2.5, dx / 2);
      const delta = Math.max(4, maxDelta);
      const signX = x2 > x1 ? 1 : -1;
      const ySplit = y1 - trunkLen;
      const yBus = ySplit - delta;
      const yEntry = yBus - delta;
      const xChamfer1 = x1 + signX * delta;
      const xChamfer2 = x2 - signX * delta;
      if (dx < 2 * delta) {
        const midX = (x1 + x2) / 2;
        return `M ${x1} ${y1} L ${x1} ${ySplit} L ${midX} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
      }
      return `M ${x1} ${y1} L ${x1} ${ySplit} L ${xChamfer1} ${yBus} L ${xChamfer2} ${yBus} L ${x2} ${yEntry} L ${x2} ${y2}`;
    }

    const dy = Math.max(Math.abs(y2 - y1), 20);
    const cy1 = y1 - dy * 0.45;
    const cy2 = y2 + dy * 0.45;
    return `M ${x1} ${y1} C ${x1} ${cy1}, ${x2} ${cy2}, ${x2} ${y2}`;
  }

  // Case C: Standard Horizontal layout (right / left)
  const isRight =
    childLayout.side === 'right' ||
    (childLayout.side !== 'left' && childLayout.x >= parentLayout.x + parentLayout.width / 2);

  const x1 = isRight ? parentLayout.x + parentLayout.width : parentLayout.x;
  const y1 = parentLayout.y + parentLayout.height / 2;

  const x2 = isRight ? childLayout.x : childLayout.x + childLayout.width;
  let y2 = childLayout.y + childLayout.height / 2;

  if (childShape === 'fork') {
    y2 = childLayout.y + childLayout.height - 2;
  }

  if (edgeStyle === 'linear') {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  if (edgeStyle === 'sharp') {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  }

  if (edgeStyle === 'horizontal') {
    const offset = isRight ? Math.min(28, Math.abs(x2 - x1) * 0.4) : -Math.min(28, Math.abs(x2 - x1) * 0.4);
    const midX = x1 + offset;
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  }

  if (edgeStyle === 'bracket-square') {
    // Pure 90° orthogonal bracket: trunk out -> vertical bus -> horizontal entry
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    if (dy <= 3) return `M ${x1} ${y1} L ${x2} ${y2}`;
    const trunkLen = Math.min(32, Math.max(12, dx * 0.3));
    const signX = isRight ? 1 : -1;
    const xBus = x1 + signX * trunkLen;
    return `M ${x1} ${y1} L ${xBus} ${y1} L ${xBus} ${y2} L ${x2} ${y2}`;
  }

  if (edgeStyle === 'bracket-bevel-45') {
    // Exact 45° chamfered bracket (Δx = |Δy|) from user design:
    // trunk out -> 45° chamfer to vertical bus -> vertical bus -> 45° chamfer into entry -> child
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    if (dy <= 3) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const trunkLen = Math.min(28, Math.max(8, dx * 0.22));
    const signX = isRight ? 1 : -1;
    const signY = y2 > y1 ? 1 : -1;
    // Exactly 45° slope (dx == dy)
    const maxChamfer = Math.min(22, (dx - trunkLen) / 2.5, dy / 2.2);
    const chamfer = Math.max(4, maxChamfer);

    const xTrunk = x1 + signX * trunkLen;
    const xBus = xTrunk + signX * chamfer;
    const yBusStart = y1 + signY * chamfer;
    const yBusEnd = y2 - signY * chamfer;
    const xEntry = xBus + signX * chamfer;

    if (dy < 2 * chamfer || dx < trunkLen + 2 * chamfer) {
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${xTrunk} ${y1} L ${midX} ${midY} L ${x2} ${y2}`;
    }

    return `M ${x1} ${y1} L ${xTrunk} ${y1} L ${xBus} ${yBusStart} L ${xBus} ${yBusEnd} L ${xEntry} ${y2} L ${x2} ${y2}`;
  }

  if (edgeStyle === 'bracket') {
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    if (dy <= 3) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const trunkLen = Math.min(28, Math.max(8, dx * 0.25));
    const maxDelta = Math.min(16, (dx - trunkLen) / 2.5, dy / 2);
    const delta = Math.max(4, maxDelta);
    const signX = isRight ? 1 : -1;
    const signY = y2 > y1 ? 1 : -1;

    const xSplit = x1 + signX * trunkLen;
    const xBus = xSplit + signX * delta;
    const xEntry = xBus + signX * delta;

    const yChamfer1 = y1 + signY * delta;
    const yChamfer2 = y2 - signY * delta;

    if (dy < 2 * delta) {
      const midY = (y1 + y2) / 2;
      return `M ${x1} ${y1} L ${xSplit} ${y1} L ${xBus} ${midY} L ${xEntry} ${y2} L ${x2} ${y2}`;
    }

    return `M ${x1} ${y1} L ${xSplit} ${y1} L ${xBus} ${yChamfer1} L ${xBus} ${yChamfer2} L ${xEntry} ${y2} L ${x2} ${y2}`;
  }

  // Default: Smooth organic Bezier curve (Freeplane & Mindomo style)
  const dx = Math.max(Math.abs(x2 - x1), 20);
  const cx1 = isRight ? x1 + dx * 0.45 : x1 - dx * 0.45;
  const cx2 = isRight ? x2 - dx * 0.45 : x2 + dx * 0.45;

  return `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`;
}

// ----------------------------------------------------
// 8. VARIABLE-THICKNESS RIBBON EDGES
// ----------------------------------------------------
export function generateRibbonEdgePath(
  parentLayout: CalculatedNodeLayout,
  childLayout: CalculatedNodeLayout,
  edgeStyle: string = 'bezier',
  childShape: string = 'bubble',
  edgeProfile: EdgeProfile = 'uniform',
  baseWidth: number = 2.5
): string | null {
  if (!edgeProfile || edgeProfile === 'uniform' || edgeStyle === 'hidden') {
    return null;
  }

  // 1. Obtener la trayectoria central exacta según la forma geométrica (bracket, horizontal, sharp, linear, bezier)
  const edgePath = generateEdgePath(parentLayout, childLayout, edgeStyle, childShape);
  if (!edgePath) return null;

  // 2. Descomponer en puntos vectoriales
  const rawPoints = parseEdgePathPoints(edgePath);
  if (rawPoints.length < 2) return null;

  // 3. Muestreo denso y uniforme a lo largo de los segmentos para que la cinta sea suave en curvas y esquinas
  const points: Point2D[] = [];
  const TARGET_STEP = 5; // px por punto de muestreo

  for (let i = 0; i < rawPoints.length - 1; i++) {
    const p1 = rawPoints[i];
    const p2 = rawPoints[i + 1];
    const segLen = dist(p1, p2);
    if (segLen < 0.001) continue;

    const numSub = Math.max(1, Math.round(segLen / TARGET_STEP));
    for (let s = 0; s < numSub; s++) {
      const u = s / numSub;
      points.push({
        x: p1.x + (p2.x - p1.x) * u,
        y: p1.y + (p2.y - p1.y) * u,
      });
    }
  }
  points.push(rawPoints[rawPoints.length - 1]);

  if (points.length < 2) return null;

  // 4. Distancia acumulada a lo largo del recorrido para interpolar t en [0, 1]
  const cumDist: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumDist.push(cumDist[i - 1] + dist(points[i - 1], points[i]));
  }
  const totalLength = cumDist[cumDist.length - 1];
  if (totalLength < 1) return null;

  // 5. Función de ancho según el perfil de grosor
  const effectiveBase = Math.max(2.2, baseWidth);
  const getWidthAtT = (t: number): number => {
    let factor = 1.0;
    if (edgeProfile === 'tapered') {
      factor = 0.35 + 2.65 * Math.pow(1 - t, 1.2);
    } else if (edgeProfile === 'spindle') {
      factor = 0.35 + 2.75 * Math.sin(Math.PI * t);
    } else if (edgeProfile === 'hourglass') {
      const centered = 2 * t - 1;
      factor = 0.45 + 2.55 * (centered * centered);
    }
    return Math.max(1.0, effectiveBase * factor);
  };

  // 6. Cálculo de normales perpendiculares y puntos superior/inferior
  const topPoints: Point2D[] = [];
  const bottomPoints: Point2D[] = [];

  for (let i = 0; i < points.length; i++) {
    const cur = points[i];
    const t = cumDist[i] / totalLength;
    const halfW = getWidthAtT(t) / 2;

    let nx = 0;
    let ny = 1;

    if (i === 0) {
      const next = points[1];
      const d = dist(cur, next);
      if (d > 0.001) {
        nx = -(next.y - cur.y) / d;
        ny = (next.x - cur.x) / d;
      }
    } else if (i === points.length - 1) {
      const prev = points[points.length - 2];
      const d = dist(prev, cur);
      if (d > 0.001) {
        nx = -(cur.y - prev.y) / d;
        ny = (cur.x - prev.x) / d;
      }
    } else {
      const prev = points[i - 1];
      const next = points[i + 1];
      const d1 = dist(prev, cur);
      const d2 = dist(cur, next);
      const nx1 = d1 > 0.001 ? -(cur.y - prev.y) / d1 : 0;
      const ny1 = d1 > 0.001 ? (cur.x - prev.x) / d1 : 0;
      const nx2 = d2 > 0.001 ? -(next.y - cur.y) / d2 : 0;
      const ny2 = d2 > 0.001 ? (next.x - cur.x) / d2 : 0;
      const avgX = (nx1 + nx2) / 2;
      const avgY = (ny1 + ny2) / 2;
      const len = Math.hypot(avgX, avgY);
      if (len > 0.001) {
        nx = avgX / len;
        ny = avgY / len;
      } else {
        nx = nx1;
        ny = ny1;
      }
    }

    topPoints.push({
      x: Number((cur.x + nx * halfW).toFixed(2)),
      y: Number((cur.y + ny * halfW).toFixed(2)),
    });
    bottomPoints.push({
      x: Number((cur.x - nx * halfW).toFixed(2)),
      y: Number((cur.y - ny * halfW).toFixed(2)),
    });
  }

  // 7. Ensamblar polígono cerrado de la cinta
  let pathStr = `M ${topPoints[0].x} ${topPoints[0].y}`;
  for (let i = 1; i < topPoints.length; i++) {
    pathStr += ` L ${topPoints[i].x} ${topPoints[i].y}`;
  }
  for (let i = bottomPoints.length - 1; i >= 0; i--) {
    pathStr += ` L ${bottomPoints[i].x} ${bottomPoints[i].y}`;
  }
  pathStr += ' Z';

  return pathStr;
}

// ----------------------------------------------------
// 9. CLOUD BOUNDS COMPUTATION
// ----------------------------------------------------
export function computeCloudBounds(
  nodeId: string,
  nodes: Record<string, MindNode>,
  layoutMap: Map<string, CalculatedNodeLayout>
): { x: number; y: number; width: number; height: number } | null {
  const node = nodes[nodeId];
  if (!node || !node.cloud?.enabled) return null;

  const nodeLayout = layoutMap.get(nodeId);
  if (!nodeLayout) return null;

  let minX = nodeLayout.x;
  let maxX = nodeLayout.x + nodeLayout.width;
  let minY = nodeLayout.y;
  let maxY = nodeLayout.y + nodeLayout.height;
  let maxChildCloudExtra = 0;

  function collectDescendantBounds(currentId: string) {
    const curr = nodes[currentId];
    if (!curr || curr.folded) return;
    curr.children.forEach(childId => {
      const childLayout = layoutMap.get(childId);
      if (childLayout) {
        minX = Math.min(minX, childLayout.x);
        maxX = Math.max(maxX, childLayout.x + childLayout.width);
        minY = Math.min(minY, childLayout.y);
        maxY = Math.max(maxY, childLayout.y + childLayout.height);

        const childNode = nodes[childId];
        if (childNode?.cloud?.enabled) {
          maxChildCloudExtra = Math.max(maxChildCloudExtra, 12);
        }
        collectDescendantBounds(childId);
      }
    });
  }

  collectDescendantBounds(nodeId);

  const basePadding = 18;
  const padding = basePadding + maxChildCloudExtra;
  const extraPadX = node.cloud.paddingX !== undefined ? node.cloud.paddingX : 0;
  const extraPadY = node.cloud.paddingY !== undefined ? node.cloud.paddingY : 0;

  const finalPadX = Math.max(4, padding + extraPadX);
  const finalPadY = Math.max(4, padding + extraPadY);

  return {
    x: minX - finalPadX,
    y: minY - finalPadY,
    width: maxX - minX + finalPadX * 2,
    height: maxY - minY + finalPadY * 2,
  };
}
