import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts } from '../useKeyboardShortcuts';
import { useMindMapStore } from '../useMindMapStore';
import { BLANK_MAP } from '../../utils/sampleMaps';

function resetStore() {
  localStorage.clear();
  useMindMapStore.setState({
    mindMap: structuredClone(BLANK_MAP),
    historyPast: [],
    historyFuture: [],
    selectedNodeId: 'root',
    selectedNodeIds: ['root'],
    editingNodeId: null,
    focusTarget: null,
    clipboard: null,
    styleClipboard: null,
    isPresentationMode: false,
    isFilterBarOpen: false,
  });
}

function press(key: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
}

describe('useKeyboardShortcuts', () => {
  beforeEach(() => {
    resetStore();
    document.body.innerHTML = '';
  });

  function mount(modal = false) {
    return renderHook(() =>
      useKeyboardShortcuts({ isAnyModalOpen: modal, onCloseModals: vi.fn() })
    );
  }

  it('Tab crea hijo, Enter hermano, Supr borra', () => {
    mount();
    press('Tab');
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(3);
    press('Enter');
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(4);
    press('Delete');
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(3);
  });

  it('Ctrl+Z deshace y Ctrl+Y rehace', () => {
    mount();
    press('Tab');
    press('z', { ctrlKey: true });
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(2);
    press('y', { ctrlKey: true });
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(3);
  });

  it('Ctrl+F alterna filterbar, F2 edita, Escape selecciona raíz', () => {
    mount();
    press('f', { ctrlKey: true });
    expect(useMindMapStore.getState().isFilterBarOpen).toBe(true);
    press('F2');
    expect(useMindMapStore.getState().editingNodeId).toBe('root');
    useMindMapStore.getState().setSelectedNodeId('node-1');
    press('Escape');
    expect(useMindMapStore.getState().selectedNodeId).toBe('root');
  });

  it('ignora atajos escribiendo en input (salvo Escape que desenfoca)', () => {
    mount();
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    press('Tab');
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(2);
    press('Escape');
    expect(document.activeElement).toBe(document.body);
  });

  it('con modal abierto ignora todo salvo Escape→onCloseModals', () => {
    const onClose = vi.fn();
    renderHook(() => useKeyboardShortcuts({ isAnyModalOpen: true, onCloseModals: onClose }));
    press('Tab');
    expect(useMindMapStore.getState().mindMap.nodes['root'].children.length).toBe(2);
    press('Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('flechas navegan entre hermanos y por side', () => {
    mount();
    act(() => {
      useMindMapStore.getState().setSelectedNodeId('node-1');
    });
    act(() => {
      press('ArrowDown');
    });
    expect(useMindMapStore.getState().selectedNodeId).toBe('node-2');
    act(() => {
      press('ArrowUp');
    });
    expect(useMindMapStore.getState().selectedNodeId).toBe('node-1');
    act(() => {
      useMindMapStore.getState().setSelectedNodeId('root');
    });
    act(() => {
      press('ArrowRight');
    });
    expect(useMindMapStore.getState().selectedNodeId).toBe('node-1');
  });

  it('Ctrl+K llama onToggleCommandPalette incluso si está enfocado en input', () => {
    const onTogglePalette = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        isAnyModalOpen: false,
        onCloseModals: vi.fn(),
        onToggleCommandPalette: onTogglePalette,
      })
    );
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    press('k', { ctrlKey: true });
    expect(onTogglePalette).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(document.body);
  });

  it('Ctrl+Shift+H llama onOpenHistoryTimeline', () => {
    const onOpenHistory = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        isAnyModalOpen: false,
        onCloseModals: vi.fn(),
        onOpenHistoryTimeline: onOpenHistory,
      })
    );

    press('h', { ctrlKey: true, shiftKey: true });
    expect(onOpenHistory).toHaveBeenCalledTimes(1);
  });

  it('Ctrl+S guarda, F11 alterna pantalla completa y ? abre atajos', () => {
    const onSave = vi.fn();
    const onFullscreen = vi.fn();
    const onShortcuts = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        isAnyModalOpen: false,
        onCloseModals: vi.fn(),
        onSaveMap: onSave,
        onToggleFullscreen: onFullscreen,
        onOpenShortcuts: onShortcuts,
      })
    );

    press('s', { ctrlKey: true });
    press('F11');
    press('?');
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onFullscreen).toHaveBeenCalledTimes(1);
    expect(onShortcuts).toHaveBeenCalledTimes(1);
  });

  it('ignora Ctrl+S, F11 y ? mientras se escribe en un input', () => {
    const onSave = vi.fn();
    const onFullscreen = vi.fn();
    const onShortcuts = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        isAnyModalOpen: false,
        onCloseModals: vi.fn(),
        onSaveMap: onSave,
        onToggleFullscreen: onFullscreen,
        onOpenShortcuts: onShortcuts,
      })
    );

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    press('s', { ctrlKey: true });
    press('F11');
    press('?');
    expect(onSave).not.toHaveBeenCalled();
    expect(onFullscreen).not.toHaveBeenCalled();
    expect(onShortcuts).not.toHaveBeenCalled();
  });

  it('Ctrl+A selecciona todos los nodos y Alt+Shift+C / V copian y pegan formato', () => {
    mount();
    act(() => {
      useMindMapStore.getState().updateNode('root', { color: '#224466', bold: true });
    });

    press('a', { ctrlKey: true });
    expect(useMindMapStore.getState().selectedNodeIds).toEqual(
      Object.keys(useMindMapStore.getState().mindMap.nodes)
    );

    useMindMapStore.getState().setSelectedNodeId('root');
    press('c', { altKey: true, shiftKey: true });
    expect(useMindMapStore.getState().styleClipboard?.color).toBe('#224466');

    useMindMapStore.getState().setSelectedNodeId('node-1');
    press('v', { altKey: true, shiftKey: true });
    expect(useMindMapStore.getState().mindMap.nodes['node-1'].color).toBe('#224466');
    expect(useMindMapStore.getState().mindMap.nodes['node-1'].bold).toBe(true);
  });

  it('ignora Ctrl+A y Alt+Shift+C / V mientras se escribe en un input', () => {
    mount();
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    press('a', { ctrlKey: true });
    expect(useMindMapStore.getState().selectedNodeIds).toEqual(['root']);

    press('c', { altKey: true, shiftKey: true });
    expect(useMindMapStore.getState().styleClipboard).toBeNull();
  });
});
