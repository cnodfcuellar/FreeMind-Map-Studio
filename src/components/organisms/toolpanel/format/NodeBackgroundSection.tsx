import React from 'react';
import type {
  MindNode,
  NodeBackgroundType,
} from '../../../../types/mindmap';
import { CollapsibleSection } from '../../../atoms/CollapsibleSection';
import { ColorPicker } from '../../../atoms/ColorPicker';
import { BackgroundModeSelector } from '../../../molecules/BackgroundModeSelector';
import { GradientControls } from '../../../molecules/GradientControls';
import { ImageBackgroundControls } from '../../../molecules/ImageBackgroundControls';
import { PatternControls, PATTERN_OPTIONS } from '../../../molecules/PatternControls';
export { PATTERN_OPTIONS };
import { Paintbrush } from 'lucide-react';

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
          <GradientControls
            color1={selectedNode.gradientColor1}
            color2={selectedNode.gradientColor2}
            direction={selectedNode.gradientDirection}
            onChangeColor1={(gradientColor1) => onUpdateNode(selectedNode.id, { gradientColor1 })}
            onChangeColor2={(gradientColor2) => onUpdateNode(selectedNode.id, { gradientColor2 })}
            onChangeDirection={(gradientDirection) => onUpdateNode(selectedNode.id, { gradientDirection })}
          />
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
          <ImageBackgroundControls
            imageUrl={selectedNode.bgImageUrl}
            imageMode={selectedNode.bgImageMode}
            previewAlt="Fondo del nodo"
            onChangeUrl={(bgImageUrl) => onUpdateNode(selectedNode.id, { bgImageUrl })}
            onUploadDataUrl={(bgImageUrl) => onUpdateNode(selectedNode.id, { bgImageUrl, bgType: 'image' })}
            onChangeMode={(bgImageMode) => onUpdateNode(selectedNode.id, { bgImageMode })}
          />
        )}
      </div>
    </CollapsibleSection>
  );
};
