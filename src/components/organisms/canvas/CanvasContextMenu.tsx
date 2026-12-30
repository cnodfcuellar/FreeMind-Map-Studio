import React, { useRef, useState, useLayoutEffect } from 'react';
import {
  Plus,
  FolderPlus,
  Edit2,
  Copy,
  Scissors,
  Clipboard,
  Link,
  Cloud,
  GitFork,
  MoveHorizontal,
  Trash2,
  Paintbrush,
  ClipboardCheck,
  Merge,
  Split,
  ArrowDownAZ,
  ListChecks,
  ChevronsUpDown,
  ChevronsDownUp,
  Pin,
  Crosshair,
  Braces,
  StickyNote,
  RotateCcw,
} from 'lucide-react';
import type { MindMap, ContextMenuState, NodeJoinSeparator, SortChildrenCriterion, SortDirection } from '../../../types/mindmap';
export type { ContextMenuState };

export interface CanvasContextMenuProps {
  contextMenu: ContextMenuState;
  mindMap: MindMap;
  selectedCount?: number;
  hasStyleClipboard?: boolean;
  isSelectionMode?: boolean;
  canCreateSummary?: boolean;
  onClose: () => void;
  onAddChildNode: (nodeId: string) => void;
  onAddSiblingNode: (nodeId: string) => void;
  onStartEditing: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onCopyNode: (nodeId: string) => void;
  onCopySingleNode?: (nodeId: string) => void;
  onCutNode: (nodeId: string) => void;
  onCutSingleNode?: (nodeId: string) => void;
  onPasteNode: (nodeId: string) => void;
  onPasteAsSibling?: (nodeId: string) => void;
  onOpenConnectorModal: (nodeId: string) => void;
  onToggleCloud: (nodeId: string) => void;
  onApplyStyleToChildren?: (nodeId: string) => void;
  onApplyStyleToSiblings?: (nodeId: string) => void;
  onCopyFormat?: (nodeId: string) => void;
  onPasteFormat?: (nodeId: string) => void;
  onJoinSelectedNodes?: (separator: NodeJoinSeparator) => void;
  onSplitNodeLines?: (nodeId: string) => void;
  onSortChildren?: (nodeId: string, criterion: SortChildrenCriterion, direction: SortDirection) => void;
  onUnfoldOneLevel?: (nodeId: string) => void;
  onFoldOneLevel?: (nodeId: string) => void;
  onToggleAlwaysUnfolded?: (nodeId: string) => void;
  onToggleSelectionMode?: () => void;
  onCreateSummaryNode?: () => void;
  onAddFreeNode?: (x?: number, y?: number) => void;
  onToggleFreeFloating?: (nodeId: string) => void;
  onResetChildLayout?: (nodeId: string) => void;
}

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  contextMenu,
  mindMap,
  selectedCount = 1,
  hasStyleClipboard = false,
  isSelectionMode = false,
  canCreateSummary = false,
  onClose,
  onAddChildNode,
  onAddSiblingNode,
  onStartEditing,
  onDeleteNode,
  onCopyNode,
  onCopySingleNode,
  onCutNode,
  onCutSingleNode,
  onPasteNode,
  onPasteAsSibling,
  onOpenConnectorModal,
  onToggleCloud,
  onApplyStyleToChildren,
  onApplyStyleToSiblings,
  onCopyFormat,
  onPasteFormat,
  onJoinSelectedNodes,
  onSplitNodeLines,
  onSortChildren,
  onUnfoldOneLevel,
  onFoldOneLevel,
  onToggleAlwaysUnfolded,
  onToggleSelectionMode,
  onCreateSummaryNode,
  onAddFreeNode,
  onToggleFreeFloating,
  onResetChildLayout,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: contextMenu.x, y: contextMenu.y });

  useLayoutEffect(() => {
    if (!contextMenu.visible) return;
    const el = menuRef.current;
    if (!el) {
      setPos({ x: contextMenu.x, y: contextMenu.y });
      return;
    }
    const rect = el.getBoundingClientRect();
    const margin = 12;
    const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - rect.height - margin);
    setPos({
      x: Math.min(Math.max(margin, contextMenu.x), maxX),
      y: Math.min(Math.max(margin, contextMenu.y), maxY),
    });
  }, [contextMenu.visible, contextMenu.x, contextMenu.y, contextMenu.nodeId]);

  if (!contextMenu.visible) return null;

  const activeNode = contextMenu.nodeId ? mindMap.nodes[contextMenu.nodeId] : null;
  const hasChildren = Boolean(activeNode && activeNode.children.length > 0);
  const isRootNode = contextMenu.nodeId === mindMap.rootId;
  const canSplitNow = Boolean(
    activeNode &&
      (activeNode.text?.includes('\n') ||
        activeNode.text?.includes(',') ||
        activeNode.body?.includes('\n') ||
        activeNode.body?.includes(',') ||
        activeNode.note?.includes('\n---') ||
        (activeNode.images && activeNode.images.length >= 2))
  );

  return (
    <div
      ref={menuRef}
      style={{ top: `${pos.y}px`, left: `${pos.x}px` }}
      className="fixed z-50 bg-white/98 backdrop-blur-md rounded-xl border border-slate-200/90 shadow-2xl py-1.5 min-w-56 max-h-[calc(100vh-24px)] overflow-y-auto text-xs text-slate-700 font-medium animate-in fade-in zoom-in-95 duration-100 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {contextMenu.nodeId ? (
        <>
          <button
            type="button"
            onClick={() => {
              onAddChildNode(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-3.5 h-3.5 text-blue-600" /> Agregar Nodo Hijo
            </span>
            <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
              Tab
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddSiblingNode(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <FolderPlus className="w-3.5 h-3.5 text-emerald-600" /> Agregar Nodo Hermano
            </span>
            <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
              Enter
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onStartEditing(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Edit2 className="w-3.5 h-3.5 text-indigo-600" /> Editar Texto
            </span>
            <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
              F2
            </kbd>
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={() => {
              onCopyNode(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Copy className="w-3.5 h-3.5 text-slate-500" /> {hasChildren ? 'Copiar Rama' : 'Copiar Nodo'}
            </span>
            <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
              Ctrl+C
            </kbd>
          </button>

          {hasChildren && onCopySingleNode && (
            <button
              type="button"
              onClick={() => {
                onCopySingleNode(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 pl-5 text-slate-600">
                Copiar solo Nodo
              </span>
            </button>
          )}

          {!isRootNode && (
            <>
              <button
                type="button"
                onClick={() => {
                  onCutNode(contextMenu.nodeId!);
                  onClose();
                }}
                className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Scissors className="w-3.5 h-3.5 text-slate-500" /> {hasChildren ? 'Cortar Rama' : 'Cortar Nodo'}
                </span>
                <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                  Ctrl+X
                </kbd>
              </button>

              {hasChildren && onCutSingleNode && (
                <button
                  type="button"
                  onClick={() => {
                    onCutSingleNode(contextMenu.nodeId!);
                    onClose();
                  }}
                  className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 pl-5 text-slate-600">
                    Cortar solo Nodo
                  </span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => {
              onPasteNode(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Clipboard className="w-3.5 h-3.5 text-slate-500" /> Pegar como Hijo
            </span>
            <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
              Ctrl+V
            </kbd>
          </button>

          {!isRootNode && onPasteAsSibling && (
            <button
              type="button"
              onClick={() => {
                onPasteAsSibling(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 pl-5 text-slate-600">
                Pegar como Hermano
              </span>
            </button>
          )}

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={() => {
              onOpenConnectorModal(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <Link className="w-3.5 h-3.5 text-cyan-600" /> Crear Conector a otro nodo
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleCloud(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5 text-amber-500" /> Alternar Nube de Rama
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={() => {
              onApplyStyleToChildren?.(contextMenu.nodeId!);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <GitFork className="w-3.5 h-3.5 text-blue-600" /> Aplicar Estilo a Hijos
          </button>

          {contextMenu.nodeId !== mindMap.rootId && (
            <button
              type="button"
              onClick={() => {
                onApplyStyleToSiblings?.(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <MoveHorizontal className="w-3.5 h-3.5 text-indigo-600" /> Aplicar Estilo a Hermanos
            </button>
          )}

          {(onCopyFormat || onPasteFormat) && (
            <>
              {onCopyFormat && (
                <button
                  type="button"
                  onClick={() => {
                    onCopyFormat(contextMenu.nodeId!);
                    onClose();
                  }}
                  className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Paintbrush className="w-3.5 h-3.5 text-violet-600" /> Copiar Formato
                  </span>
                  <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                    Alt+Shift+C
                  </kbd>
                </button>
              )}
              {onPasteFormat && (
                <button
                  type="button"
                  disabled={!hasStyleClipboard}
                  onClick={() => {
                    onPasteFormat(contextMenu.nodeId!);
                    onClose();
                  }}
                  className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
                >
                  <span className="flex items-center gap-2">
                    <ClipboardCheck className="w-3.5 h-3.5 text-violet-600" /> Pegar Formato
                  </span>
                  <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                    Alt+Shift+V
                  </kbd>
                </button>
              )}
            </>
          )}

          {((selectedCount >= 2 && onJoinSelectedNodes) ||
            Boolean(onSplitNodeLines) ||
            (hasChildren && onSortChildren) ||
            (hasChildren && (onUnfoldOneLevel || onFoldOneLevel || onToggleAlwaysUnfolded))) && (
            <div className="my-1 border-t border-slate-100" />
          )}

          {selectedCount >= 2 && onJoinSelectedNodes && (
            <button
              type="button"
              onClick={() => {
                onJoinSelectedNodes('\n');
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <Merge className="w-3.5 h-3.5 text-sky-600" /> Unir Nodos Seleccionados ({selectedCount})
            </button>
          )}

          {onSplitNodeLines && (
            <button
              type="button"
              disabled={!canSplitNow}
              title={
                canSplitNow
                  ? 'Divide el nodo en hijos por líneas, comas, notas o imágenes'
                  : 'Añade líneas, comas o edita el texto y pulsa Alt+S para dividir en el cursor'
              }
              onClick={() => {
                onSplitNodeLines(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
            >
              <span className="flex items-center gap-2">
                <Split className="w-3.5 h-3.5 text-teal-600" /> Dividir en Hijos
              </span>
              <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                Alt+S
              </kbd>
            </button>
          )}

          {hasChildren && onSortChildren && (
            <>
              <button
                type="button"
                onClick={() => {
                  onSortChildren(contextMenu.nodeId!, 'alpha', 'asc');
                  onClose();
                }}
                className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <ArrowDownAZ className="w-3.5 h-3.5 text-slate-600" /> Ordenar Hijos (A→Z)
              </button>
              <button
                type="button"
                onClick={() => {
                  onSortChildren(contextMenu.nodeId!, 'progress', 'asc');
                  onClose();
                }}
                className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5 text-emerald-600" /> Ordenar Hijos (Progreso)
              </button>
            </>
          )}

          {hasChildren && onUnfoldOneLevel && (
            <button
              type="button"
              onClick={() => {
                onUnfoldOneLevel(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-600" /> Desplegar +1 Nivel
            </button>
          )}

          {hasChildren && onFoldOneLevel && (
            <button
              type="button"
              onClick={() => {
                onFoldOneLevel(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <ChevronsDownUp className="w-3.5 h-3.5 text-indigo-600" /> Plegar −1 Nivel
            </button>
          )}

          {hasChildren && onToggleAlwaysUnfolded && (
            <button
              type="button"
              onClick={() => {
                onToggleAlwaysUnfolded(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Pin className={`w-3.5 h-3.5 ${activeNode?.alwaysUnfolded ? 'text-emerald-600' : 'text-slate-500'}`} />
                Siempre Desplegado
              </span>
              {activeNode?.alwaysUnfolded && (
                <span className="text-[10px] font-bold text-emerald-600">Activo</span>
              )}
            </button>
          )}

          {canCreateSummary && onCreateSummaryNode && (
            <button
              type="button"
              onClick={() => {
                onCreateSummaryNode();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <Braces className="w-3.5 h-3.5 text-indigo-600" /> Crear Nodo Resumen {'{'}
            </button>
          )}

          {!isRootNode && onToggleFreeFloating && (
            <button
              type="button"
              onClick={() => {
                onToggleFreeFloating(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
            >
              <StickyNote className="w-3.5 h-3.5 text-amber-500" />{' '}
              {activeNode?.isFreeFloating ? 'Reincorporar al Árbol' : 'Hacer Nodo Flotante'}
            </button>
          )}

          {activeNode?.childLayout && onResetChildLayout && (
            <button
              type="button"
              onClick={() => {
                onResetChildLayout(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-500" /> Restablecer Disposición de Rama
            </button>
          )}

          {onToggleSelectionMode && (
            <button
              type="button"
              onClick={() => {
                onToggleSelectionMode();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Crosshair className={`w-3.5 h-3.5 ${isSelectionMode ? 'text-blue-600' : 'text-slate-500'}`} />
                Modo Selección
              </span>
              {isSelectionMode && (
                <span className="text-[10px] font-bold text-blue-600">Activo</span>
              )}
            </button>
          )}

          {contextMenu.nodeId !== mindMap.rootId && (
            <>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  onDeleteNode(contextMenu.nodeId!);
                  onClose();
                }}
                className="w-full px-3 py-1.5 text-left flex items-center justify-between text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar Nodo
                </span>
                <kbd className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-mono">
                  Supr
                </kbd>
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              onAddChildNode(mindMap.rootId);
              onClose();
            }}
            className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600" /> Agregar Rama Principal
          </button>
          {onAddFreeNode && (
            <button
              type="button"
              onClick={() => {
                onAddFreeNode();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <StickyNote className="w-3.5 h-3.5 text-amber-500" /> Nuevo Nodo Flotante
              </span>
              <kbd className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                Ctrl+Clic
              </kbd>
            </button>
          )}
          {canCreateSummary && onCreateSummaryNode && (
            <button
              type="button"
              onClick={() => {
                onCreateSummaryNode();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <Braces className="w-3.5 h-3.5 text-indigo-600" /> Crear Nodo Resumen {'{'}
            </button>
          )}

          {!isRootNode && onToggleFreeFloating && (
            <button
              type="button"
              onClick={() => {
                onToggleFreeFloating(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
            >
              <StickyNote className="w-3.5 h-3.5 text-amber-500" />{' '}
              {activeNode?.isFreeFloating ? 'Reincorporar al Árbol' : 'Hacer Nodo Flotante'}
            </button>
          )}

          {activeNode?.childLayout && onResetChildLayout && (
            <button
              type="button"
              onClick={() => {
                onResetChildLayout(contextMenu.nodeId!);
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-500" /> Restablecer Disposición de Rama
            </button>
          )}

          {onToggleSelectionMode && (
            <button
              type="button"
              onClick={() => {
                onToggleSelectionMode();
                onClose();
              }}
              className="w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Crosshair className={`w-3.5 h-3.5 ${isSelectionMode ? 'text-blue-600' : 'text-slate-500'}`} />
                Modo Selección
              </span>
              {isSelectionMode && (
                <span className="text-[10px] font-bold text-blue-600">Activo</span>
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
};
