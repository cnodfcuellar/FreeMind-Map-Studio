import { describe, it, expect } from 'vitest';
import { estimateNodeSize, computeMindMapLayout, generateEdgePath, generateRibbonEdgePath } from '../layoutEngine';
import type { MindMap, MindNode, CalculatedNodeLayout } from '../../types/mindmap';

describe('layoutEngine', () => {
  it('estimates node size appropriately based on text and padding', () => {
    const node: MindNode = {
      id: 'n1',
      parentId: null,
      text: 'Texto Corto',
      children: [],
      fontSize: 14,
    };
    const size = estimateNodeSize(node);
    expect(size.width).toBeGreaterThan(40);
    expect(size.height).toBeGreaterThan(20);
  });

  it('computes complete node layout coordinates for a simple mindmap', () => {
    const map: MindMap = {
      id: 'test-layout-map',
      title: 'Mapa Test',
      rootId: 'root',
      themeId: 'default',
      layout: 'standard',
      connectors: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      nodes: {
        root: {
          id: 'root',
          parentId: null,
          text: 'Raíz',
          children: ['child-right', 'child-left'],
          fontSize: 18,
        },
        'child-right': {
          id: 'child-right',
          parentId: 'root',
          text: 'Rama Derecha',
          children: [],
          side: 'right',
        },
        'child-left': {
          id: 'child-left',
          parentId: 'root',
          text: 'Rama Izquierda',
          children: [],
          side: 'left',
        },
      },
    };

    const layout = computeMindMapLayout(map);
    expect(layout.size).toBe(3);
    const rootPos = layout.get('root');
    const rightPos = layout.get('child-right');
    const leftPos = layout.get('child-left');

    expect(rootPos).toBeDefined();
    expect(rightPos).toBeDefined();
    expect(leftPos).toBeDefined();

    // Right child should have x > root.x
    expect(rightPos!.x).toBeGreaterThan(rootPos!.x);
    // Left child should have x < root.x
    expect(leftPos!.x).toBeLessThan(rootPos!.x);
  });

  it('adjusts rotated square (rombo 45°) to an adaptive horizontal diamond (aspect ratio ~1.55) enclosing content', () => {
    const normalSquare: MindNode = {
      id: 'sq1',
      parentId: null,
      text: '¿Es viable?',
      shape: 'square',
      squareRotation: 0,
      children: [],
      fontSize: 14,
    };

    const diamondNode: MindNode = {
      ...normalSquare,
      id: 'sq2',
      squareRotation: 45,
    };

    const normalSize = estimateNodeSize(normalSquare);
    const diamondSize = estimateNodeSize(diamondNode);

    // Standard square maintains 1:1 aspect ratio
    expect(normalSize.width).toBe(normalSize.height);

    // Rotated square adapts to a horizontal decision diamond (w > h, ~1.55 ratio)
    expect(diamondSize.width).toBeGreaterThan(diamondSize.height);
    expect(diamondSize.width / diamondSize.height).toBeCloseTo(1.55, 1);

    // Bounding diamond safely encloses text with room to spare
    expect(diamondSize.width).toBeGreaterThanOrEqual(normalSize.width);
    expect(diamondSize.height).toBeGreaterThanOrEqual(48);
  });

  describe('generateEdgePath - bracket style (45° chamfered bracket)', () => {
    const createTestLayout = (
      id: string,
      x: number,
      y: number,
      width: number,
      height: number,
      side: 'right' | 'left' | 'top' | 'bottom' | 'radial'
    ): CalculatedNodeLayout => ({
      id,
      x,
      y,
      width,
      height,
      depth: 0,
      side,
      branchIndex: 0,
      bounds: { minX: x, maxX: x + width, minY: y, maxY: y + height },
    });

    const parentLayout = createTestLayout('parent', 100, 200, 120, 60, 'right');

    it('generates direct horizontal line when child is vertically aligned (dy <= 3)', () => {
      const childLayout = createTestLayout('child-center', 350, 200, 100, 60, 'right');
      const path = generateEdgePath(parentLayout, childLayout, 'bracket');
      // Parent right center: (220, 230), Child left center: (350, 230)
      expect(path).toBe('M 220 230 L 350 230');
    });

    it('generates 45° chamfer cusp, vertical bus, and 45° arrival chamfer for children above or below', () => {
      const childAbove = createTestLayout('child-above', 350, 80, 100, 60, 'right');
      const path = generateEdgePath(parentLayout, childAbove, 'bracket');
      expect(path.startsWith('M 220 230')).toBe(true);
      expect(path.endsWith('L 350 110')).toBe(true);

      // Verify intermediate 45° chamfer points are present
      const commands = path.split(' L ');
      expect(commands.length).toBe(6); // M x1 y1, L xSplit y1, L xBus yCh1, L xBus yCh2, L xEntry y2, L x2 y2
    });

    it('handles left-sided trees symmetrically', () => {
      const childLeft = createTestLayout('child-left', -150, 80, 100, 60, 'left');
      const path = generateEdgePath(parentLayout, childLeft, 'bracket');
      // Parent left center: (100, 230)
      expect(path.startsWith('M 100 230')).toBe(true);
      expect(path.endsWith('L -50 110')).toBe(true);
    });

    it('handles vertical bottom and top layouts with 45° chamfers', () => {
      const bottomChild = createTestLayout('child-bottom', 250, 400, 100, 60, 'bottom');
      const pathBottom = generateEdgePath(parentLayout, bottomChild, 'bracket');
      expect(pathBottom.startsWith('M 160 260')).toBe(true);
      expect(pathBottom.endsWith('L 300 400')).toBe(true);
    });

    it('generates exact 45° chamfered bracket path for bracket-bevel-45', () => {
      const childAbove = createTestLayout('child-above', 350, 80, 100, 60, 'right');
      const path = generateEdgePath(parentLayout, childAbove, 'bracket-bevel-45');
      expect(path.startsWith('M 220 230')).toBe(true);
      expect(path.endsWith('L 350 110')).toBe(true);
      const points = path.split(' L ');
      expect(points.length).toBe(6);
    });

    it('generates pure 90° orthogonal bracket path for bracket-square', () => {
      const childAbove = createTestLayout('child-above', 350, 80, 100, 60, 'right');
      const path = generateEdgePath(parentLayout, childAbove, 'bracket-square');
      expect(path.startsWith('M 220 230')).toBe(true);
      expect(path.endsWith('L 350 110')).toBe(true);
      const points = path.split(' L ');
      expect(points.length).toBe(4); // M x1 y1, L xBus y1, L xBus y2, L x2 y2
    });
  });

  describe('generateRibbonEdgePath - variable thickness ribbon across all edge styles', () => {
    const createTestLayout = (
      id: string,
      x: number,
      y: number,
      width: number,
      height: number,
      side: 'right' | 'left' | 'top' | 'bottom' | 'radial'
    ): CalculatedNodeLayout => ({
      id,
      x,
      y,
      width,
      height,
      depth: 0,
      side,
      branchIndex: 0,
      bounds: { minX: x, maxX: x + width, minY: y, maxY: y + height },
    });

    const parent = createTestLayout('p', 100, 200, 120, 60, 'right');
    const child = createTestLayout('c', 350, 80, 100, 60, 'right');

    it('returns null when profile is uniform or edgeStyle is hidden', () => {
      expect(generateRibbonEdgePath(parent, child, 'bracket', 'bubble', 'uniform')).toBeNull();
      expect(generateRibbonEdgePath(parent, child, 'hidden', 'bubble', 'tapered')).toBeNull();
    });

    it('generates closed ribbon polygon for bracket + tapered', () => {
      const ribbon = generateRibbonEdgePath(parent, child, 'bracket', 'bubble', 'tapered', 3);
      expect(ribbon).not.toBeNull();
      expect(ribbon?.startsWith('M')).toBe(true);
      expect(ribbon?.endsWith('Z')).toBe(true);
    });

    it('generates closed ribbon polygon for horizontal + spindle', () => {
      const ribbon = generateRibbonEdgePath(parent, child, 'horizontal', 'bubble', 'spindle', 3);
      expect(ribbon).not.toBeNull();
      expect(ribbon?.startsWith('M')).toBe(true);
      expect(ribbon?.endsWith('Z')).toBe(true);
    });

    it('generates closed ribbon polygon for sharp + hourglass', () => {
      const ribbon = generateRibbonEdgePath(parent, child, 'sharp', 'bubble', 'hourglass', 3);
      expect(ribbon).not.toBeNull();
      expect(ribbon?.startsWith('M')).toBe(true);
      expect(ribbon?.endsWith('Z')).toBe(true);
    });
  });

  describe('customWidth / customHeight user overrides', () => {
    it('respeta customWidth y customHeight incluso cuando son menores al tamaño natural en rectangle, bubble y oval', () => {
      const longText = 'Texto suficientemente largo para exceder ciento sesenta píxeles de ancho natural';
      const rect: MindNode = { id: 'r1', parentId: 'root', text: longText, children: [], shape: 'rectangle', customWidth: 160, customHeight: 70 };
      expect(estimateNodeSize(rect)).toEqual({ width: 160, height: 70 });

      const bubble: MindNode = { id: 'b1', parentId: 'root', text: longText, children: [], shape: 'bubble', customWidth: 150, customHeight: 60 };
      expect(estimateNodeSize(bubble)).toEqual({ width: 150, height: 60 });

      const oval: MindNode = { id: 'o1', parentId: 'root', text: longText, children: [], shape: 'oval', customWidth: 140, customHeight: 80 };
      expect(estimateNodeSize(oval)).toEqual({ width: 140, height: 80 });
    });

    it('permite reducir y ampliar el lado de square y circle con customWidth/customHeight', () => {
      const longText = 'Texto largo para probar reducción simétrica del cuadrado y círculo';
      const sq: MindNode = { id: 's1', parentId: 'root', text: longText, children: [], shape: 'square', customWidth: 100 };
      expect(estimateNodeSize(sq)).toEqual({ width: 100, height: 100 });

      const ci: MindNode = { id: 'c1', parentId: 'root', text: 'Corto', children: [], shape: 'circle', customHeight: 180 };
      expect(estimateNodeSize(ci)).toEqual({ width: 180, height: 180 });
    });

    it('expande automáticamente pill y oval respecto a un nodo de una línea sin extremos curvos', () => {
      const sampleText = 'Objetivo';
      const baseSize = estimateNodeSize({ id: 'f2', parentId: 'root', text: sampleText, children: [], shape: 'fork' });
      const pillSize = estimateNodeSize({ id: 'p2', parentId: 'root', text: sampleText, children: [], shape: 'pill' });
      const ovalSize = estimateNodeSize({ id: 'o2', parentId: 'root', text: sampleText, children: [], shape: 'oval' });

      expect(pillSize.width).toBeGreaterThan(baseSize.width);
      expect(pillSize.height).toBeGreaterThan(baseSize.height);
      expect(ovalSize.width).toBeGreaterThan(baseSize.width);
      expect(ovalSize.height).toBeGreaterThan(baseSize.height);
    });
  });

  describe('tree-down (árbol compacto) vs bottom (expansión ancha)', () => {
    const buildDeepTreeMap = (layout: 'bottom' | 'tree-down'): MindMap => ({
      id: `map-${layout}`,
      title: 'Organigrama',
      rootId: 'root',
      themeId: 'default',
      layout,
      connectors: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      nodes: {
        root: { id: 'root', parentId: null, text: 'Proyecto 2026', children: ['b1', 'b2', 'b3'] },
        b1: { id: 'b1', parentId: 'root', text: 'Diseño', children: ['b1c1', 'b1c2'] },
        b1c1: { id: 'b1c1', parentId: 'b1', text: 'UX', children: [] },
        b1c2: { id: 'b1c2', parentId: 'b1', text: 'UI Kit', children: ['b1g1', 'b1g2'] },
        b1g1: { id: 'b1g1', parentId: 'b1c2', text: 'Tokens', children: [] },
        b1g2: { id: 'b1g2', parentId: 'b1c2', text: 'Iconos', children: [] },
        b2: { id: 'b2', parentId: 'root', text: 'Producto', children: ['b2c1', 'b2c2'] },
        b2c1: { id: 'b2c1', parentId: 'b2', text: 'Backend', children: [] },
        b2c2: { id: 'b2c2', parentId: 'b2', text: 'App Web', children: ['b2g1', 'b2g2'] },
        b2g1: { id: 'b2g1', parentId: 'b2c2', text: 'Lienzo', children: [] },
        b2g2: { id: 'b2g2', parentId: 'b2c2', text: 'Exportar', children: [] },
        b3: { id: 'b3', parentId: 'root', text: 'Ventas', children: ['b3c1', 'b3c2'] },
        b3c1: { id: 'b3c1', parentId: 'b3', text: 'Leads', children: [] },
        b3c2: { id: 'b3c2', parentId: 'b3', text: 'Cierre', children: [] },
      },
    });

    const getTotalWidth = (layoutMap: Map<string, CalculatedNodeLayout>) => {
      let minX = Infinity;
      let maxX = -Infinity;
      layoutMap.forEach((n) => {
        minX = Math.min(minX, n.x);
        maxX = Math.max(maxX, n.x + n.width);
      });
      return maxX - minX;
    };

    it('produce un ancho total estrictamente menor que bottom en mapas de 3 niveles', () => {
      const bottomLayout = computeMindMapLayout(buildDeepTreeMap('bottom'));
      const treeLayout = computeMindMapLayout(buildDeepTreeMap('tree-down'));

      expect(getTotalWidth(treeLayout)).toBeLessThan(getTotalWidth(bottomLayout));
    });

    it('dispone nivel 1 en fila horizontal y niveles 2+ en columna vertical con sangría', () => {
      const treeLayout = computeMindMapLayout(buildDeepTreeMap('tree-down'));
      const b1 = treeLayout.get('b1')!;
      const b2 = treeLayout.get('b2')!;
      const b3 = treeLayout.get('b3')!;

      expect(b1.side).toBe('tree-down');
      expect(b1.y).toBe(b2.y);
      expect(b2.y).toBe(b3.y);
      expect(b1.x).toBeLessThan(b2.x);
      expect(b2.x).toBeLessThan(b3.x);

      const b1c1 = treeLayout.get('b1c1')!;
      const b1c2 = treeLayout.get('b1c2')!;
      const b1g1 = treeLayout.get('b1g1')!;
      const b1g2 = treeLayout.get('b1g2')!;

      expect(b1c1.x).toBeGreaterThan(b1.x);
      expect(b1c2.x).toBe(b1c1.x);
      expect(b1c2.y).toBeGreaterThan(b1c1.y);
      expect(b1g1.x).toBeGreaterThan(b1c2.x);
      expect(b1g2.x).toBe(b1g1.x);
      expect(b1g2.y).toBeGreaterThan(b1g1.y);
    });

    it('mantiene cero solapamientos entre todos los pares de nodos en tree-down', () => {
      const treeLayout = computeMindMapLayout(buildDeepTreeMap('tree-down'));
      const nodes = Array.from(treeLayout.values());

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const overlapsX = a.x < b.x + b.width && a.x + a.width > b.x;
          const overlapsY = a.y < b.y + b.height && a.y + a.height > b.y;
          expect(overlapsX && overlapsY).toBe(false);
        }
      }
    });

    it('respeta todos los estilos globales de arista (bezier, linear, sharp, horizontal, bracket, bracket-square y hidden) en tree-down', () => {
      const treeLayout = computeMindMapLayout(buildDeepTreeMap('tree-down'));
      const root = treeLayout.get('root')!;
      const b1 = treeLayout.get('b1')!;
      const b1c1 = treeLayout.get('b1c1')!;
      const spineX = Math.min(b1.x + 16, b1c1.x - 10);

      // Nivel 0 → 1
      const l0Bezier = generateEdgePath(root, b1, 'bezier');
      const l0Linear = generateEdgePath(root, b1, 'linear');
      const l0Sharp = generateEdgePath(root, b1, 'sharp');
      const l0Horizontal = generateEdgePath(root, b1, 'horizontal');
      const l0Bracket = generateEdgePath(root, b1, 'bracket');
      const l0BracketSq = generateEdgePath(root, b1, 'bracket-square');

      expect(l0Bezier).toContain(' C ');
      expect(l0Linear).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
      expect(l0Sharp).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
      expect(l0BracketSq).toBe(l0Sharp);
      expect(l0Horizontal).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
      expect(l0Horizontal).not.toBe(l0Sharp);
      expect(l0Bracket.split(' L ').length).toBeGreaterThanOrEqual(4);
      expect(generateEdgePath(root, b1, 'hidden')).toBe('');

      // Nivel 1 → 2
      const l1Bezier = generateEdgePath(b1, b1c1, 'bezier');
      const l1Linear = generateEdgePath(b1, b1c1, 'linear');
      const l1Sharp = generateEdgePath(b1, b1c1, 'sharp');
      const l1Horizontal = generateEdgePath(b1, b1c1, 'horizontal');
      const l1Bracket = generateEdgePath(b1, b1c1, 'bracket');
      const l1BracketSq = generateEdgePath(b1, b1c1, 'bracket-square');

      expect(l1Bezier).toContain(' C ');
      expect(l1Linear).toBe(`M ${spineX} ${b1.y + b1.height} L ${b1c1.x} ${b1c1.y + b1c1.height / 2}`);
      expect(l1Sharp).toBe(`M ${spineX} ${b1.y + b1.height} L ${spineX} ${b1c1.y + b1c1.height / 2} L ${b1c1.x} ${b1c1.y + b1c1.height / 2}`);
      expect(l1BracketSq).toBe(l1Sharp);
      expect(l1Horizontal.split(' L ').length).toBe(4);
      expect(l1Bracket.split(' L ').length).toBe(4);
      expect(l1Bracket).not.toBe(l1Horizontal);
      expect(generateEdgePath(b1, b1c1, 'hidden')).toBe('');
    });
  });
});
