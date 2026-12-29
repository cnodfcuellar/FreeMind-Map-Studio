import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Image as ImageIcon, Search, Sparkles } from 'lucide-react';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import {
  VECTOR_GALLERY,
  VECTOR_CATEGORIES,
  VECTOR_GALLERY_ACCENTS,
  VECTOR_COLLECTION_SOURCES,
  type VectorCollection,
  type VectorCategory,
} from '../../utils/vectorGallery';
import { MAX_NODE_IMAGES } from '../../utils/nodeImages';

export interface VectorGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dataUri: string, mode?: 'add' | 'replace') => void;
  currentImageCount?: number;
  activeSlotIndex?: number;
  initialMode?: 'add' | 'replace';
}

const COLLECTION_TABS: { id: VectorCollection; label: string; count: number }[] = [
  { id: 'all', label: 'Todas', count: VECTOR_GALLERY.length },
  { id: 'tematicas', label: 'Temáticas', count: VECTOR_GALLERY.filter((i) => i.collection === 'tematicas').length },
  { id: 'bocetos', label: 'Bocetos', count: VECTOR_GALLERY.filter((i) => i.collection === 'bocetos').length },
  { id: 'personajes', label: 'Personajes', count: VECTOR_GALLERY.filter((i) => i.collection === 'personajes').length },
  { id: 'marcas', label: 'Marcas (SVGL)', count: VECTOR_GALLERY.filter((i) => i.collection === 'marcas').length },
  { id: 'videojuegos', label: 'Videojuegos (RPG)', count: VECTOR_GALLERY.filter((i) => i.collection === 'videojuegos').length },
  { id: 'doodles', label: 'Doodles', count: VECTOR_GALLERY.filter((i) => i.collection === 'doodles').length },
];

export const VectorGalleryModal: React.FC<VectorGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  currentImageCount = 0,
  activeSlotIndex = 0,
  initialMode = 'add',
}) => {
  const [collection, setCollection] = useState<VectorCollection>('all');
  const [category, setCategory] = useState<VectorCategory>('todas');
  const [search, setSearch] = useState('');
  const [accentColor, setAccentColor] = useState(VECTOR_GALLERY_ACCENTS[0].hex);
  const canAddMore = currentImageCount < MAX_NODE_IMAGES;
  const [selectMode, setSelectMode] = useState<'add' | 'replace'>(
    canAddMore ? initialMode : 'replace'
  );

  useEffect(() => {
    if (!isOpen) return;
    if (currentImageCount <= 0) setSelectMode('add');
    else if (!canAddMore) setSelectMode('replace');
    else setSelectMode(initialMode);
  }, [isOpen, currentImageCount, canAddMore, initialMode]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VECTOR_GALLERY.filter((item) => {
      if (collection !== 'all' && item.collection !== collection) return false;
      if (category !== 'todas' && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.tags.join(' ')} ${item.category} ${item.collection}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [collection, category, search]);

  const showAccentPicker =
    collection === 'all' ||
    collection === 'bocetos' ||
    collection === 'personajes' ||
    collection === 'videojuegos';

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="4xl">
      <ModalHeader
        title="Galería Vectorial Interna"
        subtitle={`${VECTOR_GALLERY.length} ilustraciones SVG 100% offline — temáticas, bocetos, personajes, marcas (SVGL), videojuegos (RPG Awesome) y doodles (Mega Doodles Pack)`}
        icon={<ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
        onClose={onClose}
      />

      {/* Barra contextual de ranuras (cuando el nodo ya tiene al menos 1 imagen) */}
      {currentImageCount > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 px-6 py-2 border-b border-blue-200/70 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10.5px]">
            Nodo actual: {currentImageCount}/{MAX_NODE_IMAGES}
          </span>
          <span className="text-[11px] font-medium text-blue-900 dark:text-blue-200">
            Al elegir un SVG:
          </span>
          <div className="inline-flex rounded-lg bg-blue-200/60 dark:bg-blue-900/60 p-0.5">
            <button
              type="button"
              disabled={!canAddMore}
              onClick={() => setSelectMode('add')}
              className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                selectMode === 'add'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-2xs'
                  : 'text-blue-800/80 dark:text-blue-200/80 hover:text-blue-900'
              }`}
            >
              {canAddMore ? `Añadir a #${currentImageCount + 1}` : 'Lleno (4/4)'}
            </button>
            <button
              type="button"
              onClick={() => setSelectMode('replace')}
              className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                selectMode === 'replace'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-2xs'
                  : 'text-blue-800/80 dark:text-blue-200/80 hover:text-blue-900'
              }`}
            >
              Reemplazar #{Math.min(activeSlotIndex + 1, currentImageCount)}
            </button>
          </div>
        </div>
      )}

      {/* Tabs de colección */}
      <div className="flex flex-wrap items-center gap-1.5 px-6 pt-3 pb-2 border-b border-[var(--sp-border)] bg-[var(--sp-bg2)]">
        {COLLECTION_TABS.map((tab) => {
          const active = collection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollection(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-[var(--sp-input)] text-[var(--sp-text)] border-[var(--sp-border)] hover:bg-[var(--sp-hover)]'
              }`}
            >
              {tab.label} <span className={`ml-1 text-[10px] ${active ? 'text-blue-100' : 'text-[var(--sp-muted)]'}`}>{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* Buscador, categorías y color de acento */}
      <div className="px-6 py-3 space-y-2.5 border-b border-[var(--sp-border)] bg-[var(--sp-bg)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[var(--sp-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ilustración (ej. ideas, equipo, cohete, líder, IA)..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500"
            />
          </div>

          {showAccentPicker && (
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-medium text-[var(--sp-muted)] flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Acento:
              </span>
              {VECTOR_GALLERY_ACCENTS.map((accent) => (
                <button
                  key={accent.hex}
                  type="button"
                  title={accent.name}
                  aria-label={`Color de acento ${accent.name}`}
                  onClick={() => setAccentColor(accent.hex)}
                  style={{ backgroundColor: accent.hex }}
                  className={`w-5 h-5 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                    accentColor === accent.hex
                      ? 'ring-2 ring-blue-500 ring-offset-1 border-white scale-110'
                      : 'border-[var(--sp-border)]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {VECTOR_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'bg-[var(--sp-bg2)] border-[var(--sp-border)] text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <span className="ml-auto text-[10.5px] text-[var(--sp-muted)] font-medium">
            {filteredItems.length} {filteredItems.length === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>
      </div>

      {/* Grid de ilustraciones */}
      <div className="p-6 overflow-y-auto max-h-[58vh] bg-[var(--sp-bg2)]">
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--sp-muted)]">
            No se encontraron ilustraciones con esos filtros.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredItems.map((item) => {
              const uri = item.supportsAccent ? item.getDataUri(accentColor) : item.getDataUri();
              const handlePick = () => {
                onSelect(uri, currentImageCount > 0 ? selectMode : 'add');
                onClose();
              };
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={handlePick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePick();
                    }
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:border-blue-500 hover:shadow-md transition-all cursor-pointer text-left"
                >
                  <div className="aspect-[4/3] w-full flex items-center justify-center p-2 bg-white border-b border-[var(--sp-border)] overflow-hidden">
                    <img
                      src={uri}
                      alt={item.title}
                      className="max-w-full max-h-full object-contain transition-transform duration-150 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2.5 pt-2 pb-1.5 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-[var(--sp-text)] truncate">
                        {item.title}
                      </span>
                      <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[var(--sp-bg2)] text-[var(--sp-muted)] border border-[var(--sp-border)] shrink-0 capitalize">
                        {item.collection === 'tematicas'
                          ? 'SVG'
                          : item.collection === 'bocetos'
                          ? 'Boceto'
                          : item.collection === 'personajes'
                          ? 'Persona'
                          : item.collection === 'marcas'
                          ? 'Marca'
                          : item.collection === 'doodles'
                          ? 'Doodle'
                          : 'RPG'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 text-[9.5px] text-[var(--sp-muted)]">
                      {item.source.url ? (
                        <a
                          href={item.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={`${item.source.name} en GitHub (${item.source.repo})`}
                          className="inline-flex items-center gap-0.5 hover:text-blue-600 dark:hover:text-blue-400 hover:underline truncate min-w-0"
                        >
                          <span className="truncate font-mono">{item.source.repo || item.source.name}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="truncate">FreeMind Studio</span>
                      )}
                      <span className="shrink-0 font-medium">{item.source.license}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer de atribución y licencias */}
      <div className="px-6 py-2.5 border-t border-[var(--sp-border)] bg-[var(--sp-bg)] flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] text-[var(--sp-muted)]">
        <span className="font-semibold text-[var(--sp-text)]">Origen y licencias:</span>
        {collection !== 'all' ? (
          (() => {
            const src = VECTOR_COLLECTION_SOURCES[collection];
            return (
              <span className="inline-flex items-center gap-1.5">
                {src.url ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[var(--sp-text)] hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 font-mono transition-colors"
                  >
                    {src.repo || src.name}
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                ) : (
                  <span className="px-2 py-0.5 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[var(--sp-text)] font-medium">
                    {src.name}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold">
                  {src.license}
                </span>
              </span>
            );
          })()
        ) : (
          <>
            {(['marcas', 'videojuegos', 'doodles'] as const).map((colKey) => {
              const src = VECTOR_COLLECTION_SOURCES[colKey];
              return (
                <a
                  key={colKey}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[var(--sp-text)] hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="font-mono">{src.repo}</span>
                  <span className="text-[var(--sp-muted)]">· {src.license}</span>
                  <ExternalLink className="w-2.5 h-2.5 text-[var(--sp-muted)]" />
                </a>
              );
            })}
            <span className="px-2 py-0.5 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[var(--sp-text)]">
              Internas <span className="text-[var(--sp-muted)]">· MIT</span>
            </span>
          </>
        )}
      </div>
    </ModalBackdrop>
  );
};
