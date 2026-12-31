import { useEffect } from 'react';
import { useMindMapStore } from './useMindMapStore';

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      // Command Palette (Ctrl + K / Cmd + K)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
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

      // Save Map (Ctrl + S / Cmd + S)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSaveMap?.();
        return;
      }

      // Fullscreen toggle (F11)
      if (e.key === 'F11') {
        e.preventDefault();
        onToggleFullscreen?.();
        return;
      }

      // Shortcuts help modal (?)
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        onOpenShortcuts?.();
        return;
      }

      // Presentation Mode toggle (F5)
      if (e.key === 'F5') {
        e.preventDefault();
        setIsPresentationMode((p) => !p);
        return;
      }

      // Presentation Mode active guard
      if (isPresentationMode) return;

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      // History Timeline (Ctrl + Shift + H / Cmd + Shift + H)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        onOpenHistoryTimeline?.();
        return;
      }

      // Find & Replace (Ctrl + H / Cmd + H)
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'h') {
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

      // Select All Nodes (Ctrl + A / Cmd + A)
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        selectAllNodes();
        return;
      }

      // Copy / Cut / Paste
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyNode();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x') {
        e.preventDefault();
        handleCutNode();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handlePasteNode();
        return;
      }

      // Search & Filter (Ctrl + F)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsFilterBarOpen((f) => !f);
        return;
      }

      // Outline Side Panel Toggle (Alt + O)
      if (e.altKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setIsOutlineOpen((o) => !o);
        return;
      }

      // ToolPanel Toggle (Alt + P)
      if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsToolPanelOpen((t) => !t);
        return;
      }

      // Add Child (Tab / Insert)
      if (e.key === 'Tab' || e.key === 'Insert') {
        e.preventDefault();
        handleAddChild();
        return;
      }

      // Add Sibling (Enter)
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddSibling();
        return;
      }

      // Edit Text (F2)
      if (e.key === 'F2') {
        e.preventDefault();
        if (selectedNodeId) {
          setEditingNodeId(selectedNodeId);
        }
        return;
      }

      // Fold / Unfold (Space)
      if (e.key === ' ') {
        e.preventDefault();
        handleToggleFold();
        return;
      }

      // Delete Node (Delete / Backspace)
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteNode();
        return;
      }

      // Escape -> Exit Selection Mode & Select Root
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
