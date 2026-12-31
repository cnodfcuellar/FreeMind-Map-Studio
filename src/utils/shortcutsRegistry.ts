export type ShortcutId =
  | 'addChild'
  | 'addSibling'
  | 'deleteNode'
  | 'toggleFold'
  | 'undo'
  | 'redo'
  | 'copy'
  | 'cut'
  | 'paste'
  | 'selectAll'
  | 'commandPalette'
  | 'filterBar'
  | 'findReplace'
  | 'historyTimeline'
  | 'outline'
  | 'toolPanel'
  | 'presentation'
  | 'save'
  | 'fullscreen'
  | 'shortcuts';

export interface ShortcutDefinition {
  id: ShortcutId;
  label: string;
  category: 'Nodos' | 'Edición' | 'Navegación' | 'Historial' | 'Portapapeles' | 'Vistas';
  defaultCombo: string;
}

export const SHORTCUTS_STORAGE_KEY = 'freemind_custom_shortcuts_v1';
export const SHORTCUTS_CHANGED_EVENT = 'freemind-shortcuts-changed';

export const SHORTCUT_DEFINITIONS: ShortcutDefinition[] = [
  { id: 'addChild', label: 'Crear nuevo nodo hijo', category: 'Nodos', defaultCombo: 'Tab' },
  { id: 'addSibling', label: 'Crear nuevo nodo hermano', category: 'Nodos', defaultCombo: 'Enter' },
  { id: 'deleteNode', label: 'Eliminar nodo seleccionado', category: 'Nodos', defaultCombo: 'Delete' },
  { id: 'toggleFold', label: 'Plegar o desplegar rama', category: 'Navegación', defaultCombo: 'Space' },
  { id: 'undo', label: 'Deshacer última acción', category: 'Historial', defaultCombo: 'Ctrl+Z' },
  { id: 'redo', label: 'Rehacer acción deshecha', category: 'Historial', defaultCombo: 'Ctrl+Y' },
  { id: 'historyTimeline', label: 'Abrir línea de tiempo del historial', category: 'Historial', defaultCombo: 'Ctrl+Shift+H' },
  { id: 'copy', label: 'Copiar nodo o rama', category: 'Portapapeles', defaultCombo: 'Ctrl+C' },
  { id: 'cut', label: 'Cortar nodo o rama', category: 'Portapapeles', defaultCombo: 'Ctrl+X' },
  { id: 'paste', label: 'Pegar como hijo', category: 'Portapapeles', defaultCombo: 'Ctrl+V' },
  { id: 'selectAll', label: 'Seleccionar todos los nodos', category: 'Edición', defaultCombo: 'Ctrl+A' },
  { id: 'commandPalette', label: 'Abrir paleta de comandos', category: 'Navegación', defaultCombo: 'Ctrl+K' },
  { id: 'filterBar', label: 'Mostrar u ocultar filtros', category: 'Vistas', defaultCombo: 'Ctrl+F' },
  { id: 'findReplace', label: 'Abrir Buscar y Reemplazar', category: 'Edición', defaultCombo: 'Ctrl+H' },
  { id: 'outline', label: 'Mostrar u ocultar panel Esquema', category: 'Vistas', defaultCombo: 'Alt+O' },
  { id: 'toolPanel', label: 'Mostrar u ocultar Propiedades', category: 'Vistas', defaultCombo: 'Alt+P' },
  { id: 'presentation', label: 'Alternar modo Presentación', category: 'Vistas', defaultCombo: 'F5' },
  { id: 'save', label: 'Guardar mapa localmente', category: 'Vistas', defaultCombo: 'Ctrl+S' },
  { id: 'fullscreen', label: 'Alternar pantalla completa', category: 'Vistas', defaultCombo: 'F11' },
  { id: 'shortcuts', label: 'Abrir ayuda de atajos', category: 'Vistas', defaultCombo: 'Shift+?' },
];

export const DEFAULT_SHORTCUTS: Record<ShortcutId, string> = SHORTCUT_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def.defaultCombo;
    return acc;
  },
  {} as Record<ShortcutId, string>
);

export const FREEPLANE_CLASSIC_OVERRIDES: Partial<Record<ShortcutId, string>> = {
  addChild: 'Insert',
  commandPalette: 'Ctrl+Shift+P',
  filterBar: 'Ctrl+Shift+F',
  toolPanel: 'Ctrl+Alt+P',
};

const normalizeKeyToken = (raw: string): string => {
  const lower = raw.toLowerCase();
  if (lower === ' ' || lower === 'spacebar' || lower === 'space') return 'Space';
  if (lower === 'del' || lower === 'delete' || lower === 'supr') return 'Delete';
  if (lower === 'ins' || lower === 'insert') return 'Insert';
  if (lower === 'esc' || lower === 'escape') return 'Escape';
  if (lower === 'enter' || lower === 'return') return 'Enter';
  if (lower === 'tab') return 'Tab';
  if (lower === 'arrowup') return 'ArrowUp';
  if (lower === 'arrowdown') return 'ArrowDown';
  if (lower === 'arrowleft') return 'ArrowLeft';
  if (lower === 'arrowright') return 'ArrowRight';
  if (/^f([1-9]|1[0-2])$/i.test(raw)) return raw.toUpperCase();
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
};

export const normalizeComboString = (combo: string): string => {
  const parts = combo
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  let ctrl = false;
  let shift = false;
  let alt = false;
  let key = '';
  for (const part of parts) {
    const low = part.toLowerCase();
    if (low === 'ctrl' || low === 'cmd' || low === 'control' || low === 'meta') ctrl = true;
    else if (low === 'shift') shift = true;
    else if (low === 'alt' || low === 'option') alt = true;
    else key = normalizeKeyToken(part);
  }
  const out: string[] = [];
  if (ctrl) out.push('Ctrl');
  if (shift) out.push('Shift');
  if (alt) out.push('Alt');
  if (key) out.push(key);
  return out.join('+');
};

export const formatKeyEventToCombo = (e: KeyboardEvent): string | null => {
  const ignored = ['Control', 'Shift', 'Alt', 'Meta'];
  if (ignored.includes(e.key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.shiftKey) parts.push('Shift');
  if (e.altKey) parts.push('Alt');
  parts.push(normalizeKeyToken(e.key));
  return parts.join('+');
};

export const matchesShortcutCombo = (e: KeyboardEvent, combo: string): boolean => {
  if (!combo) return false;
  const normalizedTarget = normalizeComboString(combo);
  const actual = formatKeyEventToCombo(e);
  if (!actual) return false;
  if (actual === normalizedTarget) return true;
  // Tolerancia para "?" que en teclados ES/US llega con Shift implícito
  if (normalizedTarget === 'Shift+?' && e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    return true;
  }
  return false;
};

export const loadShortcuts = (): Record<ShortcutId, string> => {
  try {
    const raw = localStorage.getItem(SHORTCUTS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SHORTCUTS };
    const parsed = JSON.parse(raw) as Partial<Record<ShortcutId, string>>;
    const merged = { ...DEFAULT_SHORTCUTS };
    for (const def of SHORTCUT_DEFINITIONS) {
      const val = parsed[def.id];
      if (typeof val === 'string' && val.trim().length > 0) {
        merged[def.id] = normalizeComboString(val);
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_SHORTCUTS };
  }
};

export const emitShortcutsChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SHORTCUTS_CHANGED_EVENT));
  }
};

export const saveShortcuts = (overrides: Partial<Record<ShortcutId, string>>): Record<ShortcutId, string> => {
  const next: Record<ShortcutId, string> = { ...DEFAULT_SHORTCUTS };
  for (const def of SHORTCUT_DEFINITIONS) {
    const val = overrides[def.id];
    if (typeof val === 'string' && val.trim().length > 0) {
      next[def.id] = normalizeComboString(val);
    }
  }
  try {
    localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  emitShortcutsChanged();
  return next;
};

export const resetShortcuts = (): Record<ShortcutId, string> => {
  try {
    localStorage.removeItem(SHORTCUTS_STORAGE_KEY);
  } catch {
    // ignore
  }
  emitShortcutsChanged();
  return { ...DEFAULT_SHORTCUTS };
};

export const applyShortcutPreset = (preset: 'freemind' | 'freeplane'): Record<ShortcutId, string> => {
  if (preset === 'freemind') {
    return resetShortcuts();
  }
  return saveShortcuts({
    ...DEFAULT_SHORTCUTS,
    ...FREEPLANE_CLASSIC_OVERRIDES,
  });
};

export const findShortcutConflict = (
  shortcuts: Record<ShortcutId, string>,
  targetId: ShortcutId,
  combo: string
): ShortcutId | null => {
  const norm = normalizeComboString(combo);
  if (!norm) return null;
  for (const def of SHORTCUT_DEFINITIONS) {
    if (def.id === targetId) continue;
    if (normalizeComboString(shortcuts[def.id]) === norm) {
      return def.id;
    }
  }
  return null;
};
