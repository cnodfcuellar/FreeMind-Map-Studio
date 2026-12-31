import React from 'react';
import type { MindMap, MindNode, NodeAttribute, NodeAttributeType, NodeImageGroupPreset } from '../../../types/mindmap';
import { CollapsibleSection } from '../../atoms/CollapsibleSection';
import { ColorPicker } from '../../atoms/ColorPicker';
import { SliderInput } from '../../atoms/SliderInput';
import { Switch } from '../../atoms/Switch';
import { CompactTextToolbar } from '../../molecules/CompactTextToolbar';
import { FontFamilySelector } from '../../molecules/FontFamilySelector';
import { CompactTextShadowControl } from '../../molecules/CompactTextShadowControl';
import { ImagePositionCompass } from '../../molecules/ImagePositionCompass';
import { TagManager } from '../../molecules/TagManager';
import { VectorGalleryModal } from '../../Modals/VectorGalleryModal';
import { FontGalleryModal, type FontGalleryTarget } from '../../Modals/FontGalleryModal';
import { VECTOR_GALLERY } from '../../../utils/vectorGallery';
import { FONT_CATALOG } from '../../../utils/fonts';
import {
  MAX_NODE_IMAGES,
  COMPASS_LABELS,
  applyImagePreset,
  buildNodeImageUpdates,
  createNodeImageItem,
  getNodeImages,
  getOccupiedCompassMap,
  isCompassPosition,
} from '../../../utils/nodeImages';
import {
  Type,
  FileText,
  Image as ImageIcon,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Link as LinkIcon,
  Smile,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  FoldVertical,
  Maximize2,
  Minimize2,
  Table2,
  Plus,
  CheckSquare,
  Calendar,
  LocateFixed,
} from 'lucide-react';
import { collectMapTasks, formatDueDateShort } from '../../../utils/tasksUtils';

interface ContentTabProps {
  selectedNode: MindNode;
  mindMap?: MindMap;
  isBasicMode?: boolean;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  onOpenIconPackModal?: () => void;
  onOpenVectorGalleryModal?: (options?: { mode?: 'add' | 'replace'; slotIndex?: number }) => void;
  onOpenFontGalleryModal?: (target?: FontGalleryTarget) => void;
  onToggleTaskCompleted?: (nodeId: string) => void;
  onJumpToNode?: (nodeId: string) => void;
}

export const ContentTab: React.FC<ContentTabProps> = ({
  selectedNode,
  mindMap,
  isBasicMode = false,
  onUpdateNode,
  onOpenIconPackModal,
  onOpenVectorGalleryModal,
  onOpenFontGalleryModal,
  onToggleTaskCompleted,
  onJumpToNode,
}) => {
  const [sectionsOpen, setSectionsOpen] = React.useState<Record<string, boolean>>({
    title: true,
    body: false,
    image: false,
    metadata: false,
    attributes: false,
    tasks: false,
  });
  const [taskFilterTab, setTaskFilterTab] = React.useState<
    'all' | 'overdue' | 'today' | 'upcoming' | 'done'
  >('all');

  const [isVectorGalleryOpen, setIsVectorGalleryOpen] = React.useState(false);
  const [localGalleryMode, setLocalGalleryMode] = React.useState<'add' | 'replace'>('add');
  const [localFontGalleryTarget, setLocalFontGalleryTarget] = React.useState<FontGalleryTarget | null>(null);
  const [activeImageIdx, setActiveImageIdx] = React.useState(0);

  const nodeImages = getNodeImages(selectedNode);
  const safeActiveIdx = nodeImages.length > 0 ? Math.min(activeImageIdx, nodeImages.length - 1) : 0;
  const activeImage = nodeImages[safeActiveIdx];
  const imageLayoutMode = selectedNode.imageLayoutMode || 'grouped';
  const occupiedCompassMap = React.useMemo(
    () => (imageLayoutMode === 'per-slot' ? getOccupiedCompassMap(nodeImages) : undefined),
    [imageLayoutMode, nodeImages]
  );

  React.useEffect(() => {
    setActiveImageIdx(0);
  }, [selectedNode.id]);

  const openVectorGallery = (mode: 'add' | 'replace', slotIndex = safeActiveIdx) => {
    if (onOpenVectorGalleryModal) {
      onOpenVectorGalleryModal({ mode, slotIndex });
    } else {
      setLocalGalleryMode(mode);
      setIsVectorGalleryOpen(true);
    }
  };

  const handleSetSlotUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) {
      if (nodeImages.length === 0) return;
      const next = nodeImages.filter((_, idx) => idx !== safeActiveIdx);
      onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
      setActiveImageIdx(Math.max(0, safeActiveIdx - 1));
      return;
    }
    if (nodeImages.length === 0) {
      onUpdateNode(
        selectedNode.id,
        buildNodeImageUpdates([createNodeImageItem(trimmed, { position: 'top' })], {
          imagePosition: selectedNode.imagePosition || 'top',
        })
      );
      return;
    }
    const next = nodeImages.map((img, idx) => (idx === safeActiveIdx ? { ...img, url: trimmed } : img));
    onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
  };

  const handleAddOrReplaceImage = (url: string, mode: 'add' | 'replace' = 'add') => {
    if (mode === 'replace' && nodeImages.length > 0) {
      const next = nodeImages.map((img, idx) => (idx === safeActiveIdx ? { ...img, url } : img));
      onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
      return;
    }
    if (nodeImages.length >= MAX_NODE_IMAGES) {
      const next = nodeImages.map((img, idx) => (idx === safeActiveIdx ? { ...img, url } : img));
      onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
      return;
    }
    const next = [
      ...nodeImages,
      createNodeImageItem(url, {
        position: isCompassPosition(selectedNode.imagePosition) ? selectedNode.imagePosition : 'top',
      }),
    ];
    onUpdateNode(
      selectedNode.id,
      buildNodeImageUpdates(next, { imagePosition: selectedNode.imagePosition || 'top' })
    );
    setActiveImageIdx(next.length - 1);
  };

  const handleRemoveSlot = (idxToRemove: number) => {
    const next = nodeImages.filter((_, idx) => idx !== idxToRemove);
    onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
    setActiveImageIdx(Math.max(0, Math.min(safeActiveIdx, next.length - 1)));
  };

  const handleMoveSlot = (dir: -1 | 1) => {
    const targetIdx = safeActiveIdx + dir;
    if (targetIdx < 0 || targetIdx >= nodeImages.length) return;
    const next = [...nodeImages];
    const [moved] = next.splice(safeActiveIdx, 1);
    next.splice(targetIdx, 0, moved);
    onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
    setActiveImageIdx(targetIdx);
  };

  const toggleSection = (s: string) => {
    setSectionsOpen((prev) => ({ ...prev, [s]: !prev[s] }));
  };

  const handleExpandAll = (expand: boolean) => {
    setSectionsOpen({
      title: expand,
      body: expand,
      image: expand,
      metadata: expand,
      attributes: expand,
      tasks: expand,
    });
  };

  const tasksSummary = React.useMemo(
    () => (mindMap ? collectMapTasks(mindMap) : null),
    [mindMap]
  );
  const filteredTasks = React.useMemo(() => {
    if (!tasksSummary) return [];
    if (taskFilterTab === 'all') return tasksSummary.tasks;
    return tasksSummary.tasks.filter((t) => t.status === taskFilterTab);
  }, [tasksSummary, taskFilterTab]);

  const nodeAttributes: NodeAttribute[] = selectedNode.attributes || [];
  const internalLinkTargets = React.useMemo(() => {
    if (!mindMap) return [];
    return Object.values(mindMap.nodes)
      .filter((n) => n.id !== selectedNode.id)
      .map((n) => ({ id: n.id, text: (n.text || 'Nodo').replace(/\n/g, ' ').slice(0, 40) }));
  }, [mindMap, selectedNode.id]);

  return (
    <div className="space-y-3.5">
      {/* Barra superior de plegar / desplegar */}
      <div className="flex items-center justify-between pb-0.5">
        <span className="text-[10.5px] font-bold text-[var(--sp-muted)] uppercase tracking-wider">
          Secciones de Contenido
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleExpandAll(true)}
            className="text-[10.5px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold hover:underline cursor-pointer"
          >
            Desplegar todo
          </button>
          <span className="text-[var(--sp-border)] text-[10px]">|</span>
          <button
            type="button"
            onClick={() => handleExpandAll(false)}
            className="text-[10.5px] text-[var(--sp-muted)] hover:text-[var(--sp-text)] font-medium hover:underline cursor-pointer"
          >
            Plegar todo
          </button>
        </div>
      </div>

      {/* 1. Título del Nodo */}
      <CollapsibleSection
        title="Título del Nodo"
        subtitle="Texto principal y tipografía"
        isOpen={sectionsOpen.title}
        onToggle={() => toggleSection('title')}
        icon={<Type className="w-3.5 h-3.5" />}
        badge={
          <div className="flex items-center gap-1.5">
            {selectedNode.textColor && (
              <span
                className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
                style={{ backgroundColor: selectedNode.textColor }}
                title={`Color: ${selectedNode.textColor}`}
              />
            )}
            <span className="text-[10px] font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
              {selectedNode.fontSize || 14}px
            </span>
          </div>
        }
      >
        <textarea
          value={selectedNode.text}
          onChange={(e) => onUpdateNode(selectedNode.id, { text: e.target.value })}
          rows={2}
          className="w-full bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg p-2 text-xs font-medium text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 resize-y shadow-2xs"
          placeholder="Escribe el título..."
        />

        <div className="space-y-2.5 pt-1.5 border-t border-slate-200/80">
          <CompactTextToolbar
            bold={selectedNode.bold}
            italic={selectedNode.italic}
            align={selectedNode.textAlign || 'left'}
            fontSize={selectedNode.fontSize || 14}
            defaultFontSize={14}
            minFontSize={10}
            maxFontSize={36}
            onToggleBold={() => onUpdateNode(selectedNode.id, { bold: !selectedNode.bold })}
            onToggleItalic={() => onUpdateNode(selectedNode.id, { italic: !selectedNode.italic })}
            onChangeAlign={(align) => onUpdateNode(selectedNode.id, { textAlign: align })}
            onChangeFontSize={(s) => onUpdateNode(selectedNode.id, { fontSize: s })}
          />

          <FontFamilySelector
            label="Tipografía del Título"
            value={selectedNode.fontFamily}
            onChange={(fontFamily) => onUpdateNode(selectedNode.id, { fontFamily })}
          />

          <button
            type="button"
            onClick={() => {
              if (onOpenFontGalleryModal) onOpenFontGalleryModal('title');
              else setLocalFontGalleryTarget('title');
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
          >
            <Type className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Explorar Catálogo de Tipografías ({FONT_CATALOG.length})</span>
          </button>

          <ColorPicker
            label="Color del Título"
            value={selectedNode.textColor}
            onChange={(c) => onUpdateNode(selectedNode.id, { textColor: c })}
            onClear={() => onUpdateNode(selectedNode.id, { textColor: undefined })}
          />

          {/* Sombra de Texto Compacta */}
          <CompactTextShadowControl
            enabled={!!selectedNode.textShadow}
            preset={selectedNode.textShadowPreset || 'soft'}
            blur={selectedNode.textShadowBlur}
            color={selectedNode.textShadowColor}
            applyToBody={!!selectedNode.applyTextShadowToBody}
            onUpdate={(updates) => onUpdateNode(selectedNode.id, updates)}
          />
        </div>
      </CollapsibleSection>

      {/* 2. Cuerpo / Subtexto */}
      <CollapsibleSection
        title="Cuerpo / Subtexto"
        subtitle="Descripción adicional del nodo"
        isOpen={sectionsOpen.body}
        onToggle={() => toggleSection('body')}
        icon={<FileText className="w-3.5 h-3.5" />}
        action={
          selectedNode.body ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateNode(selectedNode.id, { bodyCollapsed: !selectedNode.bodyCollapsed });
                }}
                title={selectedNode.bodyCollapsed ? 'Desplegar detalle en el nodo' : 'Colapsar detalle en el nodo'}
                className={`p-1 rounded-md transition-colors cursor-pointer ${
                  selectedNode.bodyCollapsed
                    ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                <FoldVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateNode(selectedNode.id, { hideBody: !selectedNode.hideBody });
                }}
                title={selectedNode.hideBody ? 'Mostrar cuerpo en el lienzo' : 'Ocultar cuerpo en el lienzo'}
                className={`p-1 rounded-md transition-colors cursor-pointer ${
                  selectedNode.hideBody
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {selectedNode.hideBody ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          ) : undefined
        }
        badge={
          selectedNode.body ? (
            <div className="flex items-center gap-1.5">
              {selectedNode.bodyColor && (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shadow-2xs inline-block"
                  style={{ backgroundColor: selectedNode.bodyColor }}
                  title={`Color: ${selectedNode.bodyColor}`}
                />
              )}
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                selectedNode.hideBody ? 'text-amber-700 bg-amber-100' : 'text-emerald-700 bg-emerald-100'
              }`}>
                {selectedNode.hideBody ? 'Oculto' : 'Activo'}
              </span>
            </div>
          ) : undefined
        }
      >
        <textarea
          value={selectedNode.body || ''}
          onChange={(e) => onUpdateNode(selectedNode.id, { body: e.target.value || undefined })}
          rows={3}
          className="w-full bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg p-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 resize-y shadow-2xs"
          placeholder="Escribe detalles o párrafos explicativos..."
        />

        {selectedNode.body && (
          <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
            <CompactTextToolbar
              bold={selectedNode.bodyBold}
              italic={selectedNode.bodyItalic}
              align={selectedNode.bodyAlign || 'left'}
              fontSize={selectedNode.bodyFontSize || 12}
              defaultFontSize={12}
              minFontSize={9}
              maxFontSize={24}
              onToggleBold={() => onUpdateNode(selectedNode.id, { bodyBold: !selectedNode.bodyBold })}
              onToggleItalic={() => onUpdateNode(selectedNode.id, { bodyItalic: !selectedNode.bodyItalic })}
              onChangeAlign={(align) => onUpdateNode(selectedNode.id, { bodyAlign: align })}
              onChangeFontSize={(s) => onUpdateNode(selectedNode.id, { bodyFontSize: s })}
            />

            <FontFamilySelector
              label="Tipografía del Cuerpo"
              value={selectedNode.bodyFontFamily}
              onChange={(bodyFontFamily) => onUpdateNode(selectedNode.id, { bodyFontFamily })}
            />

            <button
              type="button"
              onClick={() => {
                if (onOpenFontGalleryModal) onOpenFontGalleryModal('body');
                else setLocalFontGalleryTarget('body');
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              <Type className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Explorar Catálogo de Tipografías ({FONT_CATALOG.length})</span>
            </button>

            <ColorPicker
              label="Color del Cuerpo"
              value={selectedNode.bodyColor}
              onChange={(c) => onUpdateNode(selectedNode.id, { bodyColor: c })}
              onClear={() => onUpdateNode(selectedNode.id, { bodyColor: undefined })}
            />
          </div>
        )}
      </CollapsibleSection>

      {/* 3. Imagen de Contenido (hasta 4 ranuras + brújula de 8 posiciones) */}
      <CollapsibleSection
        title="Imagen Adjunta"
        subtitle={`Hasta ${MAX_NODE_IMAGES} ilustraciones por nodo`}
        isOpen={sectionsOpen.image}
        onToggle={() => toggleSection('image')}
        icon={<ImageIcon className="w-3.5 h-3.5" />}
        action={
          nodeImages.length > 0 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateNode(selectedNode.id, { hideImage: !selectedNode.hideImage });
              }}
              title={selectedNode.hideImage ? 'Mostrar imágenes en el lienzo' : 'Ocultar imágenes en el lienzo'}
              className={`p-1 rounded-md transition-colors cursor-pointer ${
                selectedNode.hideImage
                  ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              {selectedNode.hideImage ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          ) : undefined
        }
        badge={
          nodeImages.length > 0 ? (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              selectedNode.hideImage ? 'text-amber-700 bg-amber-100' : 'text-blue-700 bg-blue-100'
            }`}>
              {selectedNode.hideImage ? 'Ocultas' : `${nodeImages.length}/${MAX_NODE_IMAGES}`}
            </span>
          ) : undefined
        }
      >
        <div className="space-y-2.5">
          {/* Tira de 4 ranuras */}
          {nodeImages.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[var(--sp-muted)] uppercase tracking-wider">
                  Ranuras del nodo ({nodeImages.length}/{MAX_NODE_IMAGES})
                </span>
                {nodeImages.length >= 2 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safeActiveIdx === 0}
                      onClick={() => handleMoveSlot(-1)}
                      title="Mover ranura a la izquierda"
                      className="px-1.5 py-0.5 rounded border border-[var(--sp-border)] bg-[var(--sp-input)] text-[10px] font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-hover)] disabled:opacity-40 cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={safeActiveIdx >= nodeImages.length - 1}
                      onClick={() => handleMoveSlot(1)}
                      title="Mover ranura a la derecha"
                      className="px-1.5 py-0.5 rounded border border-[var(--sp-border)] bg-[var(--sp-input)] text-[10px] font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-hover)] disabled:opacity-40 cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {nodeImages.map((img, idx) => {
                  const isActive = idx === safeActiveIdx;
                  const slotPos = isCompassPosition(img.position) ? img.position : 'top';
                  return (
                    <div
                      key={img.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveImageIdx(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveImageIdx(idx);
                        }
                      }}
                      className={`relative rounded-lg border p-1 flex flex-col items-center gap-0.5 cursor-pointer transition-all bg-white dark:bg-slate-900 ${
                        isActive
                          ? 'border-blue-600 ring-2 ring-blue-500/25'
                          : 'border-[var(--sp-border)] hover:border-blue-400'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 px-1 rounded text-[8.5px] font-bold leading-tight ${
                          isActive ? 'bg-blue-600 text-white' : 'bg-slate-800/85 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSlot(idx);
                        }}
                        title={`Quitar imagen #${idx + 1}`}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-white dark:bg-slate-800 border border-[var(--sp-border)] text-slate-500 hover:text-red-600 hover:border-red-300 text-[10px] font-bold flex items-center justify-center cursor-pointer shadow-2xs"
                      >
                        ×
                      </button>
                      <div className="w-full h-9 flex items-center justify-center overflow-hidden pt-1">
                        <img src={img.url} alt="" className="max-w-full max-h-full object-contain pointer-events-none" />
                      </div>
                      {imageLayoutMode === 'per-slot' && (
                        <span className="text-[8px] font-bold text-blue-700 dark:text-blue-300 truncate max-w-full">
                          {COMPASS_LABELS[slotPos].symbol} {COMPASS_LABELS[slotPos].short}
                        </span>
                      )}
                    </div>
                  );
                })}

                {nodeImages.length < MAX_NODE_IMAGES && (
                  <button
                    type="button"
                    onClick={() => openVectorGallery('add', safeActiveIdx)}
                    title={`Añadir imagen #${nodeImages.length + 1}`}
                    className="rounded-lg border border-dashed border-blue-400/70 bg-blue-50/40 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/60 flex flex-col items-center justify-center gap-0.5 min-h-[54px] text-blue-600 dark:text-blue-400 cursor-pointer transition-colors"
                  >
                    <span className="text-sm font-bold leading-none">+</span>
                    <span className="text-[8.5px] font-bold">#{nodeImages.length + 1}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Input URL + subir archivo local + eliminar ranura activa */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder={
                activeImage
                  ? `URL ranura #${safeActiveIdx + 1} (https://...)`
                  : 'URL de la imagen (https://...)'
              }
              value={activeImage?.url || ''}
              onChange={(e) => handleSetSlotUrl(e.target.value)}
              className="flex-1 min-w-0 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg p-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 shadow-2xs"
            />
            <label
              title={
                nodeImages.length < MAX_NODE_IMAGES
                  ? 'Subir imagen local (se añade como nueva ranura)'
                  : `Reemplazar ranura #${safeActiveIdx + 1} con archivo local`
              }
              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors border border-blue-200/80 shrink-0 cursor-pointer shadow-2xs flex items-center justify-center"
            >
              <Upload className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const result = ev.target?.result as string;
                      if (result) {
                        handleAddOrReplaceImage(
                          result,
                          nodeImages.length < MAX_NODE_IMAGES ? 'add' : 'replace'
                        );
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                  e.target.value = '';
                }}
              />
            </label>

            {nodeImages.length > 0 && (
              <button
                type="button"
                onClick={() => handleRemoveSlot(safeActiveIdx)}
                title={`Eliminar imagen #${safeActiveIdx + 1}`}
                className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors border border-red-200/80 shrink-0 cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              openVectorGallery(nodeImages.length < MAX_NODE_IMAGES ? 'add' : 'replace', safeActiveIdx)
            }
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
          >
            <ImageIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>
              Abrir Galería Vectorial ({VECTOR_GALLERY.length})
              {nodeImages.length > 0
                ? nodeImages.length < MAX_NODE_IMAGES
                  ? ` · + #${nodeImages.length + 1}`
                  : ` · Reemp. #${safeActiveIdx + 1}`
                : ''}
            </span>
          </button>

          {!onOpenVectorGalleryModal && (
            <VectorGalleryModal
              isOpen={isVectorGalleryOpen}
              onClose={() => setIsVectorGalleryOpen(false)}
              currentImageCount={nodeImages.length}
              activeSlotIndex={safeActiveIdx}
              initialMode={localGalleryMode}
              onSelect={(dataUri, mode) => handleAddOrReplaceImage(dataUri, mode)}
            />
          )}

          {nodeImages.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--sp-border)]">
              {/* Switch Agrupado / Por ranura + 5 presets (visible con 2-4 imágenes) */}
              {nodeImages.length >= 2 && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[var(--sp-bg2)] border border-[var(--sp-border)]">
                    <button
                      type="button"
                      onClick={() => {
                        const isPerSlotPreset =
                          selectedNode.imageGroupPreset === 'stickers' ||
                          selectedNode.imageGroupPreset === 'sides' ||
                          selectedNode.imageGroupPreset === 'cross';
                        const cleaned = nodeImages.map(({ rotation: _rotation, ...rest }) => rest);
                        onUpdateNode(
                          selectedNode.id,
                          buildNodeImageUpdates(cleaned, {
                            imageLayoutMode: 'grouped',
                            imageGroupPreset: isPerSlotPreset ? 'row' : selectedNode.imageGroupPreset || 'row',
                          })
                        );
                      }}
                      className={`py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        imageLayoutMode === 'grouped'
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                      }`}
                    >
                      Agrupado (Presets)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNode(selectedNode.id, { imageLayoutMode: 'per-slot' })
                      }
                      className={`py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        imageLayoutMode === 'per-slot'
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                      }`}
                    >
                      Por ranura (8 pos.)
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {([
                      { id: 'row', label: 'Fila' },
                      { id: 'column', label: 'Columna' },
                      { id: 'grid-2x2', label: '2×2' },
                      { id: 'hero', label: 'Hero' },
                      { id: 'bento', label: 'Bento' },
                      { id: 'stack', label: 'Pila' },
                      { id: 'collage', label: 'Collage' },
                      { id: 'fan', label: 'Abanico' },
                      { id: 'arc', label: 'Arco' },
                      { id: 'sides', label: 'Lados' },
                      { id: 'cross', label: 'Cruz' },
                      { id: 'stickers', label: 'Stickers' },
                    ] as { id: NodeImageGroupPreset; label: string }[]).map((p) => {
                      const active = selectedNode.imageGroupPreset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            onUpdateNode(selectedNode.id, applyImagePreset(nodeImages, p.id))
                          }
                          className={`py-1 px-1 rounded-md border text-[9.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-[var(--sp-input)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Brújula 3x3 de 8 posiciones */}
              <ImagePositionCompass
                label={
                  imageLayoutMode === 'per-slot'
                    ? `Posición de la ranura #${safeActiveIdx + 1}`
                    : 'Posición del bloque (8 pos.)'
                }
                value={
                  imageLayoutMode === 'per-slot'
                    ? isCompassPosition(activeImage?.position)
                      ? activeImage.position
                      : 'top'
                    : isCompassPosition(selectedNode.imagePosition)
                    ? selectedNode.imagePosition
                    : 'top'
                }
                occupiedMap={occupiedCompassMap}
                onChange={(pos) => {
                  if (imageLayoutMode === 'per-slot') {
                    const next = nodeImages.map((img, idx) =>
                      idx === safeActiveIdx ? { ...img, position: pos } : img
                    );
                    onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
                  } else {
                    onUpdateNode(selectedNode.id, { imagePosition: pos });
                  }
                }}
              />

              {/* Opciones legacy compactas solo en modo agrupado */}
              {imageLayoutMode === 'grouped' && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateNode(selectedNode.id, { imagePosition: 'between' })}
                    className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
                      selectedNode.imagePosition === 'between'
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                    }`}
                  >
                    <FoldVertical className="w-3 h-3" />
                    <span>Entre texto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateNode(selectedNode.id, { imagePosition: 'fit' })}
                    className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
                      selectedNode.imagePosition === 'fit'
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                    }`}
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Ajustar</span>
                  </button>
                </div>
              )}

              {/* Ancho y rotación */}
              {imageLayoutMode === 'per-slot' && activeImage ? (
                <>
                  <SliderInput
                    label={`Tamaño (#${safeActiveIdx + 1})`}
                    value={activeImage.width || 60}
                    min={28}
                    max={240}
                    step={4}
                    unit="px"
                    onChange={(w) => {
                      const next = nodeImages.map((img, idx) =>
                        idx === safeActiveIdx ? { ...img, width: w } : img
                      );
                      onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
                    }}
                  />
                  <SliderInput
                    label={`Rotación (#${safeActiveIdx + 1})`}
                    value={activeImage.rotation || 0}
                    min={-45}
                    max={45}
                    step={1}
                    unit="°"
                    onChange={(rot) => {
                      const next = nodeImages.map((img, idx) =>
                        idx === safeActiveIdx ? { ...img, rotation: rot } : img
                      );
                      onUpdateNode(selectedNode.id, buildNodeImageUpdates(next));
                    }}
                  />
                </>
              ) : (
                <SliderInput
                  label={nodeImages.length > 1 ? 'Ancho del bloque' : 'Ancho de imagen'}
                  value={selectedNode.imageWidth || 140}
                  min={60}
                  max={500}
                  step={10}
                  unit="px"
                  onChange={(w) => onUpdateNode(selectedNode.id, { imageWidth: w })}
                />
              )}

              {/* Subpanel Sombra de Imagen */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-2.5 space-y-2.5">
                  <Switch
                    label="Sombra en Imagen"
                    description="Relieve de marco fotográfico flotante"
                    checked={!!selectedNode.imageShadow}
                    onChange={(enabled) =>
                      onUpdateNode(selectedNode.id, {
                        imageShadow: enabled,
                        imageShadowPreset: enabled ? (selectedNode.imageShadowPreset || 'soft') : undefined,
                      })
                    }
                  />

                  {selectedNode.imageShadow && (
                    <div className="space-y-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/80">
                      {/* Selector de Presets */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Preset de Sombra
                        </span>
                        <div className="grid grid-cols-4 gap-1">
                          {([
                            { id: 'soft', label: 'Suave' },
                            { id: 'medium', label: 'Media' },
                            { id: 'deep', label: '3D' },
                            { id: 'glow', label: 'Glow' },
                          ] as const).map((p) => {
                            const active = (selectedNode.imageShadowPreset || 'soft') === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() =>
                                  onUpdateNode(selectedNode.id, {
                                    imageShadowPreset: p.id,
                                  })
                                }
                                className={`px-1.5 py-1 text-[10.5px] rounded-lg font-medium transition-all cursor-pointer ${
                                  active
                                    ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                }`}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Slider de Desenfoque */}
                      <SliderInput
                        label="Desenfoque (Blur)"
                        value={
                          selectedNode.imageShadowBlur ??
                          (selectedNode.imageShadowPreset === 'glow'
                            ? 12
                            : selectedNode.imageShadowPreset === 'deep'
                            ? 14
                            : selectedNode.imageShadowPreset === 'medium'
                            ? 8
                            : 4)
                        }
                        min={2}
                        max={24}
                        unit="px"
                        onChange={(b) => onUpdateNode(selectedNode.id, { imageShadowBlur: b })}
                        onReset={() => onUpdateNode(selectedNode.id, { imageShadowBlur: undefined })}
                      />

                      {/* Color de Sombra */}
                      <ColorPicker
                        label="Color de la Sombra"
                        value={selectedNode.imageShadowColor || (selectedNode.imageShadowPreset === 'glow' ? '#38bdf8' : 'rgba(0,0,0,0.35)')}
                        onChange={(c) => onUpdateNode(selectedNode.id, { imageShadowColor: c })}
                        onClear={() => onUpdateNode(selectedNode.id, { imageShadowColor: undefined })}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* 4. Metadatos (Tags, Enlace, Progreso, Iconos) */}
      <CollapsibleSection
        title="Metadatos y Visibilidad"
        subtitle="Tags, enlace, progreso e iconos"
        isOpen={sectionsOpen.metadata}
        onToggle={() => toggleSection('metadata')}
        icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
      >
        <div className="space-y-3">
          {/* Tags */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">Etiquetas (Tags)</span>
              {selectedNode.tags && selectedNode.tags.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateNode(selectedNode.id, { hideTags: !selectedNode.hideTags })}
                  title={selectedNode.hideTags ? 'Mostrar etiquetas en nodo' : 'Ocultar etiquetas en nodo'}
                  className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    selectedNode.hideTags ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {selectedNode.hideTags ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{selectedNode.hideTags ? 'Oculto' : 'Visible'}</span>
                </button>
              )}
            </div>
            <TagManager
              tags={selectedNode.tags}
              onAddTag={(tag) => onUpdateNode(selectedNode.id, { tags: [...(selectedNode.tags || []), tag] })}
              onRemoveTag={(tag) =>
                onUpdateNode(selectedNode.id, {
                  tags: (selectedNode.tags || []).filter((t) => t !== tag),
                })
              }
            />
          </div>

          {/* Enlace */}
          <div className="space-y-1 pt-2 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">Enlace Web</span>
              {selectedNode.link && (
                <button
                  type="button"
                  onClick={() => onUpdateNode(selectedNode.id, { hideLink: !selectedNode.hideLink })}
                  title={selectedNode.hideLink ? 'Mostrar enlace en nodo' : 'Ocultar enlace en nodo'}
                  className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    selectedNode.hideLink ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {selectedNode.hideLink ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{selectedNode.hideLink ? 'Oculto' : 'Visible'}</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <LinkIcon className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="https://..., #nodeId o map:id#nodeId"
                value={selectedNode.link || ''}
                onChange={(e) => onUpdateNode(selectedNode.id, { link: e.target.value || undefined })}
                className="flex-1 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 shadow-2xs"
              />
            </div>
            {internalLinkTargets.length > 0 && (
              <select
                aria-label="Enlazar a nodo interno"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    onUpdateNode(selectedNode.id, { link: `#${e.target.value}` });
                  }
                }}
                className="w-full bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg px-2 py-1 text-[11px] text-[var(--sp-muted)] outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="">Enlazar a nodo interno...</option>
                {internalLinkTargets.map((target) => (
                  <option key={target.id} value={target.id}>
                    #{target.id} — {target.text}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Modo Minimizar nodo (v3.3 #17) */}
          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-[var(--sp-text)] flex items-center gap-1">
                {selectedNode.minimized ? (
                  <Minimize2 className="w-3 h-3 text-indigo-500" />
                ) : (
                  <Maximize2 className="w-3 h-3 text-slate-400" />
                )}
                Minimizar nodo (tooltip)
              </span>
              <span className="text-[9.5px] text-[var(--sp-muted)] block">
                Trunca el título y muestra el detalle al pasar el cursor
              </span>
            </div>
            <Switch
              checked={Boolean(selectedNode.minimized)}
              onChange={(val) => onUpdateNode(selectedNode.id, { minimized: val })}
            />
          </div>

          {/* Progreso */}
          <div className="pt-2 border-t border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">Barra de Progreso</span>
              {selectedNode.progress !== undefined && (
                <button
                  type="button"
                  onClick={() => onUpdateNode(selectedNode.id, { hideProgress: !selectedNode.hideProgress })}
                  title={selectedNode.hideProgress ? 'Mostrar progreso en nodo' : 'Ocultar progreso en nodo'}
                  className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    selectedNode.hideProgress ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {selectedNode.hideProgress ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{selectedNode.hideProgress ? 'Oculto' : 'Visible'}</span>
                </button>
              )}
            </div>
            <SliderInput
              label="Porcentaje"
              value={selectedNode.progress || 0}
              min={0}
              max={100}
              step={5}
              unit="%"
              badge={selectedNode.progress !== undefined ? `${selectedNode.progress}%` : 'Sin asignar'}
              onChange={(p) =>
                onUpdateNode(selectedNode.id, {
                  progress: p,
                  taskCompleted: p === 100,
                })
              }
              onReset={() =>
                onUpdateNode(selectedNode.id, {
                  progress: undefined,
                  taskCompleted: undefined,
                })
              }
            />
          </div>

          {/* Fecha límite / Tarea (v3.4 #14) */}
          <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                Fecha límite (Tarea)
              </span>
              {selectedNode.dueDate && (
                <button
                  type="button"
                  onClick={() => onUpdateNode(selectedNode.id, { dueDate: undefined })}
                  className="text-[10px] text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label="Fecha límite del nodo"
                value={selectedNode.dueDate || ''}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, { dueDate: e.target.value || undefined })
                }
                className="flex-1 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-lg px-2 py-1 text-xs text-[var(--sp-text)] outline-none focus:border-blue-500"
              />
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--sp-text)] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={Boolean(selectedNode.taskCompleted || selectedNode.progress === 100)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onUpdateNode(selectedNode.id, {
                      taskCompleted: checked,
                      progress: checked ? 100 : 0,
                    });
                  }}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Completada</span>
              </label>
            </div>
          </div>

          {/* Iconos Activos y Visibilidad */}
          {selectedNode.icons && selectedNode.icons.length > 0 && (
            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">
                Iconos ({selectedNode.icons.length})
              </span>
              <button
                type="button"
                onClick={() => onUpdateNode(selectedNode.id, { hideIcons: !selectedNode.hideIcons })}
                title={selectedNode.hideIcons ? 'Mostrar iconos en nodo' : 'Ocultar iconos en nodo'}
                className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                  selectedNode.hideIcons ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {selectedNode.hideIcons ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{selectedNode.hideIcons ? 'Ocultos' : 'Visibles'}</span>
              </button>
            </div>
          )}

          {/* Icon Pack Modal Trigger */}
          {onOpenIconPackModal && (
            <div className="pt-2 border-t border-slate-200/80">
              <button
                type="button"
                onClick={onOpenIconPackModal}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-blue-200/80 shadow-2xs"
              >
                <Smile className="w-4 h-4" />
                <span>Abrir Galería de Iconos</span>
              </button>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* 5. Atributos estructurados clave = valor (v3.3 #10, oculto en modo Básico) */}
      {!isBasicMode && (
        <CollapsibleSection
          title="Atributos (Clave = Valor)"
          subtitle="Datos estructurados e importación .mm"
          isOpen={sectionsOpen.attributes}
          onToggle={() => toggleSection('attributes')}
          icon={<Table2 className="w-3.5 h-3.5" />}
          action={
            nodeAttributes.length > 0 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateNode(selectedNode.id, { hideAttributes: !selectedNode.hideAttributes });
                }}
                title={selectedNode.hideAttributes ? 'Mostrar atributos en lienzo' : 'Ocultar atributos en lienzo'}
                className={`p-1 rounded-md transition-colors cursor-pointer ${
                  selectedNode.hideAttributes
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {selectedNode.hideAttributes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            ) : undefined
          }
          badge={
            nodeAttributes.length > 0 ? (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                {nodeAttributes.length}
              </span>
            ) : undefined
          }
        >
          <div className="space-y-2">
            {nodeAttributes.map((attr, idx) => (
              <div
                key={attr.id}
                className="p-2 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] space-y-1.5"
              >
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    placeholder="Clave"
                    value={attr.key}
                    onChange={(e) => {
                      const next = nodeAttributes.map((a) =>
                        a.id === attr.id ? { ...a, key: e.target.value } : a
                      );
                      onUpdateNode(selectedNode.id, { attributes: next });
                    }}
                    className="w-24 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded px-1.5 py-1 text-[11px] font-semibold text-[var(--sp-text)] outline-none focus:border-blue-500"
                  />
                  <span className="text-[var(--sp-muted)] text-[10px] font-bold">=</span>
                  <input
                    type={attr.type === 'number' ? 'number' : attr.type === 'date' ? 'date' : 'text'}
                    placeholder="Valor"
                    value={attr.value}
                    onChange={(e) => {
                      const next = nodeAttributes.map((a) =>
                        a.id === attr.id ? { ...a, value: e.target.value } : a
                      );
                      onUpdateNode(selectedNode.id, { attributes: next });
                    }}
                    className="flex-1 min-w-0 bg-[var(--sp-input)] border border-[var(--sp-border)] rounded px-1.5 py-1 text-[11px] text-[var(--sp-text)] outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  <select
                    aria-label={`Tipo de atributo ${attr.key || idx + 1}`}
                    value={attr.type || 'text'}
                    onChange={(e) => {
                      const next = nodeAttributes.map((a) =>
                        a.id === attr.id ? { ...a, type: e.target.value as NodeAttributeType } : a
                      );
                      onUpdateNode(selectedNode.id, { attributes: next });
                    }}
                    className="bg-[var(--sp-input)] border border-[var(--sp-border)] rounded px-1.5 py-0.5 text-[10px] text-[var(--sp-muted)] outline-none"
                  >
                    <option value="text">Texto</option>
                    <option value="number">Número</option>
                    <option value="date">Fecha</option>
                    <option value="link">Enlace</option>
                  </select>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      title="Subir atributo"
                      onClick={() => {
                        const next = [...nodeAttributes];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        onUpdateNode(selectedNode.id, { attributes: next });
                      }}
                      className="p-0.5 text-[var(--sp-muted)] hover:text-[var(--sp-text)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === nodeAttributes.length - 1}
                      title="Bajar atributo"
                      onClick={() => {
                        const next = [...nodeAttributes];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        onUpdateNode(selectedNode.id, { attributes: next });
                      }}
                      className="p-0.5 text-[var(--sp-muted)] hover:text-[var(--sp-text)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Eliminar atributo"
                      onClick={() => {
                        const next = nodeAttributes.filter((a) => a.id !== attr.id);
                        onUpdateNode(selectedNode.id, {
                          attributes: next.length > 0 ? next : undefined,
                        });
                      }}
                      className="p-0.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const newAttr: NodeAttribute = {
                  id: `attr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                  key: '',
                  value: '',
                  type: 'text',
                };
                onUpdateNode(selectedNode.id, {
                  attributes: [...nodeAttributes, newAttr],
                });
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl border border-dashed border-indigo-400/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Añadir atributo
            </button>
          </div>
        </CollapsibleSection>
      )}

      {/* 6. Tareas del Mapa (subpanel consolidado, v3.4 #14 / Fase 5.4.3) */}
      {tasksSummary && (
        <CollapsibleSection
          title="Tareas del Mapa"
          subtitle="Fechas límite y progreso global"
          isOpen={sectionsOpen.tasks}
          onToggle={() => toggleSection('tasks')}
          icon={<CheckSquare className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
          badge={
            tasksSummary.stats.overdue > 0 ? (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-600 text-white">
                {tasksSummary.stats.overdue}
              </span>
            ) : tasksSummary.stats.total > 0 ? (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                {tasksSummary.stats.completed}/{tasksSummary.stats.total}
              </span>
            ) : undefined
          }
        >
          <div className="space-y-2.5 text-xs">
            {/* Barra de progreso global */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-semibold text-[var(--sp-text)]">
                  Progreso: {tasksSummary.stats.completed} / {tasksSummary.stats.total} hechas
                </span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {tasksSummary.stats.completionPct}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--sp-bg2)] border border-[var(--sp-border)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${tasksSummary.stats.completionPct}%` }}
                />
              </div>
            </div>

            {/* 5 chips de filtro */}
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', label: 'Todas', count: tasksSummary.stats.total },
                  { id: 'overdue', label: 'Vencidas', count: tasksSummary.stats.overdue },
                  { id: 'today', label: 'Hoy', count: tasksSummary.stats.today },
                  { id: 'upcoming', label: 'Próximas', count: tasksSummary.stats.upcoming },
                  { id: 'done', label: 'Hechas', count: tasksSummary.stats.completed },
                ] as const
              ).map((t) => {
                const active = taskFilterTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTaskFilterTab(t.id)}
                    className={`px-1.5 py-0.5 rounded-full border text-[10px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'bg-[var(--sp-bg2)] border-[var(--sp-border)] text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                    }`}
                  >
                    {t.label} ({t.count})
                  </button>
                );
              })}
            </div>

            {/* Lista de tareas */}
            <div className="rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] divide-y divide-[var(--sp-border)] max-h-60 overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <p className="p-3 text-center text-[10.5px] text-[var(--sp-muted)]">
                  Sin tareas en esta vista. Asigna una fecha o progreso en{' '}
                  <strong className="text-[var(--sp-text)]">Metadatos y Visibilidad</strong>.
                </p>
              ) : (
                filteredTasks.map(({ node, status, dueDate }) => {
                  const isDone = status === 'done';
                  const statusColor =
                    status === 'overdue'
                      ? 'text-rose-600 dark:text-rose-400'
                      : status === 'today'
                      ? 'text-amber-700 dark:text-amber-400'
                      : status === 'done'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-sky-600 dark:text-sky-400';

                  return (
                    <div key={node.id} className="p-2 space-y-1.5 hover:bg-[var(--sp-hover)]">
                      <div className="flex items-start justify-between gap-1.5">
                        <label className="flex items-start gap-1.5 flex-1 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() =>
                              onToggleTaskCompleted
                                ? onToggleTaskCompleted(node.id)
                                : onUpdateNode(node.id, {
                                    taskCompleted: !isDone,
                                    progress: !isDone ? 100 : 0,
                                  })
                            }
                            className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-[11px] font-semibold leading-snug break-words ${
                                isDone
                                  ? 'line-through text-[var(--sp-muted)]'
                                  : 'text-[var(--sp-text)]'
                              }`}
                            >
                              {node.text || '(Sin título)'}
                            </div>
                            <div className="flex items-center gap-2 text-[9.5px] mt-0.5">
                              {dueDate && (
                                <span
                                  className={`inline-flex items-center gap-0.5 font-semibold ${statusColor}`}
                                >
                                  <Calendar className="w-2.5 h-2.5" />
                                  {status === 'overdue' ? 'Vencida · ' : ''}
                                  {formatDueDateShort(dueDate)}
                                </span>
                              )}
                              {node.progress !== undefined && (
                                <span className="text-[var(--sp-muted)]">{node.progress}%</span>
                              )}
                            </div>
                          </div>
                        </label>
                        {onJumpToNode && (
                          <button
                            type="button"
                            onClick={() => onJumpToNode(node.id)}
                            title="Ir al nodo en el mapa"
                            aria-label={`Ir al nodo ${node.text}`}
                            className="p-1 rounded-md border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-muted)] hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer shrink-0"
                          >
                            <LocateFixed className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="pl-4">
                        <input
                          type="date"
                          aria-label={`Cambiar fecha límite de ${node.text}`}
                          value={dueDate || ''}
                          onChange={(e) =>
                            onUpdateNode(node.id, { dueDate: e.target.value || undefined })
                          }
                          className="w-full bg-[var(--sp-bg)] border border-[var(--sp-border)] rounded px-1.5 py-0.5 text-[10px] text-[var(--sp-text)] outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {!onOpenFontGalleryModal && (
        <FontGalleryModal
          isOpen={localFontGalleryTarget !== null}
          onClose={() => setLocalFontGalleryTarget(null)}
          currentFontFamily={selectedNode.fontFamily}
          currentBodyFontFamily={selectedNode.bodyFontFamily}
          initialTarget={localFontGalleryTarget || 'title'}
          nodeText={selectedNode.text}
          onApply={(fontFamily, target) => {
            onUpdateNode(
              selectedNode.id,
              target === 'body' ? { bodyFontFamily: fontFamily } : { fontFamily }
            );
          }}
        />
      )}
    </div>
  );
};
