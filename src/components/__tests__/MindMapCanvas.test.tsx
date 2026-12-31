import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MindMapCanvas } from '../MindMapCanvas';
import { THEMES } from '../../utils/themes';
import { BLANK_MAP } from '../../utils/sampleMaps';
import type { MindMap } from '../../types/mindmap';

describe('MindMapCanvas Component Tests', () => {
  const defaultProps = {
    mindMap: structuredClone(BLANK_MAP),
    theme: THEMES.default,
    selectedNodeId: 'root',
    editingNodeId: null,
    searchMatches: new Set<string>(),
    onSelectNode: vi.fn(),
    onStartEditing: vi.fn(),
    onFinishEditing: vi.fn(),
    onUpdateNodeText: vi.fn(),
    onAddChildNode: vi.fn(),
    onAddSiblingNode: vi.fn(),
    onDeleteNode: vi.fn(),
    onToggleFoldNode: vi.fn(),
    onReparentNode: vi.fn(),
    onOpenNotePanel: vi.fn(),
    onOpenConnectorModal: vi.fn(),
    onToggleCloud: vi.fn(),
    onCopyNode: vi.fn(),
    onCutNode: vi.fn(),
    onPasteNode: vi.fn(),
    focusTarget: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza correctamente las capas SVG y los nodos del mapa', () => {
    const { container } = render(<MindMapCanvas {...defaultProps} />);
    expect(container.querySelector('#canvas-background')).toBeDefined();
    expect(container.querySelector('#canvas-viewport')).toBeDefined();
    expect(container.querySelector('#edges-layer')).toBeDefined();
    expect(container.querySelector('#nodes-layer')).toBeDefined();

    expect(screen.getByText('Idea Central')).toBeDefined();
    expect(screen.getByText('Rama Principal 1')).toBeDefined();
    expect(screen.getByText('Rama Principal 2')).toBeDefined();
  });

  it('hacer clic en un nodo secundario dispara onSelectNode con su id', () => {
    render(<MindMapCanvas {...defaultProps} />);
    const nodeEl = screen.getByText('Rama Principal 1');
    fireEvent.click(nodeEl);
    expect(defaultProps.onSelectNode).toHaveBeenCalledWith('node-1');
  });

  it('hacer doble clic en un nodo activa la edición con onStartEditing', () => {
    render(<MindMapCanvas {...defaultProps} />);
    const nodeEl = screen.getByText('Rama Principal 2');
    fireEvent.doubleClick(nodeEl);
    expect(defaultProps.onStartEditing).toHaveBeenCalledWith('node-2');
  });

  it('hacer clic (mouseDown) en el fondo del lienzo deselecciona el nodo activo', () => {
    const { container } = render(<MindMapCanvas {...defaultProps} />);
    const bg = container.querySelector('#canvas-background');
    expect(bg).not.toBeNull();
    if (bg) {
      fireEvent.mouseDown(bg, { button: 0 });
      expect(defaultProps.onSelectNode).toHaveBeenCalledWith(null);
    }
  });

  it('renderiza la capa de conectores cuando el mapa incluye conectores flotantes', () => {
    const mapWithConnector: MindMap = {
      ...defaultProps.mindMap,
      connectors: [
        {
          id: 'conn-1',
          fromId: 'node-1',
          toId: 'node-2',
          label: 'Relación de prueba',
        },
      ],
    };
    const { container } = render(<MindMapCanvas {...defaultProps} mindMap={mapWithConnector} />);
    expect(container.querySelector('#connectors-layer')).toBeDefined();
  });

  it('no renderiza los hijos de un nodo plegado (folded: true)', () => {
    const foldedMap: MindMap = {
      ...defaultProps.mindMap,
      nodes: {
        ...defaultProps.mindMap.nodes,
        'node-1': {
          ...defaultProps.mindMap.nodes['node-1'],
          folded: true,
          children: ['subnode-1'],
        },
        'subnode-1': {
          id: 'subnode-1',
          text: 'Subnodo Oculto',
          parentId: 'node-1',
          children: [],
        },
      },
    };
    render(<MindMapCanvas {...defaultProps} mindMap={foldedMap} />);
    expect(screen.getByText('Rama Principal 1')).toBeDefined();
    expect(screen.queryByText('Subnodo Oculto')).toBeNull();
  });

  it('renderiza el widget de MiniMapa en el lienzo', () => {
    localStorage.setItem('mindmap_minimap_size', 'medium');
    render(<MindMapCanvas {...defaultProps} />);
    expect(screen.getByTitle('MiniMapa')).toBeDefined();
    expect(screen.getByText('MiniMapa')).toBeDefined();
  });

  it('el clic derecho (contextMenu) sobre un nodo despliega el menú contextual', () => {
    render(<MindMapCanvas {...defaultProps} />);
    const nodeEl = screen.getByText('Rama Principal 1');
    fireEvent.contextMenu(nodeEl, { clientX: 300, clientY: 200 });
    expect(screen.getByRole('button', { name: /Agregar Nodo Hijo/ })).toBeDefined();
    expect(screen.getByRole('button', { name: /Agregar Nodo Hermano/ })).toBeDefined();
  });

  it('no vuelve a centrar la cámara en el focusTarget al editar un nodo hijo con el mismo timestamp', () => {
    const initialFocus = { nodeId: 'root', timestamp: 1000 };
    const { container, rerender } = render(
      <MindMapCanvas {...defaultProps} focusTarget={initialFocus} />
    );

    const bg = container.querySelector('#canvas-background') as HTMLElement;
    const viewport = container.querySelector('#canvas-viewport') as HTMLElement;
    expect(bg).not.toBeNull();
    expect(viewport).not.toBeNull();

    const transformBeforePan = viewport.style.transform;

    // Simular paneo manual del usuario
    fireEvent.mouseDown(bg, { button: 0, clientX: 200, clientY: 200 });
    fireEvent.mouseMove(bg, { clientX: 350, clientY: 280 });
    fireEvent.mouseUp(bg);

    const transformAfterPan = viewport.style.transform;
    expect(transformAfterPan).not.toBe(transformBeforePan);

    // Editar color de un nodo hijo manteniendo el mismo focusTarget
    const updatedMap: MindMap = {
      ...defaultProps.mindMap,
      nodes: {
        ...defaultProps.mindMap.nodes,
        'node-1': {
          ...defaultProps.mindMap.nodes['node-1'],
          color: '#ff0000',
        },
      },
    };
    rerender(
      <MindMapCanvas
        {...defaultProps}
        mindMap={updatedMap}
        focusTarget={initialFocus}
      />
    );
    expect(viewport.style.transform).toBe(transformAfterPan);

    // Un nuevo focusTarget (timestamp distinto) sí debe volver a enfocar
    rerender(
      <MindMapCanvas
        {...defaultProps}
        mindMap={updatedMap}
        focusTarget={{ nodeId: 'root', timestamp: 2000 }}
      />
    );
    expect(viewport.style.transform).not.toBe(transformAfterPan);
  });

  it('reajusta la posición vertical del menú contextual cerca del borde inferior para no recortar opciones', () => {
    const prevHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { value: 600, configurable: true });
    try {
      render(<MindMapCanvas {...defaultProps} />);
      const nodeEl = screen.getByText('Rama Principal 1');
      fireEvent.contextMenu(nodeEl, { clientX: 200, clientY: 580 });

      const deleteBtn = screen.getByRole('button', { name: /Eliminar Nodo/ });
      const menuContainer = deleteBtn.closest('div.fixed') as HTMLElement;
      expect(menuContainer).not.toBeNull();
      const topValue = parseFloat(menuContainer.style.top);
      expect(topValue).toBeLessThanOrEqual(600 - 480 - 12);
    } finally {
      Object.defineProperty(window, 'innerHeight', { value: prevHeight, configurable: true });
    }
  });
});
