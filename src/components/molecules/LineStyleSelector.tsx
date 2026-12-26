import React from 'react';
import type { NodeBorderStyle } from '../../types/mindmap';

export interface LineStyleSelectorProps {
  value: NodeBorderStyle;
  onChange: (style: NodeBorderStyle) => void;
  accent?: 'amber' | 'blue';
  label?: string;
}

const LINE_STYLES: { id: NodeBorderStyle; label: string; icon: React.ReactNode }[] = [
  {
    id: 'solid',
    label: 'Sólido',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <line x1="2" y1="6" x2="22" y2="6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'dashed',
    label: 'Guiones',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <line x1="1" y1="6" x2="23" y2="6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
      </svg>
    ),
  },
  {
    id: 'dotted',
    label: 'Puntos',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <circle cx="5" cy="6" r="2" fill="currentColor" />
        <circle cx="12" cy="6" r="2" fill="currentColor" />
        <circle cx="19" cy="6" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'double',
    label: 'Doble',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <line x1="2" y1="3.5" x2="22" y2="3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="2" y1="8.5" x2="22" y2="8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'zigzag',
    label: 'Zigzag',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <path d="M 2 9 L 6 3 L 10 9 L 14 3 L 18 9 L 22 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'wavy',
    label: 'Ondulado',
    icon: (
      <svg width="24" height="12" viewBox="0 0 24 12" className="my-0.5 shrink-0" fill="none">
        <path d="M 2 6 Q 6 1 10 6 T 18 6 T 22 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

export const LineStyleSelector: React.FC<LineStyleSelectorProps> = ({
  value,
  onChange,
  accent = 'amber',
  label = 'Estilo de Línea',
}) => {
  const activeClass =
    accent === 'blue'
      ? 'border-blue-600 dark:border-blue-400 bg-blue-500/12 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs ring-1 ring-blue-500/40'
      : 'border-amber-600 bg-amber-50/90 text-amber-800 font-semibold shadow-2xs ring-1 ring-amber-500/50 dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-300';

  return (
    <div>
      {label && (
        <span className="text-[11px] font-semibold text-[var(--sp-text)] block mb-1.5">
          {label}
        </span>
      )}
      <div className="grid grid-cols-3 gap-1.5">
        {LINE_STYLES.map((item) => {
          const isSelected = value === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer select-none ${
                isSelected
                  ? activeClass
                  : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              {item.icon}
              <span className="text-[10px] mt-0.5 text-center truncate w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
