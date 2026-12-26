import React from 'react';
import { Type } from 'lucide-react';
import { SliderInput } from '../atoms/SliderInput';

export interface PresentationTypographyControlsProps {
  titleSize: number;
  bodySize: number;
  notesSize: number;
  defaultTitleSize?: number;
  defaultBodySize?: number;
  defaultNotesSize?: number;
  onChangeTitleSize: (px: number) => void;
  onChangeBodySize: (px: number) => void;
  onChangeNotesSize: (px: number) => void;
}

/**
 * Molécula compartida de tamaños tipográficos globales (Título, Cuerpo y Notas)
 * para los modos de presentación Clásico y Elaborado (Prezi).
 */
export const PresentationTypographyControls: React.FC<PresentationTypographyControlsProps> = ({
  titleSize,
  bodySize,
  notesSize,
  defaultTitleSize = 28,
  defaultBodySize = 15,
  defaultNotesSize = 14,
  onChangeTitleSize,
  onChangeBodySize,
  onChangeNotesSize,
}) => {
  return (
    <div className="space-y-3">
      <label className="text-xs font-bold flex items-center gap-1.5 text-[var(--sp-text)]">
        <Type className="w-3.5 h-3.5 text-blue-500" />
        <span>Tamaños de Texto Globales</span>
      </label>

      <SliderInput
        label="Tamaño de Título"
        value={titleSize}
        min={18}
        max={68}
        step={2}
        unit="px"
        onChange={onChangeTitleSize}
        onReset={() => onChangeTitleSize(defaultTitleSize)}
      />

      <SliderInput
        label="Tamaño de Cuerpo"
        value={bodySize}
        min={12}
        max={36}
        step={1}
        unit="px"
        onChange={onChangeBodySize}
        onReset={() => onChangeBodySize(defaultBodySize)}
      />

      <SliderInput
        label="Tamaño de Notas"
        value={notesSize}
        min={11}
        max={32}
        step={1}
        unit="px"
        onChange={onChangeNotesSize}
        onReset={() => onChangeNotesSize(defaultNotesSize)}
      />
    </div>
  );
};
