import React, { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, RotateCcw, Search, Type } from 'lucide-react';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import { FONT_CATALOG, type FontOption } from '../../utils/fonts';

export type FontGalleryTarget = 'title' | 'body';
export type FontGalleryScope = 'node' | 'branch';

export interface FontGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFontFamily?: string;
  currentBodyFontFamily?: string;
  initialTarget?: FontGalleryTarget;
  nodeText?: string;
  onApply: (
    fontFamily: string | undefined,
    target: FontGalleryTarget,
    scope: FontGalleryScope
  ) => void;
}

type FontGroupId = 'all' | 'modern' | 'code' | 'classic' | 'creative' | 'gothic' | 'digital';

interface FontGroupDef {
  id: FontGroupId;
  label: string;
  categories?: string[];
}

const FONT_GROUPS: FontGroupDef[] = [
  { id: 'all', label: 'Todas' },
  { id: 'modern', label: 'Modernas / Adobe', categories: ['Moderna', 'Adobe Sans', 'Adobe Serif'] },
  { id: 'code', label: 'Código / Consolas', categories: ['Adobe Código', 'Código', 'Consolas', 'Mono'] },
  { id: 'classic', label: 'Clásicas / Máquina', categories: ['Times', 'Máquina'] },
  { id: 'creative', label: 'Cómic / Cursiva', categories: ['Cómic', 'Cómic Título', 'Cursiva', 'Manuscrita'] },
  { id: 'gothic', label: 'Gótica', categories: ['Gótica', 'Gótica Mod.'] },
  { id: 'digital', label: 'LED / Reloj LCD', categories: ['LED', 'Digital', 'Reloj LCD'] },
];

const DEFAULT_PREVIEW_TEXT = 'Arquitectura 2026 — 14:30 · Ñandú';
const MIN_PREVIEW_SIZE = 12;
const MAX_PREVIEW_SIZE = 30;

function matchesGroup(font: FontOption, groupId: FontGroupId): boolean {
  if (groupId === 'all') return true;
  const group = FONT_GROUPS.find((g) => g.id === groupId);
  return group?.categories ? group.categories.includes(font.category) : true;
}

export const FontGalleryModal: React.FC<FontGalleryModalProps> = ({
  isOpen,
  onClose,
  currentFontFamily,
  currentBodyFontFamily,
  initialTarget = 'title',
  nodeText,
  onApply,
}) => {
  const [group, setGroup] = useState<FontGroupId>('all');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<FontGalleryTarget>(initialTarget);
  const [scope, setScope] = useState<FontGalleryScope>('node');
  const [previewText, setPreviewText] = useState(DEFAULT_PREVIEW_TEXT);
  const [previewBold, setPreviewBold] = useState(false);
  const [previewSize, setPreviewSize] = useState(18);
  const [selectedFamily, setSelectedFamily] = useState<string | undefined>(
    initialTarget === 'body' ? currentBodyFontFamily : currentFontFamily
  );

  useEffect(() => {
    if (!isOpen) return;
    setTarget(initialTarget);
    setSelectedFamily(initialTarget === 'body' ? currentBodyFontFamily : currentFontFamily);
    setPreviewText(nodeText?.trim() || DEFAULT_PREVIEW_TEXT);
    setSearch('');
    setGroup('all');
    setScope('node');
  }, [isOpen, initialTarget, currentFontFamily, currentBodyFontFamily, nodeText]);

  const handleTargetChange = (nextTarget: FontGalleryTarget) => {
    setTarget(nextTarget);
    setSelectedFamily(nextTarget === 'body' ? currentBodyFontFamily : currentFontFamily);
  };

  const groupCounts = useMemo(() => {
    const counts = {} as Record<FontGroupId, number>;
    for (const g of FONT_GROUPS) {
      counts[g.id] = FONT_CATALOG.filter((f) => matchesGroup(f, g.id)).length;
    }
    return counts;
  }, []);

  const filteredFonts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FONT_CATALOG.filter((font) => {
      if (!matchesGroup(font, group)) return false;
      if (q) {
        const hay = `${font.name} ${font.category} ${font.license} ${font.id} ${font.sourceRepo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [group, search]);

  const effectivePreview = previewText.trim() || DEFAULT_PREVIEW_TEXT;

  const handleApplySelected = () => {
    if (!selectedFamily) return;
    onApply(selectedFamily, target, scope);
    onClose();
  };

  const handleReset = () => {
    onApply(undefined, target, scope);
    onClose();
  };

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="4xl">
      <ModalHeader
        title="Catálogo de Tipografías"
        subtitle={`${FONT_CATALOG.length} fuentes libres 100% offline — SIL OFL 1.1 / Apache 2.0`}
        icon={<Type className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
        onClose={onClose}
      />

      {/* Barra superior de vista previa en vivo, buscador y controles */}
      <div className="px-6 py-3 space-y-2.5 border-b border-[var(--sp-border)] bg-[var(--sp-bg)]">
        <div className="flex flex-col lg:flex-row lg:items-center gap-2">
          <input
            type="text"
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            aria-label="Texto de vista previa"
            placeholder="Escribe un texto de vista previa..."
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500"
          />

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:flex-none sm:w-52">
              <Search className="w-3.5 h-3.5 text-[var(--sp-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Buscar tipografía"
                placeholder="Buscar fuente o categoría..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500"
              />
            </div>

            {/* Selector Título / Cuerpo */}
            <div className="inline-flex rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] p-0.5">
              <button
                type="button"
                onClick={() => handleTargetChange('title')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  target === 'title'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                }`}
              >
                Título
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange('body')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  target === 'body'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                }`}
              >
                Cuerpo
              </button>
            </div>

            {/* Toggle Negrita */}
            <button
              type="button"
              onClick={() => setPreviewBold((b) => !b)}
              aria-pressed={previewBold}
              aria-label="Negrita en vista previa"
              title="Alternar negrita en la vista previa"
              className={`w-8 h-8 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                previewBold
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-[var(--sp-input)] text-[var(--sp-text)] border-[var(--sp-border)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              B
            </button>

            {/* Tamaño de vista previa */}
            <div className="inline-flex items-center rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] h-8">
              <button
                type="button"
                onClick={() => setPreviewSize((s) => Math.max(MIN_PREVIEW_SIZE, s - 2))}
                aria-label="Reducir tamaño de vista previa"
                className="px-2 h-full text-xs font-bold text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] rounded-l-lg cursor-pointer"
              >
                −
              </button>
              <span className="px-2 text-[11px] font-semibold text-[var(--sp-text)] tabular-nums min-w-[38px] text-center">
                {previewSize}px
              </span>
              <button
                type="button"
                onClick={() => setPreviewSize((s) => Math.min(MAX_PREVIEW_SIZE, s + 2))}
                aria-label="Aumentar tamaño de vista previa"
                className="px-2 h-full text-xs font-bold text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] rounded-r-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas de categoría */}
      <div className="flex flex-wrap items-center gap-1.5 px-6 pt-3 pb-2 border-b border-[var(--sp-border)] bg-[var(--sp-bg2)]">
        {FONT_GROUPS.map((g) => {
          const active = group === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-[var(--sp-input)] text-[var(--sp-text)] border-[var(--sp-border)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              {g.label}{' '}
              <span className={`ml-0.5 text-[10px] ${active ? 'text-blue-100' : 'text-[var(--sp-muted)]'}`}>
                ({groupCounts[g.id]})
              </span>
            </button>
          );
        })}
      </div>

      {/* Grilla de tarjetas de tipografías */}
      <div className="p-6 max-h-[46vh] overflow-y-auto bg-[var(--sp-bg)]">
        {filteredFonts.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--sp-muted)]">
            No se encontraron tipografías que coincidan con tu búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredFonts.map((font) => {
              const isSelected = selectedFamily === font.family;
              return (
                <div
                  key={font.id}
                  role="button"
                  tabIndex={0}
                  data-testid={`font-card-${font.id}`}
                  onClick={() => setSelectedFamily(font.family)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedFamily(font.family);
                    }
                  }}
                  onDoubleClick={() => {
                    onApply(font.family, target, scope);
                    onClose();
                  }}
                  className={`group relative flex flex-col justify-between text-left rounded-xl p-3.5 border transition-all cursor-pointer min-h-[126px] ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/30 shadow-xs'
                      : 'border-[var(--sp-border)] bg-[var(--sp-input)] hover:border-blue-400 hover:bg-[var(--sp-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[10px] font-semibold text-[var(--sp-text)]">
                        {font.category}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[var(--sp-bg2)] text-[9.5px] font-medium text-[var(--sp-muted)]">
                        {font.license}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div
                    className="w-full py-1 text-[var(--sp-text)] break-words line-clamp-2 leading-snug"
                    style={{
                      fontFamily: font.family,
                      fontWeight: previewBold ? 700 : 400,
                      fontSize: `${previewSize}px`,
                    }}
                  >
                    {effectivePreview}
                  </div>

                  <div className="mt-2 pt-2 border-t border-[var(--sp-border)] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--sp-text)] truncate">
                        {font.name}
                      </span>
                      <span className="text-[10px] font-medium text-[var(--sp-muted)] shrink-0">
                        {isSelected ? 'Seleccionada' : 'Doble clic aplica'}
                      </span>
                    </div>
                    <a
                      href={font.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      onDoubleClick={(e) => e.stopPropagation()}
                      title={`Ver ${font.name} en GitHub (${font.sourceRepo})`}
                      className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--sp-muted)] hover:text-blue-600 dark:hover:text-blue-400 hover:underline max-w-full"
                    >
                      <span className="truncate">{font.sourceRepo}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer con Restablecer, Alcance y acciones */}
      <div className="px-6 py-3.5 border-t border-[var(--sp-border)] bg-[var(--sp-bg2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-xs font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer (Por defecto del tema)
          </button>

          <div
            className="inline-flex rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg)] p-0.5"
            role="group"
            aria-label="Alcance de aplicación"
          >
            <button
              type="button"
              onClick={() => setScope('node')}
              aria-pressed={scope === 'node'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scope === 'node'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
            >
              Solo nodo
            </button>
            <button
              type="button"
              onClick={() => setScope('branch')}
              aria-pressed={scope === 'branch'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scope === 'branch'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
            >
              Rama
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-xs font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleApplySelected}
            disabled={!selectedFamily}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            Aplicar fuente
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};
