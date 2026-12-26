import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  MindMap,
  MindNode,
  CalculatedNodeLayout,
  MindMapTheme,
  Connector,
  SlideFrame,
} from '../types/mindmap';
import {
  computeMindMapLayout,
  generateEdgePath,
  generateRibbonEdgePath,
  computeCloudBounds,
} from '../utils/layoutEngine';
import {
  getCloudShadowConfig,
  generateCloudScallopPath,
  generateCloudHullPath,
  NodeBox,
} from '../utils/cloudUtils';
import { computeRectangleSvgPath } from '../utils/rectangleCornerUtils';
import { generatePathZigzag, generatePathWavy, generatePathDiamonds } from '../utils/pathOutlineUtils';
import {
  computeEdgeShadowFilter,
  generateDoubleEdgePaths,
  generateZigzagEdgePath,
  generateWavyEdgePath,
  generateDiamondPoints,
} from '../utils/edgeUtils';
import { generateDefaultPresentationSlides } from '../utils/presentationGenerator';
import { MarkdownView } from '../utils/markdownRenderer';
import { NodeComponent } from './NodeComponent';
import { SvgPatternDef } from './molecules/SvgPatternDef';
import { MiniMap } from './organisms/canvas/MiniMap';
import { CanvasBackgroundLayer } from './organisms/canvas/CanvasBackgroundLayer';
import { CanvasDrawingOverlay } from './organisms/canvas/CanvasDrawingOverlay';
import { CanvasPresentationHUD } from './organisms/canvas/CanvasPresentationHUD';
import { CanvasContextMenu } from './organisms/canvas/CanvasContextMenu';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Compass,
  Plus,
  Trash2,
  Edit2,
  FolderPlus,
  Link,
  Cloud,
  CheckSquare,
  Copy,
  Scissors,
  Clipboard,
  Sparkles,
  GitFork,
  MoveHorizontal,
  Play,
  Sliders,
  X,
  FileText,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Check,
  Undo2,
  Redo2,
  Crop,
  MousePointer,
  Maximize,
} from 'lucide-react';
import { calculateConnectorGeometry, computeConnectorShadowFilter } from '../utils/connectorUtils';

interface MindMapCanvasProps {
  mindMap: MindMap;
  theme: MindMapTheme;
  selectedNodeId: string | null;
  editingNodeId: string | null;
  searchMatches?: Set<string>;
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
  onToggleCloud: (nodeId: string) => void;
  onCopyNode: (id: string) => void;
  onCutNode: (id: string) => void;
  onPasteNode: (targetParentId: string) => void;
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

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  nodeId: string | null;
}

export const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
  mindMap,
  theme,
  selectedNodeId,
  editingNodeId,
  searchMatches,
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
  onToggleCloud,
  onCopyNode,
  onCutNode,
  onPasteNode,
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
          if (oldH === undefined || Math.abs(height - oldH) >= 4) {
            next.set(nodeId, height);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    });
  }, []);

  useEffect(() => {
    return () => {
      if (heightsRafRef.current !== null) {
        cancelAnimationFrame(heightsRafRef.current);
      }
    };
  }, []);

  // Direct DOM sweep on mount and whenever mindMap updates (captures real offsetHeight for Auto-ordenar even after zoom/resize)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const raf = requestAnimationFrame(() => {
      const next = new Map<string, number>();
      let changed = false;
      Object.keys(mindMap.nodes).forEach((id) => {
        const el = document.getElementById(`node-${id}`);
        if (!el) return;
        const h = Math.ceil(el.offsetHeight);
        if (h > 0) {
          next.set(id, h);
          const prevH = measuredHeights.get(id);
          if (prevH === undefined || Math.abs(h - prevH) >= 4) {
            changed = true;
          }
        }
      });
      if (changed && next.size > 0) {
        setMeasuredHeights(next);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [mindMap.updatedAt, mindMap.layout, mindMap.horizontalGap, mindMap.verticalGap]); // eslint-disable-line react-hooks/exhaustive-deps

  // Compute Layout of all nodes (incorporating real DOM-measured heights)
  const layoutMap = React.useMemo(() => {
    return computeMindMapLayout(mindMap, { x: 0, y: 0 }, measuredHeights);
  }, [mindMap, measuredHeights]);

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

  // Center and Zoom on a specific target node (e.g. from Outline Panel click)
  useEffect(() => {
    if (!focusTarget || !containerRef.current) return;
    const layout = layoutMap.get(focusTarget.nodeId);
    if (!layout) return;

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

    setIsPanning(false);

    if (draggingConnectorId) {
      setDraggingConnectorId(null);
    }

    if (draggedNodeId && dragOverNodeId && draggedNodeId !== dragOverNodeId) {
      onReparentNode(draggedNodeId, dragOverNodeId);
    }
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

    // Auto-adjust position so menu never gets cut off at bottom or right screen edges
    const estimatedMenuWidth = 240;
    const estimatedMenuHeight = 360;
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

  // Triangular & Hexagonal geometry calculations
  const triangleW = effectivePatternSize;
  const triangleH = effectivePatternSize * 1.7320508;
  const triangleH2 = triangleH / 2;
  const triangleW2 = triangleW / 2;

  const hexW = effectivePatternSize;
  const hexH = effectivePatternSize * 1.7320508;
  const hexW2 = hexW / 2;
  const hexH6 = effectivePatternSize * 0.28867513;
  const hexH2 = effectivePatternSize * 0.8660254;
  const hexH3 = effectivePatternSize * 1.1547005;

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
          isPresentationMode && presMode === 'editor' && editorTool === 'draw_frame'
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
          <g id="clouds-group">
            {(Object.values(mindMap.nodes) as MindNode[])
              .filter(node => Boolean(node.cloud?.enabled))
              .map(node => ({
                node,
                bounds: computeCloudBounds(node.id, mindMap.nodes, layoutMap),
              }))
              .filter((item): item is { node: MindNode; bounds: NonNullable<ReturnType<typeof computeCloudBounds>> } => Boolean(item.bounds))
              .sort((a, b) => (b.bounds.width * b.bounds.height) - (a.bounds.width * a.bounds.height))
              .map(({ node, bounds }) => {
                const cloud = node.cloud!;
                const shape = cloud.shape || 'cloud-scallop';
                // Extract clean hex/rgb color if it was stored as rgba string
                let rawColor = cloud.color || '#3b82f6';
                let calculatedOpacity = cloud.opacity !== undefined ? cloud.opacity : 0.08;
                if (rawColor.startsWith('rgba')) {
                  const match = rawColor.match(/rgba\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/);
                  if (match) {
                    rawColor = `rgb(${match[1]}, ${match[2]}, ${match[3]})`;
                    if (cloud.opacity === undefined) {
                      calculatedOpacity = Math.min(0.12, parseFloat(match[4]));
                    }
                  }
                }
                const opacity = calculatedOpacity;
                const bgType = cloud.bgType || 'color';

                const strokeColor = cloud.borderColor || rawColor || '#3b82f6';
                const strokeWidth = cloud.borderWidth !== undefined ? cloud.borderWidth : 1.5;
                const strokeDash = cloud.borderDash || 'dashed';
                const dashLen = cloud.borderDashLength !== undefined ? cloud.borderDashLength : 10;
                const dashSpace = cloud.borderDashSpace !== undefined ? cloud.borderDashSpace : 11;
                const dotShape = cloud.borderDotShape || 'circle';
                const dotSpacing = cloud.borderDotSpacing !== undefined ? cloud.borderDotSpacing : 9;
                const doubleGap = cloud.borderGap !== undefined ? cloud.borderGap : 4;
                const doubleInnerColor = cloud.borderColorInner || strokeColor;
                const doubleOuterColor = cloud.borderColorOuter || strokeColor;
                const zigzagH = cloud.borderZigzagHeight !== undefined ? cloud.borderZigzagHeight : 9.5;
                const zigzagF = cloud.borderZigzagFreq !== undefined ? cloud.borderZigzagFreq : 19;
                const waveH = cloud.borderWaveHeight !== undefined ? cloud.borderWaveHeight : 10;
                const waveW = cloud.borderWaveWidth !== undefined ? cloud.borderWaveWidth : 36;
                const strokeLinecap: 'round' | 'butt' | 'square' =
                  strokeDash === 'dotted' && dotShape === 'square' ? 'butt' : 'round';
                const strokeDasharray =
                  strokeDash === 'dashed'
                    ? `${dashLen} ${dashSpace}`
                    : strokeDash === 'dotted'
                    ? `${dotShape === 'circle' ? 0.1 : Math.max(2, strokeWidth * 1.4)} ${dotSpacing}`
                    : undefined;

                // Fill color or SVG definitions
                let fillVal = bgType === 'transparent' ? 'none' : rawColor;
                const gradId = `cloud-grad-${node.id}`;
                const patternId = `cloud-pat-${node.id}`;
                const clipId = `cloud-clip-${node.id}`;

                if (bgType === 'gradient') {
                  fillVal = `url(#${gradId})`;
                } else if (bgType === 'pattern') {
                  fillVal = `url(#${patternId})`;
                }

                // Path generators for 8 geometric shapes
                const x = bounds.x;
                const y = bounds.y;
                const w = bounds.width;
                const h = bounds.height;
                const cx = x + w / 2;
                const cy = y + h / 2;

                const shapeOpts = cloud.shapeOptions || {};
                let shapePath = '';
                let shapeTransform: string | undefined;
                let thoughtCircles: { cx: number; cy: number; r: number }[] = [];
                if (shape === 'rectangle' || shape === 'round-rectangle' || shape === 'arc') {
                  const cornerStyle =
                    shapeOpts.rectCornerStyle ||
                    cloud.rectCornerStyle ||
                    (shape === 'round-rectangle' || shape === 'arc' ? 'rounded' : 'sharp');
                  // Clouds are much larger than single nodes: scale node-sized corner radii up so corners read clearly
                  const rawCornerRadius =
                    shapeOpts.rectRadius !== undefined
                      ? shapeOpts.rectRadius
                      : cloud.rectRadius !== undefined
                      ? cloud.rectRadius
                      : shape === 'arc'
                      ? 28
                      : shape === 'round-rectangle'
                      ? 20
                      : 0;
                  const maxCloudR = Math.min(w, h) / 2.2;
                  const scaledCornerRadius = Math.min(
                    maxCloudR,
                    cornerStyle === 'sharp' ? 0 : Math.max(rawCornerRadius * 2.5, 16)
                  );
                  if (cornerStyle === 'bevel' || cornerStyle === 'concave') {
                    // Use exact computeRectangleSvgPath in local (0,0) coords + SVG transform translate(x,y)
                    // (zero regex rewriting — preserves M, L, A arc commands accurately)
                    shapePath = computeRectangleSvgPath(
                      w,
                      h,
                      {
                        ...node,
                        shape: 'rectangle',
                        rectCornerStyle: cornerStyle,
                        rectRadius: scaledCornerRadius,
                        rectCornerTopLeft: shapeOpts.rectCornerTopLeft,
                        rectCornerTopRight: shapeOpts.rectCornerTopRight,
                        rectCornerBottomRight: shapeOpts.rectCornerBottomRight,
                        rectCornerBottomLeft: shapeOpts.rectCornerBottomLeft,
                      },
                      strokeWidth
                    );
                    shapeTransform = `translate(${x} ${y})`;
                  } else if (cornerStyle === 'rounded' && scaledCornerRadius > 0) {
                    const rBase = scaledCornerRadius;
                    const rTL = shapeOpts.rectCornerTopLeft === false ? 0 : rBase;
                    const rTR = shapeOpts.rectCornerTopRight === false ? 0 : rBase;
                    const rBR = shapeOpts.rectCornerBottomRight === false ? 0 : rBase;
                    const rBL = shapeOpts.rectCornerBottomLeft === false ? 0 : rBase;
                    shapePath = `M ${x + rTL} ${y} L ${x + w - rTR} ${y} ${rTR ? `A ${rTR} ${rTR} 0 0 1 ${x + w} ${y + rTR}` : ''} L ${x + w} ${y + h - rBR} ${rBR ? `A ${rBR} ${rBR} 0 0 1 ${x + w - rBR} ${y + h}` : ''} L ${x + rBL} ${y + h} ${rBL ? `A ${rBL} ${rBL} 0 0 1 ${x} ${y + h - rBL}` : ''} L ${x} ${y + rTL} ${rTL ? `A ${rTL} ${rTL} 0 0 1 ${x + rTL} ${y}` : ''} Z`;
                  } else {
                    shapePath = `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
                  }
                } else if (shape === 'bubble') {
                  // Speech bubble respecting shared BubbleTailControl options (straight, curved, thought + side/length/width/offset)
                  const r = Math.min(w / 2, h / 2, 48);
                  const tailStyle = shapeOpts.tailStyle || 'straight';
                  const rawTailLen = shapeOpts.tailLength !== undefined ? shapeOpts.tailLength : 14;
                  const rawTailW = shapeOpts.tailWidth !== undefined ? shapeOpts.tailWidth : 16;
                  // Scale proportionally for large cloud groupings so tails are unmistakably visible
                  const tailLen = rawTailLen <= 0 ? 0 : Math.max(36, Math.round(rawTailLen * 3.5));
                  const tailW = Math.max(36, Math.min(Math.max(w, h) * 0.45, Math.round(rawTailW * 3.0)));
                  const tailOff = (shapeOpts.tailOffset !== undefined ? shapeOpts.tailOffset : 25) / 100;
                  const side = shapeOpts.tailSide || 'auto';
                  const roundedBoxPath = `M ${x + r} ${y} h ${w - 2 * r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} h ${-(w - 2 * r)} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;

                  if (tailLen <= 0) {
                    shapePath = roundedBoxPath;
                  } else if (tailStyle === 'thought') {
                    // Closed bubble body + 3 decreasing floating thought circles scaled by tailLen
                    shapePath = roundedBoxPath;
                    const c1r = Math.max(12, Math.round(tailW * 0.34));
                    const c2r = Math.max(8, Math.round(c1r * 0.68));
                    const c3r = Math.max(5, Math.round(c2r * 0.68));
                    const gap = Math.max(6, Math.round(tailLen * 0.28));
                    const d1 = c1r + Math.max(6, Math.round(tailLen * 0.22));
                    const d2 = d1 + c1r + c2r + gap;
                    const d3 = d2 + c2r + c3r + gap;
                    const driftAmt = Math.round(tailLen * 0.22);
                    if (side === 'top') {
                      const bx = x + Math.max(r, Math.min(w - r, w * tailOff));
                      thoughtCircles = [
                        { cx: bx, cy: y - d1, r: c1r },
                        { cx: bx - driftAmt * 0.5, cy: y - d2, r: c2r },
                        { cx: bx - driftAmt, cy: y - d3, r: c3r },
                      ];
                    } else if (side === 'left') {
                      const by = y + Math.max(r, Math.min(h - r, h * tailOff));
                      thoughtCircles = [
                        { cx: x - d1, cy: by, r: c1r },
                        { cx: x - d2, cy: by + driftAmt * 0.5, r: c2r },
                        { cx: x - d3, cy: by + driftAmt, r: c3r },
                      ];
                    } else if (side === 'right') {
                      const by = y + Math.max(r, Math.min(h - r, h * tailOff));
                      thoughtCircles = [
                        { cx: x + w + d1, cy: by, r: c1r },
                        { cx: x + w + d2, cy: by + driftAmt * 0.5, r: c2r },
                        { cx: x + w + d3, cy: by + driftAmt, r: c3r },
                      ];
                    } else {
                      const bx = x + Math.max(r, Math.min(w - r, w * tailOff));
                      const drift = side === 'auto' ? -driftAmt : 0;
                      thoughtCircles = [
                        { cx: bx + drift * 0.4, cy: y + h + d1, r: c1r },
                        { cx: bx + drift * 1.1, cy: y + h + d2, r: c2r },
                        { cx: bx + drift * 1.9, cy: y + h + d3, r: c3r },
                      ];
                    }
                  } else if (side === 'top') {
                    const bx = x + Math.max(r, Math.min(w - r - tailW, w * tailOff));
                    const tailCmd =
                      tailStyle === 'curved'
                        ? `Q ${bx + tailW * 0.1} ${y - tailLen * 0.55}, ${bx - tailW * 0.35} ${y - tailLen} Q ${bx + tailW * 0.65} ${y - tailLen * 0.55}, ${bx + tailW} ${y}`
                        : `L ${bx + tailW / 2} ${y - tailLen} L ${bx + tailW} ${y}`;
                    shapePath = `M ${x + r} ${y} H ${bx} ${tailCmd} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
                  } else if (side === 'left') {
                    const by = y + Math.max(r, Math.min(h - r - tailW, h * tailOff));
                    const tailCmd =
                      tailStyle === 'curved'
                        ? `Q ${x - tailLen * 0.55} ${by + tailW * 0.9}, ${x - tailLen} ${by + tailW * 1.25} Q ${x - tailLen * 0.55} ${by + tailW * 0.35}, ${x} ${by}`
                        : `L ${x - tailLen} ${by + tailW / 2} L ${x} ${by}`;
                    shapePath = `M ${x + r} ${y} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} V ${by + tailW} ${tailCmd} V ${y + r} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
                  } else if (side === 'right') {
                    const by = y + Math.max(r, Math.min(h - r - tailW, h * tailOff));
                    const tailCmd =
                      tailStyle === 'curved'
                        ? `Q ${x + w + tailLen * 0.55} ${by + tailW * 0.1}, ${x + w + tailLen} ${by - tailW * 0.25} Q ${x + w + tailLen * 0.55} ${by + tailW * 0.65}, ${x + w} ${by + tailW}`
                        : `L ${x + w + tailLen} ${by + tailW / 2} L ${x + w} ${by + tailW}`;
                    shapePath = `M ${x + r} ${y} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} V ${by} ${tailCmd} V ${y + h - r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
                  } else {
                    const bx = x + Math.max(r, Math.min(w - r - tailW, w * tailOff));
                    const tipX = side === 'auto' ? bx - Math.max(24, tailW * 0.45) : bx + tailW / 2;
                    const tailCmd =
                      tailStyle === 'curved'
                        ? `Q ${bx + tailW * 0.55} ${y + h + tailLen * 0.65}, ${bx - tailW * 0.45} ${y + h + tailLen} Q ${bx + tailW * 0.25} ${y + h + tailLen * 0.45}, ${bx} ${y + h}`
                        : `L ${tipX} ${y + h + tailLen} L ${bx} ${y + h}`;
                    shapePath = `M ${x + r} ${y} h ${w - 2 * r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${bx + tailW} ${tailCmd} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${-(h - 2 * r)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
                  }
                } else if (shape === 'oval') {
                  const rx = w / 2;
                  const ry = h / 2;
                  shapePath = `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
                  if (shapeOpts.ovalRotation) {
                    shapeTransform = `rotate(${shapeOpts.ovalRotation} ${cx} ${cy})`;
                  }
                } else if (shape === 'hexagon') {
                  const cut = Math.min(32, w / 5);
                  shapePath = `M ${x + cut} ${y} L ${x + w - cut} ${y} L ${x + w} ${cy} L ${x + w - cut} ${y + h} L ${x + cut} ${y + h} L ${x} ${cy} Z`;
                } else if (shape === 'star') {
                  const pts: string[] = [];
                  const numPoints = 12;
                  const rxOuter = w / 2;
                  const ryOuter = h / 2;
                  const rxInner = rxOuter * 0.88;
                  const ryInner = ryOuter * 0.88;
                  for (let p = 0; p < numPoints * 2; p++) {
                    const angle = (p * Math.PI) / numPoints - Math.PI / 2;
                    const rxVal = p % 2 === 0 ? rxOuter : rxInner;
                    const ryVal = p % 2 === 0 ? ryOuter : ryInner;
                    pts.push(`${cx + rxVal * Math.cos(angle)},${cy + ryVal * Math.sin(angle)}`);
                  }
                  shapePath = `M ${pts.join(' L ')} Z`;
                } else {
                  // shape === 'cloud-scallop' (Caja o Ceñida a los nodos + Clásica / Orgánica / Suave)
                  const scallopOpts = {
                    style: cloud.cloudStyle || 'classic',
                    arcSize: cloud.cloudArcSize,
                    puffiness: cloud.cloudPuffiness,
                    seed: cloud.cloudSeed ?? 0,
                  };
                  if (cloud.cloudFit === 'hull') {
                    const boxes: NodeBox[] = [];
                    const collectSubtree = (id: string) => {
                      const n = mindMap.nodes[id];
                      const lay = layoutMap.get(id);
                      if (lay) {
                        boxes.push({ x: lay.x, y: lay.y, width: lay.width, height: lay.height });
                      }
                      if (n && !n.folded && n.children) {
                        n.children.forEach(collectSubtree);
                      }
                    };
                    collectSubtree(node.id);
                    shapePath =
                      generateCloudHullPath(
                        boxes,
                        22 + (cloud.paddingX ?? 0),
                        18 + (cloud.paddingY ?? 0),
                        scallopOpts,
                        node.id
                      ) || generateCloudScallopPath(x, y, w, h, scallopOpts, node.id);
                  } else {
                    shapePath = generateCloudScallopPath(x, y, w, h, scallopOpts, node.id);
                  }
                }

                const cloudShadowConfig = getCloudShadowConfig(cloud);

                return (
                  <g key={`cloud-group-${node.id}`}>
                    <defs>
                      {/* Gradient def (lineal + radial real) */}
                      {bgType === 'gradient' && (
                        cloud.gradientDirection === 'radial' ? (
                          <radialGradient id={gradId} cx="50%" cy="50%" r="60%" fx="50%" fy="50%">
                            <stop offset="0%" stopColor={cloud.gradientColor1 || cloud.color || '#3b82f6'} />
                            <stop offset="100%" stopColor={cloud.gradientColor2 || '#8b5cf6'} />
                          </radialGradient>
                        ) : (
                          <linearGradient
                            id={gradId}
                            x1="0%"
                            y1="0%"
                            x2={cloud.gradientDirection === 'to-b' ? '0%' : '100%'}
                            y2={cloud.gradientDirection === 'to-r' ? '0%' : '100%'}
                          >
                            <stop offset="0%" stopColor={cloud.gradientColor1 || cloud.color || '#3b82f6'} />
                            <stop offset="100%" stopColor={cloud.gradientColor2 || '#8b5cf6'} />
                          </linearGradient>
                        )
                      )}

                      {/* Background image pattern for tile mode */}
                      {bgType === 'image' && cloud.bgImageUrl && cloud.bgImageMode === 'tile' && (
                        <pattern
                          id={`cloud-img-tile-${node.id}`}
                          width={Math.max(80, Math.round(w * 0.35))}
                          height={Math.max(80, Math.round(h * 0.35))}
                          patternUnits="userSpaceOnUse"
                        >
                          <image
                            href={cloud.bgImageUrl}
                            width={Math.max(80, Math.round(w * 0.35))}
                            height={Math.max(80, Math.round(h * 0.35))}
                            preserveAspectRatio="xMidYMid slice"
                          />
                        </pattern>
                      )}

                      {/* Pattern def (molécula compartida con nodos — teselación matemática exacta) */}
                      {bgType === 'pattern' && (
                        <SvgPatternDef
                          id={patternId}
                          pattern={cloud.cloudPattern || 'dots'}
                          color={cloud.cloudPatternColor || cloud.color || '#3b82f6'}
                          size={cloud.cloudPatternSize || 16}
                          opacity={cloud.cloudPatternOpacity ?? 0.4}
                        />
                      )}

                      {/* ClipPath for Cloud Image background */}
                      <clipPath id={clipId}>
                        <path d={shapePath} transform={shapeTransform} />
                      </clipPath>

                      {/* Mask para sombra exterior de nube (mantiene el interior translúcido 100% limpio) */}
                      {cloudShadowConfig && (
                        <mask id={`cloud-shadow-mask-${node.id}`}>
                          <rect x="-10000" y="-10000" width="20000" height="20000" fill="white" />
                          <path d={shapePath} transform={shapeTransform} fill="black" />
                        </mask>
                      )}
                    </defs>

                    {/* Capa de Sombra de Silueta Sólida (Efecto Isla Conceptual nítido e intenso con interior limpio) */}
                    {cloudShadowConfig && (
                      <path
                        d={shapePath}
                        transform={shapeTransform}
                        fill={cloudShadowConfig.color}
                        mask={`url(#cloud-shadow-mask-${node.id})`}
                        style={{
                          opacity: cloudShadowConfig.opacity,
                          filter: `blur(${Math.max(2, Math.round(cloudShadowConfig.blur / 2))}px)`,
                          transform: cloudShadowConfig.offsetY > 0 ? `translateY(${cloudShadowConfig.offsetY}px)` : undefined,
                        }}
                      />
                    )}

                    {/* Base Background Tint Layer */}
                    {bgType !== 'transparent' && (
                      <path
                        d={shapePath}
                        transform={shapeTransform}
                        fill={bgType === 'pattern' ? (cloud.color || '#3b82f6') : (bgType === 'image' ? (cloud.color || '#3b82f6') : fillVal)}
                        fillOpacity={bgType === 'pattern' ? Math.max(0.04, opacity * 0.5) : opacity}
                      />
                    )}

                    {/* Pattern Overlay Layer when bgType is pattern */}
                    {bgType === 'pattern' && (
                      <path
                        d={shapePath}
                        transform={shapeTransform}
                        fill={`url(#${patternId})`}
                        fillOpacity={1}
                      />
                    )}

                    {/* Image Background Layer when bgType is image */}
                    {bgType === 'image' && cloud.bgImageUrl && (
                      cloud.bgImageMode === 'tile' ? (
                        <path
                          d={shapePath}
                          transform={shapeTransform}
                          fill={`url(#cloud-img-tile-${node.id})`}
                          fillOpacity={opacity}
                        />
                      ) : (
                        <g clipPath={`url(#${clipId})`} opacity={opacity}>
                          <image
                            href={cloud.bgImageUrl}
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            preserveAspectRatio={
                              cloud.bgImageMode === 'contain' || cloud.bgImageMode === 'fit'
                                ? 'xMidYMid meet'
                                : 'xMidYMid slice'
                            }
                          />
                        </g>
                      )
                    )}

                    {/* Stroke Outline & Dropshadow (with real double-line gap + inner/outer colors) */}
                    {strokeDash === 'double' && strokeWidth > 0 ? (
                      <>
                        {/* Outer border */}
                        <path
                          d={shapePath}
                          transform={shapeTransform}
                          fill="none"
                          stroke={doubleOuterColor}
                          strokeWidth={doubleGap + strokeWidth * 2}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        {/* Inner border (clipped strictly inside the shape) */}
                        <path
                          d={shapePath}
                          transform={shapeTransform}
                          fill="none"
                          stroke={doubleInnerColor}
                          strokeWidth={doubleGap + strokeWidth * 2}
                          clipPath={`url(#${clipId})`}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        {/* Gap separating outer and inner lines */}
                        <path
                          d={shapePath}
                          transform={shapeTransform}
                          fill="none"
                          stroke={mindMap.backgroundColor || theme.background || '#ffffff'}
                          strokeWidth={Math.max(1, doubleGap)}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </>
                    ) : strokeDash === 'dotted' && dotShape === 'diamond' && strokeWidth > 0 ? (
                      <g transform={shapeTransform} fill={strokeColor}>
                        {generatePathDiamonds(shapePath, Math.max(6, dotSpacing + strokeWidth), Math.max(2.5, strokeWidth * 1.1)).map((pts, dIdx) => (
                          <polygon key={`cloud-dm-${node.id}-${dIdx}`} points={pts} />
                        ))}
                      </g>
                    ) : (
                      <path
                        d={
                          strokeDash === 'zigzag'
                            ? generatePathZigzag(shapePath, zigzagH, zigzagF)
                            : strokeDash === 'wavy'
                            ? generatePathWavy(shapePath, waveH, waveW)
                            : shapePath
                        }
                        transform={shapeTransform}
                        fill="none"
                        stroke={strokeWidth > 0 ? strokeColor : 'none'}
                        strokeWidth={strokeWidth}
                        strokeDasharray={strokeDasharray}
                        strokeLinejoin="round"
                        strokeLinecap={strokeLinecap}
                      />
                    )}

                    {/* Thought bubble floating circles (when tailStyle === 'thought') */}
                    {thoughtCircles.map((tc, tcIdx) => (
                      <g key={`tc-${tcIdx}`}>
                        {bgType !== 'transparent' && (
                          <circle
                            cx={tc.cx}
                            cy={tc.cy}
                            r={tc.r}
                            fill={cloud.color || '#3b82f6'}
                            fillOpacity={opacity}
                          />
                        )}
                        <circle
                          cx={tc.cx}
                          cy={tc.cy}
                          r={tc.r}
                          fill="none"
                          stroke={strokeWidth > 0 ? strokeColor : 'none'}
                          strokeWidth={strokeWidth}
                          strokeDasharray={strokeDasharray}
                        />
                      </g>
                    ))}

                    {/* Image Background clipped to cloud shape */}
                    {bgType === 'image' && cloud.bgImageUrl && (
                      <image
                        href={cloud.bgImageUrl}
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        preserveAspectRatio={
                          cloud.bgImageMode === 'contain'
                            ? 'xMidYMid meet'
                            : cloud.bgImageMode === 'tile'
                            ? 'none'
                            : 'xMidYMid slice'
                        }
                        opacity={opacity}
                        clipPath={`url(#${clipId})`}
                      />
                    )}
                  </g>
                );
              })}
          </g>

          {/* Group 2: Hierarchical Tree Edges */}
          <g id="tree-edges-group">
            {(Array.from(layoutMap.values()) as CalculatedNodeLayout[]).map((childLayout) => {
              const childNode = mindMap.nodes[childLayout.id];
              if (!childNode || !childNode.parentId) return null;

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
                        stroke={color}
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
                  isEditing={isEditing}
                  theme={theme}
                  branchColor={branchColor}
                  isMatch={isMatch}
                  isPresentationMode={isPresentationMode}
                  isStaged={isStaged}
                  onMeasuredSize={handleNodeMeasuredSize}
                  globalVisibility={{
                    hideAllBodies: mindMap.hideAllBodies,
                    hideAllImages: mindMap.hideAllImages,
                    hideAllTags: mindMap.hideAllTags,
                    hideAllIcons: mindMap.hideAllIcons,
                    hideAllLinks: mindMap.hideAllLinks,
                    showAllNotesInline: mindMap.showAllNotesInline,
                  }}
                  onSelect={(id) => {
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
                    onSelectNode(id);
                  }}

                  onDoubleClick={(id) => onStartEditing(id)}
                  onTextChange={onUpdateNodeText}
                  onFinishEditing={onFinishEditing}
                  onToggleFold={onToggleFoldNode}
                  onAddChild={onAddChildNode}
                  onOpenNote={onOpenNotePanel}
                  onDragStart={(id) => setDraggedNodeId(id)}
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
        onClose={() => setContextMenu((prev) => ({ ...prev, visible: false }))}
        onAddChildNode={onAddChildNode}
        onAddSiblingNode={onAddSiblingNode}
        onStartEditing={onStartEditing}
        onDeleteNode={onDeleteNode}
        onCopyNode={onCopyNode}
        onCutNode={onCutNode}
        onPasteNode={onPasteNode}
        onOpenConnectorModal={onOpenConnectorModal}
        onToggleCloud={onToggleCloud}
        onApplyStyleToChildren={onApplyStyleToChildren}
        onApplyStyleToSiblings={onApplyStyleToSiblings}
      />
    </>
  );
};
