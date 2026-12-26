import React from 'react';
import type { NodeBackgroundType } from '../../types/mindmap';
import { Sparkles, Layers } from 'lucide-react';

export interface BackgroundModeSelectorProps {
  value: NodeBackgroundType;
  onChange: (mode: NodeBackgroundType) => void;
}

const BACKGROUND_MODES: { id: NodeBackgroundType; label: string; title: string; icon: React.ReactNode }[] = [
  {
    id: 'color',
    label: 'Sólido',
    title: 'Color sólido',
    icon: <div className="w-4 h-4 rounded bg-blue-500 border border-blue-600/40" />,
  },
  {
    id: 'gradient',
    label: 'Degrad.',
    title: 'Gradiente / Degradado',
    icon: <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-purple-600" />,
  },
  {
    id: 'pattern',
    label: 'Trama',
    title: 'Trama SVG',
    icon: <Sparkles className="w-4 h-4 text-current" />,
  },
  {
    id: 'image',
    label: 'Imagen',
    title: 'Imagen de fondo',
    icon: <Layers className="w-4 h-4 text-current" />,
  },
  {
    id: 'transparent',
    label: 'Transp.',
    title: 'Transparente (sin relleno)',
    icon: <div className="w-4 h-4 rounded border-2 border-dashed border-current opacity-60" />,
  },
];

export const BackgroundModeSelector: React.FC<BackgroundModeSelectorProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {BACKGROUND_MODES.map((opt) => {
        const isSelected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            onClick={() => onChange(opt.id)}
            className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition-all cursor-pointer select-none ${
              isSelected
                ? 'border-blue-600 dark:border-blue-400 bg-blue-500/12 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
                : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
            }`}
          >
            {opt.icon}
            <span className="text-[9.5px] mt-1 text-center truncate w-full tracking-tight">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
