import { describe, it, expect } from 'vitest';
import {
  MAX_NODE_IMAGES,
  applyImagePreset,
  buildNodeImageUpdates,
  createNodeImageItem,
  getImagesForSlot,
  getNodeImages,
  getOccupiedCompassMap,
  isCompassPosition,
  isCornerPosition,
} from '../nodeImages';

describe('nodeImages', () => {
  it('mantiene 100% retrocompatibilidad con nodos legacy de 1 imageUrl', () => {
    const legacy = {
      imageUrl: 'data:image/svg+xml;utf8,<svg></svg>',
      imagePosition: 'left' as const,
      imageWidth: 96,
    };

    const list = getNodeImages(legacy);
    expect(list).toHaveLength(1);
    expect(list[0].url).toBe(legacy.imageUrl);
    expect(list[0].position).toBe('left');
    expect(list[0].width).toBe(96);
  });

  it('limita el máximo a 4 imágenes y sincroniza imageUrl al actualizar', () => {
    const five = Array.from({ length: 5 }, (_, i) =>
      createNodeImageItem(`https://example.com/${i}.svg`, { id: `img-${i}` })
    );
    const patch = buildNodeImageUpdates(five);
    expect(patch.images).toHaveLength(MAX_NODE_IMAGES);
    expect(patch.imageUrl).toBe('https://example.com/0.svg');

    const cleared = buildNodeImageUpdates([]);
    expect(cleared.images).toBeUndefined();
    expect(cleared.imageUrl).toBeUndefined();
    expect(cleared.imageLayoutMode).toBeUndefined();
    expect(cleared.imageGroupPreset).toBeUndefined();
  });

  it('aplica presets agrupados y el preset stickers en las 4 esquinas', () => {
    const four = [0, 1, 2, 3].map((i) =>
      createNodeImageItem(`https://example.com/${i}.svg`, { id: `s-${i}` })
    );

    const gridPatch = applyImagePreset(four, 'grid-2x2');
    expect(gridPatch.imageLayoutMode).toBe('grouped');
    expect(gridPatch.imageGroupPreset).toBe('grid-2x2');

    const stickerPatch = applyImagePreset(four, 'stickers');
    expect(stickerPatch.imageLayoutMode).toBe('per-slot');
    expect(stickerPatch.imageGroupPreset).toBe('stickers');
    expect(stickerPatch.images?.map((i) => i.position)).toEqual([
      'top-left',
      'top-right',
      'bottom-left',
      'bottom-right',
    ]);
    expect(stickerPatch.images?.every((i) => typeof i.rotation === 'number' && i.rotation !== 0)).toBe(true);

    // Al salir de Stickers hacia otro preset, se limpia la rotación residual
    const backToRow = applyImagePreset(stickerPatch.images || [], 'row');
    expect(backToRow.imageLayoutMode).toBe('grouped');
    expect(backToRow.imageGroupPreset).toBe('row');
    expect(backToRow.images?.every((i) => i.rotation === undefined)).toBe(true);

    const backToGrid = applyImagePreset(stickerPatch.images || [], 'grid-2x2');
    expect(backToGrid.images?.every((i) => i.rotation === undefined)).toBe(true);

    // Nuevos presets (Fase 4.91): sides, cross y todos los agrupados
    const sidesPatch = applyImagePreset(stickerPatch.images || [], 'sides');
    expect(sidesPatch.imageLayoutMode).toBe('per-slot');
    expect(sidesPatch.images?.map((i) => i.position)).toEqual(['left', 'left', 'right', 'right']);
    expect(sidesPatch.images?.every((i) => i.rotation === undefined)).toBe(true);

    const crossPatch = applyImagePreset(stickerPatch.images || [], 'cross');
    expect(crossPatch.imageLayoutMode).toBe('per-slot');
    expect(crossPatch.images?.map((i) => i.position)).toEqual(['top', 'right', 'bottom', 'left']);
    expect(crossPatch.images?.every((i) => i.rotation === undefined)).toBe(true);

    for (const groupedPreset of ['column', 'bento', 'stack', 'fan', 'arc', 'hero', 'collage'] as const) {
      const patch = applyImagePreset(stickerPatch.images || [], groupedPreset);
      expect(patch.imageLayoutMode).toBe('grouped');
      expect(patch.imageGroupPreset).toBe(groupedPreset);
      expect(patch.images?.every((i) => i.rotation === undefined)).toBe(true);
    }
  });

  it('resuelve correctamente las 8 posiciones en modo grouped y per-slot', () => {
    const items = [
      createNodeImageItem('https://example.com/a.svg', { id: 'a', position: 'top-left' }),
      createNodeImageItem('https://example.com/b.svg', { id: 'b', position: 'right' }),
      createNodeImageItem('https://example.com/c.svg', { id: 'c', position: 'bottom' }),
      createNodeImageItem('https://example.com/d.svg', { id: 'd', position: 'top-right' }),
    ];

    const perSlotNode = {
      images: items,
      imageLayoutMode: 'per-slot' as const,
      imagePosition: 'top' as const,
    };
    expect(getImagesForSlot(perSlotNode, 'top-left').items.map((i) => i.id)).toEqual(['a']);
    expect(getImagesForSlot(perSlotNode, 'right').items.map((i) => i.id)).toEqual(['b']);
    expect(getImagesForSlot(perSlotNode, 'bottom').items.map((i) => i.id)).toEqual(['c']);
    expect(getImagesForSlot(perSlotNode, 'top-right').items.map((i) => i.id)).toEqual(['d']);
    expect(getImagesForSlot(perSlotNode, 'left').items).toHaveLength(0);

    const groupedNode = {
      images: items,
      imageLayoutMode: 'grouped' as const,
      imageGroupPreset: 'collage' as const,
      imagePosition: 'bottom-left' as const,
    };
    expect(getImagesForSlot(groupedNode, 'bottom-left').items).toHaveLength(4);
    expect(getImagesForSlot(groupedNode, 'top').items).toHaveLength(0);

    expect(isCompassPosition('bottom-right')).toBe(true);
    expect(isCompassPosition('between')).toBe(false);
    expect(isCornerPosition('top-left')).toBe(true);
    expect(isCornerPosition('right')).toBe(false);

    const occupied = getOccupiedCompassMap(items);
    expect(occupied['top-left']).toEqual([1]);
    expect(occupied['right']).toEqual([2]);
    expect(occupied['bottom']).toEqual([3]);
    expect(occupied['top-right']).toEqual([4]);
  });
});
