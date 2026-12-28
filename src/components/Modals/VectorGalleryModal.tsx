import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, Search, Sparkles } from 'lucide-react';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import {
  VECTOR_GALLERY,
  VECTOR_CATEGORIES,
  VECTOR_GALLERY_ACCENTS,
  type VectorCollection,
  type VectorCategory,
} from '../../utils/vectorGallery';

export interface VectorGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dataUri: string) => void;
}

const COLLECTION_TABS: { id: VectorCollection; label: string; count: number }[] = [
  { id: 'all', label: 'Todas', count: VECTOR_GALLERY.length },
  { id: 'tematicas', label: 'Temáticas', count: VECTOR_GALLERY.filter((i) => i.collection === 'tematicas').length },
  { id: 'bocetos', label: 'Bocetos', count: VECTOR_GALLERY.filter((i) => i.collection === 'bocetos').length },
  { id: 'personajes', label: 'Personajes', count: VECTOR_GALLERY.filter((i) => i.collection === 'personajes').length },
  { id: 'marcas', label: 'Marcas (SVGL)', count: VECTOR_GALLERY.filter((i) => i.collection === 'marcas').length },
  { id: 'videojuegos', label: 'Videojuegos (RPG)', count: VECTOR_GALLERY.filter((i) => i.collection === 'videojuegos').length },
];

export const VectorGalleryModal: React.FC<VectorGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [collection, setCollection] = useState<VectorCollection>('all');
  const [category, setCategory] = useState<VectorCategory>('todas');
  const [search, setSearch] = useState('');
  const [accentColor, setAccentColor] = useState(VECTOR_GALLERY_ACCENTS[0].hex);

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
        subtitle={`${VECTOR_GALLERY.length} ilustraciones SVG 100% offline — temáticas, bocetos, personajes, marcas (SVGL) y videojuegos (RPG Awesome)`}
        icon={<ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
        onClose={onClose}
      />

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
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(uri);
                    onClose();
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
                  <div className="px-2.5 py-2 flex items-center justify-between gap-1.5">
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
                        : 'RPG'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};
