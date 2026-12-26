import React from 'react';
import { Cloud, RotateCcw } from 'lucide-react';
import type { NodeCloud } from '../../types/mindmap';
import { SliderInput } from '../atoms/SliderInput';

export interface CloudQualitiesControlProps {
  cloud: NodeCloud;
  onUpdateCloud: (updates: Partial<NodeCloud>) => void;
}

const STYLE_PRESETS: {
  id: 'classic' | 'organic' | 'soft';
  label: string;
  arcSize: number;
  puffiness: number;
}[] = [
  { id: 'classic', label: 'Clásica', arcSize: 36, puffiness: 0.28 },
  { id: 'organic', label: 'Orgánica', arcSize: 40, puffiness: 0.36 },
  { id: 'soft', label: 'Suave', arcSize: 72, puffiness: 0.16 },
];

export const CloudQualitiesControl: React.FC<CloudQualitiesControlProps> = ({
  cloud,
  onUpdateCloud,
}) => {
  const fit = cloud.cloudFit || 'box';
  const style = cloud.cloudStyle || 'classic';
  const arcSize = cloud.cloudArcSize ?? (style === 'soft' ? 72 : style === 'organic' ? 40 : 36);
  const puffinessPct = Math.round(
    (cloud.cloudPuffiness ?? (style === 'soft' ? 0.16 : style === 'organic' ? 0.36 : 0.28)) * 100
  );

  return (
    <div className="pt-2.5 border-t border-[var(--sp-border)] space-y-3">
      {/* 1. Envolvente: Caja vs Ceñida a nodos */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-[var(--sp-muted)] block">
          Envolvente
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'box' as const, label: 'Caja rectangular' },
            { id: 'hull' as const, label: 'Ceñida a nodos' },
          ].map((opt) => {
            const isSelected = fit === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateCloud({ cloudFit: opt.id })}
                className={`py-1.5 px-2 rounded-xl border text-[10.5px] font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                    : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Estilo de festoneado + Variar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[var(--sp-muted)] flex items-center gap-1.5">
            <Cloud className="w-3.5 h-3.5 text-indigo-500" />
            Estilo de Nube
          </span>
          {style === 'organic' && (
            <button
              type="button"
              onClick={() => onUpdateCloud({ cloudSeed: (cloud.cloudSeed ?? 0) + 1 })}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-indigo-400/60 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold cursor-pointer transition-colors"
              title="Generar otra variación orgánica"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              Variar
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {STYLE_PRESETS.map((preset) => {
            const isSelected = style === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onUpdateCloud({
                    cloudStyle: preset.id,
                    cloudArcSize: preset.arcSize,
                    cloudPuffiness: preset.puffiness,
                  })
                }
                className={`py-1.5 px-1 rounded-xl border text-[10.5px] font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                    : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Sliders de tamaño de arco y esponjosidad */}
      <div className="space-y-2.5">
        <SliderInput
          label="Tamaño de arco"
          value={arcSize}
          min={20}
          max={90}
          step={2}
          unit="px"
          badge={`${arcSize} px`}
          onChange={(val) => onUpdateCloud({ cloudArcSize: val })}
        />

        <SliderInput
          label="Esponjosidad"
          value={puffinessPct}
          min={10}
          max={55}
          step={1}
          unit="%"
          badge={`${puffinessPct} %`}
          onChange={(val) => onUpdateCloud({ cloudPuffiness: val / 100 })}
        />
      </div>
    </div>
  );
};
