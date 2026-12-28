import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FontGalleryModal } from '../FontGalleryModal';

describe('FontGalleryModal', () => {
  it('renderiza las 18 fuentes libres del catálogo', () => {
    render(
      <FontGalleryModal
        isOpen={true}
        onClose={vi.fn()}
        nodeText="Prueba Nodo"
        onApply={vi.fn()}
      />
    );

    expect(screen.getByText('Catálogo de Tipografías')).toBeInTheDocument();
    const cards = screen.getAllByTestId(/^font-card-/);
    expect(cards).toHaveLength(18);
  });

  it('filtra por categoría (Gótica → 2, LED / Reloj LCD → 3)', () => {
    render(
      <FontGalleryModal
        isOpen={true}
        onClose={vi.fn()}
        onApply={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Gótica\s*\(\d+\)$/i }));
    expect(screen.getAllByTestId(/^font-card-/)).toHaveLength(2);
    expect(screen.getByText('UnifrakturMaguntia')).toBeInTheDocument();
    expect(screen.getByText('Pirata One')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^LED \/ Reloj LCD\s*\(\d+\)$/i }));
    expect(screen.getAllByTestId(/^font-card-/)).toHaveLength(3);
    expect(screen.getByText('DSEG14 Classic')).toBeInTheDocument();
  });

  it('filtra por búsqueda de texto (DSEG14 → 1)', () => {
    render(
      <FontGalleryModal
        isOpen={true}
        onClose={vi.fn()}
        onApply={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Buscar tipografía'), {
      target: { value: 'DSEG14' },
    });
    const cards = screen.getAllByTestId(/^font-card-/);
    expect(cards).toHaveLength(1);
    expect(screen.getByTestId('font-card-dseg14-classic')).toBeInTheDocument();
  });

  it('selecciona una fuente, cambia el alcance a Rama y aplica con onApply', () => {
    const onApply = vi.fn();
    const onClose = vi.fn();

    render(
      <FontGalleryModal
        isOpen={true}
        onClose={onClose}
        initialTarget="title"
        onApply={onApply}
      />
    );

    fireEvent.click(screen.getByTestId('font-card-dseg14-classic'));
    fireEvent.click(screen.getByRole('button', { name: 'Rama' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar fuente' }));

    expect(onApply).toHaveBeenCalledWith("'DSEG14 Classic', monospace", 'title', 'branch');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('permite restablecer la fuente por defecto del tema', () => {
    const onApply = vi.fn();
    const onClose = vi.fn();

    render(
      <FontGalleryModal
        isOpen={true}
        onClose={onClose}
        currentFontFamily="'Inconsolata', monospace"
        initialTarget="body"
        onApply={onApply}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Restablecer/i }));
    expect(onApply).toHaveBeenCalledWith(undefined, 'body', 'node');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('muestra el repositorio de origen en GitHub de cada fuente', () => {
    render(
      <FontGalleryModal
        isOpen={true}
        onClose={vi.fn()}
        onApply={vi.fn()}
      />
    );

    expect(screen.getByText('keshikan/DSEG')).toBeInTheDocument();
    expect(screen.getByText('IBM/plex')).toBeInTheDocument();
  });
});
