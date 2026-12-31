import React, { useRef, useState, useEffect, useCallback } from 'react';
import type {
  MindMap,
  CalculatedNodeLayout,
  MindMapTheme,
  Connector,
  SlideFrame,
  ContextMenuState,
} from '../types/mindmap';
import {
  computeMindMapLayout,
  generateEdgePath,
  generateRibbonEdgePath,
} from '../utils/layoutEngine';
import {
  computeEdgeShadowFilter,
  generateDoubleEdgePaths,
  generateZigzagEdgePath,
  generateWavyEdgePath,
  generateDiamondPoints,
} from '../utils/edgeUtils';
import { generateDefaultPresentationSlides } from '../utils/presentationGenerator';
import { NodeComponent } from './NodeComponent';
import { MiniMap } from './organisms/canvas/MiniMap';
import { CanvasBackgroundLayer } from './organisms/canvas/CanvasBackgroundLayer';
import { CanvasCloudsLayer } from './organisms/canvas/CanvasCloudsLayer';
import { CanvasSummariesLayer } from './organisms/canvas/CanvasSummariesLayer';
import { CanvasDrawingOverlay } from './organisms/canvas/CanvasDrawingOverlay';
import { CanvasPresentationHUD } from './organisms/canvas/CanvasPresentationHUD';
import { CanvasContextMenu } from './organisms/canvas/CanvasContextMenu';
import { calculateConnectorGeometry, computeConnectorShadowFilter } from '../utils/connectorUtils';
import { computeNodeNumberingMap } from '../utils/nodeNumbering';
import { parseInternalLink } from '../utils/internalLinks';
import { evaluateFormulaText, evaluateNodeFormula, isFormulaText } from '../utils/formulaEngine';
import { useMindMapStore } from '../hooks/useMindMapStore';
import { Merge, Paintbrush, ClipboardCheck, Trash2, X, Braces } from 'lucide-react';

interface MindMapCanvasProps {
  mindMap: MindMap;
  theme: MindMapTheme;
  selectedNodeId: string | null;
  editingNodeId: string | null;
  searchMatches?: Set<string>;
  hideNonMatching?: boolean;
  onSelectNode: (id: string | null) => void;
  onStartEditing: (id: string) => void;
  onFinishEditing: () => void;
  onUpdateNodeText: (id: string, text: string) => void;
  onAddChildNode: (parentId: string) => void;
  onAddSiblingNode: (siblingId: string) => void;
  onDeleteNode: (id: string) => void;
  onToggleFoldNode: (id: string) => void;
  onReparentNode: (draggedId: string, targetParentId: string) => void;
  onOpenNotePanel: (id: string) => void;
  onOpenConnectorModal: (fromId: string) => void;
  onOpenPasswordModal?: (nodeId: string) => void;
  onToggleCloud: (nodeId: string) => void;
  onCopyNode: (id: string) => void;
  onCopySingleNode?: (id: string) => void;
  onCutNode: (id: string) => void;
  onCutSingleNode?: (id: string) => void;
  onPasteNode: (targetParentId: string) => void;
  onPasteAsSibling?: (targetSiblingId: string) => void;
  focusTarget?: { nodeId: string; timestamp: number } | null;
  onApplyStyleToChildren?: (nodeId: string) => void;
  onApplyStyleToSiblings?: (nodeId: string) => void;
  onUpdateConnector?: (connectorId: string, updates: Partial<Connector>) => void;
  onEditConnector?: (connector: Connector) => void;
  onDeleteConnector?: (connectorId: string) => void;
  // Direct Presentation Mode Props
  isPresentationMode?: boolean;
  onClosePresentation?: () => void;
  onUpdateMindMap?: (updated: MindMap) => void;
  initialPresentationMode?: 'editor' | 'play';
  onViewportChange?: (viewport: { zoom: number; x: number; y: number }) => void;
}

export const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
  mindMap,
  theme,
  selectedNodeId,
  editingNodeId,
  searchMatches,
  hideNonMatching = false,
  onSelectNode,
  onStartEditing,
  onFinishEditing,
  onUpdateNodeText,
  onAddChildNode,
  onAddSiblingNode,
  onDeleteNode,
  onToggleFoldNode,
  onReparentNode,
  onOpenNotePanel,
  onOpenConnectorModal,
  onOpenPasswordModal,
  onToggleCloud,
  onCopyNode,
  onCopySingleNode,
  onCutNode,
  onCutSingleNode,
  onPasteNode,
  onPasteAsSibling,
  focusTarget,
  onApplyStyleToChildren,
  onApplyStyleToSiblings,
  onUpdateConnector,
  onEditConnector,
  onDeleteConnector,
  isPresentationMode = false,
  onClosePresentation,
  onUpdateMindMap,
  initialPresentationMode = 'play',
  onViewportChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const storeSelectedNodeIds = useMindMapStore((s) => s.selectedNodeIds);
  const storeStyleClipboard = useMindMapStore((s) => s.styleClipboard);
  const storeIsSelectionMode = useMindMapStore((s) => s.isSelectionMode);
  const storeSetIsSelectionMode = useMindMapStore((s) => s.setIsSelectionMode);
  const storeSetSelectedNodeIds = useMindMapStore((s) => s.setSelectedNodeIds);
  const storeToggleNodeSelection = useMindMapStore((s) => s.toggleNodeSelection);
  const storeSelectRangeSiblings = useMindMapStore((s) => s.selectRangeSiblings);
  const storeJoinNodes = useMindMapStore((s) => s.handleJoinNodes);
  const storeSplitNode = useMindMapStore((s) => s.handleSplitNode);
  const storeSortChildren = useMindMapStore((s) => s.handleSortChildren);
  const storeUnfoldOneLevel = useMindMapStore((s) => s.handleUnfoldOneLevel);
  const storeFoldOneLevel = useMindMapStore((s) => s.handleFoldOneLevel);
  const storeToggleAlwaysUnfolded = useMindMapStore((s) => s.handleToggleAlwaysUnfolded);
  const storeCopyFormat = useMindMapStore((s) => s.handleCopyFormat);
  const storePasteFormat = useMindMapStore((s) => s.handlePasteFormat);
  const storeDeleteNode = useMindMapStore((s) => s.handleDeleteNode);
  const storeUpdateNode = useMindMapStore((s) => s.updateNode);
  const storeCreateSummaryNode = useMindMapStore((s) => s.handleCreateSummaryNode);
  const storeAddFreeNode = useMindMapStore((s) => s.handleAddFreeNode);
  const storeMoveFreeNode = useMindMapStore((s) => s.handleMoveFreeNode);
  const storeToggleFreeFloating = useMindMapStore((s) => s.handleToggleFreeFloating);
  const storeLinkAnchorNodeId = useMindMapStore((s) => s.linkAnchorNodeId);
  const storeSetLinkAnchorNodeId = useMindMapStore((s) => s.setLinkAnchorNodeId);
  const storeLinkNodeToAnchor = useMindMapStore((s) => s.linkNodeToAnchor);
  const storeNavigateToInternalNode = useMindMapStore((s) => s.navigateToInternalNode);
  const storeNavigateToMapLink = useMindMapStore((s) => s.navigateToMapLink);
  const storeToggleBodyCollapsed = useMindMapStore((s) => s.toggleNodeBodyCollapsed);
  const storeToggleMinimized = useMindMapStore((s) => s.toggleNodeMinimized);

  const handleNavigateInternalLink = React.useCallback(
    (href: string) => {
      const parsed = parseInternalLink(href);
      if (!parsed) return;
      if (parsed.kind === 'node') {
        storeNavigateToInternalNode(parsed.nodeId);
      } else if (parsed.kind === 'map-node') {
        storeNavigateToMapLink(parsed.mapId, parsed.nodeId);
      }
    },
    [storeNavigateToInternalNode, storeNavigateToMapLink]
  );

  const numberingMap = React.useMemo(() => computeNodeNumberingMap(mindMap), [mindMap]);
  const canCreateSummary = React.useMemo(() => {
    const valid = Array.from(new Set(storeSelectedNodeIds)).filter((id) => {
      const n = mindMap.nodes[id];
      return Boolean(n) && id !== mindMap.rootId && !n.isSummaryNode && !n.isFreeFloating && Boolean(n.parentId);
    });
    if (valid.length < 2) return false;
    const pid = mindMap.nodes[valid[0]].parentId;
    return valid.every((id) => mindMap.nodes[id].parentId === pid);
  }, [storeSelectedNodeIds, mindMap]);

  const freeDragRef = useRef<{ offsetX: number; offsetY: number; historyRecorded: boolean } | null>(null);
  const contextCanvasPosRef = useRef<{ x: number; y: number }>({ x: 200, y: -120 });

  // Marquee multi-selection state (Shift + drag on empty canvas)
  const [isMarqueeSelecting, setIsMarqueeSelecting] = useState<boolean>(false);
  const [marqueeStart, setMarqueeStart] = useState<{ x: number; y: number } | null>(null);
  const [marqueeCurrent, setMarqueeCurrent] = useState<{ x: number; y: number } | null>(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Report zoom/pan to parent (StatusBar) whenever the viewport changes
  useEffect(() => {
    onViewportChange?.({ zoom, x: pan.x, y: pan.y });
  }, [zoom, pan.x, pan.y, onViewportChange]);

  // Presentation Mode Internal States
  const [presMode, setPresMode] = useState<'editor' | 'play'>(initialPresentationMode);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [showNotesDrawer, setShowNotesDrawer] = useState<boolean>(true);
  const [isOverviewActive, setIsOverviewActive] = useState<boolean>(false);
  const [isFilmstripOpen, setIsFilmstripOpen] = useState<boolean>(true);
  const [editorTool, setEditorTool] = useState<'navigate' | 'pick_nodes' | 'draw_frame'>('pick_nodes');
  const [stagedNodeIds, setStagedNodeIds] = useState<Set<string>>(new Set());
  const [isDrawingFrame, setIsDrawingFrame] = useState<boolean>(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null);

  // Drag & Drop Node state
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

  // Connector Interactive State
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null);
  const [hoveredConnectorId, setHoveredConnectorId] = useState<string | null>(null);
  const [draggingConnectorId, setDraggingConnectorId] = useState<string | null>(null);

  // Context Menu state
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    nodeId: null,
  });

  // Mini-map toggle
  const [showMiniMap, setShowMiniMap] = useState<boolean>(true);

  // Container dimensions for responsive minimap calculations
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 1200,
    height: 800,
  });

  // Real DOM-measured node heights (batched per animation frame) to prevent overlaps with wrapped text / resized images
  const [measuredHeights, setMeasuredHeights] = useState<Map<string, number>>(() => new Map());
  const pendingHeightsRef = useRef<Map<string, number>>(new Map());
  const heightsRafRef = useRef<number | null>(null);

  const handleNodeMeasuredSize = useCallback((id: string, _w: number, h: number) => {
    const rounded = Math.ceil(h);
    if (rounded <= 0) return;
    pendingHeightsRef.current.set(id, rounded);
    if (heightsRafRef.current !== null) return;
    heightsRafRef.current = requestAnimationFrame(() => {
      heightsRafRef.current = null;
      const batch = pendingHeightsRef.current;
      if (batch.size === 0) return;
      pendingHeightsRef.current = new Map();
      setMeasuredHeights((prev) => {
        let changed = false;
        const next = new Map(prev);
        batch.forEach((height, nodeId) => {
          const oldH = prev.get(nodeId);
          // Require meaningful change (>= 10px) so subpixel rounding / box-shadow toggles never ratchet node heights
          if (oldH === undefined ? false : Math.abs(height - oldH) >= 10) {
            next.set(nodeId, height);
            changed = true;
          } else if (oldH === undefined && height > 0) {
            // Only record initial measurement if node actually overflows its natural base estimate
            const nodeObj = mindMap.nodes[nodeId];
            if (nodeObj) {
              const est = computeMindMapLayout(
                { ...mindMap, nodes: mindMap.nodes },
                { x: 0, y: 0 }
              ).get(nodeId);
              if (est && height - est.height >= 10) {
                next.set(nodeId, height);
                changed = true;
              }
            }
          }
        });
        return changed ? next : prev;
      });
    });
  }, [mindMap]);

  useEffect(() => {
    return () => {
      if (heightsRafRef.current !== null) {
        cancelAnimationFrame(heightsRafRef.current);
      }
    };
  }, []);

  // Compute Layout of all nodes (podando ramas no coincidentes cuando hideNonMatching está activo)
  const effectiveMindMap = React.useMemo(() => {
    if (!searchMatches || !hideNonMatching) return mindMap;
    const visibleIds = new Set<string>([mindMap.rootId]);
    searchMatches.forEach((id) => {
      let curr: string | null | undefined = id;
      const seen = new Set<string>();
      while (curr && !seen.has(curr) && mindMap.nodes[curr]) {
        seen.add(curr);
        visibleIds.add(curr);
        curr = mindMap.nodes[curr].parentId;
      }
    });
    const prunedNodes: MindMap['nodes'] = {};
    visibleIds.forEach((id) => {
      const node = mindMap.nodes[id];
      if (!node) return;
      prunedNodes[id] = {
        ...node,
        children: (node.children || []).filter((cid) => visibleIds.has(cid)),
      };
    });
    return { ...mindMap, nodes: prunedNodes };
  }, [mindMap, searchMatches, hideNonMatching]);

  const layoutMap = React.useMemo(() => {
    return computeMindMapLayout(effectiveMindMap, { x: 0, y: 0 }, measuredHeights);
  }, [effectiveMindMap, measuredHeights]);

  // Slides state (from mindMap or generated default)
  const slides = React.useMemo(() => {
    if (mindMap.presentationSlides !== undefined) {
      return mindMap.presentationSlides;
    }
    return generateDefaultPresentationSlides(mindMap, layoutMap);
  }, [mindMap.presentationSlides, mindMap, layoutMap]);


  // Active Slide and Node
  const activeSlide = slides[currentSlideIndex] || slides[0];
  const activeNode = activeSlide?.nodeId ? mindMap.nodes[activeSlide.nodeId] : null;

  // History stack for Presentation slides
  const [undoStack, setUndoStack] = useState<SlideFrame[][]>([]);
  const [redoStack, setRedoStack] = useState<SlideFrame[][]>([]);

  const updateSlides = useCallback(
    (newSlides: SlideFrame[], addToHistory: boolean = true) => {
      if (addToHistory) {
        setUndoStack((prev) => [...prev.slice(-25), slides]);
        setRedoStack([]);
      }
      if (onUpdateMindMap) {
        onUpdateMindMap({
          ...mindMap,
          presentationSlides: newSlides,
        });
      }
    },
    [mindMap, onUpdateMindMap, slides]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, slides]);
    setUndoStack((prev) => prev.slice(0, -1));
    if (onUpdateMindMap) {
      onUpdateMindMap({ ...mindMap, presentationSlides: previous });
    }
    if (currentSlideIndex >= previous.length) {
      setCurrentSlideIndex(Math.max(0, previous.length - 1));
    }
  }, [undoStack, slides, mindMap, onUpdateMindMap, currentSlideIndex]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, slides]);
    setRedoStack((prev) => prev.slice(0, -1));
    if (onUpdateMindMap) {
      onUpdateMindMap({ ...mindMap, presentationSlides: next });
    }
    if (currentSlideIndex >= next.length) {
      setCurrentSlideIndex(Math.max(0, next.length - 1));
    }
  }, [redoStack, slides, mindMap, onUpdateMindMap, currentSlideIndex]);

  // Overview bounds calculation
  const overviewBounds = React.useMemo(() => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    layoutMap.forEach((l) => {
      minX = Math.min(minX, l.bounds.minX);
      minY = Math.min(minY, l.bounds.minY);
      maxX = Math.max(maxX, l.bounds.maxX);
      maxY = Math.max(maxY, l.bounds.maxY);
    });
    if (minX === Infinity) return { x: -300, y: -200, width: 600, height: 400 };
    const pad = 80;
    return {
      x: minX - pad,
      y: minY - pad,
      width: Math.max(500, maxX - minX + pad * 2),
      height: Math.max(350, maxY - minY + pad * 2),
    };
  }, [layoutMap]);

  // Camera flight directly on MindMapCanvas pan & zoom
  const [isCameraFlying, setIsCameraFlying] = useState<boolean>(false);
  const cameraFlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flyCameraToBounds = useCallback(
    (bounds: { x: number; y: number; width: number; height: number }) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vw = rect.width || window.innerWidth;
      const vh = rect.height || window.innerHeight;

      const scaleX = (vw * 0.92) / bounds.width;
      const scaleY = (vh * 0.88) / bounds.height;
      const targetZoom = Math.min(Math.max(Math.min(scaleX, scaleY), 0.35), 3.2);

      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;

      setIsCameraFlying(true);
      if (cameraFlightTimerRef.current) {
        clearTimeout(cameraFlightTimerRef.current);
      }
      cameraFlightTimerRef.current = setTimeout(() => {
        setIsCameraFlying(false);
      }, 780);

      setZoom(targetZoom);
      setPan({
        x: vw / 2 - centerX * targetZoom,
        y: vh / 2 - centerY * targetZoom,
      });
    },
    []
  );

  useEffect(() => {
    return () => {
      if (cameraFlightTimerRef.current) {
        clearTimeout(cameraFlightTimerRef.current);
      }
    };
  }, []);

  // Focus slide when in presentation mode and sync note drawer
  useEffect(() => {
    if (!isPresentationMode) return;
    if (isOverviewActive) {
      flyCameraToBounds(overviewBounds);
      setShowNotesDrawer(false);
    } else if (activeSlide) {
      flyCameraToBounds(activeSlide.bounds);
      // If the slide is specifically a Note slide or explicitly has showNotes enabled
      if (activeSlide.type === 'note' || activeSlide.showNotes) {
        setShowNotesDrawer(true);
      } else {
        setShowNotesDrawer(false);
      }
    }
  }, [isPresentationMode, currentSlideIndex, activeSlide, isOverviewActive, overviewBounds, flyCameraToBounds]);

  // Navigation handlers
  const handleNextSlide = useCallback(() => {
    setIsOverviewActive(false);
    setCurrentSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  }, [slides.length]);

  const handlePrevSlide = useCallback(() => {
    setIsOverviewActive(false);
    setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  }, [slides.length]);

  const handleToggleOverview = useCallback(() => {
    setIsOverviewActive((prev) => !prev);
  }, []);

  // Spotlight active highlighted node IDs
  const activeHighlightedNodeIds = React.useMemo(() => {
    if (!isPresentationMode || isOverviewActive || !activeSlide) {
      return new Set(Object.keys(mindMap.nodes));
    }
    const set = new Set<string>();
    if (activeSlide.nodeIds && activeSlide.nodeIds.length > 0) {
      activeSlide.nodeIds.forEach((id) => set.add(id));
    }
    if (activeSlide.nodeId) {
      set.add(activeSlide.nodeId);
      if (activeSlide.type === 'branch') {
        const addChildren = (nid: string) => {
          const n = mindMap.nodes[nid];
          if (n && n.children) {
            n.children.forEach((cid) => {
              set.add(cid);
              addChildren(cid);
            });
          }
        };
        addChildren(activeSlide.nodeId);
      }
    }
    return set;
  }, [isPresentationMode, isOverviewActive, activeSlide, mindMap.nodes]);

  // Keyboard navigation for presentation
  useEffect(() => {
    if (!isPresentationMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleNextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        handlePrevSlide();
      } else if (e.key.toLowerCase() === 'o' || e.key === 'Home') {
        e.preventDefault();
        handleToggleOverview();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setShowNotesDrawer((prev) => !prev);
      } else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setPresMode((m) => (m === 'play' ? 'editor' : 'play'));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClosePresentation?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresentationMode, handleNextSlide, handlePrevSlide, handleToggleOverview, handleUndo, handleRedo, onClosePresentation]);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Center canvas on initial load
  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPan({
        x: rect.width / 2,
        y: rect.height / 2,
      });
    }
  }, []);

  const lastHandledFocusTimestampRef = useRef<number | null>(null);

  // Center and Zoom on a specific target node (e.g. from Outline Panel click)
  useEffect(() => {
    if (!focusTarget || !containerRef.current) return;
    if (lastHandledFocusTimestampRef.current === focusTarget.timestamp) return;
    const layout = layoutMap.get(focusTarget.nodeId);
    if (!layout) return;

    lastHandledFocusTimestampRef.current = focusTarget.timestamp;

    const rect = containerRef.current.getBoundingClientRect();
    const nodeCenterX = layout.x + layout.width / 2;
    const nodeCenterY = layout.y + layout.height / 2;

    // Smooth target zoom (1.1x to 1.25x for close inspection, or maintain at least 1.05)
    const targetZoom = Math.max(zoom, 1.15);

    setZoom(targetZoom);
    setPan({
      x: rect.width / 2 - nodeCenterX * targetZoom,
      y: rect.height / 2 - nodeCenterY * targetZoom,
    });
  }, [focusTarget, layoutMap]);

  // Fit View / Center Function
  const handleFitView = useCallback(() => {
    if (!containerRef.current || layoutMap.size === 0) return;

    const rect = containerRef.current.getBoundingClientRect();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    (Array.from(layoutMap.values()) as CalculatedNodeLayout[]).forEach((l) => {
      minX = Math.min(minX, l.x);
      maxX = Math.max(maxX, l.x + l.width);
      minY = Math.min(minY, l.y);
      maxY = Math.max(maxY, l.y + l.height);
    });

    const mapWidth = maxX - minX + 160;
    const mapHeight = maxY - minY + 160;

    const scaleX = rect.width / mapWidth;
    const scaleY = rect.height / mapHeight;
    const newZoom = Math.min(Math.max(Math.min(scaleX, scaleY), 0.35), 1.25);

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(newZoom);
    setPan({
      x: rect.width / 2 - centerX * newZoom,
      y: rect.height / 2 - centerY * newZoom,
    });
  }, [layoutMap]);

  // Global keydown for deleting selected connector
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedConnectorId) return;

      // Ignore if user is typing in an input/textarea
      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl?.getAttribute('contenteditable') === 'true'
      ) {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (onDeleteConnector) {
          onDeleteConnector(selectedConnectorId);
          setSelectedConnectorId(null);
        }
      } else if (e.key === 'Escape') {
        setSelectedConnectorId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedConnectorId, onDeleteConnector]);

  // Global keydown for canvas zoom shortcuts (Ctrl/Cmd + '+', '-', '0')
  useEffect(() => {
    const handleZoomKeyDown = (e: KeyboardEvent) => {
      if (isPresentationMode || !(e.ctrlKey || e.metaKey) || e.altKey) return;

      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl?.getAttribute('contenteditable') === 'true'
      ) {
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => Math.min(2.5, z * 1.15));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom((z) => Math.max(0.2, z / 1.15));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      }
    };

    window.addEventListener('keydown', handleZoomKeyDown);
    return () => window.removeEventListener('keydown', handleZoomKeyDown);
  }, [isPresentationMode]);

  // Handle Pan & Drag Events
  const handleMouseDown = (e: React.MouseEvent) => {
    // 1. Drawing Frame in Presentation Editor Mode
    if (isPresentationMode && presMode === 'editor' && editorTool === 'draw_frame' && containerRef.current) {
      if (e.button !== 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      setIsDrawingFrame(true);
      setDrawStart({ x: canvasX, y: canvasY });
      setDrawCurrent({ x: canvasX, y: canvasY });
      return;
    }

    // 1a. Ctrl/Cmd + left click on empty canvas creates a free-floating node (v3.2 #08)
    if (
      !isPresentationMode &&
      e.button === 0 &&
      (e.ctrlKey || e.metaKey) &&
      !e.shiftKey &&
      containerRef.current &&
      (e.target === containerRef.current ||
        (e.target as HTMLElement).id === 'svg-edges-layer' ||
        (e.target as HTMLElement).id === 'canvas-background')
    ) {
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      storeAddFreeNode(canvasX, canvasY);
      setContextMenu((prev) => ({ ...prev, visible: false }));
      return;
    }

    // 1b. Marquee Multi-Selection (Shift + drag, or plain drag in Selection Mode)
    if (
      !isPresentationMode &&
      e.button === 0 &&
      (e.shiftKey || storeIsSelectionMode) &&
      containerRef.current &&
      (e.target === containerRef.current ||
        (e.target as HTMLElement).id === 'svg-edges-layer' ||
        (e.target as HTMLElement).id === 'canvas-background')
    ) {
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      setIsMarqueeSelecting(true);
      setMarqueeStart({ x: canvasX, y: canvasY });
      setMarqueeCurrent({ x: canvasX, y: canvasY });
      setSelectedConnectorId(null);
      setContextMenu((prev) => ({ ...prev, visible: false }));
      return;
    }

    // 2. Normal Canvas Pan
    if (
      e.button === 0 &&
      (e.target === containerRef.current ||
        (e.target as HTMLElement).id === 'svg-edges-layer' ||
        (e.target as HTMLElement).id === 'canvas-background')
    ) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      onSelectNode(null);
      setSelectedConnectorId(null);
      setContextMenu((prev) => ({ ...prev, visible: false }));
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    // 1. Drawing frame in progress
    if (isDrawingFrame && drawStart && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      setDrawCurrent({ x: canvasX, y: canvasY });
      return;
    }

    // 1b. Marquee selection in progress
    if (isMarqueeSelecting && marqueeStart && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      setMarqueeCurrent({ x: canvasX, y: canvasY });
      return;
    }

    if (draggingConnectorId && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
      if (onUpdateConnector) {
        onUpdateConnector(draggingConnectorId, {
          controlPoint: { x: Math.round(canvasX), y: Math.round(canvasY) },
        });
      }
      return;
    }

    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }

    if (draggedNodeId) {
      const draggedNode = mindMap.nodes[draggedNodeId];
      if (draggedNode?.isFreeFloating && freeDragRef.current && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const canvasX = (e.clientX - rect.left - pan.x) / zoom;
        const canvasY = (e.clientY - rect.top - pan.y) / zoom;
        const nextX = canvasX - freeDragRef.current.offsetX;
        const nextY = canvasY - freeDragRef.current.offsetY;
        const shouldRecord = !freeDragRef.current.historyRecorded;
        freeDragRef.current.historyRecorded = true;
        storeMoveFreeNode(draggedNodeId, nextX, nextY, shouldRecord);
      }
      // Find element under cursor
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const nodeEl = el?.closest('[id^="node-"]');
      if (nodeEl) {
        const id = nodeEl.id.replace('node-', '');
        if (id !== draggedNodeId) {
          setDragOverNodeId(id);
          return;
        }
      }
      setDragOverNodeId(null);
    }
  };

  const handleMouseUp = () => {
    // 1. Complete Drawing Frame
    if (isDrawingFrame && drawStart && drawCurrent) {
      const boxX = Math.min(drawStart.x, drawCurrent.x);
      const boxY = Math.min(drawStart.y, drawCurrent.y);
      const boxW = Math.abs(drawCurrent.x - drawStart.x);
      const boxH = Math.abs(drawCurrent.y - drawStart.y);
      setIsDrawingFrame(false);
      setDrawStart(null);
      setDrawCurrent(null);

      if (boxW >= 24 && boxH >= 24) {
        const enclosedNodeIds: string[] = [];
        layoutMap.forEach((l, nid) => {
          if (
            l.x + l.width >= boxX &&
            l.x <= boxX + boxW &&
            l.y + l.height >= boxY &&
            l.y <= boxY + boxH
          ) {
            enclosedNodeIds.push(nid);
          }
        });

        const firstNode = enclosedNodeIds.length > 0 ? mindMap.nodes[enclosedNodeIds[0]] : null;
        const newSlide: SlideFrame = {
          id: `slide-frame-${Date.now()}`,
          order: slides.length + 1,
          title: firstNode?.text ? `Marco: ${firstNode.text}` : `Marco ${slides.length + 1}`,
          type: 'custom_area',
          nodeIds: enclosedNodeIds,
          nodeId: enclosedNodeIds[0],
          bounds: {
            x: Math.round(boxX),
            y: Math.round(boxY),
            width: Math.round(boxW),
            height: Math.round(boxH),
          },
          showNotes: enclosedNodeIds.some((nid) => Boolean(mindMap.nodes[nid]?.note)),
          color: '#3b82f6',
        };
        updateSlides([...slides, newSlide]);
        setCurrentSlideIndex(slides.length);
      }
      return;
    }

    // 1b. Complete Marquee Multi-Selection
    if (isMarqueeSelecting && marqueeStart && marqueeCurrent) {
      const boxX = Math.min(marqueeStart.x, marqueeCurrent.x);
      const boxY = Math.min(marqueeStart.y, marqueeCurrent.y);
      const boxW = Math.abs(marqueeCurrent.x - marqueeStart.x);
      const boxH = Math.abs(marqueeCurrent.y - marqueeStart.y);
      setIsMarqueeSelecting(false);
      setMarqueeStart(null);
      setMarqueeCurrent(null);

      if (boxW >= 4 || boxH >= 4) {
        const hitIds: string[] = [];
        layoutMap.forEach((l, nid) => {
          if (
            l.x + l.width >= boxX &&
            l.x <= boxX + boxW &&
            l.y + l.height >= boxY &&
            l.y <= boxY + boxH
          ) {
            hitIds.push(nid);
          }
        });
        if (hitIds.length > 0) {
          storeSetSelectedNodeIds(hitIds, hitIds[0]);
        }
      }
      return;
    }

    setIsPanning(false);

    if (draggingConnectorId) {
      setDraggingConnectorId(null);
    }

    if (draggedNodeId && dragOverNodeId && draggedNodeId !== dragOverNodeId) {
      onReparentNode(draggedNodeId, dragOverNodeId);
    }
    freeDragRef.current = null;
    setDraggedNodeId(null);
    setDragOverNodeId(null);
  };

  // Native non-passive Wheel Zoom to prevent "Unable to preventDefault inside passive event listener invocation"
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;

      setZoom((currentZoom) => {
        const newZoom = Math.min(Math.max(currentZoom * zoomFactor, 0.2), 2.5);
        setPan((currentPan) => {
          const newPanX = mouseX - (mouseX - currentPan.x) * (newZoom / currentZoom);
          const newPanY = mouseY - (mouseY - currentPan.y) * (newZoom / currentZoom);
          return { x: newPanX, y: newPanY };
        });
        return newZoom;
      });
    };

    container.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', onWheelNative);
    };
  }, []);


  // Right Click Context Menu
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = e.target as HTMLElement;
    const nodeEl = target.closest('[id^="node-"]');
    const nodeId = nodeEl ? nodeEl.id.replace('node-', '') : null;

    if (nodeId) {
      onSelectNode(nodeId);
    }
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      contextCanvasPosRef.current = {
        x: Math.round((e.clientX - rect.left - pan.x) / zoom),
        y: Math.round((e.clientY - rect.top - pan.y) / zoom),
      };
    }

    // Auto-adjust position so menu never gets cut off at bottom or right screen edges
    const estimatedMenuWidth = 240;
    const estimatedMenuHeight = 480;
    const padding = 12;

    let posX = e.clientX;
    let posY = e.clientY;

    if (posX + estimatedMenuWidth > window.innerWidth - padding) {
      posX = Math.max(padding, window.innerWidth - estimatedMenuWidth - padding);
    }

    if (posY + estimatedMenuHeight > window.innerHeight - padding) {
      // Shift upwards above click position or clamp to bottom edge
      posY = Math.max(padding, window.innerHeight - estimatedMenuHeight - padding);
    }

    setContextMenu({
      visible: true,
      x: posX,
      y: posY,
      nodeId,
    });
  };

  // Close context menu on global click
  useEffect(() => {
    const handleGlobalClick = () => {
      if (contextMenu.visible) {
        setContextMenu((prev) => ({ ...prev, visible: false }));
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [contextMenu.visible]);

  // Determine Branch Color for an edge
  const getBranchColor = (childLayout: CalculatedNodeLayout): string => {
    const colors = theme.branchColors;
    return colors[childLayout.branchIndex % colors.length] || '#3b82f6';
  };

  // Background style values (override from mindMap if set, else from theme)
  const effectiveBgColor = mindMap.backgroundColor || theme.background || '#f8fafc';
  const effectivePattern = mindMap.backgroundPattern || theme.backgroundPattern || 'dots';
  const effectivePatternColor = mindMap.backgroundPatternColor || theme.backgroundPatternColor || '#94a3b8';
  const effectivePatternSize = mindMap.backgroundPatternSize || theme.backgroundPatternSize || 24;
  const effectivePatternOpacity = mindMap.backgroundPatternOpacity ?? theme.backgroundPatternOpacity ?? 0.45;

  const renderConnector = (conn: Connector, isTopLayer = false) => {
    const fromLayout = layoutMap.get(conn.fromId);
    const toLayout = layoutMap.get(conn.toId);
    if (!fromLayout || !toLayout) return null;

    const x1 = fromLayout.x + fromLayout.width / 2;
    const y1 = fromLayout.y + fromLayout.height / 2;
    const x2 = toLayout.x + toLayout.width / 2;
    const y2 = toLayout.y + toLayout.height / 2;

    const geom = calculateConnectorGeometry(x1, y1, x2, y2, conn);
    const isHovered = hoveredConnectorId === conn.id;
    const isSelected = selectedConnectorId === conn.id;
    const isDraggingThis = draggingConnectorId === conn.id;
    const showHandle = isHovered || isSelected || isDraggingThis;

    const strokeColor = conn.color || '#3b82f6';
    const strokeWidth = conn.width || 2;
    const opacity = conn.opacity !== undefined ? conn.opacity : 1;

    const connectorDash =
      conn.style === 'dashed'
        ? '8 6'
        : conn.style === 'dotted'
        ? '2 5'
        : undefined;

    const arrowMode = conn.arrow || 'end';
    const hasEndArrow = arrowMode === 'end' || arrowMode === 'both';
    const hasStartArrow = arrowMode === 'start' || arrowMode === 'both';

    const endMarkerUrl = isTopLayer ? 'url(#top-connector-arrow-end)' : 'url(#connector-arrow-end)';
    const startMarkerUrl = isTopLayer ? 'url(#top-connector-arrow-start)' : 'url(#connector-arrow-start)';

    const connShadowFilter = computeConnectorShadowFilter(conn);

    return (
      <g
        key={conn.id}
        className="cursor-pointer pointer-events-auto"
        style={connShadowFilter ? { filter: connShadowFilter } : undefined}
        onMouseEnter={() => setHoveredConnectorId(conn.id)}
        onMouseLeave={() => {
          if (!isDraggingThis) setHoveredConnectorId(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedConnectorId(conn.id);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (onEditConnector) {
            onEditConnector(conn);
          }
        }}
      >
        {/* Broad invisible hit area for easy click/hover */}
        <path
          d={geom.pathD}
          stroke="transparent"
          strokeWidth="20"
          fill="none"
        />

        {/* Highlight halo when selected or hovered */}
        {(isSelected || isHovered) && (
          <path
            d={geom.pathD}
            stroke={strokeColor}
            strokeWidth={strokeWidth + 5}
            strokeOpacity="0.25"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Main Connector Path */}
        <path
          d={geom.pathD}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeOpacity={opacity}
          opacity={opacity}
          strokeDasharray={connectorDash}
          strokeLinecap="round"
          fill="none"
          markerEnd={hasEndArrow ? endMarkerUrl : undefined}
          markerStart={hasStartArrow ? startMarkerUrl : undefined}
        />

        {/* Text Label with readable background halo */}
        {conn.label && (
          <text
            x={geom.labelX}
            y={geom.labelY}
            textAnchor="middle"
            opacity={opacity}
            className="text-xs font-semibold fill-slate-800 select-none pointer-events-none"
            style={{
              fontSize: '11px',
              paintOrder: 'stroke fill',
              stroke: '#ffffff',
              strokeWidth: '4px',
              strokeLinejoin: 'round',
            }}
          >
            {conn.label}
          </text>
        )}

        {/* Interactive Control Point Guide and Handle */}
        {showHandle && (
          <g className="cursor-grab active:cursor-grabbing">
            {/* Dashed guide line from midpoint to control point */}
            <line
              x1={geom.midX}
              y1={geom.midY}
              x2={geom.cpX}
              y2={geom.cpY}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeDasharray="3 3"
              strokeOpacity="0.6"
            />

            {/* Control Point Circle Handle */}
            <circle
              cx={geom.cpX}
              cy={geom.cpY}
              r={isDraggingThis ? 8 : 6}
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="2.5"
              className="transition-transform hover:scale-125 shadow-md"
              onMouseDown={(e) => {
                e.stopPropagation();
                setDraggingConnectorId(conn.id);
                setSelectedConnectorId(conn.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (onUpdateConnector) {
                  onUpdateConnector(conn.id, {
                    controlPoint: undefined,
                    curvature: -50,
                  });
                }
              }}
            >
              <title>Arrastra para curvar o doble clic para restablecer</title>
            </circle>
          </g>
        )}
      </g>
    );
  };

  return (
    <>
      <div
        ref={containerRef}
        id="canvas-background"
        style={{ backgroundColor: effectiveBgColor }}
        className={`relative flex-1 w-full h-full overflow-hidden select-none ${
          (isPresentationMode && presMode === 'editor' && editorTool === 'draw_frame') ||
          (!isPresentationMode && storeIsSelectionMode)
            ? 'cursor-crosshair'
            : isPresentationMode && presMode === 'editor' && editorTool === 'pick_nodes'
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={handleContextMenu}

      >
      {/* Viewport Transform Container */}
      <div
        id="canvas-viewport"
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) {
            setIsCameraFlying(false);
          }
        }}
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          transition: isPresentationMode && !isPanning && !isDrawingFrame ? 'transform 750ms cubic-bezier(0.25, 1, 0.5, 1)' : 'none',
          willChange: isCameraFlying ? 'transform' : 'auto',
          WebkitFontSmoothing: 'subpixel-antialiased',
          textRendering: 'optimizeLegibility',
        }}
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
      >
        {/* SVG Rendering Layer for Background Patterns, Edges, Clouds and Connectors */}
        <svg
          id="svg-edges-layer"
          className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none"
          style={{ overflow: 'visible', shapeRendering: 'geometricPrecision' }}
        >
          <defs>
            {/* Arrowhead marker for connectors (End) */}
            <marker
              id="connector-arrow-end"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="context-stroke" />
            </marker>

            {/* Arrowhead marker for connectors (Start) */}
            <marker
              id="connector-arrow-start"
              viewBox="0 0 10 10"
              refX="2"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 8 1.5 L 0 5 L 8 8.5 z" fill="context-stroke" />
            </marker>

            {/* Fallback marker */}
            <marker
              id="connector-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#3b82f6" />
            </marker>

          </defs>

          {/* Group 0: Dynamic Background Pattern Plane */}
          <CanvasBackgroundLayer
            pattern={effectivePattern}
            patternColor={effectivePatternColor}
            patternSize={effectivePatternSize}
            patternOpacity={effectivePatternOpacity}
          />

          {/* Group 1: Clouds (rendered behind edges and nodes, outer clouds first) */}
          <CanvasCloudsLayer mindMap={mindMap} theme={theme} layoutMap={layoutMap} />

          {/* Group 1b: Summary Braces (v3.2 #02 Nodos Resumen) */}
          <CanvasSummariesLayer mindMap={mindMap} layoutMap={layoutMap} theme={theme} />

          {/* Group 2: Hierarchical Tree Edges */}
          <g id="tree-edges-group">
            {(Array.from(layoutMap.values()) as CalculatedNodeLayout[]).map((childLayout) => {
              const childNode = mindMap.nodes[childLayout.id];
              if (!childNode || !childNode.parentId || childNode.isFreeFloating || childNode.isSummaryNode) return null;

              const parentLayout = layoutMap.get(childNode.parentId);
              if (!parentLayout) return null;

              const effectiveStyle = childNode.edgeStyle || mindMap.edgeStyle || theme.edgeStyle || 'bezier';
              if (effectiveStyle === 'hidden') return null;

              const edgePath = generateEdgePath(
                parentLayout,
                childLayout,
                effectiveStyle,
                childNode.shape
              );

              if (!edgePath) return null;

              const color = childNode.edgeColor || mindMap.edgeColor || getBranchColor(childLayout);
              const defaultWidth = childLayout.depth === 1 ? 2.5 : 1.75;
              const width = childNode.edgeWidth || mindMap.edgeWidth || defaultWidth;
              const effectiveDash = childNode.edgeBorderStyle || childNode.edgeDash || mindMap.edgeBorderStyle || mindMap.edgeDash || 'solid';
              const effectiveProfile = childNode.edgeProfile || mindMap.edgeProfile || 'uniform';

              // Calculate stroke dash pattern with proper, legible spacing
              const dashLength = childNode.edgeDashLength ?? mindMap.edgeDashLength ?? 10;
              const dashSpace = childNode.edgeDashSpace ?? mindMap.edgeDashSpace ?? 8;
              const dotSpacing = childNode.edgeDotSpacing ?? mindMap.edgeDotSpacing ?? 9;
              const dotShape = childNode.edgeDotShape || mindMap.edgeDotShape || 'circle';

              const strokeDasharray =
                effectiveDash === 'dashed'
                  ? `${dashLength} ${dashSpace}`
                  : effectiveDash === 'dotted' && dotShape !== 'diamond'
                  ? dotShape === 'square'
                    ? `${Math.max(1, width)} ${dotSpacing}`
                    : `0.1 ${dotSpacing}`
                  : undefined;

              const edgeShadowFilter = computeEdgeShadowFilter(childNode, color, mindMap);
              const edgeShadowStyle = edgeShadowFilter ? { filter: edgeShadowFilter } : undefined;

              const isEdgeDimmed = searchMatches !== undefined && (!searchMatches.has(childNode.id) || !searchMatches.has(childNode.parentId || ''));
              const combinedEdgeStyle: React.CSSProperties = {
                ...edgeShadowStyle,
                opacity: isEdgeDimmed ? 0.2 : undefined,
                transition: 'opacity 300ms ease-in-out',
              };

              // Helper que renderiza el contenido vectorial según el estilo de línea
              const renderStyledEdgeContent = () => {
                if (effectiveDash === 'double') {
                  const gap = childNode.edgeBorderGap ?? mindMap.edgeBorderGap ?? 4;
                  const secondaryColor = childNode.edgeSecondaryColor || mindMap.edgeSecondaryColor || color;
                  const [pathA, pathB] = generateDoubleEdgePaths(edgePath, gap);
                  return (
                    <>
                      <path
                        d={pathA}
                        stroke={color}
                        strokeWidth={width}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={pathB}
                        stroke={secondaryColor}
                        strokeWidth={width}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  );
                }

                if (effectiveDash === 'zigzag') {
                  const amplitude = childNode.edgeZigzagHeight ?? mindMap.edgeZigzagHeight ?? 8;
                  const frequency = childNode.edgeZigzagFreq ?? mindMap.edgeZigzagFreq ?? 16;
                  const zigzagPath = generateZigzagEdgePath(edgePath, amplitude, frequency);
                  return (
                    <path
                      d={zigzagPath}
                      stroke={color}
                      strokeWidth={width}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                }

                if (effectiveDash === 'wavy') {
                  const waveHeight = childNode.edgeWaveHeight ?? mindMap.edgeWaveHeight ?? 8;
                  const waveWidth = childNode.edgeWaveWidth ?? mindMap.edgeWaveWidth ?? 24;
                  const wavyPath = generateWavyEdgePath(edgePath, waveHeight, waveWidth);
                  return (
                    <path
                      d={wavyPath}
                      stroke={color}
                      strokeWidth={width}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                }

                if (effectiveDash === 'dotted' && dotShape === 'diamond') {
                  const diamondPoints = generateDiamondPoints(edgePath, dotSpacing);
                  const diamondR = Math.max(2.5, width * 1.1);
                  return (
                    <>
                      {diamondPoints.map((pt, pIdx) => (
                        <polygon
                          key={`dia-${pIdx}`}
                          points={`${pt.x.toFixed(2)},${(pt.y - diamondR).toFixed(2)} ${(pt.x + diamondR).toFixed(2)},${pt.y.toFixed(2)} ${pt.x.toFixed(2)},${(pt.y + diamondR).toFixed(2)} ${(pt.x - diamondR).toFixed(2)},${pt.y.toFixed(2)}`}
                          fill={color}
                        />
                      ))}
                    </>
                  );
                }

                const strokeLinecap = (effectiveDash === 'dotted' && dotShape === 'square') ? 'square' : 'round';
                return (
                  <path
                    d={edgePath}
                    stroke={color}
                    strokeWidth={width}
                    strokeDasharray={strokeDasharray}
                    fill="none"
                    strokeLinecap={strokeLinecap}
                    strokeLinejoin="round"
                  />
                );
              };

              // Si un perfil de grosor variable (cónico, huso, reloj) está activo:
              if (effectiveProfile !== 'uniform') {
                const ribbonPath = generateRibbonEdgePath(
                  parentLayout,
                  childLayout,
                  effectiveStyle,
                  childNode.shape,
                  effectiveProfile,
                  width
                );
                if (ribbonPath) {
                  if (effectiveDash === 'solid') {
                    return (
                      <path
                        key={`edge-${childNode.parentId}-${childNode.id}`}
                        d={ribbonPath}
                        fill={color}
                        fillOpacity={0.92}
                        stroke={color}
                        strokeWidth={0.5}
                        strokeLinejoin="round"
                        style={combinedEdgeStyle}
                      />
                    );
                  }

                  // Para estilos no sólidos (doble, zigzag, ondulado, puntos, guiones):
                  // Renderiza la silueta translúcida del perfil de fondo y el trazo estilizado encima.
                  return (
                    <g
                      key={`edge-group-${childNode.parentId}-${childNode.id}`}
                      style={combinedEdgeStyle}
                    >
                      <path
                        d={ribbonPath}
                        fill={color}
                        fillOpacity={0.18}
                        stroke={color}
                        strokeWidth={0.5}
                        strokeOpacity={0.4}
                        strokeLinejoin="round"
                      />
                      {renderStyledEdgeContent()}
                    </g>
                  );
                }
              }

              // Perfil uniforme estándar
              return (
                <g
                  key={`edge-${childNode.parentId}-${childNode.id}`}
                  style={combinedEdgeStyle}
                >
                  {renderStyledEdgeContent()}
                </g>
              );
            })}
          </g>

          {/* Group 3: Custom Connectors / Relations rendered BEHIND nodes (layer === 'below') */}
          <g id="connectors-below-group">
            {mindMap.connectors?.filter(c => c.layer === 'below').map(conn => renderConnector(conn, false))}
          </g>
        </svg>

        {/* Nodes Layer (DOM elements for crisp typography and events) */}
        <div id="nodes-layer" className="absolute top-0 left-0 pointer-events-auto">
          {(Array.from(layoutMap.values()) as CalculatedNodeLayout[]).map((layout) => {
            const node = mindMap.nodes[layout.id];
            if (!node) return null;

            const isSelected = selectedNodeId === node.id;
            const isMultiSelected = storeSelectedNodeIds.includes(node.id) && !isSelected;
            const isEditing = editingNodeId === node.id;
            const isMatch = searchMatches ? searchMatches.has(node.id) : false;
            const isDimmedByFilter = searchMatches !== undefined && !isMatch;
            const branchColor = getBranchColor(layout);

            const isHighlighted = !isPresentationMode || isOverviewActive || activeHighlightedNodeIds.has(node.id);
            const hasSlideFrame = isPresentationMode && presMode === 'editor' && slides.some((s) => s.nodeId === node.id);
            const isStaged = hasSlideFrame || stagedNodeIds.has(node.id);

            const nodeOpacity = !isHighlighted ? 0.18 : (isDimmedByFilter ? 0.22 : 1);

            return (
              <div
                key={node.id}
                style={{
                  opacity: nodeOpacity,
                  transition: 'opacity 300ms ease-in-out',
                }}
              >
                <NodeComponent
                  node={node}
                  layout={layout}
                  isSelected={isSelected}
                  isMultiSelected={isMultiSelected}
                  isEditing={isEditing}
                  theme={theme}
                  branchColor={branchColor}
                  isMatch={isMatch}
                  isPresentationMode={isPresentationMode}
                  isStaged={isStaged}
                  numberPrefix={numberingMap.get(node.id)}
                  onMeasuredSize={handleNodeMeasuredSize}
                  onToggleBodyCollapsed={storeToggleBodyCollapsed}
                  onNavigateInternalLink={handleNavigateInternalLink}
                  onOpenPasswordModal={onOpenPasswordModal}
                  formulaResult={
                    isFormulaText(node.text) ? evaluateNodeFormula(node.id, mindMap) : undefined
                  }
                  bodyFormulaResult={
                    node.body && isFormulaText(node.body)
                      ? evaluateFormulaText(node.body, node.id, mindMap)
                      : undefined
                  }
                  globalVisibility={{
                    hideAllBodies: mindMap.hideAllBodies,
                    hideAllImages: mindMap.hideAllImages,
                    hideAllTags: mindMap.hideAllTags,
                    hideAllIcons: mindMap.hideAllIcons,
                    hideAllLinks: mindMap.hideAllLinks,
                    hideAllAttributes: mindMap.hideAllAttributes,
                    showAllNotesInline: mindMap.showAllNotesInline,
                  }}
                  onSelect={(id, e) => {
                    if (isPresentationMode && presMode === 'editor' && editorTool === 'pick_nodes') {
                      const targetNode = mindMap.nodes[id];
                      const targetLayout = layoutMap.get(id);
                      if (!targetNode || !targetLayout) return;

                      // Check if a slide frame already exists for this node
                      const existingIndex = slides.findIndex((s) => s.nodeId === id && s.type === 'node');
                      if (existingIndex !== -1) {
                        setCurrentSlideIndex(existingIndex);
                        return;
                      }

                      // Automatically create presentation frame over this node!
                      const pad = 28;
                      const newSlide: SlideFrame = {
                        id: `slide-node-${id}-${Date.now()}`,
                        order: slides.length + 1,
                        title: targetNode.text || `Marco ${slides.length + 1}`,
                        type: 'node',
                        nodeId: id,
                        nodeIds: [id],
                        bounds: {
                          x: Math.round(targetLayout.x - pad),
                          y: Math.round(targetLayout.y - pad),
                          width: Math.round(targetLayout.width + pad * 2),
                          height: Math.round(targetLayout.height + pad * 2),
                        },
                        showNotes: Boolean(targetNode.note),
                        color: targetNode.color || '#3b82f6',
                      };

                      updateSlides([...slides, newSlide]);
                      setCurrentSlideIndex(slides.length);
                      return;
                    }
                    if (!isPresentationMode && (e.ctrlKey || e.metaKey)) {
                      storeToggleNodeSelection(id);
                      return;
                    }
                    if (!isPresentationMode && e.shiftKey) {
                      storeSelectRangeSiblings(id);
                      return;
                    }
                    if (!isPresentationMode && storeIsSelectionMode) {
                      storeToggleNodeSelection(id);
                      return;
                    }
                    onSelectNode(id);
                  }}

                  onDoubleClick={(id) => onStartEditing(id)}
                  onTextChange={onUpdateNodeText}
                  onFinishEditing={onFinishEditing}
                  onSplitAtCursor={(id, cursorPos, text) => storeSplitNode(id, cursorPos, text)}
                  onToggleFold={onToggleFoldNode}
                  onAddChild={onAddChildNode}
                  onOpenNote={onOpenNotePanel}
                  onDragStart={(id, e) => {
                    const draggedNode = mindMap.nodes[id];
                    const l = layoutMap.get(id);
                    if (draggedNode?.isFreeFloating && l && containerRef.current) {
                      const rect = containerRef.current.getBoundingClientRect();
                      const canvasX = (e.clientX - rect.left - pan.x) / zoom;
                      const canvasY = (e.clientY - rect.top - pan.y) / zoom;
                      freeDragRef.current = {
                        offsetX: canvasX - l.x,
                        offsetY: canvasY - l.y,
                        historyRecorded: false,
                      };
                    } else {
                      freeDragRef.current = null;
                    }
                    setDraggedNodeId(id);
                  }}
                  onDropOnNode={onReparentNode}
                />
              </div>
            );

          })}
        </div>

          {/* Top SVG Layer for Connectors rendered ABOVE nodes (layer !== 'below') */}
          <svg
            id="svg-top-connectors-layer"
            className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none"
            style={{ overflow: 'visible', zIndex: 20 }}
          >
            <defs>
              <marker
                id="top-connector-arrow-end"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="context-stroke" />
              </marker>
              <marker
                id="top-connector-arrow-start"
                viewBox="0 0 10 10"
                refX="2"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 8 1.5 L 0 5 L 8 8.5 z" fill="context-stroke" />
              </marker>
            </defs>
            <g id="connectors-above-group">
              {mindMap.connectors?.filter(c => c.layer !== 'below').map(conn => renderConnector(conn, true))}
            </g>
          </svg>

          {/* Marquee Multi-Selection Box (Shift + Drag) */}
          {isMarqueeSelecting && marqueeStart && marqueeCurrent && (
            <div
              className="absolute border-2 border-dashed border-blue-500 bg-blue-500/10 rounded pointer-events-none z-50"
              style={{
                left: `${Math.min(marqueeStart.x, marqueeCurrent.x)}px`,
                top: `${Math.min(marqueeStart.y, marqueeCurrent.y)}px`,
                width: `${Math.abs(marqueeCurrent.x - marqueeStart.x)}px`,
                height: `${Math.abs(marqueeCurrent.y - marqueeStart.y)}px`,
              }}
            />
          )}

          {/* Presentation Slide Frames Layer (Editor Mode) */}
          {isPresentationMode && presMode === 'editor' && (
            <CanvasDrawingOverlay
              slides={slides}
              currentSlideIndex={currentSlideIndex}
              onSelectSlide={setCurrentSlideIndex}
              editorTool={editorTool}
              isDrawingFrame={isDrawingFrame}
              drawStart={drawStart}
              drawCurrent={drawCurrent}
            />
          )}
        </div>

        {/* PRESENTATION HUD OVERLAYS (Rendered on top of the real canvas) */}
        {isPresentationMode && (
          <CanvasPresentationHUD
            mindMap={mindMap}
            layoutMap={layoutMap}
            slides={slides}
            currentSlideIndex={currentSlideIndex}
            activeSlide={activeSlide}
            activeNode={activeNode}
            presMode={presMode}
            setPresMode={setPresMode}
            editorTool={editorTool}
            setEditorTool={setEditorTool}
            stagedNodeIds={stagedNodeIds}
            setStagedNodeIds={setStagedNodeIds}
            showNotesDrawer={showNotesDrawer}
            setShowNotesDrawer={setShowNotesDrawer}
            isOverviewActive={isOverviewActive}
            setIsOverviewActive={setIsOverviewActive}
            isFilmstripOpen={isFilmstripOpen}
            setIsFilmstripOpen={setIsFilmstripOpen}
            undoStack={undoStack}
            redoStack={redoStack}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            updateSlides={updateSlides}
            setCurrentSlideIndex={setCurrentSlideIndex}
            handleNextSlide={handleNextSlide}
            handlePrevSlide={handlePrevSlide}
            handleToggleOverview={handleToggleOverview}
            onClosePresentation={onClosePresentation}
            overviewBounds={overviewBounds}
            generateDefaultPresentationSlides={generateDefaultPresentationSlides}
          />
        )}

        {/* Floating Contextual Batch Toolbar (Multi-Select >= 2 nodes or Selection Mode) */}
        {!isPresentationMode && (storeSelectedNodeIds.length >= 2 || storeIsSelectionMode) && (
          <div
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-40 w-max max-w-[calc(100%-24px)] overflow-x-auto whitespace-nowrap flex items-center gap-1 px-2 py-1.5 rounded-full bg-[var(--sp-pop)]/95 text-[var(--sp-text)] border border-[var(--sp-border)] shadow-xl backdrop-blur-md text-xs font-medium select-none"
          >
            {storeSelectedNodeIds.length < 2 ? (
              <>
                <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                  Modo selección
                </span>
                <span className="shrink-0 whitespace-nowrap px-2 text-[11px] text-[var(--sp-muted)]">
                  Arrastra o haz clic en nodos
                </span>
                <button
                  type="button"
                  title="Salir del modo selección (Esc)"
                  onClick={() => storeSetIsSelectionMode(false)}
                  className="shrink-0 p-1.5 rounded-full text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                  {storeSelectedNodeIds.length} seleccionados
                </span>
                <div className="shrink-0 w-px h-4 bg-[var(--sp-border)] mx-0.5" />
                <div className="shrink-0 inline-flex items-center rounded-full bg-[var(--sp-bg2)] border border-[var(--sp-border)] p-0.5">
                  <button
                    type="button"
                    title="Unir en líneas nuevas"
                    onClick={() => storeJoinNodes('\n')}
                    className="shrink-0 whitespace-nowrap flex items-center gap-1 px-2.5 py-0.5 rounded-full hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                  >
                    <Merge className="w-3.5 h-3.5 text-sky-500" />
                    <span>Unir</span>
                  </button>
                  <div className="shrink-0 w-px h-3.5 bg-[var(--sp-border)]" />
                  <button
                    type="button"
                    title="Unir separados por coma"
                    onClick={() => storeJoinNodes(', ')}
                    className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full font-semibold text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                  >
                    ,
                  </button>
                </div>
                {canCreateSummary && (
                  <button
                    type="button"
                    title="Crear nodo resumen con llave { sobre los hermanos seleccionados"
                    onClick={() => storeCreateSummaryNode()}
                    className="shrink-0 whitespace-nowrap flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                  >
                    <Braces className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="hidden sm:inline">Resumen</span>
                  </button>
                )}
                <div className="shrink-0 w-px h-4 bg-[var(--sp-border)] mx-0.5" />
                <button
                  type="button"
                  title="Copiar formato del nodo principal (Alt+Shift+C)"
                  onClick={() => storeCopyFormat()}
                  className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                >
                  <Paintbrush className="w-3.5 h-3.5 text-violet-500" />
                  <span className="hidden sm:inline">Copiar estilo</span>
                </button>
                <button
                  type="button"
                  disabled={!storeStyleClipboard}
                  title="Pegar formato a los nodos seleccionados (Alt+Shift+V)"
                  onClick={() => storePasteFormat()}
                  className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-[var(--sp-hover)] disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 text-violet-500" />
                  <span className="hidden sm:inline">Pegar estilo</span>
                </button>
                <div className="shrink-0 w-px h-4 bg-[var(--sp-border)] mx-0.5" />
                <button
                  type="button"
                  title="Eliminar nodos seleccionados (Supr)"
                  onClick={() => storeDeleteNode()}
                  className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Eliminar</span>
                </button>
                <button
                  type="button"
                  title="Limpiar selección múltiple"
                  onClick={() => {
                    storeSetIsSelectionMode(false);
                    storeSetSelectedNodeIds(selectedNodeId ? [selectedNodeId] : [], selectedNodeId);
                  }}
                  className="shrink-0 p-1.5 rounded-full text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Interactive Mini-Map & Zoom Controls (Hidden during Presentation Mode) */}
        {!isPresentationMode && (
          <MiniMap
            mindMap={mindMap}
            layoutMap={layoutMap}
            theme={theme}
            pan={pan}
            zoom={zoom}
            containerWidth={containerSize.width}
            containerHeight={containerSize.height}
            selectedNodeId={selectedNodeId}
            showMiniMap={showMiniMap}
            onPanChange={setPan}
            onSelectNode={onSelectNode}
            onZoomIn={() => setZoom((z) => Math.min(2.5, z * 1.15))}
            onZoomOut={() => setZoom((z) => Math.max(0.2, z / 1.15))}
            onResetZoom={() => setZoom(1)}
            onFitView={handleFitView}
            onToggleMiniMap={() => setShowMiniMap((s) => !s)}
          />
        )}
      </div>

      {/* Right Click Context Menu (Freeplane inspired) */}
      <CanvasContextMenu
        contextMenu={contextMenu}
        mindMap={mindMap}
        selectedCount={storeSelectedNodeIds.length}
        hasStyleClipboard={Boolean(storeStyleClipboard)}
        isSelectionMode={storeIsSelectionMode}
        onClose={() => setContextMenu((prev) => ({ ...prev, visible: false }))}
        onAddChildNode={onAddChildNode}
        onAddSiblingNode={onAddSiblingNode}
        onStartEditing={onStartEditing}
        onDeleteNode={onDeleteNode}
        onCopyNode={onCopyNode}
        onCopySingleNode={onCopySingleNode}
        onCutNode={onCutNode}
        onCutSingleNode={onCutSingleNode}
        onPasteNode={onPasteNode}
        onPasteAsSibling={onPasteAsSibling}
        onOpenConnectorModal={onOpenConnectorModal}
        onToggleCloud={onToggleCloud}
        onApplyStyleToChildren={onApplyStyleToChildren}
        onApplyStyleToSiblings={onApplyStyleToSiblings}
        onCopyFormat={storeCopyFormat}
        onPasteFormat={(id) =>
          storePasteFormat(
            storeSelectedNodeIds.length > 1 && storeSelectedNodeIds.includes(id)
              ? storeSelectedNodeIds
              : [id]
          )
        }
        onJoinSelectedNodes={(sep) => storeJoinNodes(sep)}
        onSplitNodeLines={(id) => storeSplitNode(id)}
        onSortChildren={(id, criterion, dir) => storeSortChildren(id, criterion, dir)}
        onUnfoldOneLevel={(id) => storeUnfoldOneLevel(id)}
        onFoldOneLevel={(id) => storeFoldOneLevel(id)}
        onToggleAlwaysUnfolded={(id) => storeToggleAlwaysUnfolded(id)}
        onToggleSelectionMode={() => storeSetIsSelectionMode((v) => !v)}
        canCreateSummary={canCreateSummary}
        onCreateSummaryNode={() => storeCreateSummaryNode()}
        onAddFreeNode={(x, y) => storeAddFreeNode(x ?? contextCanvasPosRef.current.x, y ?? contextCanvasPosRef.current.y)}
        onToggleFreeFloating={(id) => {
          const l = layoutMap.get(id);
          storeToggleFreeFloating(id, l ? { x: l.x, y: l.y } : contextCanvasPosRef.current);
        }}
        onResetChildLayout={(id) => storeUpdateNode(id, { childLayout: undefined })}
        linkAnchorNodeId={storeLinkAnchorNodeId}
        onSetLinkAnchor={(id) => storeSetLinkAnchorNodeId(id)}
        onLinkToAnchor={(id) => storeLinkNodeToAnchor(id)}
        onToggleMinimized={(id) => storeToggleMinimized(id)}
        onOpenPasswordModal={onOpenPasswordModal}
      />
    </>
  );
};
