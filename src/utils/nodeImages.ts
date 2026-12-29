import type {
  MindNode,
  NodeImageCompassPosition,
  NodeImageGroupPreset,
  NodeImageItem,
  NodeImageLayoutMode,
} from '../types/mindmap';

export const MAX_NODE_IMAGES = 4;

export const COMPASS_POSITIONS: NodeImageCompassPosition[] = [
  'top-left',
  'top',
  'top-right',
  'left',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
];

export const CORNER_POSITIONS: NodeImageCompassPosition[] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

export const COMPASS_LABELS: Record<
  NodeImageCompassPosition,
  { symbol: string; short: string; label: string }
> = {
  'top-left': { symbol: '↖', short: 'Sup-I', label: 'Sup-Izq' },
  top: { symbol: '↑', short: 'Arr.', label: 'Arriba' },
  'top-right': { symbol: '↗', short: 'Sup-D', label: 'Sup-Der' },
  left: { symbol: '←', short: 'Izq.', label: 'Izquierda' },
  right: { symbol: '→', short: 'Der.', label: 'Derecha' },
  'bottom-left': { symbol: '↙', short: 'Inf-I', label: 'Inf-Izq' },
  bottom: { symbol: '↓', short: 'Abj.', label: 'Abajo' },
  'bottom-right': { symbol: '↘', short: 'Inf-D', label: 'Inf-Der' },
};

export function isCompassPosition(pos?: string): pos is NodeImageCompassPosition {
  return !!pos && (COMPASS_POSITIONS as readonly string[]).includes(pos);
}

export function isCornerPosition(pos?: string): pos is NodeImageCompassPosition {
  return !!pos && (CORNER_POSITIONS as readonly string[]).includes(pos);
}

export function createNodeImageItem(
  url: string,
  overrides: Partial<Omit<NodeImageItem, 'url'>> = {}
): NodeImageItem {
  return {
    id: overrides.id || `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url,
    position: overrides.position,
    width: overrides.width,
    rotation: overrides.rotation,
  };
}

/**
 * Normaliza las imágenes del nodo (máximo 4) con 100% retrocompatibilidad para imageUrl.
 */
export function getNodeImages(
  node: Pick<MindNode, 'images' | 'imageUrl' | 'imagePosition' | 'imageWidth'>
): NodeImageItem[] {
  if (node.images && node.images.length > 0) {
    return node.images
      .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
      .slice(0, MAX_NODE_IMAGES);
  }
  if (node.imageUrl && node.imageUrl.trim().length > 0) {
    return [
      {
        id: 'img-0',
        url: node.imageUrl,
        position: isCompassPosition(node.imagePosition) ? node.imagePosition : 'top',
        width: node.imageWidth,
      },
    ];
  }
  return [];
}

/**
 * Construye el parche de actualización para MindNode manteniendo imageUrl sincronizado con la imagen #1.
 */
export function buildNodeImageUpdates(
  images: NodeImageItem[],
  extra?: Partial<
    Pick<
      MindNode,
      'imagePosition' | 'imageWidth' | 'imageHeight' | 'imageLayoutMode' | 'imageGroupPreset'
    >
  >
): Partial<MindNode> {
  const clean = images
    .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
    .slice(0, MAX_NODE_IMAGES);

  if (clean.length === 0) {
    return {
      images: undefined,
      imageUrl: undefined,
      imagePosition: undefined,
      imageWidth: undefined,
      imageHeight: undefined,
      imageLayoutMode: undefined,
      imageGroupPreset: undefined,
    };
  }

  return {
    images: clean,
    imageUrl: clean[0].url,
    ...extra,
  };
}

const STICKER_CORNERS: NodeImageCompassPosition[] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];
const STICKER_ROTATIONS = [-8, 10, 7, -9];
const CROSS_SIDES: NodeImageCompassPosition[] = ['top', 'right', 'bottom', 'left'];

export function applyImagePreset(
  images: NodeImageItem[],
  preset: NodeImageGroupPreset
): Partial<MindNode> {
  const clean = images.slice(0, MAX_NODE_IMAGES);

  if (preset === 'stickers') {
    const positioned = clean.map((item, idx) => ({
      ...item,
      position: STICKER_CORNERS[idx % STICKER_CORNERS.length],
      rotation: STICKER_ROTATIONS[idx % STICKER_ROTATIONS.length],
      width: item.width || 48,
    }));
    return buildNodeImageUpdates(positioned, {
      imageLayoutMode: 'per-slot',
      imageGroupPreset: 'stickers',
    });
  }

  if (preset === 'sides') {
    const half = Math.ceil(clean.length / 2);
    const positioned = clean.map(({ rotation: _rotation, ...item }, idx) => ({
      ...item,
      position: (idx < half ? 'left' : 'right') as NodeImageCompassPosition,
      width: item.width || 54,
    }));
    return buildNodeImageUpdates(positioned, {
      imageLayoutMode: 'per-slot',
      imageGroupPreset: 'sides',
    });
  }

  if (preset === 'cross') {
    const positioned = clean.map(({ rotation: _rotation, ...item }, idx) => ({
      ...item,
      position: CROSS_SIDES[idx % CROSS_SIDES.length],
      width: item.width || 56,
    }));
    return buildNodeImageUpdates(positioned, {
      imageLayoutMode: 'per-slot',
      imageGroupPreset: 'cross',
    });
  }

  const resetImages = clean.map(({ rotation: _rotation, ...rest }) => rest);
  return buildNodeImageUpdates(resetImages, {
    imageLayoutMode: 'grouped',
    imageGroupPreset: preset,
  });
}

export interface SlotImagesResult {
  items: NodeImageItem[];
  isGrouped: boolean;
  mode: NodeImageLayoutMode;
  preset: NodeImageGroupPreset;
}

/**
 * Obtiene las imágenes que deben renderizarse en una ranura concreta del nodo.
 */
export function getImagesForSlot(
  node: Pick<
    MindNode,
    'images' | 'imageUrl' | 'imagePosition' | 'imageWidth' | 'imageLayoutMode' | 'imageGroupPreset'
  >,
  slot: NodeImageCompassPosition | 'between'
): SlotImagesResult {
  const all = getNodeImages(node);
  const mode: NodeImageLayoutMode = node.imageLayoutMode || 'grouped';
  const preset: NodeImageGroupPreset = node.imageGroupPreset || 'row';

  if (all.length === 0) {
    return { items: [], isGrouped: mode === 'grouped', mode, preset };
  }

  if (mode === 'per-slot') {
    if (slot === 'between') {
      return { items: [], isGrouped: false, mode, preset };
    }
    const items = all.filter((item) => (item.position || 'top') === slot);
    return { items, isGrouped: false, mode, preset };
  }

  // Modo agrupado (default)
  if (node.imagePosition === 'background') {
    return { items: [], isGrouped: true, mode, preset };
  }

  const blockPos: NodeImageCompassPosition | 'between' =
    !node.imagePosition || node.imagePosition === 'fit' ? 'top' : node.imagePosition;

  if (blockPos !== slot) {
    return { items: [], isGrouped: true, mode, preset };
  }

  return { items: all, isGrouped: true, mode, preset };
}

/**
 * Devuelve un mapa posición → índices 1-based de ranuras ocupadas (para badges #1–#4 en la brújula).
 */
export function getOccupiedCompassMap(
  images: NodeImageItem[]
): Partial<Record<NodeImageCompassPosition, number[]>> {
  const map: Partial<Record<NodeImageCompassPosition, number[]>> = {};
  images.slice(0, MAX_NODE_IMAGES).forEach((item, idx) => {
    const pos: NodeImageCompassPosition = item.position || 'top';
    if (!map[pos]) map[pos] = [];
    map[pos]!.push(idx + 1);
  });
  return map;
}
