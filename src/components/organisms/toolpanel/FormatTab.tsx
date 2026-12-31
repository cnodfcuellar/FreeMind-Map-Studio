import React from 'react';
import type { AutoNumberingMode, LayoutType, MindMap, MindNode } from '../../../types/mindmap';
import { NodeShapeSection } from './format/NodeShapeSection';
import { NodeBackgroundSection, PATTERN_OPTIONS } from './format/NodeBackgroundSection';
import { NodeBorderSection } from './format/NodeBorderSection';
import { NodeEdgeSection } from './format/NodeEdgeSection';
import { CollapsibleSection } from '../../atoms/CollapsibleSection';
import { ChildLayoutSelector, formatGlobalLayoutLabel } from '../../molecules/ChildLayoutSelector';
import { Network, Sparkles, Plus, X, Layers } from 'lucide-react';

export { PATTERN_OPTIONS };

export interface FormatTabProps {
  selectedNode: MindNode;
  mindMap?: MindMap;
  isBasicMode?: boolean;
  globalLayout?: LayoutType;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  onApplyStyleToChildren?: (nodeId: string) => void;
  onApplyStyleToSiblings?: (nodeId: string) => void;
  onCreateNamedStyle?: (name: string, nodeId?: string) => void;
  onApplyNamedStyle?: (styleId: string) => void;
  onDeleteNamedStyle?: (styleId: string) => void;
  onSaveLevelStyle?: (level: number, nodeId?: string) => void;
  onClearLevelStyle?: (level: number) => void;
  onClearAllLevelStyles?: () => void;
  onApplyLevelStylesToMap?: () => void;
}

export const FormatTab: React.FC<FormatTabProps> = ({
  selectedNode,
  mindMap,
  isBasicMode = false,
  globalLayout,
  onUpdateNode,
  onApplyStyleToChildren,
  onApplyStyleToSiblings,
  onCreateNamedStyle,
  onApplyNamedStyle,
  onDeleteNamedStyle,
  onSaveLevelStyle,
  onClearLevelStyle,
  onClearAllLevelStyles,
  onApplyLevelStylesToMap,
}) => {
  const [newStyleName, setNewStyleName] = React.useState('');
  const [sectionsOpen, setSectionsOpen] = React.useState<Record<string, boolean>>({
    shape: true,
    background: false,
    border: false,
    edge: false,
    branchLayout: false,
    namedStyles: false,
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
      namedStyles: expand,
    });
  };

  const customStyles = mindMap?.customStyles || [];
  const levelStyles = mindMap?.levelStyles || {};
  const hasAnyLevelStyle = Object.keys(levelStyles).length > 0;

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

      {/* 3. Bordes y Contorno (oculto en modo Básico) */}
      {!isBasicMode && (
        <NodeBorderSection
          selectedNode={selectedNode}
          onUpdateNode={onUpdateNode}
          isOpen={sectionsOpen.border}
          onToggle={() => toggleSection('border')}
        />
      )}

      {/* 4. Aristas del Nodo y Propagación de Estilos (oculto en modo Básico) */}
      {!isBasicMode && (
        <NodeEdgeSection
          selectedNode={selectedNode}
          onUpdateNode={onUpdateNode}
          isOpen={sectionsOpen.edge}
          onToggle={() => toggleSection('edge')}
          onApplyStyleToChildren={onApplyStyleToChildren}
          onApplyStyleToSiblings={onApplyStyleToSiblings}
        />
      )}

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

      {/* 6. Estilos Nombrados y Estilos por Nivel (v3.3 #06b) */}
      {onCreateNamedStyle && (
        <CollapsibleSection
          title="Estilos Nombrados y por Nivel"
          subtitle="Paleta reutilizable y estilos por profundidad"
          isOpen={sectionsOpen.namedStyles}
          onToggle={() => toggleSection('namedStyles')}
          icon={<Sparkles className="w-3.5 h-3.5" />}
          badge={
            customStyles.length > 0 ? (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                {customStyles.length}
              </span>
            ) : undefined
          }
        >
          <div className="space-y-3">
            {/* Crear nuevo estilo desde la selección */}
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="Nombre (ej. Alerta, Título...)"
                value={newStyleName}
                onChange={(e) => setNewStyleName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newStyleName.trim()) {
                    onCreateNamedStyle(newStyleName.trim(), selectedNode.id);
                    setNewStyleName('');
                  }
                }}
                className="flex-1 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg px-2 py-1 text-xs text-[var(--sp-text)] outline-none focus:border-blue-500"
              />
              <button
                type="button"
                disabled={!newStyleName.trim()}
                onClick={() => {
                  if (!newStyleName.trim()) return;
                  onCreateNamedStyle(newStyleName.trim(), selectedNode.id);
                  setNewStyleName('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10.5px] font-semibold hover:bg-blue-500 disabled:opacity-40 cursor-pointer disabled:cursor-default shrink-0"
              >
                <Plus className="w-3 h-3" /> Guardar
              </button>
            </div>

            {/* Lista de estilos guardados */}
            {customStyles.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {customStyles.map((st) => {
                  const isActive = selectedNode.styleId === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`inline-flex items-center rounded-lg border overflow-hidden text-[10.5px] ${
                        isActive
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60'
                          : 'border-[var(--sp-border)] bg-[var(--sp-input)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onApplyNamedStyle?.(st.id)}
                        title={`Aplicar estilo "${st.name}"`}
                        className="inline-flex items-center gap-1.5 px-2 py-1 hover:bg-[var(--sp-hover)] font-semibold text-[var(--sp-text)] cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                          style={{ backgroundColor: st.style.color || '#3b82f6' }}
                        />
                        <span>{st.name}</span>
                      </button>
                      {!st.isSystem && onDeleteNamedStyle && (
                        <button
                          type="button"
                          title={`Eliminar estilo "${st.name}"`}
                          aria-label={`Eliminar estilo ${st.name}`}
                          onClick={() => onDeleteNamedStyle(st.id)}
                          className="px-1.5 py-1 text-[var(--sp-muted)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10.5px] text-[var(--sp-muted)]">
                Guarda el estilo actual para reutilizarlo en 1 clic en otros nodos.
              </p>
            )}

            {/* Estilos automáticos por nivel */}
            {onSaveLevelStyle && (
              <div className="pt-2 border-t border-[var(--sp-border)] space-y-2">
                <span className="text-[10.5px] font-semibold text-[var(--sp-text)] flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-indigo-500" />
                  Capturar estilo para nivel:
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { lvl: 0, label: 'Raíz' },
                    { lvl: 1, label: 'N1' },
                    { lvl: 2, label: 'N2' },
                    { lvl: 3, label: 'N3+' },
                  ].map((opt) => {
                    const hasLvl = Boolean(levelStyles[opt.lvl]);
                    return (
                      <div
                        key={opt.lvl}
                        className={`flex items-center rounded-lg border overflow-hidden transition-colors ${
                          hasLvl
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                            : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSaveLevelStyle(opt.lvl, selectedNode.id)}
                          title={
                            hasLvl
                              ? `Actualizar el estilo guardado para ${opt.label} con el nodo actual`
                              : `Guardar el estilo actual como plantilla para ${opt.label}`
                          }
                          className="flex-1 py-1 px-1 text-[10.5px] font-semibold hover:bg-[var(--sp-hover)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {opt.label}{hasLvl ? ' ✓' : ''}
                        </button>
                        {hasLvl && onClearLevelStyle && (
                          <button
                            type="button"
                            onClick={() => onClearLevelStyle(opt.lvl)}
                            aria-label={`Quitar estilo de ${opt.label}`}
                            title={`Quitar estilo guardado de ${opt.label}`}
                            className="px-1 py-1 text-indigo-500 dark:text-indigo-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {(onApplyLevelStylesToMap || onClearAllLevelStyles) && (
                  <div className="flex items-center gap-1.5">
                    {onApplyLevelStylesToMap && (
                      <button
                        type="button"
                        disabled={!hasAnyLevelStyle}
                        onClick={onApplyLevelStylesToMap}
                        className="flex-1 py-1.5 px-2.5 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[10.5px] font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors"
                      >
                        Aplicar por Nivel al Mapa
                      </button>
                    )}
                    {onClearAllLevelStyles && (
                      <button
                        type="button"
                        disabled={!hasAnyLevelStyle}
                        onClick={onClearAllLevelStyles}
                        title="Quitar todos los estilos por nivel guardados"
                        className="py-1.5 px-2.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-muted)] text-[10.5px] font-semibold hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors shrink-0"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </CollapsibleSection>
      )}
    </div>
  );
};
