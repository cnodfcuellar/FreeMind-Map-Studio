import React from 'react';
import type { NodePatternStyle } from '../../types/mindmap';

export interface SvgPatternDefProps {
  id: string;
  pattern?: NodePatternStyle;
  /** Si se pasa, rellena el fondo del patrón (usado por nodos SVG). Las nubes pintan su capa base translúcida aparte. */
  baseColor?: string;
  color?: string;
  size?: number;
  opacity?: number;
}

/**
 * Definición SVG `<pattern>` compartida para Nodos y Nubes con dimensiones matemáticas
 * exactas de teselación por familia (puntos, líneas, rayas, cuadros, isométrico real 30°/-30°/vertical,
 * rombos, panal hexagonal encajado y cruces).
 */
export const SvgPatternDef: React.FC<SvgPatternDefProps> = ({
  id,
  pattern = 'dots',
  baseColor,
  color = '#475569',
  size = 16,
  opacity = 0.4,
}) => {
  const patSize = size;
  let patW = patSize;
  let patH = patSize;

  if (pattern === 'lines') {
    patW = patSize;
    patH = Math.max(6, Math.round(patSize * 0.75));
  } else if (pattern === 'triangles' || pattern === 'isometric') {
    patW = Math.round(patSize * Math.sqrt(3) * 10) / 10;
    patH = patSize;
  } else if (pattern === 'diamonds') {
    patW = patSize;
    patH = Math.round(patSize * Math.sqrt(3) * 10) / 10;
  } else if (pattern === 'hexagons' || pattern === 'honeycomb') {
    const sHex = Math.max(6, Math.round(patSize * 0.5));
    patW = 3 * sHex;
    patH = Number((sHex * Math.sqrt(3)).toFixed(2));
  }

  return (
    <pattern id={id} width={patW} height={patH} patternUnits="userSpaceOnUse">
      {baseColor && <rect width="100%" height="100%" fill={baseColor} />}

      {pattern === 'dots' && (
        <>
          <circle
            cx={patW * 0.25}
            cy={patH * 0.25}
            r={Math.max(1, Math.round(patSize * 0.08 * 10) / 10)}
            fill={color}
            opacity={opacity}
          />
          <circle
            cx={patW * 0.75}
            cy={patH * 0.75}
            r={Math.max(1, Math.round(patSize * 0.08 * 10) / 10)}
            fill={color}
            opacity={opacity}
          />
        </>
      )}

      {pattern === 'lines' && (
        <line
          x1="0"
          y1={patH * 0.5}
          x2={patW}
          y2={patH * 0.5}
          stroke={color}
          strokeWidth="1.5"
          strokeOpacity={opacity}
        />
      )}

      {pattern === 'stripes' && (
        <>
          <line x1="0" y1={patSize} x2={patSize} y2="0" stroke={color} strokeWidth="1.5" strokeOpacity={opacity} />
          <line
            x1={-patSize * 0.5}
            y1={patSize * 0.5}
            x2={patSize * 0.5}
            y2={-patSize * 0.5}
            stroke={color}
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
          <line
            x1={patSize * 0.5}
            y1={patSize * 1.5}
            x2={patSize * 1.5}
            y2={patSize * 0.5}
            stroke={color}
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
        </>
      )}

      {(pattern === 'squares' || pattern === 'grid') && (
        <path
          d={`M ${patW} 0 L 0 0 L 0 ${patH}`}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeOpacity={opacity}
        />
      )}

      {(pattern === 'triangles' || pattern === 'isometric') && (
        <>
          {/* 1. Vertical en x = 0 */}
          <line x1="0" y1="0" x2="0" y2={patH} stroke={color} strokeWidth="1.2" strokeOpacity={opacity} />
          {/* 2. Vertical en x = patW / 2 */}
          <line x1={patW / 2} y1="0" x2={patW / 2} y2={patH} stroke={color} strokeWidth="1.2" strokeOpacity={opacity} />
          {/* 3. Diagonal descendente a +30° */}
          <line x1="0" y1="0" x2={patW} y2={patH} stroke={color} strokeWidth="1.2" strokeOpacity={opacity} />
          {/* 4. Diagonal ascendente a -30° */}
          <line x1="0" y1={patH} x2={patW} y2="0" stroke={color} strokeWidth="1.2" strokeOpacity={opacity} />
        </>
      )}

      {pattern === 'diamonds' && (
        <polygon
          points={`${patW / 2},0 ${patW},${patH / 2} ${patW / 2},${patH} 0,${patH / 2}`}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeOpacity={opacity}
        />
      )}

      {(pattern === 'hexagons' || pattern === 'honeycomb') && (() => {
        const sHex = Math.max(6, Math.round(patSize * 0.5));
        const hHalf = Number((patH / 2).toFixed(2));
        const s05 = Number((sHex * 0.5).toFixed(2));
        const s15 = Number((sHex * 1.5).toFixed(2));
        const s2 = 2 * sHex;
        return (
          <path
            d={`M ${s05},${patH} L 0,${hHalf} L ${s05},0 L ${s15},0 L ${s2},${hHalf} L ${patW},${hHalf} M ${s15},${patH} L ${s2},${hHalf}`}
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
        );
      })()}

      {(pattern === 'cross' || pattern === 'crosses') && (() => {
        const arm = Math.max(2.5, Math.round(patSize * 0.28 * 10) / 10);
        return (
          <>
            <line
              x1={patW / 2 - arm}
              y1={patH / 2}
              x2={patW / 2 + arm}
              y2={patH / 2}
              stroke={color}
              strokeWidth="1.4"
              strokeOpacity={opacity}
              strokeLinecap="round"
            />
            <line
              x1={patW / 2}
              y1={patH / 2 - arm}
              x2={patW / 2}
              y2={patH / 2 + arm}
              stroke={color}
              strokeWidth="1.4"
              strokeOpacity={opacity}
              strokeLinecap="round"
            />
          </>
        );
      })()}
    </pattern>
  );
};
