import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import type { MindMap, SpatialSlideCard } from '../../../types/mindmap';
import { THEMES } from '../../../utils/themes';
import { generateDefaultSpatialSlides, SpatialArrangementType } from '../../../utils/spatialPresentationGenerator';
import { SpatialSlideCardComponent } from './SpatialSlideCardComponent';
import { SlideDetailModal } from './SlideDetailModal';
import {
  Play,
  Sliders,
  X,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plus,
  ZoomIn,
  ZoomOut,
  Layers,
  Sparkles,
  FileDown,
  LayoutGrid,
  ChevronDown,
  Orbit,
  Shuffle,
  Settings,
  Palette,
  Image as ImageIcon,
  FileText,
  Tag,
  Route,
  Gauge,
} from 'lucide-react';
import { PresentationExportModal } from '../../Modals/PresentationExportModal';
import { FullscreenButton } from '../../atoms/FullscreenButton';
import { ModalBackdrop } from '../../atoms/ModalBackdrop';
import { Switch } from '../../atoms/Switch';
import { ModalHeader } from '../../molecules/ModalHeader';
import { PresentationThemeGrid } from '../../molecules/PresentationThemeGrid';
import { PresentationTypographyControls } from '../../molecules/PresentationTypographyControls';

interface ElaboratePresentationSystemProps {
  mindMap: MindMap;
  onClose: () => void;
  onUpdateMindMap?: (updated: MindMap) => void;
}

export const ElaboratePresentationSystem: React.FC<ElaboratePresentationSystemProps> = ({
  mindMap,
  onClose,
  onUpdateMindMap,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Slides State (loaded from mindMap or generated initially)
  const initialSlides = useMemo(() => {
    if (mindMap.elaborateSlides !== undefined) {
      return mindMap.elaborateSlides;
    }
    return generateDefaultSpatialSlides(mindMap, 'spiral');
  }, [mindMap.elaborateSlides, mindMap]);


  const [slides, setSlides] = useState<SpatialSlideCard[]>(initialSlides);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(slides[0]?.id || null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isPresenterMode, setIsPresenterMode] = useState<boolean>(false);
  const [isOverviewActive, setIsOverviewActive] = useState<boolean>(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [isFilmstripOpen, setIsFilmstripOpen] = useState<boolean>(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Camera Spatial Coordinates
  const [camPan, setCamPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [camZoom, setCamZoom] = useState<number>(0.65);
  const [camRotation, setCamRotation] = useState<number>(0);

  // Interaction Drag / Rotate / Resize state
  const [isPanningBoard, setIsPanningBoard] = useState<boolean>(false);
  const [boardPanStart, setBoardPanStart] = useState<{ x: number; y: number } | null>(null);

  const [transformingCardId, setTransformingCardId] = useState<string | null>(null);
  const [transformMode, setTransformMode] = useState<'drag' | 'rotate' | 'resize' | null>(null);
  const [transformStartPos, setTransformStartPos] = useState<{
    mouseX: number;
    mouseY: number;
    cardX: number;
    cardY: number;
    cardRot: number;
    cardW: number;
    cardH: number;
    cardScale: number;
  } | null>(null);

  // Arrange dropdown state
  const [isArrangeMenuOpen, setIsArrangeMenuOpen] = useState(false);
  const arrangeMenuRef = useRef<HTMLDivElement>(null);

  // Global presentation settings (matching Classic mode)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [globalThemeId, setGlobalThemeId] = useState<string>(mindMap.themeId || 'default');
  const [globalAlign, setGlobalAlign] = useState<'center' | 'left'>('left');
  const [globalTitleScale, setGlobalTitleScale] = useState<'compact' | 'normal' | 'large'>('normal');
  const [globalTitleSize, setGlobalTitleSize] = useState<number>(28);
  const [globalBodySize, setGlobalBodySize] = useState<number>(15);
  const [globalNotesSize, setGlobalNotesSize] = useState<number>(14);
  const [globalImageSize, setGlobalImageSize] = useState<'sm' | 'md' | 'lg' | 'hidden'>('md');
  const [showTrajectory, setShowTrajectory] = useState<boolean>(true);
  const [showCardNotes, setShowCardNotes] = useState<boolean>(true);
  const [showCardTags, setShowCardTags] = useState<boolean>(true);
  const [cameraSpeedMs, setCameraSpeedMs] = useState<450 | 750 | 1100>(750);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (arrangeMenuRef.current && !arrangeMenuRef.current.contains(e.target as Node)) {
        setIsArrangeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme styling
  const _theme = THEMES[mindMap.themeId] || THEMES.default;

  // Active slide
  const activeSlide = slides[currentSlideIndex] || slides[0];

  // Sync slides with mindMap
  const saveSlides = useCallback(
    (newSlides: SpatialSlideCard[]) => {
      setSlides(newSlides);
      if (onUpdateMindMap) {
        onUpdateMindMap({
          ...mindMap,
          elaborateSlides: newSlides,
        });
      }
    },
    [mindMap, onUpdateMindMap]
  );

  // Camera Flight State
  const [isCameraFlying, setIsCameraFlying] = useState<boolean>(false);
  const cameraFlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startFlight = useCallback(() => {
    setIsCameraFlying(true);
    if (cameraFlightTimerRef.current) {
      clearTimeout(cameraFlightTimerRef.current);
    }
    cameraFlightTimerRef.current = setTimeout(() => {
      setIsCameraFlying(false);
    }, 780);
  }, []);

  useEffect(() => {
    return () => {
      if (cameraFlightTimerRef.current) {
        clearTimeout(cameraFlightTimerRef.current);
      }
    };
  }, []);

  // Fly Camera smoothly to a target slide (Prezi Cinematic Flight)
  const flyCameraToSlide = useCallback(
    (card: SpatialSlideCard) => {
      if (!containerRef.current) return;
      startFlight();
      const rect = containerRef.current.getBoundingClientRect();
      const vw = rect.width || window.innerWidth;
      const vh = rect.height || window.innerHeight;

      const cardScale = card.spatial.scale || 1;
      const cardW = card.spatial.width;
      const cardH = card.spatial.height;

      // Target zoom should fit the scaled card snugly inside viewport (with safe margin)
      const targetZoom = Math.min(
        Math.max(Math.min((vw * 0.82) / (cardW * cardScale), (vh * 0.78) / (cardH * cardScale)), 0.25),
        2.5
      );
      const targetRotDeg = -card.spatial.rotation; // Inverse rotation to make card horizontal
      const targetRotRad = (targetRotDeg * Math.PI) / 180;

      // Center of the unrotated card in world board space
      const cx = card.spatial.x + cardW / 2;
      const cy = card.spatial.y + cardH / 2;

      // Position of the card center after applying viewport rotation and zoom around (0,0)
      const rotCenterX = (cx * Math.cos(targetRotRad) - cy * Math.sin(targetRotRad)) * targetZoom;
      const rotCenterY = (cx * Math.sin(targetRotRad) + cy * Math.cos(targetRotRad)) * targetZoom;

      setCamZoom(targetZoom);
      setCamRotation(targetRotDeg);
      setCamPan({
        x: vw / 2 - rotCenterX,
        y: vh / 2 - rotCenterY,
      });
    },
    []
  );

  // Overview calculation
  const flyToOverview = useCallback(() => {
    if (!containerRef.current || slides.length === 0) return;
    startFlight();
    const rect = containerRef.current.getBoundingClientRect();
    const vw = rect.width || window.innerWidth;
    const vh = rect.height || window.innerHeight;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    slides.forEach((s) => {
      const w = s.spatial.width * (s.spatial.scale || 1);
      const h = s.spatial.height * (s.spatial.scale || 1);
      minX = Math.min(minX, s.spatial.x);
      minY = Math.min(minY, s.spatial.y);
      maxX = Math.max(maxX, s.spatial.x + w);
      maxY = Math.max(maxY, s.spatial.y + h);
    });

    const pad = 180;
    const totalW = Math.max(400, maxX - minX + pad * 2);
    const totalH = Math.max(300, maxY - minY + pad * 2);

    const fitZoom = Math.min(Math.max(Math.min(vw / totalW, vh / totalH), 0.15), 1.2);
    const centerX = minX + (maxX - minX) / 2;
    const centerY = minY + (maxY - minY) / 2;

    setCamZoom(fitZoom);
    setCamRotation(0);
    setCamPan({
      x: vw / 2 - centerX * fitZoom,
      y: vh / 2 - centerY * fitZoom,
    });
    setIsOverviewActive(true);
  }, [slides]);

  // Sync camera when current slide changes in presenter mode
  useEffect(() => {
    if (isPresenterMode && activeSlide && !isOverviewActive) {
      flyCameraToSlide(activeSlide);
    }
  }, [isPresenterMode, currentSlideIndex, activeSlide, isOverviewActive, flyCameraToSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingCardId) return;

      if (e.key === 'F5') {
        e.preventDefault();
        setIsPresenterMode((p) => !p);
        setIsOverviewActive(false);
        return;
      }
      if (e.key === 'Escape') {
        if (isPresenterMode) {
          setIsPresenterMode(false);
        } else {
          onClose();
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        setIsOverviewActive(false);
        setCurrentSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'Backspace' || e.key === 'PageUp') {
        e.preventDefault();
        setIsOverviewActive(false);
        setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
        return;
      }
      if (e.key === 'o' || e.key === 'O' || e.key === 'Home') {
        e.preventDefault();
        if (isOverviewActive && activeSlide) {
          setIsOverviewActive(false);
          flyCameraToSlide(activeSlide);
        } else {
          flyToOverview();
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresenterMode, slides.length, editingCardId, activeSlide, isOverviewActive, flyCameraToSlide, flyToOverview, onClose]);

  // Board Mouse Drag & Card Transformations via Window Listeners
  const handleBoardMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    setIsPanningBoard(true);
    setBoardPanStart({ x: e.clientX - camPan.x, y: e.clientY - camPan.y });
    setSelectedSlideId(null);
  };

  useEffect(() => {
    if (!isPanningBoard && !transformingCardId) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (isPanningBoard && boardPanStart) {
        setCamPan({
          x: e.clientX - boardPanStart.x,
          y: e.clientY - boardPanStart.y,
        });
        return;
      }

      if (transformingCardId && transformStartPos && transformMode) {
        const card = slides.find((s) => s.id === transformingCardId);
        if (!card) return;

        const rawDx = (e.clientX - transformStartPos.mouseX) / camZoom;
        const rawDy = (e.clientY - transformStartPos.mouseY) / camZoom;
        const camRotRad = (camRotation * Math.PI) / 180;
        const dx = rawDx * Math.cos(-camRotRad) - rawDy * Math.sin(-camRotRad);
        const dy = rawDx * Math.sin(-camRotRad) + rawDy * Math.cos(-camRotRad);

        if (transformMode === 'drag') {
          const updated = slides.map((s) =>
            s.id === transformingCardId
              ? {
                  ...s,
                  spatial: {
                    ...s.spatial,
                    x: Math.round(transformStartPos.cardX + dx),
                    y: Math.round(transformStartPos.cardY + dy),
                  },
                }
              : s
          );
          setSlides(updated);
        } else if (transformMode === 'rotate') {
          const cardCenterX = card.spatial.x + card.spatial.width / 2;
          const cardCenterY = card.spatial.y + card.spatial.height / 2;
          const screenCardX =
            (cardCenterX * Math.cos(camRotRad) - cardCenterY * Math.sin(camRotRad)) * camZoom + camPan.x;
          const screenCardY =
            (cardCenterX * Math.sin(camRotRad) + cardCenterY * Math.cos(camRotRad)) * camZoom + camPan.y;

          const rad = Math.atan2(e.clientY - screenCardY, e.clientX - screenCardX);
          let deg = Math.round((rad * 180) / Math.PI) - Math.round(camRotation) + 90;
          deg = ((deg % 360) + 360) % 360;

          const updated = slides.map((s) =>
            s.id === transformingCardId ? { ...s, spatial: { ...s.spatial, rotation: deg } } : s
          );
          setSlides(updated);
        } else if (transformMode === 'resize') {
          const initialScale = transformStartPos.cardScale ?? 1.0;
          const initialHypot = Math.hypot(transformStartPos.cardW, transformStartPos.cardH);
          const currentHypot = Math.hypot(transformStartPos.cardW + dx, transformStartPos.cardH + dy);
          const factor = Math.max(0.4, Math.min(3.0, (currentHypot / initialHypot) * initialScale));

          const updated = slides.map((s) =>
            s.id === transformingCardId
              ? {
                  ...s,
                  spatial: {
                    ...s.spatial,
                    scale: Number(factor.toFixed(2)),
                  },
                }
              : s
          );
          setSlides(updated);
        }
      }
    };

    const handleWindowMouseUp = () => {
      setIsPanningBoard(false);
      setBoardPanStart(null);
      if (transformingCardId) {
        saveSlides(slides);
        setTransformingCardId(null);
        setTransformMode(null);
        setTransformStartPos(null);
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [
    isPanningBoard,
    boardPanStart,
    transformingCardId,
    transformStartPos,
    transformMode,
    slides,
    camZoom,
    camRotation,
    camPan,
    saveSlides,
  ]);


  // Zoom on wheel
  const handleWheel = (e: React.WheelEvent) => {
    if (isPresenterMode) return;
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setCamZoom((prev) => Math.min(Math.max(prev * factor, 0.15), 3.0));
  };

  // Re-arrangement generator
  const handleReArrange = (type: SpatialArrangementType) => {
    const generated = generateDefaultSpatialSlides(mindMap, type);
    saveSlides(generated);
    setCurrentSlideIndex(0);
    flyToOverview();
  };

  // Trajectory Path calculation between slides (Connecting 1 -> 2 -> 3)
  const trajectorySvgPath = useMemo(() => {
    if (slides.length < 2) return '';
    let d = '';
    slides.forEach((s, idx) => {
      const scale = s.spatial.scale || 1;
      const cx = s.spatial.x + (s.spatial.width * scale) / 2;
      const cy = s.spatial.y + (s.spatial.height * scale) / 2;

      if (idx === 0) {
        d += `M ${cx} ${cy}`;
      } else {
        const prev = slides[idx - 1];
        const prevScale = prev.spatial.scale || 1;
        const prevCx = prev.spatial.x + (prev.spatial.width * prevScale) / 2;
        const prevCy = prev.spatial.y + (prev.spatial.height * prevScale) / 2;

        const midX = (prevCx + cx) / 2;
        const midY = (prevCy + cy) / 2 - 80;
        d += ` Q ${midX} ${midY}, ${cx} ${cy}`;
      }
    });
    return d;
  }, [slides]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col overflow-hidden font-sans select-none">
      {/* 1. TOP HUD BAR (unified with Classic mode style & UI theme tokens) */}
      <div className="h-12 px-4 bg-[var(--sp-pop)] backdrop-blur-md border-b border-[var(--sp-border)] flex items-center justify-between gap-3 z-50 shadow-sm transition-colors">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold shadow-2xs border bg-indigo-100/90 dark:bg-indigo-950/80 border-indigo-300 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Modo Presentación Elaborada 3D</span>
          </div>
          <span className="text-xs font-medium text-[var(--sp-muted)] truncate max-w-[180px] sm:max-w-xs hidden md:inline">
            {mindMap.title}
          </span>
        </div>

        {/* Center Mode Switcher */}
        <div className="flex items-center bg-[var(--sp-bg2)] p-0.5 rounded-xl border border-[var(--sp-border)] text-xs font-semibold shrink-0">
          <button
            onClick={() => {
              setIsPresenterMode(false);
              setIsOverviewActive(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
              !isPresenterMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Editor Espacial</span>
          </button>
          <button
            onClick={() => {
              setIsPresenterMode(true);
              setIsOverviewActive(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
              isPresenterMode ? 'bg-emerald-600 text-white shadow-sm' : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Presentar (F5)</span>
          </button>
        </div>

        {/* Right Tools & Exit (matching Classic cluster) */}
        <div className="flex items-center gap-2 shrink-0">
          {!isPresenterMode && (
            <>
              {/* Auto-arrangements dropdown */}
              <div className="relative" ref={arrangeMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsArrangeMenuOpen((o) => !o)}
                  title="Acomodar diapositivas en el tablero"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--sp-input)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Acomodar</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--sp-muted)] transition-transform duration-150 ${
                      isArrangeMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isArrangeMenuOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-48 bg-[var(--sp-pop)] backdrop-blur-md border border-[var(--sp-border)] rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-xs">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                      Disposición
                    </div>
                    {([
                      { id: 'spiral', label: 'Espiral', title: 'Acomodar en espiral', icon: <Orbit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" /> },
                      { id: 'constellation', label: 'Constelación', title: 'Acomodar en constelación', icon: <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> },
                      { id: 'grid', label: 'Matriz', title: 'Acomodar en cuadrícula', icon: <LayoutGrid className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" /> },
                      { id: 'random', label: 'Randómico', title: 'Acomodar de forma artística/aleatoria', icon: <Shuffle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" /> },
                      { id: 'stacked', label: 'En Pila', title: 'Acomodar en pila (uno sobre otro con ligera inclinación)', icon: <Layers className="w-3.5 h-3.5 text-rose-500 shrink-0" /> },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.title}
                        onClick={() => {
                          handleReArrange(opt.id);
                          setIsArrangeMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-xl text-left text-[var(--sp-text)] hover:bg-[var(--sp-hover)] font-medium transition-colors cursor-pointer flex items-center gap-2"
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Custom Card */}
              <button
                onClick={() => {
                  const newCard: SpatialSlideCard = {
                    id: `spatial-custom-${Date.now()}`,
                    order: slides.length + 1,
                    title: 'Nueva Diapositiva',
                    spatial: {
                      x: (slides[slides.length - 1]?.spatial.x || 0) + 800,
                      y: (slides[slides.length - 1]?.spatial.y || 0),
                      width: 720,
                      height: 440,
                      scale: 1.0,
                      rotation: 0,
                    },
                    content: {
                      titleText: 'Nueva Diapositiva',
                      bodyText: 'Escribe aquí tu contenido...',
                    },
                  };
                  saveSlides([...slides, newCard]);
                  setSelectedSlideId(newCard.id);
                  setEditingCardId(newCard.id);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--sp-input)] hover:bg-[var(--sp-hover)] border border-[var(--sp-border)] text-[var(--sp-text)] font-semibold text-xs rounded-xl cursor-pointer transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Nueva Tarjeta</span>
              </button>
            </>
          )}

          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Configuración global de la presentación Prezi"
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer bg-[var(--sp-input)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]"
          >
            <Settings className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span className="hidden sm:inline">Ajustes</span>
          </button>

          <button
            onClick={() => setIsExportModalOpen(true)}
            title="Exportar presentación en ODF (.odp), PowerPoint (.pptx) o Video"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer bg-[var(--sp-input)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
            <span>Exportar</span>
          </button>

          <span className="text-xs font-mono px-3 py-1.5 rounded-xl border bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-muted)] hidden sm:inline">
            {slides.length > 0 ? currentSlideIndex + 1 : 0} / {slides.length}
          </span>

          <FullscreenButton className="p-2 rounded-xl text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer" />

          <button
            onClick={onClose}
            title="Salir al Mapa Mental (ESC)"
            className="p-2 rounded-xl text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. MAIN INFINITE SPATIAL CANVAS (Prezi Camera Viewport) */}
      <div
        ref={containerRef}
        onMouseDown={handleBoardMouseDown}
        onWheel={handleWheel}
        className="flex-1 w-full h-full relative overflow-hidden cursor-grab active:cursor-grabbing bg-radial from-slate-900 via-slate-950 to-black"
      >
        {/* Spatial Camera Viewport with Inverse Prezi Matrix Transformation */}
        <div
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) {
              setIsCameraFlying(false);
            }
          }}
          style={{
            transform: `translate(${camPan.x}px, ${camPan.y}px) scale(${camZoom}) rotate(${camRotation}deg)`,
            transformOrigin: '0 0',
            transition: !isPanningBoard && !transformingCardId ? `transform ${cameraSpeedMs}ms cubic-bezier(0.25, 1, 0.5, 1)` : 'none',
            willChange: isCameraFlying ? 'transform' : 'auto',
            WebkitFontSmoothing: 'subpixel-antialiased',
            textRendering: 'optimizeLegibility',
          }}
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
        >
          {/* Flight Trajectory Connecting Line */}
          <svg className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none z-10">
            <defs>
              <linearGradient id="flightLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            {showTrajectory && trajectorySvgPath && (
              <path
                d={trajectorySvgPath}
                fill="none"
                stroke="url(#flightLineGrad)"
                strokeWidth={4}
                strokeDasharray="8 8"
                strokeLinecap="round"
                className="opacity-70 drop-shadow-[0_0_15px_rgba(139,92,246,0.6)]"
              />
            )}
          </svg>

          {/* Render All Spatial Slide Cards */}
          <div className="pointer-events-auto">
            {slides.map((card, idx) => (
              <SpatialSlideCardComponent
                key={card.id}
                card={card}
                isSelected={selectedSlideId === card.id}
                isPresenterMode={isPresenterMode}
                isCurrentActive={idx === currentSlideIndex}
                isOverviewActive={isOverviewActive}
                titleScale={globalTitleScale}
                titleFontSize={globalTitleSize}
                bodyFontSize={globalBodySize}
                notesFontSize={globalNotesSize}
                imageSize={globalImageSize}
                showNotes={showCardNotes}
                showTags={showCardTags}
                onSelect={() => {
                  setSelectedSlideId(card.id);
                  setCurrentSlideIndex(idx);
                  if (isPresenterMode) {
                    flyCameraToSlide(card);
                  }
                }}
                onDoubleClick={() => {
                  setEditingCardId(card.id);
                }}
                onEditDetail={() => {
                  setEditingCardId(card.id);
                }}
                onDelete={() => {
                  const updated = slides.filter((s) => s.id !== card.id).map((s, i) => ({ ...s, order: i + 1 }));
                  saveSlides(updated);
                }}
                onDuplicate={() => {
                  const dup: SpatialSlideCard = {
                    ...card,
                    id: `spatial-dup-${Date.now()}`,
                    order: card.order + 1,
                    spatial: {
                      ...card.spatial,
                      x: card.spatial.x + 80,
                      y: card.spatial.y + 80,
                    },
                  };
                  const newSlides = [...slides];
                  newSlides.splice(idx + 1, 0, dup);
                  saveSlides(newSlides.map((s, i) => ({ ...s, order: i + 1 })));
                }}
                onStartDrag={(e) => {
                  e.stopPropagation();
                  setSelectedSlideId(card.id);
                  setTransformingCardId(card.id);
                  setTransformMode('drag');
                  setTransformStartPos({
                    mouseX: e.clientX,
                    mouseY: e.clientY,
                    cardX: card.spatial.x,
                    cardY: card.spatial.y,
                    cardRot: card.spatial.rotation,
                    cardW: card.spatial.width,
                    cardH: card.spatial.height,
                    cardScale: card.spatial.scale || 1.0,
                  });
                }}
                onStartRotate={(e) => {
                  e.stopPropagation();
                  setSelectedSlideId(card.id);
                  setTransformingCardId(card.id);
                  setTransformMode('rotate');
                  setTransformStartPos({
                    mouseX: e.clientX,
                    mouseY: e.clientY,
                    cardX: card.spatial.x,
                    cardY: card.spatial.y,
                    cardRot: card.spatial.rotation,
                    cardW: card.spatial.width,
                    cardH: card.spatial.height,
                    cardScale: card.spatial.scale || 1.0,
                  });
                }}
                onStartResize={(e) => {
                  e.stopPropagation();
                  setSelectedSlideId(card.id);
                  setTransformingCardId(card.id);
                  setTransformMode('resize');
                  setTransformStartPos({
                    mouseX: e.clientX,
                    mouseY: e.clientY,
                    cardX: card.spatial.x,
                    cardY: card.spatial.y,
                    cardRot: card.spatial.rotation,
                    cardW: card.spatial.width,
                    cardH: card.spatial.height,
                    cardScale: card.spatial.scale || 1.0,
                  });
                }}
              />
            ))}
          </div>
        </div>

        {/* Floating Quick Navigation & Zoom Buttons */}
        {!isPresenterMode && (
          <div className="absolute bottom-20 left-4 z-40 bg-[var(--sp-pop)] backdrop-blur-md p-1 rounded-2xl border border-[var(--sp-border)] shadow-xl flex flex-col gap-1">
            <button
              onClick={() => setCamZoom((z) => Math.min(z * 1.2, 3.0))}
              title="Acercar (Zoom In)"
              className="p-2 hover:bg-[var(--sp-hover)] rounded-xl text-[var(--sp-text)] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCamZoom((z) => Math.max(z * 0.8, 0.15))}
              title="Alejar (Zoom Out)"
              className="p-2 hover:bg-[var(--sp-hover)] rounded-xl text-[var(--sp-text)] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={flyToOverview}
              title="Ver todo el tablero (O)"
              className="p-2 hover:bg-blue-600 rounded-xl text-blue-600 dark:text-blue-400 hover:text-white transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 3. BOTTOM FILMSTRIP & CONTROLS HUD (unified with UI theme tokens) */}
      <div className="bg-[var(--sp-pop)] backdrop-blur-md border-t border-[var(--sp-border)] flex flex-col z-50 shadow-xl transition-colors">
        {/* Progress Line */}
        <div className="w-full bg-[var(--sp-border)] h-1">
          <div
            style={{
              width: `${((currentSlideIndex + 1) / Math.max(1, slides.length)) * 100}%`,
            }}
            className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-300"
          />
        </div>

        {/* Filmstrip Bar */}
        {isFilmstripOpen && (
          <div className="px-4 py-2 overflow-x-auto flex items-center gap-2 border-b border-[var(--sp-border)] scrollbar-thin">
            {slides.map((s, idx) => {
              const isCurrent = idx === currentSlideIndex;
              return (
                <div
                  key={`thumb-${s.id}`}
                  onClick={() => {
                    setIsOverviewActive(false);
                    setCurrentSlideIndex(idx);
                    setSelectedSlideId(s.id);
                    flyCameraToSlide(s);
                  }}
                  className={`group relative shrink-0 px-3 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2 ${
                    isCurrent
                      ? 'bg-indigo-100/90 dark:bg-blue-600/30 border-indigo-500 dark:border-blue-500 text-indigo-900 dark:text-white font-bold shadow-sm'
                      : 'bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                    isCurrent
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[var(--sp-border)] text-[var(--sp-text)] group-hover:bg-indigo-600 group-hover:text-white'
                  }`}>
                    {s.order}
                  </span>
                  <span className="text-xs max-w-[130px] truncate">{s.title}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Control Actions */}
        <div className="h-12 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[var(--sp-muted)]">
            <span className="font-bold text-[var(--sp-text)] font-mono">
              {currentSlideIndex + 1} / {slides.length}
            </span>
            <span className="hidden sm:inline opacity-60">• {activeSlide?.title}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setIsOverviewActive(false);
                setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
              }}
              title="Anterior (←)"
              className="p-2 hover:bg-[var(--sp-hover)] text-[var(--sp-muted)] hover:text-[var(--sp-text)] rounded-xl transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (isOverviewActive && activeSlide) {
                  setIsOverviewActive(false);
                  flyCameraToSlide(activeSlide);
                } else {
                  flyToOverview();
                }
              }}
              title={isOverviewActive ? 'Volver al foco' : 'Vista Panorámica (O)'}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isOverviewActive ? 'bg-blue-600 text-white' : 'hover:bg-[var(--sp-hover)] text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
            >
              <Compass className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setIsOverviewActive(false);
                setCurrentSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
              }}
              title="Siguiente (→ / Espacio)"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-1 shadow-md cursor-pointer active:scale-95"
            >
              <span>Siguiente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs text-[var(--sp-muted)]">
            <button
              onClick={() => setIsFilmstripOpen((prev) => !prev)}
              title="Mostrar/Ocultar Tira de Diapositivas"
              className="p-1.5 hover:bg-[var(--sp-hover)] rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)] transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. DETAIL EDIT MODAL (Classic Style Slide Designer) */}
      {editingCardId && (
        <SlideDetailModal
          card={slides.find((s) => s.id === editingCardId) || slides[0]}
          isOpen={Boolean(editingCardId)}
          onClose={() => setEditingCardId(null)}
          onUpdateCard={(updated) => {
            const updatedSlides = slides.map((s) => (s.id === updated.id ? updated : s));
            saveSlides(updatedSlides);
          }}
        />
      )}

      {/* Global Settings Modal (matching Classic mode) */}
      <ModalBackdrop isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} maxWidth="lg">
        <ModalHeader
          icon={<Settings className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
          title="Configuración Global (Modo Prezi)"
          subtitle="Aplica tema, tipografía, visibilidad y cámara a todas las tarjetas"
          onClose={() => setIsSettingsOpen(false)}
        />
        <div className="p-5 space-y-5 overflow-y-auto max-h-[75vh] text-[var(--sp-text)]">
          {/* 1. Tema global */}
          <div className="space-y-2">
            <label className="text-xs font-bold flex items-center gap-1.5 text-[var(--sp-text)]">
              <Palette className="w-3.5 h-3.5 text-purple-500" />
              <span>Tema de la Presentación</span>
            </label>
            <PresentationThemeGrid
              value={globalThemeId}
              onChange={(nextThemeId) => {
                setGlobalThemeId(nextThemeId);
                saveSlides(
                  slides.map((s) => ({
                    ...s,
                    style: {
                      ...s.style,
                      themeId: nextThemeId,
                      backgroundColor: undefined,
                      textColor: undefined,
                      borderColor: undefined,
                    },
                  }))
                );
              }}
            />
          </div>

          {/* 2. Tamaño de Imágenes */}
          <div className="space-y-2 pt-3 border-t border-[var(--sp-border)]">
            <label className="text-xs font-bold flex items-center gap-1.5 text-[var(--sp-text)]">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-500" />
              <span>Tamaño de Imágenes Adjuntas</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { id: 'sm', label: 'Pequeña' },
                { id: 'md', label: 'Mediana' },
                { id: 'lg', label: 'Grande' },
                { id: 'hidden', label: 'Ocultar' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGlobalImageSize(opt.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    globalImageSize === opt.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Switches de visibilidad global */}
          <div className="space-y-3 pt-3 border-t border-[var(--sp-border)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs font-bold block">Indicador de Notas en Tarjetas</span>
                  <span className="text-[11px] text-[var(--sp-muted)] block">Muestra el aviso de nota del orador al pie</span>
                </div>
              </div>
              <Switch checked={showCardNotes} onChange={setShowCardNotes} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <Tag className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs font-bold block">Etiquetas (#tags)</span>
                  <span className="text-[11px] text-[var(--sp-muted)] block">Muestra los chips de categoría en cada tarjeta</span>
                </div>
              </div>
              <Switch checked={showCardTags} onChange={setShowCardTags} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <Route className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs font-bold block">Línea de Trayectoria de Vuelo</span>
                  <span className="text-[11px] text-[var(--sp-muted)] block">Dibuja la curva punteada que une el recorrido</span>
                </div>
              </div>
              <Switch checked={showTrajectory} onChange={setShowTrajectory} />
            </div>
          </div>

          {/* 4. Alineación + Tamaños Tipográficos Globales */}
          <div className="space-y-4 pt-3 border-t border-[var(--sp-border)]">
            <div className="space-y-1.5">
              <span className="text-xs font-bold block">Alineación del Contenido</span>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { id: 'center', label: 'Centro' },
                  { id: 'left', label: 'Izquierda' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setGlobalAlign(opt.id);
                      saveSlides(
                        slides.map((s) => ({
                          ...s,
                          style: { ...s.style, contentAlign: opt.id },
                        }))
                      );
                    }}
                    className={`py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      globalAlign === opt.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <PresentationTypographyControls
              titleSize={globalTitleSize}
              bodySize={globalBodySize}
              notesSize={globalNotesSize}
              defaultTitleSize={28}
              defaultBodySize={15}
              defaultNotesSize={14}
              onChangeTitleSize={setGlobalTitleSize}
              onChangeBodySize={setGlobalBodySize}
              onChangeNotesSize={setGlobalNotesSize}
            />
          </div>

          {/* 5. Velocidad de vuelo de cámara */}
          <div className="space-y-2 pt-3 border-t border-[var(--sp-border)]">
            <label className="text-xs font-bold flex items-center gap-1.5 text-[var(--sp-text)]">
              <Gauge className="w-3.5 h-3.5 text-blue-500" />
              <span>Velocidad de Vuelo de Cámara</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { ms: 450, label: 'Rápida (0.45s)' },
                { ms: 750, label: 'Normal (0.75s)' },
                { ms: 1100, label: 'Cinemática (1.1s)' },
              ] as const).map((opt) => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => setCameraSpeedMs(opt.ms)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    cameraSpeedMs === opt.ms
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </ModalBackdrop>

      {/* Presentation Export Modal */}
      <PresentationExportModal
        mindMap={mindMap}
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        sourceMode="elaborate"
        spatialSlides={slides}
      />
    </div>
  );
};
