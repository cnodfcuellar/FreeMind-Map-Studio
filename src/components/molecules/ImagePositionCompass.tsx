import React from 'react';
import type { NodeImageCompassPosition } from '../../types/mindmap';
import { COMPASS_LABELS } from '../../utils/nodeImages';

export interface ImagePositionCompassProps {
  value?: NodeImageCompassPosition;
  onChange: (pos: NodeImageCompassPosition) => void;
  occupiedMap?: Partial<Record<NodeImageCompassPosition, number[]>>;
  label?: string;
}

const COMPASS_GRID: (NodeImageCompassPosition | 'center')[] = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
];

export const ImagePositionCompass: React.FC<ImagePositionCompassProps> = ({
  value,
  onChange,
  occupiedMap,
  label,
}) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-[10px] font-semibold text-[var(--sp-muted)] uppercase tracking-wider">
          {label}
        </span>
      )}
      <div
        className="grid grid-cols-3 gap-1.5"
        role="group"
        aria-label={label || 'Brújula de 8 posiciones'}
      >
        {COMPASS_GRID.map((cell) => {
          if (cell === 'center') {
            return (
              <div
                key="center"
                className="flex flex-col items-center justify-center rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] py-2 px-1 select-none"
              >
                <span className="text-[10px] font-extrabold text-[var(--sp-text)] tracking-wide">
                  NODO
                </span>
                <span className="text-[8.5px] text-[var(--sp-muted)]">Texto</span>
              </div>
            );
          }

          const info = COMPASS_LABELS[cell];
          const isActive = value === cell;
          const occupied = occupiedMap?.[cell] || [];

          return (
            <button
              key={cell}
              type="button"
              data-testid={`compass-${cell}`}
              aria-pressed={isActive}
              onClick={() => onChange(cell)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border py-1.5 px-1 transition-all cursor-pointer select-none ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs font-bold'
                  : occupied.length > 0
                  ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-400/60 hover:bg-blue-500/20 font-semibold'
                  : 'bg-[var(--sp-input)] text-[var(--sp-text)] border-[var(--sp-border)] hover:bg-[var(--sp-hover)] font-medium'
              }`}
            >
              <span className="text-[10.5px] leading-tight whitespace-nowrap">
                {info.symbol} {info.label}
              </span>
              {occupied.length > 0 && (
                <span
                  className={`px-1.5 py-0 rounded-full text-[8.5px] font-bold leading-tight ${
                    isActive
                      ? 'bg-white text-blue-700'
                      : 'bg-blue-600/15 text-blue-700 dark:text-blue-200'
                  }`}
                >
                  {occupied.map((n) => `#${n}`).join(' ')}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
