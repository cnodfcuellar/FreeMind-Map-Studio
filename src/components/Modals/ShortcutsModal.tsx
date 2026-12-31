import React, { useState, useEffect } from 'react';
import { Keyboard, RotateCcw, AlertTriangle } from 'lucide-react';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import { Button } from '../atoms/Button';
import {
  SHORTCUT_DEFINITIONS,
  applyShortcutPreset,
  findShortcutConflict,
  formatKeyEventToCombo,
  loadShortcuts,
  resetShortcuts,
  saveShortcuts,
  type ShortcutId,
} from '../../utils/shortcutsRegistry';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  const [shortcuts, setShortcuts] = useState<Record<ShortcutId, string>>(() => loadShortcuts());
  const [editingId, setEditingId] = useState<ShortcutId | null>(null);
  const [pendingConflict, setPendingConflict] = useState<{
    targetId: ShortcutId;
    conflictId: ShortcutId;
    combo: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShortcuts(loadShortcuts());
    setEditingId(null);
    setPendingConflict(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !editingId) return;
    const handleCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setEditingId(null);
        setPendingConflict(null);
        return;
      }
      const combo = formatKeyEventToCombo(e);
      if (!combo) return;

      const conflict = findShortcutConflict(shortcuts, editingId, combo);
      if (conflict) {
        setPendingConflict({ targetId: editingId, conflictId: conflict, combo });
        return;
      }

      const next = saveShortcuts({ ...shortcuts, [editingId]: combo });
      setShortcuts(next);
      setEditingId(null);
      setPendingConflict(null);
    };
    window.addEventListener('keydown', handleCapture, true);
    return () => window.removeEventListener('keydown', handleCapture, true);
  }, [isOpen, editingId, shortcuts]);

  const handleForceOverwrite = () => {
    if (!pendingConflict) return;
    const nextMap = { ...shortcuts };
    nextMap[pendingConflict.conflictId] = '';
    nextMap[pendingConflict.targetId] = pendingConflict.combo;
    // Guardar solo con string válido: intercambiar el atajo previo al valor por defecto
    const prevCombo = shortcuts[pendingConflict.targetId];
    const resolved = saveShortcuts({
      ...shortcuts,
      [pendingConflict.targetId]: pendingConflict.combo,
      [pendingConflict.conflictId]: prevCombo,
    });
    setShortcuts(resolved);
    setEditingId(null);
    setPendingConflict(null);
  };

  const handleReset = () => {
    const next = resetShortcuts();
    setShortcuts(next);
    setEditingId(null);
    setPendingConflict(null);
  };

  const handlePreset = (preset: 'freemind' | 'freeplane') => {
    const next = applyShortcutPreset(preset);
    setShortcuts(next);
    setEditingId(null);
    setPendingConflict(null);
  };

  const getLabel = (id: ShortcutId) =>
    SHORTCUT_DEFINITIONS.find((d) => d.id === id)?.label || id;

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="lg">
      <ModalHeader
        title="Editor de Atajos de Teclado"
        subtitle="Haz clic en cualquier combinación para reasignarla (guardado local)"
        icon={<Keyboard className="w-5 h-5 text-blue-600" />}
        onClose={onClose}
      />

      {/* Presets y Reset */}
      <div className="px-5 py-2.5 border-b border-[var(--sp-border)] bg-[var(--sp-bg2)] flex items-center justify-between gap-2 flex-wrap text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[var(--sp-muted)] font-semibold mr-1">Perfil:</span>
          <button
            type="button"
            onClick={() => handlePreset('freemind')}
            className="px-2.5 py-1 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)] font-semibold text-[11px] cursor-pointer"
          >
            FreeMind Studio
          </button>
          <button
            type="button"
            onClick={() => handlePreset('freeplane')}
            className="px-2.5 py-1 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)] font-semibold text-[11px] cursor-pointer"
          >
            Freeplane Classic
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] font-semibold text-[11px] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Restablecer por defecto
        </button>
      </div>

      {/* Aviso de conflicto */}
      {pendingConflict && (
        <div className="mx-5 mt-3 p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>{pendingConflict.combo}</strong> ya está asignado a{' '}
              <strong>«{getLabel(pendingConflict.conflictId)}»</strong>. ¿Deseas intercambiarlos?
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPendingConflict(null)}
              className="px-2 py-1 rounded-md border border-amber-400/60 text-[10.5px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleForceOverwrite}
              className="px-2 py-1 rounded-md bg-amber-600 text-white text-[10.5px] font-semibold hover:bg-amber-700 cursor-pointer"
            >
              Intercambiar
            </button>
          </div>
        </div>
      )}

      {/* Lista editable */}
      <div className="p-5 overflow-y-auto space-y-1.5 text-xs max-h-[60vh]">
        {SHORTCUT_DEFINITIONS.map((def) => {
          const isCapturing = editingId === def.id;
          return (
            <div
              key={def.id}
              className="flex items-center justify-between py-2 border-b border-[var(--sp-border)] last:border-0 gap-3"
            >
              <div className="min-w-0">
                <div className="text-[var(--sp-text)] font-medium truncate">{def.label}</div>
                <div className="text-[10px] text-[var(--sp-muted)]">{def.category}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingConflict(null);
                  setEditingId(isCapturing ? null : def.id);
                }}
                title="Haz clic y pulsa la nueva combinación de teclas"
                className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                  isCapturing
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/20'
                    : 'border-[var(--sp-border)] bg-[var(--sp-bg2)] text-[var(--sp-text)] hover:border-blue-400'
                }`}
              >
                {isCapturing ? 'Pulsa una tecla...' : shortcuts[def.id]}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-[var(--sp-border)] bg-[var(--sp-bg2)] flex justify-end">
        <Button variant="primary" size="sm" onClick={onClose}>
          Listo
        </Button>
      </div>
    </ModalBackdrop>
  );
};
