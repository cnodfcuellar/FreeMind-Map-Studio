import React from 'react';
import type { CalculatedNodeLayout, MindMap, MindMapTheme } from '../../../types/mindmap';

export interface CanvasSummariesLayerProps {
  mindMap: MindMap;
  layoutMap: Map<string, CalculatedNodeLayout>;
  theme: MindMapTheme;
}

function buildVerticalBracePath(
  x: number,
  yTop: number,
  yBottom: number,
  apexX: number,
  style: 'curly' | 'bracket' | 'line'
): string {
  const midY = (yTop + yBottom) / 2;
  const dir = apexX >= x ? 1 : -1;
  const w = Math.abs(apexX - x);

  if (style === 'line') {
    return `M ${x} ${yTop} L ${x} ${yBottom} M ${x} ${midY} L ${apexX} ${midY}`;
  }
  if (style === 'bracket') {
    const lip = Math.max(8, Math.min(16, w * 0.45));
    const bx = x + dir * lip;
    return `M ${x} ${yTop} L ${bx} ${yTop} L ${bx} ${yBottom} L ${x} ${yBottom} M ${bx} ${midY} L ${apexX} ${midY}`;
  }
  // Curly brace `{`
  const r = Math.min(14, (yBottom - yTop) / 4);
  const cx = x + dir * (w * 0.55);
  return [
    `M ${x} ${yTop}`,
    `C ${cx} ${yTop}, ${cx} ${yTop + r}, ${cx} ${yTop + r}`,
    `L ${cx} ${midY - r}`,
    `C ${cx} ${midY}, ${apexX} ${midY}, ${apexX} ${midY}`,
    `C ${cx} ${midY}, ${cx} ${midY + r}, ${cx} ${midY + r}`,
    `L ${cx} ${yBottom - r}`,
    `C ${cx} ${yBottom}, ${x} ${yBottom}, ${x} ${yBottom}`,
  ].join(' ');
}

function buildHorizontalBracePath(
  xLeft: number,
  xRight: number,
  y: number,
  apexY: number,
  style: 'curly' | 'bracket' | 'line'
): string {
  const midX = (xLeft + xRight) / 2;
  const dir = apexY >= y ? 1 : -1;
  const h = Math.abs(apexY - y);

  if (style === 'line') {
    return `M ${xLeft} ${y} L ${xRight} ${y} M ${midX} ${y} L ${midX} ${apexY}`;
  }
  if (style === 'bracket') {
    const lip = Math.max(8, Math.min(16, h * 0.45));
    const by = y + dir * lip;
    return `M ${xLeft} ${y} L ${xLeft} ${by} L ${xRight} ${by} L ${xRight} ${y} M ${midX} ${by} L ${midX} ${apexY}`;
  }
  const r = Math.min(14, (xRight - xLeft) / 4);
  const cy = y + dir * (h * 0.55);
  return [
    `M ${xLeft} ${y}`,
    `C ${xLeft} ${cy}, ${xLeft + r} ${cy}, ${xLeft + r} ${cy}`,
    `L ${midX - r} ${cy}`,
    `C ${midX} ${cy}, ${midX} ${apexY}, ${midX} ${apexY}`,
    `C ${midX} ${cy}, ${midX + r} ${cy}, ${midX + r} ${cy}`,
    `L ${xRight - r} ${cy}`,
    `C ${xRight} ${cy}, ${xRight} ${y}, ${xRight} ${y}`,
  ].join(' ');
}

export const CanvasSummariesLayer: React.FC<CanvasSummariesLayerProps> = ({
  mindMap,
  layoutMap,
  theme,
}) => {
  if (!mindMap.summaries || mindMap.summaries.length === 0) return null;

  return (
    <g id="summaries-layer" className="pointer-events-none">
      {mindMap.summaries.map((summary) => {
        const summaryLayout = layoutMap.get(summary.summaryNodeId);
        if (!summaryLayout) return null;

        const memberLayouts = summary.childIds
          .map((cid) => layoutMap.get(cid))
          .filter((l): l is CalculatedNodeLayout => Boolean(l));
        if (memberLayouts.length === 0) return null;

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

        const style = summary.braceStyle || 'curly';
        const stroke = summary.color || theme.branchColors[0] || '#2563eb';
        let pathD = '';

        if (summaryLayout.side === 'left') {
          pathD = buildVerticalBracePath(minX - 10, minY, maxY, summaryLayout.x + summaryLayout.width + 2, style);
        } else if (summaryLayout.side === 'bottom') {
          pathD = buildHorizontalBracePath(minX, maxX, maxY + 10, summaryLayout.y - 2, style);
        } else if (summaryLayout.side === 'top') {
          pathD = buildHorizontalBracePath(minX, maxX, minY - 10, summaryLayout.y + summaryLayout.height + 2, style);
        } else {
          pathD = buildVerticalBracePath(maxX + 10, minY, maxY, summaryLayout.x - 2, style);
        }

        return (
          <path
            key={summary.id}
            d={pathD}
            fill="none"
            stroke={stroke}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};
