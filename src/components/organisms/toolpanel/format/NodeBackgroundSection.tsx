import React from 'react';
import {
  MindNode,
  NodeBackgroundType,
  NodeGradientDirection,
  NodePatternStyle,
  NodeBgImageMode,
} from '../../../../types/mindmap';
import { CollapsibleSection } from '../../../atoms/CollapsibleSection';
import { ColorPicker } from '../../../atoms/ColorPicker';
import { SliderInput } from '../../../atoms/SliderInput';
import { BackgroundModeSelector } from '../../../molecules/BackgroundModeSelector';
import { PatternControls, PATTERN_OPTIONS } from '../../../molecules/PatternControls';
export { PATTERN_OPTIONS };
import {
  Paintbrush,
  Sparkles,
  Layers,
  ArrowRight,
  ArrowDown,
  ArrowDownRight,
  Disc,
  Upload,
  Trash2,
} from 'lucide-react';

export interface NodeBackgroundSectionProps {
  selectedNode: MindNode;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const NodeBackgroundSection: React.FC<NodeBackgroundSectionProps> = ({
  selectedNode,
  onUpdateNode,
  isOpen,
  onToggle,
}) => {
  const bgType: NodeBackgroundType = selectedNode.bgType || (selectedNode.bgImageUrl ? 'image' : 'color');

  return (
    <CollapsibleSection
      title="Fondo y Relleno"
      subtitle="Color, degradado, trama o imagen"
      isOpen={isOpen}
      onToggle={onToggle}
      icon={<Paintbrush className="w-3.5 h-3.5" />}
      badge={
        selectedNode.color ? (
          <span
            className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
            style={{ backgroundColor: selectedNode.color }}
            title={`Fondo: ${selectedNode.color}`}
          />
        ) : undefined
      }
    >
      <div className="space-y-3">
        {/* Selector visual de tipo de fondo (molécula compartida) */}
        <BackgroundModeSelector
          value={bgType}
          onChange={(mode) => onUpdateNode(selectedNode.id, { bgType: mode })}
        />

        {bgType === 'color' && (
          <ColorPicker
            label="Color de Fondo"
            value={selectedNode.color}
            onChange={(color) => onUpdateNode(selectedNode.id, { color, bgType: 'color' })}
            onClear={() => onUpdateNode(selectedNode.id, { color: undefined, bgType: undefined })}
          />
        )}

        {bgType === 'gradient' && (
          <div className="space-y-2.5">
            <ColorPicker
              label="Color Inicial"
              value={selectedNode.gradientColor1 || '#3b82f6'}
              onChange={(c) => onUpdateNode(selectedNode.id, { gradientColor1: c })}
            />
            <ColorPicker
              label="Color Final"
              value={selectedNode.gradientColor2 || '#1d4ed8'}
              onChange={(c) => onUpdateNode(selectedNode.id, { gradientColor2: c })}
            />
            <span className="text-[11px] font-semibold text-[var(--sp-muted)] block">Dirección del Degradado</span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'to-r' as NodeGradientDirection, label: 'Horizontal', icon: <ArrowRight className="w-3.5 h-3.5" /> },
                { id: 'to-b' as NodeGradientDirection, label: 'Vertical', icon: <ArrowDown className="w-3.5 h-3.5" /> },
                { id: 'to-br' as NodeGradientDirection, label: 'Diagonal', icon: <ArrowDownRight className="w-3.5 h-3.5" /> },
                { id: 'radial' as NodeGradientDirection, label: 'Radial', icon: <Disc className="w-3.5 h-3.5" /> },
              ].map((opt) => {
                const isSelected = (selectedNode.gradientDirection || 'to-r') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateNode(selectedNode.id, { gradientDirection: opt.id })}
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
        )}

        {bgType === 'pattern' && (
          <PatternControls
            pattern={selectedNode.nodePattern}
            baseColor={selectedNode.color}
            patternColor={selectedNode.nodePatternColor}
            patternSize={selectedNode.nodePatternSize}
            patternOpacity={selectedNode.nodePatternOpacity}
            onChangePattern={(nodePattern) => onUpdateNode(selectedNode.id, { nodePattern })}
            onChangeBaseColor={(color) => onUpdateNode(selectedNode.id, { color })}
            onChangePatternColor={(nodePatternColor) => onUpdateNode(selectedNode.id, { nodePatternColor })}
            onChangePatternSize={(nodePatternSize) => onUpdateNode(selectedNode.id, { nodePatternSize })}
            onChangePatternOpacity={(nodePatternOpacity) => onUpdateNode(selectedNode.id, { nodePatternOpacity })}
          />
        )}

        {bgType === 'image' && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="URL de imagen (https://...)"
                value={selectedNode.bgImageUrl || ''}
                onChange={(e) => onUpdateNode(selectedNode.id, { bgImageUrl: e.target.value })}
                className="flex-1 min-w-0 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg p-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 shadow-2xs"
              />
              
              {/* Botón Explorar Archivo Local */}
              <label
                title="Examinar e insertar imagen local"
                className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors border border-blue-200/80 shrink-0 cursor-pointer shadow-2xs flex items-center justify-center"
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
                          onUpdateNode(selectedNode.id, { bgImageUrl: result, bgType: 'image' });
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              {/* Botón Eliminar Imagen de Fondo */}
              {selectedNode.bgImageUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateNode(selectedNode.id, { bgImageUrl: undefined })}
                  title="Eliminar imagen de fondo"
                  className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors border border-red-200/80 shrink-0 cursor-pointer shadow-2xs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Vista previa miniatura si existe imagen */}
            {selectedNode.bgImageUrl && (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 h-24 bg-slate-100 flex items-center justify-center">
                <img
                  src={selectedNode.bgImageUrl}
                  alt="Fondo del nodo"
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
              {[
                { id: 'cover' as NodeBgImageMode, label: 'Cubrir', desc: 'Expandir' },
                { id: 'contain' as NodeBgImageMode, label: 'Contener', desc: 'Completa' },
                { id: 'tile' as NodeBgImageMode, label: 'Repetir', desc: 'Mosaico' },
              ].map((opt) => {
                const isSelected = (selectedNode.bgImageMode || 'cover') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateNode(selectedNode.id, { bgImageMode: opt.id })}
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
        )}
      </div>
    </CollapsibleSection>
  );
};
