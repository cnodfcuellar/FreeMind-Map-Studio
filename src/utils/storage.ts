import type { MindMap, MindNode, NodePatternStyle, NodeBgImageMode, NodeCloud } from '../types/mindmap';
import { TUTORIAL_MAP } from './sampleMaps';

const CURRENT_MAP_KEY = 'freemind_current_map_v1';
const SAVED_MAPS_INDEX_KEY = 'freemind_saved_maps_index_v1';

const LEGACY_PATTERN_MAP: Partial<Record<NodePatternStyle, NodePatternStyle>> = {
  squares: 'grid',
  triangles: 'isometric',
  hexagons: 'honeycomb',
  cross: 'crosses',
};

function normalizePattern(pattern?: NodePatternStyle): NodePatternStyle | undefined {
  if (!pattern) return undefined;
  return LEGACY_PATTERN_MAP[pattern] ?? pattern;
}

function normalizeBgImageMode(mode?: NodeBgImageMode): NodeBgImageMode | undefined {
  if (!mode) return undefined;
  return mode === 'fit' ? 'contain' : mode;
}

export interface SavedMapMeta {
  id: string;
  title: string;
  updatedAt: number;
  nodeCount: number;
}

/**
 * Normaliza un nodo asegurando que sus campos estructurales existan y sean válidos,
 * y unifica aliases heredados (borderStyle/borderDash, tramas, bgImageMode y cloud.shape).
 */
export function normalizeNode(raw: Partial<MindNode> | Record<string, unknown>): MindNode {
  const rec = raw as Partial<MindNode>;
  const unifiedBorder = rec.borderStyle ?? rec.borderDash;
  let normalizedCloud: NodeCloud | undefined = rec.cloud;
  if (rec.cloud) {
    const legacyShape = rec.cloud.shape;
    const isLegacyRect = legacyShape === 'round-rectangle' || legacyShape === 'arc';
    normalizedCloud = {
      ...rec.cloud,
      shape: isLegacyRect ? 'rectangle' : rec.cloud.shape,
      ...(isLegacyRect && !rec.cloud.rectCornerStyle
        ? { rectCornerStyle: 'rounded' as const, rectRadius: rec.cloud.rectRadius ?? (legacyShape === 'arc' ? 28 : 18) }
        : {}),
      ...(rec.cloud.cloudPattern ? { cloudPattern: normalizePattern(rec.cloud.cloudPattern) } : {}),
      ...(rec.cloud.bgImageMode ? { bgImageMode: normalizeBgImageMode(rec.cloud.bgImageMode) } : {}),
    };
  }

  return {
    ...rec,
    id: typeof rec?.id === 'string' && rec.id.trim() ? rec.id : `node-${Date.now()}`,
    text: typeof rec?.text === 'string' ? rec.text : '',
    parentId: rec?.parentId ?? null,
    children: Array.isArray(rec?.children) ? rec.children : [],
    ...(unifiedBorder ? { borderStyle: unifiedBorder, borderDash: unifiedBorder } : {}),
    ...(rec.nodePattern ? { nodePattern: normalizePattern(rec.nodePattern) } : {}),
    ...(rec.bgImageMode ? { bgImageMode: normalizeBgImageMode(rec.bgImageMode) } : {}),
    ...(normalizedCloud ? { cloud: normalizedCloud } : {}),
  };
}

/**
 * Normaliza un mapa mental asegurando que todos sus nodos posean estructura válida
 * y la colección de conectores sea un arreglo.
 */
export function normalizeMindMap(raw: unknown): MindMap {
  if (!raw || typeof raw !== 'object') {
    return TUTORIAL_MAP;
  }
  const obj = raw as Record<string, unknown>;
  if (!obj.rootId || !obj.nodes || typeof obj.nodes !== 'object') {
    return TUTORIAL_MAP;
  }
  const normalizedNodes: Record<string, MindNode> = {};
  for (const [key, node] of Object.entries(obj.nodes as Record<string, unknown>)) {
    if (node && typeof node === 'object') {
      normalizedNodes[key] = normalizeNode(node as Record<string, unknown>);
    }
  }
  return {
    ...(obj as unknown as MindMap),
    nodes: normalizedNodes,
    connectors: Array.isArray(obj.connectors) ? (obj.connectors as MindMap['connectors']) : [],
  };
}

export function loadCurrentMap(): MindMap {
  try {
    const saved = localStorage.getItem(CURRENT_MAP_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.rootId && parsed.nodes) {
        // If it's the tutorial map, return the updated TUTORIAL_MAP definition
        if (parsed.id === 'map-tutorial-freeplane' || parsed.id === 'map-tutorial-v1') {
          return TUTORIAL_MAP;
        }
        return normalizeMindMap(parsed);
      }
    }
  } catch (err) {
    console.error('Error loading current map from localStorage:', err);
  }
  return TUTORIAL_MAP;
}

/**
 * Guarda de forma segura en localStorage con recuperación ante QuotaExceededError.
 */
export function safeLocalStorageSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err: unknown) {
    const errObj = err && typeof err === 'object' ? (err as { name?: string; code?: number }) : null;
    const isQuota =
      errObj?.name === 'QuotaExceededError' ||
      errObj?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      errObj?.code === 22 ||
      errObj?.code === 1014;

    if (isQuota) {
      console.warn(`[storage] LocalStorage quota alcanzada al escribir "${key}". Intentando recuperación...`);
      try {
        const list = getSavedMapsIndex();
        if (list.length > 2) {
          const oldest = list[list.length - 1];
          if (oldest && oldest.id !== TUTORIAL_MAP.id && oldest.id !== 'map-tutorial-v1') {
            localStorage.removeItem(`freemind_map_${oldest.id}`);
            const updatedList = list.slice(0, list.length - 1);
            localStorage.setItem(SAVED_MAPS_INDEX_KEY, JSON.stringify(updatedList));
            localStorage.setItem(key, value);
            return true;
          }
        }
      } catch (evictErr) {
        console.error('[storage] Falló la recuperación por desalojo:', evictErr);
      }
    }
    console.error(`[storage] Error escribiendo clave "${key}":`, err);
    return false;
  }
}

export function saveCurrentMap(map: MindMap): void {
  try {
    safeLocalStorageSetItem(CURRENT_MAP_KEY, JSON.stringify(map));
    updateSavedMapsIndex(map);
  } catch (err) {
    console.error('Error saving current map to localStorage:', err);
  }
}

export function getSavedMapsIndex(): SavedMapMeta[] {
  try {
    const raw = localStorage.getItem(SAVED_MAPS_INDEX_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading maps index:', err);
  }
  return [
    {
      id: TUTORIAL_MAP.id,
      title: TUTORIAL_MAP.title,
      updatedAt: TUTORIAL_MAP.updatedAt,
      nodeCount: Object.keys(TUTORIAL_MAP.nodes).length,
    }
  ];
}

export function updateSavedMapsIndex(map: MindMap): void {
  try {
    const list = getSavedMapsIndex();
    const existingIdx = list.findIndex(m => m.id === map.id);
    const meta: SavedMapMeta = {
      id: map.id,
      title: map.title,
      updatedAt: Date.now(),
      nodeCount: Object.keys(map.nodes).length,
    };

    if (existingIdx >= 0) {
      list[existingIdx] = meta;
    } else {
      list.unshift(meta);
    }

    safeLocalStorageSetItem(SAVED_MAPS_INDEX_KEY, JSON.stringify(list));
    // Also save the specific map in individual slot
    safeLocalStorageSetItem(`freemind_map_${map.id}`, JSON.stringify(map));
  } catch (err) {
    console.error('Error updating maps index:', err);
  }
}

export function loadMapById(id: string): MindMap | null {
  try {
    const raw = localStorage.getItem(`freemind_map_${id}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.rootId && parsed.nodes) {
        return normalizeMindMap(parsed);
      }
    }
    // Fallback: si es el mapa actual cargado
    const currentRaw = localStorage.getItem(CURRENT_MAP_KEY);
    if (currentRaw) {
      const currentParsed = JSON.parse(currentRaw);
      if (currentParsed && currentParsed.id === id && currentParsed.rootId && currentParsed.nodes) {
        return normalizeMindMap(currentParsed);
      }
    }
  } catch (err) {
    console.error(`Error loading map ${id}:`, err);
  }
  return null;
}

export function deleteMapById(id: string): void {
  try {
    localStorage.removeItem(`freemind_map_${id}`);
    const list = getSavedMapsIndex().filter(m => m.id !== id);
    localStorage.setItem(SAVED_MAPS_INDEX_KEY, JSON.stringify(list));
  } catch (err) {
    console.error(`Error deleting map ${id}:`, err);
  }
}

export function clearSavedMaps(keepMapId?: string): number {
  try {
    const list = getSavedMapsIndex();
    let removed = 0;
    const remaining: SavedMapMeta[] = [];

    for (const item of list) {
      if (keepMapId && item.id === keepMapId) {
        remaining.push(item);
      } else {
        localStorage.removeItem(`freemind_map_${item.id}`);
        removed++;
      }
    }

    localStorage.setItem(SAVED_MAPS_INDEX_KEY, JSON.stringify(remaining));
    return removed;
  } catch (err) {
    console.error('Error clearing saved maps:', err);
    return 0;
  }
}
