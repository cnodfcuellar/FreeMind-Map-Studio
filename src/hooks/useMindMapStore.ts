import { create } from 'zustand';
import type {
  MindMap,
  MindNode,
  Connector,
  EdgeStyle,
  EdgeBorderStyle,
  EdgeDotShape,
  EdgeProfile,
  LayoutType,
  BackgroundPatternStyle,
  FilterOptions,
  NodeJoinSeparator,
  SortChildrenCriterion,
  SortDirection,
  AutoNumberingMode,
  NodeChildLayout,
  SummaryBraceStyle,
  SummaryNodeGroup,
  NamedNodeStyle,
  MapTabItem,
} from '../types/mindmap';
import { loadCurrentMap, loadMapById, saveCurrentMap } from '../utils/storage';
import { applyThemeRestyle, applyBackgroundUpdate } from '../utils/mapTheme';
import { MAX_NODE_IMAGES, getNodeImages, buildNodeImageUpdates } from '../utils/nodeImages';
import { applyReplaceInMap, type FindReplaceOptions } from '../utils/findReplace';
import {
  encryptJsonPayload,
  decryptJsonPayload,
  extractBranchSecret,
  restoreBranchSecret,
  type EncryptedBranchSecret,
} from '../utils/cryptoUtils';

export const MAX_HISTORY_STEPS = 64;

export interface MapEdgeLineParamsUpdate {
  edgeSecondaryColor?: string;
  edgeBorderGap?: number;
  edgeDashLength?: number;
  edgeDashSpace?: number;
  edgeDotShape?: EdgeDotShape;
  edgeDotSpacing?: number;
  edgeZigzagHeight?: number;
  edgeZigzagFreq?: number;
  edgeWaveHeight?: number;
  edgeWaveWidth?: number;
}

interface MindMapStore {
  // Estado base
  mindMap: MindMap;
  historyPast: MindMap[];
  historyFuture: MindMap[];
  selectedNodeId: string | null;
  selectedNodeIds: string[];
  editingNodeId: string | null;
  focusTarget: { nodeId: string; timestamp: number } | null;

  // Modos de visualización y paneles
  isOutlineOpen: boolean;
  isOutlineFullscreen: boolean;
  isPresentationMode: boolean;
  isToolPanelOpen: boolean;
  isFilterBarOpen: boolean;
  isSelectionMode: boolean;

  // Filtro y búsqueda
  filterOptions: FilterOptions;

  // Portapapeles (Copy/Cut/Paste) y Formato (Alt+Shift+C / V)
  clipboard: { node: MindNode; subNodes: Record<string, MindNode>; isCut: boolean } | null;
  styleClipboard: Partial<MindNode> | null;
  // v3.3 #09: Ancla rápida para enlaces internos (#nodeId)
  linkAnchorNodeId: string | null;
  // v3.5 #16: Pestañas múltiples y Vista Dividida (Split view)
  openTabs: MapTabItem[];
  activeTabId: string;
  isSplitView: boolean;
  splitRatio: number;
  secondaryTabId: string | null;

  // Acciones de estado
  setMindMap: (mapOrUpdater: MindMap | ((prev: MindMap) => MindMap)) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedNodeIds: (ids: string[], primaryId?: string | null) => void;
  toggleNodeSelection: (id: string) => void;
  selectRangeSiblings: (id: string) => void;
  selectAllNodes: () => void;
  setEditingNodeId: (id: string | null) => void;
  setFocusTarget: (target: { nodeId: string; timestamp: number } | null) => void;
  setIsOutlineOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setIsOutlineFullscreen: (fullscreen: boolean | ((prev: boolean) => boolean)) => void;
  setIsPresentationMode: (mode: boolean | ((prev: boolean) => boolean)) => void;
  setIsToolPanelOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setIsFilterBarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setIsSelectionMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  setFilterOptions: (optionsOrUpdater: FilterOptions | ((prev: FilterOptions) => FilterOptions)) => void;

  // Historial Undo / Redo
  pushHistory: (map: MindMap) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleJumpToHistory: (targetIndex: number) => void;

  // CRUD y Mutaciones de nodos
  updateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  updateNodesBatch: (nodeIds: string[], updates: Partial<MindNode>) => void;
  handleAddChild: (parentId?: string) => void;
  handleAddSibling: (siblingId?: string) => void;
  handleDeleteNode: (nodeIdToDelete?: string) => void;
  handleJoinNodes: (separator?: NodeJoinSeparator, nodeIds?: string[]) => void;
  handleSplitNode: (nodeId?: string, cursorPos?: number, overrideText?: string) => void;
  handleSortChildren: (
    parentId?: string,
    criterion?: SortChildrenCriterion,
    direction?: SortDirection,
    recursive?: boolean
  ) => void;
  handleToggleFold: (nodeId?: string) => void;
  handleToggleAlwaysUnfolded: (nodeId?: string) => void;
  handleUnfoldOneLevel: (nodeId?: string) => void;
  handleFoldOneLevel: (nodeId?: string) => void;
  handleFoldAll: () => void;
  handleUnfoldAll: () => void;
  handleReparentNode: (draggedId: string, targetParentId: string) => void;

  // Clipboard operations
  handleCopyNode: (nodeId?: string) => void;
  handleCopySingleNode: (nodeId?: string) => void;
  handleCutNode: (nodeId?: string) => void;
  handleCutSingleNode: (nodeId?: string) => void;
  handlePasteNode: (targetParentId?: string) => void;
  handlePasteAsSibling: (targetSiblingId?: string) => void;

  // Portapapeles de formato (Alt+Shift+C / V)
  handleCopyFormat: (nodeId?: string) => void;
  handlePasteFormat: (nodeIds?: string[]) => void;

  // Propagación de estilos
  handleApplyStyleToChildren: (nodeId?: string) => void;
  handleApplyStyleToSiblings: (nodeId?: string) => void;

  // Propagación exclusiva de iconos y su color
  handleApplyIconsToChildren?: (nodeId?: string) => void;
  handleApplyIconsToSiblings?: (nodeId?: string) => void;
  handleRandomizeEdgeColors: () => void;

  // Mutaciones Globales del Mapa y Conexiones (Fase 1: Desacoplamiento)
  updateMapTheme: (themeId: string) => void;
  updateMapLayout: (layout: LayoutType) => void;
  updateGlobalChildLayout: (childLayout: NodeChildLayout) => void;
  resetAllBranchLayouts: () => void;
  updateMapAutoNumbering: (mode: AutoNumberingMode) => void;
  handleCreateSummaryNode: (childIds?: string[], braceStyle?: SummaryBraceStyle) => void;
  handleDeleteSummaryNode: (summaryId: string) => void;
  handleAddFreeNode: (x: number, y: number) => void;
  handleMoveFreeNode: (nodeId: string, x: number, y: number, recordHistory?: boolean) => void;
  handleToggleFreeFloating: (nodeId?: string, initialPos?: { x: number; y: number }) => void;
  updateMapEdgeStyle: (edgeStyle: EdgeStyle) => void;
  updateMapEdgeWidth: (width: number) => void;
  updateMapEdgeProfile: (profile: EdgeProfile) => void;
  updateMapEdgeColor: (color?: string) => void;
  updateMapEdgeDash: (dash: EdgeBorderStyle) => void;
  updateMapEdgeLineParams: (updates: MapEdgeLineParamsUpdate) => void;
  updateMapEdgeShadow: (updates: {
    edgeShadow?: boolean;
    edgeShadowPreset?: 'soft' | 'deep' | 'glow';
    edgeShadowBlur?: number;
    edgeShadowOffsetY?: number;
    edgeShadowColor?: string;
  }) => void;
  updateMapBackgroundColor: (backgroundColor?: string) => void;
  updateMapBackground: (config: {
    backgroundColor?: string;
    backgroundPattern?: BackgroundPatternStyle;
    backgroundPatternColor?: string;
    backgroundPatternSize?: number;
    backgroundPatternOpacity?: number;
  }) => void;
  resetMapBackground: () => void;
  updateMapBackgroundPattern: (patternConfig: {
    pattern?: BackgroundPatternStyle;
    patternColor?: string;
    patternSize?: number;
    patternOpacity?: number;
  }) => void;
  updateMapSpacing: (horizontalGap: number, verticalGap: number) => void;
  updateMapVisibility: (visibility: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
    hideAllAttributes?: boolean;
    showAllNotesInline?: boolean;
  }) => void;
  deleteConnector: (connectorId: string) => void;
  updateConnector: (connectorId: string, updates: Partial<Connector>) => void;
  applyEdgeStyleToAllNodes: (edgeStyle: EdgeStyle) => void;
  applyEdgeProfileToAllNodes: (edgeProfile: EdgeProfile) => void;
  // v3.3 #06b: Estilos nombrados reutilizables y estilos por nivel
  createNamedStyleFromNode: (name: string, nodeId?: string) => void;
  applyNamedStyle: (styleId: string, targetIds?: string[]) => void;
  deleteNamedStyle: (styleId: string) => void;
  saveLevelStyleFromNode: (level: number, nodeId?: string) => void;
  clearLevelStyle: (level: number) => void;
  clearAllLevelStyles: () => void;
  applyLevelStylesToMap: () => void;
  toggleLevelStyles: (enabled: boolean) => void;
  // v3.3 #09: Enlaces internos (#NodeID y map:<id>#<nodeId>) y ancla rápida
  setLinkAnchorNodeId: (id: string | null) => void;
  linkNodeToAnchor: (sourceNodeId?: string) => void;
  navigateToInternalNode: (nodeId: string) => void;
  navigateToMapLink: (mapId: string, nodeId?: string) => boolean;
  // v3.3 #17: Detalles colapsables y modo Minimizar nodo
  toggleNodeBodyCollapsed: (nodeId: string) => void;
  toggleNodeMinimized: (nodeId?: string) => void;
  // v3.4 #13 y #14: Buscar/Reemplazar masivo y alternar tarea completada
  replaceInMap: (options: FindReplaceOptions, targetNodeId?: string) => number;
  toggleNodeTaskCompleted: (nodeId: string) => void;
  // v3.5 #15: Cifrado local con contraseña (AES-GCM 256-bit)
  lockBranchWithPassword: (nodeId: string, password: string) => Promise<void>;
  unlockBranchWithPassword: (nodeId: string, password: string) => Promise<void>;
  // v3.5 #16: Pestañas múltiples y Vista Dividida
  openMapInNewTab: (map: MindMap) => void;
  switchTab: (tabId: string) => void;
  closeTab: (tabId: string) => void;
  toggleSplitView: () => void;
  setSplitRatio: (ratio: number) => void;
  setSecondaryTabId: (tabId: string | null) => void;
}

const extractNodeStyleBundle = (sourceNode: MindNode): Partial<MindNode> => {
  return {
    shape: sourceNode.shape,
    tailLength: sourceNode.tailLength,
    tailWidth: sourceNode.tailWidth,
    tailSide: sourceNode.tailSide,
    tailOffset: sourceNode.tailOffset,
    tailStyle: sourceNode.tailStyle,
    color: sourceNode.color,
    bgType: sourceNode.bgType,
    gradientColor1: sourceNode.gradientColor1,
    gradientColor2: sourceNode.gradientColor2,
    gradientDirection: sourceNode.gradientDirection,
    nodePattern: sourceNode.nodePattern,
    nodePatternColor: sourceNode.nodePatternColor,
    nodePatternSize: sourceNode.nodePatternSize,
    nodePatternOpacity: sourceNode.nodePatternOpacity,
    borderColor: sourceNode.borderColor,
    borderWidth: sourceNode.borderWidth,
    borderDash: sourceNode.borderDash,
    borderStyle: sourceNode.borderStyle,
    borderGap: sourceNode.borderGap,
    borderColorInner: sourceNode.borderColorInner,
    borderColorOuter: sourceNode.borderColorOuter,
    borderDashLength: sourceNode.borderDashLength,
    borderDashSpace: sourceNode.borderDashSpace,
    borderDotShape: sourceNode.borderDotShape,
    borderDotSpacing: sourceNode.borderDotSpacing,
    borderZigzagHeight: sourceNode.borderZigzagHeight,
    borderZigzagFreq: sourceNode.borderZigzagFreq,
    borderWaveHeight: sourceNode.borderWaveHeight,
    borderWaveWidth: sourceNode.borderWaveWidth,
    nodeShadow: sourceNode.nodeShadow,
    nodeShadowPreset: sourceNode.nodeShadowPreset,
    nodeShadowBlur: sourceNode.nodeShadowBlur,
    nodeShadowOffsetY: sourceNode.nodeShadowOffsetY,
    nodeShadowColor: sourceNode.nodeShadowColor,
    textShadow: sourceNode.textShadow,
    textShadowPreset: sourceNode.textShadowPreset,
    textShadowColor: sourceNode.textShadowColor,
    textShadowBlur: sourceNode.textShadowBlur,
    textShadowOffsetX: sourceNode.textShadowOffsetX,
    textShadowOffsetY: sourceNode.textShadowOffsetY,
    applyTextShadowToBody: sourceNode.applyTextShadowToBody,
    imageShadow: sourceNode.imageShadow,
    imageShadowPreset: sourceNode.imageShadowPreset,
    imageShadowBlur: sourceNode.imageShadowBlur,
    imageShadowColor: sourceNode.imageShadowColor,
    textColor: sourceNode.textColor,
    fontSize: sourceNode.fontSize,
    bold: sourceNode.bold,
    italic: sourceNode.italic,
    fontFamily: sourceNode.fontFamily,
    textAlign: sourceNode.textAlign,
    edgeColor: sourceNode.edgeColor,
    edgeSecondaryColor: sourceNode.edgeSecondaryColor,
    edgeStyle: sourceNode.edgeStyle,
    edgeWidth: sourceNode.edgeWidth,
    edgeDash: sourceNode.edgeDash,
    edgeBorderStyle: sourceNode.edgeBorderStyle,
    edgeBorderGap: sourceNode.edgeBorderGap,
    edgeDashLength: sourceNode.edgeDashLength,
    edgeDashSpace: sourceNode.edgeDashSpace,
    edgeDotShape: sourceNode.edgeDotShape,
    edgeDotSpacing: sourceNode.edgeDotSpacing,
    edgeZigzagHeight: sourceNode.edgeZigzagHeight,
    edgeZigzagFreq: sourceNode.edgeZigzagFreq,
    edgeWaveHeight: sourceNode.edgeWaveHeight,
    edgeWaveWidth: sourceNode.edgeWaveWidth,
    edgeProfile: sourceNode.edgeProfile,
    edgeShadow: sourceNode.edgeShadow,
    edgeShadowPreset: sourceNode.edgeShadowPreset,
    edgeShadowBlur: sourceNode.edgeShadowBlur,
    edgeShadowOffsetY: sourceNode.edgeShadowOffsetY,
    edgeShadowColor: sourceNode.edgeShadowColor,
    customWidth: sourceNode.customWidth,
    customHeight: sourceNode.customHeight,
  };
};

const CONTENT_UNIQUE_NODE_KEYS = new Set<string>([
  'text',
  'body',
  'note',
  'link',
  'imageUrl',
  'images',
]);

const makeNodeId = (seed?: number): string => {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 6);
  return seed !== undefined ? `node-${ts}-${seed}-${rand}` : `node-${ts}-${rand}`;
};

const parseNodeIdTimestamp = (id: string): number => {
  const match = id.match(/(\d{10,14})/);
  return match ? Number(match[1]) : 0;
};

const getNodeSortDate = (node: MindNode): number => {
  if (typeof node.updatedAt === 'number') return node.updatedAt;
  if (typeof node.createdAt === 'number') return node.createdAt;
  return parseNodeIdTimestamp(node.id);
};

const isNodeDescendantOf = (
  nodes: Record<string, MindNode>,
  ancestorId: string,
  candidateId: string
): boolean => {
  const visited = new Set<string>();
  const stack = [...(nodes[ancestorId]?.children || [])];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === candidateId) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    const currNode = nodes[current];
    if (currNode?.children) {
      stack.push(...currNode.children);
    }
  }
  return false;
};

export const useMindMapStore = create<MindMapStore>((set, get) => {
  const initialMap = loadCurrentMap();
  const initialTabId = `tab-${initialMap.id}`;

  return {
    mindMap: initialMap,
    historyPast: [],
    historyFuture: [],
    selectedNodeId: initialMap.rootId,
    selectedNodeIds: [initialMap.rootId],
    editingNodeId: null,
    focusTarget: null,
    isOutlineOpen: false,
    isOutlineFullscreen: false,
    isPresentationMode: false,
    isToolPanelOpen: true,
    isFilterBarOpen: false,
    isSelectionMode: false,
    filterOptions: {
      query: '',
      showAncestors: true,
      showDescendants: true,
    },
    clipboard: null,
    styleClipboard: null,
    linkAnchorNodeId: null,
    openTabs: [
      {
        id: initialTabId,
        mapId: initialMap.id,
        title: initialMap.title || 'Sin título',
        map: initialMap,
      },
    ],
    activeTabId: initialTabId,
    isSplitView: false,
    splitRatio: 0.5,
    secondaryTabId: null,

    setMindMap: (mapOrUpdater) => {
      set((state) => {
        const nextMap = typeof mapOrUpdater === 'function' ? mapOrUpdater(state.mindMap) : mapOrUpdater;
        saveCurrentMap(nextMap);
        const nextTabs = state.openTabs.map((t) =>
          t.id === state.activeTabId
            ? { ...t, mapId: nextMap.id, title: nextMap.title || 'Sin título', map: nextMap }
            : t
        );
        return { mindMap: nextMap, openTabs: nextTabs };
      });
    },

    setSelectedNodeId: (id) =>
      set({
        selectedNodeId: id,
        selectedNodeIds: id ? [id] : [],
      }),

    setSelectedNodeIds: (ids, primaryId) => {
      const { mindMap } = get();
      const uniqueValid = Array.from(new Set(ids)).filter((id) => Boolean(mindMap.nodes[id]));
      const nextPrimary =
        primaryId !== undefined
          ? primaryId && mindMap.nodes[primaryId]
            ? primaryId
            : uniqueValid[0] ?? null
          : uniqueValid[0] ?? null;
      set({
        selectedNodeIds: uniqueValid,
        selectedNodeId: nextPrimary,
      });
    },

    toggleNodeSelection: (id) => {
      const { mindMap, selectedNodeIds, selectedNodeId } = get();
      if (!mindMap.nodes[id]) return;

      const exists = selectedNodeIds.includes(id);
      if (exists) {
        const remaining = selectedNodeIds.filter((x) => x !== id);
        set({
          selectedNodeIds: remaining,
          selectedNodeId:
            selectedNodeId === id ? remaining[0] ?? null : selectedNodeId ?? remaining[0] ?? null,
        });
      } else {
        const next = [...selectedNodeIds, id];
        set({
          selectedNodeIds: next,
          selectedNodeId: id,
        });
      }
    },

    selectRangeSiblings: (id) => {
      const { mindMap, selectedNodeId } = get();
      const targetNode = mindMap.nodes[id];
      if (!targetNode) return;

      if (!selectedNodeId || !mindMap.nodes[selectedNodeId] || selectedNodeId === id) {
        set({ selectedNodeId: id, selectedNodeIds: [id] });
        return;
      }

      const anchorNode = mindMap.nodes[selectedNodeId];
      if (anchorNode.parentId && anchorNode.parentId === targetNode.parentId) {
        const parent = mindMap.nodes[anchorNode.parentId];
        if (parent) {
          const idxA = parent.children.indexOf(selectedNodeId);
          const idxB = parent.children.indexOf(id);
          if (idxA !== -1 && idxB !== -1) {
            const start = Math.min(idxA, idxB);
            const end = Math.max(idxA, idxB);
            const range = parent.children.slice(start, end + 1);
            set({ selectedNodeIds: range, selectedNodeId: id });
            return;
          }
        }
      }

      set({ selectedNodeIds: [selectedNodeId, id], selectedNodeId: id });
    },

    selectAllNodes: () => {
      const { mindMap, selectedNodeId } = get();
      const allIds = Object.keys(mindMap.nodes);
      const nextPrimary =
        selectedNodeId && mindMap.nodes[selectedNodeId] ? selectedNodeId : mindMap.rootId;
      set({
        selectedNodeIds: allIds,
        selectedNodeId: allIds.length > 0 ? nextPrimary : null,
      });
    },
    setEditingNodeId: (id) => set({ editingNodeId: id }),
    setFocusTarget: (target) => set({ focusTarget: target }),
    setIsOutlineOpen: (val) =>
      set((s) => ({ isOutlineOpen: typeof val === 'function' ? val(s.isOutlineOpen) : val })),
    setIsOutlineFullscreen: (val) =>
      set((s) => ({ isOutlineFullscreen: typeof val === 'function' ? val(s.isOutlineFullscreen) : val })),
    setIsPresentationMode: (val) =>
      set((s) => ({ isPresentationMode: typeof val === 'function' ? val(s.isPresentationMode) : val })),
    setIsToolPanelOpen: (val) =>
      set((s) => ({ isToolPanelOpen: typeof val === 'function' ? val(s.isToolPanelOpen) : val })),
    setIsFilterBarOpen: (val) =>
      set((s) => ({ isFilterBarOpen: typeof val === 'function' ? val(s.isFilterBarOpen) : val })),
    setIsSelectionMode: (val) =>
      set((s) => ({ isSelectionMode: typeof val === 'function' ? val(s.isSelectionMode) : val })),
    setFilterOptions: (val) =>
      set((s) => ({ filterOptions: typeof val === 'function' ? val(s.filterOptions) : val })),

    pushHistory: (current) => {
      set((state) => ({
        historyPast: [...state.historyPast.slice(-(MAX_HISTORY_STEPS - 1)), current],
        historyFuture: [],
      }));
    },

    handleUndo: () => {
      const { historyPast, mindMap } = get();
      if (historyPast.length === 0) return;
      const previous = historyPast[historyPast.length - 1];
      const newPast = historyPast.slice(0, -1);

      set((s) => ({
        historyFuture: [mindMap, ...s.historyFuture],
        historyPast: newPast,
        mindMap: previous,
      }));
      saveCurrentMap(previous);
    },

    handleRedo: () => {
      const { historyFuture, mindMap } = get();
      if (historyFuture.length === 0) return;
      const next = historyFuture[0];
      const newFuture = historyFuture.slice(1);

      set((s) => ({
        historyPast: [...s.historyPast, mindMap],
        historyFuture: newFuture,
        mindMap: next,
      }));
      saveCurrentMap(next);
    },

    handleJumpToHistory: (targetIndex: number) => {
      const { historyPast, historyFuture, mindMap, selectedNodeId } = get();
      const allMaps = [...historyPast, mindMap, ...historyFuture];
      if (targetIndex < 0 || targetIndex >= allMaps.length) return;
      const currentIdx = historyPast.length;
      if (targetIndex === currentIdx) return;

      const targetMap = allMaps[targetIndex];
      const newPast = allMaps.slice(0, targetIndex);
      const newFuture = allMaps.slice(targetIndex + 1);

      let newSelectedId = selectedNodeId;
      if (!newSelectedId || !targetMap.nodes[newSelectedId]) {
        newSelectedId = targetMap.rootId;
      }

      set({
        mindMap: targetMap,
        historyPast: newPast,
        historyFuture: newFuture,
        selectedNodeId: newSelectedId,
        selectedNodeIds: newSelectedId ? [newSelectedId] : [],
        editingNodeId: null,
      });
      saveCurrentMap(targetMap);
    },

    updateNodesBatch: (nodeIds, updates) => {
      const { mindMap, pushHistory } = get();
      const uniqueIds = Array.from(new Set(nodeIds)).filter((id) => Boolean(mindMap.nodes[id]));
      if (uniqueIds.length === 0) return;

      pushHistory(mindMap);
      const now = Date.now();
      const updatedNodes = { ...mindMap.nodes };
      uniqueIds.forEach((id) => {
        const existing = updatedNodes[id];
        if (existing) {
          updatedNodes[id] = {
            ...existing,
            updatedAt: now,
            ...updates,
          };
        }
      });

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: updatedNodes,
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    updateNode: (nodeId, updates) => {
      const { mindMap, selectedNodeIds, pushHistory, updateNodesBatch } = get();
      const existing = mindMap.nodes[nodeId];
      if (!existing) return;

      const hasContentUniqueKey = Object.keys(updates).some((k) => CONTENT_UNIQUE_NODE_KEYS.has(k));
      if (selectedNodeIds.length > 1 && selectedNodeIds.includes(nodeId) && !hasContentUniqueKey) {
        updateNodesBatch(selectedNodeIds, updates);
        return;
      }

      pushHistory(mindMap);
      const now = Date.now();

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: {
          ...mindMap.nodes,
          [nodeId]: {
            ...existing,
            updatedAt: now,
            ...updates,
          },
        },
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleAddChild: (parentId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetParentId = parentId || selectedNodeId || mindMap.rootId;
      const targetParent = mindMap.nodes[targetParentId];
      if (!targetParent) return;

      pushHistory(mindMap);

      const newId = `node-${Date.now()}`;
      const isParentRoot = targetParent.id === mindMap.rootId;

      let side = targetParent.side;
      if (isParentRoot) {
        const rightCount = targetParent.children.filter((cid) => mindMap.nodes[cid]?.side === 'right').length;
        const leftCount = targetParent.children.filter((cid) => mindMap.nodes[cid]?.side === 'left').length;
        side = rightCount <= leftCount ? 'right' : 'left';
      }

      const newNode: MindNode = {
        id: newId,
        text: 'Nueva Idea',
        parentId: targetParentId,
        children: [],
        side,
        shape: 'bubble',
      };

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          [targetParentId]: {
            ...targetParent,
            folded: false,
            children: [...targetParent.children, newId],
          },
          [newId]: newNode,
        },
      };

      set({
        mindMap: nextMap,
        selectedNodeId: newId,
        selectedNodeIds: [newId],
        editingNodeId: newId,
      });
      saveCurrentMap(nextMap);
    },

    handleAddSibling: (siblingId) => {
      const { mindMap, selectedNodeId, pushHistory, handleAddChild } = get();
      const targetSiblingId = siblingId || selectedNodeId;
      if (!targetSiblingId || targetSiblingId === mindMap.rootId) {
        handleAddChild(mindMap.rootId);
        return;
      }

      const siblingNode = mindMap.nodes[targetSiblingId];
      if (!siblingNode || !siblingNode.parentId) return;

      const parentNode = mindMap.nodes[siblingNode.parentId];
      if (!parentNode) return;

      pushHistory(mindMap);

      const newId = `node-${Date.now()}`;
      const siblingIndex = parentNode.children.indexOf(targetSiblingId);

      const newNode: MindNode = {
        id: newId,
        text: 'Nueva Idea',
        parentId: parentNode.id,
        children: [],
        side: siblingNode.side,
        shape: siblingNode.shape || 'bubble',
      };

      const newChildren = [...parentNode.children];
      newChildren.splice(siblingIndex + 1, 0, newId);

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          [parentNode.id]: {
            ...parentNode,
            children: newChildren,
          },
          [newId]: newNode,
        },
      };

      set({
        mindMap: nextMap,
        selectedNodeId: newId,
        selectedNodeIds: [newId],
        editingNodeId: newId,
      });
      saveCurrentMap(nextMap);
    },

    handleDeleteNode: (nodeIdToDelete) => {
      const { mindMap, selectedNodeId, selectedNodeIds, pushHistory } = get();

      // Multi-selection batch delete (when no explicit single ID is passed)
      if (!nodeIdToDelete && selectedNodeIds.length > 1) {
        const rootTargets = Array.from(new Set(selectedNodeIds)).filter(
          (id) => id !== mindMap.rootId && Boolean(mindMap.nodes[id]) && Boolean(mindMap.nodes[id].parentId)
        );
        if (rootTargets.length === 0) return;

        pushHistory(mindMap);

        const idsToDelete = new Set<string>();
        const collect = (id: string) => {
          if (idsToDelete.has(id)) return;
          idsToDelete.add(id);
          const curr = mindMap.nodes[id];
          if (curr?.children) curr.children.forEach(collect);
        };
        rootTargets.forEach(collect);

        const remainingNodes: Record<string, MindNode> = { ...mindMap.nodes };
        idsToDelete.forEach((id) => delete remainingNodes[id]);

        Object.keys(remainingNodes).forEach((id) => {
          const n = remainingNodes[id];
          if (n.children.some((cid) => idsToDelete.has(cid))) {
            remainingNodes[id] = {
              ...n,
              children: n.children.filter((cid) => !idsToDelete.has(cid)),
            };
          }
        });

        const remainingConnectors = (mindMap.connectors || []).filter(
          (c) => !idsToDelete.has(c.fromId) && !idsToDelete.has(c.toId)
        );
        const remainingSummaries = (mindMap.summaries || [])
          .filter((s) => !idsToDelete.has(s.summaryNodeId) && !idsToDelete.has(s.parentId))
          .map((s) => ({
            ...s,
            childIds: s.childIds.filter((cid) => !idsToDelete.has(cid)),
          }))
          .filter((s) => s.childIds.length > 0);

        const firstParentId = mindMap.nodes[rootTargets[0]]?.parentId;
        const nextSelection =
          firstParentId && remainingNodes[firstParentId] ? firstParentId : mindMap.rootId;

        const nextMap: MindMap = {
          ...mindMap,
          updatedAt: Date.now(),
          nodes: remainingNodes,
          connectors: remainingConnectors,
          ...(mindMap.summaries ? { summaries: remainingSummaries } : {}),
        };

        set({
          mindMap: nextMap,
          selectedNodeId: nextSelection,
          selectedNodeIds: [nextSelection],
        });
        saveCurrentMap(nextMap);
        return;
      }

      const targetId = nodeIdToDelete || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;

      const nodeToDelete = mindMap.nodes[targetId];
      if (!nodeToDelete || !nodeToDelete.parentId) return;

      const parentNode = mindMap.nodes[nodeToDelete.parentId];
      if (!parentNode) return;

      pushHistory(mindMap);

      const idsToDelete = new Set<string>();
      function collect(id: string) {
        idsToDelete.add(id);
        const curr = mindMap.nodes[id];
        if (curr?.children) {
          curr.children.forEach(collect);
        }
      }
      collect(targetId);

      const remainingNodes = { ...mindMap.nodes };
      idsToDelete.forEach((id) => delete remainingNodes[id]);

      remainingNodes[parentNode.id] = {
        ...parentNode,
        children: parentNode.children.filter((id) => id !== targetId),
      };

      const remainingConnectors = (mindMap.connectors || []).filter(
        (c) => !idsToDelete.has(c.fromId) && !idsToDelete.has(c.toId)
      );
      const remainingSummaries = (mindMap.summaries || [])
        .filter((s) => !idsToDelete.has(s.summaryNodeId) && !idsToDelete.has(s.parentId))
        .map((s) => ({
          ...s,
          childIds: s.childIds.filter((cid) => !idsToDelete.has(cid)),
        }))
        .filter((s) => s.childIds.length > 0);

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: remainingNodes,
        connectors: remainingConnectors,
        ...(mindMap.summaries ? { summaries: remainingSummaries } : {}),
      };

      set({
        mindMap: nextMap,
        selectedNodeId: parentNode.id,
        selectedNodeIds: [parentNode.id],
      });
      saveCurrentMap(nextMap);
    },

    handleJoinNodes: (separator: NodeJoinSeparator = '\n', nodeIds) => {
      const { mindMap, selectedNodeIds, pushHistory } = get();
      const rawIds = Array.from(new Set(nodeIds ?? selectedNodeIds)).filter((id) =>
        Boolean(mindMap.nodes[id])
      );
      if (rawIds.length < 2) return;

      // Prefer root if included; otherwise first node that is not a descendant of another selected node
      let targetId = rawIds.includes(mindMap.rootId)
        ? mindMap.rootId
        : rawIds.find(
            (candidate) =>
              !rawIds.some(
                (other) => other !== candidate && isNodeDescendantOf(mindMap.nodes, other, candidate)
              )
          ) || rawIds[0];

      const absorbedIds = rawIds.filter((id) => id !== targetId);
      if (absorbedIds.length === 0) return;
      const absorbedSet = new Set(absorbedIds);
      const targetNode = mindMap.nodes[targetId];
      if (!targetNode) return;

      pushHistory(mindMap);
      const now = Date.now();

      const orderedNodes = [targetId, ...absorbedIds]
        .map((id) => mindMap.nodes[id])
        .filter((n): n is MindNode => Boolean(n));

      const combinedText = orderedNodes
        .map((n) => n.text ?? '')
        .filter((t) => t.length > 0)
        .join(separator);

      const combinedBodies = orderedNodes
        .map((n) => n.body?.trim() ?? '')
        .filter((b) => b.length > 0);
      const mergedBody = combinedBodies.length > 0 ? combinedBodies.join(separator) : undefined;

      const combinedNotes = orderedNodes
        .map((n) => n.note?.trim() ?? '')
        .filter((nt) => nt.length > 0);
      const mergedNote = combinedNotes.length > 0 ? combinedNotes.join('\n\n---\n\n') : undefined;

      const mergedTagsSet = new Set<string>();
      const mergedIconsSet = new Set<string>();
      orderedNodes.forEach((n) => {
        (n.tags || []).forEach((tag) => {
          if (tag) mergedTagsSet.add(tag);
        });
        (n.icons || []).forEach((icon) => {
          if (icon) mergedIconsSet.add(icon);
        });
      });
      const mergedTags = mergedTagsSet.size > 0 ? Array.from(mergedTagsSet) : undefined;
      const mergedIcons = mergedIconsSet.size > 0 ? Array.from(mergedIconsSet) : undefined;

      const seenImageUrls = new Set<string>();
      const mergedImages = orderedNodes.flatMap((n) => getNodeImages(n)).filter((img) => {
        if (seenImageUrls.has(img.url)) return false;
        seenImageUrls.add(img.url);
        return true;
      }).slice(0, MAX_NODE_IMAGES);
      const mergedImagePatch =
        mergedImages.length > 0 ? buildNodeImageUpdates(mergedImages) : undefined;

      const mergedLink =
        targetNode.link?.trim() ||
        orderedNodes.find((n) => n.link && n.link.trim().length > 0)?.link?.trim() ||
        undefined;

      const progressValues = orderedNodes
        .map((n) => n.progress)
        .filter((p): p is number => typeof p === 'number' && !Number.isNaN(p));
      const mergedProgress =
        progressValues.length > 0
          ? Math.round(progressValues.reduce((acc, v) => acc + v, 0) / progressValues.length)
          : undefined;

      const nextNodes: Record<string, MindNode> = { ...mindMap.nodes };
      const reparentedChildren: string[] = [];

      absorbedIds.forEach((absId) => {
        const absNode = mindMap.nodes[absId];
        if (!absNode) return;
        (absNode.children || []).forEach((cid) => {
          if (
            cid !== targetId &&
            !absorbedSet.has(cid) &&
            nextNodes[cid] &&
            !targetNode.children.includes(cid) &&
            !reparentedChildren.includes(cid) &&
            !isNodeDescendantOf(mindMap.nodes, cid, targetId)
          ) {
            reparentedChildren.push(cid);
            nextNodes[cid] = {
              ...nextNodes[cid],
              parentId: targetId,
              side: targetId === mindMap.rootId ? nextNodes[cid].side || 'right' : targetNode.side,
            };
          }
        });
      });

      const mergedTargetChildren = [
        ...targetNode.children.filter((cid) => !absorbedSet.has(cid) && Boolean(nextNodes[cid])),
        ...reparentedChildren,
      ];

      absorbedIds.forEach((absId) => {
        delete nextNodes[absId];
      });

      // Clean absorbed IDs from surviving parents' children arrays
      Object.keys(nextNodes).forEach((id) => {
        if (id === targetId) return;
        const n = nextNodes[id];
        if (n.children.some((cid) => absorbedSet.has(cid))) {
          nextNodes[id] = {
            ...n,
            children: n.children.filter((cid) => !absorbedSet.has(cid)),
          };
        }
      });

      nextNodes[targetId] = {
        ...targetNode,
        text: combinedText,
        body: mergedBody,
        note: mergedNote,
        tags: mergedTags,
        icons: mergedIcons,
        link: mergedLink,
        progress: mergedProgress,
        ...(mergedImagePatch || {}),
        children: mergedTargetChildren,
        folded: false,
        updatedAt: now,
      };

      const seenConnKeys = new Set<string>();
      const nextConnectors: Connector[] = [];
      (mindMap.connectors || []).forEach((conn) => {
        const fromId = absorbedSet.has(conn.fromId) ? targetId : conn.fromId;
        const toId = absorbedSet.has(conn.toId) ? targetId : conn.toId;
        if (fromId === toId) return;
        const key = `${fromId}->${toId}:${conn.label || ''}`;
        if (seenConnKeys.has(key)) return;
        seenConnKeys.add(key);
        nextConnectors.push({
          ...conn,
          fromId,
          toId,
          ...(conn.fromNodeId ? { fromNodeId: fromId } : {}),
          ...(conn.toNodeId ? { toNodeId: toId } : {}),
        });
      });

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: nextNodes,
        connectors: nextConnectors,
      };

      set({
        mindMap: nextMap,
        selectedNodeId: targetId,
        selectedNodeIds: [targetId],
        editingNodeId: null,
      });
      saveCurrentMap(nextMap);
    },

    handleSplitNode: (nodeId, cursorPos, overrideText) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;
      const targetNode = mindMap.nodes[targetId];
      if (!targetNode) return;

      const sourceText = overrideText !== undefined ? overrideText : targetNode.text;
      const now = Date.now();

      // Modo cursor: divide el texto en dos nodos en la posición exacta del cursor
      if (typeof cursorPos === 'number' && cursorPos > 0 && cursorPos < sourceText.length) {
        const before = sourceText.slice(0, cursorPos).trim();
        const after = sourceText.slice(cursorPos).trim();
        if (!before || !after) return;

        pushHistory(mindMap);
        const newId = makeNodeId();
        const isRoot = targetId === mindMap.rootId || !targetNode.parentId;

        if (isRoot) {
          const rightCount = targetNode.children.filter((cid) => mindMap.nodes[cid]?.side === 'right').length;
          const leftCount = targetNode.children.filter((cid) => mindMap.nodes[cid]?.side === 'left').length;
          const side = rightCount <= leftCount ? 'right' : 'left';
          const newNode: MindNode = {
            id: newId,
            text: after,
            parentId: targetId,
            children: [],
            side,
            shape: 'bubble',
            createdAt: now,
            updatedAt: now,
          };
          const nextMap: MindMap = {
            ...mindMap,
            updatedAt: now,
            nodes: {
              ...mindMap.nodes,
              [targetId]: {
                ...targetNode,
                text: before,
                folded: false,
                children: [...targetNode.children, newId],
                updatedAt: now,
              },
              [newId]: newNode,
            },
          };
          set({
            mindMap: nextMap,
            selectedNodeId: newId,
            selectedNodeIds: [newId],
            editingNodeId: null,
          });
          saveCurrentMap(nextMap);
          return;
        }

        const parent = mindMap.nodes[targetNode.parentId!];
        if (!parent) return;
        const siblingIdx = parent.children.indexOf(targetId);
        const nextChildren = [...parent.children];
        nextChildren.splice(siblingIdx + 1, 0, newId);

        const newNode: MindNode = {
          id: newId,
          text: after,
          parentId: parent.id,
          children: [],
          side: targetNode.side,
          shape: targetNode.shape || 'bubble',
          createdAt: now,
          updatedAt: now,
        };

        const nextMap: MindMap = {
          ...mindMap,
          updatedAt: now,
          nodes: {
            ...mindMap.nodes,
            [targetId]: {
              ...targetNode,
              text: before,
              updatedAt: now,
            },
            [parent.id]: {
              ...parent,
              children: nextChildren,
            },
            [newId]: newNode,
          },
        };
        set({
          mindMap: nextMap,
          selectedNodeId: newId,
          selectedNodeIds: [newId],
          editingNodeId: null,
        });
        saveCurrentMap(nextMap);
        return;
      }

      // Modo sin cursor: divide título multilínea, cuerpo multilínea o notas separadas por "---"
      const titleLines = sourceText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      const bodyLines = (targetNode.body || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      const noteBlocks = (targetNode.note || '')
        .split(/\r?\n\s*---\s*\r?\n/)
        .map((block) => block.trim())
        .filter((block) => block.length > 0);
      const allImages = getNodeImages(targetNode);

      let parentText = targetNode.text;
      let parentBody = targetNode.body;
      let parentNote = targetNode.note;
      let childrenSpecs: Array<{ text: string; body?: string; note?: string }> = [];

      const commaTitleParts = sourceText.includes(',')
        ? sourceText
            .split(',')
            .map((part) => part.trim())
            .filter((part) => part.length > 0)
        : [];
      const commaBodyParts =
        targetNode.body && targetNode.body.includes(',')
          ? targetNode.body
              .split(',')
              .map((part) => part.trim())
              .filter((part) => part.length > 0)
          : [];

      if (titleLines.length >= 2) {
        parentText = titleLines[0];
        if (bodyLines.length > 1) parentBody = bodyLines[0];
        if (noteBlocks.length > 1) parentNote = noteBlocks[0];
        childrenSpecs = titleLines.slice(1).map((line, i) => ({
          text: line,
          ...(bodyLines.length > 1 && bodyLines[i + 1] ? { body: bodyLines[i + 1] } : {}),
          ...(noteBlocks.length > 1 && noteBlocks[i + 1] ? { note: noteBlocks[i + 1] } : {}),
        }));
      } else if (bodyLines.length >= 2) {
        parentBody = undefined;
        if (noteBlocks.length > 1) parentNote = noteBlocks[0];
        childrenSpecs = bodyLines.map((line, i) => ({
          text: line,
          ...(noteBlocks.length > 1 && noteBlocks[i + 1] ? { note: noteBlocks[i + 1] } : {}),
        }));
      } else if (commaTitleParts.length >= 2) {
        parentText = commaTitleParts[0];
        if (commaBodyParts.length > 1) parentBody = commaBodyParts[0];
        if (noteBlocks.length > 1) parentNote = noteBlocks[0];
        childrenSpecs = commaTitleParts.slice(1).map((part, i) => ({
          text: part,
          ...(commaBodyParts.length > 1 && commaBodyParts[i + 1]
            ? { body: commaBodyParts[i + 1] }
            : {}),
          ...(noteBlocks.length > 1 && noteBlocks[i + 1] ? { note: noteBlocks[i + 1] } : {}),
        }));
      } else if (commaBodyParts.length >= 2) {
        parentBody = undefined;
        if (noteBlocks.length > 1) parentNote = noteBlocks[0];
        childrenSpecs = commaBodyParts.map((part, i) => ({
          text: part,
          ...(noteBlocks.length > 1 && noteBlocks[i + 1] ? { note: noteBlocks[i + 1] } : {}),
        }));
      } else if (noteBlocks.length >= 2) {
        parentNote = noteBlocks[0];
        childrenSpecs = noteBlocks.slice(1).map((block) => {
          const firstLine = block.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim() || 'Nota';
          return {
            text: firstLine.slice(0, 60),
            note: block,
          };
        });
      } else if (allImages.length >= 2) {
        childrenSpecs = allImages.slice(1).map((_, i) => ({
          text: `Imagen ${i + 2}`,
        }));
      } else {
        return;
      }

      pushHistory(mindMap);
      const nextNodes: Record<string, MindNode> = { ...mindMap.nodes };
      const newChildIds: string[] = [];

      const isRoot = targetId === mindMap.rootId;
      let rightCount = targetNode.children.filter((cid) => mindMap.nodes[cid]?.side === 'right').length;
      let leftCount = targetNode.children.filter((cid) => mindMap.nodes[cid]?.side === 'left').length;

      const shouldSplitImages = allImages.length >= 2;
      const parentImagePatch = shouldSplitImages ? buildNodeImageUpdates([allImages[0]]) : undefined;
      const childCount = childrenSpecs.length;

      childrenSpecs.forEach((spec, idx) => {
        const newId = makeNodeId(idx);
        let side = targetNode.side;
        if (isRoot) {
          if (rightCount <= leftCount) {
            side = 'right';
            rightCount++;
          } else {
            side = 'left';
            leftCount++;
          }
        }
        let childImagePatch: Partial<MindNode> | undefined;
        if (shouldSplitImages) {
          const imgsForChild =
            idx === childCount - 1
              ? allImages.slice(idx + 1)
              : allImages[idx + 1]
              ? [allImages[idx + 1]]
              : [];
          if (imgsForChild.length > 0) {
            childImagePatch = buildNodeImageUpdates(imgsForChild);
          }
        }
        newChildIds.push(newId);
        nextNodes[newId] = {
          id: newId,
          text: spec.text,
          ...(spec.body !== undefined ? { body: spec.body } : {}),
          ...(spec.note !== undefined ? { note: spec.note } : {}),
          ...(childImagePatch || {}),
          parentId: targetId,
          children: [],
          side,
          shape: targetNode.shape && !isRoot ? targetNode.shape : 'bubble',
          createdAt: now,
          updatedAt: now,
        };
      });

      nextNodes[targetId] = {
        ...targetNode,
        text: parentText,
        body: parentBody,
        note: parentNote,
        ...(parentImagePatch || {}),
        folded: false,
        children: [...targetNode.children, ...newChildIds],
        updatedAt: now,
      };

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: nextNodes,
      };

      set({
        mindMap: nextMap,
        selectedNodeId: targetId,
        selectedNodeIds: [targetId],
        editingNodeId: null,
      });
      saveCurrentMap(nextMap);
    },

    handleSortChildren: (
      parentId,
      criterion: SortChildrenCriterion = 'alpha',
      direction: SortDirection = 'asc',
      recursive = false
    ) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = parentId || selectedNodeId || mindMap.rootId;
      const rootTarget = mindMap.nodes[targetId];
      if (!rootTarget || rootTarget.children.length === 0) return;

      const updatedNodes: Record<string, MindNode> = { ...mindMap.nodes };
      let changed = false;

      const compareIds = (aId: string, bId: string): number => {
        const a = updatedNodes[aId];
        const b = updatedNodes[bId];
        if (!a || !b) return 0;
        let cmp = 0;
        if (criterion === 'alpha') {
          cmp = (a.text || '').localeCompare(b.text || '', 'es', {
            numeric: true,
            sensitivity: 'base',
          });
        } else if (criterion === 'progress') {
          cmp = (a.progress ?? -1) - (b.progress ?? -1);
        } else {
          cmp = getNodeSortDate(a) - getNodeSortDate(b);
        }
        return direction === 'desc' ? -cmp : cmp;
      };

      const sortAt = (id: string) => {
        const node = updatedNodes[id];
        if (!node || !node.children || node.children.length === 0) return;
        if (node.children.length > 1) {
          const sorted = [...node.children].sort(compareIds);
          const isDifferent = sorted.some((cid, idx) => cid !== node.children[idx]);
          if (isDifferent) {
            changed = true;
            updatedNodes[id] = { ...node, children: sorted };
          }
        }
        if (recursive) {
          node.children.forEach(sortAt);
        }
      };

      sortAt(targetId);
      if (!changed) return;

      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: updatedNodes,
      };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleToggleFold: (nodeId) => {
      const { mindMap, selectedNodeId, updateNode } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;
      const node = mindMap.nodes[targetId];
      if (!node || !node.children || node.children.length === 0) return;
      if (node.alwaysUnfolded && !node.folded) return;

      updateNode(targetId, { folded: !node.folded });
    },

    handleToggleAlwaysUnfolded: (nodeId) => {
      const { mindMap, selectedNodeId, updateNode } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;
      const node = mindMap.nodes[targetId];
      if (!node) return;
      const next = !node.alwaysUnfolded;
      updateNode(targetId, {
        alwaysUnfolded: next,
        ...(next ? { folded: false } : {}),
      });
    },

    handleUnfoldOneLevel: (nodeId) => {
      const { mindMap, pushHistory } = get();
      const startId = nodeId && mindMap.nodes[nodeId] ? nodeId : mindMap.rootId;
      if (!mindMap.nodes[startId]) return;

      const queue: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];
      const visited = new Set<string>();
      const foldedCandidates: Array<{ id: string; depth: number }> = [];

      while (queue.length > 0) {
        const { id, depth } = queue.shift()!;
        if (visited.has(id)) continue;
        visited.add(id);
        const node = mindMap.nodes[id];
        if (!node || !node.children || node.children.length === 0) continue;

        if (node.folded) {
          foldedCandidates.push({ id, depth });
        } else {
          node.children.forEach((cid) => queue.push({ id: cid, depth: depth + 1 }));
        }
      }

      if (foldedCandidates.length === 0) return;
      const minDepth = Math.min(...foldedCandidates.map((c) => c.depth));
      const toUnfold = foldedCandidates.filter((c) => c.depth === minDepth);

      pushHistory(mindMap);
      const updatedNodes = { ...mindMap.nodes };
      toUnfold.forEach(({ id }) => {
        updatedNodes[id] = { ...updatedNodes[id], folded: false };
      });

      const nextMap: MindMap = { ...mindMap, nodes: updatedNodes, updatedAt: Date.now() };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleFoldOneLevel: (nodeId) => {
      const { mindMap, pushHistory } = get();
      const startId = nodeId && mindMap.nodes[nodeId] ? nodeId : mindMap.rootId;
      if (!mindMap.nodes[startId]) return;

      const queue: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];
      const visited = new Set<string>();
      const unfoldCandidates: Array<{ id: string; depth: number }> = [];

      while (queue.length > 0) {
        const { id, depth } = queue.shift()!;
        if (visited.has(id)) continue;
        visited.add(id);
        const node = mindMap.nodes[id];
        if (!node || !node.children || node.children.length === 0) continue;

        if (!node.folded) {
          if (id !== mindMap.rootId && !node.alwaysUnfolded) {
            unfoldCandidates.push({ id, depth });
          }
          node.children.forEach((cid) => queue.push({ id: cid, depth: depth + 1 }));
        }
      }

      if (unfoldCandidates.length === 0) return;
      const maxDepth = Math.max(...unfoldCandidates.map((c) => c.depth));
      const toFold = unfoldCandidates.filter((c) => c.depth === maxDepth);

      pushHistory(mindMap);
      const updatedNodes = { ...mindMap.nodes };
      toFold.forEach(({ id }) => {
        updatedNodes[id] = { ...updatedNodes[id], folded: true };
      });

      const nextMap: MindMap = { ...mindMap, nodes: updatedNodes, updatedAt: Date.now() };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleFoldAll: () => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes = { ...mindMap.nodes };
      Object.keys(updatedNodes).forEach((id) => {
        const n = updatedNodes[id];
        if (id !== mindMap.rootId && n.children.length > 0) {
          updatedNodes[id] = n.alwaysUnfolded ? { ...n, folded: false } : { ...n, folded: true };
        }
      });
      const nextMap: MindMap = { ...mindMap, nodes: updatedNodes, updatedAt: Date.now() };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleUnfoldAll: () => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes = { ...mindMap.nodes };
      Object.keys(updatedNodes).forEach((id) => {
        updatedNodes[id] = { ...updatedNodes[id], folded: false };
      });
      const nextMap: MindMap = { ...mindMap, nodes: updatedNodes, updatedAt: Date.now() };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleReparentNode: (draggedId, targetParentId) => {
      const { mindMap, pushHistory } = get();
      if (draggedId === targetParentId || draggedId === mindMap.rootId) return;

      const draggedNode = mindMap.nodes[draggedId];
      const targetParent = mindMap.nodes[targetParentId];
      if (!draggedNode || !targetParent || !draggedNode.parentId) return;

      function isDescendant(parentId: string, searchId: string): boolean {
        const parent = mindMap.nodes[parentId];
        if (!parent || !parent.children) return false;
        if (parent.children.includes(searchId)) return true;
        return parent.children.some((cid) => isDescendant(cid, searchId));
      }
      if (isDescendant(draggedId, targetParentId)) return;

      pushHistory(mindMap);

      const oldParent = mindMap.nodes[draggedNode.parentId];
      const newOldParent = oldParent
        ? {
            ...oldParent,
            children: oldParent.children.filter((id) => id !== draggedId),
          }
        : null;

      const newSide = targetParent.id === mindMap.rootId ? draggedNode.side || 'right' : targetParent.side;

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          ...(newOldParent ? { [newOldParent.id]: newOldParent } : {}),
          [targetParent.id]: {
            ...targetParent,
            children: [...targetParent.children, draggedId],
          },
          [draggedId]: {
            ...draggedNode,
            parentId: targetParent.id,
            side: newSide,
            isFreeFloating: false,
            freePosition: undefined,
          },
        },
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleCopyNode: (nodeId) => {
      const { mindMap, selectedNodeId } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;

      const node = mindMap.nodes[targetId];
      if (!node) return;

      const subNodes: Record<string, MindNode> = {};
      function collect(id: string) {
        const n = mindMap.nodes[id];
        if (n) {
          subNodes[id] = { ...n };
          n.children.forEach(collect);
        }
      }
      collect(targetId);

      set({ clipboard: { node, subNodes, isCut: false } });
    },

    handleCopySingleNode: (nodeId) => {
      const { mindMap, selectedNodeId } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;

      const node = mindMap.nodes[targetId];
      if (!node) return;

      const singleNode: MindNode = { ...node, children: [] };
      set({
        clipboard: {
          node: singleNode,
          subNodes: { [targetId]: singleNode },
          isCut: false,
        },
      });
    },

    handleCutNode: (nodeId) => {
      const { mindMap, selectedNodeId, handleCopyNode, handleDeleteNode } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;

      handleCopyNode(targetId);
      handleDeleteNode(targetId);
    },

    handleCutSingleNode: (nodeId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;

      const node = mindMap.nodes[targetId];
      if (!node || !node.parentId) return;
      const parent = mindMap.nodes[node.parentId];
      if (!parent) return;

      const singleNode: MindNode = { ...node, children: [] };
      pushHistory(mindMap);

      const nextNodes: Record<string, MindNode> = { ...mindMap.nodes };
      delete nextNodes[targetId];

      // Promover los hijos directos al padre conservando su orden original
      node.children.forEach((cid) => {
        if (nextNodes[cid]) {
          nextNodes[cid] = { ...nextNodes[cid], parentId: parent.id };
        }
      });

      const idx = parent.children.indexOf(targetId);
      const updatedParentChildren = [...parent.children];
      if (idx !== -1) {
        updatedParentChildren.splice(idx, 1, ...node.children);
      } else {
        updatedParentChildren.push(...node.children);
      }
      nextNodes[parent.id] = {
        ...parent,
        children: updatedParentChildren,
      };

      const nextConnectors = (mindMap.connectors || []).filter(
        (c) => c.fromId !== targetId && c.toId !== targetId
      );

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: nextNodes,
        connectors: nextConnectors,
      };

      const nextSelectedCut = node.children[0] || parent.id;
      set({
        clipboard: {
          node: singleNode,
          subNodes: { [targetId]: singleNode },
          isCut: true,
        },
        mindMap: nextMap,
        selectedNodeId: nextSelectedCut,
        selectedNodeIds: [nextSelectedCut],
      });
      saveCurrentMap(nextMap);
    },

    handlePasteNode: (targetParentId) => {
      const { clipboard, mindMap, selectedNodeId, pushHistory } = get();
      if (!clipboard) return;
      const targetId = targetParentId || selectedNodeId || mindMap.rootId;
      const targetParent = mindMap.nodes[targetId];
      if (!targetParent) return;

      pushHistory(mindMap);

      const idMap = new Map<string, string>();
      const newSubNodes: Record<string, MindNode> = {};

      Object.keys(clipboard.subNodes).forEach((oldId) => {
        idMap.set(oldId, `node-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`);
      });

      (Object.entries(clipboard.subNodes) as [string, MindNode][]).forEach(([oldId, origNode]) => {
        const newId = idMap.get(oldId)!;
        const newParentId = oldId === clipboard.node.id ? targetId : idMap.get(origNode.parentId!) || targetId;
        const newChildren = origNode.children.map((cid) => idMap.get(cid)!).filter(Boolean);

        newSubNodes[newId] = {
          ...origNode,
          id: newId,
          parentId: newParentId,
          children: newChildren,
          side: targetParent.side,
        };
      });

      const rootClonedId = idMap.get(clipboard.node.id)!;

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          ...newSubNodes,
          [targetId]: {
            ...targetParent,
            children: [...targetParent.children, rootClonedId],
          },
        },
      };

      set({ mindMap: nextMap, selectedNodeId: rootClonedId, selectedNodeIds: [rootClonedId] });
      saveCurrentMap(nextMap);
    },

    handlePasteAsSibling: (targetSiblingId) => {
      const { clipboard, mindMap, selectedNodeId, pushHistory, handlePasteNode } = get();
      if (!clipboard) return;
      const targetId = targetSiblingId || selectedNodeId;
      const targetNode = targetId ? mindMap.nodes[targetId] : null;

      if (!targetNode || !targetNode.parentId) {
        handlePasteNode(targetId || mindMap.rootId);
        return;
      }

      const parent = mindMap.nodes[targetNode.parentId];
      if (!parent) return;

      pushHistory(mindMap);

      const idMap = new Map<string, string>();
      const newSubNodes: Record<string, MindNode> = {};

      Object.keys(clipboard.subNodes).forEach((oldId) => {
        idMap.set(oldId, `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
      });

      (Object.entries(clipboard.subNodes) as [string, MindNode][]).forEach(([oldId, origNode]) => {
        const newId = idMap.get(oldId)!;
        const newParentId =
          oldId === clipboard.node.id ? parent.id : idMap.get(origNode.parentId!) || parent.id;
        const newChildren = origNode.children.map((cid) => idMap.get(cid)!).filter(Boolean);

        newSubNodes[newId] = {
          ...origNode,
          id: newId,
          parentId: newParentId,
          children: newChildren,
          side: targetNode.side,
        };
      });

      const rootClonedId = idMap.get(clipboard.node.id)!;
      const idx = parent.children.indexOf(targetId);
      const updatedParentChildren = [...parent.children];
      if (idx !== -1) {
        updatedParentChildren.splice(idx + 1, 0, rootClonedId);
      } else {
        updatedParentChildren.push(rootClonedId);
      }

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          ...newSubNodes,
          [parent.id]: {
            ...parent,
            children: updatedParentChildren,
          },
        },
      };

      set({ mindMap: nextMap, selectedNodeId: rootClonedId, selectedNodeIds: [rootClonedId] });
      saveCurrentMap(nextMap);
    },

    handleCopyFormat: (nodeId) => {
      const { mindMap, selectedNodeId } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;
      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode) return;
      set({ styleClipboard: extractNodeStyleBundle(sourceNode) });
    },

    handlePasteFormat: (nodeIds) => {
      const { styleClipboard, selectedNodeIds, selectedNodeId, updateNodesBatch } = get();
      if (!styleClipboard) return;
      const targets =
        nodeIds && nodeIds.length > 0
          ? nodeIds
          : selectedNodeIds.length > 0
          ? selectedNodeIds
          : selectedNodeId
          ? [selectedNodeId]
          : [];
      if (targets.length === 0) return;
      updateNodesBatch(targets, styleClipboard);
    },

    handleApplyStyleToChildren: (nodeId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;

      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode || !sourceNode.children || sourceNode.children.length === 0) return;

      pushHistory(mindMap);
      const styleBundle = extractNodeStyleBundle(sourceNode);

      const updatedNodes = { ...mindMap.nodes };

      const applyRecursively = (childId: string) => {
        const childNode = updatedNodes[childId];
        if (childNode) {
          updatedNodes[childId] = {
            ...childNode,
            ...styleBundle,
          };
          (childNode.children || []).forEach(applyRecursively);
        }
      };

      sourceNode.children.forEach(applyRecursively);

      const nextMap: MindMap = {
        ...mindMap,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleApplyStyleToSiblings: (nodeId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;

      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode || !sourceNode.parentId) return;

      const parentNode = mindMap.nodes[sourceNode.parentId];
      if (!parentNode || !parentNode.children || parentNode.children.length <= 1) return;

      pushHistory(mindMap);
      const styleBundle = extractNodeStyleBundle(sourceNode);

      const updatedNodes = { ...mindMap.nodes };

      parentNode.children.forEach((siblingId) => {
        if (siblingId !== targetId && updatedNodes[siblingId]) {
          updatedNodes[siblingId] = {
            ...updatedNodes[siblingId],
            ...styleBundle,
          };
        }
      });

      const nextMap: MindMap = {
        ...mindMap,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleApplyIconsToChildren: (nodeId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;

      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode || !sourceNode.children || sourceNode.children.length === 0) return;

      pushHistory(mindMap);

      const iconBundle = {
        icons: sourceNode.icons ? [...sourceNode.icons] : [],
        iconColor: sourceNode.iconColor,
        iconSize: sourceNode.iconSize,
        iconPosition: sourceNode.iconPosition,
      };

      const updatedNodes = { ...mindMap.nodes };

      const applyRecursively = (childId: string) => {
        const childNode = updatedNodes[childId];
        if (childNode) {
          updatedNodes[childId] = {
            ...childNode,
            ...iconBundle,
          };
          (childNode.children || []).forEach(applyRecursively);
        }
      };

      sourceNode.children.forEach(applyRecursively);

      const nextMap: MindMap = {
        ...mindMap,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleApplyIconsToSiblings: (nodeId) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;

      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode || !sourceNode.parentId) return;

      const parentNode = mindMap.nodes[sourceNode.parentId];
      if (!parentNode || !parentNode.children || parentNode.children.length <= 1) return;

      pushHistory(mindMap);

      const iconBundle = {
        icons: sourceNode.icons ? [...sourceNode.icons] : [],
        iconColor: sourceNode.iconColor,
        iconSize: sourceNode.iconSize,
        iconPosition: sourceNode.iconPosition,
      };

      const updatedNodes = { ...mindMap.nodes };

      parentNode.children.forEach((siblingId) => {
        if (siblingId !== targetId && updatedNodes[siblingId]) {
          updatedNodes[siblingId] = {
            ...updatedNodes[siblingId],
            ...iconBundle,
          };
        }
      });

      const nextMap: MindMap = {
        ...mindMap,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleRandomizeEdgeColors: () => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);

      // Paleta amplia y vibrante de 24 colores armónicos para ramificaciones
      const VIBRANT_PALETTE = [
        '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
        '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
        '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#fb7185',
        '#38bdf8', '#4ade80', '#fbbf24', '#c084fc', '#f472b6', '#2dd4bf'
      ];

      // Shuffle determinístico/aleatorio de colores
      const shuffled = [...VIBRANT_PALETTE].sort(() => Math.random() - 0.5);

      const updatedNodes: Record<string, MindNode> = {};
      let colorIdx = 0;

      // Asignar colores distribuidos por ramas y niveles para máxima variedad
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        if (id === mindMap.rootId) {
          updatedNodes[id] = { ...(node as MindNode), edgeColor: undefined };
        } else {
          const assignedColor = shuffled[colorIdx % shuffled.length];
          colorIdx++;
          updatedNodes[id] = {
            ...(node as MindNode),
            edgeColor: assignedColor,
          };
        }
      });

      const nextMap: MindMap = {
        ...mindMap,
        edgeColor: undefined, // asegura modo multicolor activo
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    updateMapTheme: (themeId: string) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap = applyThemeRestyle(mindMap, themeId);
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapLayout: (layout: LayoutType) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const rootNode = mindMap.nodes[mindMap.rootId];
      const nextNodes = rootNode?.childLayout
        ? {
            ...mindMap.nodes,
            [mindMap.rootId]: {
              ...rootNode,
              childLayout: undefined,
            },
          }
        : mindMap.nodes;
      const nextMap: MindMap = { ...mindMap, layout, nodes: nextNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateGlobalChildLayout: (childLayout: NodeChildLayout) => {
      const { mindMap, pushHistory } = get();
      const rootNode = mindMap.nodes[mindMap.rootId];
      if (!rootNode) return;
      pushHistory(mindMap);

      let baseLayout: LayoutType = 'standard';
      if (childLayout.flow === 'right') baseLayout = 'right';
      else if (childLayout.flow === 'left') baseLayout = 'left';
      else if (childLayout.flow === 'down') baseLayout = 'bottom';
      else if (childLayout.flow === 'up') baseLayout = 'top';
      else if (childLayout.flow === 'tree-down') baseLayout = 'tree-down';
      else if (childLayout.flow === 'both-vertical') baseLayout = 'balanced-horizontal';

      const nextMap: MindMap = {
        ...mindMap,
        layout: baseLayout,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          [mindMap.rootId]: {
            ...rootNode,
            childLayout,
          },
        },
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    resetAllBranchLayouts: () => {
      const { mindMap, pushHistory } = get();
      const hasAny = Object.values(mindMap.nodes).some((n) => Boolean(n?.childLayout));
      if (!hasAny) return;

      pushHistory(mindMap);
      const nextNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        if (node.childLayout) {
          nextNodes[id] = { ...node, childLayout: undefined };
        } else {
          nextNodes[id] = node;
        }
      });

      const nextMap: MindMap = {
        ...mindMap,
        nodes: nextNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapAutoNumbering: (mode: AutoNumberingMode) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = { ...mindMap, autoNumbering: mode, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    handleCreateSummaryNode: (childIds, braceStyle = 'curly') => {
      const { mindMap, selectedNodeIds, pushHistory } = get();
      const rawIds = Array.from(new Set(childIds ?? selectedNodeIds)).filter((id) => {
        const n = mindMap.nodes[id];
        return Boolean(n) && id !== mindMap.rootId && !n.isSummaryNode && !n.isFreeFloating && Boolean(n.parentId);
      });
      if (rawIds.length < 2) return;

      const parentId = mindMap.nodes[rawIds[0]].parentId!;
      if (!rawIds.every((id) => mindMap.nodes[id].parentId === parentId)) return;
      const parentNode = mindMap.nodes[parentId];
      if (!parentNode) return;

      const orderedChildIds = parentNode.children.filter((cid) => rawIds.includes(cid));
      if (orderedChildIds.length < 2) return;

      pushHistory(mindMap);
      const now = Date.now();
      const summaryNodeId = makeNodeId();
      const summaryId = `summary-${now}-${Math.random().toString(36).slice(2, 6)}`;
      const firstChild = mindMap.nodes[orderedChildIds[0]];

      const summaryNode: MindNode = {
        id: summaryNodeId,
        text: 'Resumen',
        parentId,
        children: [],
        side: firstChild.side || 'right',
        shape: 'rectangle',
        isSummaryNode: true,
        createdAt: now,
        updatedAt: now,
      };

      const summaryGroup: SummaryNodeGroup = {
        id: summaryId,
        parentId,
        childIds: orderedChildIds,
        summaryNodeId,
        braceStyle,
      };

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: {
          ...mindMap.nodes,
          [summaryNodeId]: summaryNode,
        },
        summaries: [...(mindMap.summaries || []), summaryGroup],
      };

      set({
        mindMap: nextMap,
        selectedNodeId: summaryNodeId,
        selectedNodeIds: [summaryNodeId],
        editingNodeId: summaryNodeId,
      });
      saveCurrentMap(nextMap);
    },

    handleDeleteSummaryNode: (summaryId: string) => {
      const { mindMap, pushHistory } = get();
      const summary = (mindMap.summaries || []).find((s) => s.id === summaryId);
      if (!summary) return;

      pushHistory(mindMap);
      const idsToDelete = new Set<string>();
      const collect = (id: string) => {
        if (idsToDelete.has(id)) return;
        idsToDelete.add(id);
        mindMap.nodes[id]?.children?.forEach(collect);
      };
      collect(summary.summaryNodeId);

      const remainingNodes = { ...mindMap.nodes };
      idsToDelete.forEach((id) => delete remainingNodes[id]);

      const remainingConnectors = (mindMap.connectors || []).filter(
        (c) => !idsToDelete.has(c.fromId) && !idsToDelete.has(c.toId)
      );
      const remainingSummaries = (mindMap.summaries || []).filter((s) => s.id !== summaryId);

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: remainingNodes,
        connectors: remainingConnectors,
        summaries: remainingSummaries,
      };

      set({
        mindMap: nextMap,
        selectedNodeId: mindMap.rootId,
        selectedNodeIds: [mindMap.rootId],
      });
      saveCurrentMap(nextMap);
    },

    handleAddFreeNode: (x: number, y: number) => {
      const { mindMap, pushHistory } = get();
      const rootNode = mindMap.nodes[mindMap.rootId];
      if (!rootNode) return;

      pushHistory(mindMap);
      const now = Date.now();
      const newId = makeNodeId();
      const newNode: MindNode = {
        id: newId,
        text: 'Nota flotante',
        parentId: mindMap.rootId,
        children: [],
        side: 'right',
        shape: 'rectangle',
        color: '#fef9c3',
        borderColor: '#eab308',
        isFreeFloating: true,
        freePosition: { x: Math.round(x), y: Math.round(y) },
        createdAt: now,
        updatedAt: now,
      };

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: now,
        nodes: {
          ...mindMap.nodes,
          [newId]: newNode,
        },
      };

      set({
        mindMap: nextMap,
        selectedNodeId: newId,
        selectedNodeIds: [newId],
        editingNodeId: newId,
      });
      saveCurrentMap(nextMap);
    },

    handleMoveFreeNode: (nodeId: string, x: number, y: number, recordHistory = false) => {
      const { mindMap, pushHistory } = get();
      const node = mindMap.nodes[nodeId];
      if (!node || !node.isFreeFloating) return;

      if (recordHistory) {
        pushHistory(mindMap);
      }

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: {
          ...mindMap.nodes,
          [nodeId]: {
            ...node,
            freePosition: { x: Math.round(x), y: Math.round(y) },
          },
        },
      };

      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    handleToggleFreeFloating: (nodeId, initialPos) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || targetId === mindMap.rootId) return;
      const node = mindMap.nodes[targetId];
      if (!node) return;

      pushHistory(mindMap);
      const nextFloating = !node.isFreeFloating;
      const nextNodes: Record<string, MindNode> = { ...mindMap.nodes };

      if (nextFloating) {
        // Quitar de children del padre para no dejar huecos ni aristas colgantes
        if (node.parentId && nextNodes[node.parentId]) {
          nextNodes[node.parentId] = {
            ...nextNodes[node.parentId],
            children: nextNodes[node.parentId].children.filter((cid) => cid !== targetId),
          };
        }
        nextNodes[targetId] = {
          ...node,
          isFreeFloating: true,
          freePosition: initialPos || node.freePosition || { x: 220, y: -120 },
        };
      } else {
        // Reincorporar al árbol bajo su padre (o raíz si el padre ya no existe)
        const targetParentId =
          node.parentId && nextNodes[node.parentId] ? node.parentId : mindMap.rootId;
        const parent = nextNodes[targetParentId];
        if (parent && !parent.children.includes(targetId)) {
          nextNodes[targetParentId] = {
            ...parent,
            children: [...parent.children, targetId],
          };
        }
        nextNodes[targetId] = {
          ...node,
          parentId: targetParentId,
          isFreeFloating: false,
          freePosition: undefined,
        };
      }

      const nextMap: MindMap = {
        ...mindMap,
        updatedAt: Date.now(),
        nodes: nextNodes,
      };
      set({ mindMap: nextMap });
      saveCurrentMap(nextMap);
    },

    updateMapEdgeStyle: (edgeStyle: EdgeStyle) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        updatedNodes[id] = { ...node, edgeStyle: undefined };
      });
      const nextMap: MindMap = { ...mindMap, edgeStyle, nodes: updatedNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeWidth: (edgeWidth: number) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        updatedNodes[id] = { ...node, edgeWidth: undefined };
      });
      const nextMap: MindMap = { ...mindMap, edgeWidth, nodes: updatedNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeProfile: (edgeProfile: EdgeProfile) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        updatedNodes[id] = { ...node, edgeProfile: undefined };
      });
      const nextMap: MindMap = { ...mindMap, edgeProfile, nodes: updatedNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeColor: (edgeColor?: string) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        updatedNodes[id] = { ...node, edgeColor: undefined };
      });
      const nextMap: MindMap = { ...mindMap, edgeColor, nodes: updatedNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeDash: (edgeDash: EdgeBorderStyle) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        updatedNodes[id] = { ...node, edgeDash: undefined, edgeBorderStyle: undefined };
      });
      const nextMap: MindMap = {
        ...mindMap,
        edgeDash,
        edgeBorderStyle: edgeDash,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeLineParams: (updates: MapEdgeLineParamsUpdate) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const keys = Object.keys(updates) as Array<keyof MapEdgeLineParamsUpdate>;
      const updatedNodes: Record<string, MindNode> = {};
      Object.entries(mindMap.nodes).forEach(([id, node]) => {
        const cleaned = { ...node };
        keys.forEach((k) => {
          delete cleaned[k];
        });
        updatedNodes[id] = cleaned;
      });
      const nextMap: MindMap = {
        ...mindMap,
        ...updates,
        nodes: updatedNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapEdgeShadow: (updates) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = { ...mindMap, ...updates, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapBackgroundColor: (backgroundColor?: string) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = { ...mindMap, backgroundColor, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapBackground: (config) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap = applyBackgroundUpdate(mindMap, config);
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    resetMapBackground: () => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        backgroundColor: undefined,
        backgroundPattern: undefined,
        backgroundPatternColor: undefined,
        backgroundPatternSize: undefined,
        backgroundPatternOpacity: undefined,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapBackgroundPattern: (patternConfig) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        backgroundPattern: patternConfig.pattern,
        backgroundPatternColor: patternConfig.patternColor,
        backgroundPatternSize: patternConfig.patternSize,
        backgroundPatternOpacity: patternConfig.patternOpacity,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapSpacing: (horizontalGap: number, verticalGap: number) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        horizontalGap,
        verticalGap,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateMapVisibility: (visibility) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        ...visibility,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    deleteConnector: (connectorId: string) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        connectors: (mindMap.connectors || []).filter((c) => c.id !== connectorId),
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    updateConnector: (connectorId: string, updates: Partial<Connector>) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        connectors: (mindMap.connectors || []).map((c) =>
          c.id === connectorId ? { ...c, ...updates } : c
        ),
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    applyEdgeStyleToAllNodes: (edgeStyle: EdgeStyle) => {
      get().updateMapEdgeStyle(edgeStyle);
    },

    applyEdgeProfileToAllNodes: (edgeProfile: EdgeProfile) => {
      get().updateMapEdgeProfile(edgeProfile);
    },

    // ----------------------------------------------------
    // v3.3 #06b: Estilos nombrados reutilizables y por nivel
    // ----------------------------------------------------
    createNamedStyleFromNode: (name: string, nodeId?: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId) return;
      const sourceNode = mindMap.nodes[targetId];
      if (!sourceNode) return;

      pushHistory(mindMap);
      const newStyle: NamedNodeStyle = {
        id: `style_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        style: extractNodeStyleBundle(sourceNode),
      };
      const nextMap: MindMap = {
        ...mindMap,
        customStyles: [...(mindMap.customStyles || []), newStyle],
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    applyNamedStyle: (styleId: string, targetIds?: string[]) => {
      const { mindMap, selectedNodeId, selectedNodeIds, pushHistory } = get();
      const styleDef = (mindMap.customStyles || []).find((s) => s.id === styleId);
      if (!styleDef) return;

      const resolvedTargets = (
        targetIds && targetIds.length > 0
          ? targetIds
          : selectedNodeIds.length >= 2
          ? selectedNodeIds
          : selectedNodeId
          ? [selectedNodeId]
          : []
      ).filter((id) => Boolean(mindMap.nodes[id]));
      if (resolvedTargets.length === 0) return;

      pushHistory(mindMap);
      const nextNodes = { ...mindMap.nodes };
      resolvedTargets.forEach((id) => {
        nextNodes[id] = {
          ...nextNodes[id],
          ...styleDef.style,
          styleId: styleDef.id,
          updatedAt: Date.now(),
        };
      });
      const nextMap: MindMap = {
        ...mindMap,
        nodes: nextNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    deleteNamedStyle: (styleId: string) => {
      const { mindMap, pushHistory } = get();
      const existing = mindMap.customStyles || [];
      if (!existing.some((s) => s.id === styleId)) return;

      pushHistory(mindMap);
      const nextNodes = { ...mindMap.nodes };
      Object.keys(nextNodes).forEach((id) => {
        if (nextNodes[id].styleId === styleId) {
          nextNodes[id] = { ...nextNodes[id], styleId: undefined };
        }
      });
      const nextMap: MindMap = {
        ...mindMap,
        customStyles: existing.filter((s) => s.id !== styleId),
        nodes: nextNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    saveLevelStyleFromNode: (level: number, nodeId?: string) => {
      const { mindMap, selectedNodeId, pushHistory } = get();
      const targetId = nodeId || selectedNodeId;
      if (!targetId || !mindMap.nodes[targetId]) return;
      const clampedLevel = Math.max(0, Math.min(3, Math.floor(level)));

      pushHistory(mindMap);
      const nextLevelStyles = {
        ...(mindMap.levelStyles || {}),
        [clampedLevel]: extractNodeStyleBundle(mindMap.nodes[targetId]),
      };
      const nextMap: MindMap = {
        ...mindMap,
        levelStyles: nextLevelStyles,
        levelStylesEnabled: true,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    clearLevelStyle: (level: number) => {
      const { mindMap, pushHistory } = get();
      const clampedLevel = Math.max(0, Math.min(3, Math.floor(level)));
      if (!mindMap.levelStyles?.[clampedLevel]) return;

      pushHistory(mindMap);
      const nextLevelStyles = { ...(mindMap.levelStyles || {}) };
      delete nextLevelStyles[clampedLevel];
      const nextMap: MindMap = {
        ...mindMap,
        levelStyles: nextLevelStyles,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    clearAllLevelStyles: () => {
      const { mindMap, pushHistory } = get();
      if (!mindMap.levelStyles || Object.keys(mindMap.levelStyles).length === 0) return;

      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        levelStyles: {},
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    applyLevelStylesToMap: () => {
      const { mindMap, pushHistory } = get();
      const levelStyles = mindMap.levelStyles;
      if (!levelStyles || Object.keys(levelStyles).length === 0) return;
      const rootNode = mindMap.nodes[mindMap.rootId];
      if (!rootNode) return;

      pushHistory(mindMap);
      const nextNodes = { ...mindMap.nodes };
      const visited = new Set<string>();
      const walk = (id: string, depth: number) => {
        if (visited.has(id) || !nextNodes[id]) return;
        visited.add(id);
        const bucket = Math.min(depth, 3);
        const lvlStyle = levelStyles[bucket];
        if (lvlStyle && !nextNodes[id].isFreeFloating) {
          nextNodes[id] = { ...nextNodes[id], ...lvlStyle, updatedAt: Date.now() };
        }
        (nextNodes[id].children || []).forEach((cid) => walk(cid, depth + 1));
      };
      walk(mindMap.rootId, 0);

      const nextMap: MindMap = {
        ...mindMap,
        nodes: nextNodes,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    toggleLevelStyles: (enabled: boolean) => {
      const { mindMap, pushHistory } = get();
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        levelStylesEnabled: enabled,
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    // ----------------------------------------------------
    // v3.3 #09: Enlaces internos (#NodeID / map:<id>#<nodeId>)
    // ----------------------------------------------------
    setLinkAnchorNodeId: (id: string | null) => set({ linkAnchorNodeId: id }),

    linkNodeToAnchor: (sourceNodeId?: string) => {
      const { mindMap, selectedNodeId, linkAnchorNodeId, pushHistory } = get();
      const targetSource = sourceNodeId || selectedNodeId;
      if (!linkAnchorNodeId || !targetSource || targetSource === linkAnchorNodeId) return;
      if (!mindMap.nodes[targetSource] || !mindMap.nodes[linkAnchorNodeId]) return;

      pushHistory(mindMap);
      const nextNodes = {
        ...mindMap.nodes,
        [targetSource]: {
          ...mindMap.nodes[targetSource],
          link: `#${linkAnchorNodeId}`,
          updatedAt: Date.now(),
        },
      };
      const nextMap: MindMap = { ...mindMap, nodes: nextNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    navigateToInternalNode: (nodeId: string) => {
      const { mindMap } = get();
      if (!mindMap.nodes[nodeId]) return;

      // Desplegar todos los ancestros que estén plegados para que el destino sea visible
      const nextNodes = { ...mindMap.nodes };
      let changed = false;
      let curr = nextNodes[nodeId].parentId;
      const visited = new Set<string>([nodeId]);
      while (curr && !visited.has(curr) && nextNodes[curr]) {
        visited.add(curr);
        if (nextNodes[curr].folded) {
          nextNodes[curr] = { ...nextNodes[curr], folded: false };
          changed = true;
        }
        curr = nextNodes[curr].parentId;
      }

      if (changed) {
        const nextMap: MindMap = { ...mindMap, nodes: nextNodes, updatedAt: Date.now() };
        saveCurrentMap(nextMap);
        set({
          mindMap: nextMap,
          selectedNodeId: nodeId,
          selectedNodeIds: [nodeId],
          focusTarget: { nodeId, timestamp: Date.now() },
        });
      } else {
        set({
          selectedNodeId: nodeId,
          selectedNodeIds: [nodeId],
          focusTarget: { nodeId, timestamp: Date.now() },
        });
      }
    },

    navigateToMapLink: (mapId: string, nodeId?: string) => {
      const loaded = loadMapById(mapId);
      if (!loaded) return false;
      const targetId = nodeId && loaded.nodes[nodeId] ? nodeId : loaded.rootId;

      const nextNodes = { ...loaded.nodes };
      let curr = nextNodes[targetId]?.parentId;
      const visited = new Set<string>([targetId]);
      while (curr && !visited.has(curr) && nextNodes[curr]) {
        visited.add(curr);
        if (nextNodes[curr].folded) {
          nextNodes[curr] = { ...nextNodes[curr], folded: false };
        }
        curr = nextNodes[curr].parentId;
      }

      const nextMap: MindMap = { ...loaded, nodes: nextNodes };
      saveCurrentMap(nextMap);
      set({
        mindMap: nextMap,
        historyPast: [],
        historyFuture: [],
        selectedNodeId: targetId,
        selectedNodeIds: [targetId],
        editingNodeId: null,
        focusTarget: { nodeId: targetId, timestamp: Date.now() },
      });
      return true;
    },

    // ----------------------------------------------------
    // v3.3 #17: Detalles colapsables y Minimizar nodo
    // ----------------------------------------------------
    toggleNodeBodyCollapsed: (nodeId: string) => {
      const { mindMap, pushHistory } = get();
      const node = mindMap.nodes[nodeId];
      if (!node) return;
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        nodes: {
          ...mindMap.nodes,
          [nodeId]: {
            ...node,
            bodyCollapsed: !node.bodyCollapsed,
            updatedAt: Date.now(),
          },
        },
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    toggleNodeMinimized: (nodeId?: string) => {
      const { mindMap, selectedNodeId, selectedNodeIds, pushHistory } = get();
      const targetIds = (
        nodeId
          ? [nodeId]
          : selectedNodeIds.length >= 2
          ? selectedNodeIds
          : selectedNodeId
          ? [selectedNodeId]
          : []
      ).filter((id) => Boolean(mindMap.nodes[id]));
      if (targetIds.length === 0) return;

      const primary = mindMap.nodes[targetIds[0]];
      const nextVal = !primary.minimized;
      pushHistory(mindMap);
      const nextNodes = { ...mindMap.nodes };
      targetIds.forEach((id) => {
        nextNodes[id] = {
          ...nextNodes[id],
          minimized: nextVal,
          updatedAt: Date.now(),
        };
      });
      const nextMap: MindMap = { ...mindMap, nodes: nextNodes, updatedAt: Date.now() };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    // ----------------------------------------------------
    // v3.4 #13 y #14: Buscar/Reemplazar y Tareas
    // ----------------------------------------------------
    replaceInMap: (options: FindReplaceOptions, targetNodeId?: string) => {
      const { mindMap, pushHistory } = get();
      const { nextMap, replacedCount } = applyReplaceInMap(mindMap, options, targetNodeId);
      if (replacedCount === 0) return 0;
      pushHistory(mindMap);
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
      return replacedCount;
    },

    toggleNodeTaskCompleted: (nodeId: string) => {
      const { mindMap, pushHistory } = get();
      const node = mindMap.nodes[nodeId];
      if (!node) return;
      const currentlyDone = Boolean(node.taskCompleted || node.progress === 100);
      const nextDone = !currentlyDone;
      pushHistory(mindMap);
      const nextMap: MindMap = {
        ...mindMap,
        nodes: {
          ...mindMap.nodes,
          [nodeId]: {
            ...node,
            taskCompleted: nextDone,
            progress: nextDone ? 100 : 0,
            updatedAt: Date.now(),
          },
        },
        updatedAt: Date.now(),
      };
      saveCurrentMap(nextMap);
      set({ mindMap: nextMap });
    },

    // ----------------------------------------------------
    // v3.5 #15: Cifrado local con contraseña (AES-GCM 256-bit)
    // ----------------------------------------------------
    lockBranchWithPassword: async (nodeId: string, password: string) => {
      const { mindMap, pushHistory } = get();
      const target = mindMap.nodes[nodeId];
      if (!target) throw new Error('El nodo no existe.');
      if (target.encryptedBranch) throw new Error('Esta rama ya está cifrada.');

      const { secret, lockedMap } = extractBranchSecret(mindMap, nodeId);
      const payload = await encryptJsonPayload(secret, password);
      const nextMap: MindMap = {
        ...lockedMap,
        nodes: {
          ...lockedMap.nodes,
          [nodeId]: {
            ...lockedMap.nodes[nodeId],
            encryptedBranch: payload,
            updatedAt: Date.now(),
          },
        },
        updatedAt: Date.now(),
      };

      pushHistory(mindMap);
      saveCurrentMap(nextMap);
      set((state) => ({
        mindMap: nextMap,
        selectedNodeId: nodeId,
        selectedNodeIds: [nodeId],
        openTabs: state.openTabs.map((t) =>
          t.id === state.activeTabId ? { ...t, map: nextMap } : t
        ),
      }));
    },

    unlockBranchWithPassword: async (nodeId: string, password: string) => {
      const { mindMap, pushHistory } = get();
      const target = mindMap.nodes[nodeId];
      if (!target || !target.encryptedBranch) {
        throw new Error('Esta rama no está cifrada.');
      }

      const secret = await decryptJsonPayload<EncryptedBranchSecret>(
        target.encryptedBranch,
        password
      );
      const nextMap = restoreBranchSecret(mindMap, nodeId, secret);
      pushHistory(mindMap);
      saveCurrentMap(nextMap);
      set((state) => ({
        mindMap: nextMap,
        openTabs: state.openTabs.map((t) =>
          t.id === state.activeTabId ? { ...t, map: nextMap } : t
        ),
      }));
    },

    // ----------------------------------------------------
    // v3.5 #16: Pestañas múltiples y Vista Dividida (Split view)
    // ----------------------------------------------------
    openMapInNewTab: (map: MindMap) => {
      const state = get();
      const syncedTabs = state.openTabs.map((t) =>
        t.id === state.activeTabId
          ? { ...t, mapId: state.mindMap.id, title: state.mindMap.title || 'Sin título', map: state.mindMap }
          : t
      );
      const existing = syncedTabs.find((t) => t.mapId === map.id);
      if (existing) {
        saveCurrentMap(existing.map);
        set({
          openTabs: syncedTabs,
          activeTabId: existing.id,
          mindMap: existing.map,
          historyPast: [],
          historyFuture: [],
          selectedNodeId: existing.map.rootId,
          selectedNodeIds: [existing.map.rootId],
          editingNodeId: null,
        });
        return;
      }

      const newTabId = `tab-${map.id}-${Date.now()}`;
      const newTab: MapTabItem = {
        id: newTabId,
        mapId: map.id,
        title: map.title || 'Sin título',
        map,
      };
      saveCurrentMap(map);
      set({
        openTabs: [...syncedTabs, newTab],
        activeTabId: newTabId,
        secondaryTabId: state.secondaryTabId || state.activeTabId,
        mindMap: map,
        historyPast: [],
        historyFuture: [],
        selectedNodeId: map.rootId,
        selectedNodeIds: [map.rootId],
        editingNodeId: null,
      });
    },

    switchTab: (tabId: string) => {
      const state = get();
      if (tabId === state.activeTabId) return;
      const syncedTabs = state.openTabs.map((t) =>
        t.id === state.activeTabId
          ? { ...t, mapId: state.mindMap.id, title: state.mindMap.title || 'Sin título', map: state.mindMap }
          : t
      );
      const target = syncedTabs.find((t) => t.id === tabId);
      if (!target) return;

      saveCurrentMap(target.map);
      set({
        openTabs: syncedTabs,
        activeTabId: target.id,
        mindMap: target.map,
        historyPast: [],
        historyFuture: [],
        selectedNodeId: target.map.rootId,
        selectedNodeIds: [target.map.rootId],
        editingNodeId: null,
      });
    },

    closeTab: (tabId: string) => {
      const state = get();
      if (state.openTabs.length <= 1) return;
      const syncedTabs = state.openTabs.map((t) =>
        t.id === state.activeTabId
          ? { ...t, mapId: state.mindMap.id, title: state.mindMap.title || 'Sin título', map: state.mindMap }
          : t
      );
      const idx = syncedTabs.findIndex((t) => t.id === tabId);
      if (idx === -1) return;
      const nextTabs = syncedTabs.filter((t) => t.id !== tabId);
      const nextSecondary =
        state.secondaryTabId === tabId
          ? nextTabs.find((t) => t.id !== (state.activeTabId === tabId ? nextTabs[0].id : state.activeTabId))?.id || null
          : state.secondaryTabId;

      if (state.activeTabId === tabId) {
        const nextActive = nextTabs[Math.max(0, idx - 1)];
        saveCurrentMap(nextActive.map);
        set({
          openTabs: nextTabs,
          activeTabId: nextActive.id,
          secondaryTabId: nextSecondary,
          mindMap: nextActive.map,
          historyPast: [],
          historyFuture: [],
          selectedNodeId: nextActive.map.rootId,
          selectedNodeIds: [nextActive.map.rootId],
          editingNodeId: null,
        });
      } else {
        set({ openTabs: nextTabs, secondaryTabId: nextSecondary });
      }
    },

    toggleSplitView: () =>
      set((s) => {
        const next = !s.isSplitView;
        const fallbackSecondary =
          s.openTabs.find((t) => t.id !== s.activeTabId)?.id || s.activeTabId;
        return {
          isSplitView: next,
          secondaryTabId: next ? s.secondaryTabId || fallbackSecondary : s.secondaryTabId,
        };
      }),

    setSplitRatio: (ratio: number) =>
      set({ splitRatio: Math.max(0.25, Math.min(0.75, ratio)) }),

    setSecondaryTabId: (tabId: string | null) => set({ secondaryTabId: tabId }),
  };
});
