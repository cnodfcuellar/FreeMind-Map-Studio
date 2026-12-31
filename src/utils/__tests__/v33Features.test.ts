import { describe, it, expect, beforeEach } from 'vitest';
import { useMindMapStore } from '../../hooks/useMindMapStore';
import { parseInternalLink, parseInlineMarkdownLinks, isInternalLinkHref } from '../internalLinks';
import { exportToFreeplaneXML, importFromFreeplaneXML, exportToMarkdown as exportFreeplaneMd } from '../freeplaneConverter';
import { exportToMarkdown as exportOutlineMd } from '../outlineExporter';
import type { MindMap } from '../../types/mindmap';

const createTestMap = (): MindMap => ({
  id: 'map-v33-test',
  title: 'Test v3.3',
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes: {
    root: {
      id: 'root',
      text: 'Raíz',
      parentId: null,
      children: ['a', 'b'],
      side: 'root',
      color: '#1e3a8a',
      bold: true,
    },
    a: {
      id: 'a',
      text: 'Rama A',
      parentId: 'root',
      children: ['a1'],
      side: 'right',
      folded: true,
      color: '#dc2626',
      attributes: [
        { id: 'at1', key: 'Responsable', value: 'Ana', type: 'text' },
        { id: 'at2', key: 'Presupuesto', value: '1200', type: 'number' },
      ],
    },
    a1: {
      id: 'a1',
      text: 'Hoja A1',
      parentId: 'a',
      children: [],
      side: 'right',
    },
    b: {
      id: 'b',
      text: 'Rama B',
      body: 'Detalle importante',
      parentId: 'root',
      children: [],
      side: 'left',
    },
  },
});

describe('Release v3.3 — #06b, #10, #09, #17', () => {
  beforeEach(() => {
    useMindMapStore.setState({
      mindMap: createTestMap(),
      historyPast: [],
      historyFuture: [],
      selectedNodeId: 'root',
      selectedNodeIds: ['root'],
      linkAnchorNodeId: null,
      focusTarget: null,
    });
  });

  describe('#06b Estilos nombrados y estilos por nivel', () => {
    it('crea, aplica a selección múltiple y elimina estilos nombrados', () => {
      const store = useMindMapStore.getState();
      store.createNamedStyleFromNode('Alerta Roja', 'a');

      const created = useMindMapStore.getState().mindMap.customStyles || [];
      expect(created).toHaveLength(1);
      expect(created[0].name).toBe('Alerta Roja');
      expect(created[0].style.color).toBe('#dc2626');

      useMindMapStore.getState().setSelectedNodeIds(['b', 'a1'], 'b');
      useMindMapStore.getState().applyNamedStyle(created[0].id);

      const afterApply = useMindMapStore.getState().mindMap.nodes;
      expect(afterApply.b.color).toBe('#dc2626');
      expect(afterApply.a1.color).toBe('#dc2626');
      expect(afterApply.b.styleId).toBe(created[0].id);

      useMindMapStore.getState().deleteNamedStyle(created[0].id);
      const afterDelete = useMindMapStore.getState().mindMap;
      expect(afterDelete.customStyles).toHaveLength(0);
      expect(afterDelete.nodes.b.styleId).toBeUndefined();
    });

    it('guarda estilo por nivel y lo aplica en todo el árbol', () => {
      const store = useMindMapStore.getState();
      store.saveLevelStyleFromNode(1, 'a');
      store.applyLevelStylesToMap();

      const nodes = useMindMapStore.getState().mindMap.nodes;
      expect(nodes.b.color).toBe('#dc2626');
      expect(nodes.a1.color).not.toBe('#dc2626');
    });

    it('quita el estilo de un nivel individual y limpia todos con soporte de undo', () => {
      const store = useMindMapStore.getState();
      store.saveLevelStyleFromNode(0, 'root');
      store.saveLevelStyleFromNode(1, 'a');

      expect(useMindMapStore.getState().mindMap.levelStyles?.[0]).toBeDefined();
      expect(useMindMapStore.getState().mindMap.levelStyles?.[1]).toBeDefined();

      useMindMapStore.getState().clearLevelStyle(1);
      expect(useMindMapStore.getState().mindMap.levelStyles?.[0]).toBeDefined();
      expect(useMindMapStore.getState().mindMap.levelStyles?.[1]).toBeUndefined();

      useMindMapStore.getState().handleUndo();
      expect(useMindMapStore.getState().mindMap.levelStyles?.[1]).toBeDefined();

      useMindMapStore.getState().clearAllLevelStyles();
      expect(Object.keys(useMindMapStore.getState().mindMap.levelStyles || {})).toHaveLength(0);

      useMindMapStore.getState().handleUndo();
      expect(Object.keys(useMindMapStore.getState().mindMap.levelStyles || {})).toHaveLength(2);
    });
  });

  describe('#10 Atributos estructurados (clave = valor)', () => {
    it('realiza round-trip .mm XML conservando NAME, VALUE y TYPE', () => {
      const xml = exportToFreeplaneXML(createTestMap());
      expect(xml).toContain('<attribute NAME="Responsable" VALUE="Ana"/>');
      expect(xml).toContain('<attribute NAME="Presupuesto" VALUE="1200" TYPE="number"/>');

      const reimported = importFromFreeplaneXML(xml);
      const attrs = reimported.nodes.ID_a?.attributes || [];
      expect(attrs).toHaveLength(2);
      expect(attrs[0]).toMatchObject({ key: 'Responsable', value: 'Ana', type: 'text' });
      expect(attrs[1]).toMatchObject({ key: 'Presupuesto', value: '1200', type: 'number' });
    });

    it('exporta atributos como tabla Markdown en freeplaneConverter y outlineExporter', () => {
      const map = createTestMap();
      const md1 = exportFreeplaneMd(map);
      const md2 = exportOutlineMd(map, { mode: 'bullets' });

      expect(md1).toContain('| Atributo | Valor |');
      expect(md1).toContain('| Responsable | Ana |');
      expect(md2).toContain('| Presupuesto | 1200 |');
    });
  });

  describe('#09 Enlaces internos y enlaces Markdown inline', () => {
    it('clasifica enlaces internos, entre mapas y externos', () => {
      expect(parseInternalLink('#node_1')).toEqual({ kind: 'node', nodeId: 'node_1' });
      expect(parseInternalLink('node:abc')).toEqual({ kind: 'node', nodeId: 'abc' });
      expect(parseInternalLink('map:m1#n2')).toEqual({ kind: 'map-node', mapId: 'm1', nodeId: 'n2' });
      expect(parseInternalLink('https://example.com')).toEqual({ kind: 'external', url: 'https://example.com' });
      expect(isInternalLinkHref('#a1')).toBe(true);
      expect(isInternalLinkHref('https://example.com')).toBe(false);
    });

    it('parsea múltiples enlaces inline Markdown', () => {
      const segs = parseInlineMarkdownLinks('Ver [A1](#a1) y [Web](https://ejemplo.com).');
      expect(segs).toEqual([
        { type: 'text', value: 'Ver ' },
        { type: 'link', label: 'A1', href: '#a1' },
        { type: 'text', value: ' y ' },
        { type: 'link', label: 'Web', href: 'https://ejemplo.com' },
        { type: 'text', value: '.' },
      ]);
    });

    it('fija ancla, enlaza hacia ancla y despliega ancestros al navegar', () => {
      const store = useMindMapStore.getState();
      store.setLinkAnchorNodeId('a1');
      store.linkNodeToAnchor('b');

      expect(useMindMapStore.getState().mindMap.nodes.b.link).toBe('#a1');

      useMindMapStore.getState().navigateToInternalNode('a1');
      const state = useMindMapStore.getState();
      expect(state.mindMap.nodes.a.folded).toBe(false);
      expect(state.selectedNodeId).toBe('a1');
      expect(state.focusTarget?.nodeId).toBe('a1');
    });
  });

  describe('#17 Detalles colapsables y Minimizar nodo', () => {
    it('alterna bodyCollapsed y minimized individualmente', () => {
      const store = useMindMapStore.getState();
      store.toggleNodeBodyCollapsed('b');
      expect(useMindMapStore.getState().mindMap.nodes.b.bodyCollapsed).toBe(true);
      store.toggleNodeBodyCollapsed('b');
      expect(useMindMapStore.getState().mindMap.nodes.b.bodyCollapsed).toBe(false);

      store.toggleNodeMinimized('b');
      expect(useMindMapStore.getState().mindMap.nodes.b.minimized).toBe(true);
    });
  });
});
