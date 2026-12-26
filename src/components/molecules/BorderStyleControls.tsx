import React from 'react';
import type { NodeBorderStyle } from '../../types/mindmap';
import { ColorPicker } from '../atoms/ColorPicker';
import { SliderInput } from '../atoms/SliderInput';
import { LineStyleSelector } from './LineStyleSelector';

export interface BorderStyleValues {
  borderStyle?: NodeBorderStyle;
  borderDash?: NodeBorderStyle;
  borderColor?: string;
  borderWidth?: number;
  borderDashLength?: number;
  borderDashSpace?: number;
  borderDotShape?: 'circle' | 'square' | 'diamond';
  borderDotSpacing?: number;
  borderGap?: number;
  borderColorInner?: string;
  borderColorOuter?: string;
  borderZigzagHeight?: number;
  borderZigzagFreq?: number;
  borderWaveHeight?: number;
  borderWaveWidth?: number;
}

export interface BorderStyleControlsProps {
  values: BorderStyleValues;
  defaultStyle?: NodeBorderStyle;
  defaultColor?: string;
  defaultWidth?: number;
  maxWidth?: number;
  accent?: 'amber' | 'blue';
  onChange: (updates: Partial<BorderStyleValues>) => void;
}

/**
 * Molécula compartida de controles de borde y contorno:
 * selector de 6 estilos de línea + controles contextuales (Guiones, Puntos, Doble, Zigzag, Ondulado)
 * + color y grosor del borde. Usada por Nodos y Nubes.
 */
export const BorderStyleControls: React.FC<BorderStyleControlsProps> = ({
  values,
  defaultStyle = 'solid',
  defaultColor,
  defaultWidth = 2.5,
  maxWidth = 10,
  accent = 'amber',
  onChange,
}) => {
  const activeStyle: NodeBorderStyle = values.borderStyle || values.borderDash || defaultStyle;
  const isDouble = activeStyle === 'double';
  const effectiveWidth = values.borderWidth !== undefined ? values.borderWidth : defaultWidth;

  return (
    <div className="space-y-3.5">
      {/* Estilo de Línea (molécula compartida 3x2) */}
      <LineStyleSelector
        value={activeStyle}
        onChange={(style) => onChange({ borderStyle: style, borderDash: style })}
        accent={accent}
      />

      {/* 1. Modo Guiones: Largo guión y Espacio */}
      {activeStyle === 'dashed' && (
        <div className="grid grid-cols-2 gap-2 pt-1 animate-in fade-in duration-150">
          <SliderInput
            label="Largo guión"
            value={values.borderDashLength !== undefined ? values.borderDashLength : 10}
            min={2}
            max={32}
            step={1}
            unit="px"
            badge={`${values.borderDashLength !== undefined ? values.borderDashLength : 10}px`}
            onChange={(val) => onChange({ borderDashLength: val })}
          />
          <SliderInput
            label="Espacio"
            value={values.borderDashSpace !== undefined ? values.borderDashSpace : 11}
            min={2}
            max={32}
            step={1}
            unit="px"
            badge={`${values.borderDashSpace !== undefined ? values.borderDashSpace : 11}px`}
            onChange={(val) => onChange({ borderDashSpace: val })}
          />
        </div>
      )}

      {/* 2. Modo Puntos: Selector de Forma y Separación */}
      {activeStyle === 'dotted' && (
        <div className="space-y-2.5 pt-1 animate-in fade-in duration-150">
          <div className="flex p-0.5 bg-[var(--sp-bg2)] rounded-lg border border-[var(--sp-border)] text-[11px]">
            {[
              { id: 'circle' as const, label: '● Esfera' },
              { id: 'square' as const, label: '■ Cuadrado' },
              { id: 'diamond' as const, label: '◆ Rombo' },
            ].map((dot) => {
              const isDotSel = (values.borderDotShape || 'circle') === dot.id;
              return (
                <button
                  key={dot.id}
                  type="button"
                  onClick={() => onChange({ borderDotShape: dot.id })}
                  className={`flex-1 py-1 rounded-md text-center font-medium transition-all cursor-pointer ${
                    isDotSel
                      ? accent === 'blue'
                        ? 'bg-[var(--sp-bg)] text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
                        : 'bg-[var(--sp-bg)] text-amber-900 dark:text-amber-300 font-semibold shadow-2xs'
                      : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                  }`}
                >
                  {dot.label}
                </button>
              );
            })}
          </div>

          <SliderInput
            label="Separación"
            value={values.borderDotSpacing !== undefined ? values.borderDotSpacing : 9}
            min={2}
            max={24}
            step={1}
            unit="px"
            badge={`${values.borderDotSpacing !== undefined ? values.borderDotSpacing : 9}px`}
            onChange={(val) => onChange({ borderDotSpacing: val })}
          />
        </div>
      )}

      {/* 3. Modo Doble: Separación, Color Línea Interior y Color Línea Exterior */}
      {isDouble && (
        <div className="space-y-3 pt-1 animate-in fade-in duration-150">
          <SliderInput
            label="Separación"
            value={values.borderGap !== undefined ? values.borderGap : 4}
            min={1}
            max={16}
            step={0.5}
            unit="px"
            badge={`${values.borderGap !== undefined ? values.borderGap : 4}px`}
            onChange={(val) => onChange({ borderGap: val })}
          />

          <ColorPicker
            label="Color Línea Interior"
            value={values.borderColorInner || values.borderColor || defaultColor || '#FACC15'}
            onChange={(c) => onChange({ borderColorInner: c })}
            onClear={() => onChange({ borderColorInner: undefined })}
          />

          <ColorPicker
            label="Color Línea Exterior"
            value={values.borderColorOuter || values.borderColor || defaultColor || '#FACC15'}
            onChange={(c) => onChange({ borderColorOuter: c })}
            onClear={() => onChange({ borderColorOuter: undefined })}
          />
        </div>
      )}

      {/* 4. Modo Zigzag: Altura picos y Frecuencia */}
      {activeStyle === 'zigzag' && (
        <div className="grid grid-cols-2 gap-2 pt-1 animate-in fade-in duration-150">
          <SliderInput
            label="Altura picos"
            value={values.borderZigzagHeight !== undefined ? values.borderZigzagHeight : 9.5}
            min={2}
            max={20}
            step={0.5}
            unit="px"
            badge={`${values.borderZigzagHeight !== undefined ? values.borderZigzagHeight : 9.5}px`}
            onChange={(val) => onChange({ borderZigzagHeight: val })}
          />
          <SliderInput
            label="Frecuencia"
            value={values.borderZigzagFreq !== undefined ? values.borderZigzagFreq : 19}
            min={6}
            max={40}
            step={1}
            unit="px"
            badge={`${values.borderZigzagFreq !== undefined ? values.borderZigzagFreq : 19}px`}
            onChange={(val) => onChange({ borderZigzagFreq: val })}
          />
        </div>
      )}

      {/* 5. Modo Ondulado: Altura ondas y Ancho onda */}
      {activeStyle === 'wavy' && (
        <div className="grid grid-cols-2 gap-2 pt-1 animate-in fade-in duration-150">
          <SliderInput
            label="Altura ondas"
            value={values.borderWaveHeight !== undefined ? values.borderWaveHeight : 10}
            min={2}
            max={20}
            step={0.5}
            unit="px"
            badge={`${values.borderWaveHeight !== undefined ? values.borderWaveHeight : 10}px`}
            onChange={(val) => onChange({ borderWaveHeight: val })}
          />
          <SliderInput
            label="Ancho onda"
            value={values.borderWaveWidth !== undefined ? values.borderWaveWidth : 36}
            min={12}
            max={60}
            step={1}
            unit="px"
            badge={`${values.borderWaveWidth !== undefined ? values.borderWaveWidth : 36}px`}
            onChange={(val) => onChange({ borderWaveWidth: val })}
          />
        </div>
      )}

      {/* Color del Borde (unificado para estilos que no son Doble) */}
      {!isDouble && (
        <ColorPicker
          label="Color del Borde"
          value={values.borderColor}
          defaultColor={defaultColor}
          onChange={(c) => onChange({ borderColor: c })}
          onClear={() => onChange({ borderColor: undefined })}
        />
      )}

      {/* Grosor del borde */}
      <SliderInput
        label="Grosor del borde"
        value={effectiveWidth}
        min={0}
        max={maxWidth}
        step={0.5}
        unit="px"
        badge={`${effectiveWidth}px`}
        onChange={(w) => onChange({ borderWidth: w })}
      />
    </div>
  );
};
