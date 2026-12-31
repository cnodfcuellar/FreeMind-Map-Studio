import React, { useState, useEffect } from 'react';
import type {
  FilterOptions,
  ProgressFilterMode,
  DateFilterMode,
  DueFilterStatus,
  FilterRule,
  FilterRuleField,
  FilterRuleOperator,
  SavedFilterPreset,
} from '../types/mindmap';
import { isFilterActive } from '../hooks/useSearchFilter';
import {
  Search,
  X,
  Sparkles,
  FileText,
  Link,
  Image as ImageIcon,
  Cloud,
  Star,
  Calendar,
  SlidersHorizontal,
  GitBranch,
  Table2,
  Replace,
  Plus,
  Trash2,
  Bookmark,
  Clock,
} from 'lucide-react';

const SAVED_FILTERS_KEY = 'freemind_saved_filters_v1';

const loadSavedFilters = (): SavedFilterPreset[] => {
  try {
    const raw = localStorage.getItem(SAVED_FILTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persistSavedFilters = (presets: SavedFilterPreset[]) => {
  try {
    localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(presets));
  } catch {
    // ignore storage quota errors
  }
};

interface FilterBarProps {
  filterOptions: FilterOptions;
  availableTags: string[];
  matchCount: number;
  isOpen: boolean;
  onClose: () => void;
  onUpdateFilter: (updates: Partial<FilterOptions>) => void;
  onClearFilter: () => void;
  onOpenFindReplace?: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filterOptions,
  availableTags,
  matchCount,
  isOpen,
  onClose,
  onUpdateFilter,
  onClearFilter,
  onOpenFindReplace,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [savedFilters, setSavedFilters] = useState<SavedFilterPreset[]>(() => loadSavedFilters());
  const [presetName, setPresetName] = useState('');

  useEffect(() => {
    persistSavedFilters(savedFilters);
  }, [savedFilters]);

  if (!isOpen) return null;

  const isFiltering = isFilterActive(filterOptions);
  const customRules = filterOptions.customRules || [];

  const handleAddRule = () => {
    const nextRule: FilterRule = {
      id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      field: 'text',
      operator: 'contains',
      value: '',
    };
    onUpdateFilter({ customRules: [...customRules, nextRule] });
  };

  const handleUpdateRule = (id: string, patch: Partial<FilterRule>) => {
    onUpdateFilter({
      customRules: customRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const handleRemoveRule = (id: string) => {
    onUpdateFilter({
      customRules: customRules.filter((r) => r.id !== id),
    });
  };

  const handleSavePreset = () => {
    const name = presetName.trim();
    if (!name || !isFiltering) return;
    const preset: SavedFilterPreset = {
      id: `fp-${Date.now()}`,
      name,
      options: { ...filterOptions },
    };
    setSavedFilters((prev) => [...prev, preset]);
    setPresetName('');
  };

  const handleDeletePreset = (id: string) => {
    setSavedFilters((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="bg-[var(--chrome-bar)] text-white px-4 py-1.5 z-30 relative shrink-0 text-xs shadow-md border-b border-slate-800 animate-in slide-in-from-top-2 duration-150 select-none flex flex-col gap-1.5">
      {/* Primera Fila: Búsqueda, Tags, Progreso, Coincidencias y Acciones */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2 flex-1 min-w-[280px] max-w-5xl flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-300 font-semibold shrink-0">
            <Search className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Filtro:</span>
          </div>

          {/* Text Query Input */}
          <div className="relative flex-1 min-w-[160px] max-w-xs">
            <input
              type="text"
              value={filterOptions.query}
              onChange={(e) => onUpdateFilter({ query: e.target.value })}
              placeholder="Buscar por texto, notas, #tags..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-400 outline-none focus:border-blue-500"
            />
            {filterOptions.query && (
              <button
                onClick={() => onUpdateFilter({ query: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                title="Limpiar texto"
              >
                ×
              </button>
            )}
          </div>

          {/* Tag Filter */}
          {availableTags.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <select
                value={filterOptions.tag || ''}
                onChange={(e) => onUpdateFilter({ tag: e.target.value || undefined })}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 outline-none focus:border-blue-500 max-w-[140px] truncate"
              >
                <option value="">Todas las Etiquetas</option>
                {availableTags.map((t) => (
                  <option key={t} value={t}>
                    #{t}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Progress Filter */}
          <select
            value={
              filterOptions.progressMode
                ? filterOptions.progressMode
                : filterOptions.minProgress !== undefined
                ? String(filterOptions.minProgress)
                : ''
            }
            onChange={(e) => {
              const val = e.target.value;
              if (val === '') {
                onUpdateFilter({ progressMode: undefined, minProgress: undefined });
              } else if (val === 'unstarted' || val === 'in_progress' || val === 'completed') {
                onUpdateFilter({ progressMode: val as ProgressFilterMode, minProgress: undefined });
              } else {
                onUpdateFilter({ progressMode: undefined, minProgress: parseInt(val, 10) });
              }
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 outline-none focus:border-blue-500 shrink-0"
          >
            <option value="">Cualquier Progreso</option>
            <option value="unstarted">Sin Iniciar (0%)</option>
            <option value="in_progress">En Curso (1% - 99%)</option>
            <option value="completed">Completado (100%)</option>
            <option value="25">Progreso &ge; 25%</option>
            <option value="50">Progreso &ge; 50%</option>
            <option value="75">Progreso &ge; 75%</option>
          </select>

          {/* Toggle Atenuar | Ocultar (v3.4 #13) */}
          {isFiltering && (
            <div
              role="group"
              aria-label="Modo de visualización de filtro"
              className="inline-flex p-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[10.5px] font-semibold shrink-0"
            >
              <button
                type="button"
                onClick={() => onUpdateFilter({ hideNonMatching: false })}
                title="Atenúa los nodos que no coinciden (22% opacidad)"
                className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                  !filterOptions.hideNonMatching
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Atenuar
              </button>
              <button
                type="button"
                onClick={() => onUpdateFilter({ hideNonMatching: true })}
                title="Oculta completamente las ramas no coincidentes"
                className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                  filterOptions.hideNonMatching
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Ocultar
              </button>
            </div>
          )}

          {/* Botón Buscar y Reemplazar (v3.4 #13) */}
          {onOpenFindReplace && (
            <button
              type="button"
              onClick={onOpenFindReplace}
              title="Buscar y Reemplazar en el mapa (Ctrl+H)"
              className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
            >
              <Replace className="w-3 h-3 text-cyan-400" />
              <span className="hidden md:inline">Reemplazar</span>
            </button>
          )}

          {/* Botón para alternar Opciones Avanzadas */}
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors shrink-0 cursor-pointer ${
              showAdvanced ||
              filterOptions.hasNote ||
              filterOptions.hasLink ||
              filterOptions.hasImage ||
              filterOptions.hasCloud ||
              filterOptions.hasIcon ||
              filterOptions.hasAttributes ||
              filterOptions.hasDueDate ||
              (filterOptions.dueStatus && filterOptions.dueStatus !== 'all') ||
              customRules.length > 0 ||
              filterOptions.dateFilter ||
              filterOptions.includeAncestors
                ? 'bg-blue-900/50 border-blue-600 text-blue-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Mostrar más filtros de metadatos, reglas AND/OR y presets"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>{showAdvanced ? 'Menos filtros' : '+ Metadatos'}</span>
          </button>

          {/* Results Counter */}
          {isFiltering && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-900/60 text-blue-300 text-[11px] font-medium shrink-0 animate-in fade-in">
              <Sparkles className="w-3 h-3 text-blue-400" />
              <span>{matchCount} {matchCount === 1 ? 'coincidencia' : 'coincidencias'}</span>
            </div>
          )}
        </div>

        {/* Clear & Close */}
        <div className="flex items-center gap-2 shrink-0">
          {isFiltering && (
            <button
              type="button"
              onClick={onClearFilter}
              className="text-xs text-slate-400 hover:text-white underline font-medium cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Cerrar barra de filtros (Esc)"
            className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Segunda Fila (Opciones Avanzadas, Reglas Compuestas y Presets Guardados) */}
      {showAdvanced && (
        <div className="pt-1.5 border-t border-slate-800/80 space-y-2 animate-in fade-in slide-in-from-top-1 text-[11px]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* Pills de Presencia de Contenido */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-400 font-medium mr-1">Contenido:</span>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasNote: !filterOptions.hasNote })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasNote
                    ? 'bg-indigo-600 border-indigo-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Con Notas</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasLink: !filterOptions.hasLink })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasLink
                    ? 'bg-sky-600 border-sky-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Link className="w-3 h-3" />
                <span>Con Enlaces</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasImage: !filterOptions.hasImage })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasImage
                    ? 'bg-purple-600 border-purple-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <ImageIcon className="w-3 h-3" />
                <span>Con Imágenes</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasCloud: !filterOptions.hasCloud })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasCloud
                    ? 'bg-cyan-600 border-cyan-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cloud className="w-3 h-3" />
                <span>En Nube</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasIcon: !filterOptions.hasIcon })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasIcon
                    ? 'bg-amber-600 border-amber-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Star className="w-3 h-3" />
                <span>Con Iconos</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateFilter({ hasAttributes: !filterOptions.hasAttributes })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasAttributes
                    ? 'bg-indigo-600 border-indigo-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Table2 className="w-3 h-3" />
                <span>Con Atributos</span>
              </button>

              {/* Con Fecha límite (v3.4 #14) */}
              <button
                type="button"
                onClick={() => onUpdateFilter({ hasDueDate: !filterOptions.hasDueDate })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.hasDueDate
                    ? 'bg-rose-600 border-rose-500 text-white font-medium shadow-xs'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>Con Fecha</span>
              </button>
            </div>

            {/* Filtros de Fecha, Vencimiento y Contexto Jerárquico */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Vencimiento (v3.4 #14) */}
              <select
                aria-label="Filtrar por vencimiento"
                value={filterOptions.dueStatus || 'all'}
                onChange={(e) =>
                  onUpdateFilter({
                    dueStatus:
                      (e.target.value as DueFilterStatus) === 'all'
                        ? undefined
                        : (e.target.value as DueFilterStatus),
                  })
                }
                className="bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5 text-[11px] text-slate-300 outline-none focus:border-blue-500"
              >
                <option value="all">Vencimiento: Todos</option>
                <option value="overdue">Vencidas</option>
                <option value="today">Vencen Hoy</option>
                <option value="upcoming">Próximas</option>
              </select>

              {/* Date Filter */}
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                <select
                  value={filterOptions.dateFilter || 'all'}
                  onChange={(e) =>
                    onUpdateFilter({
                      dateFilter:
                        (e.target.value as DateFilterMode) === 'all'
                          ? undefined
                          : (e.target.value as DateFilterMode),
                    })
                  }
                  className="bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5 text-[11px] text-slate-300 outline-none focus:border-blue-500"
                >
                  <option value="all">Cualquier Fecha</option>
                  <option value="today">Modificados Hoy</option>
                  <option value="week">Últimos 7 días</option>
                  <option value="month">Último Mes</option>
                </select>
              </div>

              {/* Include Ancestors Context */}
              <button
                type="button"
                onClick={() => onUpdateFilter({ includeAncestors: !filterOptions.includeAncestors })}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  filterOptions.includeAncestors
                    ? 'bg-emerald-600 border-emerald-500 text-white font-medium'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
                title="Mantiene visible el camino de ramas padre hasta la raíz para situar cada resultado"
              >
                <GitBranch className="w-3 h-3" />
                <span>Árbol Contextual</span>
              </button>
            </div>
          </div>

          {/* Constructor de Reglas Compuestas (AND/OR) y Presets Guardados (v3.4 #13) */}
          <div className="pt-1.5 border-t border-slate-800/70 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-400 font-medium">Reglas compuestas:</span>
                <div className="inline-flex p-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-bold">
                  {(['AND', 'OR'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onUpdateFilter({ ruleMode: m })}
                      className={`px-1.5 py-0.5 rounded cursor-pointer ${
                        (filterOptions.ruleMode || 'AND') === m
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Regla
                </button>
              </div>

              {/* Presets Guardados */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <Bookmark className="w-3 h-3 text-amber-400" />
                {savedFilters.map((preset) => (
                  <span
                    key={preset.id}
                    className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateFilter(preset.options)}
                      className="px-2 py-0.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      {preset.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePreset(preset.id)}
                      aria-label={`Eliminar filtro ${preset.name}`}
                      className="px-1 py-0.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSavePreset();
                  }}
                  placeholder="Nombre preset..."
                  className="w-28 bg-slate-800 border border-slate-700 rounded-md px-2 py-0.5 text-[10.5px] text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  disabled={!presetName.trim() || !isFiltering}
                  onClick={handleSavePreset}
                  className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-500 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  Guardar
                </button>
              </div>
            </div>

            {customRules.length > 0 && (
              <div className="space-y-1">
                {customRules.map((rule) => (
                  <div key={rule.id} className="flex items-center gap-1.5 flex-wrap">
                    <select
                      value={rule.field}
                      onChange={(e) =>
                        handleUpdateRule(rule.id, { field: e.target.value as FilterRuleField })
                      }
                      className="bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5 text-slate-200 outline-none"
                    >
                      <option value="text">Título</option>
                      <option value="body">Cuerpo</option>
                      <option value="note">Nota</option>
                      <option value="tag">Etiqueta</option>
                      <option value="attribute">Atributo</option>
                      <option value="progress">Progreso</option>
                      <option value="dueDate">Fecha límite</option>
                    </select>
                    <select
                      value={rule.operator}
                      onChange={(e) =>
                        handleUpdateRule(rule.id, { operator: e.target.value as FilterRuleOperator })
                      }
                      className="bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5 text-slate-200 outline-none"
                    >
                      <option value="contains">contiene</option>
                      <option value="equals">=</option>
                      <option value="gt">&gt;</option>
                      <option value="lt">&lt;</option>
                      <option value="exists">existe</option>
                    </select>
                    {rule.operator !== 'exists' && (
                      <input
                        type="text"
                        value={rule.value}
                        onChange={(e) => handleUpdateRule(rule.id, { value: e.target.value })}
                        placeholder="Valor..."
                        className="bg-slate-800 border border-slate-700 rounded-md px-2 py-0.5 text-white placeholder-slate-500 outline-none focus:border-blue-500 w-36"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.id)}
                      aria-label="Eliminar regla"
                      className="p-0.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
