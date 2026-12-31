import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CanvasContextMenu } from '../CanvasContextMenu';
import type { MindMap } from '../../../../types/mindmap';

const createMap = (): MindMap => ({
  id: 'map-ctx-test',
  title: 'Test ContextMenu',
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes: {
    root: {
      id: 'root',
      text: 'Raíz',
      parentId: null,
      children: ['a'],
      side: 'root',
    },
    a: {
      id: 'a',
      text: 'Rama A',
      parentId: 'root',
      children: ['a1'],
      side: 'right',
    },
    a1: {
      id: 'a1',
      text: 'Hoja A1',
      parentId: 'a',
      children: [],
      side: 'right',
    },
  },
});

const buildHandlers = () => ({
  onClose: vi.fn(),
  onAddChildNode: vi.fn(),
  onAddSiblingNode: vi.fn(),
  onStartEditing: vi.fn(),
  onDeleteNode: vi.fn(),
  onCopyNode: vi.fn(),
  onCopySingleNode: vi.fn(),
  onCutNode: vi.fn(),
  onCutSingleNode: vi.fn(),
  onPasteNode: vi.fn(),
  onPasteAsSibling: vi.fn(),
  onOpenConnectorModal: vi.fn(),
  onToggleCloud: vi.fn(),
  onApplyStyleToChildren: vi.fn(),
  onApplyStyleToSiblings: vi.fn(),
  onCopyFormat: vi.fn(),
  onPasteFormat: vi.fn(),
  onJoinSelectedNodes: vi.fn(),
  onSplitNodeLines: vi.fn(),
  onSortChildren: vi.fn(),
  onUnfoldOneLevel: vi.fn(),
  onFoldOneLevel: vi.fn(),
  onToggleAlwaysUnfolded: vi.fn(),
  onToggleSelectionMode: vi.fn(),
  onCreateSummaryNode: vi.fn(),
  onAddFreeNode: vi.fn(),
  onToggleFreeFloating: vi.fn(),
  onResetChildLayout: vi.fn(),
  onSetLinkAnchor: vi.fn(),
  onLinkToAnchor: vi.fn(),
  onToggleMinimized: vi.fn(),
});

describe('CanvasContextMenu (B + C + Buscador)', () => {
  it('muestra los 7 iconos rápidos y 4 pestañas en un nodo normal', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 100, y: 100, nodeId: 'a' }}
        mindMap={createMap()}
        {...handlers}
      />
    );

    expect(screen.getByLabelText('Buscar acción')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Agregar Nodo Hijo/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Agregar Nodo Hermano/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Editar Texto/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Copiar Rama/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Cortar Rama/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Pegar como Hijo/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Eliminar Nodo/i })).toBeEnabled();

    expect(screen.getByRole('tab', { name: 'Rama' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Estilo' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Enlace' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Portap.' })).toBeInTheDocument();
  });

  it('deshabilita Cortar y Eliminar en el nodo raíz', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 100, y: 100, nodeId: 'root' }}
        mindMap={createMap()}
        {...handlers}
      />
    );

    expect(screen.getByRole('button', { name: /No se puede cortar la raíz/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /No se puede eliminar la raíz/i })).toBeDisabled();
  });

  it('cambia entre pestañas Rama, Estilo, Enlace y Portap.', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 100, y: 100, nodeId: 'a' }}
        mindMap={createMap()}
        linkAnchorNodeId="a1"
        {...handlers}
      />
    );

    expect(screen.getByText('Desplegar +1 Nivel')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Estilo' }));
    expect(screen.getByText('Alternar Nube de Rama')).toBeInTheDocument();
    expect(screen.getByText('Copiar Formato')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Enlace' }));
    expect(screen.getByText('Fijar Ancla de Enlace')).toBeInTheDocument();
    expect(screen.getByText('Enlazar hacia Ancla')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Portap.' }));
    expect(screen.getByText('Copiar solo Nodo')).toBeInTheDocument();
    expect(screen.getByText('Pegar como Hermano')).toBeInTheDocument();
  });

  it('filtra globalmente al buscar, ejecuta con Enter y limpia/cierra con Escape', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 100, y: 100, nodeId: 'a' }}
        mindMap={createMap()}
        linkAnchorNodeId="a1"
        {...handlers}
      />
    );

    const input = screen.getByLabelText('Buscar acción');
    fireEvent.change(input, { target: { value: 'ancla' } });

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByText('Fijar Ancla de Enlace')).toBeInTheDocument();
    expect(screen.getByText('Enlazar hacia Ancla')).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(handlers.onSetLinkAnchor).toHaveBeenCalledWith('a');
    expect(handlers.onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(input, { key: 'Escape' });
    expect((input as HTMLInputElement).value).toBe('');
    expect(screen.getByRole('tablist')).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(handlers.onClose).toHaveBeenCalledTimes(2);
  });

  it('encuentra acciones sin tildes en el buscador (ej. arbol / copiar)', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 100, y: 100, nodeId: 'a' }}
        mindMap={createMap()}
        {...handlers}
      />
    );

    const input = screen.getByLabelText('Buscar acción');
    fireEvent.change(input, { target: { value: 'copiar' } });
    expect(screen.getByText('Copiar Rama')).toBeInTheDocument();
    expect(screen.getByText('Copiar solo Nodo')).toBeInTheDocument();
    expect(screen.getByText('Copiar Formato')).toBeInTheDocument();
  });

  it('renderiza solo acciones válidas en el lienzo vacío', () => {
    const handlers = buildHandlers();
    render(
      <CanvasContextMenu
        contextMenu={{ visible: true, x: 50, y: 50, nodeId: null }}
        mindMap={createMap()}
        {...handlers}
      />
    );

    expect(screen.getByText('Agregar Rama Principal')).toBeInTheDocument();
    expect(screen.getByText('Nuevo Nodo Flotante')).toBeInTheDocument();
    expect(screen.getByText('Modo Selección')).toBeInTheDocument();
    expect(screen.queryByText('Hacer Nodo Flotante')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Buscar acción')).not.toBeInTheDocument();
  });
});
