import React from 'react';
import type { MindNode, NodeImageCompassPosition, NodeImageItem } from '../../../types/mindmap';
import {
  CORNER_POSITIONS,
  getImagesForSlot,
  type SlotImagesResult,
} from '../../../utils/nodeImages';
import { computeNodeImageShadow } from './NodeHeaderRow';

const COLLAGE_ROTATIONS = [-6, 5, -3, 7];
const FAN_ANGLES: Record<number, number[]> = {
  2: [-10, 10],
  3: [-14, 0, 14],
  4: [-16, -6, 6, 16],
};
const FAN_OFFSETS: Record<number, number[]> = {
  2: [2, 2],
  3: [5, 0, 5],
  4: [7, 1, 1, 7],
};

const CORNER_POSITION_CLASSES: Record<
  'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
  string
> = {
  'top-left': '-top-4 -left-4',
  'top-right': '-top-4 -right-4',
  'bottom-left': '-bottom-4 -left-4',
  'bottom-right': '-bottom-4 -right-4',
};

interface RenderGroupProps {
  result: SlotImagesResult;
  node: MindNode;
  baseWidth: number;
  imageShadowStyle?: string;
  compactCorner?: boolean;
}

const renderItemImg = (
  item: NodeImageItem,
  widthPx: number,
  imageShadowStyle: string | undefined,
  extraClass = '',
  extraStyle?: React.CSSProperties,
  allowRotation = false
) => (
  <img
    key={item.id}
    src={item.url}
    alt=""
    className={`rounded-lg object-contain pointer-events-none shadow-2xs transition-all ${extraClass}`}
    style={{
      width: `${widthPx}px`,
      maxWidth: '100%',
      height: 'auto',
      filter: imageShadowStyle,
      transform: allowRotation && item.rotation ? `rotate(${item.rotation}deg)` : undefined,
      ...extraStyle,
    }}
  />
);

const ImagesGroupContent: React.FC<RenderGroupProps> = ({
  result,
  node,
  baseWidth,
  imageShadowStyle,
  compactCorner = false,
}) => {
  const { items, isGrouped, preset } = result;
  if (items.length === 0) return null;

  // 1 sola imagen en modo agrupado -> exactamente el mismo renderizado legacy
  if (isGrouped && items.length === 1) {
    return renderItemImg(items[0], compactCorner ? itemWidthOr(items[0], baseWidth) : baseWidth, imageShadowStyle);
  }

  // Modo per-slot (posiciones individuales / stickers)
  if (!isGrouped) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {items.map((item) => {
          const w = item.width || (compactCorner ? 48 : baseWidth);
          return renderItemImg(
            item,
            w,
            imageShadowStyle,
            compactCorner ? 'bg-white/95 p-0.5 rounded-lg border border-white shadow-sm' : '',
            undefined,
            true
          );
        })}
      </div>
    );
  }

  // 2-4 imágenes en modo agrupado según preset
  const totalW = baseWidth;

  if (preset === 'grid-2x2') {
    const cellW = Math.max(28, Math.floor((totalW - 6) / 2));
    return (
      <div className="grid grid-cols-2 gap-1.5 items-center justify-items-center" style={{ width: `${totalW}px`, maxWidth: '100%' }}>
        {items.map((item, idx) => (
          <div
            key={item.id}
            className={`flex items-center justify-center ${
              items.length === 3 && idx === 2 ? 'col-span-2' : ''
            }`}
          >
            {renderItemImg(item, items.length === 3 && idx === 2 ? Math.min(totalW, cellW + 16) : cellW, imageShadowStyle)}
          </div>
        ))}
      </div>
    );
  }

  if (preset === 'hero') {
    const [hero, ...rest] = items;
    const miniW = Math.max(24, Math.floor((totalW - (rest.length - 1) * 6) / Math.max(1, rest.length)));
    return (
      <div className="flex flex-col items-center gap-1.5" style={{ width: `${totalW}px`, maxWidth: '100%' }}>
        {renderItemImg(hero, totalW, imageShadowStyle)}
        {rest.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 w-full">
            {rest.map((item) => renderItemImg(item, miniW, imageShadowStyle))}
          </div>
        )}
      </div>
    );
  }

  if (preset === 'column') {
    const colW = Math.min(totalW, 88);
    return (
      <div className="flex flex-col items-center justify-center gap-1.5" style={{ maxWidth: '100%' }}>
        {items.map((item) => renderItemImg(item, colW, imageShadowStyle))}
      </div>
    );
  }

  if (preset === 'bento') {
    const [main, ...rest] = items;
    const mainW = Math.max(48, Math.floor(totalW * 0.6));
    const sideW = Math.max(26, Math.floor(totalW * 0.36));
    return (
      <div className="flex flex-row items-center justify-center gap-1.5" style={{ width: `${totalW}px`, maxWidth: '100%' }}>
        <div className="flex items-center justify-center shrink-0">
          {renderItemImg(main, mainW, imageShadowStyle)}
        </div>
        {rest.length > 0 && (
          <div className="flex flex-col items-center justify-center gap-1 shrink-0">
            {rest.map((item) => renderItemImg(item, sideW, imageShadowStyle))}
          </div>
        )}
      </div>
    );
  }

  if (preset === 'stack') {
    const size = Math.max(30, Math.min(54, Math.floor(totalW * 0.44)));
    return (
      <div className="flex items-center justify-center -space-x-3 py-0.5 px-1" style={{ maxWidth: '100%' }}>
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-full bg-white p-1.5 border-2 border-white shadow-sm shrink-0 flex items-center justify-center aspect-square overflow-hidden"
            style={{ width: `${size}px`, height: `${size}px`, zIndex: idx + 1, filter: imageShadowStyle }}
          >
            <img
              src={item.url}
              alt=""
              className="w-full h-full object-contain pointer-events-none block"
            />
          </div>
        ))}
      </div>
    );
  }

  if (preset === 'fan') {
    const cardW = Math.max(28, Math.floor(totalW * 0.44));
    const angles = FAN_ANGLES[items.length] || [-14, 0, 14];
    const offsets = FAN_OFFSETS[items.length] || [5, 0, 5];
    return (
      <div className="flex items-end justify-center -space-x-3 py-1.5 px-2" style={{ maxWidth: '100%' }}>
        {items.map((item, idx) => {
          const rot = angles[idx] ?? 0;
          const dy = offsets[idx] ?? 0;
          return (
            <div
              key={item.id}
              className="bg-white p-1 rounded-md shadow-sm border border-slate-200/80 shrink-0"
              style={{
                transform: `translateY(${dy}px) rotate(${rot}deg)`,
                transformOrigin: 'bottom center',
                zIndex: idx + 1,
                filter: imageShadowStyle,
              }}
            >
              <img
                src={item.url}
                alt=""
                className="rounded-sm object-contain pointer-events-none block"
                style={{ width: `${cardW}px`, maxWidth: '100%', height: 'auto' }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  if (preset === 'arc') {
    const arcOffsets: Record<number, number[]> = {
      2: [0, 0],
      3: [12, 0, 12],
      4: [14, 0, 0, 14],
    };
    const offsets = arcOffsets[items.length] || [12, 0, 12];
    const itemW = Math.max(24, Math.floor((totalW - (items.length - 1) * 6) / items.length));
    return (
      <div
        className="flex flex-row flex-nowrap items-start justify-center gap-1.5 pt-0.5 pb-1"
        style={{ maxWidth: '100%' }}
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="shrink-0 flex items-center justify-center"
            style={{ marginTop: `${offsets[idx] ?? 0}px` }}
          >
            {renderItemImg(item, itemW, imageShadowStyle)}
          </div>
        ))}
      </div>
    );
  }

  if (preset === 'collage') {
    const cardW = Math.max(30, Math.floor(totalW * 0.56));
    return (
      <div
        className="flex items-center justify-center -space-x-3 py-1 px-1"
        style={{ maxWidth: '100%' }}
      >
        {items.map((item, idx) => {
          const rot = COLLAGE_ROTATIONS[idx % COLLAGE_ROTATIONS.length];
          return (
            <div
              key={item.id}
              className="bg-white p-1 rounded-md shadow-sm border border-slate-200/80 shrink-0"
              style={{
                transform: `rotate(${rot}deg)`,
                zIndex: idx + 1,
                filter: imageShadowStyle,
              }}
            >
              <img
                src={item.url}
                alt=""
                className="rounded-sm object-contain pointer-events-none block"
                style={{ width: `${cardW}px`, maxWidth: '100%', height: 'auto' }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  // Default: 'row' (en línea)
  const itemW = Math.max(24, Math.floor((totalW - (items.length - 1) * 6) / items.length));
  return (
    <div className="flex flex-row flex-nowrap items-center justify-center gap-1.5" style={{ maxWidth: '100%' }}>
      {items.map((item) => renderItemImg(item, itemW, imageShadowStyle))}
    </div>
  );
};

function itemWidthOr(item: NodeImageItem, fallback: number): number {
  return item.width || fallback;
}

export interface NodeImagesBlockProps {
  node: MindNode;
  slot: 'top' | 'bottom' | 'left' | 'right' | 'between';
  isImageHidden: boolean;
  mediaStyle?: React.CSSProperties;
}

export const NodeImagesBlock: React.FC<NodeImagesBlockProps> = ({
  node,
  slot,
  isImageHidden,
  mediaStyle,
}) => {
  if (isImageHidden) return null;
  const result = getImagesForSlot(node, slot);
  if (result.items.length === 0) return null;

  const imageShadowStyle = computeNodeImageShadow(node);
  const isSide = slot === 'left' || slot === 'right';
  const defaultWidth = isSide ? 100 : 140;
  const baseWidth = result.isGrouped
    ? node.imageWidth || defaultWidth
    : isSide
    ? 56
    : 72;

  const spacingClass =
    slot === 'top'
      ? 'w-full flex justify-center mb-1.5'
      : slot === 'bottom'
      ? 'w-full flex justify-center mt-1.5'
      : slot === 'between'
      ? 'w-full flex justify-center my-1.5'
      : slot === 'left'
      ? 'shrink-0 flex items-center justify-center mr-1.5'
      : 'shrink-0 flex items-center justify-center ml-1.5';

  const overflowClass =
    imageShadowStyle ||
    (result.isGrouped && ['collage', 'fan', 'arc', 'stack'].includes(result.preset))
      ? 'overflow-visible'
      : 'overflow-hidden';

  return (
    <div className={`${spacingClass} ${overflowClass} rounded-lg relative z-10`} style={mediaStyle}>
      <ImagesGroupContent
        result={result}
        node={node}
        baseWidth={baseWidth}
        imageShadowStyle={imageShadowStyle}
      />
    </div>
  );
};

export interface NodeCornerImagesProps {
  node: MindNode;
  isImageHidden: boolean;
}

export const NodeCornerImages: React.FC<NodeCornerImagesProps> = ({ node, isImageHidden }) => {
  if (isImageHidden) return null;
  const imageShadowStyle = computeNodeImageShadow(node);

  const cornerEntries = CORNER_POSITIONS.map((corner) => ({
    corner: corner as keyof typeof CORNER_POSITION_CLASSES,
    result: getImagesForSlot(node, corner),
  })).filter((entry) => entry.result.items.length > 0);

  if (cornerEntries.length === 0) return null;

  return (
    <>
      {cornerEntries.map(({ corner, result }) => {
        const baseWidth = result.isGrouped
          ? Math.min(node.imageWidth || 88, 110)
          : Math.min(result.items[0]?.width || 48, 96);
        return (
          <div
            key={corner}
            className={`absolute ${CORNER_POSITION_CLASSES[corner]} z-20 pointer-events-none flex items-center justify-center`}
            data-testid={`node-corner-${corner}`}
          >
            <ImagesGroupContent
              result={result}
              node={node}
              baseWidth={baseWidth}
              imageShadowStyle={imageShadowStyle}
              compactCorner
            />
          </div>
        );
      })}
    </>
  );
};
