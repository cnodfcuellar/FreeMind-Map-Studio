import React from 'react';
import type { MindNode, BubbleTailSide } from '../../types/mindmap';
import { SliderInput } from '../atoms/SliderInput';
import {
  MessageSquare,
  SlidersHorizontal,
  ChevronDown,
  Crosshair,
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  Triangle,
  MessageCircle,
  Cloud,
} from 'lucide-react';

export interface BubbleTailControlProps {
  node: MindNode;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
}

export const BubbleTailControl: React.FC<BubbleTailControlProps> = ({
  node,
  onUpdateNode,
}) => {
  const [showAdvancedTail, setShowAdvancedTail] = React.useState(false);

  return (
    <div className="pt-2.5 border-t border-[var(--sp-border)] space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-[var(--sp-text)] flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
          Estilo de Bocadillo
        </span>
        <span className="text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-700/60 px-2 py-0.5 rounded-full">
          1 Clic
        </span>
      </div>

      {/* 3 Presets Rápidos en 1 Fila */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          {
            id: 'classic',
            Icon: Triangle,
            label: 'Clásico',
            sub: 'Recta',
            isActive: (node.tailStyle || 'straight') === 'straight',
            apply: () => onUpdateNode(node.id, { tailLength: 20, tailWidth: 20, tailStyle: 'straight' }),
          },
          {
            id: 'curved',
            Icon: MessageCircle,
            label: 'Cómic',
            sub: 'Curva',
            isActive: node.tailStyle === 'curved',
            apply: () => onUpdateNode(node.id, { tailLength: 26, tailWidth: 24, tailStyle: 'curved' }),
          },
          {
            id: 'thought',
            Icon: Cloud,
            label: 'Pensar',
            sub: 'Nube',
            isActive: node.tailStyle === 'thought',
            apply: () => onUpdateNode(node.id, { tailLength: 36, tailWidth: 22, tailStyle: 'thought' }),
          },
        ].map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={preset.apply}
            className={`py-1.5 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
              preset.isActive
                ? 'border-blue-600 dark:border-blue-400 bg-blue-500/12 dark:bg-blue-500/20 shadow-xs ring-2 ring-blue-500/20'
                : 'border-[var(--sp-border)] bg-[var(--sp-input)] hover:bg-[var(--sp-hover)]'
            }`}
          >
            <div className={`text-[10.5px] font-bold flex items-center gap-1 ${preset.isActive ? 'text-blue-700 dark:text-blue-300' : 'text-[var(--sp-text)]'}`}>
              <preset.Icon className="w-3 h-3 shrink-0" strokeWidth={2} />
              <span>{preset.label}</span>
            </div>
            <div className={`text-[9px] ${preset.isActive ? 'text-blue-600/80 dark:text-blue-300/80' : 'text-[var(--sp-muted)]'}`}>
              {preset.sub}
            </div>
          </button>
        ))}
      </div>

      {/* Orientación Cardinal */}
      <div className="space-y-1">
        <span className="text-[10.5px] font-semibold text-[var(--sp-muted)] block">
          Hacia dónde apunta:
        </span>
        <div className="grid grid-cols-5 gap-1 bg-[var(--sp-bg2)] p-1 rounded-xl border border-[var(--sp-border)]">
          {[
            { id: 'auto' as BubbleTailSide, label: 'Auto', Icon: Crosshair },
            { id: 'bottom' as BubbleTailSide, label: 'Abajo', Icon: ArrowDown },
            { id: 'top' as BubbleTailSide, label: 'Arriba', Icon: ArrowUp },
            { id: 'left' as BubbleTailSide, label: 'Izq', Icon: ArrowLeft },
            { id: 'right' as BubbleTailSide, label: 'Der', Icon: ArrowRight },
          ].map((sideOpt) => {
            const isSelected = (node.tailSide || 'auto') === sideOpt.id;
            return (
              <button
                key={sideOpt.id}
                type="button"
                title={sideOpt.label}
                onClick={() => onUpdateNode(node.id, { tailSide: sideOpt.id })}
                className={`py-1 px-1 rounded-lg text-center transition-all cursor-pointer text-[10px] font-semibold flex flex-col items-center justify-center ${
                  isSelected
                    ? 'bg-[var(--sp-bg)] text-blue-700 dark:text-blue-300 shadow-xs ring-1 ring-[var(--sp-border)]'
                    : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                }`}
              >
                <sideOpt.Icon className="w-3.5 h-3.5" strokeWidth={2} />
                <span className="text-[9px] mt-0.5">{sideOpt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ajustes Avanzados Plegables */}
      <div className="pt-0.5">
        <button
          type="button"
          onClick={() => setShowAdvancedTail(!showAdvancedTail)}
          className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] text-[10px] font-semibold transition-all cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3 text-[var(--sp-muted)]" />
            {showAdvancedTail ? 'Ocultar ajustes milimétricos' : 'Ajustes milimétricos avanzados'}
          </span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showAdvancedTail ? 'rotate-180' : ''}`} />
        </button>

        {showAdvancedTail && (
          <div className="mt-2 p-2.5 bg-[var(--sp-bg2)] rounded-xl border border-[var(--sp-border)] space-y-2.5 animate-in fade-in duration-150">
            <SliderInput
              label="Longitud de punta"
              value={node.tailLength !== undefined ? node.tailLength : 18}
              min={0}
              max={64}
              step={2}
              unit="px"
              badge={`${node.tailLength !== undefined ? node.tailLength : 18}px`}
              onChange={(val) => onUpdateNode(node.id, { tailLength: val })}
              onReset={() => onUpdateNode(node.id, { tailLength: undefined })}
            />

            <SliderInput
              label="Ancho de base"
              value={node.tailWidth !== undefined ? node.tailWidth : 18}
              min={8}
              max={54}
              step={2}
              unit="px"
              badge={`${node.tailWidth !== undefined ? node.tailWidth : 18}px`}
              onChange={(w) => onUpdateNode(node.id, { tailWidth: w })}
              onReset={() => onUpdateNode(node.id, { tailWidth: undefined })}
            />

            <SliderInput
              label="Posición en el borde"
              value={node.tailOffset !== undefined ? node.tailOffset : 50}
              min={15}
              max={85}
              step={5}
              unit="%"
              badge={`${node.tailOffset !== undefined ? node.tailOffset : 50}%`}
              onChange={(off) => onUpdateNode(node.id, { tailOffset: off })}
              onReset={() => onUpdateNode(node.id, { tailOffset: undefined })}
            />
          </div>
        )}
      </div>
    </div>
  );
};
