import React from 'react';
import type { NodeGradientDirection } from '../../types/mindmap';
import { ColorPicker } from '../atoms/ColorPicker';
import { ArrowRight, ArrowDown, ArrowDownRight, Disc } from 'lucide-react';

export interface GradientControlsProps {
  color1?: string;
  color2?: string;
  direction?: NodeGradientDirection;
  defaultColor1?: string;
  defaultColor2?: string;
  onChangeColor1: (color: string) => void;
  onChangeColor2: (color: string) => void;
  onChangeDirection: (direction: NodeGradientDirection) => void;
}

const DIRECTION_OPTIONS: {
  id: NodeGradientDirection;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'to-r', label: 'Horizontal', icon: <ArrowRight className="w-3.5 h-3.5" /> },
  { id: 'to-b', label: 'Vertical', icon: <ArrowDown className="w-3.5 h-3.5" /> },
  { id: 'to-br', label: 'Diagonal', icon: <ArrowDownRight className="w-3.5 h-3.5" /> },
  { id: 'radial', label: 'Radial', icon: <Disc className="w-3.5 h-3.5" /> },
];

/**
 * Molécula compartida de controles de Degradado (color inicial, color final y 4 direcciones).
 * Usada por Nodos y Nubes.
 */
export const GradientControls: React.FC<GradientControlsProps> = ({
  color1,
  color2,
  direction = 'to-r',
  defaultColor1 = '#3b82f6',
  defaultColor2 = '#1d4ed8',
  onChangeColor1,
  onChangeColor2,
  onChangeDirection,
}) => {
  return (
    <div className="space-y-2.5">
      <ColorPicker
        label="Color Inicial"
        value={color1 || defaultColor1}
        onChange={onChangeColor1}
      />
      <ColorPicker
        label="Color Final"
        value={color2 || defaultColor2}
        onChange={onChangeColor2}
      />
      <span className="text-[11px] font-semibold text-[var(--sp-muted)] block">Dirección del Degradado</span>
      <div className="grid grid-cols-4 gap-1.5">
        {DIRECTION_OPTIONS.map((opt) => {
          const isSelected = direction === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeDirection(opt.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer select-none ${
                isSelected
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
                  : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              {opt.icon}
              <span className="text-[10px] mt-1 text-center truncate w-full">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
