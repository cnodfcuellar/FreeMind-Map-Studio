import React, { useState, useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import type { MindNode, CalculatedNodeLayout, MindMapTheme } from '../types/mindmap';
import {
  getNodeShapeStyles,
  isDarkNodeBackground,
  computeNodeShadowStyle,
  NodeSvgPolygonBackground,
  NodeBorderOverlay,
  NodeBubbleTail,
} from './molecules/node/NodeBackgroundRenderer';
import { NodeForkHooks } from './molecules/node/NodeForkHooks';
import { NodeHeaderRow } from './molecules/node/NodeHeaderRow';
import { NodeBadgesBar } from './molecules/node/NodeBadgesBar';
import { NodeActionButtons } from './molecules/node/NodeActionButtons';
import { NodeCornerImages } from './molecules/node/NodeImagesBlock';
import { isRectangleSvgShape, isSquareRotated, resolveRectangleCorners } from '../utils/rectangleCornerUtils';
import { isOvalSvgShape, computeOvalPadding, computePillPadding } from '../utils/ovalShapeUtils';
import { computeArrowContentPadding } from '../utils/arrowShapeUtils';
import type { FormulaResult } from '../utils/formulaEngine';

export interface NodeComponentProps {
  node: MindNode;
  layout: CalculatedNodeLayout;
  isSelected: boolean;
  isMultiSelected?: boolean;
  isEditing: boolean;
  theme: MindMapTheme;
  branchColor: string;
  isMatch?: boolean;
  isPresentationMode?: boolean;
  isStaged?: boolean;
  numberPrefix?: string;
  globalVisibility?: {

    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    hideAllAttributes?: boolean;
    showAllNotesInline?: boolean;
  };
  onSelect: (id: string, e: React.MouseEvent) => void;
  onDoubleClick: (id: string) => void;
  onTextChange: (id: string, newText: string) => void;
  onFinishEditing: () => void;
  onSplitAtCursor?: (id: string, cursorPos: number, currentText: string) => void;
  onToggleFold: (id: string, e: React.MouseEvent) => void;
  onAddChild: (parentId: string) => void;
  onOpenNote: (id: string) => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
  onDropOnNode: (draggedId: string, targetId: string) => void;
  onMeasuredSize?: (id: string, width: number, height: number) => void;
  onToggleBodyCollapsed?: (id: string) => void;
  onNavigateInternalLink?: (href: string) => void;
  formulaResult?: FormulaResult;
  bodyFormulaResult?: FormulaResult;
  onOpenPasswordModal?: (id: string) => void;
}

export const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  layout,
  isSelected,
  isMultiSelected = false,
  isEditing,
  theme,
  branchColor,
  isMatch,
  isPresentationMode,
  isStaged = false,
  numberPrefix,
  globalVisibility,
  onSelect,
  onDoubleClick,
  onTextChange,
  onFinishEditing,
  onSplitAtCursor,
  onToggleFold,
  onAddChild,
  onOpenNote,
  onDragStart,
  onDropOnNode,
  onMeasuredSize,
  onToggleBodyCollapsed,
  onNavigateInternalLink,
  formulaResult,
  bodyFormulaResult,
  onOpenPasswordModal,
}) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [editText, setEditText] = useState<string>(node.text);
  const nodeRef = useRef<HTMLDivElement>(null);
  const onMeasuredSizeRef = useRef(onMeasuredSize);
  onMeasuredSizeRef.current = onMeasuredSize;
  const prevMeasuredH = useRef(0);
  const [measuredSize, setMeasuredSize] = useState<{ width: number; height: number } | null>(null);

  // Measure real DOM size so SVG borders/overlays never clip when content (e.g. resized images) stretches the node beyond layout.height
  useEffect(() => {
    const el = nodeRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const syncSize = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0 && h > 0) {
        setMeasuredSize((prev) =>
          prev && Math.abs(prev.width - w) < 0.5 && Math.abs(prev.height - h) < 0.5
            ? prev
            : { width: w, height: h }
        );
        // Only notify layout engine when DOM height actually exceeds layout.height meaningfully (never on shadow/border toggles)
        if (h > layout.height + 8 || (prevMeasuredH.current > 0 && Math.abs(h - prevMeasuredH.current) >= 10)) {
          prevMeasuredH.current = h;
          onMeasuredSizeRef.current?.(node.id, w, h);
        }
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [node.id, layout.width, layout.height, node.imageUrl, node.imageWidth, node.imageHeight, node.text, node.body, node.tags]);

  const hasCustomHeight = Boolean(node.customHeight && node.customHeight > 0);
  const effectiveWidth = Math.max(layout.width, measuredSize?.width || 0);
  const effectiveHeight = hasCustomHeight
    ? layout.height
    : Math.max(layout.height, measuredSize?.height || 0);
  const effectiveLayout: CalculatedNodeLayout =
    effectiveWidth !== layout.width || effectiveHeight !== layout.height
      ? { ...layout, width: effectiveWidth, height: effectiveHeight }
      : layout;

  // Resync editText when entering edit mode: node.text may have changed since mount
  // (outline edits, undo/redo, templates, paste) and nodes are keyed by id (no remount).
  useEffect(() => {
    if (isEditing) {
      setEditText(node.text);
    }
  }, [isEditing]); // eslint-disable-line react-hooks/exhaustive-deps

  const isRoot = !node.parentId;
  const shape = node.shape || (isRoot ? 'rounded' : 'rounded');
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isSvgShape =
    shape === 'hexagon' ||
    shape === 'arrow' ||
    shape === 'star' ||
    isRectangleSvgShape(node) ||
    isOvalSvgShape(node);

  // Effective Visibility (combines node-level and map-level global toggles)
  const isBodyHidden = Boolean(node.hideBody || globalVisibility?.hideAllBodies);
  const isImageHidden = Boolean(node.hideImage || globalVisibility?.hideAllImages);
  const isTagsHidden = Boolean(node.hideTags || globalVisibility?.hideAllTags);
  const isIconsHidden = Boolean(node.hideIcons || globalVisibility?.hideAllIcons);
  const isLinkHidden = Boolean(node.hideLink || globalVisibility?.hideAllLinks);
  const isProgressHidden = Boolean(node.hideProgress);

  // Colors & luminance
  const textColor = isRoot
    ? (node.textColor || theme.rootText)
    : (node.textColor || theme.nodeText);
  const effectiveFontFamily = node.fontFamily || theme.fontFamily;
  const isDarkBg = isDarkNodeBackground(node.color, isRoot);

  const shapeStyles = getNodeShapeStyles(node, theme, branchColor, isRoot);
  const nodeShadowStyle = computeNodeShadowStyle(node, isSvgShape);

  // If node has custom shadow and shape is fork, apply drop-shadow to the fork underline
  const effectiveForkFilter =
    isSelected && shape === 'fork'
      ? 'drop-shadow(0 2px 4px rgba(59,130,246,0.8))'
      : shape === 'fork' && node.nodeShadow
      ? (nodeShadowStyle.filter || `drop-shadow(0 2px 4px ${node.nodeShadowColor || 'rgba(0,0,0,0.2)'})`)
      : undefined;

  // Para formas SVG poligonales (hexagon, arrow, star), la sombra ya se aplica
  // directamente sobre el <polygon> en NodeSvgPolygonBackground para no ensuciar el texto interior con drop-shadow
  const containerShadowStyle = isSvgShape
    ? (nodeShadowStyle.boxShadow ? { boxShadow: nodeShadowStyle.boxShadow } : {})
    : nodeShadowStyle;

  const dynamicShapePadding =
    shape === 'arrow'
      ? computeArrowContentPadding(node, effectiveWidth, effectiveHeight)
      : shape === 'oval'
      ? computeOvalPadding(node, effectiveWidth, effectiveHeight)
      : shape === 'pill'
      ? computePillPadding(effectiveWidth, effectiveHeight)
      : undefined;

  return (
    <div
      ref={nodeRef}
      id={`node-${node.id}`}
      style={{
        left: `${layout.x}px`,
        top: `${layout.y}px`,
        width: `${layout.width}px`,
        ...(hasCustomHeight ? { height: `${layout.height}px` } : { minHeight: `${layout.height}px` }),
        ...shapeStyles,
        ...(dynamicShapePadding || {}),
        ...containerShadowStyle,
        ...(effectiveForkFilter ? { filter: effectiveForkFilter } : {}),
      }}
      className={`absolute select-none flex flex-col justify-center transition-all duration-150 group cursor-pointer ${
        isSvgShape || shape === 'fork' ? 'px-0 py-0 shadow-none' : node.nodeShadow ? 'px-2 py-1' : 'px-2 py-1 shadow-xs'
      } ${
        isStaged
          ? 'ring-4 ring-blue-500 ring-offset-4 ring-offset-slate-950 shadow-[0_0_35px_rgba(59,130,246,0.9)] scale-[1.03] z-50 animate-pulse'
          : isSelected
          ? isSvgShape || shape === 'fork'
            ? 'z-30'
            : node.nodeShadow
            ? 'ring-3 ring-blue-500 ring-offset-2 ring-offset-slate-50 z-30'
            : 'ring-3 ring-blue-500 ring-offset-2 ring-offset-slate-50 shadow-md z-30'
          : isMultiSelected
          ? 'ring-2 ring-blue-400/90 ring-offset-1 ring-offset-slate-50 z-20'
          : isSvgShape || shape === 'fork'
          ? 'z-10'
          : node.nodeShadow
          ? 'z-10'
          : 'hover:shadow-md z-10'
      } ${isMatch ? (isSvgShape ? 'brightness-125' : 'ring-2 ring-amber-400 bg-amber-50/90') : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id, e);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick(node.id);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Visual Staged Checkmark Badge (Presentation Editor Frame Picking) */}
      {isStaged && (
        <div className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center font-bold text-xs border-2 border-white animate-bounce z-50">
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </div>
      )}

      {/* Free-Floating Node Drag Handle Indicator (v3.2 #08) */}
      {node.isFreeFloating && !isPresentationMode && (
        <div
          title="Nodo flotante libre (arrastra para mover)"
          className="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-blue-600 text-white shadow-sm flex items-center justify-center text-[8px] font-bold border border-white cursor-grab active:cursor-grabbing z-40"
          onMouseDown={(e) => {
            e.stopPropagation();
            onDragStart(node.id, e);
          }}
        >
          ✥
        </div>
      )}

      {/* Summary Node Badge (v3.2 #02) */}
      {node.isSummaryNode && (
        <div
          title="Nodo resumen"
          className="absolute -top-2 -right-2 px-1 h-4 rounded-full bg-indigo-600 text-white shadow-sm flex items-center justify-center text-[9px] font-mono font-bold border border-white z-40"
        >
          {'{'}
        </div>
      )}

      {/* 1. SVG Polygon Background (Hexagon, Arrow, Star) */}
      <NodeSvgPolygonBackground
        node={node}
        layout={effectiveLayout}
        theme={theme}
        branchColor={branchColor}
        isRoot={isRoot}
        isSelected={isSelected}
      />

      {/* 1b. Procedural Border Overlay (Doble bicolor, Zigzag, Ondulado, Puntos geométricos) */}
      {!isSvgShape && (() => {
        let resolvedBorderRadius = 14;
        if (shape === 'bubble') {
          resolvedBorderRadius = isRoot ? 24 : 16;
        } else if (shape === 'pill' || shape === 'circle') {
          resolvedBorderRadius = Math.min(effectiveWidth, effectiveHeight) / 2;
        } else if (shape === 'rectangle' || shape === 'square') {
          const rectConfig = resolveRectangleCorners(node);
          resolvedBorderRadius = rectConfig.style === 'sharp' ? 0 : rectConfig.radius;
        } else if (shape === 'fork') {
          resolvedBorderRadius = 0;
        }

        return (
          <NodeBorderOverlay
            node={node}
            width={effectiveWidth}
            height={effectiveHeight}
            borderRadius={resolvedBorderRadius}
            borderColor={node.borderColor || branchColor || theme.nodeBorder || '#3b82f6'}
            isRoot={isRoot}
          />
        );
      })()}

      {/* 2. Visible Speech Bubble Pointy Tail */}
      <NodeBubbleTail
        node={node}
        layout={layout}
        theme={theme}
        branchColor={branchColor}
        isRoot={isRoot}
      />

      {/* 2b. Visible Fork Shape Hooks (Ganchos anatómicos de horquilla) */}
      <NodeForkHooks
        node={node}
        layout={layout}
        theme={theme}
        branchColor={branchColor}
        isRoot={isRoot}
      />

      {/* 2c. Corner / Sticker Attached Images (↖ ↗ ↙ ↘) */}
      <NodeCornerImages node={node} isImageHidden={isImageHidden} />

      {/* 3. Header Row (Top Image, Top Icons, Drag Handle, Title & Body) */}
      <NodeHeaderRow
        node={node}
        theme={theme}
        isRoot={isRoot}
        isHovered={isHovered}
        isEditing={isEditing}
        editText={editText}
        setEditText={setEditText}
        onTextChange={onTextChange}
        onFinishEditing={onFinishEditing}
        formulaResult={formulaResult}
        bodyFormulaResult={bodyFormulaResult}
        onOpenPasswordModal={onOpenPasswordModal}
        onSplitAtCursor={onSplitAtCursor}
        onDragStart={onDragStart}
        isImageHidden={isImageHidden}
        isIconsHidden={isIconsHidden}
        isProgressHidden={isProgressHidden}
        isBodyHidden={isBodyHidden}
        textColor={textColor}
        effectiveFontFamily={effectiveFontFamily}
        contentMaxWidth={shape === 'hexagon' ? '68%' : isSquareRotated(node) ? '65%' : undefined}
        mediaMaxWidth={shape === 'hexagon' ? '96px' : isSquareRotated(node) ? '120px' : undefined}
        numberPrefix={numberPrefix}
        onToggleBodyCollapsed={onToggleBodyCollapsed}
        onNavigateInternalLink={onNavigateInternalLink}
      />

      {/* 4. Badges Bar (Right Image, Bottom Image, Note icon/inline, Prominent Link, Attributes, Tags, Tooltip) */}
      <NodeBadgesBar
        node={node}
        isHovered={isHovered}
        isEditing={isEditing}
        isPresentationMode={isPresentationMode}
        isImageHidden={isImageHidden || Boolean(node.minimized)}
        isLinkHidden={isLinkHidden}
        isTagsHidden={isTagsHidden || Boolean(node.minimized)}
        isDarkNodeBackground={isDarkBg}
        side={layout.side}
        onOpenNote={onOpenNote}
        onNavigateInternalLink={onNavigateInternalLink}
        globalVisibility={globalVisibility}
        contentMaxWidth={shape === 'hexagon' ? '68%' : isSquareRotated(node) ? '65%' : undefined}
        mediaMaxWidth={shape === 'hexagon' ? '96px' : isSquareRotated(node) ? '120px' : undefined}
      />

      {/* 5. Action Buttons (Fold/Unfold branch badge & Quick Add child button) */}
      <NodeActionButtons
        node={node}
        side={layout.side}
        hasChildren={hasChildren}
        branchColor={branchColor}
        isHovered={isHovered}
        isEditing={isEditing}
        onToggleFold={onToggleFold}
        onAddChild={onAddChild}
      />
    </div>
  );
};
