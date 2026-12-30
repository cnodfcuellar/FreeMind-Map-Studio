import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OutlineView } from '../OutlineView';
import type { MindMap } from '../../types/mindmap';

const createMapWithFloating = (withFloating: boolean): MindMap => {
  const baseNodes: MindMap['nodes'] = {
    root: {
      id: 'root',
      text: 'Proyecto Central',
      parentId: null,
      children: ['child-1'],
    },
    'child-1': {
      id: 'child-1',
      text: 'Rama Principal',
      parentId: 'root',
      children: [],
    },
  };

  if (withFloating) {
    baseNodes['float-1'] = {
      id: 'float-1',
      text: 'Recordatorio legal',
      parentId: null,
      children: ['float-child-1'],
      isFreeFloating: true,
      freePosition: { x: 300, y: -120 },
    };
    baseNodes['float-child-1'] = {
      id: 'float-child-1',
      text: 'Revisar licencia MIT',
      parentId: 'float-1',
      children: [],
    };
  }

  return {
    id: 'map-outline-test',
    title: 'Test Outline',
    rootId: 'root',
    themeId: 'default',
    layout: 'standard',
    autoNumbering: 'decimal',
    connectors: [],
    nodes: baseNodes,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};

const defaultProps = {
  selectedNodeId: 'root',
  isOpen: true,
  onSelectNode: vi.fn(),
  onUpdateText: vi.fn(),
  onAddChild: vi.fn(),
  onAddSibling: vi.fn(),
  onDeleteNode: vi.fn(),
  onToggleFold: vi.fn(),
  onClose: vi.fn(),
};

describe('OutlineView — Sección Nodos Flotantes', () => {
  it('no renderiza la sección Nodos Flotantes cuando el mapa no tiene flotantes', () => {
    render(<OutlineView {...defaultProps} mindMap={createMapWithFloating(false)} />);
    expect(screen.queryByText('Nodos Flotantes')).not.toBeInTheDocument();
  });

  it('muestra Nodos Flotantes al final, excluidos de la numeración, y permite plegar la sección', () => {
    render(<OutlineView {...defaultProps} mindMap={createMapWithFloating(true)} />);

    // El árbol principal sí lleva numeración "1."
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('Nodos Flotantes')).toBeInTheDocument();
    expect(screen.getByText('Sin numerar')).toBeInTheDocument();
    expect(screen.getByText('Recordatorio legal')).toBeInTheDocument();
    expect(screen.getByText('Revisar licencia MIT')).toBeInTheDocument();
    // No debe existir un segundo número "2." para el flotante
    expect(screen.queryByText('2.')).not.toBeInTheDocument();

    // Plegar sección de flotantes
    fireEvent.click(screen.getByRole('button', { name: /Nodos Flotantes/i }));
    expect(screen.queryByText('Recordatorio legal')).not.toBeInTheDocument();

    // Volver a desplegar
    fireEvent.click(screen.getByRole('button', { name: /Nodos Flotantes/i }));
    expect(screen.getByText('Recordatorio legal')).toBeInTheDocument();
  });

  it('filtra flotantes por buscador, selecciona al hacer clic y llama a onReattachFreeNode', () => {
    const onSelectNode = vi.fn();
    const onReattachFreeNode = vi.fn();

    render(
      <OutlineView
        {...defaultProps}
        mindMap={createMapWithFloating(true)}
        onSelectNode={onSelectNode}
        onReattachFreeNode={onReattachFreeNode}
      />
    );

    // Clic en nodo flotante
    fireEvent.click(screen.getByText('Recordatorio legal'));
    expect(onSelectNode).toHaveBeenCalledWith('float-1');

    // Clic en Reincorporar al árbol
    fireEvent.click(screen.getByRole('button', { name: 'Reincorporar al árbol' }));
    expect(onReattachFreeNode).toHaveBeenCalledWith('float-1');

    // Buscar texto que solo existe en un hijo flotante
    fireEvent.click(screen.getByTitle('Buscar en esquema'));
    fireEvent.change(screen.getByPlaceholderText('Filtrar por texto o #etiqueta...'), {
      target: { value: 'licencia' },
    });
    expect(screen.getByText('Recordatorio legal')).toBeInTheDocument();
    expect(screen.getByText('Revisar licencia MIT')).toBeInTheDocument();
    expect(screen.queryByText('Rama Principal')).not.toBeInTheDocument();
  });
});
