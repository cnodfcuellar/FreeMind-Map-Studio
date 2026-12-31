import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_SHORTCUTS,
  SHORTCUTS_STORAGE_KEY,
  applyShortcutPreset,
  findShortcutConflict,
  loadShortcuts,
  matchesShortcutCombo,
  resetShortcuts,
  saveShortcuts,
} from '../shortcutsRegistry';

describe('shortcutsRegistry (v3.5 #18)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('carga valores por defecto y persiste cambios personalizados', () => {
    expect(loadShortcuts()).toEqual(DEFAULT_SHORTCUTS);

    saveShortcuts({ ...DEFAULT_SHORTCUTS, findReplace: 'Ctrl+Alt+H' });
    expect(localStorage.getItem(SHORTCUTS_STORAGE_KEY)).toBeTruthy();
    expect(loadShortcuts().findReplace).toBe('Ctrl+Alt+H');

    resetShortcuts();
    expect(loadShortcuts().findReplace).toBe('Ctrl+H');
  });

  it('aplica el preset Freeplane Classic', () => {
    const next = applyShortcutPreset('freeplane');
    expect(next.addChild).toBe('Insert');
    expect(next.commandPalette).toBe('Ctrl+Shift+P');
    expect(loadShortcuts().addChild).toBe('Insert');
  });

  it('detecta conflictos entre atajos y valida coincidencias de teclado', () => {
    expect(findShortcutConflict(DEFAULT_SHORTCUTS, 'findReplace', 'Ctrl+F')).toBe('filterBar');
    expect(findShortcutConflict(DEFAULT_SHORTCUTS, 'findReplace', 'Ctrl+H')).toBeNull();

    const ev = new KeyboardEvent('keydown', { key: 'h', ctrlKey: true });
    expect(matchesShortcutCombo(ev, 'Ctrl+H')).toBe(true);
    expect(matchesShortcutCombo(ev, 'Ctrl+Shift+H')).toBe(false);
  });
});
