import React, { useState, useMemo, useEffect } from 'react';
import type { MindMap, MindNode } from '../../types/mindmap';
import { collectMapTasks, formatDueDateShort } from '../../utils/tasksUtils';
import { Button } from '../atoms/Button';
import { CheckSquare, Calendar, LocateFixed, X } from 'lucide-react';

export interface TasksModalProps {
  isOpen: boolean;
  mindMap: MindMap;
  onClose: () => void;
  onToggleTaskCompleted: (nodeId: string) => void;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
  onJumpToNode: (nodeId: string) => void;
}

type TaskFilterTab = 'all' | 'overdue' | 'today' | 'upcoming' | 'done';

export const TasksModal: React.FC<TasksModalProps> = ({
  isOpen,
  mindMap,
  onClose,
  onToggleTaskCompleted,
  onUpdateNode,
  onJumpToNode,
}) => {
  const [tab, setTab] = useState<TaskFilterTab>('all');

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

  const summary = useMemo(() => collectMapTasks(mindMap), [mindMap]);

  const filteredTasks = useMemo(() => {
    if (tab === 'all') return summary.tasks;
    return summary.tasks.filter((t) => t.status === tab);
  }, [summary.tasks, tab]);

  if (!isOpen) return null;

  const tabs: Array<{ id: TaskFilterTab; label: string; count: number }> = [
    { id: 'all', label: 'Todas', count: summary.stats.total },
    { id: 'overdue', label: 'Vencidas', count: summary.stats.overdue },
    { id: 'today', label: 'Hoy', count: summary.stats.today },
    { id: 'upcoming', label: 'Próximas', count: summary.stats.upcoming },
    { id: 'done', label: 'Hechas', count: summary.stats.completed },
  ];

  return (
    <aside
      role="dialog"
      aria-label="Tareas del Mapa"
      className="absolute inset-y-0 right-0 z-20 w-84 max-w-full bg-[var(--sp-bg)] border-l border-[var(--sp-border)] shadow-xl flex flex-col h-full overflow-hidden select-none animate-in slide-in-from-right duration-150"
    >
      {/* Cabecera compacta alineada con ToolPanel */}
      <div className="px-3.5 py-2.5 border-b border-[var(--sp-border)] flex items-center justify-between gap-2 bg-[var(--sp-bg2)] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <CheckSquare className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <h2 className="font-semibold text-sm text-[var(--sp-text)] truncate">
            Tareas del Mapa
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar Tareas del Mapa"
          className="p-1 text-[var(--sp-muted)] hover:text-[var(--sp-text)] rounded-lg hover:bg-[var(--sp-hover)] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Cuerpo desplazable */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {/* Barra de progreso global */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[var(--sp-text)]">
              Progreso: {summary.stats.completed} / {summary.stats.total} hechas
            </span>
            <span className="font-bold text-amber-600 dark:text-amber-400">
              {summary.stats.completionPct}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--sp-bg2)] border border-[var(--sp-border)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${summary.stats.completionPct}%` }}
            />
          </div>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-1 flex-wrap">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold transition-colors cursor-pointer ${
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
        <div className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg2)] divide-y divide-[var(--sp-border)] overflow-hidden">
          {filteredTasks.length === 0 ? (
            <p className="p-4 text-center text-[11px] text-[var(--sp-muted)]">
              No hay tareas en esta vista. Asigna una fecha límite o porcentaje desde{' '}
              <strong className="text-[var(--sp-text)]">Propiedades → Texto</strong>.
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
                <div key={node.id} className="p-2.5 space-y-1.5 hover:bg-[var(--sp-hover)]">
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex items-start gap-2 flex-1 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => onToggleTaskCompleted(node.id)}
                        className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`font-semibold leading-snug break-words ${
                            isDone ? 'line-through text-[var(--sp-muted)]' : 'text-[var(--sp-text)]'
                          }`}
                        >
                          {node.text || '(Sin título)'}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] mt-0.5">
                          {dueDate && (
                            <span className={`inline-flex items-center gap-1 font-semibold ${statusColor}`}>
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
                    <button
                      type="button"
                      onClick={() => onJumpToNode(node.id)}
                      title="Ir al nodo en el mapa"
                      aria-label={`Ir al nodo ${node.text}`}
                      className="p-1 rounded-md border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-muted)] hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer shrink-0"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="pl-5">
                    <input
                      type="date"
                      aria-label={`Cambiar fecha límite de ${node.text}`}
                      value={dueDate || ''}
                      onChange={(e) =>
                        onUpdateNode(node.id, { dueDate: e.target.value || undefined })
                      }
                      className="w-full bg-[var(--sp-bg)] border border-[var(--sp-border)] rounded-md px-2 py-0.5 text-[10.5px] text-[var(--sp-text)] outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pie fijo inferior */}
      <div className="shrink-0 px-3.5 py-2.5 border-t border-[var(--sp-border)] bg-[var(--sp-bg2)] flex justify-end">
        <Button variant="secondary" size="sm" type="button" onClick={onClose} className="whitespace-nowrap">
          Cerrar
        </Button>
      </div>
    </aside>
  );
};
