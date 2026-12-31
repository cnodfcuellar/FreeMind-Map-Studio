import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { MindMap } from '../../types/mindmap';
import { findMatchesInMap, type FindReplaceOptions } from '../../utils/findReplace';
import { Button } from '../atoms/Button';
import { Replace, Search, CheckCircle2, X } from 'lucide-react';

export interface FindReplaceModalProps {
  isOpen: boolean;
  mindMap: MindMap;
  initialQuery?: string;
  onClose: () => void;
  onReplace: (options: FindReplaceOptions, targetNodeId?: string) => number;
  onJumpToNode: (nodeId: string) => void;
}

const FIELD_LABELS: Record<'text' | 'body' | 'note', string> = {
  text: 'Título',
  body: 'Cuerpo',
  note: 'Nota',
};

export const FindReplaceModal: React.FC<FindReplaceModalProps> = ({
  isOpen,
  mindMap,
  initialQuery,
  onClose,
  onReplace,
  onJumpToNode,
}) => {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [scopes, setScopes] = useState({ text: true, body: true, note: true });
  const [lastReplaced, setLastReplaced] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLastReplaced(null);
    if (initialQuery && initialQuery.trim().length > 0) {
      setFindText(initialQuery);
    }
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const options: FindReplaceOptions = useMemo(
    () => ({ findText, replaceText, matchCase, wholeWord, scopes }),
    [findText, replaceText, matchCase, wholeWord, scopes]
  );

  const matches = useMemo(
    () => (findText ? findMatchesInMap(mindMap, options) : []),
    [mindMap, options, findText]
  );

  const totalHits = useMemo(
    () => matches.reduce((sum, item) => sum + item.count, 0),
    [matches]
  );

  if (!isOpen) return null;

  const handleReplaceAll = () => {
    if (totalHits === 0) return;
    const count = onReplace(options);
    setLastReplaced(count);
  };

  const handleReplaceOne = (nodeId: string) => {
    const count = onReplace(options, nodeId);
    setLastReplaced(count);
  };

  return (
    <aside
      role="dialog"
      aria-label="Buscar y Reemplazar"
      className="absolute inset-y-0 right-0 z-20 w-84 max-w-full bg-[var(--sp-bg)] border-l border-[var(--sp-border)] shadow-xl flex flex-col h-full overflow-hidden select-none animate-in slide-in-from-right duration-150"
    >
      {/* Cabecera compacta alineada con ToolPanel */}
      <div className="px-3.5 py-2.5 border-b border-[var(--sp-border)] flex items-center justify-between gap-2 bg-[var(--sp-bg2)] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Replace className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <h2 className="font-semibold text-sm text-[var(--sp-text)] truncate">
            Buscar y Reemplazar
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar Buscar y Reemplazar"
          className="p-1 text-[var(--sp-muted)] hover:text-[var(--sp-text)] rounded-lg hover:bg-[var(--sp-hover)] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="px-3.5 py-1.5 text-[10.5px] text-[var(--sp-muted)] border-b border-[var(--sp-border)] bg-[var(--sp-bg)] shrink-0">
        Reemplazo seguro en 1 solo paso de Deshacer (Ctrl+Z)
      </div>

      {/* Cuerpo desplazable */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {/* Inputs apilados para ancho w-84 */}
        <div className="space-y-2.5">
          <div>
            <label className="block font-semibold text-[var(--sp-text)] mb-1">Buscar</label>
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[var(--sp-muted)] absolute left-2.5 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={findText}
                onChange={(e) => {
                  setFindText(e.target.value);
                  setLastReplaced(null);
                }}
                placeholder="Texto a buscar..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[var(--sp-text)] mb-1">Reemplazar por</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Nuevo texto..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Flags */}
        <div className="flex items-center gap-3 flex-wrap text-[11px]">
          <label className="inline-flex items-center gap-1.5 text-[var(--sp-text)] cursor-pointer">
            <input
              type="checkbox"
              checked={matchCase}
              onChange={(e) => setMatchCase(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>Mayús/Minús</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-[var(--sp-text)] cursor-pointer">
            <input
              type="checkbox"
              checked={wholeWord}
              onChange={(e) => setWholeWord(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>Palabra completa</span>
          </label>
        </div>

        {/* Alcances */}
        <div className="space-y-1">
          <span className="text-[10.5px] font-semibold text-[var(--sp-muted)] block">
            Buscar en:
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { key: 'text', label: 'Títulos' },
                { key: 'body', label: 'Cuerpo' },
                { key: 'note', label: 'Notas' },
              ] as const
            ).map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setScopes((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                className={`py-1 px-2 rounded-lg border text-[10.5px] font-semibold cursor-pointer transition-colors ${
                  scopes[s.key]
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    : 'border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-muted)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de coincidencias */}
        <div className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg2)] overflow-hidden">
          <div className="px-2.5 py-1.5 border-b border-[var(--sp-border)] flex items-center justify-between gap-1 text-[10.5px]">
            <span className="font-semibold text-[var(--sp-text)]">
              {totalHits} en {matches.length} {matches.length === 1 ? 'campo' : 'campos'}
            </span>
            {lastReplaced !== null && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3 h-3" /> {lastReplaced} OK
              </span>
            )}
          </div>

          <div className="divide-y divide-[var(--sp-border)]">
            {!findText ? (
              <p className="p-3.5 text-center text-[11px] text-[var(--sp-muted)]">
                Escribe una palabra o frase para ver dónde aparece en el mapa.
              </p>
            ) : matches.length === 0 ? (
              <p className="p-3.5 text-center text-[11px] text-[var(--sp-muted)]">
                Sin coincidencias para «{findText}».
              </p>
            ) : (
              matches.map((m, idx) => (
                <div
                  key={`${m.nodeId}-${m.field}-${idx}`}
                  className="px-2.5 py-2 flex flex-col gap-1.5 hover:bg-[var(--sp-hover)]"
                >
                  <button
                    type="button"
                    onClick={() => onJumpToNode(m.nodeId)}
                    className="w-full text-left cursor-pointer"
                    title="Saltar a este nodo en el mapa"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-semibold text-[var(--sp-text)] truncate">
                        {m.nodeText}
                      </span>
                      <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
                        {FIELD_LABELS[m.field]} · {m.count}
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--sp-muted)] truncate mt-0.5">
                      {m.snippet}
                    </p>
                  </button>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleReplaceOne(m.nodeId)}
                      className="px-2 py-0.5 rounded-md border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                    >
                      Reemplazar este
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Pie fijo inferior */}
      <div className="shrink-0 px-3.5 py-2.5 border-t border-[var(--sp-border)] bg-[var(--sp-bg2)] flex items-center justify-end gap-2">
        <Button variant="secondary" size="sm" type="button" onClick={onClose} className="whitespace-nowrap">
          Cerrar
        </Button>
        <Button
          variant="primary"
          size="sm"
          type="button"
          disabled={totalHits === 0}
          onClick={handleReplaceAll}
          className="whitespace-nowrap"
        >
          Reemplazar todo ({totalHits})
        </Button>
      </div>
    </aside>
  );
};
