import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PresentationMode, getContrastSafeColor } from '../PresentationMode';
import type { MindMap } from '../../types/mindmap';

const testMap: MindMap = {
  id: 'm-test',
  title: 'Mapa Test',
  rootId: 'root',
  connectors: [],
  layout: 'standard',
  themeId: 'default',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  nodes: {
    root: { id: 'root', text: 'Raíz', parentId: null, children: ['c1', 'c2'] },
    c1: { id: 'c1', text: 'Hijo Uno', parentId: 'root', children: [] },
    c2: { id: 'c2', text: 'Hijo Dos', parentId: 'root', children: [] },
  },
};

describe('PresentationMode teclado (regresión del Espacio)', () => {
  it("Espacio (' ') avanza de diapositiva (antes: e.key === 'Space' nunca casaba)", () => {
    render(<PresentationMode mindMap={testMap} onClose={vi.fn()} />);
    expect(screen.getByText(/^1 \/ \d+$/)).toBeDefined();

    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByText(/^2 \/ \d+$/)).toBeDefined();
  });

  it('Enter avanza y ArrowLeft retrocede', () => {
    render(<PresentationMode mindMap={testMap} onClose={vi.fn()} />);

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByText(/^2 \/ \d+$/)).toBeDefined();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText(/^1 \/ \d+$/)).toBeDefined();
  });

  it('Escape cierra la presentación (onClose)', () => {
    const onClose = vi.fn();
    render(<PresentationMode mindMap={testMap} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('getContrastSafeColor', () => {
  it('reemplaza tonos pastel/claros (#dbeafe, #bfdbfe, #e2e8f0) en temas claros', () => {
    expect(getContrastSafeColor('#dbeafe', true, '#334155', '#cbd5e1')).toBe('#334155');
    expect(getContrastSafeColor('#bfdbfe', true, '#334155', '#cbd5e1')).toBe('#334155');
    expect(getContrastSafeColor('#fff', true, '#0f172a', '#ffffff')).toBe('#0f172a');
    expect(getContrastSafeColor('#1d4ed8', true, '#334155', '#cbd5e1')).toBe('#1d4ed8');
  });

  it('reemplaza tonos muy oscuros en temas oscuros y conserva colores legibles', () => {
    expect(getContrastSafeColor('#0f172a', false, '#334155', '#cbd5e1')).toBe('#cbd5e1');
    expect(getContrastSafeColor('#1e293b', false, '#0f172a', '#ffffff')).toBe('#ffffff');
    expect(getContrastSafeColor('#93c5fd', false, '#334155', '#cbd5e1')).toBe('#93c5fd');
  });

  it('soporta formato rgb(...) y fallback cuando no hay color', () => {
    expect(getContrastSafeColor('rgb(219, 234, 254)', true, '#334155', '#cbd5e1')).toBe('#334155');
    expect(getContrastSafeColor(undefined, true, '#334155', '#cbd5e1')).toBe('#334155');
    expect(getContrastSafeColor(undefined, false, '#334155', '#cbd5e1')).toBe('#cbd5e1');
  });
});
