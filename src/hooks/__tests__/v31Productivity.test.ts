import { describe, it, expect, beforeEach } from 'vitest';
import { useMindMapStore } from '../useMindMapStore';
import type { MindMap } from '../../types/mindmap';

function makeFixtureMap(): MindMap {
  return {
    id: 'map-v31-test',
    title: 'Mapa Test v3.1',
    rootId: 'root',
    themeId: 'default',
    layout: 'balanced-horizontal',
    edgeStyle: 'bezier',
    createdAt: 1000,
    updatedAt: 1000,
    nodes: {
      root: {
        id: 'root',
        text: 'Raíz',
        parentId: null,
        children: ['a', 'b', 'c'],
        side: 'root',
      },
      a: {
        id: 'a',
        text: 'Zeta 10',
        parentId: 'root',
        children: ['a1', 'a2'],
        side: 'right',
        progress: 80,
        updatedAt: 3000,
      },
      a1: {
        id: 'a1',
        text: 'Sub A1',
        parentId: 'a',
        children: ['a1x'],
        side: 'right',
      },
      a1x: {
        id: 'a1x',
        text: 'Nieto A1X',
        parentId: 'a1',
        children: [],
        side: 'right',
      },
      a2: {
        id: 'a2',
        text: 'Sub A2',
        parentId: 'a',
        children: [],
        side: 'right',
      },
      b: {
        id: 'b',
        text: 'Árbol 2',
        parentId: 'root',
        children: ['b1'],
        side: 'right',
        progress: 20,
        updatedAt: 1000,
      },
      b1: {
        id: 'b1',
        text: 'Hijo B1',
        parentId: 'b',
        children: [],
        side: 'right',
      },
      c: {
        id: 'c',
        text: 'Beta 1',
        parentId: 'root',
        children: [],
        side: 'left',
        updatedAt: 2000,
      },
    },
    connectors: [
      { id: 'c1', fromId: 'a', toId: 'c', label: 'rel' },
      { id: 'c2', fromId: 'a', toId: 'b', label: 'loop' },
    ],
  };
}

function resetStore() {
  localStorage.clear();
  const map = makeFixtureMap();
  useMindMapStore.setState({
    mindMap: map,
    historyPast: [],
    historyFuture: [],
    selectedNodeId: 'root',
    selectedNodeIds: ['root'],
    editingNodeId: null,
    styleClipboard: null,
    clipboard: null,
  });
}

describe('v3.1 — Productividad Estructural y Edición Masiva', () => {
  beforeEach(resetStore);

  describe('#01 Selección múltiple y edición en lote', () => {
    it('mantiene selectedNodeId sincronizado al usar setSelectedNodeId, toggleNodeSelection y selectAllNodes', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeId('a');
      expect(useMindMapStore.getState().selectedNodeIds).toEqual(['a']);

      store.toggleNodeSelection('b');
      expect(useMindMapStore.getState().selectedNodeIds).toEqual(['a', 'b']);
      expect(useMindMapStore.getState().selectedNodeId).toBe('b');

      store.toggleNodeSelection('a');
      expect(useMindMapStore.getState().selectedNodeIds).toEqual(['b']);

      store.selectAllNodes();
      expect(useMindMapStore.getState().selectedNodeIds.length).toBe(
        Object.keys(makeFixtureMap().nodes).length
      );
    });

    it('selectRangeSiblings selecciona rango contiguo de hermanos', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeId('a');
      store.selectRangeSiblings('c');
      expect(useMindMapStore.getState().selectedNodeIds).toEqual(['a', 'b', 'c']);
      expect(useMindMapStore.getState().selectedNodeId).toBe('c');
    });

    it('enruta updateNode a lote para propiedades de estilo pero no para campos de contenido único', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeIds(['a', 'b'], 'a');

      // Estilo → aplica a ambos en 1 snapshot
      store.updateNode('a', { color: '#ff0000', bold: true });
      expect(useMindMapStore.getState().mindMap.nodes['a'].color).toBe('#ff0000');
      expect(useMindMapStore.getState().mindMap.nodes['b'].color).toBe('#ff0000');
      expect(useMindMapStore.getState().historyPast.length).toBe(1);

      // Contenido único → solo afecta al nodo indicado
      store.updateNode('a', { text: 'Solo A' });
      expect(useMindMapStore.getState().mindMap.nodes['a'].text).toBe('Solo A');
      expect(useMindMapStore.getState().mindMap.nodes['b'].text).toBe('Árbol 2');
    });

    it('elimina múltiples nodos no raíz en 1 solo snapshot de historial', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeIds(['root', 'b', 'c'], 'b');
      store.handleDeleteNode();

      const after = useMindMapStore.getState();
      expect(after.mindMap.nodes['root']).toBeDefined();
      expect(after.mindMap.nodes['b']).toBeUndefined();
      expect(after.mindMap.nodes['b1']).toBeUndefined();
      expect(after.mindMap.nodes['c']).toBeUndefined();
      expect(after.historyPast.length).toBe(1);

      after.handleUndo();
      expect(useMindMapStore.getState().mindMap.nodes['b']).toBeDefined();
      expect(useMindMapStore.getState().mindMap.nodes['c']).toBeDefined();
    });
  });

  describe('#04 Unir (Join) y Dividir (Split) nodos', () => {
    it('une dos nodos preservando hijos sin duplicados, remapeando conectores y evitando self-loops', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeIds(['a', 'b'], 'a');
      store.handleJoinNodes(', ');

      const state = useMindMapStore.getState();
      const target = state.mindMap.nodes['a'];
      expect(target.text).toBe('Zeta 10, Árbol 2');
      expect(state.mindMap.nodes['b']).toBeUndefined();
      expect(target.children).toEqual(['a1', 'a2', 'b1']);
      expect(state.mindMap.nodes['b1'].parentId).toBe('a');
      // c2 era a->b, ahora sería self-loop y debe descartarse; c1 sigue existiendo
      expect(state.mindMap.connectors?.length).toBe(1);
      expect(state.mindMap.connectors?.[0].fromId).toBe('a');
      expect(state.mindMap.connectors?.[0].toId).toBe('c');
      expect(state.historyPast.length).toBe(1);

      state.handleUndo();
      expect(useMindMapStore.getState().mindMap.nodes['b']).toBeDefined();
    });

    it('fusiona body, note, tags, icons, imágenes (máx 4 sin duplicados), link y promedio de progress', () => {
      const store = useMindMapStore.getState();
      store.updateNode('a', {
        body: 'Cuerpo A',
        note: 'Nota A',
        tags: ['uno', 'comun'],
        icons: ['star'],
        images: [
          { id: 'i1', url: 'https://example.com/1.svg' },
          { id: 'i2', url: 'https://example.com/2.svg' },
          { id: 'i3', url: 'https://example.com/3.svg' },
        ],
        progress: 80,
      });
      store.updateNode('b', {
        body: 'Cuerpo B',
        note: 'Nota B',
        tags: ['comun', 'dos'],
        icons: ['star', 'flag'],
        link: 'https://example.com/doc',
        images: [
          { id: 'i2d', url: 'https://example.com/2.svg' },
          { id: 'i4', url: 'https://example.com/4.svg' },
          { id: 'i5', url: 'https://example.com/5.svg' },
        ],
        progress: 20,
      });

      store.setSelectedNodeIds(['a', 'b'], 'a');
      store.handleJoinNodes('\n');

      const merged = useMindMapStore.getState().mindMap.nodes['a'];
      expect(merged.body).toBe('Cuerpo A\nCuerpo B');
      expect(merged.note).toBe('Nota A\n\n---\n\nNota B');
      expect(merged.tags).toEqual(['uno', 'comun', 'dos']);
      expect(merged.icons).toEqual(['star', 'flag']);
      expect(merged.link).toBe('https://example.com/doc');
      expect(merged.progress).toBe(50);
      expect(merged.images?.map((im) => im.url)).toEqual([
        'https://example.com/1.svg',
        'https://example.com/2.svg',
        'https://example.com/3.svg',
        'https://example.com/4.svg',
      ]);
      expect(merged.imageUrl).toBe('https://example.com/1.svg');
    });

    it('divide un nodo con título multilínea repartiendo body, note e imágenes sin perderlas', () => {
      const store = useMindMapStore.getState();
      store.updateNode('c', {
        text: 'T1\nT2\nT3',
        body: 'B1\nB2\nB3',
        note: 'N1\n\n---\n\nN2\n\n---\n\nN3',
        images: [
          { id: 'im1', url: 'https://example.com/a.svg' },
          { id: 'im2', url: 'https://example.com/b.svg' },
          { id: 'im3', url: 'https://example.com/c.svg' },
          { id: 'im4', url: 'https://example.com/d.svg' },
        ],
      });
      store.handleSplitNode('c');

      const state = useMindMapStore.getState();
      const parent = state.mindMap.nodes['c'];
      const [h1, h2] = parent.children.map((id) => state.mindMap.nodes[id]);
      expect(parent.text).toBe('T1');
      expect(parent.body).toBe('B1');
      expect(parent.note).toBe('N1');
      expect(parent.images?.map((im) => im.url)).toEqual(['https://example.com/a.svg']);
      expect(h1.text).toBe('T2');
      expect(h1.body).toBe('B2');
      expect(h1.note).toBe('N2');
      expect(h1.images?.map((im) => im.url)).toEqual(['https://example.com/b.svg']);
      expect(h2.text).toBe('T3');
      expect(h2.body).toBe('B3');
      expect(h2.note).toBe('N3');
      expect(h2.images?.map((im) => im.url)).toEqual([
        'https://example.com/c.svg',
        'https://example.com/d.svg',
      ]);
    });

    it('divide un nodo desde body multilínea cuando el título tiene una sola línea', () => {
      const store = useMindMapStore.getState();
      store.updateNode('c', { text: 'Resumen', body: 'Item 1\nItem 2' });
      store.handleSplitNode('c');

      const state = useMindMapStore.getState();
      expect(state.mindMap.nodes['c'].text).toBe('Resumen');
      expect(state.mindMap.nodes['c'].body).toBeUndefined();
      expect(
        state.mindMap.nodes['c'].children.map((id) => state.mindMap.nodes[id].text)
      ).toEqual(['Item 1', 'Item 2']);
    });

    it('permite unir dos nodos con coma y volver a separarlos conservando título, body, note e imágenes', () => {
      const store = useMindMapStore.getState();
      store.updateNode('a', {
        text: 'Alpha',
        body: 'Desc Alpha',
        note: 'Nota Alpha',
        images: [{ id: 'img-a', url: 'https://example.com/alpha.svg' }],
      });
      store.updateNode('b', {
        text: 'Bravo',
        body: 'Desc Bravo',
        note: 'Nota Bravo',
        images: [{ id: 'img-b', url: 'https://example.com/bravo.svg' }],
      });

      store.setSelectedNodeIds(['a', 'b'], 'a');
      store.handleJoinNodes(', ');

      const joined = useMindMapStore.getState().mindMap.nodes['a'];
      expect(joined.text).toBe('Alpha, Bravo');
      expect(joined.body).toBe('Desc Alpha, Desc Bravo');
      expect(joined.note).toBe('Nota Alpha\n\n---\n\nNota Bravo');
      expect(joined.images?.length).toBe(2);

      const prevChildren = new Set(joined.children);
      store.handleSplitNode('a');

      const after = useMindMapStore.getState();
      const parent = after.mindMap.nodes['a'];
      const newChildId = parent.children.find((id) => !prevChildren.has(id))!;
      const child = after.mindMap.nodes[newChildId];

      expect(parent.text).toBe('Alpha');
      expect(parent.body).toBe('Desc Alpha');
      expect(parent.note).toBe('Nota Alpha');
      expect(parent.images?.map((im) => im.url)).toEqual(['https://example.com/alpha.svg']);

      expect(child.text).toBe('Bravo');
      expect(child.body).toBe('Desc Bravo');
      expect(child.note).toBe('Nota Bravo');
      expect(child.images?.map((im) => im.url)).toEqual(['https://example.com/bravo.svg']);
    });

    it('divide un nodo con cursor en un hermano inmediato (y raíz en hijo)', () => {
      const store = useMindMapStore.getState();
      store.handleSplitNode('c', 4, 'BetaUno');
      let state = useMindMapStore.getState();
      expect(state.mindMap.nodes['c'].text).toBe('Beta');
      const rootChildren = state.mindMap.nodes['root'].children;
      const newSiblingId = rootChildren[rootChildren.indexOf('c') + 1];
      expect(state.mindMap.nodes[newSiblingId].text).toBe('Uno');
      expect(state.selectedNodeId).toBe(newSiblingId);

      store.handleSplitNode('root', 2, 'RaízNueva');
      state = useMindMapStore.getState();
      expect(state.mindMap.nodes['root'].text).toBe('Ra');
      const added = state.mindMap.nodes[state.selectedNodeId!];
      expect(added.parentId).toBe('root');
      expect(added.text).toBe('ízNueva');
    });

    it('divide un nodo multilínea en hijos en 1 solo snapshot', () => {
      const store = useMindMapStore.getState();
      store.updateNode('c', { text: 'Padre\nHijo 1\n\nHijo 2' });
      const prevHist = useMindMapStore.getState().historyPast.length;
      store.handleSplitNode('c');

      const state = useMindMapStore.getState();
      expect(state.mindMap.nodes['c'].text).toBe('Padre');
      const childTexts = state.mindMap.nodes['c'].children.map((id) => state.mindMap.nodes[id].text);
      expect(childTexts).toEqual(['Hijo 1', 'Hijo 2']);
      expect(state.historyPast.length).toBe(prevHist + 1);
    });
  });

  describe('#05 Ordenar hijos', () => {
    it('ordena alfabéticamente en español, por progreso y por fecha (asc/desc)', () => {
      const store = useMindMapStore.getState();
      store.handleSortChildren('root', 'alpha', 'asc');
      expect(useMindMapStore.getState().mindMap.nodes['root'].children).toEqual(['b', 'c', 'a']);

      store.handleSortChildren('root', 'progress', 'asc');
      // c (undefined -> -1), b (20), a (80)
      expect(useMindMapStore.getState().mindMap.nodes['root'].children).toEqual(['c', 'b', 'a']);

      store.handleSortChildren('root', 'date', 'desc');
      // a (3000), c (2000), b (1000)
      expect(useMindMapStore.getState().mindMap.nodes['root'].children).toEqual(['a', 'c', 'b']);
    });
  });

  describe('#03 Plegado progresivo y Siempre desplegado', () => {
    it('alwaysUnfolded impide plegado manual y en Fold All', () => {
      const store = useMindMapStore.getState();
      store.updateNode('a', { folded: true });
      store.handleToggleAlwaysUnfolded('a');
      expect(useMindMapStore.getState().mindMap.nodes['a'].alwaysUnfolded).toBe(true);
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBe(false);

      store.handleToggleFold('a');
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBe(false);

      store.handleFoldAll();
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBe(false);
      expect(useMindMapStore.getState().mindMap.nodes['b'].folded).toBe(true);
    });

    it('pliega −1 nivel (capa más profunda) y despliega +1 nivel (capa más superficial)', () => {
      const store = useMindMapStore.getState();
      // Profundidad con hijos: a (1), b (1), a1 (2)
      store.handleFoldOneLevel('root');
      expect(useMindMapStore.getState().mindMap.nodes['a1'].folded).toBe(true);
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBeFalsy();
      expect(useMindMapStore.getState().mindMap.nodes['b'].folded).toBeFalsy();

      store.handleFoldOneLevel('root');
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBe(true);
      expect(useMindMapStore.getState().mindMap.nodes['b'].folded).toBe(true);

      store.handleUnfoldOneLevel('root');
      expect(useMindMapStore.getState().mindMap.nodes['a'].folded).toBe(false);
      expect(useMindMapStore.getState().mindMap.nodes['b'].folded).toBe(false);
      expect(useMindMapStore.getState().mindMap.nodes['a1'].folded).toBe(true);

      store.handleUnfoldOneLevel('root');
      expect(useMindMapStore.getState().mindMap.nodes['a1'].folded).toBe(false);
    });
  });

  describe('#06a Copiar y Pegar formato', () => {
    it('copia y pega el bundle de estilos sobre selección múltiple en 1 snapshot sin alterar texto', () => {
      const store = useMindMapStore.getState();
      store.updateNode('a', {
        color: '#123456',
        shape: 'hexagon',
        fontSize: 20,
        bold: true,
        borderColor: '#abcdef',
      });
      store.handleCopyFormat('a');

      const histBefore = useMindMapStore.getState().historyPast.length;
      store.setSelectedNodeIds(['b', 'c'], 'b');
      store.handlePasteFormat();

      const state = useMindMapStore.getState();
      expect(state.mindMap.nodes['b'].color).toBe('#123456');
      expect(state.mindMap.nodes['b'].shape).toBe('hexagon');
      expect(state.mindMap.nodes['b'].fontSize).toBe(20);
      expect(state.mindMap.nodes['b'].text).toBe('Árbol 2');
      expect(state.mindMap.nodes['c'].color).toBe('#123456');
      expect(state.mindMap.nodes['c'].borderColor).toBe('#abcdef');
      expect(state.mindMap.nodes['c'].text).toBe('Beta 1');
      expect(state.historyPast.length).toBe(histBefore + 1);
    });
  });
});
