import React, { useState, useMemo } from 'react';
import { MindMap } from '../../types/mindmap';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import { Button } from '../atoms/Button';
import {
  downloadOdpPresentation,
  extractStructuredSlides,
  PresentationExportOptions,
  resolvePresentationTheme,
  StructuredSlideData,
} from '../../utils/presentationOdpExporter';
import { downloadPptxPresentation } from '../../utils/presentationPptxExporter';
import {
  recordPresentationVideo,
  downloadRecordedVideo,
  isVideoExportSupported,
} from '../../utils/presentationVideoRecorder';
import {
  Tv,
  FileSpreadsheet,
  Video,
  FileText,
  Sparkles,
  Check,
  FileDown,
  Clock,
  Layers,
  Monitor,
  Eye,
  VolumeX,
} from 'lucide-react';

export interface PresentationExportModalProps {
  mindMap: MindMap;
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'office' | 'video' | 'docs';
}

export const PresentationExportModal: React.FC<PresentationExportModalProps> = ({
  mindMap,
  isOpen,
  onClose,
  defaultTab = 'office',
}) => {
  const [activeTab, setActiveTab] = useState<'office' | 'video' | 'docs'>(defaultTab);

  // Office format selection: 'odp' is the default preferred format
  const [officeFormat, setOfficeFormat] = useState<'odp' | 'pptx'>('odp');
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeCover, setIncludeCover] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3'>('16:9');
  const [useDarkTheme, setUseDarkTheme] = useState(true);

  // Video settings: strictly pure visual (NO audio track)
  const [secondsPerSlide, setSecondsPerSlide] = useState(4);
  const [videoResolution, setVideoResolution] = useState<'1080p' | '720p'>('1080p');
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState<{ current: number; total: number; percent: number } | null>(null);

  // Loading state
  const [isExporting, setIsExporting] = useState(false);

  const slides = useMemo(() => {
    return extractStructuredSlides(mindMap);
  }, [mindMap]);

  const theme = useMemo(() => {
    return resolvePresentationTheme(mindMap, { useDarkTheme });
  }, [mindMap, useDarkTheme]);

  // Preview current sample slide (Prefer showing a subtopics exploration slide with 6 cards)
  const previewSlide = useMemo((): StructuredSlideData => {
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
  }, [slides, mindMap.title]);

  const handleExportOffice = async () => {
    try {
      setIsExporting(true);
      const options: PresentationExportOptions = {
        includeNotes,
        includeCover,
        aspectRatio,
        useDarkTheme,
      };

      if (officeFormat === 'odp') {
        await downloadOdpPresentation(mindMap, options);
      } else {
        await downloadPptxPresentation(mindMap, options);
      }
    } catch (err) {
      console.error('Error al exportar presentación:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleRecordVideo = async () => {
    try {
      setIsRecordingVideo(true);
      setVideoProgress({ current: 1, total: slides.length, percent: 0 });

      const width = videoResolution === '1080p' ? 1920 : 1280;
      const height = videoResolution === '1080p' ? 1080 : 720;

      const videoBlob = await recordPresentationVideo(mindMap, {
        secondsPerSlide,
        width,
        height,
        useDarkTheme,
        onProgress: (current, total, percent) => {
          setVideoProgress({ current, total, percent });
        },
      });

      const safeTitle = mindMap.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'presentacion_video';
      downloadRecordedVideo(videoBlob, `${safeTitle}.webm`);
    } catch (err) {
      console.error('Error al grabar video:', err);
    } finally {
      setIsRecordingVideo(false);
      setVideoProgress(null);
    }
  };

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="4xl">
      <ModalHeader
        title="Exportar Presentación Multi-Formato"
        subtitle="Generación de diapositivas en ODF Impress, PowerPoint y Video Cinemático sin audio"
        icon={<Tv className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
        onClose={onClose}
      />

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 px-6 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('office')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'office'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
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
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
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
            {activeTab === 'office' && (
              <>
                {/* Format Selector: ODF vs PPTX */}
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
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
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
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
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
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

                {/* Visual Theme Selector (Dark vs Light) */}
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Estilo Visual de Diapositiva</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUseDarkTheme(true)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        useDarkTheme
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-600 shrink-0" />
                        <span>Tema Oscuro (Moderno)</span>
                      </div>
                      <p className="text-[9.5px] text-slate-400 mt-0.5">
                        Fondo marino y cards 2×3 idéntico al visor
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUseDarkTheme(false)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        !useDarkTheme
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-100 border border-slate-300 shrink-0" />
                        <span>Tema Claro (Elegante)</span>
                      </div>
                      <p className="text-[9.5px] text-slate-400 mt-0.5">
                        Fondo claro y cards con bordes suaves
                      </p>
                    </button>
                  </div>
                </div>

                {/* Options Checkboxes */}
                <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={includeNotes}
                      onChange={(e) => setIncludeNotes(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Inyectar notas del orador en el panel de diapositiva</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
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
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Proporción de Pantalla
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAspectRatio('16:9')}
                      className={`p-2 rounded-xl border text-center font-medium transition-all cursor-pointer ${
                        aspectRatio === '16:9'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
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
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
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
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Estilo Visual de Video</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUseDarkTheme(true)}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        useDarkTheme
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold">Tema Oscuro</div>
                      <div className="text-[9px] text-slate-400">Cards marinas 2×3</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseDarkTheme(false)}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        !useDarkTheme
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold">Tema Claro</div>
                      <div className="text-[9px] text-slate-400">Cards claras suaves</div>
                    </button>
                  </div>
                </div>

                {/* Seconds per slide */}
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Duración por Diapositiva</span>
                    </span>
                    <span className="font-mono text-indigo-600 font-bold">{secondsPerSlide} segundos</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3, 4, 6].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setSecondsPerSlide(sec)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-medium ${
                          secondsPerSlide === sec
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {sec} s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Video Resolution */}
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5 flex items-center gap-1.5">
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
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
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
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      720p HD (1280×720)
                    </button>
                  </div>
                </div>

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
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-100/70 dark:bg-slate-950/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 min-h-[360px]">
            <div className="w-full flex items-center justify-between text-xs mb-3 text-slate-500 dark:text-slate-400">
              <span className="font-semibold flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-indigo-600" />
                <span>Simulación de Diapositiva Generada</span>
              </span>
              <span className="text-[10px] font-mono font-bold bg-white dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                {slides.length} Diapositivas detectadas • 16:9
              </span>
            </div>

            {/* Virtual Slide Card (Styled with Cards Grid & Theme!) */}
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
      <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {activeTab === 'office' ? (
            <span>Formato: <strong className="text-indigo-600">{officeFormat.toUpperCase()}</strong> ({officeFormat === 'odp' ? 'LibreOffice Impress' : 'Microsoft PowerPoint'})</span>
          ) : (
            <span>Grabación Full HD a 30 FPS • Sin pistas de audio</span>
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
                  <span>Grabar y Descargar Video (Sin Audio)</span>
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};
