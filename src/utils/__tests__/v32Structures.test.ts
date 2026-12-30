import { describe, it, expect, beforeEach } from 'vitest';
import type { MindMap } from '../../types/mindmap';
import { computeMindMapLayout } from '../layoutEngine';
import { hasAnyChildLayoutOverride } from '../hybridLayout';
import { computeNodeNumberingMap, toRoman, toLetters } from '../nodeNumbering';
import { exportToFreeplaneXML, importFromFreeplaneXML } from '../freeplaneConverter';
import { useMindMapStore } from '../../hooks/useMindMapStore';

function makeBaseMap(): MindMap {
  return {
    id: 'map-v32',
    title: 'Mapa Test v3.2',
    rootId: 'root',
    themeId: 'default',
    layout: 'standard',
    connectors: [],
    createdAt: 1000,
    updatedAt: 1000,
    nodes: {
      root: {
        id: 'root',
        text: 'Central',
        parentId: null,
        children: ['b1', 'b2', 'b3'],
        side: 'root',
      },
      b1: {
        id: 'b1',
        text: 'Rama Derecha',
        parentId: 'root',
        children: ['b1_1', 'b1_2'],
        side: 'right',
        childLayout: { flow: 'down', align: 'center', columns: 2 },
      },
      b1_1: { id: 'b1_1', text: 'Col 1', parentId: 'b1', children: [], side: 'right' },
      b1_2: { id: 'b1_2', text: 'Col 2', parentId: 'b1', children: [], side: 'right' },
      b2: {
        id: 'b2',
        text: 'Rama Árbol',
        parentId: 'root',
        children: ['b2_1', 'b2_2'],
        side: 'right',
        childLayout: { flow: 'tree-down', align: 'start' },
      },
      b2_1: { id: 'b2_1', text: 'Paso 1', parentId: 'b2', children: [], side: 'right' },
      b2_2: { id: 'b2_2', text: 'Paso 2', parentId: 'b2', children: [], side: 'right' },
      b3: {
        id: 'b3',
        text: 'Rama Izquierda',
        parentId: 'root',
        children: ['b3_1'],
        side: 'left',
      },
      b3_1: { id: 'b3_1', text: 'Item Izq', parentId: 'b3', children: [], side: 'left' },
    },
  };
}

function overlaps(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

describe('v3.2 — Layouts Híbridos y Estructuras Profesionales', () => {
  beforeEach(() => {
    localStorage.clear();
    useMindMapStore.setState({
      mindMap: makeBaseMap(),
      historyPast: [],
      historyFuture: [],
      selectedNodeId: 'root',
      selectedNodeIds: ['root'],
      editingNodeId: null,
    });
  });

  describe('#11 Layout por Rama y Global (mapas híbridos)', () => {
    it('detecta overrides y posiciona ramas right + down (2 cols) + tree-down + left sin colisiones', () => {
      const map = makeBaseMap();
      expect(hasAnyChildLayoutOverride(map)).toBe(true);

      const layout = computeMindMapLayout(map, { x: 0, y: 0 });
      expect(layout.size).toBe(Object.keys(map.nodes).length);
      expect(layout.get('b1_1')?.side).toBe('bottom');
      expect(layout.get('b1_2')?.side).toBe('bottom');
      expect(layout.get('b2_1')?.side).toBe('tree-down');
      expect(layout.get('b3_1')?.side).toBe('left');

      const entries = Array.from(layout.values());
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          expect(overlaps(entries[i], entries[j])).toBe(false);
        }
      }
    });

    it('serializa y reimporta CHILD_NODES_LAYOUT en Freeplane .mm XML', () => {
      const map = makeBaseMap();
      const xml = exportToFreeplaneXML(map);
      expect(xml).toContain('CHILD_NODES_LAYOUT="DOWN_CENTER_2"');
      expect(xml).toContain('CHILD_NODES_LAYOUT="TREE_DOWN_START"');

      const reimported = importFromFreeplaneXML(xml);
      const b1 = Object.values(reimported.nodes).find((n) => n.text === 'Rama Derecha');
      const b2 = Object.values(reimported.nodes).find((n) => n.text === 'Rama Árbol');
      expect(b1?.childLayout).toEqual({ flow: 'down', align: 'center', columns: 2 });
      expect(b2?.childLayout).toEqual({ flow: 'tree-down', align: 'start' });
    });

    it('soporta tree-up, both-vertical y columns: 2 en up/right/left sin colisiones + round-trip .mm', () => {
      const map: MindMap = {
        id: 'map-v32-24',
        title: 'Mapa 24 Presets',
        rootId: 'root',
        themeId: 'default',
        layout: 'standard',
        connectors: [],
        createdAt: 1000,
        updatedAt: 1000,
        nodes: {
          root: {
            id: 'root',
            text: 'Root',
            parentId: null,
            children: ['up2', 'tu', 'bv', 'r2', 'l2'],
            side: 'root',
            childLayout: { flow: 'both-vertical', align: 'center' },
          },
          up2: {
            id: 'up2',
            text: 'Doble arriba',
            parentId: 'root',
            children: ['up2_1', 'up2_2', 'up2_3', 'up2_4'],
            side: 'top',
            childLayout: { flow: 'up', align: 'center', columns: 2 },
          },
          up2_1: { id: 'up2_1', text: 'U1', parentId: 'up2', children: [] },
          up2_2: { id: 'up2_2', text: 'U2', parentId: 'up2', children: [] },
          up2_3: { id: 'up2_3', text: 'U3', parentId: 'up2', children: [] },
          up2_4: { id: 'up2_4', text: 'U4', parentId: 'up2', children: [] },
          tu: {
            id: 'tu',
            text: 'Árbol arriba',
            parentId: 'root',
            children: ['tu_1', 'tu_2'],
            side: 'top',
            childLayout: { flow: 'tree-up', align: 'start' },
          },
          tu_1: { id: 'tu_1', text: 'T1', parentId: 'tu', children: [] },
          tu_2: { id: 'tu_2', text: 'T2', parentId: 'tu', children: [] },
          bv: {
            id: 'bv',
            text: 'Vert',
            parentId: 'root',
            children: ['bv_1', 'bv_2'],
            side: 'bottom',
            childLayout: { flow: 'both-vertical', align: 'center' },
          },
          bv_1: { id: 'bv_1', text: 'Top', parentId: 'bv', children: [], side: 'top' },
          bv_2: { id: 'bv_2', text: 'Bot', parentId: 'bv', children: [], side: 'bottom' },
          r2: {
            id: 'r2',
            text: '2 Cols Der',
            parentId: 'root',
            children: ['r2_1', 'r2_2', 'r2_3', 'r2_4'],
            side: 'bottom',
            childLayout: { flow: 'right', align: 'center', columns: 2 },
          },
          r2_1: { id: 'r2_1', text: 'R1', parentId: 'r2', children: [] },
          r2_2: { id: 'r2_2', text: 'R2', parentId: 'r2', children: [] },
          r2_3: { id: 'r2_3', text: 'R3', parentId: 'r2', children: [] },
          r2_4: { id: 'r2_4', text: 'R4', parentId: 'r2', children: [] },
          l2: {
            id: 'l2',
            text: '2 Cols Izq',
            parentId: 'root',
            children: ['l2_1', 'l2_2', 'l2_3', 'l2_4'],
            side: 'bottom',
            childLayout: { flow: 'left', align: 'center', columns: 2 },
          },
          l2_1: { id: 'l2_1', text: 'L1', parentId: 'l2', children: [] },
          l2_2: { id: 'l2_2', text: 'L2', parentId: 'l2', children: [] },
          l2_3: { id: 'l2_3', text: 'L3', parentId: 'l2', children: [] },
          l2_4: { id: 'l2_4', text: 'L4', parentId: 'l2', children: [] },
        },
      };

      const layout = computeMindMapLayout(map, { x: 0, y: 0 });
      expect(layout.get('tu_1')?.side).toBe('top');
      expect(layout.get('bv_1')?.side).toBe('top');
      expect(layout.get('bv_2')?.side).toBe('bottom');
      expect(layout.get('r2_3')!.x).toBeGreaterThan(layout.get('r2_1')!.x);
      expect(layout.get('l2_3')!.x).toBeLessThan(layout.get('l2_1')!.x);

      const entries = Array.from(layout.values());
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          expect(overlaps(entries[i], entries[j])).toBe(false);
        }
      }

      const xml = exportToFreeplaneXML(map);
      expect(xml).toContain('CHILD_NODES_LAYOUT="BOTH_VERTICAL_CENTER"');
      expect(xml).toContain('CHILD_NODES_LAYOUT="TREE_UP_START"');
      expect(xml).toContain('CHILD_NODES_LAYOUT="RIGHT_CENTER_2"');

      const back = importFromFreeplaneXML(xml);
      expect(back.nodes[back.rootId].childLayout).toEqual({
        flow: 'both-vertical',
        align: 'center',
      });
      const backTu = Object.values(back.nodes).find((n) => n.text === 'Árbol arriba');
      const backR2 = Object.values(back.nodes).find((n) => n.text === '2 Cols Der');
      expect(backTu?.childLayout).toEqual({ flow: 'tree-up', align: 'start' });
      expect(backR2?.childLayout).toEqual({ flow: 'right', align: 'center', columns: 2 });
    });

    it('resetAllBranchLayouts limpia todos los overrides de raíz y ramas en 1 snapshot', () => {
      const store = useMindMapStore.getState();
      store.updateGlobalChildLayout({ flow: 'down', align: 'center', columns: 2 });
      const histBefore = useMindMapStore.getState().historyPast.length;

      store.resetAllBranchLayouts();
      const after = useMindMapStore.getState();
      expect(after.historyPast.length).toBe(histBefore + 1);
      expect(Object.values(after.mindMap.nodes).some((n) => Boolean(n.childLayout))).toBe(false);

      after.handleUndo();
      const restored = useMindMapStore.getState();
      expect(restored.mindMap.nodes['root'].childLayout).toEqual({
        flow: 'down',
        align: 'center',
        columns: 2,
      });
      expect(restored.mindMap.nodes['b1'].childLayout).toBeDefined();
      expect(restored.mindMap.nodes['b2'].childLayout).toBeDefined();
    });

    it('reparte hijos 50/50 en both y both-vertical aunque todos compartan side: right', () => {
      const map: MindMap = {
        id: 'map-both-balance',
        title: 'Both Balance',
        rootId: 'root',
        themeId: 'default',
        layout: 'standard',
        connectors: [],
        createdAt: 1000,
        updatedAt: 1000,
        nodes: {
          root: {
            id: 'root',
            text: 'Root',
            parentId: null,
            children: ['c1', 'c2', 'c3', 'c4'],
            side: 'root',
            childLayout: { flow: 'both', align: 'center' },
          },
          c1: { id: 'c1', text: '1', parentId: 'root', children: [], side: 'right' },
          c2: { id: 'c2', text: '2', parentId: 'root', children: [], side: 'right' },
          c3: { id: 'c3', text: '3', parentId: 'root', children: [], side: 'right' },
          c4: { id: 'c4', text: '4', parentId: 'root', children: [], side: 'right' },
        },
      };

      const bothLayout = computeMindMapLayout(map, { x: 0, y: 0 });
      const rights = ['c1', 'c2', 'c3', 'c4'].filter((id) => bothLayout.get(id)?.side === 'right');
      const lefts = ['c1', 'c2', 'c3', 'c4'].filter((id) => bothLayout.get(id)?.side === 'left');
      expect(rights.length).toBe(2);
      expect(lefts.length).toBe(2);

      map.nodes.root.childLayout = { flow: 'both-vertical', align: 'center' };
      const vertLayout = computeMindMapLayout(map, { x: 0, y: 0 });
      const tops = ['c1', 'c2', 'c3', 'c4'].filter((id) => vertLayout.get(id)?.side === 'top');
      const bottoms = ['c1', 'c2', 'c3', 'c4'].filter((id) => vertLayout.get(id)?.side === 'bottom');
      expect(tops.length).toBe(2);
      expect(bottoms.length).toBe(2);
    });
  });

  describe('#02 Nodos Resumen (llave {)', () => {
    it('crea, posiciona en layout y elimina un nodo resumen limpiando referencias', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeIds(['b1', 'b2'], 'b1');
      store.handleCreateSummaryNode();

      let state = useMindMapStore.getState();
      expect(state.mindMap.summaries?.length).toBe(1);
      const summary = state.mindMap.summaries![0];
      expect(summary.childIds).toEqual(['b1', 'b2']);
      const summaryNode = state.mindMap.nodes[summary.summaryNodeId];
      expect(summaryNode.isSummaryNode).toBe(true);

      const layout = computeMindMapLayout(state.mindMap, { x: 0, y: 0 });
      const sLayout = layout.get(summary.summaryNodeId)!;
      const b1Layout = layout.get('b1')!;
      const b2Layout = layout.get('b2')!;
      expect(sLayout).toBeDefined();
      expect(sLayout.x).toBeGreaterThan(Math.max(b1Layout.x + b1Layout.width, b2Layout.x + b2Layout.width));

      // Eliminar el grupo resumen por completo
      store.handleDeleteSummaryNode(summary.id);
      state = useMindMapStore.getState();
      expect(state.mindMap.summaries?.length).toBe(0);
      expect(state.mindMap.nodes[summary.summaryNodeId]).toBeUndefined();
    });

    it('limpia automáticamente mindMap.summaries cuando se borra el nodo resumen o sus hijos', () => {
      const store = useMindMapStore.getState();
      store.setSelectedNodeIds(['b1', 'b2'], 'b1');
      store.handleCreateSummaryNode();
      const summary = useMindMapStore.getState().mindMap.summaries![0];

      store.handleDeleteNode(summary.summaryNodeId);
      expect(useMindMapStore.getState().mindMap.summaries?.length).toBe(0);
    });
  });

  describe('#07 Numeración automática jerárquica', () => {
    it('formatea romanos, letras y decimales con herencia y override por rama', () => {
      expect(toRoman(4)).toBe('IV');
      expect(toRoman(14)).toBe('XIV');
      expect(toLetters(1)).toBe('A');
      expect(toLetters(27)).toBe('AA');

      const store = useMindMapStore.getState();
      store.updateMapAutoNumbering('decimal');
      store.updateNode('b2', { autoNumbering: 'roman' });
      store.setSelectedNodeIds(['b1', 'b2'], 'b1');
      store.handleCreateSummaryNode();
      store.handleAddFreeNode(400, -200);

      const state = useMindMapStore.getState();
      const numMap = computeNodeNumberingMap(state.mindMap);
      expect(numMap.get('b1')).toBe('1.');
      expect(numMap.get('b1_1')).toBe('1.1.');
      expect(numMap.get('b2')).toBe('II.');
      expect(numMap.get('b2_1')).toBe('II.I.');
      expect(numMap.get('b3')).toBe('3.');

      const summaryNodeId = state.mindMap.summaries![0].summaryNodeId;
      expect(numMap.has(summaryNodeId)).toBe(false);
      const freeNode = Object.values(state.mindMap.nodes).find((n) => n.isFreeFloating)!;
      expect(numMap.has(freeNode.id)).toBe(false);
    });
  });

  describe('#08 Nodos flotantes libres', () => {
    it('crea, mueve, alterna flotante y reincorpora al árbol al re-parentar', () => {
      const store = useMindMapStore.getState();
      store.handleAddFreeNode(350, -180);

      const freeNodeId = useMindMapStore.getState().selectedNodeId!;
      let node = useMindMapStore.getState().mindMap.nodes[freeNodeId];
      expect(node.isFreeFloating).toBe(true);
      expect(node.freePosition).toEqual({ x: 350, y: -180 });

      const histBefore = useMindMapStore.getState().historyPast.length;
      store.handleMoveFreeNode(freeNodeId, 420, -90, false);
      expect(useMindMapStore.getState().historyPast.length).toBe(histBefore);
      expect(useMindMapStore.getState().mindMap.nodes[freeNodeId].freePosition).toEqual({
        x: 420,
        y: -90,
      });

      const layout = computeMindMapLayout(useMindMapStore.getState().mindMap, { x: 0, y: 0 });
      expect(layout.get(freeNodeId)?.x).toBe(420);
      expect(layout.get(freeNodeId)?.y).toBe(-90);

      store.handleReparentNode(freeNodeId, 'b3');
      node = useMindMapStore.getState().mindMap.nodes[freeNodeId];
      expect(node.isFreeFloating).toBe(false);
      expect(node.freePosition).toBeUndefined();
      expect(node.parentId).toBe('b3');
      expect(useMindMapStore.getState().mindMap.nodes['b3'].children).toContain(freeNodeId);
    });
  });
});
