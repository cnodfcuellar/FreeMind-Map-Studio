import { useMemo, useState, useEffect } from 'react';
import type {
  NodeShape,
  Connector,
} from './types/mindmap';
import { THEMES } from './utils/themes';
import { BLANK_MAP } from './utils/sampleMaps';
import { saveCurrentMap } from './utils/storage';
import { loadUiTheme, applyUiTheme, getNextTheme, UiTheme } from './utils/uiTheme';
import { ListTree, Sliders } from 'lucide-react';

// Store Zustand & Hooks
import { useMindMapStore } from './hooks/useMindMapStore';
import { useSearchFilter } from './hooks/useSearchFilter';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

// Template & Atoms
import { MainEditorLayout } from './components/templates/MainEditorLayout';
import { ErrorBoundary } from './components/atoms/ErrorBoundary';


// Componentes Principales (Organisms)
import { UnifiedTopBar } from './components/UnifiedTopBar';
import { FilterBar } from './components/FilterBar';
import { MindMapCanvas } from './components/MindMapCanvas';
import { ToolPanel } from './components/organisms/toolpanel/ToolPanel';
import { OutlineView } from './components/OutlineView';
import { PresentationMode } from './components/organisms/presentation/PresentationMode';
import { StatusBar } from './components/StatusBar';

// Modales (Organisms)
import { ExportImportModal } from './components/Modals/ExportImportModal';
import { ShortcutsModal } from './components/Modals/ShortcutsModal';
import { TemplatesModal } from './components/Modals/TemplatesModal';
import { SavedMapsModal } from './components/Modals/SavedMapsModal';
import { ConnectorModal } from './components/Modals/ConnectorModal';
import { IconPackModal } from './components/Modals/IconPackModal';
import { VectorGalleryModal } from './components/Modals/VectorGalleryModal';
import {
  FontGalleryModal,
  type FontGalleryTarget,
  type FontGalleryScope,
} from './components/Modals/FontGalleryModal';
import {
  MAX_NODE_IMAGES,
  buildNodeImageUpdates,
  createNodeImageItem,
  getNodeImages,
  isCompassPosition,
} from './utils/nodeImages';
import { CommandPaletteModal } from './components/Modals/CommandPaletteModal';
import { PdfExportModal } from './components/Modals/PdfExportModal';
import { HistoryTimelineModal } from './components/Modals/HistoryTimelineModal';
import { ImageExportModal } from './components/Modals/ImageExportModal';
import { PresentationExportModal } from './components/Modals/PresentationExportModal';
import { FindReplaceModal } from './components/Modals/FindReplaceModal';
import { PasswordModal } from './components/Modals/PasswordModal';
import { WorkspaceTabsBar } from './components/organisms/WorkspaceTabsBar';
import { ElaboratePresentationSystem } from './components/organisms/presentation/ElaboratePresentationSystem';

export default function App() {
  const store = useMindMapStore();
  const {
    mindMap,
    setMindMap,
    historyPast,
    historyFuture,
    selectedNodeId,
    setSelectedNodeId,
    editingNodeId,
    setEditingNodeId,
    isOutlineOpen,
    setIsOutlineOpen,
    isOutlineFullscreen,
    setIsOutlineFullscreen,
    isPresentationMode,
    setIsPresentationMode,
    isToolPanelOpen,
    setIsToolPanelOpen,
    isFilterBarOpen,
    setIsFilterBarOpen,
    isSelectionMode,
    setIsSelectionMode,
    filterOptions,
    setFilterOptions,
    pushHistory,
    handleUndo,
    handleRedo,
    handleJumpToHistory,
    updateNode,
    handleAddChild,
    handleAddSibling,
    handleDeleteNode,
    handleToggleFold,
    handleFoldAll,
    handleUnfoldAll,
    handleReparentNode,
    handleCopyNode,
    handleCopySingleNode,
    handleCutNode,
    handleCutSingleNode,
    handlePasteNode,
    handlePasteAsSibling,
    focusTarget,
    setFocusTarget,
    handleApplyStyleToChildren,
    handleApplyStyleToSiblings,
    handleRandomizeEdgeColors,
    selectAllNodes,
    handleJoinNodes,
    handleSplitNode,
    handleSortChildren,
    handleUnfoldOneLevel,
    handleFoldOneLevel,
    handleToggleAlwaysUnfolded,
    handleCopyFormat,
    handlePasteFormat,
    handleCreateSummaryNode,
    handleAddFreeNode,
    handleToggleFreeFloating,
    updateMapAutoNumbering,
    replaceInMap,
    navigateToInternalNode,
    lockBranchWithPassword,
    unlockBranchWithPassword,
    openTabs,
    activeTabId,
    isSplitView,
    splitRatio,
    secondaryTabId,
    openMapInNewTab,
    switchTab,
    closeTab,
    toggleSplitView,
    setSplitRatio,
    setSecondaryTabId,
  } = store;

  // Estado local de Modales
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isSavedMapsModalOpen, setIsSavedMapsModalOpen] = useState(false);
  const [isIconPackModalOpen, setIsIconPackModalOpen] = useState(false);
  const [isVectorGalleryOpen, setIsVectorGalleryOpen] = useState(false);
  const [vectorGalleryMode, setVectorGalleryMode] = useState<'add' | 'replace'>('add');
  const [vectorGallerySlotIndex, setVectorGallerySlotIndex] = useState(0);
  const [isFontGalleryOpen, setIsFontGalleryOpen] = useState(false);
  const [fontGalleryTarget, setFontGalleryTarget] = useState<FontGalleryTarget>('title');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isImageExportModalOpen, setIsImageExportModalOpen] = useState(false);
  const [imageExportInitialTab, setImageExportInitialTab] = useState<'image' | 'outline'>('image');
  const [isPresentationExportOpen, setIsPresentationExportOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState(false);
  const [passwordNodeId, setPasswordNodeId] = useState<string | null>(null);
  const [connectorSourceId, setConnectorSourceId] = useState<string | null>(null);
  const [editingConnector, setEditingConnector] = useState<Connector | null>(null);
  const [presentationType, setPresentationType] = useState<'classic' | 'dynamic' | 'elaborate'>('dynamic');
  const [viewport, setViewport] = useState<{ zoom: number; x: number; y: number }>({ zoom: 1, x: 0, y: 0 });

  // Tema de interfaz claro/oscuro/sepia (persistido, aplicado a <html>)
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => loadUiTheme());
  useEffect(() => {
    applyUiTheme(uiTheme);
  }, [uiTheme]);

  // Soporte de parámetros URL para navegación directa y previsualización de modales
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location?.search) return;
    const params = new URLSearchParams(window.location.search);
    const modal = params.get('modal');
    if (modal === 'templates') setIsTemplatesModalOpen(true);
    else if (modal === 'export') setIsExportModalOpen(true);
    else if (modal === 'pdf') setIsPdfModalOpen(true);
    else if (modal === 'image') setIsImageExportModalOpen(true);
    else if (modal === 'presentationExport') setIsPresentationExportOpen(true);
    else if (modal === 'history') setIsHistoryModalOpen(true);
    else if (modal === 'command') setIsCommandPaletteOpen(true);
    else if (modal === 'shortcuts') setIsShortcutsModalOpen(true);
    else if (modal === 'icons') setIsIconPackModalOpen(true);
    else if (modal === 'fonts') setIsFontGalleryOpen(true);
    else if (modal === 'saved') setIsSavedMapsModalOpen(true);

    if (params.get('outline') === 'true') setIsOutlineOpen(true);
    if (params.get('filter') === 'true') setIsFilterBarOpen(true);
    if (params.get('toolpanel') === 'false') setIsToolPanelOpen(false);
    if (params.get('toolpanel') === 'true') setIsToolPanelOpen(true);
    if (params.get('presentation') === 'true') {
      const pType = params.get('pType') as 'classic' | 'dynamic' | 'elaborate';
      if (pType) setPresentationType(pType);
      setIsPresentationMode(true);
    }
    const themeParam = params.get('theme');
    if (themeParam === 'oscuro' || themeParam === 'claro' || themeParam === 'sepia') {
      setUiTheme(themeParam);
    } else if (themeParam === 'dark') {
      setUiTheme('oscuro');
    } else if (themeParam === 'light') {
      setUiTheme('claro');
    }
  }, []);

  const isAnyModalOpen = Boolean(
    isExportModalOpen ||
      isPdfModalOpen ||
      isImageExportModalOpen ||
      isPresentationExportOpen ||
      isHistoryModalOpen ||
      isShortcutsModalOpen ||
      isTemplatesModalOpen ||
      isSavedMapsModalOpen ||
      isIconPackModalOpen ||
      isVectorGalleryOpen ||
      isFontGalleryOpen ||
      isCommandPaletteOpen ||
      isFindReplaceOpen ||
      passwordNodeId ||
      connectorSourceId ||
      editingConnector
  );

  const handleCloseModals = () => {
    setIsExportModalOpen(false);
    setIsPdfModalOpen(false);
    setIsImageExportModalOpen(false);
    setIsPresentationExportOpen(false);
    setIsHistoryModalOpen(false);
    setIsFindReplaceOpen(false);
    setPasswordNodeId(null);
    setIsShortcutsModalOpen(false);
    setIsTemplatesModalOpen(false);
    setIsSavedMapsModalOpen(false);
    setIsIconPackModalOpen(false);
    setIsVectorGalleryOpen(false);
    setIsFontGalleryOpen(false);
    setIsCommandPaletteOpen(false);
    setConnectorSourceId(null);
    setEditingConnector(null);
  };

  // Atajos de teclado globales
  useKeyboardShortcuts({
    isAnyModalOpen,
    onCloseModals: handleCloseModals,
    onToggleCommandPalette: () => setIsCommandPaletteOpen((prev) => !prev),
    onOpenHistoryTimeline: () => setIsHistoryModalOpen(true),
    onOpenFindReplace: () => {
      setConnectorSourceId(null);
      setEditingConnector(null);
      setIsFindReplaceOpen(true);
    },
    onSaveMap: () => saveCurrentMap(mindMap),
    onToggleFullscreen: () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    },
    onOpenShortcuts: () => setIsShortcutsModalOpen(true),
  });

  // Tema activo y Filtro
  const currentTheme = useMemo(() => {
    return THEMES[mindMap.themeId] || THEMES.default;
  }, [mindMap.themeId]);

  const { searchMatches, availableTags } = useSearchFilter(mindMap, filterOptions);
  const selectedNode = selectedNodeId ? mindMap.nodes[selectedNodeId] || null : null;

  const handleOpenFontGallery = (target: FontGalleryTarget = 'title') => {
    setFontGalleryTarget(target);
    setIsFontGalleryOpen(true);
  };

  const handleApplyFontFromGallery = (
    fontFamily: string | undefined,
    target: FontGalleryTarget,
    scope: FontGalleryScope
  ) => {
    const targetId = selectedNodeId || mindMap.rootId;
    if (!targetId || !mindMap.nodes[targetId]) return;
    const field = target === 'body' ? 'bodyFontFamily' : 'fontFamily';

    if (scope === 'node') {
      updateNode(targetId, { [field]: fontFamily });
      return;
    }

    const idsToUpdate: string[] = [];
    const visited = new Set<string>();
    const collect = (id: string) => {
      if (visited.has(id)) return;
      const node = mindMap.nodes[id];
      if (!node) return;
      visited.add(id);
      idsToUpdate.push(id);
      for (const childId of node.children || []) {
        collect(childId);
      }
    };
    collect(targetId);

    pushHistory(mindMap);
    setMindMap((m) => {
      const nextNodes = { ...m.nodes };
      for (const id of idsToUpdate) {
        if (nextNodes[id]) {
          nextNodes[id] = { ...nextNodes[id], [field]: fontFamily };
        }
      }
      return { ...m, nodes: nextNodes, updatedAt: Date.now() };
    });
  };

  const handleResetNodeFormat = () => {
    if (selectedNode) {
      updateNode(selectedNode.id, {
        shape: 'bubble',
        color: undefined,
        textColor: undefined,
        borderColor: undefined,
        borderWidth: undefined,
        borderDash: undefined,
        borderStyle: undefined,
        bgType: undefined,
        gradientColor1: undefined,
        gradientColor2: undefined,
        gradientDirection: undefined,
        nodePattern: undefined,
        nodePatternColor: undefined,
        nodePatternSize: undefined,
        nodePatternOpacity: undefined,
        nodeShadow: false,
        nodeShadowPreset: undefined,
        nodeShadowBlur: undefined,
        nodeShadowOffsetY: undefined,
        nodeShadowColor: undefined,
        textShadow: false,
        textShadowPreset: undefined,
        textShadowColor: undefined,
        textShadowBlur: undefined,
        textShadowOffsetX: undefined,
        textShadowOffsetY: undefined,
        applyTextShadowToBody: undefined,
        imageShadow: undefined,
        imageShadowPreset: undefined,
        imageShadowBlur: undefined,
        imageShadowColor: undefined,
        edgeShadow: undefined,
        edgeShadowPreset: undefined,
        edgeShadowBlur: undefined,
        edgeShadowOffsetY: undefined,
        edgeShadowColor: undefined,
        tailLength: undefined,
        tailWidth: undefined,
        tailSide: undefined,
        tailOffset: undefined,
        tailStyle: undefined,
        bodyFontSize: 13,
        bodyBold: false,
        bodyItalic: false,
        bodyColor: undefined,
        bodyAlign: 'left',
      });
    }
  };

  return (
    <ErrorBoundary fallbackTitle="Error en el Editor de Mapas Mentales">
      <MainEditorLayout
        isPresentationMode={isPresentationMode}

      isOutlineOpen={isOutlineOpen}
      isOutlineFullscreen={isOutlineFullscreen}
      isToolPanelOpen={isToolPanelOpen}
      isFilterBarOpen={isFilterBarOpen}
      menuBar={
        <UnifiedTopBar
          mindMap={mindMap}
          selectedNode={selectedNode}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          isToolPanelOpen={isToolPanelOpen}
          isFilterBarOpen={isFilterBarOpen}
          isSelectionMode={isSelectionMode}
          historyCount={historyPast.length + historyFuture.length}
          uiTheme={uiTheme}
          onCycleTheme={() => setUiTheme((t) => getNextTheme(t))}
          onTitleChange={(newTitle) =>
            setMindMap((m) => ({ ...m, title: newTitle, updatedAt: Date.now() }))
          }
          onNewMap={() => {
            pushHistory(mindMap);
            setMindMap({
              ...BLANK_MAP,
              id: `map-${Date.now()}`,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            });
            setSelectedNodeId('root');
          }}
          onNewTab={() =>
            openMapInNewTab({
              ...BLANK_MAP,
              id: `map-${Date.now()}`,
              title: `Mapa ${openTabs.length + 1}`,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            })
          }
          isSplitView={isSplitView}
          onToggleSplitView={toggleSplitView}
          onOpenTemplates={() => setIsTemplatesModalOpen(true)}
          onOpenSavedMaps={() => setIsSavedMapsModalOpen(true)}
          onSaveMap={() => saveCurrentMap(mindMap)}
          onOpenImportModal={() => setIsExportModalOpen(true)}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onOpenHistoryTimeline={() => setIsHistoryModalOpen(true)}
          onAddChild={() => handleAddChild()}
          onAddSibling={() => handleAddSibling()}
          onAddFreeNode={() => handleAddFreeNode(220, -120)}
          onDeleteNode={() => handleDeleteNode()}
          onToggleFold={() => handleToggleFold()}
          onUnfoldOneLevel={() => handleUnfoldOneLevel()}
          onFoldOneLevel={() => handleFoldOneLevel()}
          onFoldAll={handleFoldAll}
          onUnfoldAll={handleUnfoldAll}
          onOpenConnectorModal={() => {
            setIsFindReplaceOpen(false);
            setConnectorSourceId(selectedNodeId || mindMap.rootId);
          }}
          onToggleCloud={() => {
            if (selectedNodeId) {
              const curr = mindMap.nodes[selectedNodeId];
              updateNode(selectedNodeId, {
                cloud: curr?.cloud?.enabled
                  ? undefined
                  : {
                      enabled: true,
                      color: '#3b82f6',
                      shape: 'cloud-scallop',
                      opacity: 0.08,
                      bgType: 'color',
                      borderColor: '#3b82f6',
                      borderWidth: 1.5,
                      borderDash: 'dashed',
                      shadow: true,
                    },
              });
            }
          }}
          onOpenIconPackModal={() => setIsIconPackModalOpen(true)}
          onOpenVectorGalleryModal={() => setIsVectorGalleryOpen(true)}
          onOpenFontGalleryModal={() => handleOpenFontGallery('title')}
          onChangeTheme={(themeId) => {
            pushHistory(mindMap);
            setMindMap((m) => ({ ...m, themeId, updatedAt: Date.now() }));
          }}
          onResetFormat={handleResetNodeFormat}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleFilterBar={() => setIsFilterBarOpen((f) => !f)}
          onToggleSelectionMode={() => setIsSelectionMode((v) => !v)}
          onAutoArrange={(mode) => {
            pushHistory(mindMap);
            setMindMap((m) => {
              const gaps =
                mode === 'compact'
                  ? { horizontalGap: 28, verticalGap: 14 }
                  : mode === 'spacious'
                  ? { horizontalGap: 80, verticalGap: 42 }
                  : mode === 'balanced'
                  ? { horizontalGap: 48, verticalGap: 26 }
                  : {};
              return { ...m, ...gaps, updatedAt: Date.now() };
            });
            setFocusTarget({ nodeId: mindMap.rootId, timestamp: Date.now() });
          }}
          onToggleGlobalVisibility={(key) => {
            pushHistory(mindMap);
            setMindMap((m) => ({ ...m, [key]: !m[key], updatedAt: Date.now() }));
          }}
          onToggleOutline={() => setIsOutlineOpen((o) => !o)}
          onToggleToolPanel={() => setIsToolPanelOpen((t) => !t)}
          onToggleFullscreen={() => {
            if (!document.fullscreenElement) {
              document.documentElement.requestFullscreen();
            } else {
              document.exitFullscreen();
            }
          }}
          onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
          onStartPresentation={(mode) => {
            if (mode === 'elaborate') {
              setPresentationType('elaborate');
            } else if (mode === 'classic') {
              setPresentationType('classic');
            } else {
              setPresentationType('dynamic');
            }
            setIsPresentationMode(true);
          }}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          onOpenPdfModal={() => setIsPdfModalOpen(true)}
          onOpenImageModal={(tab) => {
            setImageExportInitialTab(tab || 'image');
            setIsImageExportModalOpen(true);
          }}
          onOpenPresentationExportModal={() => setIsPresentationExportOpen(true)}
        />
      }
      tabsBar={
        <WorkspaceTabsBar
          openTabs={openTabs}
          activeTabId={activeTabId}
          isSplitView={isSplitView}
          onSwitchTab={switchTab}
          onCloseTab={closeTab}
          onNewTab={() =>
            openMapInNewTab({
              ...BLANK_MAP,
              id: `map-${Date.now()}`,
              title: `Mapa ${openTabs.length + 1}`,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            })
          }
          onToggleSplitView={toggleSplitView}
        />
      }
      filterBar={
        <FilterBar
          filterOptions={filterOptions}
          availableTags={availableTags}
          matchCount={searchMatches ? searchMatches.size : 0}
          isOpen={isFilterBarOpen}
          onClose={() => setIsFilterBarOpen(false)}
          onUpdateFilter={(up) => setFilterOptions((f) => ({ ...f, ...up }))}
          onClearFilter={() =>
            setFilterOptions({ query: '', showAncestors: true, showDescendants: true })
          }
          onOpenFindReplace={() => {
            setConnectorSourceId(null);
            setEditingConnector(null);
            setIsFindReplaceOpen(true);
          }}
        />
      }
      outlineView={
        <OutlineView
          mindMap={mindMap}
          selectedNodeId={selectedNodeId}
          isOpen={isOutlineOpen}
          isFullscreen={isOutlineFullscreen}
          onToggleFullscreen={() => setIsOutlineFullscreen((f) => !f)}
          onSelectNode={(id) => {
            setSelectedNodeId(id);
            setFocusTarget({ nodeId: id, timestamp: Date.now() });
          }}
          onUpdateText={(id, text) => updateNode(id, { text })}
          onAddChild={(pid) => handleAddChild(pid)}
          onAddSibling={(sid) => handleAddSibling(sid)}
          onDeleteNode={(nid) => handleDeleteNode(nid)}
          onToggleFold={(fid) => handleToggleFold(fid)}
          onFoldAll={handleFoldAll}
          onUnfoldAll={handleUnfoldAll}
          onReattachFreeNode={(id) => handleToggleFreeFloating(id)}
          onClose={() => setIsOutlineOpen(false)}
        />
      }
      canvas={
        <>
          {/* Quick Reveal Floating Buttons */}
          {!isOutlineOpen && !isOutlineFullscreen && !isPresentationMode && (
            <button
              type="button"
              onClick={() => setIsOutlineOpen(true)}
              title="Mostrar panel lateral de esquema (Alt+O)"
              className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-xl shadow-md text-slate-700 hover:text-indigo-600 hover:border-indigo-300 text-xs font-semibold transition-all hover:scale-105 active:scale-95 group cursor-pointer"
            >
              <ListTree className="w-3.5 h-3.5 text-indigo-600 group-hover:scale-110 transition-transform" />
              <span>Esquema</span>
            </button>
          )}

          {!isToolPanelOpen && !isOutlineFullscreen && !isPresentationMode && (
            <button
              type="button"
              onClick={() => setIsToolPanelOpen(true)}
              title="Mostrar panel de propiedades (Alt+P)"
              className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-xl shadow-md text-slate-700 hover:text-blue-600 hover:border-blue-300 text-xs font-semibold transition-all hover:scale-105 active:scale-95 group cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
              <span>Propiedades</span>
            </button>
          )}

          {!isOutlineFullscreen && (() => {
            const secondaryTab = openTabs.find((t) => t.id === secondaryTabId) || openTabs[0];
            const secondaryMap = secondaryTab?.id === activeTabId ? mindMap : secondaryTab?.map || mindMap;
            const secondaryTheme = THEMES[secondaryMap.themeId] || THEMES.default;

            return (
              <div className="flex-1 flex w-full h-full min-h-0 overflow-hidden relative">
                <div
                  className="relative h-full min-w-0 flex flex-col overflow-hidden"
                  style={isSplitView ? { width: `${splitRatio * 100}%` } : { width: '100%' }}
                >
                  <MindMapCanvas
                    mindMap={mindMap}
                    theme={currentTheme}
                    selectedNodeId={selectedNodeId}
                    editingNodeId={editingNodeId}
                    searchMatches={searchMatches}
                    hideNonMatching={Boolean(filterOptions.hideNonMatching)}
                    focusTarget={focusTarget}
                    onSelectNode={(id) => setSelectedNodeId(id)}
                    onStartEditing={(id) => setEditingNodeId(id)}
                    onFinishEditing={() => setEditingNodeId(null)}
                    onUpdateNodeText={(id, text) => updateNode(id, { text })}
                    onAddChildNode={(pid) => handleAddChild(pid)}
                    onAddSiblingNode={(sid) => handleAddSibling(sid)}
                    onDeleteNode={(nid) => handleDeleteNode(nid)}
                    onToggleFoldNode={(fid) => handleToggleFold(fid)}
                    onReparentNode={handleReparentNode}
                    onOpenNotePanel={(nid) => {
                      setSelectedNodeId(nid);
                      setIsToolPanelOpen(true);
                    }}
                    onOpenConnectorModal={(fromId) => {
                      setIsFindReplaceOpen(false);
                      setConnectorSourceId(fromId);
                    }}
                    onOpenPasswordModal={(nid) => setPasswordNodeId(nid)}
                    onEditConnector={(conn) => {
                      setIsFindReplaceOpen(false);
                      setEditingConnector(conn);
                    }}
                    onDeleteConnector={(connectorId) => {
                      pushHistory(mindMap);
                      setMindMap((m) => ({
                        ...m,
                        connectors: (m.connectors || []).filter((c) => c.id !== connectorId),
                        updatedAt: Date.now(),
                      }));
                    }}
                    onToggleCloud={(nid) => {
                      const curr = mindMap.nodes[nid];
                      updateNode(nid, {
                        cloud: curr?.cloud?.enabled
                          ? undefined
                          : {
                              enabled: true,
                              color: '#3b82f6',
                              shape: 'cloud-scallop',
                              opacity: 0.08,
                              bgType: 'color',
                              borderColor: '#3b82f6',
                              borderWidth: 1.5,
                              borderDash: 'dashed',
                              shadow: true,
                            },
                      });
                    }}
                    onCopyNode={handleCopyNode}
                    onCopySingleNode={handleCopySingleNode}
                    onCutNode={handleCutNode}
                    onCutSingleNode={handleCutSingleNode}
                    onPasteNode={handlePasteNode}
                    onPasteAsSibling={handlePasteAsSibling}
                    onApplyStyleToChildren={handleApplyStyleToChildren}
                    onApplyStyleToSiblings={handleApplyStyleToSiblings}
                    isPresentationMode={isPresentationMode && presentationType === 'dynamic'}
                    onClosePresentation={() => setIsPresentationMode(false)}
                    onUpdateMindMap={(updated) => setMindMap(updated)}
                    onViewportChange={setViewport}
                    onUpdateConnector={(connectorId, updates) => {
                      pushHistory(mindMap);
                      setMindMap((m) => ({
                        ...m,
                        connectors: (m.connectors || []).map((c) =>
                          c.id === connectorId ? { ...c, ...updates } : c
                        ),
                        updatedAt: Date.now(),
                      }));
                    }}
                  />
                </div>

                {isSplitView && (
                  <>
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      aria-label="Redimensionar vista dividida"
                      title="Arrastra para ajustar el ancho"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                        if (!parentRect || parentRect.width === 0) return;
                        const onMove = (ev: MouseEvent) => {
                          setSplitRatio((ev.clientX - parentRect.left) / parentRect.width);
                        };
                        const onUp = () => {
                          window.removeEventListener('mousemove', onMove);
                          window.removeEventListener('mouseup', onUp);
                        };
                        window.addEventListener('mousemove', onMove);
                        window.addEventListener('mouseup', onUp);
                      }}
                      className="w-1.5 bg-[var(--sp-border)] hover:bg-blue-500/70 cursor-col-resize shrink-0 transition-colors z-10"
                    />
                    <div className="flex-1 h-full min-w-0 flex flex-col overflow-hidden bg-[var(--sp-bg)]">
                      <div className="h-8 px-2.5 border-b border-[var(--sp-border)] bg-[var(--sp-bg2)] flex items-center justify-between gap-2 text-[11px] shrink-0">
                        <span className="font-semibold text-[var(--sp-muted)] shrink-0">
                          Vista secundaria:
                        </span>
                        <select
                          aria-label="Mapa en vista secundaria"
                          value={secondaryTab?.id || activeTabId}
                          onChange={(e) => setSecondaryTabId(e.target.value)}
                          className="flex-1 min-w-0 bg-[var(--sp-bg)] border border-[var(--sp-border)] rounded px-1.5 py-0.5 text-[10.5px] text-[var(--sp-text)] outline-none"
                        >
                          {openTabs.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title || 'Sin título'}
                              {t.id === activeTabId ? ' (Actual)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1 relative overflow-hidden">
                        <MindMapCanvas
                          mindMap={secondaryMap}
                          theme={secondaryTheme}
                          selectedNodeId={null}
                          editingNodeId={null}
                          onSelectNode={() => {}}
                          onStartEditing={() => {}}
                          onFinishEditing={() => {}}
                          onUpdateNodeText={() => {}}
                          onAddChildNode={() => {}}
                          onAddSiblingNode={() => {}}
                          onDeleteNode={() => {}}
                          onToggleFoldNode={() => {}}
                          onReparentNode={() => {}}
                          onOpenNotePanel={() => {}}
                          onOpenConnectorModal={() => {}}
                          onToggleCloud={() => {}}
                          onCopyNode={() => {}}
                          onCutNode={() => {}}
                          onPasteNode={() => {}}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })()}
        </>
      }
      toolPanel={
        <ToolPanel
          isOpen={isToolPanelOpen}
          onClose={() => setIsToolPanelOpen(false)}
          onOpenConnectorModal={(fromId) => {
            setIsFindReplaceOpen(false);
            setConnectorSourceId(fromId || mindMap.rootId);
          }}
          onEditConnector={(conn) => {
            setIsFindReplaceOpen(false);
            setEditingConnector(conn);
          }}
          onOpenIconPackModal={() => setIsIconPackModalOpen(true)}
          onOpenVectorGalleryModal={(options) => {
            setVectorGalleryMode(options?.mode || 'add');
            setVectorGallerySlotIndex(options?.slotIndex ?? 0);
            setIsVectorGalleryOpen(true);
          }}
          onOpenFontGalleryModal={(target) => handleOpenFontGallery(target || 'title')}
        />
      }
      rightPanelOverlay={
        <>
          <ConnectorModal
            mindMap={mindMap}
            fromNodeId={connectorSourceId}
            connectorToEdit={editingConnector}
            isOpen={Boolean(connectorSourceId || editingConnector)}
            onClose={() => {
              setConnectorSourceId(null);
              setEditingConnector(null);
            }}
            onSaveConnector={(conn: Connector) => {
              pushHistory(mindMap);
              setMindMap((m) => {
                const existing = m.connectors || [];
                const isExisting = existing.some((c) => c.id === conn.id);
                return {
                  ...m,
                  connectors: isExisting
                    ? existing.map((c) => (c.id === conn.id ? conn : c))
                    : [...existing, conn],
                  updatedAt: Date.now(),
                };
              });
            }}
            onDeleteConnector={(connectorId: string) => {
              pushHistory(mindMap);
              setMindMap((m) => ({
                ...m,
                connectors: (m.connectors || []).filter((c) => c.id !== connectorId),
                updatedAt: Date.now(),
              }));
            }}
          />

          <FindReplaceModal
            isOpen={isFindReplaceOpen}
            mindMap={mindMap}
            initialQuery={filterOptions.query}
            onClose={() => setIsFindReplaceOpen(false)}
            onReplace={(options, targetNodeId) => replaceInMap(options, targetNodeId)}
            onJumpToNode={(nodeId) => navigateToInternalNode(nodeId)}
          />
        </>
      }
      statusBar={
        <StatusBar
          zoom={Math.round(viewport.zoom * 100)}
          positionX={Math.round(viewport.x)}
          positionY={Math.round(viewport.y)}
        />
      }
      presentationOverlay={
        <>
          {presentationType === 'classic' && (
            <PresentationMode
              mindMap={mindMap}
              onClose={() => setIsPresentationMode(false)}
              onEditNode={(nodeId) => {
                setSelectedNodeId(nodeId);
                setIsPresentationMode(false);
                setIsToolPanelOpen(true);
              }}
              onUpdateNode={updateNode}
            />
          )}

          {presentationType === 'elaborate' && (
            <ElaboratePresentationSystem
              mindMap={mindMap}
              onClose={() => setIsPresentationMode(false)}
              onUpdateMindMap={(updated) => setMindMap(updated)}
            />
          )}
        </>
      }
      modals={
        <>
          <IconPackModal
            isOpen={isIconPackModalOpen}
            onClose={() => setIsIconPackModalOpen(false)}
            selectedNodeId={selectedNodeId}
            selectedNodeText={selectedNode?.text}
            currentNodeIcons={selectedNode?.icons || []}
            onToggleIcon={(iconId) => {
              if (!selectedNodeId) return;
              const current = mindMap.nodes[selectedNodeId]?.icons || [];
              const updated = current.includes(iconId)
                ? current.filter((i) => i !== iconId)
                : [...current, iconId];
              updateNode(selectedNodeId, { icons: updated });
            }}
          />

          <VectorGalleryModal
            isOpen={isVectorGalleryOpen}
            onClose={() => setIsVectorGalleryOpen(false)}
            currentImageCount={
              mindMap.nodes[selectedNodeId || mindMap.rootId]
                ? getNodeImages(mindMap.nodes[selectedNodeId || mindMap.rootId]).length
                : 0
            }
            activeSlotIndex={vectorGallerySlotIndex}
            initialMode={vectorGalleryMode}
            onSelect={(dataUri, mode) => {
              const targetId = selectedNodeId || mindMap.rootId;
              const targetNode = mindMap.nodes[targetId];
              if (!targetId || !targetNode) return;
              const current = getNodeImages(targetNode);
              const safeIdx = current.length > 0 ? Math.min(vectorGallerySlotIndex, current.length - 1) : 0;

              if ((mode === 'replace' || current.length >= MAX_NODE_IMAGES) && current.length > 0) {
                const next = current.map((img, idx) => (idx === safeIdx ? { ...img, url: dataUri } : img));
                updateNode(targetId, buildNodeImageUpdates(next));
              } else {
                const next = [
                  ...current,
                  createNodeImageItem(dataUri, {
                    position: isCompassPosition(targetNode.imagePosition) ? targetNode.imagePosition : 'top',
                  }),
                ];
                updateNode(
                  targetId,
                  buildNodeImageUpdates(next, {
                    imagePosition: targetNode.imagePosition || 'top',
                  })
                );
              }
            }}
          />

          <FontGalleryModal
            isOpen={isFontGalleryOpen}
            onClose={() => setIsFontGalleryOpen(false)}
            currentFontFamily={mindMap.nodes[selectedNodeId || mindMap.rootId]?.fontFamily}
            currentBodyFontFamily={mindMap.nodes[selectedNodeId || mindMap.rootId]?.bodyFontFamily}
            initialTarget={fontGalleryTarget}
            nodeText={mindMap.nodes[selectedNodeId || mindMap.rootId]?.text}
            onApply={handleApplyFontFromGallery}
          />

          <ExportImportModal
            mindMap={mindMap}
            isOpen={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
            onOpenPdfModal={() => setIsPdfModalOpen(true)}
            onOpenImageModal={(tab) => {
              setImageExportInitialTab(tab || 'image');
              setIsImageExportModalOpen(true);
            }}
            onImportMap={(imported) => {
              pushHistory(mindMap);
              setMindMap(imported);
              setSelectedNodeId(imported.rootId);
            }}
          />

          <ShortcutsModal
            isOpen={isShortcutsModalOpen}
            onClose={() => setIsShortcutsModalOpen(false)}
          />

          <TemplatesModal
            isOpen={isTemplatesModalOpen}
            onClose={() => setIsTemplatesModalOpen(false)}
            onSelectTemplate={(tmpl) => {
              pushHistory(mindMap);
              setMindMap(tmpl);
              setSelectedNodeId(tmpl.rootId);
            }}
          />

          <SavedMapsModal
            isOpen={isSavedMapsModalOpen}
            currentMapId={mindMap.id}
            onClose={() => setIsSavedMapsModalOpen(false)}
            onSelectMap={(loaded) => {
              pushHistory(mindMap);
              setMindMap(loaded);
              setSelectedNodeId(loaded.rootId);
            }}
            onOpenInNewTab={(loaded) => openMapInNewTab(loaded)}
            onNewMap={() => {
              pushHistory(mindMap);
              setMindMap({
                ...BLANK_MAP,
                id: `map-${Date.now()}`,
                createdAt: Date.now(),
                updatedAt: Date.now(),
              });
              setSelectedNodeId('root');
            }}
          />

          <PasswordModal
            isOpen={Boolean(passwordNodeId)}
            mode={
              passwordNodeId && mindMap.nodes[passwordNodeId]?.encryptedBranch
                ? 'unlock'
                : 'lock'
            }
            nodeTitle={
              (passwordNodeId && mindMap.nodes[passwordNodeId]?.text) || 'Rama seleccionada'
            }
            onClose={() => setPasswordNodeId(null)}
            onConfirm={async (password) => {
              if (!passwordNodeId) return;
              if (mindMap.nodes[passwordNodeId]?.encryptedBranch) {
                await unlockBranchWithPassword(passwordNodeId, password);
              } else {
                await lockBranchWithPassword(passwordNodeId, password);
              }
            }}
          />

          <CommandPaletteModal
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            mindMap={mindMap}
            selectedNodeId={selectedNodeId}
            onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
            onFocusNode={(nodeId) => setFocusTarget({ nodeId, timestamp: Date.now() })}
            onAddChild={() => handleAddChild()}
            onAddSibling={() => handleAddSibling()}
            onDeleteNode={() => handleDeleteNode()}
            onToggleFold={() => handleToggleFold()}
            onFoldAll={handleFoldAll}
            onUnfoldAll={handleUnfoldAll}
            onEditNode={(nodeId) => {
              if (nodeId) setSelectedNodeId(nodeId);
              setEditingNodeId(nodeId || selectedNodeId || mindMap.rootId);
            }}
            onToggleOutline={() => setIsOutlineOpen((o) => !o)}
            onToggleToolPanel={() => setIsToolPanelOpen((t) => !t)}
            onToggleFilterBar={() => setIsFilterBarOpen((f) => !f)}
            onStartPresentation={(mode) => {
              if (mode === 'elaborate') {
                setPresentationType('elaborate');
              } else if (mode === 'classic') {
                setPresentationType('classic');
              } else {
                setPresentationType('dynamic');
              }
              setIsPresentationMode(true);
            }}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onOpenHistoryTimeline={() => setIsHistoryModalOpen(true)}
            canUndo={historyPast.length > 0}
            canRedo={historyFuture.length > 0}
            onOpenTemplates={() => setIsTemplatesModalOpen(true)}
            onOpenSavedMaps={() => setIsSavedMapsModalOpen(true)}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            onOpenPdfModal={() => setIsPdfModalOpen(true)}
            onOpenImageModal={(tab) => {
              setImageExportInitialTab(tab || 'image');
              setIsImageExportModalOpen(true);
            }}
            onOpenPresentationExportModal={() => setIsPresentationExportOpen(true)}
            onOpenImportModal={() => setIsExportModalOpen(true)}
            onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
            onOpenConnectorModal={() => {
            setIsFindReplaceOpen(false);
            setConnectorSourceId(selectedNodeId || mindMap.rootId);
          }}
            onOpenIconPackModal={() => setIsIconPackModalOpen(true)}
            onOpenVectorGalleryModal={() => setIsVectorGalleryOpen(true)}
            onOpenFontGalleryModal={() => handleOpenFontGallery('title')}
            onUpdateMapTheme={(themeId) => {
              pushHistory(mindMap);
              setMindMap((m) => ({ ...m, themeId, updatedAt: Date.now() }));
            }}
            onUpdateMapLayout={(layout) => {
              pushHistory(mindMap);
              setMindMap((m) => ({ ...m, layout, updatedAt: Date.now() }));
            }}
            onChangeShape={(shape) => {
              if (selectedNode) updateNode(selectedNode.id, { shape });
            }}
            onToggleCloud={() => {
              if (selectedNodeId) {
                const curr = mindMap.nodes[selectedNodeId];
                updateNode(selectedNodeId, {
                  cloud: curr?.cloud?.enabled
                    ? undefined
                    : {
                        enabled: true,
                        color: '#3b82f6',
                        shape: 'cloud-scallop',
                        opacity: 0.08,
                        bgType: 'color',
                        borderColor: '#3b82f6',
                        borderWidth: 1.5,
                        borderDash: 'dashed',
                        shadow: true,
                      },
                });
              }
            }}
            onToggleFullscreen={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
              } else {
                document.exitFullscreen();
              }
            }}
            onResetFormat={handleResetNodeFormat}
            uiTheme={uiTheme}
            onChangeUiTheme={(theme) => setUiTheme(theme)}
            onToggleGlobalVisibility={(key) => {
              pushHistory(mindMap);
              setMindMap((m) => ({ ...m, [key]: !m[key], updatedAt: Date.now() }));
            }}
            onToggleNodeShadow={() => {
              if (selectedNodeId) {
                const curr = mindMap.nodes[selectedNodeId];
                const next = !curr.nodeShadow;
                updateNode(selectedNodeId, {
                  nodeShadow: next,
                  nodeShadowPreset: next ? curr.nodeShadowPreset || 'soft' : undefined,
                });
              }
            }}
            onToggleEdgeShadow={() => {
              pushHistory(mindMap);
              setMindMap((m) => ({
                ...m,
                edgeShadow: !m.edgeShadow,
                edgeShadowPreset: !m.edgeShadow ? m.edgeShadowPreset || 'soft' : undefined,
                updatedAt: Date.now(),
              }));
            }}
            onSaveMap={() => saveCurrentMap(mindMap)}
            onNewMap={() => {
              pushHistory(mindMap);
              setMindMap({
                ...BLANK_MAP,
                id: `map-${Date.now()}`,
                createdAt: Date.now(),
                updatedAt: Date.now(),
              });
              setSelectedNodeId('root');
            }}
            onCopyNode={handleCopyNode}
            onCutNode={handleCutNode}
            onPasteNode={handlePasteNode}
            onRandomizeColors={handleRandomizeEdgeColors}
            onApplyStyleToChildren={() => selectedNodeId && handleApplyStyleToChildren(selectedNodeId)}
            onApplyStyleToSiblings={() => selectedNodeId && handleApplyStyleToSiblings(selectedNodeId)}
            onSelectAllNodes={selectAllNodes}
            onJoinNodes={(sep) => handleJoinNodes(sep)}
            onSplitNodeLines={() => handleSplitNode()}
            onSortChildren={(criterion, dir) => handleSortChildren(undefined, criterion, dir)}
            onUnfoldOneLevel={() => handleUnfoldOneLevel()}
            onFoldOneLevel={() => handleFoldOneLevel()}
            onToggleAlwaysUnfolded={() => handleToggleAlwaysUnfolded()}
            onCopyFormat={() => handleCopyFormat()}
            onPasteFormat={() => handlePasteFormat()}
            onCreateSummaryNode={() => handleCreateSummaryNode()}
            onAddFreeNode={() => handleAddFreeNode(220, -120)}
            onSetAutoNumbering={(mode) => updateMapAutoNumbering(mode)}
          />

          <PdfExportModal
            mindMap={mindMap}
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
          />

          <ImageExportModal
            mindMap={mindMap}
            isOpen={isImageExportModalOpen}
            onClose={() => setIsImageExportModalOpen(false)}
            initialTab={imageExportInitialTab}
          />

          <PresentationExportModal
            mindMap={mindMap}
            isOpen={isPresentationExportOpen}
            onClose={() => setIsPresentationExportOpen(false)}
          />

          <HistoryTimelineModal
            isOpen={isHistoryModalOpen}
            onClose={() => setIsHistoryModalOpen(false)}
            historyPast={historyPast}
            historyFuture={historyFuture}
            currentMindMap={mindMap}
            onJumpToHistory={handleJumpToHistory}
          />
        </>
      }
    />
  </ErrorBoundary>
);
}

