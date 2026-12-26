import React from 'react';
import { MindNode, CloudShape, NodeGradientDirection, NodeBgImageMode } from '../../../types/mindmap';
import { CollapsibleSection } from '../../atoms/CollapsibleSection';
import { ColorPicker } from '../../atoms/ColorPicker';
import { SliderInput } from '../../atoms/SliderInput';
import { ToggleButtonGroup } from '../../atoms/ToggleButtonGroup';
import { Switch } from '../../atoms/Switch';
import { BorderStyleControls } from '../../molecules/BorderStyleControls';
import { BackgroundModeSelector } from '../../molecules/BackgroundModeSelector';
import { RectangleCornerControl } from '../../molecules/RectangleCornerControl';
import { BubbleTailControl } from '../../molecules/BubbleTailControl';
import { OvalQualitiesControl } from '../../molecules/OvalQualitiesControl';
import { CloudQualitiesControl } from '../../molecules/CloudQualitiesControl';
import { PatternControls } from '../../molecules/PatternControls';
import {
  Cloud,
  Layers,
  Sparkles,
  Paintbrush,
  Square,
  Circle,
  Hexagon,
  Star,
  MessageSquare,
} from 'lucide-react';

interface CloudsTabProps {
  selectedNode: MindNode;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
}

const CLOUD_SHAPES: { id: CloudShape; name: string; title: string; icon: React.ReactNode }[] = [
  { id: 'cloud-scallop', name: 'Nube', title: 'Nube festoneada', icon: <Cloud className="w-4 h-4" /> },
  {
    id: 'rectangle',
    name: 'Rectángulo',
    title: 'Rectángulo (con esquinas configurables)',
    icon: (
      <svg className="w-5 h-4" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="2" width="20" height="12" rx="1.5" />
      </svg>
    ),
  },
  { id: 'bubble', name: 'Burbuja', title: 'Burbuja de diálogo', icon: <MessageSquare className="w-4 h-4" /> },
  {
    id: 'oval',
    name: 'Óvalo',
    title: 'Óvalo / Elipse',
    icon: (
      <svg className="w-5 h-4" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.8">
        <ellipse cx="12" cy="8" rx="10" ry="6" />
      </svg>
    ),
  },
  { id: 'hexagon', name: 'Hexágono', title: 'Hexágono', icon: <Hexagon className="w-4 h-4" /> },
  { id: 'star', name: 'Estrella', title: 'Estrella', icon: <Star className="w-4 h-4" /> },
];

export const CloudsTab: React.FC<CloudsTabProps> = ({ selectedNode, onUpdateNode }) => {
  const isCloudEnabled = Boolean(selectedNode.cloud?.enabled);
  const currentCloud = selectedNode.cloud || {
    enabled: false,
    color: '#3b82f6',
    shape: 'cloud-scallop',
    opacity: 0.08,
    bgType: 'color',
    borderColor: '#3b82f6',
    borderWidth: 1.5,
    borderDash: 'dashed',
    shadow: false,
  };

  const [sectionsOpen, setSectionsOpen] = React.useState<Record<string, boolean>>({
    shape: true,
    fill: false,
    border: false,
  });

  const toggleSection = (s: string) => {
    setSectionsOpen((prev) => ({ ...prev, [s]: !prev[s] }));
  };

  const handleExpandAll = (expand: boolean) => {
    setSectionsOpen({
      shape: expand,
      fill: expand,
      border: expand,
    });
  };

  const handleToggleCloud = () => {
    if (isCloudEnabled) {
      onUpdateNode(selectedNode.id, { cloud: undefined });
    } else {
      onUpdateNode(selectedNode.id, {
        cloud: {
          enabled: true,
          color: '#3b82f6',
          shape: 'cloud-scallop',
          opacity: 0.08,
          bgType: 'color',
          borderColor: '#3b82f6',
          borderWidth: 1.5,
          borderDash: 'dashed',
          shadow: false,
        },
      });
    }
  };

  const updateCloudProps = (updates: Partial<typeof currentCloud>) => {
    onUpdateNode(selectedNode.id, {
      cloud: {
        ...currentCloud,
        enabled: true,
        ...updates,
      },
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Interruptor maestro de nube */}
      <div className="flex items-center justify-between p-3 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl shadow-2xs">
        <div className="flex items-center gap-2">
          <Cloud className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <div>
            <span className="font-semibold text-xs text-blue-900 dark:text-blue-200 block">Nube de Agrupación</span>
            <span className="text-[10px] text-blue-600 dark:text-blue-300/80 font-normal">
              Envuelve visualmente este nodo y sus descendientes
            </span>
          </div>
        </div>
        <Switch
          checked={isCloudEnabled}
          onChange={handleToggleCloud}
        />
      </div>

      {isCloudEnabled && (
        <div className="space-y-3 animate-in fade-in duration-150">
          {/* Barra superior de plegar / desplegar */}
          <div className="flex items-center justify-between pb-0.5">
            <span className="text-[10.5px] font-bold text-[var(--sp-muted)] uppercase tracking-wider">
              Formato de la Nube
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleExpandAll(true)}
                className="text-[10.5px] text-blue-600 hover:text-blue-800 font-semibold hover:underline cursor-pointer"
              >
                Desplegar todo
              </button>
              <span className="text-slate-300 text-[10px]">|</span>
              <button
                type="button"
                onClick={() => handleExpandAll(false)}
                className="text-[10.5px] text-slate-500 hover:text-slate-700 font-medium hover:underline cursor-pointer"
              >
                Plegar todo
              </button>
            </div>
          </div>

          {/* 1. Forma y Dimensiones de la Nube */}
          <CollapsibleSection
            title="Forma y Márgenes"
            subtitle="Geometría y tamaño de envolvente"
            isOpen={sectionsOpen.shape}
            onToggle={() => toggleSection('shape')}
            icon={<Square className="w-3.5 h-3.5" />}
          >
            <div className="grid grid-cols-3 gap-1.5">
              {CLOUD_SHAPES.map((s) => {
                const rawShape = currentCloud.shape || 'cloud-scallop';
                const normalizedShape =
                  rawShape === 'round-rectangle' || rawShape === 'arc' ? 'rectangle' : rawShape;
                const isSelected = normalizedShape === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    title={s.title}
                    onClick={() => updateCloudProps({ shape: s.id })}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer select-none ${
                      isSelected
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-500/12 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
                        : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                    }`}
                  >
                    {s.icon}
                    <span className="text-[10px] mt-1 text-center leading-tight">{s.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Cualidades reutilizadas directamente de las moléculas de Nodos */}
            {(() => {
              const rawShape = currentCloud.shape || 'cloud-scallop';
              const normalizedShape =
                rawShape === 'round-rectangle' || rawShape === 'arc' ? 'rectangle' : rawShape;
              const cloudShapeOpts = currentCloud.shapeOptions || {};
              const virtualCloudNode: MindNode = {
                ...selectedNode,
                shape: normalizedShape === 'cloud-scallop' ? 'bubble' : normalizedShape,
                rectCornerStyle:
                  cloudShapeOpts.rectCornerStyle ??
                  currentCloud.rectCornerStyle ??
                  (rawShape === 'round-rectangle' || rawShape === 'arc' ? 'rounded' : 'sharp'),
                rectRadius:
                  cloudShapeOpts.rectRadius ??
                  currentCloud.rectRadius ??
                  (rawShape === 'round-rectangle' ? 24 : rawShape === 'arc' ? 36 : undefined),
                rectPreset: cloudShapeOpts.rectPreset,
                rectCornerTopLeft: cloudShapeOpts.rectCornerTopLeft,
                rectCornerTopRight: cloudShapeOpts.rectCornerTopRight,
                rectCornerBottomRight: cloudShapeOpts.rectCornerBottomRight,
                rectCornerBottomLeft: cloudShapeOpts.rectCornerBottomLeft,
                tailStyle: cloudShapeOpts.tailStyle,
                tailSide: cloudShapeOpts.tailSide,
                tailLength: cloudShapeOpts.tailLength,
                tailWidth: cloudShapeOpts.tailWidth,
                tailOffset: cloudShapeOpts.tailOffset,
                ovalPreset: cloudShapeOpts.ovalPreset,
                ovalRatio: cloudShapeOpts.ovalRatio,
                ovalRotation: cloudShapeOpts.ovalRotation,
                ovalKeepTextHorizontal: cloudShapeOpts.ovalKeepTextHorizontal,
              };

              const handleUpdateCloudShape = (_id: string, updates: Partial<MindNode>) => {
                updateCloudProps({
                  ...(updates.rectCornerStyle !== undefined ? { rectCornerStyle: updates.rectCornerStyle } : {}),
                  ...(updates.rectRadius !== undefined ? { rectRadius: updates.rectRadius } : {}),
                  shapeOptions: {
                    ...cloudShapeOpts,
                    ...updates,
                  },
                });
              };

              if (normalizedShape === 'rectangle') {
                return (
                  <RectangleCornerControl
                    node={virtualCloudNode}
                    onUpdateNode={handleUpdateCloudShape}
                  />
                );
              }
              if (normalizedShape === 'bubble') {
                return (
                  <BubbleTailControl
                    node={virtualCloudNode}
                    onUpdateNode={handleUpdateCloudShape}
                  />
                );
              }
              if (normalizedShape === 'oval') {
                return (
                  <OvalQualitiesControl
                    node={virtualCloudNode}
                    onUpdateNode={handleUpdateCloudShape}
                  />
                );
              }
              if (normalizedShape === 'cloud-scallop') {
                return (
                  <CloudQualitiesControl
                    cloud={currentCloud}
                    onUpdateCloud={updateCloudProps}
                  />
                );
              }
              return null;
            })()}

            <div className="pt-2 border-t border-[var(--sp-border)] space-y-3">
              <SliderInput
                label="Margen Horizontal Extra"
                value={currentCloud.paddingX || 0}
                min={-50}
                max={200}
                step={5}
                unit="px"
                onChange={(px) => updateCloudProps({ paddingX: px })}
                onReset={() => updateCloudProps({ paddingX: undefined })}
              />

              <SliderInput
                label="Margen Vertical Extra"
                value={currentCloud.paddingY || 0}
                min={-50}
                max={200}
                step={5}
                unit="px"
                onChange={(py) => updateCloudProps({ paddingY: py })}
                onReset={() => updateCloudProps({ paddingY: undefined })}
              />
            </div>
          </CollapsibleSection>

          {/* 2. Relleno y Color (5 modos compartidos con Nodos) */}
          <CollapsibleSection
            title="Relleno de la Nube"
            subtitle="Color, degradado, trama o imagen"
            isOpen={sectionsOpen.fill}
            onToggle={() => toggleSection('fill')}
            icon={<Paintbrush className="w-3.5 h-3.5" />}
            badge={
              currentCloud.color ? (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
                  style={{ backgroundColor: currentCloud.color }}
                  title={`Color: ${currentCloud.color}`}
                />
              ) : undefined
            }
          >
            <div className="space-y-3">
              <BackgroundModeSelector
                value={currentCloud.bgType || 'color'}
                onChange={(mode) => updateCloudProps({ bgType: mode })}
              />

              {(currentCloud.bgType || 'color') === 'color' && (
                <ColorPicker
                  label="Color de Nube"
                  value={currentCloud.color}
                  defaultColor="#3b82f6"
                  onChange={(color) => updateCloudProps({ color, bgType: 'color' })}
                  onClear={() => updateCloudProps({ color: undefined })}
                />
              )}

              {currentCloud.bgType === 'gradient' && (
                <div className="space-y-2.5">
                  <ColorPicker
                    label="Color Inicial"
                    value={currentCloud.gradientColor1 || currentCloud.color || '#3b82f6'}
                    onChange={(c) => updateCloudProps({ gradientColor1: c })}
                  />
                  <ColorPicker
                    label="Color Final"
                    value={currentCloud.gradientColor2 || '#1d4ed8'}
                    onChange={(c) => updateCloudProps({ gradientColor2: c })}
                  />
                  <ToggleButtonGroup<NodeGradientDirection>
                    size="sm"
                    value={currentCloud.gradientDirection || 'to-r'}
                    onChange={(dir) => updateCloudProps({ gradientDirection: dir })}
                    options={[
                      { value: 'to-r', label: 'Horiz.' },
                      { value: 'to-b', label: 'Vert.' },
                      { value: 'to-br', label: 'Diag.' },
                      { value: 'radial', label: 'Radial' },
                    ]}
                  />
                </div>
              )}

              {currentCloud.bgType === 'pattern' && (
                <PatternControls
                  pattern={currentCloud.cloudPattern}
                  baseColor={currentCloud.color}
                  patternColor={currentCloud.cloudPatternColor}
                  patternSize={currentCloud.cloudPatternSize}
                  patternOpacity={currentCloud.cloudPatternOpacity}
                  onChangePattern={(cloudPattern) => updateCloudProps({ cloudPattern })}
                  onChangeBaseColor={(color) => updateCloudProps({ color })}
                  onChangePatternColor={(cloudPatternColor) => updateCloudProps({ cloudPatternColor })}
                  onChangePatternSize={(cloudPatternSize) => updateCloudProps({ cloudPatternSize })}
                  onChangePatternOpacity={(cloudPatternOpacity) => updateCloudProps({ cloudPatternOpacity })}
                />
              )}

              {currentCloud.bgType === 'image' && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={currentCloud.bgImageUrl || ''}
                    onChange={(e) => updateCloudProps({ bgImageUrl: e.target.value })}
                    placeholder="https://... o data:image/..."
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] text-xs outline-none focus:border-blue-500"
                  />
                  <ToggleButtonGroup<NodeBgImageMode>
                    size="sm"
                    value={currentCloud.bgImageMode || 'cover'}
                    onChange={(mode) => updateCloudProps({ bgImageMode: mode })}
                    options={[
                      { value: 'cover', label: 'Cubrir' },
                      { value: 'contain', label: 'Contener' },
                      { value: 'tile', label: 'Mosaico' },
                    ]}
                  />
                </div>
              )}

              {currentCloud.bgType !== 'transparent' && (
                <SliderInput
                  label="Opacidad de Fondo"
                  value={Math.round((currentCloud.opacity !== undefined ? currentCloud.opacity : 0.08) * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(op) => updateCloudProps({ opacity: op / 100 })}
                />
              )}
            </div>
          </CollapsibleSection>

          {/* 3. Borde y Sombra */}
          <CollapsibleSection
            title="Borde y Sombra"
            subtitle="Contorno de la agrupación"
            isOpen={sectionsOpen.border}
            onToggle={() => toggleSection('border')}
            icon={<Sparkles className="w-3.5 h-3.5" />}
            badge={
              currentCloud.borderColor ? (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
                  style={{ backgroundColor: currentCloud.borderColor }}
                  title={`Borde: ${currentCloud.borderColor}`}
                />
              ) : undefined
            }
          >
            <div className="space-y-3">
              <BorderStyleControls
                values={currentCloud}
                defaultStyle="dashed"
                defaultColor="#3b82f6"
                defaultWidth={1.5}
                maxWidth={10}
                accent="blue"
                onChange={(updates) => {
                  const { borderStyle, ...rest } = updates;
                  updateCloudProps(borderStyle !== undefined ? { ...rest, borderDash: borderStyle } : rest);
                }}
              />

              {/* Sombra Envolvente de Isla Conceptual */}
              <div className="pt-3 border-t border-[var(--sp-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-[var(--sp-text)] block">Sombra Envolvente</span>
                    <span className="text-[10px] text-[var(--sp-muted)] block">Efecto isla conceptual flotante</span>
                  </div>
                  <Switch
                    checked={Boolean(currentCloud.shadow)}
                    onChange={(val) => updateCloudProps({ shadow: val })}
                  />
                </div>

                {currentCloud.shadow && (
                  <div className="space-y-3 pt-1">
                    {/* 4 Presets Rápidos */}
                    <div>
                      <span className="text-[10px] font-medium text-[var(--sp-muted)] block mb-1.5">Presets Rápidos</span>
                      <div className="grid grid-cols-4 gap-1">
                        {[
                          { id: 'soft' as const, label: 'Suave' },
                          { id: 'island' as const, label: 'Isla 3D' },
                          { id: 'deep' as const, label: 'Profunda' },
                          { id: 'glow' as const, label: 'Glow' },
                        ].map((preset) => {
                          const isCur = (currentCloud.shadowPreset || 'island') === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                let blur = 24;
                                let offsetY = 10;
                                let opacity = 0.40;
                                let color = '#0f172a';
                                if (preset.id === 'soft') {
                                  blur = 14;
                                  offsetY = 4;
                                  opacity = 0.22;
                                  color = '#0f172a';
                                } else if (preset.id === 'deep') {
                                  blur = 36;
                                  offsetY = 16;
                                  opacity = 0.60;
                                  color = '#0f172a';
                                } else if (preset.id === 'glow') {
                                  blur = 18;
                                  offsetY = 0;
                                  opacity = 0.70;
                                  color = currentCloud.borderColor || '#3b82f6';
                                }
                                updateCloudProps({
                                  shadowPreset: preset.id,
                                  shadowBlur: blur,
                                  shadowOffsetY: offsetY,
                                  shadowOpacity: opacity,
                                  shadowColor: color,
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

                    {/* Slider de Intensidad / Opacidad */}
                    <SliderInput
                      label="Intensidad de Sombra"
                      value={Math.round(
                        (currentCloud.shadowOpacity ??
                          (currentCloud.shadowPreset === 'deep'
                            ? 0.60
                            : currentCloud.shadowPreset === 'soft'
                            ? 0.22
                            : currentCloud.shadowPreset === 'glow'
                            ? 0.70
                            : 0.40)) * 100
                      )}
                      min={10}
                      max={95}
                      unit="%"
                      onChange={(pct) => updateCloudProps({ shadowOpacity: pct / 100 })}
                    />

                    {/* Slider de Desenfoque */}
                    <SliderInput
                      label="Desenfoque (Blur)"
                      value={
                        currentCloud.shadowBlur ??
                        (currentCloud.shadowPreset === 'deep'
                          ? 36
                          : currentCloud.shadowPreset === 'soft'
                          ? 14
                          : currentCloud.shadowPreset === 'glow'
                          ? 18
                          : 24)
                      }
                      min={4}
                      max={48}
                      unit="px"
                      onChange={(blur) => updateCloudProps({ shadowBlur: blur })}
                    />

                    {/* Slider de Desplazamiento Y */}
                    <SliderInput
                      label="Desplazamiento Vertical (Y)"
                      value={
                        currentCloud.shadowOffsetY ??
                        (currentCloud.shadowPreset === 'deep'
                          ? 16
                          : currentCloud.shadowPreset === 'soft'
                          ? 4
                          : currentCloud.shadowPreset === 'glow'
                          ? 0
                          : 10)
                      }
                      min={0}
                      max={30}
                      unit="px"
                      onChange={(y) => updateCloudProps({ shadowOffsetY: y })}
                    />

                    {/* Selector de Color de Sombra */}
                    <ColorPicker
                      label="Color de Sombra"
                      value={currentCloud.shadowColor}
                      onChange={(color) => updateCloudProps({ shadowColor: color })}
                      onClear={() => updateCloudProps({ shadowColor: undefined })}
                    />
                  </div>
                )}
              </div>
            </div>
          </CollapsibleSection>
        </div>
      )}
    </div>
  );
};
