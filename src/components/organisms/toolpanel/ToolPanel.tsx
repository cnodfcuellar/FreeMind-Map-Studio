import React, { useState } from 'react';
import type {
  MindNode,
  LayoutType,
  MindMapTheme,
  MindMap,
  Connector,
  EdgeStyle,
  EdgeBorderStyle,
  EdgeProfile,
  BackgroundPatternStyle,
} from '../../../types/mindmap';
import { ContentTab } from './ContentTab';
import { FormatTab } from './FormatTab';
import { NotesTab } from './NotesTab';
import { IconsTab } from './IconsTab';
import { CloudsTab } from './CloudsTab';
import { ThemeTab } from './ThemeTab';
import { useMindMapStore, type MapEdgeLineParamsUpdate } from '../../../hooks/useMindMapStore';
import { THEMES } from '../../../utils/themes';
import {
  Sliders,
  X,
  Type,
  Palette,
  FileText,
  Smile,
  Cloud,
  Layers,
} from 'lucide-react';

export interface ToolPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  onOpenConnectorModal?: (fromId?: string) => void;
  onEditConnector?: (connector: Connector) => void;
  onOpenIconPackModal?: () => void;
  onOpenVectorGalleryModal?: (options?: { mode?: 'add' | 'replace'; slotIndex?: number }) => void;
  onOpenFontGalleryModal?: (target?: 'title' | 'body') => void;

  // Propiedades opcionales para testing o inyección externa (retrocompatibilidad)
  selectedNode?: MindNode | null;
  currentTheme?: MindMapTheme;
  layout?: LayoutType;
  mindMap?: MindMap;
  onUpdateNode?: (nodeId: string, updates: Partial<MindNode>) => void;
  onUpdateMapTheme?: (themeId: string) => void;
  onUpdateMapLayout?: (layout: LayoutType) => void;
  onUpdateMapEdgeStyle?: (edgeStyle: EdgeStyle) => void;
  onUpdateMapEdgeProfile?: (edgeProfile: EdgeProfile) => void;
  onUpdateMapEdgeWidth?: (width: number) => void;
  onUpdateMapEdgeColor?: (color: string | undefined) => void;
  onUpdateMapEdgeDash?: (dash: EdgeBorderStyle) => void;
  onUpdateMapEdgeLineParams?: (updates: MapEdgeLineParamsUpdate) => void;
  onUpdateMapEdgeShadow?: (updates: {
    edgeShadow?: boolean;
    edgeShadowPreset?: 'soft' | 'deep' | 'glow';
    edgeShadowBlur?: number;
    edgeShadowOffsetY?: number;
    edgeShadowColor?: string;
  }) => void;
  onApplyEdgeStyleToAllNodes?: (edgeStyle: EdgeStyle) => void;
  onApplyEdgeProfileToAllNodes?: (edgeProfile: EdgeProfile) => void;
  onRandomizeEdgeColors?: () => void;
  onApplyStyleToChildren?: (nodeId: string) => void;
  onApplyStyleToSiblings?: (nodeId: string) => void;
  onApplyIconsToChildren?: (nodeId: string) => void;
  onApplyIconsToSiblings?: (nodeId: string) => void;
  onDeleteConnector?: (connectorId: string) => void;
  onUpdateConnector?: (connectorId: string, updates: Partial<Connector>) => void;
  onUpdateMapGaps?: (gaps: { horizontal?: number; vertical?: number }) => void;
  onUpdateMapBackground?: (config: {
    backgroundColor?: string;
    backgroundPattern?: BackgroundPatternStyle;
    backgroundPatternColor?: string;
    backgroundPatternSize?: number;
    backgroundPatternOpacity?: number;
  }) => void;
  onUpdateMapBackgroundColor?: (backgroundColor?: string) => void;
  onUpdateMapBackgroundPattern?: (patternConfig: {
    pattern?: BackgroundPatternStyle;
    patternColor?: string;
    patternSize?: number;
    patternOpacity?: number;
  }) => void;
  onUpdateMapSpacing?: (horizontalGap: number, verticalGap: number) => void;
  onUpdateMapVisibility?: (visibility: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    showAllNotesInline?: boolean;
  }) => void;
  onResetMapBackground?: () => void;
}

export type TabType = 'content' | 'format' | 'notes' | 'icons' | 'clouds' | 'theme';
export type InspectorMode = 'basic' | 'advanced';

const INSPECTOR_MODE_KEY = 'freemind_inspector_mode_v1';

export const ToolPanel: React.FC<ToolPanelProps> = (props) => {
  const store = useMindMapStore();
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(INSPECTOR_MODE_KEY);
        if (saved === 'basic' || saved === 'advanced') return saved;
      } catch {
        // ignore storage errors
      }
    }
    return 'advanced';
  });
  const isBasicMode = inspectorMode === 'basic';

  const handleSetInspectorMode = (mode: InspectorMode) => {
    setInspectorMode(mode);
    if (mode === 'basic' && activeTab === 'clouds') {
      setActiveTab('format');
    }
    try {
      window.localStorage.setItem(INSPECTOR_MODE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  };
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    if (typeof window !== 'undefined' && window.location?.search) {
      const p = new URLSearchParams(window.location.search).get('tab');
      if (p === 'content' || p === 'format' || p === 'notes' || p === 'icons' || p === 'clouds' || p === 'theme') {
        return p;
      }
    }
    return 'format';
  });

  const isOpen = props.isOpen ?? store.isToolPanelOpen;
  const onClose = props.onClose ?? (() => store.setIsToolPanelOpen(false));

  const mindMap = props.mindMap ?? store.mindMap;
  const selectedNodeId = store.selectedNodeId;
  const selectedNode =
    props.selectedNode !== undefined
      ? props.selectedNode
      : selectedNodeId
      ? mindMap.nodes[selectedNodeId] || null
      : null;
  const currentTheme = props.currentTheme ?? (THEMES[mindMap.themeId] || THEMES.default);
  const layout = props.layout ?? mindMap.layout;

  const onUpdateNode = props.onUpdateNode ?? store.updateNode;
  const onApplyStyleToChildren = props.onApplyStyleToChildren ?? store.handleApplyStyleToChildren;
  const onApplyStyleToSiblings = props.onApplyStyleToSiblings ?? store.handleApplyStyleToSiblings;
  const onApplyIconsToChildren = props.onApplyIconsToChildren ?? store.handleApplyIconsToChildren;
  const onApplyIconsToSiblings = props.onApplyIconsToSiblings ?? store.handleApplyIconsToSiblings;
  const onRandomizeEdgeColors = props.onRandomizeEdgeColors ?? store.handleRandomizeEdgeColors;

  const onUpdateMapTheme = props.onUpdateMapTheme ?? store.updateMapTheme;
  const onUpdateMapLayout = props.onUpdateMapLayout ?? store.updateMapLayout;
  const onUpdateGlobalChildLayout = store.updateGlobalChildLayout;
  const onResetAllBranchLayouts = store.resetAllBranchLayouts;
  const onUpdateMapAutoNumbering = store.updateMapAutoNumbering;
  const onUpdateMapEdgeStyle = props.onUpdateMapEdgeStyle ?? store.updateMapEdgeStyle;
  const onUpdateMapEdgeProfile = props.onUpdateMapEdgeProfile ?? store.updateMapEdgeProfile;
  const onUpdateMapEdgeWidth = props.onUpdateMapEdgeWidth ?? store.updateMapEdgeWidth;
  const onUpdateMapEdgeColor = props.onUpdateMapEdgeColor ?? store.updateMapEdgeColor;
  const onUpdateMapEdgeDash = props.onUpdateMapEdgeDash ?? store.updateMapEdgeDash;
  const onUpdateMapEdgeLineParams = props.onUpdateMapEdgeLineParams ?? store.updateMapEdgeLineParams;
  const onUpdateMapEdgeShadow = props.onUpdateMapEdgeShadow ?? store.updateMapEdgeShadow;
  const onApplyEdgeStyleToAllNodes = props.onApplyEdgeStyleToAllNodes ?? store.applyEdgeStyleToAllNodes;
  const onApplyEdgeProfileToAllNodes = props.onApplyEdgeProfileToAllNodes ?? store.applyEdgeProfileToAllNodes;
  const onUpdateMapBackground = props.onUpdateMapBackground ?? store.updateMapBackground;
  const onResetMapBackground = props.onResetMapBackground ?? store.resetMapBackground;
  const onDeleteConnector = props.onDeleteConnector ?? store.deleteConnector;
  const onUpdateConnector = props.onUpdateConnector ?? store.updateConnector;

  if (!isOpen) return null;

  return (
    <aside className="w-84 bg-[var(--sp-bg)] border-l border-[var(--sp-border)] shadow-xl flex flex-col z-10 h-full overflow-hidden transition-all select-none">
      {/* 1. Header del panel */}
      <div className="px-3.5 py-2.5 border-b border-[var(--sp-border)] flex items-center justify-between gap-2 bg-[var(--sp-bg2)]">
        <div className="flex items-center gap-2 min-w-0">
          <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h2 className="font-semibold text-sm text-[var(--sp-text)] truncate">Panel de Propiedades</h2>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Modo del inspector"
            className="inline-flex p-0.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border)] text-[9.5px] font-semibold"
          >
            <button
              type="button"
              onClick={() => handleSetInspectorMode('basic')}
              title="Muestra solo los controles esenciales"
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                isBasicMode
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
            >
              Básico
            </button>
            <button
              type="button"
              onClick={() => handleSetInspectorMode('advanced')}
              title="Muestra el inspector completo"
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                !isBasicMode
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
            >
              Avanzado
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[var(--sp-muted)] hover:text-[var(--sp-text)] rounded-lg hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Navegación de pestañas en grid / scroll adaptable */}
      <div
        className={`grid ${
          isBasicMode ? 'grid-cols-5' : 'grid-cols-6'
        } border-b border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[11px] font-medium divide-x divide-[var(--sp-border)] select-none`}
      >
        <button
          type="button"
          onClick={() => setActiveTab('content')}
          title="Texto & Contenido"
          className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
            activeTab === 'content'
              ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
              : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
          }`}
        >
          <Type className="w-3.5 h-3.5 mb-0.5" />
          <span className="truncate w-full text-center">Texto</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('format')}
          title="Estilos & Forma"
          className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
            activeTab === 'format'
              ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
              : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
          }`}
        >
          <Palette className="w-3.5 h-3.5 mb-0.5" />
          <span className="truncate w-full text-center">Estilos</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          title="Notas Markdown"
          className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
            activeTab === 'notes'
              ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
              : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
          }`}
        >
          <FileText className="w-3.5 h-3.5 mb-0.5" />
          <span className="truncate w-full text-center">Notas</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('icons')}
          title="Iconos"
          className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
            activeTab === 'icons'
              ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
              : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
          }`}
        >
          <Smile className="w-3.5 h-3.5 mb-0.5" />
          <span className="truncate w-full text-center">Iconos</span>
        </button>
        {!isBasicMode && (
          <button
            type="button"
            onClick={() => setActiveTab('clouds')}
            title="Nubes de agrupación"
            className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
              activeTab === 'clouds'
                ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
                : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
            }`}
          >
            <Cloud className="w-3.5 h-3.5 mb-0.5" />
            <span className="truncate w-full text-center">Nubes</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('theme')}
          title="Configuración del Mapa"
          className={`flex flex-col items-center justify-center py-2 px-1 transition-all cursor-pointer ${
            activeTab === 'theme'
              ? 'bg-[var(--sp-bg)] text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600 dark:border-blue-400 shadow-2xs'
              : 'text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 mb-0.5" />
          <span className="truncate w-full text-center">Mapa</span>
        </button>
      </div>

      {/* 3. Contenido de las pestañas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs text-[var(--sp-text)]">
        {!selectedNode && activeTab !== 'theme' ? (
          <div className="py-12 text-center text-[var(--sp-muted)]">
            <p className="font-medium text-sm text-[var(--sp-text)]">Ningún nodo seleccionado</p>
            <p className="text-xs mt-1 text-[var(--sp-muted)]">Haz clic en cualquier nodo para modificar sus propiedades.</p>
          </div>
        ) : (
          <>
            {activeTab === 'content' && selectedNode && (
              <ContentTab
                selectedNode={selectedNode}
                mindMap={mindMap}
                isBasicMode={isBasicMode}
                onUpdateNode={onUpdateNode}
                onOpenIconPackModal={props.onOpenIconPackModal}
                onOpenVectorGalleryModal={props.onOpenVectorGalleryModal}
                onOpenFontGalleryModal={props.onOpenFontGalleryModal}
                onToggleTaskCompleted={store.toggleNodeTaskCompleted}
                onJumpToNode={store.navigateToInternalNode}
              />
            )}

            {activeTab === 'format' && selectedNode && (
              <FormatTab
                selectedNode={selectedNode}
                mindMap={mindMap}
                isBasicMode={isBasicMode}
                globalLayout={layout}
                onUpdateNode={onUpdateNode}
                onApplyStyleToChildren={onApplyStyleToChildren}
                onApplyStyleToSiblings={onApplyStyleToSiblings}
                onCreateNamedStyle={store.createNamedStyleFromNode}
                onApplyNamedStyle={store.applyNamedStyle}
                onDeleteNamedStyle={store.deleteNamedStyle}
                onSaveLevelStyle={store.saveLevelStyleFromNode}
                onClearLevelStyle={store.clearLevelStyle}
                onClearAllLevelStyles={store.clearAllLevelStyles}
                onApplyLevelStylesToMap={store.applyLevelStylesToMap}
              />
            )}

            {activeTab === 'notes' && selectedNode && (
              <NotesTab selectedNode={selectedNode} onUpdateNode={onUpdateNode} />
            )}

            {activeTab === 'icons' && selectedNode && (
              <IconsTab
                selectedNode={selectedNode}
                onUpdateNode={onUpdateNode}
                onOpenIconPackModal={props.onOpenIconPackModal}
                onApplyIconsToChildren={onApplyIconsToChildren}
                onApplyIconsToSiblings={onApplyIconsToSiblings}
              />
            )}

            {activeTab === 'clouds' && selectedNode && (
              <CloudsTab selectedNode={selectedNode} onUpdateNode={onUpdateNode} />
            )}

            {activeTab === 'theme' && (
              <ThemeTab
                currentTheme={currentTheme}
                layout={layout}
                mindMap={mindMap}
                onUpdateMapTheme={onUpdateMapTheme}
                onUpdateMapLayout={onUpdateMapLayout}
                onUpdateGlobalChildLayout={onUpdateGlobalChildLayout}
                onResetAllBranchLayouts={onResetAllBranchLayouts}
                onUpdateMapAutoNumbering={onUpdateMapAutoNumbering}
                onUpdateMapEdgeStyle={onUpdateMapEdgeStyle}
                onUpdateMapEdgeProfile={onUpdateMapEdgeProfile}
                onUpdateMapEdgeWidth={onUpdateMapEdgeWidth}
                onUpdateMapEdgeColor={onUpdateMapEdgeColor}
                onUpdateMapEdgeDash={onUpdateMapEdgeDash}
                onUpdateMapEdgeLineParams={onUpdateMapEdgeLineParams}
                onUpdateMapEdgeShadow={onUpdateMapEdgeShadow}
                onApplyEdgeStyleToAllNodes={onApplyEdgeStyleToAllNodes}
                onApplyEdgeProfileToAllNodes={onApplyEdgeProfileToAllNodes}
                onRandomizeEdgeColors={onRandomizeEdgeColors}
                onUpdateMapGaps={
                  props.onUpdateMapGaps ??
                  ((gaps) => {
                    const h = gaps.horizontal ?? mindMap.horizontalGap ?? 54;
                    const v = gaps.vertical ?? mindMap.verticalGap ?? 14;
                    if (props.onUpdateMapSpacing) {
                      props.onUpdateMapSpacing(h, v);
                    } else {
                      store.updateMapSpacing(h, v);
                    }
                  })
                }
                onOpenConnectorModal={props.onOpenConnectorModal}
                onEditConnector={props.onEditConnector}
                onDeleteConnector={onDeleteConnector}
                onUpdateConnector={onUpdateConnector}
                onUpdateMapBackground={onUpdateMapBackground}
                onResetMapBackground={onResetMapBackground}
              />
            )}
          </>
        )}
      </div>
    </aside>
  );
};
