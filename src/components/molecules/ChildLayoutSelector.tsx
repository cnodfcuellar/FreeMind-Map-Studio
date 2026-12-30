import React from 'react';
import type { LayoutType, NodeChildLayout, NodeChildLayoutFlow } from '../../types/mindmap';
import { RotateCcw } from 'lucide-react';

export interface ChildLayoutSelectorProps {
  value?: NodeChildLayout;
  inheritedLabel?: string;
  mode?: 'branch' | 'global';
  onChange: (next: NodeChildLayout | undefined) => void;
}

interface DirectionDef {
  flow: NodeChildLayoutFlow;
  label: string;
  icon: React.ReactNode;
}

const MiniNode: React.FC<{ x: number; y: number; w?: number; h?: number; fill?: boolean }> = ({
  x,
  y,
  w = 8,
  h = 4.5,
  fill = false,
}) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={1.2}
    fill={fill ? '#2563eb' : '#ffffff'}
    stroke="#2563eb"
    strokeWidth={fill ? 0 : 1.15}
  />
);

const DIRECTION_OPTIONS: DirectionDef[] = [
  {
    flow: 'left',
    label: 'Izquierda',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M20 11 L11 5.5 M20 11 L11 11 M20 11 L11 16.5" stroke="#60a5fa" strokeWidth="1.2" />
        <MiniNode x={20} y={8.75} fill />
        <MiniNode x={3} y={3.25} />
        <MiniNode x={3} y={8.75} />
        <MiniNode x={3} y={14.25} />
      </svg>
    ),
  },
  {
    flow: 'right',
    label: 'Derecha',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M12 11 L21 5.5 M12 11 L21 11 M12 11 L21 16.5" stroke="#60a5fa" strokeWidth="1.2" />
        <MiniNode x={4} y={8.75} fill />
        <MiniNode x={21} y={3.25} />
        <MiniNode x={21} y={8.75} />
        <MiniNode x={21} y={14.25} />
      </svg>
    ),
  },
  {
    flow: 'both',
    label: 'Ambos ↔',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M12 11 L8 6.5 M12 11 L8 15.5 M20 11 L24 6.5 M20 11 L24 15.5" stroke="#60a5fa" strokeWidth="1.15" />
        <MiniNode x={12} y={8.75} fill />
        <MiniNode x={2} y={4.25} w={6.5} />
        <MiniNode x={2} y={13.25} w={6.5} />
        <MiniNode x={23.5} y={4.25} w={6.5} />
        <MiniNode x={23.5} y={13.25} w={6.5} />
      </svg>
    ),
  },
  {
    flow: 'both-vertical',
    label: 'Ambos ↕',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M16 9 L10 5.5 M16 9 L22 5.5 M16 13 L10 16.5 M16 13 L22 16.5" stroke="#60a5fa" strokeWidth="1.15" />
        <MiniNode x={12} y={8.75} fill />
        <MiniNode x={5.5} y={2} w={7.5} h={4} />
        <MiniNode x={19} y={2} w={7.5} h={4} />
        <MiniNode x={5.5} y={16} w={7.5} h={4} />
        <MiniNode x={19} y={16} w={7.5} h={4} />
      </svg>
    ),
  },
  {
    flow: 'up',
    label: 'Arriba ↑',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M16 15 L6 7.5 M16 15 L16 7.5 M16 15 L26 7.5" stroke="#60a5fa" strokeWidth="1.2" />
        <MiniNode x={12} y={15} fill />
        <MiniNode x={2} y={3} w={7.5} />
        <MiniNode x={12.25} y={3} w={7.5} />
        <MiniNode x={22.5} y={3} w={7.5} />
      </svg>
    ),
  },
  {
    flow: 'down',
    label: 'Abajo ↓',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M16 7 L6 14.5 M16 7 L16 14.5 M16 7 L26 14.5" stroke="#60a5fa" strokeWidth="1.2" />
        <MiniNode x={12} y={2.5} fill />
        <MiniNode x={2} y={14.5} w={7.5} />
        <MiniNode x={12.25} y={14.5} w={7.5} />
        <MiniNode x={22.5} y={14.5} w={7.5} />
      </svg>
    ),
  },
  {
    flow: 'tree-up',
    label: 'Árbol ↑',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M8 15 L8 4.5 L14 4.5 M8 10.25 L14 10.25" fill="none" stroke="#60a5fa" strokeWidth="1.25" />
        <MiniNode x={4} y={15} w={10} fill />
        <MiniNode x={14} y={2.25} w={12} />
        <MiniNode x={14} y={8} w={12} />
      </svg>
    ),
  },
  {
    flow: 'tree-down',
    label: 'Árbol ↓',
    icon: (
      <svg viewBox="0 0 32 22" className="w-8 h-5.5">
        <path d="M8 7 L8 17.5 L14 17.5 M8 11.75 L14 11.75" fill="none" stroke="#60a5fa" strokeWidth="1.25" />
        <MiniNode x={4} y={2.5} w={10} fill />
        <MiniNode x={14} y={9.5} w={12} />
        <MiniNode x={14} y={15.25} w={12} />
      </svg>
    ),
  },
];

export function formatGlobalLayoutLabel(layout?: LayoutType): string {
  switch (layout) {
    case 'right':
      return 'Derecha';
    case 'left':
      return 'Izquierda';
    case 'top':
      return 'Arriba';
    case 'bottom':
      return 'Abajo';
    case 'balanced-horizontal':
      return 'Ambos ↕';
    case 'tree-down':
      return 'Árbol ↓';
    case 'radial':
      return 'Radial';
    case 'circular':
      return 'Circular';
    default:
      return 'Ambos ↔';
  }
}

export function layoutTypeToChildLayout(layout?: LayoutType): NodeChildLayout | undefined {
  switch (layout) {
    case 'radial':
    case 'circular':
      return undefined;
    case 'right':
      return { flow: 'right', align: 'center', columns: 1 };
    case 'left':
      return { flow: 'left', align: 'center', columns: 1 };
    case 'top':
      return { flow: 'up', align: 'center', columns: 1 };
    case 'bottom':
      return { flow: 'down', align: 'center', columns: 1 };
    case 'balanced-horizontal':
      return { flow: 'both-vertical', align: 'center', columns: 1 };
    case 'tree-down':
      return { flow: 'tree-down', align: 'start', columns: 1 };
    default:
      return { flow: 'both', align: 'center', columns: 1 };
  }
}

export const ChildLayoutSelector: React.FC<ChildLayoutSelectorProps> = ({
  value,
  inheritedLabel,
  mode = 'branch',
  onChange,
}) => {
  const isBranch = mode === 'branch';
  const activeFlow = value?.flow;
  const activeAlign: 'start' | 'center' | 'end' =
    value?.align || (activeFlow === 'tree-down' || activeFlow === 'tree-up' ? 'start' : 'center');
  const activeColumns: 1 | 2 = value?.columns === 2 ? 2 : 1;

  const supportsAlign = Boolean(activeFlow && activeFlow !== 'tree-down' && activeFlow !== 'tree-up');
  const supportsColumns = Boolean(
    activeFlow === 'left' || activeFlow === 'right' || activeFlow === 'up' || activeFlow === 'down'
  );

  const handleFlowClick = (flow: NodeChildLayoutFlow) => {
    const isTree = flow === 'tree-down' || flow === 'tree-up';
    const nextAlign: 'start' | 'center' | 'end' = isTree ? 'start' : value?.align || 'center';
    const allowCols = flow === 'left' || flow === 'right' || flow === 'up' || flow === 'down';
    onChange({
      flow,
      align: nextAlign,
      columns: allowCols ? activeColumns : 1,
    });
  };

  const handleAlignClick = (align: 'start' | 'center' | 'end') => {
    if (!activeFlow) return;
    onChange({
      flow: activeFlow,
      align,
      columns: supportsColumns ? activeColumns : 1,
    });
  };

  const handleColumnsClick = (columns: 1 | 2) => {
    if (!activeFlow) return;
    onChange({
      flow: activeFlow,
      align: activeAlign,
      columns,
    });
  };

  return (
    <div className="space-y-3">
      {/* Header row (Branch mode shows inheritance & reset) */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[var(--sp-text)]">
          {isBranch ? 'Dirección de esta rama' : 'Dirección del mapa'}
        </span>
        {isBranch && (
          !value ? (
            <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)]">
              Hereda{inheritedLabel ? `: ${inheritedLabel}` : ''}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              title="Restablecer para heredar del padre o mapa global"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" /> Heredar
            </button>
          )
        )}
      </div>

      {/* 1. Direction Grid (4 x 2 large icons) */}
      <div className="grid grid-cols-4 gap-1.5">
        {DIRECTION_OPTIONS.map((opt) => {
          const active = activeFlow === opt.flow;
          return (
            <button
              key={opt.flow}
              type="button"
              title={opt.label}
              onClick={() => handleFlowClick(opt.flow)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold ring-1 ring-blue-500 shadow-2xs'
                  : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              {opt.icon}
              <span className="text-[9.5px] leading-tight mt-1 truncate w-full text-center">
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. Alignment Modifier (only when flow supports alignment) */}
      {supportsAlign && (
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-[var(--sp-muted)] block">
            Alineación del padre
          </span>
          <div className="grid grid-cols-3 p-0.5 rounded-xl bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[10.5px] font-semibold">
            {(
              [
                { id: 'start', label: 'Inicio' },
                { id: 'center', label: 'Centro' },
                { id: 'end', label: 'Fin' },
              ] as const
            ).map((opt) => {
              const active = activeAlign === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAlignClick(opt.id)}
                  className={`py-1 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--sp-input)] text-blue-600 dark:text-blue-400 border border-blue-500/70 shadow-2xs'
                      : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Density Modifier: Simple vs Double (when flow supports 2 rows/cols) */}
      {supportsColumns && (
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-[var(--sp-muted)] block">
            Densidad (filas / columnas)
          </span>
          <div className="grid grid-cols-2 p-0.5 rounded-xl bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[10.5px] font-semibold">
            {(
              [
                { id: 1, label: 'Simple (1×)' },
                { id: 2, label: 'Doble (2×)' },
              ] as const
            ).map((opt) => {
              const active = activeColumns === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleColumnsClick(opt.id)}
                  className={`py-1 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--sp-input)] text-blue-600 dark:text-blue-400 border border-blue-500/70 shadow-2xs'
                      : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
