import React from 'react';
import type { MindMap, MindNode, CalculatedNodeLayout, MindMapTheme } from '../../../types/mindmap';
import { computeCloudBounds } from '../../../utils/layoutEngine';
import {
  getCloudShadowConfig,
  generateCloudScallopPath,
  generateCloudHullPath,
  type NodeBox,
} from '../../../utils/cloudUtils';
import { computeRectangleSvgPath } from '../../../utils/rectangleCornerUtils';
import {
  generatePathZigzag,
  generatePathWavy,
  generatePathDiamonds,
} from '../../../utils/pathOutlineUtils';
import { SvgPatternDef } from '../../molecules/SvgPatternDef';

export interface CanvasCloudsLayerProps {
  mindMap: MindMap;
  theme: MindMapTheme;
  layoutMap: Map<string, CalculatedNodeLayout>;
}

/**
 * Capa SVG dedicada para renderizar nubes envolventes detrás de aristas y nodos.
 * Soporta las 6 formas canónicas, Convex Hull, estilos classic/organic/soft,
 * 5 modos de relleno (color, gradiente lineal/radial, 8 tramas reales, imagen, transparente)
 * y 6 estilos de borde (incluido Doble bicolor, Puntos rombo, Zigzag y Ondulado reales).
 */
export const CanvasCloudsLayer: React.FC<CanvasCloudsLayerProps> = ({
  mindMap,
  theme,
  layoutMap,
}) => {
  return (
    <g id="clouds-group">
      {(Object.values(mindMap.nodes) as MindNode[])
        .filter((node) => Boolean(node.cloud?.enabled))
        .map((node) => ({
          node,
          bounds: computeCloudBounds(node.id, mindMap.nodes, layoutMap),
        }))
        .filter(
          (item): item is { node: MindNode; bounds: NonNullable<ReturnType<typeof computeCloudBounds>> } =>
            Boolean(item.bounds)
        )
        .sort((a, b) => b.bounds.width * b.bounds.height - a.bounds.width * a.bounds.height)
        .map(({ node, bounds }) => {
          const cloud = node.cloud!;
          const shape = cloud.shape || 'cloud-scallop';
          // Extract clean hex/rgb color if it was stored as rgba string
          let rawColor = cloud.color || '#3b82f6';
          let calculatedOpacity = cloud.opacity !== undefined ? cloud.opacity : 0.08;
          if (rawColor.startsWith('rgba')) {
            const match = rawColor.match(
              /rgba\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/
            );
            if (match) {
              rawColor = `rgb(${match[1]}, ${match[2]}, ${match[3]})`;
              if (cloud.opacity === undefined) {
                calculatedOpacity = Math.min(0.12, parseFloat(match[4]));
              }
            }
          }
          const opacity = calculatedOpacity;
          const bgType = cloud.bgType || 'color';

          const strokeColor = cloud.borderColor || rawColor || '#3b82f6';
          const strokeWidth = cloud.borderWidth !== undefined ? cloud.borderWidth : 1.5;
          const strokeDash = cloud.borderDash || 'dashed';
          const dashLen = cloud.borderDashLength !== undefined ? cloud.borderDashLength : 10;
          const dashSpace = cloud.borderDashSpace !== undefined ? cloud.borderDashSpace : 11;
          const dotShape = cloud.borderDotShape || 'circle';
          const dotSpacing = cloud.borderDotSpacing !== undefined ? cloud.borderDotSpacing : 9;
          const doubleGap = cloud.borderGap !== undefined ? cloud.borderGap : 4;
          const doubleInnerColor = cloud.borderColorInner || strokeColor;
          const doubleOuterColor = cloud.borderColorOuter || strokeColor;
          const zigzagH = cloud.borderZigzagHeight !== undefined ? cloud.borderZigzagHeight : 9.5;
          const zigzagF = cloud.borderZigzagFreq !== undefined ? cloud.borderZigzagFreq : 19;
          const waveH = cloud.borderWaveHeight !== undefined ? cloud.borderWaveHeight : 10;
          const waveW = cloud.borderWaveWidth !== undefined ? cloud.borderWaveWidth : 36;
          const strokeLinecap: 'round' | 'butt' | 'square' =
            strokeDash === 'dotted' && dotShape === 'square' ? 'butt' : 'round';
          const strokeDasharray =
            strokeDash === 'dashed'
              ? `${dashLen} ${dashSpace}`
              : strokeDash === 'dotted'
              ? `${dotShape === 'circle' ? 0.1 : Math.max(2, strokeWidth * 1.4)} ${dotSpacing}`
              : undefined;

          // Fill color or SVG definitions
          let fillVal = bgType === 'transparent' ? 'none' : rawColor;
          const gradId = `cloud-grad-${node.id}`;
          const patternId = `cloud-pat-${node.id}`;
          const clipId = `cloud-clip-${node.id}`;

          if (bgType === 'gradient') {
            fillVal = `url(#${gradId})`;
          } else if (bgType === 'pattern') {
            fillVal = `url(#${patternId})`;
          }

          const x = bounds.x;
          const y = bounds.y;
          const w = bounds.width;
          const h = bounds.height;
          const cx = x + w / 2;
          const cy = y + h / 2;

          const shapeOpts = cloud.shapeOptions || {};
          let shapePath = '';
          let shapeTransform: string | undefined;
          let thoughtCircles: { cx: number; cy: number; r: number }[] = [];

          if (shape === 'rectangle' || shape === 'round-rectangle' || shape === 'arc') {
            const cornerStyle =
              shapeOpts.rectCornerStyle ||
              cloud.rectCornerStyle ||
              (shape === 'round-rectangle' || shape === 'arc' ? 'rounded' : 'sharp');
            const rawCornerRadius =
              shapeOpts.rectRadius !== undefined
                ? shapeOpts.rectRadius
                : cloud.rectRadius !== undefined
                ? cloud.rectRadius
                : shape === 'arc'
                ? 28
                : shape === 'round-rectangle'
                ? 20
                : 0;
            const maxCloudR = Math.min(w, h) / 2.2;
            const scaledCornerRadius = Math.min(
              maxCloudR,
              cornerStyle === 'sharp' ? 0 : Math.max(rawCornerRadius * 2.5, 16)
            );
            if (cornerStyle === 'bevel' || cornerStyle === 'concave') {
              shapePath = computeRectangleSvgPath(
                w,
                h,
                {
                  ...node,
                  shape: 'rectangle',
                  rectCornerStyle: cornerStyle,
                  rectRadius: scaledCornerRadius,
                  rectCornerTopLeft: shapeOpts.rectCornerTopLeft,
                  rectCornerTopRight: shapeOpts.rectCornerTopRight,
                  rectCornerBottomRight: shapeOpts.rectCornerBottomRight,
                  rectCornerBottomLeft: shapeOpts.rectCornerBottomLeft,
                },
                strokeWidth
              );
              shapeTransform = `translate(${x} ${y})`;
            } else if (cornerStyle === 'rounded' && scaledCornerRadius > 0) {
              const rBase = scaledCornerRadius;
              const rTL = shapeOpts.rectCornerTopLeft === false ? 0 : rBase;
              const rTR = shapeOpts.rectCornerTopRight === false ? 0 : rBase;
              const rBR = shapeOpts.rectCornerBottomRight === false ? 0 : rBase;
              const rBL = shapeOpts.rectCornerBottomLeft === false ? 0 : rBase;
              shapePath = `M ${x + rTL} ${y} L ${x + w - rTR} ${y} ${rTR ? `A ${rTR} ${rTR} 0 0 1 ${x + w} ${y + rTR}` : ''} L ${x + w} ${y + h - rBR} ${rBR ? `A ${rBR} ${rBR} 0 0 1 ${x + w - rBR} ${y + h}` : ''} L ${x + rBL} ${y + h} ${rBL ? `A ${rBL} ${rBL} 0 0 1 ${x} ${y + h - rBL}` : ''} L ${x} ${y + rTL} ${rTL ? `A ${rTL} ${rTL} 0 0 1 ${x + rTL} ${y}` : ''} Z`;
            } else {
              shapePath = `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
            }
          } else if (shape === 'bubble') {
            const r = Math.min(w / 2, h / 2, 48);
            const tailStyle = shapeOpts.tailStyle || 'straight';
            const rawTailLen = shapeOpts.tailLength !== undefined ? shapeOpts.tailLength : 14;
            const rawTailW = shapeOpts.tailWidth !== undefined ? shapeOpts.tailWidth : 16;
            const tailLen = rawTailLen <= 0 ? 0 : Math.max(36, Math.round(rawTailLen * 3.5));
            const tailW = Math.max(36, Math.min(Math.max(w, h) * 0.45, Math.round(rawTailW * 3.0)));
            const tailOff = (shapeOpts.tailOffset !== undefined ? shapeOpts.tailOffset : 25) / 100;
            const side = shapeOpts.tailSide || 'auto';
            const roundedBoxPath = `M ${x + r} ${y} h ${w - 2 * r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} h ${-(w - 2 * r)} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;

            if (tailLen <= 0) {
              shapePath = roundedBoxPath;
            } else if (tailStyle === 'thought') {
              shapePath = roundedBoxPath;
              const c1r = Math.max(12, Math.round(tailW * 0.34));
              const c2r = Math.max(8, Math.round(c1r * 0.68));
              const c3r = Math.max(5, Math.round(c2r * 0.68));
              const gap = Math.max(6, Math.round(tailLen * 0.28));
              const d1 = c1r + Math.max(6, Math.round(tailLen * 0.22));
              const d2 = d1 + c1r + c2r + gap;
              const d3 = d2 + c2r + c3r + gap;
              const driftAmt = Math.round(tailLen * 0.22);
              if (side === 'top') {
                const bx = x + Math.max(r, Math.min(w - r, w * tailOff));
                thoughtCircles = [
                  { cx: bx, cy: y - d1, r: c1r },
                  { cx: bx - driftAmt * 0.5, cy: y - d2, r: c2r },
                  { cx: bx - driftAmt, cy: y - d3, r: c3r },
                ];
              } else if (side === 'left') {
                const by = y + Math.max(r, Math.min(h - r, h * tailOff));
                thoughtCircles = [
                  { cx: x - d1, cy: by, r: c1r },
                  { cx: x - d2, cy: by + driftAmt * 0.5, r: c2r },
                  { cx: x - d3, cy: by + driftAmt, r: c3r },
                ];
              } else if (side === 'right') {
                const by = y + Math.max(r, Math.min(h - r, h * tailOff));
                thoughtCircles = [
                  { cx: x + w + d1, cy: by, r: c1r },
                  { cx: x + w + d2, cy: by + driftAmt * 0.5, r: c2r },
                  { cx: x + w + d3, cy: by + driftAmt, r: c3r },
                ];
              } else {
                const bx = x + Math.max(r, Math.min(w - r, w * tailOff));
                const drift = side === 'auto' ? -driftAmt : 0;
                thoughtCircles = [
                  { cx: bx + drift * 0.4, cy: y + h + d1, r: c1r },
                  { cx: bx + drift * 1.1, cy: y + h + d2, r: c2r },
                  { cx: bx + drift * 1.9, cy: y + h + d3, r: c3r },
                ];
              }
            } else if (side === 'top') {
              const bx = x + Math.max(r, Math.min(w - r - tailW, w * tailOff));
              const tailCmd =
                tailStyle === 'curved'
                  ? `Q ${bx + tailW * 0.1} ${y - tailLen * 0.55}, ${bx - tailW * 0.35} ${y - tailLen} Q ${bx + tailW * 0.65} ${y - tailLen * 0.55}, ${bx + tailW} ${y}`
                  : `L ${bx + tailW / 2} ${y - tailLen} L ${bx + tailW} ${y}`;
              shapePath = `M ${x + r} ${y} H ${bx} ${tailCmd} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
            } else if (side === 'left') {
              const by = y + Math.max(r, Math.min(h - r - tailW, h * tailOff));
              const tailCmd =
                tailStyle === 'curved'
                  ? `Q ${x - tailLen * 0.55} ${by + tailW * 0.9}, ${x - tailLen} ${by + tailW * 1.25} Q ${x - tailLen * 0.55} ${by + tailW * 0.35}, ${x} ${by}`
                  : `L ${x - tailLen} ${by + tailW / 2} L ${x} ${by}`;
              shapePath = `M ${x + r} ${y} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} V ${by + tailW} ${tailCmd} V ${y + r} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
            } else if (side === 'right') {
              const by = y + Math.max(r, Math.min(h - r - tailW, h * tailOff));
              const tailCmd =
                tailStyle === 'curved'
                  ? `Q ${x + w + tailLen * 0.55} ${by + tailW * 0.1}, ${x + w + tailLen} ${by - tailW * 0.25} Q ${x + w + tailLen * 0.55} ${by + tailW * 0.65}, ${x + w} ${by + tailW}`
                  : `L ${x + w + tailLen} ${by + tailW / 2} L ${x + w} ${by + tailW}`;
              shapePath = `M ${x + r} ${y} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} V ${by} ${tailCmd} V ${y + h - r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
            } else {
              const bx = x + Math.max(r, Math.min(w - r - tailW, w * tailOff));
              const tipX = side === 'auto' ? bx - Math.max(24, tailW * 0.45) : bx + tailW / 2;
              const tailCmd =
                tailStyle === 'curved'
                  ? `Q ${bx + tailW * 0.55} ${y + h + tailLen * 0.65}, ${bx - tailW * 0.45} ${y + h + tailLen} Q ${bx + tailW * 0.25} ${y + h + tailLen * 0.45}, ${bx} ${y + h}`
                  : `L ${tipX} ${y + h + tailLen} L ${bx} ${y + h}`;
              shapePath = `M ${x + r} ${y} h ${w - 2 * r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${bx + tailW} ${tailCmd} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
            }
          } else if (shape === 'oval') {
            const rx = w / 2;
            const ry = h / 2;
            shapePath = `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
            if (shapeOpts.ovalRotation) {
              shapeTransform = `rotate(${shapeOpts.ovalRotation} ${cx} ${cy})`;
            }
          } else if (shape === 'hexagon') {
            const cut = Math.min(32, w / 5);
            shapePath = `M ${x + cut} ${y} L ${x + w - cut} ${y} L ${x + w} ${cy} L ${x + w - cut} ${y + h} L ${x + cut} ${y + h} L ${x} ${cy} Z`;
          } else if (shape === 'star') {
            const pts: string[] = [];
            const numPoints = 12;
            const rxOuter = w / 2;
            const ryOuter = h / 2;
            const rxInner = rxOuter * 0.88;
            const ryInner = ryOuter * 0.88;
            for (let p = 0; p < numPoints * 2; p++) {
              const angle = (p * Math.PI) / numPoints - Math.PI / 2;
              const rxVal = p % 2 === 0 ? rxOuter : rxInner;
              const ryVal = p % 2 === 0 ? ryOuter : ryInner;
              pts.push(`${cx + rxVal * Math.cos(angle)},${cy + ryVal * Math.sin(angle)}`);
            }
            shapePath = `M ${pts.join(' L ')} Z`;
          } else {
            const scallopOpts = {
              style: cloud.cloudStyle || 'classic',
              arcSize: cloud.cloudArcSize,
              puffiness: cloud.cloudPuffiness,
              seed: cloud.cloudSeed ?? 0,
            };
            if (cloud.cloudFit === 'hull') {
              const boxes: NodeBox[] = [];
              const collectSubtree = (id: string) => {
                const n = mindMap.nodes[id];
                const lay = layoutMap.get(id);
                if (lay) {
                  boxes.push({ x: lay.x, y: lay.y, width: lay.width, height: lay.height });
                }
                if (n && !n.folded && n.children) {
                  n.children.forEach(collectSubtree);
                }
              };
              collectSubtree(node.id);
              shapePath =
                generateCloudHullPath(
                  boxes,
                  22 + (cloud.paddingX ?? 0),
                  18 + (cloud.paddingY ?? 0),
                  scallopOpts,
                  node.id
                ) || generateCloudScallopPath(x, y, w, h, scallopOpts, node.id);
            } else {
              shapePath = generateCloudScallopPath(x, y, w, h, scallopOpts, node.id);
            }
          }

          const cloudShadowConfig = getCloudShadowConfig(cloud);

          return (
            <g key={`cloud-group-${node.id}`}>
              <defs>
                {bgType === 'gradient' &&
                  (cloud.gradientDirection === 'radial' ? (
                    <radialGradient id={gradId} cx="50%" cy="50%" r="60%" fx="50%" fy="50%">
                      <stop offset="0%" stopColor={cloud.gradientColor1 || cloud.color || '#3b82f6'} />
                      <stop offset="100%" stopColor={cloud.gradientColor2 || '#8b5cf6'} />
                    </radialGradient>
                  ) : (
                    <linearGradient
                      id={gradId}
                      x1="0%"
                      y1="0%"
                      x2={cloud.gradientDirection === 'to-b' ? '0%' : '100%'}
                      y2={cloud.gradientDirection === 'to-r' ? '0%' : '100%'}
                    >
                      <stop offset="0%" stopColor={cloud.gradientColor1 || cloud.color || '#3b82f6'} />
                      <stop offset="100%" stopColor={cloud.gradientColor2 || '#8b5cf6'} />
                    </linearGradient>
                  ))}

                {bgType === 'image' && cloud.bgImageUrl && cloud.bgImageMode === 'tile' && (
                  <pattern
                    id={`cloud-img-tile-${node.id}`}
                    width={Math.max(80, Math.round(w * 0.35))}
                    height={Math.max(80, Math.round(h * 0.35))}
                    patternUnits="userSpaceOnUse"
                  >
                    <image
                      href={cloud.bgImageUrl}
                      width={Math.max(80, Math.round(w * 0.35))}
                      height={Math.max(80, Math.round(h * 0.35))}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </pattern>
                )}

                {bgType === 'pattern' && (
                  <SvgPatternDef
                    id={patternId}
                    pattern={cloud.cloudPattern || 'dots'}
                    color={cloud.cloudPatternColor || cloud.color || '#3b82f6'}
                    size={cloud.cloudPatternSize || 16}
                    opacity={cloud.cloudPatternOpacity ?? 0.4}
                  />
                )}

                <clipPath id={clipId}>
                  <path d={shapePath} transform={shapeTransform} />
                </clipPath>

                {cloudShadowConfig && (
                  <mask id={`cloud-shadow-mask-${node.id}`}>
                    <rect x="-10000" y="-10000" width="20000" height="20000" fill="white" />
                    <path d={shapePath} transform={shapeTransform} fill="black" />
                  </mask>
                )}
              </defs>

              {cloudShadowConfig && (() => {
                const shadowTransform =
                  [
                    cloudShadowConfig.offsetY > 0 ? `translate(0 ${cloudShadowConfig.offsetY})` : '',
                    shapeTransform || '',
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined;
                return (
                  <path
                    d={shapePath}
                    transform={shadowTransform}
                    fill={cloudShadowConfig.color}
                    mask={`url(#cloud-shadow-mask-${node.id})`}
                    style={{
                      opacity: cloudShadowConfig.opacity,
                      filter: `blur(${Math.max(2, Math.round(cloudShadowConfig.blur / 2))}px)`,
                    }}
                  />
                );
              })()}

              {bgType !== 'transparent' && (
                <path
                  d={shapePath}
                  transform={shapeTransform}
                  fill={
                    bgType === 'pattern'
                      ? cloud.color || '#3b82f6'
                      : bgType === 'image'
                      ? cloud.color || '#3b82f6'
                      : fillVal
                  }
                  fillOpacity={bgType === 'pattern' ? Math.max(0.04, opacity * 0.5) : opacity}
                />
              )}

              {bgType === 'pattern' && (
                <path
                  d={shapePath}
                  transform={shapeTransform}
                  fill={`url(#${patternId})`}
                  fillOpacity={1}
                />
              )}

              {bgType === 'image' &&
                cloud.bgImageUrl &&
                (cloud.bgImageMode === 'tile' ? (
                  <path
                    d={shapePath}
                    transform={shapeTransform}
                    fill={`url(#cloud-img-tile-${node.id})`}
                    fillOpacity={opacity}
                  />
                ) : (
                  <g clipPath={`url(#${clipId})`} opacity={opacity}>
                    <image
                      href={cloud.bgImageUrl}
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      preserveAspectRatio={
                        cloud.bgImageMode === 'contain' || cloud.bgImageMode === 'fit'
                          ? 'xMidYMid meet'
                          : 'xMidYMid slice'
                      }
                    />
                  </g>
                ))}

              {strokeDash === 'double' && strokeWidth > 0 ? (
                <>
                  <path
                    d={shapePath}
                    transform={shapeTransform}
                    fill="none"
                    stroke={doubleOuterColor}
                    strokeWidth={doubleGap + strokeWidth * 2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d={shapePath}
                    transform={shapeTransform}
                    fill="none"
                    stroke={doubleInnerColor}
                    strokeWidth={doubleGap + strokeWidth * 2}
                    clipPath={`url(#${clipId})`}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d={shapePath}
                    transform={shapeTransform}
                    fill="none"
                    stroke={mindMap.backgroundColor || theme.background || '#ffffff'}
                    strokeWidth={Math.max(1, doubleGap)}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </>
              ) : strokeDash === 'dotted' && dotShape === 'diamond' && strokeWidth > 0 ? (
                <g transform={shapeTransform} fill={strokeColor}>
                  {generatePathDiamonds(
                    shapePath,
                    Math.max(6, dotSpacing + strokeWidth),
                    Math.max(2.5, strokeWidth * 1.1)
                  ).map((pts, dIdx) => (
                    <polygon key={`cloud-dm-${node.id}-${dIdx}`} points={pts} />
                  ))}
                </g>
              ) : (
                <path
                  d={
                    strokeDash === 'zigzag'
                      ? generatePathZigzag(shapePath, zigzagH, zigzagF)
                      : strokeDash === 'wavy'
                      ? generatePathWavy(shapePath, waveH, waveW)
                      : shapePath
                  }
                  transform={shapeTransform}
                  fill="none"
                  stroke={strokeWidth > 0 ? strokeColor : 'none'}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeLinejoin="round"
                  strokeLinecap={strokeLinecap}
                />
              )}

              {thoughtCircles.map((tc, tcIdx) => (
                <g key={`tc-${tcIdx}`}>
                  {bgType !== 'transparent' && (
                    <circle
                      cx={tc.cx}
                      cy={tc.cy}
                      r={tc.r}
                      fill={cloud.color || '#3b82f6'}
                      fillOpacity={opacity}
                    />
                  )}
                  <circle
                    cx={tc.cx}
                    cy={tc.cy}
                    r={tc.r}
                    fill="none"
                    stroke={strokeWidth > 0 ? strokeColor : 'none'}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                  />
                </g>
              ))}
            </g>
          );
        })}
    </g>
  );
};
