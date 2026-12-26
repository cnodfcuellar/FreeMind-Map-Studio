import React from 'react';
import type { MindNode } from '../../../../types/mindmap';
import { CollapsibleSection } from '../../../atoms/CollapsibleSection';
import { ColorPicker } from '../../../atoms/ColorPicker';
import { SliderInput } from '../../../atoms/SliderInput';
import { Switch } from '../../../atoms/Switch';
import { BorderStyleControls } from '../../../molecules/BorderStyleControls';
import { Sparkles } from 'lucide-react';

export interface NodeBorderSectionProps {
  selectedNode: MindNode;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const NodeBorderSection: React.FC<NodeBorderSectionProps> = ({
  selectedNode,
  onUpdateNode,
  isOpen,
  onToggle,
}) => {
  return (
    <CollapsibleSection
      title="Bordes y Contorno"
      subtitle="Grosor, color y estilo de línea"
      isOpen={isOpen}
      onToggle={onToggle}
      icon={<Sparkles className="w-3.5 h-3.5" />}
      badge={
        selectedNode.borderColor ? (
          <span
            className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
            style={{ backgroundColor: selectedNode.borderColor }}
            title={`Borde: ${selectedNode.borderColor}`}
          />
        ) : undefined
      }
    >
      <div className="space-y-3.5">
        <BorderStyleControls
          values={selectedNode}
          defaultStyle="solid"
          defaultWidth={2.5}
          maxWidth={10}
          accent="amber"
          onChange={(updates) => onUpdateNode(selectedNode.id, updates)}
        />

        {/* Sombra del Contorno / Tarjeta del Nodo */}
        <div className="pt-3 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-700 block">Sombra del Contorno</span>
              <span className="text-[10px] text-slate-500 block">Relieve y elevación de la tarjeta</span>
            </div>
            <Switch
              checked={Boolean(selectedNode.nodeShadow)}
              onChange={(val) => onUpdateNode(selectedNode.id, { nodeShadow: val })}
            />
          </div>

          {selectedNode.nodeShadow && (
            <div className="space-y-3 pt-1">
              {/* 4 Presets Rápidos */}
              <div>
                <span className="text-[10px] font-medium text-slate-600 block mb-1.5">Presets Rápidos</span>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { id: 'soft' as const, label: 'Suave' },
                    { id: 'medium' as const, label: 'Media' },
                    { id: 'deep' as const, label: '3D' },
                    { id: 'glow' as const, label: 'Glow' },
                  ].map((preset) => {
                    const isCur = (selectedNode.nodeShadowPreset || 'soft') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          let blur = 8;
                          let offsetY = 3;
                          let color = 'rgba(0,0,0,0.12)';
                          if (preset.id === 'medium') {
                            blur = 14;
                            offsetY = 6;
                            color = 'rgba(0,0,0,0.22)';
                          } else if (preset.id === 'deep') {
                            blur = 24;
                            offsetY = 10;
                            color = 'rgba(0,0,0,0.35)';
                          } else if (preset.id === 'glow') {
                            blur = 16;
                            offsetY = 0;
                            color = '#38bdf8';
                          }
                          onUpdateNode(selectedNode.id, {
                            nodeShadowPreset: preset.id,
                            nodeShadowBlur: blur,
                            nodeShadowOffsetY: offsetY,
                            nodeShadowColor: color,
                          });
                        }}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                          isCur
                            ? 'border-blue-600 dark:border-blue-400 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 shadow-2xs'
                            : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slider de Desenfoque */}
              <SliderInput
                label="Desenfoque (Blur)"
                value={
                  selectedNode.nodeShadowBlur ??
                  (selectedNode.nodeShadowPreset === 'deep'
                    ? 24
                    : selectedNode.nodeShadowPreset === 'medium'
                    ? 14
                    : selectedNode.nodeShadowPreset === 'glow'
                    ? 16
                    : 8)
                }
                min={1}
                max={40}
                unit="px"
                onChange={(blur) => onUpdateNode(selectedNode.id, { nodeShadowBlur: blur })}
              />

              {/* Slider de Desplazamiento Y */}
              <SliderInput
                label="Desplazamiento Vertical (Y)"
                value={
                  selectedNode.nodeShadowOffsetY ??
                  (selectedNode.nodeShadowPreset === 'deep'
                    ? 10
                    : selectedNode.nodeShadowPreset === 'medium'
                    ? 6
                    : selectedNode.nodeShadowPreset === 'glow'
                    ? 0
                    : 3)
                }
                min={0}
                max={30}
                unit="px"
                onChange={(y) => onUpdateNode(selectedNode.id, { nodeShadowOffsetY: y })}
              />

              {/* Selector de Color de Sombra */}
              <ColorPicker
                label="Color de Sombra"
                value={selectedNode.nodeShadowColor}
                onChange={(color) => onUpdateNode(selectedNode.id, { nodeShadowColor: color })}
                onClear={() => onUpdateNode(selectedNode.id, { nodeShadowColor: undefined })}
              />
            </div>
          )}
        </div>
      </div>
    </CollapsibleSection>
  );
};
