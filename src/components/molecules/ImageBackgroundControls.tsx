import React from 'react';
import type { NodeBgImageMode } from '../../types/mindmap';
import { Upload, Trash2 } from 'lucide-react';

export interface ImageBackgroundControlsProps {
  imageUrl?: string;
  imageMode?: NodeBgImageMode;
  previewAlt?: string;
  onChangeUrl: (url: string | undefined) => void;
  onUploadDataUrl: (dataUrl: string) => void;
  onChangeMode: (mode: NodeBgImageMode) => void;
}

const IMAGE_MODES: { id: NodeBgImageMode; label: string; desc: string }[] = [
  { id: 'cover', label: 'Cubrir', desc: 'Expandir' },
  { id: 'contain', label: 'Contener', desc: 'Completa' },
  { id: 'tile', label: 'Repetir', desc: 'Mosaico' },
];

/**
 * Molécula compartida para imagen de fondo: URL, botón explorar local,
 * eliminar, vista previa miniatura y modo de ajuste (Cubrir / Contener / Mosaico).
 * Usada por Nodos y Nubes.
 */
export const ImageBackgroundControls: React.FC<ImageBackgroundControlsProps> = ({
  imageUrl,
  imageMode = 'cover',
  previewAlt = 'Fondo',
  onChangeUrl,
  onUploadDataUrl,
  onChangeMode,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          placeholder="URL de imagen (https://...)"
          value={imageUrl || ''}
          onChange={(e) => onChangeUrl(e.target.value)}
          className="flex-1 min-w-0 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg p-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 shadow-2xs"
        />

        {/* Botón Explorar Archivo Local */}
        <label
          title="Examinar e insertar imagen local"
          className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:text-blue-300 rounded-lg transition-colors border border-blue-200/80 dark:border-blue-800/80 shrink-0 cursor-pointer shadow-2xs flex items-center justify-center"
        >
          <Upload className="w-4 h-4" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                  const result = ev.target?.result as string;
                  if (result) {
                    onUploadDataUrl(result);
                  }
                };
                reader.readAsDataURL(file);
              }
              e.target.value = '';
            }}
          />
        </label>

        {/* Botón Eliminar Imagen de Fondo */}
        {imageUrl && (
          <button
            type="button"
            onClick={() => onChangeUrl(undefined)}
            title="Eliminar imagen de fondo"
            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/60 dark:hover:bg-red-900/60 dark:text-red-300 rounded-lg transition-colors border border-red-200/80 dark:border-red-800/80 shrink-0 cursor-pointer shadow-2xs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Vista previa miniatura si existe imagen */}
      {imageUrl && (
        <div className="relative rounded-lg overflow-hidden border border-[var(--sp-border)] h-24 bg-[var(--sp-bg2)] flex items-center justify-center">
          <img
            src={imageUrl}
            alt={previewAlt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20 pointer-events-none" />
          <span className="absolute bottom-1 right-2 text-[10px] text-white font-medium bg-black/60 px-1.5 py-0.5 rounded shadow">
            Vista previa
          </span>
        </div>
      )}

      <span className="text-[11px] font-semibold text-[var(--sp-muted)] block">Modo de Ajuste</span>
      <div className="grid grid-cols-3 gap-1.5">
        {IMAGE_MODES.map((opt) => {
          const isSelected = imageMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMode(opt.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer select-none ${
                isSelected
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
                  : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              <span className="text-xs font-semibold">{opt.desc}</span>
              <span className="text-[10px] mt-0.5 text-center truncate w-full">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
