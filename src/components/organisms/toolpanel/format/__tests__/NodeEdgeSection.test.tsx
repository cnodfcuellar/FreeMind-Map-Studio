import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NodeEdgeSection } from '../NodeEdgeSection';
import type { MindNode } from '../../../../../types/mindmap';

const createMockNode = (overrides?: Partial<MindNode>): MindNode => ({
  id: 'node-1',
  text: 'Nodo Arista',
  shape: 'bubble',
  color: '#3b82f6',
  parentId: 'root',
  children: [],
  ...overrides,
});

describe('NodeEdgeSection Component', () => {
  it('muestra Color de la segunda línea solo en estilo Doble y permite cambiarlo o limpiarlo', () => {
    const onUpdateNode = vi.fn();
    const { rerender } = render(
      <NodeEdgeSection
        selectedNode={createMockNode({ edgeBorderStyle: 'solid' })}
        onUpdateNode={onUpdateNode}
        isOpen={true}
        onToggle={vi.fn()}
      />
    );

    expect(screen.queryByText('Color de la segunda línea')).not.toBeInTheDocument();

    rerender(
      <NodeEdgeSection
        selectedNode={createMockNode({
          edgeBorderStyle: 'double',
          edgeDash: 'double',
          edgeSecondaryColor: '#2563eb',
        })}
        onUpdateNode={onUpdateNode}
        isOpen={true}
        onToggle={vi.fn()}
      />
    );

    expect(screen.getByText('Color de la segunda línea')).toBeInTheDocument();

    // Cambiar color con el input nativo dentro del ColorPicker secundario
    const colorInputs = screen.getAllByDisplayValue('#2563eb');
    fireEvent.change(colorInputs[0], { target: { value: '#16a34a' } });
    expect(onUpdateNode).toHaveBeenCalledWith('node-1', { edgeSecondaryColor: '#16a34a' });

    // Limpiar el segundo color con Reset
    fireEvent.click(screen.getByRole('button', { name: 'Restablecer Color de la segunda línea a automático' }));
    expect(onUpdateNode).toHaveBeenCalledWith('node-1', { edgeSecondaryColor: undefined });
  });

  it('permite ajustar y restablecer el Grosor de la Arista local (1–8 px)', () => {
    const onUpdateNode = vi.fn();
    const { rerender } = render(
      <NodeEdgeSection
        selectedNode={createMockNode()}
        onUpdateNode={onUpdateNode}
        isOpen={true}
        onToggle={vi.fn()}
      />
    );

    expect(screen.getByText('Grosor de la Arista')).toBeInTheDocument();
    expect(screen.getAllByText('Auto').length).toBeGreaterThanOrEqual(1);

    const sliders = screen.getAllByRole('slider');
    const widthSlider = sliders[sliders.length - 1];
    fireEvent.change(widthSlider, { target: { value: '5' } });
    expect(onUpdateNode).toHaveBeenCalledWith('node-1', { edgeWidth: 5 });

    rerender(
      <NodeEdgeSection
        selectedNode={createMockNode({ edgeWidth: 5 })}
        onUpdateNode={onUpdateNode}
        isOpen={true}
        onToggle={vi.fn()}
      />
    );

    expect(screen.getByText('5px')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restablecer Grosor de la Arista' }));
    expect(onUpdateNode).toHaveBeenCalledWith('node-1', { edgeWidth: undefined });
  });
});
