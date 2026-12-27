import React, { useState, useMemo } from 'react';
import type { MindMap, SlideFrame, SpatialSlideCard } from '../../types/mindmap';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import { Button } from '../atoms/Button';
import {
  downloadOdpPresentation,
  buildExportDeck,
  sliceSlidesByRange,
  PresentationExportOptions,
  PresentationSourceMode,
  resolvePresentationTheme,
  StructuredSlideData,
} from '../../utils/presentationOdpExporter';
import { downloadPptxPresentation } from '../../utils/presentationPptxExporter';
import {
  recordPresentationVideo,
  recordDynamicCameraVideo,
  recordSpatialCameraVideo,
  downloadRecordedVideo,
  getSupportedVideoFormats,
  type VideoFormat,
} from '../../utils/presentationVideoRecorder';
import {
  generateDynamicFrameSvg,
  renderDynamicFramesToImages,
} from '../../utils/dynamicFrameRenderer';
import {
  generateSpatialCardSvg,
  renderSpatialCardsToImages,
} from '../../utils/spatialCardRenderer';
import {
  Tv,
  FileSpreadsheet,
  Video,
  Sparkles,
  Check,
  FileDown,
  Clock,
  Monitor,
  Eye,
  VolumeX,
} from 'lucide-react';

export interface PresentationExportModalProps {
  mindMap: MindMap;
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'office' | 'video' | 'docs';
  sourceMode?: PresentationSourceMode;
  dynamicSlides?: SlideFrame[];
  spatialSlides?: SpatialSlideCard[];
}

export const PresentationExportModal: React.FC<PresentationExportModalProps> = ({
  mindMap,
  isOpen,
  onClose,
  defaultTab = 'office',
  sourceMode = 'classic',
  dynamicSlides,
  spatialSlides,
}) => {
  const [activeTab, setActiveTab] = useState<'office' | 'video' | 'docs'>(defaultTab);

  // Office format selection: 'odp' is the default preferred format
  const [officeFormat, setOfficeFormat] = useState<'odp' | 'pptx'>('odp');
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeCover, setIncludeCover] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3'>('16:9');
  const [visualThemeMode, setVisualThemeMode] = useState<'map' | 'dark' | 'light'>('map');
  const useMapTheme = visualThemeMode === 'map';
  const useDarkTheme = visualThemeMode === 'dark';

  // Video settings: strictly pure visual (NO audio track)
  const supportedVideoFormats = useMemo(() => getSupportedVideoFormats(), []);
  const [videoFormat, setVideoFormat] = useState<VideoFormat>(() =>
    supportedVideoFormats.mp4 ? 'mp4' : 'webm'
  );
  const [secondsPerSlide, setSecondsPerSlide] = useState(4);
  const [slideDurations, setSlideDurations] = useState<Record<string, number>>({});
  const [videoResolution, setVideoResolution] = useState<'1080p' | '720p'>('1080p');
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState<{ current: number; total: number; percent: number } | null>(null);

  // Loading & error state
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Slide range selector (applies to ALL 3 modes)
  const fullSlides = useMemo(
    () =>
      buildExportDeck(mindMap, {
        sourceMode,
        dynamicSlides,
        spatialSlides,
      }),
    [mindMap, sourceMode, dynamicSlides, spatialSlides]
  );
  const totalAvailable = Math.max(1, fullSlides.length);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(totalAvailable);

  // Keep range clamped if the map/mode slide count changes
  React.useEffect(() => {
    setRangeStart(1);
    setRangeEnd(totalAvailable);
    setPreviewIndex(0);
  }, [totalAvailable, sourceMode]);

  const effectiveStart = Math.max(1, Math.min(totalAvailable, rangeStart));
  const effectiveEnd = Math.max(effectiveStart, Math.min(totalAvailable, rangeEnd));

  const exportOptions: PresentationExportOptions = useMemo(
    () => ({
      includeNotes,
      includeCover,
      aspectRatio,
      useDarkTheme,
      useMapTheme,
      sourceMode,
      dynamicSlides,
      spatialSlides,
      startSlide: effectiveStart,
      endSlide: effectiveEnd,
    }),
    [
      includeNotes,
      includeCover,
      aspectRatio,
      useDarkTheme,
      useMapTheme,
      sourceMode,
      dynamicSlides,
      spatialSlides,
      effectiveStart,
      effectiveEnd,
    ]
  );

  const slides = useMemo(() => {
    return buildExportDeck(mindMap, exportOptions);
  }, [mindMap, exportOptions]);

  const clampedPreviewIndex = Math.max(0, Math.min(Math.max(0, slides.length - 1), previewIndex));

  const theme = useMemo(() => {
    return resolvePresentationTheme(mindMap, exportOptions);
  }, [mindMap, exportOptions]);

  const sourceLabel =
    sourceMode === 'dynamic' && dynamicSlides?.length
      ? `Presentación Dinámica (${dynamicSlides.length} ${dynamicSlides.length === 1 ? 'marco' : 'marcos'})`
      : sourceMode === 'elaborate' && spatialSlides?.length
      ? `Presentación Elaborada 3D (${spatialSlides.length} ${spatialSlides.length === 1 ? 'tarjeta' : 'tarjetas'})`
      : `Presentación Clásica (${slides.length} diapositivas)`;

  // Preview the currently focused slide (or fallback to sample)
  const previewSlide = useMemo((): StructuredSlideData => {
    if (slides[clampedPreviewIndex]) return slides[clampedPreviewIndex];
    const subtopicSlide = slides.find((s) => s.type === 'subtopics');
    if (subtopicSlide) return subtopicSlide;
    if (slides.length > 1) return slides[1];
    return (
      slides[0] || {
        id: 'sample',
        type: 'content',
        title: mindMap.title || 'Título',
        bullets: ['Tema 1', 'Tema 2'],
        depth: 0,
        cards: [],
        notes: '',
        body: '',
      }
    );
  }, [slides, clampedPreviewIndex, mindMap.title]);

  const isDynamicWithFrames = sourceMode === 'dynamic' && Boolean(dynamicSlides && dynamicSlides.length > 0);
  const isElaborateWithCards = sourceMode === 'elaborate' && Boolean(spatialSlides && spatialSlides.length > 0);

  const rangedDynamicSlides = useMemo(() => {
    if (!isDynamicWithFrames || !dynamicSlides) return [];
    const ordered = [...dynamicSlides].sort((a, b) => a.order - b.order);
    return sliceSlidesByRange(ordered, effectiveStart, effectiveEnd);
  }, [isDynamicWithFrames, dynamicSlides, effectiveStart, effectiveEnd]);

  const rangedSpatialSlides = useMemo(() => {
    if (!isElaborateWithCards || !spatialSlides) return [];
    const ordered = [...spatialSlides].sort((a, b) => a.order - b.order);
    return sliceSlidesByRange(ordered, effectiveStart, effectiveEnd);
  }, [isElaborateWithCards, spatialSlides, effectiveStart, effectiveEnd]);

  const dynamicPreviewSvgUrl = useMemo(() => {
    if (!isDynamicWithFrames || rangedDynamicSlides.length === 0) return null;
    const targetFrame = rangedDynamicSlides[Math.min(clampedPreviewIndex, rangedDynamicSlides.length - 1)];
    if (!targetFrame) return null;
    try {
      const svg = generateDynamicFrameSvg(mindMap, targetFrame, aspectRatio);
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    } catch {
      return null;
    }
  }, [isDynamicWithFrames, rangedDynamicSlides, clampedPreviewIndex, mindMap, aspectRatio]);

  const spatialPreviewSvgUrl = useMemo(() => {
    if (!isElaborateWithCards || rangedSpatialSlides.length === 0) return null;
    const targetCard = rangedSpatialSlides[Math.min(clampedPreviewIndex, rangedSpatialSlides.length - 1)];
    if (!targetCard) return null;
    try {
      const svg = generateSpatialCardSvg(targetCard, aspectRatio, mindMap.backgroundColor);
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    } catch {
      return null;
    }
  }, [isElaborateWithCards, rangedSpatialSlides, clampedPreviewIndex, mindMap.backgroundColor, aspectRatio]);

  const handleExportOffice = async () => {
    try {
      setExportError(null);
      setIsExporting(true);
      let finalOptions = exportOptions;
      if (isDynamicWithFrames && rangedDynamicSlides.length > 0) {
        const frameImages = await renderDynamicFramesToImages(mindMap, rangedDynamicSlides, aspectRatio);
        finalOptions = { ...exportOptions, frameImages };
      } else if (isElaborateWithCards && rangedSpatialSlides.length > 0) {
        const frameImages = await renderSpatialCardsToImages(mindMap, rangedSpatialSlides, aspectRatio);
        finalOptions = { ...exportOptions, frameImages };
      }
      if (officeFormat === 'odp') {
        await downloadOdpPresentation(mindMap, finalOptions);
      } else {
        await downloadPptxPresentation(mindMap, finalOptions);
      }
    } catch (err) {
      console.error('Error al exportar presentación:', err);
      setExportError(err instanceof Error ? err.message : 'No se pudo exportar la presentación.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleRecordVideo = async () => {
    try {
      setExportError(null);
      setIsRecordingVideo(true);
      setVideoProgress({ current: 1, total: slides.length, percent: 0 });

      const width = videoResolution === '1080p' ? 1920 : 1280;
      const height = videoResolution === '1080p' ? 1080 : 720;

      let videoBlob: Blob;
      if (isDynamicWithFrames && rangedDynamicSlides.length >= 2) {
        // Smooth uncut camera pan/zoom flight across dynamic frames (capped <= 1080p)
        videoBlob = await recordDynamicCameraVideo(mindMap, rangedDynamicSlides, {
          format: videoFormat,
          secondsPerSlide,
          slideDurations,
          transitionSeconds: 1.0,
          width,
          height,
          aspectRatio,
          onProgress: (current, total, percent) => {
            setVideoProgress({ current, total, percent });
          },
        });
      } else if (isElaborateWithCards && rangedSpatialSlides.length >= 2) {
        // Smooth uncut Prezi-style pan/zoom/rotation flight across spatial cards (capped <= 1080p)
        videoBlob = await recordSpatialCameraVideo(mindMap, rangedSpatialSlides, {
          format: videoFormat,
          secondsPerSlide,
          slideDurations,
          transitionSeconds: 1.1,
          width,
          height,
          onProgress: (current, total, percent) => {
            setVideoProgress({ current, total, percent });
          },
        });
      } else {
        let finalOptions = exportOptions;
        if (isDynamicWithFrames && rangedDynamicSlides.length > 0) {
          const frameImages = await renderDynamicFramesToImages(mindMap, rangedDynamicSlides, aspectRatio);
          finalOptions = { ...exportOptions, frameImages };
        } else if (isElaborateWithCards && rangedSpatialSlides.length > 0) {
          const frameImages = await renderSpatialCardsToImages(mindMap, rangedSpatialSlides, aspectRatio);
          finalOptions = { ...exportOptions, frameImages };
        }
        videoBlob = await recordPresentationVideo(mindMap, {
          ...finalOptions,
          format: videoFormat,
          secondsPerSlide,
          slideDurations,
          width,
          height,
          onProgress: (current, total, percent) => {
            setVideoProgress({ current, total, percent });
          },
        });
      }

      const safeTitle = mindMap.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'presentacion_video';
      const ext = videoBlob.type.includes('mp4') ? 'mp4' : 'webm';
      downloadRecordedVideo(videoBlob, `${safeTitle}.${ext}`);
    } catch (err) {
      console.error('Error al grabar video:', err);
      setExportError(err instanceof Error ? err.message : 'No se pudo grabar el video en este navegador.');
    } finally {
      setIsRecordingVideo(false);
      setVideoProgress(null);
    }
  };

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="4xl">
      <ModalHeader
        title="Exportar Presentación Multi-Formato"
        subtitle={`Origen: ${sourceLabel} · ODF Impress, PowerPoint y Video sin audio`}
        icon={<Tv className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
        onClose={onClose}
      />

      {/* Tabs Switcher */}
      <div className="flex border-b border-[var(--sp-border)] dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 px-6 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('office')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'office'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-[var(--sp-text)] dark:text-slate-400'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Ofimática (ODF .odp y PowerPoint .pptx)</span>
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            ODF Preferido
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('video')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'video'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-[var(--sp-text)] dark:text-slate-400'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Video Cinemático (.mp4 / .webm)</span>
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-1">
            <VolumeX className="w-2.5 h-2.5" /> Sin Audio
          </span>
        </button>
      </div>

      {/* Modal Body */}
      <div className="p-6 overflow-y-auto max-h-[75vh]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Configuration Controls (5 cols) */}
          <div className="lg:col-span-5 space-y-4 text-xs">
            {/* Shared Slide Range Selector (applies to ALL 3 modes & all formats) */}
            {totalAvailable > 1 && (
              <div className="p-3 rounded-xl border border-[var(--sp-border)] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-[var(--sp-text)] dark:text-slate-300">
                    Rango de Diapositivas
                  </label>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {slides.length} de {totalAvailable}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-1.5 text-[10.5px] text-slate-600 dark:text-slate-400">
                    <span>Desde</span>
                    <input
                      type="number"
                      aria-label="Diapositiva inicial"
                      min={1}
                      max={effectiveEnd}
                      value={effectiveStart}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(effectiveEnd, Number(e.target.value) || 1));
                        setRangeStart(v);
                      }}
                      className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-[var(--sp-bg)] dark:bg-slate-800 text-[var(--sp-text)] dark:text-slate-100 font-mono text-xs"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-[10.5px] text-slate-600 dark:text-slate-400">
                    <span>Hasta</span>
                    <input
                      type="number"
                      aria-label="Diapositiva final"
                      min={effectiveStart}
                      max={totalAvailable}
                      value={effectiveEnd}
                      onChange={(e) => {
                        const v = Math.max(effectiveStart, Math.min(totalAvailable, Number(e.target.value) || totalAvailable));
                        setRangeEnd(v);
                      }}
                      className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-[var(--sp-bg)] dark:bg-slate-800 text-[var(--sp-text)] dark:text-slate-100 font-mono text-xs"
                    />
                  </label>
                </div>
                {activeTab === 'video' &&
                  ((sourceMode === 'dynamic' && rangedDynamicSlides.length >= 2) ||
                    (sourceMode === 'elaborate' && rangedSpatialSlides.length >= 2)) && (
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                    Animación continua de cámara ({sourceMode === 'elaborate' ? 'paneo, zoom y rotación' : 'paneo y zoom'} sin cortes, máx. 1080p)
                  </p>
                )}
              </div>
            )}

            {activeTab === 'office' && (
              <>
                {/* Format Selector: ODF vs PPTX */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5">
                    Formato de Diapositivas
                  </label>
                  <div className="space-y-2">
                    {/* ODF .odp Option (Preferred) */}
                    <button
                      type="button"
                      onClick={() => setOfficeFormat('odp')}
                      className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        officeFormat === 'odp'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-2xs'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-[var(--sp-text)] dark:text-slate-300 hover:bg-[var(--sp-bg2)] dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-xs shrink-0">
                          ODF
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm">LibreOffice / OpenOffice ODF (.odp)</span>
                            <span className="text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              Preferido
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            LibreOffice Impress, OpenOffice y Google Presentaciones
                          </p>
                        </div>
                      </div>
                      {officeFormat === 'odp' && <Check className="w-4 h-4 text-indigo-600 shrink-0 ml-2" />}
                    </button>

                    {/* PPTX Option */}
                    <button
                      type="button"
                      onClick={() => setOfficeFormat('pptx')}
                      className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        officeFormat === 'pptx'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-2xs'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-[var(--sp-text)] dark:text-slate-300 hover:bg-[var(--sp-bg2)] dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-xs shrink-0">
                          PPT
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm">Microsoft PowerPoint (.pptx)</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Microsoft PowerPoint, Apple Keynote y suites web
                          </p>
                        </div>
                      </div>
                      {officeFormat === 'pptx' && <Check className="w-4 h-4 text-indigo-600 shrink-0 ml-2" />}
                    </button>
                  </div>
                </div>

                {/* Visual Theme Selector (Map Theme / Dark / Light) */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Estilo Visual de Diapositiva</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('map')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'map'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-xs'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 shrink-0" />
                        <span>Tema del mapa</span>
                      </div>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        Respeta los colores activos
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('dark')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'dark'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-xs'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-600 shrink-0" />
                        <span>Oscuro</span>
                      </div>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        Fondo marino 2×3
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('light')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'light'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-xs'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--sp-input)] border border-slate-300 shrink-0" />
                        <span>Claro</span>
                      </div>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        Fondo claro y suave
                      </p>
                    </button>
                  </div>
                </div>

                {/* Options Checkboxes */}
                <div className="p-3 bg-[var(--sp-bg2)] dark:bg-slate-900/60 rounded-xl border border-[var(--sp-border)] dark:border-slate-800 space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer text-[var(--sp-text)] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={includeNotes}
                      onChange={(e) => setIncludeNotes(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Inyectar notas del orador en el panel de diapositiva</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-[var(--sp-text)] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={includeCover}
                      onChange={(e) => setIncludeCover(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Generar diapositiva de portada inicial</span>
                  </label>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5">
                    Proporción de Pantalla
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAspectRatio('16:9')}
                      className={`p-2 rounded-xl border text-center font-medium transition-all cursor-pointer ${
                        aspectRatio === '16:9'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      16:9 Panorámica (Estándar)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspectRatio('4:3')}
                      className={`p-2 rounded-xl border text-center font-medium transition-all cursor-pointer ${
                        aspectRatio === '4:3'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      4:3 Clásica
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'video' && (
              <>
                <div className="p-3 bg-amber-50/80 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <VolumeX className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-xs">Grabación Visual Pura (Sin Audio)</span>
                    <p className="text-[10px] text-amber-800 dark:text-amber-300 mt-0.5">
                      El video se renderiza cuadro a cuadro de forma silenciosa, sin activar el micrófono ni requerir permisos adicionales.
                    </p>
                  </div>
                </div>

                {/* Visual Theme Selector for Video */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Estilo Visual de Video</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('map')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'map'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-bold">Tema mapa</div>
                      <div className="text-[9px] text-slate-400">Colores activos</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('dark')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'dark'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-bold">Oscuro</div>
                      <div className="text-[9px] text-slate-400">Marino 2×3</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualThemeMode('light')}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        visualThemeMode === 'light'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-bold">Claro</div>
                      <div className="text-[9px] text-slate-400">Suave</div>
                    </button>
                  </div>
                </div>

                {/* Unique duration per slide (always visible across ALL 3 modes) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[var(--sp-text)] dark:text-slate-300 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Duración por Diapositiva</span>
                    </label>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold text-[11px]">
                      Total ~{slides.reduce((acc, s) => acc + (slideDurations[s.id] ?? secondsPerSlide), 0) + (sourceMode === 'dynamic' && rangedDynamicSlides.length >= 2 ? rangedDynamicSlides.length - 1 : sourceMode === 'elaborate' && rangedSpatialSlides.length >= 2 ? Math.round((rangedSpatialSlides.length - 1) * 1.1) : 0)} s
                    </span>
                  </div>

                  {/* Direct per-slide list (clicking/focusing updates live preview) */}
                  <div className="max-h-48 overflow-y-auto space-y-1 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg2)] p-2">
                    {slides.map((s, idx) => {
                      const isPreviewed = idx === clampedPreviewIndex;
                      return (
                      <div
                        key={s.id}
                        onClick={() => setPreviewIndex(idx)}
                        className={`flex items-center justify-between gap-2 text-[11px] py-1 px-1.5 rounded-lg cursor-pointer transition-colors ${
                          isPreviewed
                            ? 'bg-indigo-100/80 dark:bg-indigo-950/60 border border-indigo-400/70'
                            : 'border border-transparent hover:bg-[var(--sp-hover)]'
                        }`}
                      >
                        <span className="truncate text-[var(--sp-text)] min-w-0">
                          <span className={`font-mono font-bold mr-1.5 ${isPreviewed ? 'text-indigo-600 dark:text-indigo-400' : 'text-[var(--sp-muted)]'}`}>
                            {effectiveStart + idx}.
                          </span>
                          {s.title}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <input
                            type="number"
                            aria-label={`Duración diapositiva ${effectiveStart + idx}`}
                            min={1}
                            max={60}
                            value={slideDurations[s.id] ?? secondsPerSlide}
                            onFocus={() => setPreviewIndex(idx)}
                            onChange={(e) => {
                              setPreviewIndex(idx);
                              const v = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                              setSlideDurations((prev) => ({ ...prev, [s.id]: v }));
                            }}
                            className="w-14 px-1.5 py-0.5 rounded-md border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] text-center font-mono text-[11px] font-semibold"
                          />
                          <span className="text-[var(--sp-muted)] text-[10px]">s</span>
                        </div>
                      </div>
                      );
                    })}
                  </div>

                  {/* Quick bulk helper */}
                  <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--sp-muted)]">
                    <span>Aplicar a todas:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        aria-label="Duración para aplicar a todas"
                        min={1}
                        max={60}
                        value={secondsPerSlide}
                        onChange={(e) => {
                          const v = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                          setSecondsPerSlide(v);
                        }}
                        className="w-12 px-1.5 py-0.5 rounded-md border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] text-center font-mono text-[10.5px]"
                      />
                      <span>s</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next: Record<string, number> = {};
                          slides.forEach((s) => {
                            next[s.id] = secondsPerSlide;
                          });
                          setSlideDurations(next);
                        }}
                        className="px-2 py-0.5 rounded-md border border-[var(--sp-border)] bg-[var(--sp-input)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] font-semibold cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Video File Format Selector */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Formato de Archivo de Video</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!supportedVideoFormats.mp4}
                      onClick={() => setVideoFormat('mp4')}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        !supportedVideoFormats.mp4
                          ? 'opacity-50 cursor-not-allowed border-[var(--sp-border)] text-slate-400'
                          : videoFormat === 'mp4'
                          ? 'cursor-pointer border-emerald-600 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 font-semibold'
                          : 'cursor-pointer border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-[var(--sp-hover)]'
                      }`}
                    >
                      <div className="text-[11.5px] font-bold">.mp4 (H.264)</div>
                      <div className="text-[9.5px] opacity-80">
                        {supportedVideoFormats.mp4 ? 'Universal / Redes' : 'No soportado en este navegador'}
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={!supportedVideoFormats.webm}
                      onClick={() => setVideoFormat('webm')}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        !supportedVideoFormats.webm
                          ? 'opacity-50 cursor-not-allowed border-[var(--sp-border)] text-slate-400'
                          : videoFormat === 'webm'
                          ? 'cursor-pointer border-emerald-600 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 font-semibold'
                          : 'cursor-pointer border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-[var(--sp-hover)]'
                      }`}
                    >
                      <div className="text-[11.5px] font-bold">.webm (VP9)</div>
                      <div className="text-[9.5px] opacity-80">
                        {supportedVideoFormats.webm ? 'Web / Alta nitidez' : 'No soportado en este navegador'}
                      </div>
                    </button>
                  </div>
                </div>

                {/* Video Resolution */}
                <div>
                  <label className="block text-[var(--sp-text)] dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Resolución de Video</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoResolution('1080p')}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-medium ${
                        videoResolution === '1080p'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      1080p Full HD (1920×1080)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoResolution('720p')}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-medium ${
                        videoResolution === '720p'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-[var(--sp-border)] dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      720p HD (1280×720)
                    </button>
                  </div>
                </div>

                {/* Export Error Banner */}
                {exportError && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-800 text-[11px] text-red-800 dark:text-red-200 font-medium">
                    {exportError}
                  </div>
                )}

                {/* Video Progress Bar if Recording */}
                {isRecordingVideo && videoProgress && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800">
                    <div className="flex justify-between text-[11px] font-bold text-blue-900 dark:text-blue-200 mb-1">
                      <span>Grabando diapositiva {videoProgress.current} de {videoProgress.total}...</span>
                      <span>{videoProgress.percent}%</span>
                    </div>
                    <div className="w-full bg-blue-200 dark:bg-blue-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full transition-all duration-200"
                        style={{ width: `${videoProgress.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Column: Live Slide Simulation Preview (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-100/70 dark:bg-slate-950/50 rounded-2xl border border-[var(--sp-border)] dark:border-slate-800 p-6 min-h-[360px]">
            <div className="w-full flex items-center justify-between text-xs mb-3 text-slate-500 dark:text-slate-400">
              <span className="font-semibold flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-indigo-600" />
                <span>Simulación de Diapositiva Generada</span>
              </span>
              <span className="text-[10px] font-mono font-bold bg-[var(--sp-bg)] dark:bg-slate-800 px-2 py-0.5 rounded-full border border-[var(--sp-border)] dark:border-slate-700">
                {slides.length} Diapositivas detectadas • 16:9
              </span>
            </div>

            {/* Virtual Slide Card (Real frame/card SVG when in Dynamic or Elaborate mode; Classic card preview otherwise) */}
            {(isDynamicWithFrames && dynamicPreviewSvgUrl) || (isElaborateWithCards && spatialPreviewSvgUrl) ? (
              <div
                className={`w-full shadow-2xl rounded-xl border overflow-hidden max-w-[500px] ${
                  aspectRatio === '16:9' ? 'aspect-[16/9]' : 'aspect-[4/3]'
                } transition-all flex items-center justify-center relative`}
                style={{
                  backgroundColor: mindMap.backgroundColor || theme.bgColor,
                  borderColor: theme.cardBorderColor,
                }}
              >
                <img
                  src={(isDynamicWithFrames ? dynamicPreviewSvgUrl : spatialPreviewSvgUrl) || ''}
                  alt={previewSlide.title}
                  className="w-full h-full object-contain"
                />
                <span className="absolute bottom-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-900/75 text-white backdrop-blur-sm">
                  {isDynamicWithFrames
                    ? `Marco ${effectiveStart + clampedPreviewIndex} de ${totalAvailable}: ${previewSlide.title}`
                    : `Tarjeta ${effectiveStart + clampedPreviewIndex} de ${totalAvailable}: ${previewSlide.title}`}
                </span>
              </div>
            ) : (
            <div
              className="w-full shadow-2xl rounded-xl border overflow-hidden flex flex-col p-4 max-w-[500px] aspect-[16/9] transition-all"
              style={{
                backgroundColor: theme.bgColor,
                borderColor: theme.cardBorderColor,
              }}
            >
              {/* Slide Header */}
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-700/40">
                <div className="min-w-0 pr-2">
                  <h3
                    className="text-xs sm:text-sm font-bold truncate"
                    style={{ color: theme.accentColor }}
                  >
                    {previewSlide.title}
                  </h3>
                  <span className="text-[9px]" style={{ color: theme.subtitleColor }}>
                    {previewSlide.type === 'subtopics' ? 'Exploración de Subtemas' : (previewSlide.depth === 0 ? 'Tema Central' : `Nivel ${previewSlide.depth}`)}
                  </span>
                </div>

                <span
                  className="text-[8px] font-bold px-2 py-0.5 rounded-full shrink-0 border"
                  style={{
                    backgroundColor: theme.badgeBgColor,
                    borderColor: theme.badgeBorderColor,
                    color: theme.badgeTextColor,
                  }}
                >
                  {previewSlide.type === 'subtopics'
                    ? `Subtemas (${(previewSlide.pageIndex || 0) * 6 + 1}-${Math.min(((previewSlide.pageIndex || 0) + 1) * 6, previewSlide.totalChildrenCount || 6)} de ${previewSlide.totalChildrenCount || 6})`
                    : `Nivel ${previewSlide.depth}`}
                </span>
              </div>

              {/* Cards Grid if subtopics */}
              {previewSlide.type === 'subtopics' && previewSlide.cards && (
                <div className="flex-1 grid grid-cols-3 gap-1.5 overflow-hidden">
                  {previewSlide.cards.slice(0, 6).map((c, i) => (
                    <div
                      key={i}
                      className="p-1.5 rounded-lg border flex flex-col justify-between"
                      style={{
                        backgroundColor: theme.cardBgColor,
                        borderColor: theme.cardBorderColor,
                      }}
                    >
                      <div className="text-[9px] font-bold truncate" style={{ color: theme.cardTextColor }}>
                        {c.icon ? c.icon + ' ' : '🔵 '}
                        {c.title}
                      </div>
                      {c.body && (
                        <div className="text-[7.5px] line-clamp-2 mt-0.5" style={{ color: theme.cardBodyColor }}>
                          {c.body}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Body & Bullets if content */}
              {previewSlide.type !== 'subtopics' && (
                <div className="flex-1 flex flex-col justify-center">
                  {previewSlide.body && (
                    <div
                      className="p-2 rounded-lg border mb-2 text-[9px]"
                      style={{
                        backgroundColor: theme.cardBgColor,
                        borderColor: theme.cardBorderColor,
                        color: theme.cardBodyColor,
                      }}
                    >
                      {previewSlide.body}
                    </div>
                  )}
                  {previewSlide.bullets.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {previewSlide.bullets.slice(0, 4).map((b, i) => (
                        <div
                          key={i}
                          className="p-1.5 rounded-md border text-[8.5px] font-semibold truncate"
                          style={{
                            backgroundColor: theme.cardBgColor,
                            borderColor: theme.cardBorderColor,
                            color: theme.cardTextColor,
                          }}
                        >
                          🔹 {b}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Footer */}
              <div className="mt-auto pt-1.5 border-t border-slate-700/40 flex justify-between text-[7.5px]" style={{ color: theme.subtitleColor }}>
                <span>{mindMap.title} • FreeMind Studio</span>
                <span>Diapositiva 16:9 • Diseño Cards</span>
              </div>
            </div>
            )}

            {/* Notes preview box */}
            {includeNotes && previewSlide.notes && (
              <div className="w-full mt-3 p-2 bg-amber-50/90 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-900/60 text-[10px] text-amber-900 dark:text-amber-200">
                <span className="font-bold">📝 Notas del Orador: </span>
                <span className="italic">{previewSlide.notes}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Actions Footer */}
      <div className="px-6 py-4 border-t border-[var(--sp-border)] dark:border-slate-800 bg-[var(--sp-bg2)] dark:bg-slate-900 flex items-center justify-between">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {activeTab === 'office' ? (
            <span>Formato: <strong className="text-indigo-600">{officeFormat.toUpperCase()}</strong> ({officeFormat === 'odp' ? 'LibreOffice Impress' : 'Microsoft PowerPoint'})</span>
          ) : (
            <span>Formato: <strong className="text-emerald-600">.{videoFormat.toUpperCase()}</strong> ({videoResolution} a 30 FPS • Sin audio)</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>

          {activeTab === 'office' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handleExportOffice}
              disabled={isExporting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-xs"
            >
              {isExporting ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Generando {officeFormat.toUpperCase()}...</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <FileDown className="w-3.5 h-3.5" />
                  <span>{officeFormat === 'odp' ? 'Descargar LibreOffice ODF (.odp)' : 'Descargar PowerPoint (.pptx)'}</span>
                </span>
              )}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={handleRecordVideo}
              disabled={isRecordingVideo}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-xs"
            >
              {isRecordingVideo ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Grabando Video...</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5" />
                  <span>Grabar y Descargar Video (.{videoFormat})</span>
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};
