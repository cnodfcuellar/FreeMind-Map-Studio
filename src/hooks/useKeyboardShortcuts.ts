import { useEffect, useState } from 'react';
import { useMindMapStore } from './useMindMapStore';
import {
  loadShortcuts,
  matchesShortcutCombo,
  SHORTCUTS_CHANGED_EVENT,
  type ShortcutId,
} from '../utils/shortcutsRegistry';

interface UseKeyboardShortcutsProps {
  isAnyModalOpen: boolean;
  onCloseModals: () => void;
  onToggleCommandPalette?: () => void;
  onOpenHistoryTimeline?: () => void;
  onOpenFindReplace?: () => void;
  onSaveMap?: () => void;
  onToggleFullscreen?: () => void;
  onOpenShortcuts?: () => void;
}

export function useKeyboardShortcuts({
  isAnyModalOpen,
  onCloseModals,
  onToggleCommandPalette,
  onOpenHistoryTimeline,
  onOpenFindReplace,
  onSaveMap,
  onToggleFullscreen,
  onOpenShortcuts,
}: UseKeyboardShortcutsProps) {
  const {
    mindMap,
    selectedNodeId,
    isPresentationMode,
    isSelectionMode,
    setIsPresentationMode,
    setSelectedNodeId,
    setEditingNodeId,
    setIsOutlineOpen,
    setIsToolPanelOpen,
    setIsFilterBarOpen,
    setIsSelectionMode,
    handleUndo,
    handleRedo,
    handleCopyNode,
    handleCutNode,
    handlePasteNode,
    handleAddChild,
    handleAddSibling,
    handleToggleFold,
    handleDeleteNode,
    selectAllNodes,
    handleCopyFormat,
    handlePasteFormat,
  } = useMindMapStore();

  const [shortcuts, setShortcuts] = useState<Record<ShortcutId, string>>(() => loadShortcuts());

  useEffect(() => {
    const sync = () => setShortcuts(loadShortcuts());
    window.addEventListener(SHORTCUTS_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SHORTCUTS_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      // Command Palette (siempre accesible incluso escribiendo)
      if (matchesShortcutCombo(e, shortcuts.commandPalette)) {
        e.preventDefault();
        if (isTyping) {
          (activeEl as HTMLElement).blur();
          setEditingNodeId(null);
        }
        onToggleCommandPalette?.();
        return;
      }

      if (isTyping) {
        if (e.key === 'Escape') {
          (activeEl as HTMLElement).blur();
          setEditingNodeId(null);
        }
        return;
      }

      // Modals Open Guard
      if (isAnyModalOpen) {
        if (e.key === 'Escape') {
          onCloseModals();
        }
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.save)) {
        e.preventDefault();
        onSaveMap?.();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.fullscreen)) {
        e.preventDefault();
        onToggleFullscreen?.();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.shortcuts)) {
        e.preventDefault();
        onOpenShortcuts?.();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.presentation)) {
        e.preventDefault();
        setIsPresentationMode((p) => !p);
        return;
      }

      if (isPresentationMode) return;

      // Undo / Redo (además de Ctrl+Shift+Z estándar)
      if (matchesShortcutCombo(e, shortcuts.undo)) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (
        matchesShortcutCombo(e, shortcuts.redo) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.historyTimeline)) {
        e.preventDefault();
        onOpenHistoryTimeline?.();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.findReplace)) {
        e.preventDefault();
        onOpenFindReplace?.();
        return;
      }

      // Copy / Paste Format (Alt + Shift + C / V)
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey) {
        const lower = e.key.toLowerCase();
        if (lower === 'c') {
          e.preventDefault();
          handleCopyFormat();
          return;
        }
        if (lower === 'v') {
          e.preventDefault();
          handlePasteFormat();
          return;
        }
      }

      if (matchesShortcutCombo(e, shortcuts.selectAll)) {
        e.preventDefault();
        selectAllNodes();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.copy)) {
        e.preventDefault();
        handleCopyNode();
        return;
      }
      if (matchesShortcutCombo(e, shortcuts.cut)) {
        e.preventDefault();
        handleCutNode();
        return;
      }
      if (matchesShortcutCombo(e, shortcuts.paste)) {
        e.preventDefault();
        handlePasteNode();
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.filterBar)) {
        e.preventDefault();
        setIsFilterBarOpen((f) => !f);
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.outline)) {
        e.preventDefault();
        setIsOutlineOpen((o) => !o);
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.toolPanel)) {
        e.preventDefault();
        setIsToolPanelOpen((t) => !t);
        return;
      }

      // Zoom keyboard shortcuts (Ctrl + =/+, Ctrl + -, Ctrl + 0)
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('mindmap-zoom', { detail: 'in' }));
          return;
        }
        if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('mindmap-zoom', { detail: 'out' }));
          return;
        }
        if (e.key === '0') {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('mindmap-zoom', { detail: 'reset' }));
          return;
        }
      }

      const liveState = useMindMapStore.getState();

      if (matchesShortcutCombo(e, shortcuts.addChild) || (e.key === 'Insert' && shortcuts.addChild === 'Tab')) {
        if (liveState.selectedNodeId) {
          e.preventDefault();
          liveState.handleAddChild();
        }
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.addSibling)) {
        if (liveState.selectedNodeId) {
          e.preventDefault();
          liveState.handleAddSibling();
        }
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.deleteNode)) {
        if (liveState.selectedNodeId && liveState.selectedNodeId !== liveState.mindMap.rootId) {
          e.preventDefault();
          liveState.handleDeleteNode();
        }
        return;
      }

      if (matchesShortcutCombo(e, shortcuts.toggleFold)) {
        if (liveState.selectedNodeId) {
          e.preventDefault();
          liveState.handleToggleFold();
        }
        return;
      }

      if (e.key === 'F2' && selectedNodeId) {
        e.preventDefault();
        setEditingNodeId(selectedNodeId);
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isSelectionMode) {
          setIsSelectionMode(false);
        }
        setSelectedNodeId(mindMap.rootId);
        return;
      }

      // Arrow Keys Navigation
      if (selectedNodeId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const curr = mindMap.nodes[selectedNodeId];
        if (!curr) return;

        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          if (curr.parentId) {
            const parent = mindMap.nodes[curr.parentId];
            if (parent && parent.children) {
              const idx = parent.children.indexOf(curr.id);
              if (e.key === 'ArrowUp' && idx > 0) {
                setSelectedNodeId(parent.children[idx - 1]);
              } else if (e.key === 'ArrowDown' && idx < parent.children.length - 1) {
                setSelectedNodeId(parent.children[idx + 1]);
              }
            }
          }
        } else if (e.key === 'ArrowRight') {
          if (curr.id === mindMap.rootId) {
            const rightChild = curr.children.find((cid) => mindMap.nodes[cid]?.side === 'right');
            if (rightChild) setSelectedNodeId(rightChild);
          } else if (curr.side === 'right' && !curr.folded && curr.children.length > 0) {
            setSelectedNodeId(curr.children[0]);
          } else if (curr.side === 'left' && curr.parentId) {
            setSelectedNodeId(curr.parentId);
          }
        } else if (e.key === 'ArrowLeft') {
          if (curr.id === mindMap.rootId) {
            const leftChild = curr.children.find((cid) => mindMap.nodes[cid]?.side === 'left');
            if (leftChild) setSelectedNodeId(leftChild);
          } else if (curr.side === 'left' && !curr.folded && curr.children.length > 0) {
            setSelectedNodeId(curr.children[0]);
          } else if (curr.side === 'right' && curr.parentId) {
            setSelectedNodeId(curr.parentId);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    shortcuts,
    selectedNodeId,
    mindMap,
    isPresentationMode,
    isSelectionMode,
    isAnyModalOpen,
    onCloseModals,
    onToggleCommandPalette,
    onOpenHistoryTimeline,
    onOpenFindReplace,
    onSaveMap,
    onToggleFullscreen,
    onOpenShortcuts,
    handleAddChild,
    handleAddSibling,
    handleDeleteNode,
    handleToggleFold,
    handleUndo,
    handleRedo,
    handleCopyNode,
    handleCutNode,
    handlePasteNode,
    selectAllNodes,
    handleCopyFormat,
    handlePasteFormat,
    setIsPresentationMode,
    setEditingNodeId,
    setIsOutlineOpen,
    setIsToolPanelOpen,
    setIsFilterBarOpen,
    setIsSelectionMode,
    setSelectedNodeId,
  ]);
}
