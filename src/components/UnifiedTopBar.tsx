import React, { useState, useRef, useEffect } from 'react';
import type { MindMap, MindNode } from '../types/mindmap';
import type { UiTheme } from '../utils/uiTheme';
import { THEMES } from '../utils/themes';
import { VECTOR_GALLERY } from '../utils/vectorGallery';
import { FONT_CATALOG } from '../utils/fonts';
import { TOTAL_VECTOR_ICONS_COUNT } from '../utils/vectorIconPack';
import { ExportMenuItems } from './molecules/ExportMenuItems';
import {
  Menu,
  ChevronDown,
  Plus,
  FolderPlus,
  Trash2,
  Minimize2,
  Maximize2,
  Undo2,
  Redo2,
  History,
  Command,
  Search,
  Sparkles,
  Eye,
  EyeOff,
  Presentation,
  FileDown,
  FileUp,
  Save,
  FolderOpen,
  LayoutTemplate,
  Cloud,
  Link,
  Eraser,
  ListTree,
  Sliders,
  HelpCircle,
  Maximize,
  Map,
  Zap,
  Image as ImageIcon,
  FileText,
  Tag,
  Sun,
  Moon,
  Coffee,
  Palette,
  Type,
  ChevronsDownUp,
  ChevronsUpDown,
  Crosshair,
  StickyNote,
  Columns2,
} from 'lucide-react';

export interface UnifiedTopBarProps {
  mindMap: MindMap;
  selectedNode: MindNode | null;
  canUndo: boolean;
  canRedo: boolean;
  isFilterBarOpen: boolean;
  isToolPanelOpen: boolean;
  isSelectionMode?: boolean;
  historyCount?: number;
  uiTheme?: UiTheme;
  onCycleTheme?: () => void;
  onTitleChange: (newTitle: string) => void;

  // Archivo
  onNewMap: () => void;
  onNewTab?: () => void;
  onToggleSplitView?: () => void;
  isSplitView?: boolean;
  onOpenTemplates: () => void;
  onOpenSavedMaps: () => void;
  onSaveMap: () => void;
  onOpenImportModal: () => void;

  // Edición y estructura
  onUndo: () => void;
  onRedo: () => void;
  onOpenHistoryTimeline?: () => void;
  onAddChild: () => void;
  onAddSibling: () => void;
  onAddFreeNode?: () => void;
  onDeleteNode: () => void;
  onToggleFold?: () => void;
  onUnfoldOneLevel?: () => void;
  onFoldOneLevel?: () => void;
  onFoldAll: () => void;
  onUnfoldAll: () => void;

  // Insertar / Formato
  onOpenConnectorModal: () => void;
  onToggleCloud: () => void;
  onOpenIconPackModal?: () => void;
  onOpenVectorGalleryModal?: () => void;
  onOpenFontGalleryModal?: () => void;
  onChangeTheme?: (themeId: string) => void;
  onResetFormat?: () => void;

  // Navegar / Organizar / Vista
  onOpenCommandPalette?: () => void;
  onToggleFilterBar: () => void;
  onToggleSelectionMode?: () => void;
  onAutoArrange?: (mode: 'balanced' | 'compact' | 'spacious' | 'fit') => void;
  onToggleGlobalVisibility?: (
    key: 'hideAllBodies' | 'hideAllImages' | 'hideAllTags' | 'hideAllIcons' | 'hideAllLinks' | 'hideAllAttributes'
  ) => void;
  onToggleOutline: () => void;
  onToggleToolPanel: () => void;
  onToggleFullscreen: () => void;
  onOpenShortcuts: () => void;

  // Salida
  onStartPresentation: (mode?: 'classic' | 'dynamic' | 'elaborate') => void;
  onOpenExportModal: () => void;
  onOpenPdfModal?: () => void;
  onOpenImageModal?: (tab?: 'image' | 'outline') => void;
  onOpenPresentationExportModal?: () => void;
}

type OpenPopover = 'menu' | 'addNode' | 'autoArrange' | 'visibility' | 'presentation' | 'export' | null;

export const UnifiedTopBar: React.FC<UnifiedTopBarProps> = ({
  mindMap,
  selectedNode,
  canUndo,
  canRedo,
  isFilterBarOpen,
  isSelectionMode = false,
  historyCount,
  uiTheme = 'claro',
  onCycleTheme,
  onTitleChange,
  onNewMap,
  onNewTab,
  onToggleSplitView,
  isSplitView = false,
  onOpenTemplates,
  onOpenSavedMaps,
  onSaveMap,
  onOpenImportModal,
  onUndo,
  onRedo,
  onOpenHistoryTimeline,
  onAddChild,
  onAddSibling,
  onAddFreeNode,
  onDeleteNode,
  onToggleFold,
  onUnfoldOneLevel,
  onFoldOneLevel,
  onFoldAll,
  onUnfoldAll,
  onOpenConnectorModal,
  onToggleCloud,
  onOpenIconPackModal,
  onOpenVectorGalleryModal,
  onOpenFontGalleryModal,
  onChangeTheme,
  onResetFormat,
  onOpenCommandPalette,
  onToggleFilterBar,
  onToggleSelectionMode,
  onAutoArrange,
  onToggleGlobalVisibility,
  onToggleOutline,
  onToggleToolPanel,
  onToggleFullscreen,
  onOpenShortcuts,
  onStartPresentation,
  onOpenExportModal,
  onOpenPdfModal,
  onOpenImageModal,
  onOpenPresentationExportModal,
}) => {
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);
  const [isThemesOpen, setIsThemesOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(mindMap.title);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setTitleInput(mindMap.title);
  }, [mindMap.title]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePopover = (name: Exclude<OpenPopover, null>) => {
    setOpenPopover((prev) => (prev === name ? null : name));
    if (name !== 'menu') {
      setIsThemesOpen(false);
    }
  };

  const closeAll = () => {
    setOpenPopover(null);
    setIsThemesOpen(false);
  };

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      onTitleChange(titleInput.trim());
    } else {
      setTitleInput(mindMap.title);
    }
    setIsEditingTitle(false);
  };

  const hasAnyHiddenGlobal = Boolean(
    mindMap?.hideAllBodies ||
      mindMap?.hideAllImages ||
      mindMap?.hideAllTags ||
      mindMap?.hideAllIcons ||
      mindMap?.hideAllLinks ||
      mindMap?.hideAllAttributes
  );

  const canDeleteSelected = Boolean(selectedNode && selectedNode.parentId !== null);
  const canFoldSelected = Boolean(selectedNode && selectedNode.children && selectedNode.children.length > 0);
  const themeEntries = Object.values(THEMES);

  return (
    <header
      ref={headerRef}
      className="h-12 min-h-[46px] bg-[var(--chrome-toolbar)] border-b border-[var(--sp-border)] px-2 sm:px-3 flex items-center justify-between gap-2 z-50 relative shrink-0 select-none text-xs"
    >
      {/* 1. Left Zone: Vector Logo + Menú ▾ + Editable Map Title */}
      <div className="flex items-center gap-2 min-w-0 shrink">
        {/* Vector Brand Mark */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          className="shrink-0"
          aria-hidden="true"
        >
          <rect width="24" height="24" rx="6" fill="#2563eb" />
          <path
            d="M8.5 11.2 L15 7.5 M8.5 12.8 L15 16.5"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="7" cy="12" r="2.6" fill="#ffffff" />
          <circle cx="16.5" cy="7" r="2.1" fill="#bfdbfe" />
          <circle cx="16.5" cy="17" r="2.1" fill="#bfdbfe" />
        </svg>

        {/* Consolidated Menú ▾ */}
        <div className="relative shrink-0">
          <button
            type="button"
            title="Menú principal (Archivo, Insertar, Formato, Ver y Ayuda)"
            onClick={() => togglePopover('menu')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--chrome-bar)] text-white hover:opacity-90 font-semibold text-xs transition-opacity cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Menú</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform duration-150 ${
                openPopover === 'menu' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'menu' && (
            <div className="absolute top-full left-0 mt-1.5 w-[540px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-64px)] overflow-y-auto bg-[var(--sp-pop)] backdrop-blur-md text-[var(--sp-text)] rounded-2xl border border-[var(--sp-border)] shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Brand & Offline Header */}
              <div className="px-2 py-1.5 mb-2 border-b border-[var(--sp-border)] flex items-center justify-between gap-2">
                <span className="font-bold text-[12px] truncate">FreeMind Map Studio</span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-700/60 text-emerald-300 text-[9.5px] font-semibold shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  100% Offline
                </span>
              </div>

              {/* 2-Column Mega-Menu Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 items-start">
                {/* Columna Izquierda: Archivo + Ver y Paneles */}
                <div className="space-y-0.5">
                  <div className="px-2 pt-0.5 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                    Archivo
                  </div>
                  <button
                    type="button"
                    onClick={() => { onNewMap(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Nuevo Mapa
                  </button>
                  {onNewTab && (
                    <button
                      type="button"
                      onClick={() => { onNewTab(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Nueva Pestaña
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => { onOpenTemplates(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <LayoutTemplate className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Plantillas de Ejemplo
                  </button>
                  <button
                    type="button"
                    onClick={() => { onOpenSavedMaps(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Mis Mapas Guardados
                  </button>
                  <button
                    type="button"
                    onClick={() => { onSaveMap(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Save className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Guardar Ahora
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">Ctrl+S</kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => { onOpenImportModal(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5 text-purple-500 shrink-0" /> Importar Freeplane (.mm)
                  </button>

                  <div className="my-1.5 border-t border-[var(--sp-border)]" />

                  <div className="px-2 pt-0.5 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                    Ver y Paneles
                  </div>
                  <button
                    type="button"
                    onClick={() => { onToggleOutline(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ListTree className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Panel de Esquema
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">Alt+O</kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => { onToggleToolPanel(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Sliders className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Panel de Propiedades
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">Alt+P</kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => { onToggleFilterBar(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Search className="w-3.5 h-3.5 text-[var(--sp-muted)] shrink-0" /> Buscar y Filtrar
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">Ctrl+F</kbd>
                  </button>
                  {onToggleSplitView && (
                    <button
                      type="button"
                      onClick={() => { onToggleSplitView(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Columns2 className="w-3.5 h-3.5 text-cyan-500 shrink-0" /> Vista Dividida
                      </span>
                      {isSplitView && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 shrink-0">
                          Activa
                        </span>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => { onToggleFullscreen(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Maximize className="w-3.5 h-3.5 text-[var(--sp-muted)] shrink-0" /> Pantalla Completa
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">F11</kbd>
                  </button>
                </div>

                {/* Columna Derecha: Insertar y Formato + Ramas y Ayuda */}
                <div className="space-y-0.5 sm:border-l sm:border-[var(--sp-border)] sm:pl-3">
                  <div className="px-2 pt-0.5 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                    Insertar y Formato
                  </div>
                  <button
                    type="button"
                    onClick={() => { onOpenConnectorModal(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <Link className="w-3.5 h-3.5 text-cyan-500 shrink-0" /> Conector de Relación
                  </button>
                  <button
                    type="button"
                    onClick={() => { onToggleCloud(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <Cloud className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Nube de Rama
                  </button>
                  {onOpenIconPackModal && (
                    <button
                      type="button"
                      onClick={() => { onOpenIconPackModal(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Pack Iconos Vectoriales
                      </span>
                      <span className="text-[9.5px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 px-1.5 py-0.5 rounded-full shrink-0">
                        {TOTAL_VECTOR_ICONS_COUNT}
                      </span>
                    </button>
                  )}
                  {onOpenVectorGalleryModal && (
                    <button
                      type="button"
                      onClick={() => { onOpenVectorGalleryModal(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Galería de Imágenes Vectoriales
                      </span>
                      <span className="text-[9.5px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 px-1.5 py-0.5 rounded-full shrink-0">
                        {VECTOR_GALLERY.length}
                      </span>
                    </button>
                  )}
                  {onOpenFontGalleryModal && (
                    <button
                      type="button"
                      onClick={() => { onOpenFontGalleryModal(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Type className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Catálogo de Tipografías
                      </span>
                      <span className="text-[9.5px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 px-1.5 py-0.5 rounded-full shrink-0">
                        {FONT_CATALOG.length}
                      </span>
                    </button>
                  )}
                  {onChangeTheme && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setIsThemesOpen((o) => !o)}
                        className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-medium truncate">
                          <Palette className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Temas del Mapa ({themeEntries.length})
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[var(--sp-muted)] transition-transform duration-150 shrink-0 ${
                            isThemesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isThemesOpen && (
                        <div className="mx-0.5 my-1 p-1.5 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg2)] grid grid-cols-2 gap-1">
                          {themeEntries.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => { onChangeTheme(t.id); closeAll(); }}
                              className={`w-full px-1.5 py-1 rounded-lg text-left flex items-center gap-1.5 text-[10.5px] hover:bg-[var(--sp-hover)] cursor-pointer ${
                                mindMap.themeId === t.id ? 'font-bold text-blue-600 dark:text-blue-400 bg-[var(--sp-hover)]' : ''
                              }`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: t.rootBg }}
                              />
                              <span className="truncate">{t.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {onResetFormat && (
                    <button
                      type="button"
                      onClick={() => { onResetFormat(); closeAll(); }}
                      className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5 shrink-0" /> Restablecer Formato del Nodo
                    </button>
                  )}

                  <div className="my-1.5 border-t border-[var(--sp-border)]" />

                  <div className="px-2 pt-0.5 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                    Ramas y Ayuda
                  </div>
                  <div className="grid grid-cols-2 gap-1 px-0.5 pb-1">
                    <button
                      type="button"
                      title="Desplegar Todo el Mapa"
                      onClick={() => { onUnfoldAll(); closeAll(); }}
                      className="px-2 py-1.5 rounded-lg text-[10.5px] font-medium border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ChevronsUpDown className="w-3 h-3 text-[var(--sp-muted)] shrink-0" />
                      <span className="truncate">Desplegar todo</span>
                    </button>
                    <button
                      type="button"
                      title="Plegar Todas las Ramas"
                      onClick={() => { onFoldAll(); closeAll(); }}
                      className="px-2 py-1.5 rounded-lg text-[10.5px] font-medium border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ChevronsDownUp className="w-3 h-3 text-[var(--sp-muted)] shrink-0" />
                      <span className="truncate">Plegar todo</span>
                    </button>
                    {onUnfoldOneLevel && (
                      <button
                        type="button"
                        title="Desplegar +1 Nivel"
                        onClick={() => { onUnfoldOneLevel(); closeAll(); }}
                        className="px-2 py-1 rounded-lg text-[10.5px] font-medium border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span className="font-mono text-[10px] text-[var(--sp-muted)]">+1</span>
                        <span>Nivel</span>
                      </button>
                    )}
                    {onFoldOneLevel && (
                      <button
                        type="button"
                        title="Plegar −1 Nivel"
                        onClick={() => { onFoldOneLevel(); closeAll(); }}
                        className="px-2 py-1 rounded-lg text-[10.5px] font-medium border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span className="font-mono text-[10px] text-[var(--sp-muted)]">−1</span>
                        <span>Nivel</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => { onOpenShortcuts(); closeAll(); }}
                    className="w-full px-2 py-1.5 rounded-lg text-left text-[11.5px] flex items-center justify-between gap-2 hover:bg-[var(--sp-hover)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <HelpCircle className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Atajos de Teclado
                    </span>
                    <kbd className="text-[9.5px] text-[var(--sp-muted)] font-mono shrink-0">?</kbd>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Editable Map Title */}
        {isEditingTitle ? (
          <input
            type="text"
            autoFocus
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleSubmit();
              if (e.key === 'Escape') {
                setTitleInput(mindMap.title);
                setIsEditingTitle(false);
              }
            }}
            className="w-44 lg:w-56 bg-[var(--sp-input)] border border-blue-500 rounded-md px-2 py-1 text-xs font-semibold text-[var(--sp-text)] outline-none"
          />
        ) : (
          <button
            type="button"
            title="Doble clic para cambiar el título del mapa"
            onDoubleClick={() => setIsEditingTitle(true)}
            className="max-w-[140px] lg:max-w-[210px] xl:max-w-[260px] truncate px-2 py-1 rounded-md text-xs font-bold text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-text"
          >
            {mindMap.title}
          </button>
        )}
      </div>

      {/* 2. Center Zone: Dark Editing Pill */}
      <div className="flex items-center gap-0.5 bg-[var(--chrome-bar)] text-white rounded-full px-1.5 py-1 shadow-xs shrink-0">
        <button
          type="button"
          title="Deshacer (Ctrl+Z)"
          disabled={!canUndo}
          onClick={onUndo}
          className="p-1.5 rounded-full hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="Rehacer (Ctrl+Y)"
          disabled={!canRedo}
          onClick={onRedo}
          className="p-1.5 rounded-full hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        {onOpenHistoryTimeline && (
          <button
            type="button"
            title="Línea de Tiempo del Historial (Ctrl+Shift+H)"
            onClick={onOpenHistoryTimeline}
            className="relative p-1.5 rounded-full text-indigo-300 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            {typeof historyCount === 'number' && historyCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 px-1 min-w-[14px] h-3.5 bg-indigo-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                {historyCount}
              </span>
            )}
          </button>
        )}

        <div className="w-px h-4 bg-white/15 mx-1" />

        <div className="relative shrink-0">
          <div className="flex items-center rounded-full bg-blue-600 text-white overflow-hidden">
            <button
              type="button"
              title="Agregar Nodo Hijo (Tab o Insert)"
              onClick={() => {
                onAddChild();
                closeAll();
              }}
              className="flex items-center gap-1 pl-2.5 pr-2 py-1 hover:bg-blue-500 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Hijo</span>
            </button>
            <div className="w-px h-4 bg-white/30" />
            <button
              type="button"
              title="Más tipos de nodo (Hijo, Hermano, Flotante)"
              aria-expanded={openPopover === 'addNode'}
              onClick={() => togglePopover('addNode')}
              className="px-1.5 py-1 hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-150 ${
                  openPopover === 'addNode' ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {openPopover === 'addNode' && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-[var(--sp-pop)] backdrop-blur-md text-[var(--sp-text)] rounded-2xl border border-[var(--sp-border)] shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  onAddChild();
                  closeAll();
                }}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold leading-tight">Nodo Hijo</span>
                    <span className="block text-[10px] text-[var(--sp-muted)] truncate">
                      Subrama del nodo activo
                    </span>
                  </span>
                </span>
                <kbd className="text-[10px] bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)] px-1.5 py-0.5 rounded font-mono shrink-0">
                  Tab
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  onAddSibling();
                  closeAll();
                }}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <FolderPlus className="w-3.5 h-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold leading-tight">Nodo Hermano</span>
                    <span className="block text-[10px] text-[var(--sp-muted)] truncate">
                      Mismo nivel jerárquico
                    </span>
                  </span>
                </span>
                <kbd className="text-[10px] bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)] px-1.5 py-0.5 rounded font-mono shrink-0">
                  Enter
                </kbd>
              </button>

              {onAddFreeNode && (
                <>
                  <div className="my-1 border-t border-[var(--sp-border)]" />
                  <button
                    type="button"
                    onClick={() => {
                      onAddFreeNode();
                      closeAll();
                    }}
                    className="w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <StickyNote className="w-3.5 h-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold leading-tight">
                          Nodo Flotante (Post-it)
                        </span>
                        <span className="block text-[10px] text-[var(--sp-muted)] truncate">
                          Libre en el lienzo, sin arista
                        </span>
                      </span>
                    </span>
                    <kbd className="text-[9.5px] bg-amber-100/80 dark:bg-amber-950/70 border border-amber-300/70 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-mono shrink-0">
                      Ctrl+Clic
                    </kbd>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          title="Eliminar Nodo Seleccionado (Supr / Delete)"
          disabled={!canDeleteSelected}
          onClick={onDeleteNode}
          className="p-1.5 rounded-full text-rose-300 hover:bg-rose-500/20 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="Plegar / Desplegar Rama (Espacio)"
          disabled={!canFoldSelected}
          onClick={onToggleFold}
          className="p-1.5 rounded-full text-slate-200 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          {selectedNode?.folded ? (
            <Maximize2 className="w-3.5 h-3.5" />
          ) : (
            <Minimize2 className="w-3.5 h-3.5" />
          )}
        </button>
        {onUnfoldOneLevel && (
          <button
            type="button"
            title="Desplegar +1 nivel progresivamente"
            onClick={onUnfoldOneLevel}
            className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold text-indigo-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            +1
          </button>
        )}
        {onFoldOneLevel && (
          <button
            type="button"
            title="Plegar −1 nivel progresivamente"
            onClick={onFoldOneLevel}
            className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold text-indigo-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            −1
          </button>
        )}

        <div className="w-px h-4 bg-white/15 mx-1" />

        {onOpenCommandPalette && (
          <button
            type="button"
            title="Paleta de Comandos Rápida (Ctrl+K / ⌘K)"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-1 px-2 py-1 rounded-full text-blue-300 hover:bg-white/10 font-semibold text-[11px] transition-colors cursor-pointer"
          >
            <Command className="w-3 h-3" />
            <span className="hidden sm:inline font-mono">⌘K</span>
          </button>
        )}
        <button
          type="button"
          title="Buscar y Filtrar (Ctrl+F)"
          onClick={onToggleFilterBar}
          className={`p-1.5 rounded-full transition-colors cursor-pointer ${
            isFilterBarOpen
              ? 'bg-blue-500 text-white'
              : 'text-slate-200 hover:bg-white/10'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
        </button>
        {onToggleSelectionMode && (
          <button
            type="button"
            title="Modo selección múltiple (arrastra para enmarcar o haz clic en nodos)"
            aria-pressed={isSelectionMode}
            onClick={onToggleSelectionMode}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isSelectionMode
                ? 'bg-blue-500 text-white'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 3. Right Zone: Auto-ordenar · Vista · Presentar · Exportar · Tema UI */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Auto-ordenar Split Button */}
        {onAutoArrange && (
          <div className="relative shrink-0">
            <div className="flex items-center rounded-lg overflow-hidden border border-blue-200/80 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/40">
              <button
                type="button"
                title="Auto-ordenar mapa (evita colisiones y solapamientos)"
                onClick={() => {
                  onAutoArrange('balanced');
                  closeAll();
                }}
                className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Auto-ordenar</span>
              </button>
              <button
                type="button"
                title="Opciones de densidad de auto-ordenamiento"
                onClick={() => togglePopover('autoArrange')}
                className="px-1 py-1.5 border-l border-blue-200/80 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 ${
                    openPopover === 'autoArrange' ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {openPopover === 'autoArrange' && (
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-[var(--sp-pop)] backdrop-blur-md rounded-2xl border border-[var(--sp-border)] shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-xs">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                  Auto-ordenar (Anti-colisión)
                </div>
                <button
                  type="button"
                  onClick={() => { onAutoArrange('balanced'); closeAll(); }}
                  className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[var(--sp-hover)] flex items-center justify-between text-[var(--sp-text)] cursor-pointer"
                >
                  <span className="font-semibold">Equilibrado</span>
                  <span className="text-[10px] text-[var(--sp-muted)]">Recomendado</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onAutoArrange('compact'); closeAll(); }}
                  className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[var(--sp-hover)] flex items-center justify-between text-[var(--sp-text)] cursor-pointer"
                >
                  <span>Compacto</span>
                  <span className="text-[10px] text-[var(--sp-muted)]">Más denso</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onAutoArrange('spacious'); closeAll(); }}
                  className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[var(--sp-hover)] flex items-center justify-between text-[var(--sp-text)] cursor-pointer"
                >
                  <span>Amplio</span>
                  <span className="text-[10px] text-[var(--sp-muted)]">Más aire</span>
                </button>
                <div className="my-1 border-t border-[var(--sp-border)]" />
                <button
                  type="button"
                  onClick={() => { onAutoArrange('fit'); closeAll(); }}
                  className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[var(--sp-hover)] flex items-center gap-2 text-blue-700 dark:text-blue-300 font-semibold cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Solo separar y centrar vista</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Vista (Global Visibility Dropdown) */}
        <div className="relative shrink-0">
          <button
            type="button"
            title="Visibilidad de elementos y modo enfoque (Ocultar/Mostrar imágenes, cuerpo, tags)"
            onClick={() => togglePopover('visibility')}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg font-semibold text-xs border transition-colors cursor-pointer ${
              openPopover === 'visibility'
                ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-900/50 dark:border-amber-700 dark:text-amber-200'
                : hasAnyHiddenGlobal
                ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
                : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
            }`}
          >
            {hasAnyHiddenGlobal ? (
              <EyeOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-[var(--sp-muted)]" />
            )}
            <span className="hidden lg:inline">Vista</span>
            <ChevronDown
              className={`w-3 h-3 text-[var(--sp-muted)] transition-transform duration-150 ${
                openPopover === 'visibility' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'visibility' && (
            <div className="absolute right-0 top-full mt-1.5 w-64 bg-[var(--sp-pop)] backdrop-blur-md rounded-2xl border border-[var(--sp-border)] shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-2.5 py-1.5 border-b border-[var(--sp-border)] mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                  Visibilidad Global (Modo Enfoque)
                </span>
              </div>
              {[
                { key: 'hideAllBodies' as const, label: 'Cuerpos / Explicación', Icon: FileText, color: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
                { key: 'hideAllImages' as const, label: 'Imágenes adjuntas', Icon: ImageIcon, color: 'text-purple-600', badge: 'bg-purple-100 text-purple-700' },
                { key: 'hideAllTags' as const, label: 'Etiquetas (#Tags)', Icon: Tag, color: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
                { key: 'hideAllIcons' as const, label: 'Iconos temáticos', Icon: Sparkles, color: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
                { key: 'hideAllLinks' as const, label: 'Insignias de enlace', Icon: Link, color: 'text-cyan-600', badge: 'bg-cyan-100 text-cyan-700' },
                { key: 'hideAllAttributes' as const, label: 'Atributos (clave=valor)', Icon: FileText, color: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
              ].map((item) => {
                const isHidden = Boolean(mindMap?.[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleGlobalVisibility?.(item.key)}
                    className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[var(--sp-hover)] flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[var(--sp-text)] font-medium">
                      <item.Icon className={`w-4 h-4 ${item.color}`} />
                      <span>{item.label}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isHidden ? 'bg-rose-100 text-rose-700' : item.badge
                      }`}
                    >
                      {isHidden ? 'Oculto' : 'Visible'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Presentar Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            title="Modos de Presentación (F5)"
            onClick={() => togglePopover('presentation')}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg font-semibold text-xs border border-purple-200/80 dark:border-purple-800/80 bg-purple-50/80 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100/80 dark:hover:bg-purple-900/50 transition-colors cursor-pointer"
          >
            <Presentation className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Presentar</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform duration-150 ${
                openPopover === 'presentation' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'presentation' && (
            <div className="absolute right-0 top-full mt-1.5 w-72 bg-[var(--sp-pop)] backdrop-blur-md rounded-2xl border border-[var(--sp-border)] shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-2.5 py-1.5 border-b border-[var(--sp-border)] mb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                  Tipos de Presentación
                </span>
                <span className="text-[9px] font-mono text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded-md font-semibold">
                  F5
                </span>
              </div>

              <button
                type="button"
                onClick={() => { closeAll(); onStartPresentation('classic'); }}
                className="w-full p-2 rounded-xl text-left hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-start gap-2.5 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Presentation className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-[var(--sp-text)]">Clásico</div>
                  <p className="text-[11px] text-[var(--sp-muted)] leading-tight mt-0.5">
                    Diapositivas paso a paso por nodos y notas
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { closeAll(); onStartPresentation('elaborate'); }}
                className="w-full p-2 rounded-xl text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-start gap-2.5 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Map className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-[var(--sp-text)]">Elaborado (Espacial Prezi)</div>
                  <p className="text-[11px] text-[var(--sp-muted)] leading-tight mt-0.5">
                    Lienzo libre, rotación de tarjetas y vuelo cinemático con zoom
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { closeAll(); onStartPresentation('dynamic'); }}
                className="w-full p-2 rounded-xl text-left hover:bg-pink-50 dark:hover:bg-pink-950/40 flex items-start gap-2.5 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-[var(--sp-text)]">Dinámico (Estilo Mindomo)</div>
                  <p className="text-[11px] text-[var(--sp-muted)] leading-tight mt-0.5">
                    Vuelo de cámara sobre el lienzo con editor de marcos y foco Spotlight
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Unified Export Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            title="Exportar mapa (PDF, Imagen HD, Markdown, .mm/HTML, Diapositivas)"
            onClick={() => togglePopover('export')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform duration-150 ${
                openPopover === 'export' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openPopover === 'export' && (
            <div className="absolute right-0 top-full mt-1.5 w-72 bg-[var(--sp-pop)] backdrop-blur-md rounded-2xl border border-[var(--sp-border)] shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <ExportMenuItems
                onOpenExportModal={onOpenExportModal}
                onOpenPdfModal={onOpenPdfModal}
                onOpenImageModal={onOpenImageModal}
                onOpenPresentationExportModal={onOpenPresentationExportModal}
                onItemSelect={closeAll}
              />
            </div>
          )}
        </div>

        {/* UI Theme Switcher */}
        {onCycleTheme && (
          <button
            type="button"
            onClick={onCycleTheme}
            title={`Tema de interfaz: ${uiTheme} (clic para cambiar)`}
            className="p-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            {uiTheme === 'claro' && <Sun className="w-3.5 h-3.5" />}
            {uiTheme === 'oscuro' && <Moon className="w-3.5 h-3.5" />}
            {uiTheme === 'sepia' && <Coffee className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </header>
  );
};
