import { describe, it, expect } from 'vitest';
import { findMatchesInMap, applyReplaceInMap } from '../findReplace';
import type { MindMap } from '../../types/mindmap';

const createMap = (): MindMap => ({
  id: 'map-fr',
  title: 'Test FR',
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes: {
    root: { id: 'root', text: 'Fase 1 inicial', body: 'Detalle fase 1', parentId: null, children: ['a'] },
    a: { id: 'a', text: 'Desfase 10', note: 'Revisar Fase 1 hoy', parentId: 'root', children: [] },
  },
});

describe('findReplace (v3.4 #13)', () => {
  it('encuentra coincidencias respetando alcances, matchCase y wholeWord', () => {
    const map = createMap();

    const all = findMatchesInMap(map, {
      findText: 'Fase 1',
      replaceText: 'Etapa 1',
      scopes: { text: true, body: true, note: true },
    });
    expect(all).toHaveLength(4); // incluye "fase 1" dentro de "Desfase 10" sin wholeWord

    const exact = findMatchesInMap(map, {
      findText: 'Fase 1',
      replaceText: 'Etapa 1',
      matchCase: true,
      wholeWord: true,
      scopes: { text: true, body: true, note: true },
    });
    expect(exact).toHaveLength(2);
  });

  it('reemplaza en todo el mapa o en un solo nodo sin mutar el mapa original', () => {
    const map = createMap();
    const resOne = applyReplaceInMap(
      map,
      {
        findText: 'Fase 1',
        replaceText: 'Etapa 1',
        scopes: { text: true, body: false, note: false },
      },
      'root'
    );
    expect(resOne.replacedCount).toBe(1);
    expect(resOne.nextMap.nodes.root.text).toBe('Etapa 1 inicial');
    expect(map.nodes.root.text).toBe('Fase 1 inicial');

    const resAll = applyReplaceInMap(map, {
      findText: 'Fase 1',
      replaceText: 'Etapa 1',
      matchCase: false,
      wholeWord: true,
      scopes: { text: true, body: true, note: true },
    });
    expect(resAll.replacedCount).toBe(3);
    expect(resAll.touchedNodes).toBe(2);
    expect(resAll.nextMap.nodes.a.note).toBe('Revisar Etapa 1 hoy');
    expect(resAll.nextMap.nodes.a.text).toBe('Desfase 10');
  });
});
