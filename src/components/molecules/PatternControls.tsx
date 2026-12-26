import React from 'react';
import type { NodePatternStyle } from '../../types/mindmap';
import { ColorPicker } from '../atoms/ColorPicker';
import { SliderInput } from '../atoms/SliderInput';

export const PATTERN_OPTIONS: {
  id: NodePatternStyle;
  label: string;
  aliases?: NodePatternStyle[];
  icon: React.ReactNode;
}[] = [
  {
    id: 'dots',
    label: 'Puntos',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" fill="currentColor">
        <circle cx="5.5" cy="5.5" r="1.6" />
        <circle cx="12.5" cy="5.5" r="1.6" />
        <circle cx="5.5" cy="12.5" r="1.6" />
        <circle cx="12.5" cy="12.5" r="1.6" />
      </svg>
    ),
  },
  {
    id: 'lines',
    label: 'Lineas',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" stroke="currentColor">
        <line x1="3.5" y1="5.5" x2="14.5" y2="5.5" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="3.5" y1="9" x2="14.5" y2="9" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="3.5" y1="12.5" x2="14.5" y2="12.5" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'stripes',
    label: 'Rayas',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" stroke="currentColor">
        <line x1="4.5" y1="13.5" x2="11.5" y2="4.5" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="7.5" y1="13.5" x2="14.5" y2="4.5" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'grid',
    label: 'Cuadros',
    aliases: ['squares'],
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="12" height="12" rx="1.5" strokeWidth="1.5" />
        <line x1="9" y1="3" x2="9" y2="15" strokeWidth="1.2" />
        <line x1="3" y1="9" x2="15" y2="9" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: 'isometric',
    label: 'Isométrico',
    aliases: ['triangles'],
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" stroke="currentColor">
        <line x1="9" y1="2.5" x2="9" y2="15.5" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="3.5" y1="5.7" x2="14.5" y2="12.3" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="3.5" y1="12.3" x2="14.5" y2="5.7" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'diamonds',
    label: 'Rombos',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" fill="none" stroke="currentColor">
        <polygon points="9,2.5 15.5,9 9,15.5 2.5,9" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'honeycomb',
    label: 'Panal',
    aliases: ['hexagons'],
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" fill="none" stroke="currentColor">
        <polygon points="5,4 12,4 15,9 12,14 5,14 2,9" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="15" y1="9" x2="17" y2="9" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'crosses',
    label: 'Cruces',
    aliases: ['cross'],
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" className="shrink-0" stroke="currentColor">
        <line x1="9" y1="3.5" x2="9" y2="14.5" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="3.5" y1="9" x2="14.5" y2="9" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
];

export interface PatternControlsProps {
  pattern?: NodePatternStyle;
  baseColor?: string;
  patternColor?: string;
  patternSize?: number;
  patternOpacity?: number;
  onChangePattern: (pattern: NodePatternStyle) => void;
  onChangeBaseColor: (color: string | undefined) => void;
  onChangePatternColor: (color: string | undefined) => void;
  onChangePatternSize: (size: number) => void;
  onChangePatternOpacity: (opacity: number) => void;
}

/**
 * Molécula compartida de controles de Trama (patrón vectorial, color base,
 * color de trazo, tamaño y opacidad del trazo). Usada por Nodos y Nubes.
 */
export const PatternControls: React.FC<PatternControlsProps> = ({
  pattern,
  baseColor,
  patternColor,
  patternSize = 16,
  patternOpacity = 0.4,
  onChangePattern,
  onChangeBaseColor,
  onChangePatternColor,
  onChangePatternSize,
  onChangePatternOpacity,
}) => {
  return (
    <div className="space-y-3">
      <span className="text-[11px] font-semibold text-[var(--sp-muted)] block">Estilo de Trama</span>
      <div className="grid grid-cols-4 gap-1.5">
        {PATTERN_OPTIONS.map((p) => {
          const isSelected =
            pattern === p.id ||
            Boolean(p.aliases && pattern && p.aliases.includes(pattern)) ||
            (!pattern && p.id === 'dots');
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangePattern(p.id)}
              className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                isSelected
                  ? 'border-amber-600 bg-amber-50/90 text-amber-800 dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-300 font-semibold shadow-2xs'
                  : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              <div className="h-5 flex items-center justify-center">
                {p.icon}
              </div>
              <span className="text-[10px] font-medium truncate w-full text-center">{p.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2.5 pt-1">
        <ColorPicker
          label="Color del Fondo Base"
          value={baseColor}
          onChange={(color) => onChangeBaseColor(color)}
          onClear={() => onChangeBaseColor(undefined)}
        />
        <ColorPicker
          label="Color del Trazo de Trama"
          value={patternColor || '#475569'}
          onChange={(c) => onChangePatternColor(c)}
          onClear={() => onChangePatternColor(undefined)}
        />
      </div>

      <SliderInput
        label="Tamaño del patrón"
        value={patternSize}
        min={8}
        max={40}
        unit="px"
        onChange={onChangePatternSize}
      />

      <SliderInput
        label="Opacidad del trazo"
        value={Math.round(patternOpacity * 100)}
        min={10}
        max={100}
        unit="%"
        onChange={(op) => onChangePatternOpacity(op / 100)}
      />
    </div>
  );
};
