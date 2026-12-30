import React from 'react';
import type { AutoNumberingMode, LayoutType, MindNode } from '../../../types/mindmap';
import { NodeShapeSection } from './format/NodeShapeSection';
import { NodeBackgroundSection, PATTERN_OPTIONS } from './format/NodeBackgroundSection';
import { NodeBorderSection } from './format/NodeBorderSection';
import { NodeEdgeSection } from './format/NodeEdgeSection';
import { CollapsibleSection } from '../../atoms/CollapsibleSection';
import { ChildLayoutSelector, formatGlobalLayoutLabel } from '../../molecules/ChildLayoutSelector';
import { Network } from 'lucide-react';

export { PATTERN_OPTIONS };

export interface FormatTabProps {
  selectedNode: MindNode;
  globalLayout?: LayoutType;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  onApplyStyleToChildren?: (nodeId: string) => void;
  onApplyStyleToSiblings?: (nodeId: string) => void;
}

export const FormatTab: React.FC<FormatTabProps> = ({
  selectedNode,
  globalLayout,
  onUpdateNode,
  onApplyStyleToChildren,
  onApplyStyleToSiblings,
}) => {
  const [sectionsOpen, setSectionsOpen] = React.useState<Record<string, boolean>>({
    shape: true,
    background: false,
    border: false,
    edge: false,
    branchLayout: false,
  });

  const toggleSection = (s: string) => {
    setSectionsOpen((prev) => ({ ...prev, [s]: !prev[s] }));
  };

  const handleExpandAll = (expand: boolean) => {
    setSectionsOpen({
      shape: expand,
      background: expand,
      border: expand,
      edge: expand,
      branchLayout: expand,
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Barra superior de plegar / desplegar */}
      <div className="flex items-center justify-between pb-0.5">
        <span className="text-[10.5px] font-bold text-[var(--sp-muted)] uppercase tracking-wider">
          Formato Visual del Nodo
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

      {/* 1. Forma y Geometría */}
      <NodeShapeSection
        selectedNode={selectedNode}
        onUpdateNode={onUpdateNode}
        isOpen={sectionsOpen.shape}
        onToggle={() => toggleSection('shape')}
      />

      {/* 2. Fondo y Relleno */}
      <NodeBackgroundSection
        selectedNode={selectedNode}
        onUpdateNode={onUpdateNode}
        isOpen={sectionsOpen.background}
        onToggle={() => toggleSection('background')}
      />

      {/* 3. Bordes y Contorno */}
      <NodeBorderSection
        selectedNode={selectedNode}
        onUpdateNode={onUpdateNode}
        isOpen={sectionsOpen.border}
        onToggle={() => toggleSection('border')}
      />

      {/* 4. Aristas del Nodo y Propagación de Estilos */}
      <NodeEdgeSection
        selectedNode={selectedNode}
        onUpdateNode={onUpdateNode}
        isOpen={sectionsOpen.edge}
        onToggle={() => toggleSection('edge')}
        onApplyStyleToChildren={onApplyStyleToChildren}
        onApplyStyleToSiblings={onApplyStyleToSiblings}
      />

      {/* 5. Disposición de Hijos y Numeración (v3.2 #11 y #07) */}
      <CollapsibleSection
        title="Disposición de Hijos y Numeración"
        subtitle="Layout híbrido y numeración por rama"
        isOpen={sectionsOpen.branchLayout}
        onToggle={() => toggleSection('branchLayout')}
        icon={<Network className="w-3.5 h-3.5" />}
      >
        <div className="space-y-3">
          <ChildLayoutSelector
            mode="branch"
            value={selectedNode.childLayout}
            inheritedLabel={formatGlobalLayoutLabel(globalLayout)}
            onChange={(next) => onUpdateNode(selectedNode.id, { childLayout: next })}
          />

          <div className="pt-2 border-t border-[var(--sp-border)] space-y-1.5">
            <span className="text-[11px] font-semibold text-[var(--sp-text)] block">
              Numeración de esta rama
            </span>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: undefined, label: 'Her.' },
                  { id: 'none', label: 'No' },
                  { id: 'decimal', label: '1.2' },
                  { id: 'roman', label: 'I.II' },
                  { id: 'letters', label: 'A.B' },
                ] as Array<{ id: AutoNumberingMode | undefined; label: string }>
              ).map((opt) => {
                const active = selectedNode.autoNumbering === opt.id;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onUpdateNode(selectedNode.id, { autoNumbering: opt.id })}
                    className={`px-1.5 py-1 rounded-lg border text-[10.5px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                        : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-muted)] hover:bg-[var(--sp-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );
};
