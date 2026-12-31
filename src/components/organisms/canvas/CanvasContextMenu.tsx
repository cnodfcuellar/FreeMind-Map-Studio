import React, { useRef, useState, useLayoutEffect, useEffect, useMemo } from 'react';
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
  Anchor,
  Minimize2,
  Maximize2,
  Search,
  X,
  Lock,
  Unlock,
} from 'lucide-react';
import type { MindMap, ContextMenuState, NodeJoinSeparator, SortChildrenCriterion, SortDirection } from '../../../types/mindmap';
export type { ContextMenuState };

type MenuTabId = 'branch' | 'style' | 'link' | 'clipboard';

interface MenuActionItem {
  id: string;
  label: string;
  category: MenuTabId | 'quick';
  categoryLabel: string;
  icon: React.ReactNode;
  shortcut?: string;
  badge?: string;
  badgeClassName?: string;
  danger?: boolean;
  disabled?: boolean;
  title?: string;
  keywords?: string;
  onSelect: () => void;
}

const normalizeSearch = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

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
  linkAnchorNodeId?: string | null;
  onSetLinkAnchor?: (nodeId: string) => void;
  onLinkToAnchor?: (sourceNodeId: string) => void;
  onToggleMinimized?: (nodeId: string) => void;
  onOpenPasswordModal?: (nodeId: string) => void;
}

const TABS: Array<{ id: MenuTabId; label: string }> = [
  { id: 'branch', label: 'Rama' },
  { id: 'style', label: 'Estilo' },
  { id: 'link', label: 'Enlace' },
  { id: 'clipboard', label: 'Portap.' },
];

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
  linkAnchorNodeId = null,
  onSetLinkAnchor,
  onLinkToAnchor,
  onToggleMinimized,
  onOpenPasswordModal,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState({ x: contextMenu.x, y: contextMenu.y });
  const [activeTab, setActiveTab] = useState<MenuTabId>('branch');
  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);

  useEffect(() => {
    if (!contextMenu.visible) return;
    setActiveTab('branch');
    setQuery('');
    setFocusedIndex(0);
    if (contextMenu.nodeId) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus({ preventScroll: true });
      });
    }
  }, [contextMenu.visible, contextMenu.nodeId, contextMenu.x, contextMenu.y]);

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
  }, [contextMenu.visible, contextMenu.x, contextMenu.y, contextMenu.nodeId, activeTab, query]);

  const nodeId = contextMenu.nodeId;
  const activeNode = nodeId ? mindMap.nodes[nodeId] : null;
  const hasChildren = Boolean(activeNode && activeNode.children.length > 0);
  const isRootNode = nodeId === mindMap.rootId;
  const canSplitNow = Boolean(
    activeNode &&
      (activeNode.text?.includes('\n') ||
        activeNode.text?.includes(',') ||
        activeNode.body?.includes('\n') ||
        activeNode.body?.includes(',') ||
        activeNode.note?.includes('\n---') ||
        (activeNode.images && activeNode.images.length >= 2))
  );

  const runAction = (action: () => void) => {
    action();
    onClose();
  };

  const tabActions = useMemo<Record<MenuTabId, MenuActionItem[]>>(() => {
    if (!nodeId) {
      return { branch: [], style: [], link: [], clipboard: [] };
    }

    const branch: MenuActionItem[] = [];
    if (hasChildren && onUnfoldOneLevel) {
      branch.push({
        id: 'unfold-one',
        label: 'Desplegar +1 Nivel',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
        keywords: 'abrir expandir hijos nivel',
        onSelect: () => onUnfoldOneLevel(nodeId),
      });
    }
    if (hasChildren && onFoldOneLevel) {
      branch.push({
        id: 'fold-one',
        label: 'Plegar −1 Nivel',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <ChevronsDownUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
        keywords: 'cerrar contraer colapsar nivel',
        onSelect: () => onFoldOneLevel(nodeId),
      });
    }
    if (hasChildren && onToggleAlwaysUnfolded) {
      branch.push({
        id: 'always-unfolded',
        label: 'Siempre Desplegado',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <Pin className={`w-3.5 h-3.5 ${activeNode?.alwaysUnfolded ? 'text-emerald-600' : 'text-[var(--sp-muted)]'}`} />,
        badge: activeNode?.alwaysUnfolded ? 'Activo' : undefined,
        badgeClassName: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        keywords: 'fijar pin abierto',
        onSelect: () => onToggleAlwaysUnfolded(nodeId),
      });
    }
    if (hasChildren && onSortChildren) {
      branch.push({
        id: 'sort-alpha',
        label: 'Ordenar Hijos (A→Z)',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <ArrowDownAZ className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />,
        keywords: 'alfabetico organizar ordenar',
        onSelect: () => onSortChildren(nodeId, 'alpha', 'asc'),
      });
      branch.push({
        id: 'sort-progress',
        label: 'Ordenar Hijos (Progreso)',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <ListChecks className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
        keywords: 'avance porcentaje tareas ordenar',
        onSelect: () => onSortChildren(nodeId, 'progress', 'asc'),
      });
    }
    if (selectedCount >= 2 && onJoinSelectedNodes) {
      branch.push({
        id: 'join-selected',
        label: `Unir Nodos Seleccionados (${selectedCount})`,
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <Merge className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
        keywords: 'fusionar combinar juntar',
        onSelect: () => onJoinSelectedNodes('\n'),
      });
    }
    if (onSplitNodeLines) {
      branch.push({
        id: 'split-node',
        label: 'Dividir en Hijos',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <Split className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />,
        shortcut: 'Alt+S',
        disabled: !canSplitNow,
        title: canSplitNow
          ? 'Divide el nodo en hijos por líneas, comas, notas o imágenes'
          : 'Añade líneas, comas o edita el texto y pulsa Alt+S para dividir en el cursor',
        keywords: 'separar partir lineas comas',
        onSelect: () => onSplitNodeLines(nodeId),
      });
    }
    if (canCreateSummary && onCreateSummaryNode) {
      branch.push({
        id: 'create-summary',
        label: 'Crear Nodo Resumen {',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <Braces className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
        keywords: 'llave corchete agrupar conclusion',
        onSelect: () => onCreateSummaryNode(),
      });
    }
    if (!isRootNode && onToggleFreeFloating) {
      branch.push({
        id: 'toggle-floating',
        label: activeNode?.isFreeFloating ? 'Reincorporar al Árbol' : 'Hacer Nodo Flotante',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <StickyNote className="w-3.5 h-3.5 text-amber-500" />,
        keywords: 'libre suelto flotar reconectar arbol',
        onSelect: () => onToggleFreeFloating(nodeId),
      });
    }
    if (activeNode?.childLayout && onResetChildLayout) {
      branch.push({
        id: 'reset-layout',
        label: 'Restablecer Disposición de Rama',
        category: 'branch',
        categoryLabel: 'Rama',
        icon: <RotateCcw className="w-3.5 h-3.5 text-blue-500" />,
        keywords: 'layout reiniciar reset heredar',
        onSelect: () => onResetChildLayout(nodeId),
      });
    }

    const style: MenuActionItem[] = [
      {
        id: 'toggle-cloud',
        label: 'Alternar Nube de Rama',
        category: 'style',
        categoryLabel: 'Estilo',
        icon: <Cloud className="w-3.5 h-3.5 text-amber-500" />,
        keywords: 'cloud grupo fondo contorno',
        onSelect: () => onToggleCloud(nodeId),
      },
    ];
    if (onCopyFormat) {
      style.push({
        id: 'copy-format',
        label: 'Copiar Formato',
        category: 'style',
        categoryLabel: 'Estilo',
        icon: <Paintbrush className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />,
        shortcut: 'Alt+Shift+C',
        keywords: 'estilo color fuente brocha',
        onSelect: () => onCopyFormat(nodeId),
      });
    }
    if (onPasteFormat) {
      style.push({
        id: 'paste-format',
        label: 'Pegar Formato',
        category: 'style',
        categoryLabel: 'Estilo',
        icon: <ClipboardCheck className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />,
        shortcut: 'Alt+Shift+V',
        disabled: !hasStyleClipboard,
        keywords: 'aplicar estilo brocha',
        onSelect: () => onPasteFormat(nodeId),
      });
    }
    if (onApplyStyleToChildren) {
      style.push({
        id: 'style-children',
        label: 'Aplicar Estilo a Hijos',
        category: 'style',
        categoryLabel: 'Estilo',
        icon: <GitFork className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />,
        keywords: 'propagar descendientes formato',
        onSelect: () => onApplyStyleToChildren(nodeId),
      });
    }
    if (!isRootNode && onApplyStyleToSiblings) {
      style.push({
        id: 'style-siblings',
        label: 'Aplicar Estilo a Hermanos',
        category: 'style',
        categoryLabel: 'Estilo',
        icon: <MoveHorizontal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
        keywords: 'propagar nivel formato',
        onSelect: () => onApplyStyleToSiblings(nodeId),
      });
    }

    const link: MenuActionItem[] = [
      {
        id: 'create-connector',
        label: 'Crear Conector a otro nodo',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: <Link className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />,
        keywords: 'flecha curva relacion conectar',
        onSelect: () => onOpenConnectorModal(nodeId),
      },
    ];
    if (onSetLinkAnchor) {
      link.push({
        id: 'set-anchor',
        label: 'Fijar Ancla de Enlace',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: <Anchor className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />,
        badge: linkAnchorNodeId === nodeId ? 'Anclada' : undefined,
        badgeClassName: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
        keywords: 'destino interno link ancla',
        onSelect: () => onSetLinkAnchor(nodeId),
      });
    }
    if (onLinkToAnchor && linkAnchorNodeId && linkAnchorNodeId !== nodeId) {
      link.push({
        id: 'link-to-anchor',
        label: 'Enlazar hacia Ancla',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: <Link className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />,
        keywords: 'referencia salto interno ancla',
        onSelect: () => onLinkToAnchor(nodeId),
      });
    }
    if (onToggleMinimized) {
      link.push({
        id: 'toggle-minimized',
        label: activeNode?.minimized ? 'Restaurar Nodo' : 'Minimizar Nodo',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: activeNode?.minimized ? (
          <Maximize2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Minimize2 className="w-3.5 h-3.5 text-[var(--sp-muted)]" />
        ),
        keywords: 'compactar tooltip truncar ocultar',
        onSelect: () => onToggleMinimized(nodeId),
      });
    }
    if (onToggleSelectionMode) {
      link.push({
        id: 'toggle-selection-mode',
        label: 'Modo Selección',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: <Crosshair className={`w-3.5 h-3.5 ${isSelectionMode ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--sp-muted)]'}`} />,
        badge: isSelectionMode ? 'Activo' : undefined,
        badgeClassName: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
        keywords: 'marquee caja multiple cruz seleccionar',
        onSelect: () => onToggleSelectionMode(),
      });
    }
    if (onOpenPasswordModal) {
      const isLocked = Boolean(activeNode?.encryptedBranch);
      link.push({
        id: 'toggle-password-lock',
        label: isLocked ? 'Desbloquear Rama' : 'Bloquear con Contraseña',
        category: 'link',
        categoryLabel: 'Enlace',
        icon: isLocked ? (
          <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        ),
        badge: isLocked ? 'AES' : undefined,
        badgeClassName: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
        keywords: 'cifrar seguridad password proteger candado',
        onSelect: () => onOpenPasswordModal(nodeId),
      });
    }

    const clipboard: MenuActionItem[] = [
      {
        id: 'copy-branch',
        label: hasChildren ? 'Copiar Rama' : 'Copiar Nodo',
        category: 'clipboard',
        categoryLabel: 'Portap.',
        icon: <Copy className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
        shortcut: 'Ctrl+C',
        keywords: 'duplicar portapapeles',
        onSelect: () => onCopyNode(nodeId),
      },
    ];
    if (hasChildren && onCopySingleNode) {
      clipboard.push({
        id: 'copy-single',
        label: 'Copiar solo Nodo',
        category: 'clipboard',
        categoryLabel: 'Portap.',
        icon: <Copy className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
        keywords: 'sin hijos unitario',
        onSelect: () => onCopySingleNode(nodeId),
      });
    }
    if (!isRootNode) {
      clipboard.push({
        id: 'cut-branch',
        label: hasChildren ? 'Cortar Rama' : 'Cortar Nodo',
        category: 'clipboard',
        categoryLabel: 'Portap.',
        icon: <Scissors className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
        shortcut: 'Ctrl+X',
        keywords: 'mover portapapeles',
        onSelect: () => onCutNode(nodeId),
      });
      if (hasChildren && onCutSingleNode) {
        clipboard.push({
          id: 'cut-single',
          label: 'Cortar solo Nodo',
          category: 'clipboard',
          categoryLabel: 'Portap.',
          icon: <Scissors className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
          keywords: 'sin hijos unitario',
          onSelect: () => onCutSingleNode(nodeId),
        });
      }
    }
    clipboard.push({
      id: 'paste-child',
      label: 'Pegar como Hijo',
      category: 'clipboard',
      categoryLabel: 'Portap.',
      icon: <Clipboard className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
      shortcut: 'Ctrl+V',
      keywords: 'insertar portapapeles',
      onSelect: () => onPasteNode(nodeId),
    });
    if (!isRootNode && onPasteAsSibling) {
      clipboard.push({
        id: 'paste-sibling',
        label: 'Pegar como Hermano',
        category: 'clipboard',
        categoryLabel: 'Portap.',
        icon: <Clipboard className="w-3.5 h-3.5 text-[var(--sp-muted)]" />,
        keywords: 'insertar al lado mismo nivel',
        onSelect: () => onPasteAsSibling(nodeId),
      });
    }

    return { branch, style, link, clipboard };
  }, [
    nodeId,
    activeNode,
    hasChildren,
    isRootNode,
    selectedCount,
    hasStyleClipboard,
    isSelectionMode,
    canCreateSummary,
    canSplitNow,
    linkAnchorNodeId,
    onUnfoldOneLevel,
    onFoldOneLevel,
    onToggleAlwaysUnfolded,
    onSortChildren,
    onJoinSelectedNodes,
    onSplitNodeLines,
    onCreateSummaryNode,
    onToggleFreeFloating,
    onResetChildLayout,
    onToggleCloud,
    onCopyFormat,
    onPasteFormat,
    onApplyStyleToChildren,
    onApplyStyleToSiblings,
    onOpenConnectorModal,
    onSetLinkAnchor,
    onLinkToAnchor,
    onToggleMinimized,
    onOpenPasswordModal,
    onToggleSelectionMode,
    onCopyNode,
    onCopySingleNode,
    onCutNode,
    onCutSingleNode,
    onPasteNode,
    onPasteAsSibling,
  ]);

  const quickSearchActions = useMemo<MenuActionItem[]>(() => {
    if (!nodeId) return [];
    const list: MenuActionItem[] = [
      {
        id: 'quick-add-child',
        label: 'Agregar Nodo Hijo',
        category: 'quick',
        categoryLabel: 'Rápidas',
        icon: <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />,
        shortcut: 'Tab',
        keywords: 'crear nuevo subnodo',
        onSelect: () => onAddChildNode(nodeId),
      },
      {
        id: 'quick-add-sibling',
        label: 'Agregar Nodo Hermano',
        category: 'quick',
        categoryLabel: 'Rápidas',
        icon: <FolderPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
        shortcut: 'Enter',
        keywords: 'crear nuevo mismo nivel',
        onSelect: () => onAddSiblingNode(nodeId),
      },
      {
        id: 'quick-edit',
        label: 'Editar Texto',
        category: 'quick',
        categoryLabel: 'Rápidas',
        icon: <Edit2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
        shortcut: 'F2',
        keywords: 'renombrar escribir titulo',
        onSelect: () => onStartEditing(nodeId),
      },
    ];
    if (!isRootNode) {
      list.push({
        id: 'quick-delete',
        label: 'Eliminar Nodo',
        category: 'quick',
        categoryLabel: 'Rápidas',
        icon: <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />,
        shortcut: 'Supr',
        danger: true,
        keywords: 'borrar quitar suprimir',
        onSelect: () => onDeleteNode(nodeId),
      });
    }
    return list;
  }, [nodeId, isRootNode, onAddChildNode, onAddSiblingNode, onStartEditing, onDeleteNode]);

  const normalizedQuery = normalizeSearch(query);
  const isSearching = normalizedQuery.length > 0;

  const filteredActions = useMemo<MenuActionItem[]>(() => {
    if (!isSearching) return [];
    const pool = [
      ...quickSearchActions,
      ...tabActions.branch,
      ...tabActions.style,
      ...tabActions.link,
      ...tabActions.clipboard,
    ];
    return pool.filter((item) => {
      const haystack = normalizeSearch(`${item.label} ${item.categoryLabel} ${item.keywords || ''}`);
      return haystack.includes(normalizedQuery);
    });
  }, [isSearching, normalizedQuery, quickSearchActions, tabActions]);

  useEffect(() => {
    if (!isSearching) return;
    const firstEnabled = filteredActions.findIndex((item) => !item.disabled);
    setFocusedIndex(firstEnabled >= 0 ? firstEnabled : 0);
  }, [normalizedQuery, isSearching, filteredActions.length]);

  if (!contextMenu.visible) return null;

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (query) {
        setQuery('');
      } else {
        onClose();
      }
      return;
    }

    if (!isSearching || filteredActions.length === 0) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      let next = focusedIndex;
      for (let i = 0; i < filteredActions.length; i++) {
        next = (next + dir + filteredActions.length) % filteredActions.length;
        if (!filteredActions[next].disabled) {
          setFocusedIndex(next);
          break;
        }
      }
      return;
    }

    if (e.key === 'Enter') {
      const target = filteredActions[focusedIndex];
      if (target && !target.disabled) {
        e.preventDefault();
        runAction(target.onSelect);
      }
    }
  };

  const renderActionRow = (item: MenuActionItem, options?: { isFocused?: boolean; showCategory?: boolean }) => {
    const { isFocused = false, showCategory = false } = options || {};
    return (
      <button
        key={item.id}
        type="button"
        disabled={item.disabled}
        title={item.title}
        onClick={() => runAction(item.onSelect)}
        className={`w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${
          item.danger
            ? isFocused
              ? 'bg-rose-600 text-white'
              : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
            : isFocused
            ? 'bg-blue-600 text-white'
            : 'text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className={`shrink-0 ${isFocused ? 'text-white [&_svg]:text-white' : ''}`}>{item.icon}</span>
          <span className="truncate">{item.label}</span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          {item.badge && (
            <span
              className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${
                isFocused ? 'bg-white/20 text-white' : item.badgeClassName || 'bg-blue-100 text-blue-700'
              }`}
            >
              {item.badge}
            </span>
          )}
          {showCategory && (
            <span
              className={`text-[9.5px] font-medium ${
                isFocused ? 'text-blue-100' : 'text-[var(--sp-muted)]'
              }`}
            >
              {item.categoryLabel}
            </span>
          )}
          {item.shortcut && (
            <kbd
              className={`text-[9.5px] px-1.5 py-0.5 rounded font-mono ${
                isFocused
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)]'
              }`}
            >
              {item.shortcut}
            </kbd>
          )}
        </span>
      </button>
    );
  };

  const quickIcons = nodeId
    ? [
        {
          id: 'icon-child',
          label: 'Hijo',
          title: 'Agregar Nodo Hijo (Tab)',
          icon: <Plus className="w-3.5 h-3.5" />,
          className:
            'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60',
          disabled: false,
          onClick: () => runAction(() => onAddChildNode(nodeId)),
        },
        {
          id: 'icon-sibling',
          label: 'Herm.',
          title: 'Agregar Nodo Hermano (Enter)',
          icon: <FolderPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          className:
            'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]',
          disabled: false,
          onClick: () => runAction(() => onAddSiblingNode(nodeId)),
        },
        {
          id: 'icon-edit',
          label: 'Editar',
          title: 'Editar Texto (F2)',
          icon: <Edit2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
          className:
            'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]',
          disabled: false,
          onClick: () => runAction(() => onStartEditing(nodeId)),
        },
        {
          id: 'icon-copy',
          label: 'Copiar',
          title: hasChildren ? 'Copiar Rama (Ctrl+C)' : 'Copiar Nodo (Ctrl+C)',
          icon: <Copy className="w-3.5 h-3.5" />,
          className:
            'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]',
          disabled: false,
          onClick: () => runAction(() => onCopyNode(nodeId)),
        },
        {
          id: 'icon-cut',
          label: 'Cortar',
          title: isRootNode
            ? 'No se puede cortar la raíz'
            : hasChildren
            ? 'Cortar Rama (Ctrl+X)'
            : 'Cortar Nodo (Ctrl+X)',
          icon: <Scissors className="w-3.5 h-3.5" />,
          className:
            'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]',
          disabled: isRootNode,
          onClick: () => runAction(() => onCutNode(nodeId)),
        },
        {
          id: 'icon-paste',
          label: 'Pegar',
          title: 'Pegar como Hijo (Ctrl+V)',
          icon: <Clipboard className="w-3.5 h-3.5" />,
          className:
            'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]',
          disabled: false,
          onClick: () => runAction(() => onPasteNode(nodeId)),
        },
        {
          id: 'icon-delete',
          label: 'Elim.',
          title: isRootNode ? 'No se puede eliminar la raíz' : 'Eliminar Nodo (Supr)',
          icon: <Trash2 className="w-3.5 h-3.5" />,
          className:
            'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50',
          disabled: isRootNode,
          onClick: () => runAction(() => onDeleteNode(nodeId)),
        },
      ]
    : [];

  return (
    <div
      ref={menuRef}
      style={{ top: `${pos.y}px`, left: `${pos.x}px` }}
      className={`fixed z-50 bg-[var(--sp-bg)]/98 backdrop-blur-md rounded-xl border border-[var(--sp-border)] shadow-2xl ${
        nodeId ? 'w-[296px] p-2' : 'min-w-56 p-1.5'
      } max-h-[calc(100vh-24px)] overflow-y-auto text-xs text-[var(--sp-text)] font-medium animate-in fade-in zoom-in-95 duration-100 select-none`}
      onClick={(e) => e.stopPropagation()}
    >
      {nodeId ? (
        <div className="space-y-2">
          {/* Buscador instantáneo */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[var(--sp-muted)] absolute left-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Buscar acción"
              placeholder="Buscar acción..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-8 pr-10 py-1.5 rounded-lg bg-[var(--sp-input)] border border-[var(--sp-border)] text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus({ preventScroll: true });
                }}
                className="absolute right-2 p-0.5 rounded-full text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <kbd className="absolute right-2 text-[9px] px-1 py-0.5 rounded bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)] font-mono pointer-events-none">
                Esc
              </kbd>
            )}
          </div>

          {!isSearching ? (
            <>
              {/* Fila de 7 iconos rápidos (B) */}
              <div className="grid grid-cols-7 gap-1 p-1 rounded-lg bg-[var(--sp-bg2)] border border-[var(--sp-border)]">
                {quickIcons.map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    title={btn.title}
                    aria-label={btn.title}
                    disabled={btn.disabled}
                    onClick={btn.onClick}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-md border text-[9px] font-semibold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default ${btn.className}`}
                  >
                    {btn.icon}
                    <span className="leading-none truncate max-w-full">{btn.label}</span>
                  </button>
                ))}
              </div>

              {/* 4 Pestañas sin flyouts (C) */}
              <div
                role="tablist"
                aria-label="Categorías del menú contextual"
                className="grid grid-cols-4 gap-0.5 p-0.5 rounded-lg bg-[var(--sp-bg2)] border border-[var(--sp-border)]"
              >
                {TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-1 px-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Contenido de la pestaña activa */}
              <div role="tabpanel" className="space-y-0.5 max-h-[260px] overflow-y-auto">
                {tabActions[activeTab].length > 0 ? (
                  tabActions[activeTab].map((item) => renderActionRow(item))
                ) : (
                  <p className="py-4 text-center text-[11px] text-[var(--sp-muted)]">
                    No hay acciones disponibles aquí para este nodo.
                  </p>
                )}
              </div>
            </>
          ) : (
            /* Resultados de búsqueda global */
            <div className="space-y-1">
              <div className="px-1 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
                {filteredActions.length}{' '}
                {filteredActions.length === 1 ? 'resultado' : 'resultados'} en todas las pestañas
              </div>
              <div className="space-y-0.5 max-h-[260px] overflow-y-auto">
                {filteredActions.length > 0 ? (
                  filteredActions.map((item, idx) =>
                    renderActionRow(item, {
                      isFocused: idx === focusedIndex && !item.disabled,
                      showCategory: true,
                    })
                  )
                ) : (
                  <p className="py-5 text-center text-[11px] text-[var(--sp-muted)]">
                    Sin acciones que coincidan con «{query}».
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Menú de lienzo vacío */
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => runAction(() => onAddChildNode(mindMap.rootId))}
            className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Agregar Rama Principal
          </button>
          {onAddFreeNode && (
            <button
              type="button"
              onClick={() => runAction(() => onAddFreeNode())}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <StickyNote className="w-3.5 h-3.5 text-amber-500" /> Nuevo Nodo Flotante
              </span>
              <kbd className="text-[9.5px] bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)] px-1.5 py-0.5 rounded font-mono">
                Ctrl+Clic
              </kbd>
            </button>
          )}
          {canCreateSummary && onCreateSummaryNode && (
            <button
              type="button"
              onClick={() => runAction(() => onCreateSummaryNode())}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
            >
              <Braces className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Crear Nodo Resumen {'{'}
            </button>
          )}
          {onToggleSelectionMode && (
            <button
              type="button"
              onClick={() => runAction(() => onToggleSelectionMode())}
              className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Crosshair className={`w-3.5 h-3.5 ${isSelectionMode ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--sp-muted)]'}`} />
                Modo Selección
              </span>
              {isSelectionMode && (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  Activo
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
