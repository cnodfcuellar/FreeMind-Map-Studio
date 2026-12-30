import type {
  CalculatedNodeLayout,
  LayoutType,
  MindMap,
  MindNode,
  NodeChildLayout,
  NodeSide,
} from '../types/mindmap';

interface ChildPlacement {
  dx: number;
  dy: number;
  side: NodeSide;
  box: SubtreeBox;
}

interface SubtreeBox {
  id: string;
  nodeW: number;
  nodeH: number;
  boxW: number;
  boxH: number;
  nodeX: number;
  nodeY: number;
  children: ChildPlacement[];
}

export interface HybridLayoutDeps {
  estimateNodeSize: (
    node: MindNode,
    mapOptions?: {
      hideAllBodies?: boolean;
      hideAllImages?: boolean;
      hideAllTags?: boolean;
      hideAllIcons?: boolean;
      hideAllLinks?: boolean;
      showAllNotesInline?: boolean;
    }
  ) => { width: number; height: number };
  nodeOrDescendantHasCloud: (nodeId: string, nodes: Record<string, MindNode>) => boolean;
}

export function hasAnyChildLayoutOverride(mindMap: MindMap): boolean {
  return Object.values(mindMap.nodes).some((node) => Boolean(node?.childLayout));
}

function resolveInitialLayout(globalLayout: LayoutType): NodeChildLayout {
  switch (globalLayout) {
    case 'right':
      return { flow: 'right', align: 'center' };
    case 'left':
      return { flow: 'left', align: 'center' };
    case 'bottom':
      return { flow: 'down', align: 'center' };
    case 'balanced-horizontal':
      return { flow: 'both-vertical', align: 'center' };
    case 'top':
      return { flow: 'up', align: 'center' };
    case 'tree-down':
      return { flow: 'tree-down', align: 'start' };
    default:
      return { flow: 'both', align: 'center' };
  }
}

function getGapBetween(
  aId: string,
  bId: string,
  baseGap: number,
  nodes: Record<string, MindNode>,
  deps: HybridLayoutDeps
): number {
  const aCloud = deps.nodeOrDescendantHasCloud(aId, nodes);
  const bCloud = deps.nodeOrDescendantHasCloud(bId, nodes);
  if (aCloud && bCloud) return baseGap + 36;
  if (aCloud || bCloud) return baseGap + 24;
  return baseGap;
}

function stackVertically(
  boxes: SubtreeBox[],
  gap: number,
  nodes: Record<string, MindNode>,
  deps: HybridLayoutDeps
): { width: number; height: number; positions: Array<{ x: number; y: number }> } {
  let maxW = 0;
  let totalH = 0;
  const positions: Array<{ x: number; y: number }> = [];
  boxes.forEach((b, idx) => {
    positions.push({ x: 0, y: totalH });
    maxW = Math.max(maxW, b.boxW);
    totalH += b.boxH;
    if (idx < boxes.length - 1) {
      totalH += getGapBetween(b.id, boxes[idx + 1].id, gap, nodes, deps);
    }
  });
  return { width: maxW, height: totalH, positions };
}

function stackHorizontally(
  boxes: SubtreeBox[],
  gap: number,
  nodes: Record<string, MindNode>,
  deps: HybridLayoutDeps
): { width: number; height: number; positions: Array<{ x: number; y: number }> } {
  let totalW = 0;
  let maxH = 0;
  const positions: Array<{ x: number; y: number }> = [];
  boxes.forEach((b, idx) => {
    positions.push({ x: totalW, y: 0 });
    totalW += b.boxW;
    maxH = Math.max(maxH, b.boxH);
    if (idx < boxes.length - 1) {
      totalW += getGapBetween(b.id, boxes[idx + 1].id, gap, nodes, deps);
    }
  });
  return { width: totalW, height: maxH, positions };
}

function alignOffset(containerSize: number, itemSize: number, align: 'start' | 'center' | 'end'): number {
  if (align === 'start') return 0;
  if (align === 'end') return Math.max(0, containerSize - itemSize);
  return (containerSize - itemSize) / 2;
}

/**
 * Motor recursivo de 2 pasadas para mapas híbridos (#11 Layout por Rama y Global).
 * Pasada 1 (measureSubtree, bottom-up): calcula bounding boxes reales sin colisiones.
 * Pasada 2 (placeSubtree, top-down): ubica cada nodo con su `side` real para aristas.
 */
export function computeHybridMindMapLayout(
  mindMap: MindMap,
  canvasCenter: { x: number; y: number },
  summaryNodeIds: ReadonlySet<string>,
  deps: HybridLayoutDeps,
  mapOptions?: {
    hideAllBodies?: boolean;
    hideAllImages?: boolean;
    hideAllTags?: boolean;
    hideAllIcons?: boolean;
    hideAllLinks?: boolean;
  }
): Map<string, CalculatedNodeLayout> {
  const layoutMap = new Map<string, CalculatedNodeLayout>();
  const rootNode = mindMap.nodes[mindMap.rootId];
  if (!rootNode) return layoutMap;

  const hGap = mindMap.horizontalGap ?? 54;
  const vGap = mindMap.verticalGap ?? 14;
  const rootHGap = Math.max(48, Math.round(hGap * 1.3));
  const vertSiblingHGap = Math.max(20, Math.round(hGap * 0.9 + 10));
  const vertLevelVGap = Math.max(50, Math.round(vGap * 2.8 + 45));
  const vertRootVGap = Math.max(70, Math.round(vGap * 3.4 + 60));
  const treeIndent = 28;
  const visitedMeasure = new Set<string>();

  const measureSubtree = (nodeId: string, inheritedLayout: NodeChildLayout, isRoot: boolean): SubtreeBox => {
    const node = mindMap.nodes[nodeId];
    if (!node) {
      return { id: nodeId, nodeW: 60, nodeH: 30, boxW: 60, boxH: 30, nodeX: 0, nodeY: 0, children: [] };
    }
    visitedMeasure.add(nodeId);

    const size = deps.estimateNodeSize(node, mapOptions);
    const cloudPad = node.cloud?.enabled ? 36 : 0;
    const nodeW = size.width + cloudPad;
    const nodeH = size.height + cloudPad;

    const validChildIds = (node.folded ? [] : node.children || []).filter((cid) => {
      const child = mindMap.nodes[cid];
      return Boolean(child) && !child.isFreeFloating && !summaryNodeIds.has(cid) && !visitedMeasure.has(cid);
    });

    if (validChildIds.length === 0) {
      return { id: nodeId, nodeW, nodeH, boxW: nodeW, boxH: nodeH, nodeX: 0, nodeY: 0, children: [] };
    }

    const effective: NodeChildLayout = node.childLayout || inheritedLayout;
    const align: 'start' | 'center' | 'end' =
      effective.align || (effective.flow === 'tree-down' ? 'start' : 'center');
    const levelHGap = isRoot ? rootHGap : hGap;
    const levelVGap = isRoot ? vertRootVGap : vertLevelVGap;

    // 1. Both sides (balanced left / right)
    if (effective.flow === 'both') {
      const rightIds: string[] = [];
      const leftIds: string[] = [];
      const hasLeft = validChildIds.some((cid) => mindMap.nodes[cid]?.side === 'left');
      const hasRight = validChildIds.some((cid) => mindMap.nodes[cid]?.side === 'right');
      const respectExistingSides = hasLeft && hasRight;

      validChildIds.forEach((cid, idx) => {
        const ch = mindMap.nodes[cid];
        if (respectExistingSides) {
          if (ch.side === 'left') leftIds.push(cid);
          else if (ch.side === 'right') rightIds.push(cid);
          else if (idx % 2 === 0) rightIds.push(cid);
          else leftIds.push(cid);
        } else {
          if (idx % 2 === 0) rightIds.push(cid);
          else leftIds.push(cid);
        }
      });

      const rightBoxes = rightIds.map((cid) =>
        measureSubtree(cid, { flow: 'right', align }, false)
      );
      const leftBoxes = leftIds.map((cid) =>
        measureSubtree(cid, { flow: 'left', align }, false)
      );

      const leftStack = stackVertically(leftBoxes, vGap, mindMap.nodes, deps);
      const rightStack = stackVertically(rightBoxes, vGap, mindMap.nodes, deps);

      const leftSpan = leftBoxes.length > 0 ? leftStack.width + levelHGap : 0;
      const rightSpan = rightBoxes.length > 0 ? levelHGap + rightStack.width : 0;
      const boxW = leftSpan + nodeW + rightSpan;
      const boxH = Math.max(nodeH, leftStack.height, rightStack.height);
      const nodeX = leftSpan;
      const nodeY = alignOffset(boxH, nodeH, align);

      const children: ChildPlacement[] = [];
      leftBoxes.forEach((b, i) => {
        const startY = alignOffset(boxH, leftStack.height, align);
        // Right-align left-side subtrees against the parent gap
        const dx = leftStack.width - b.boxW;
        children.push({ dx, dy: startY + leftStack.positions[i].y, side: 'left', box: b });
      });
      rightBoxes.forEach((b, i) => {
        const startY = alignOffset(boxH, rightStack.height, align);
        children.push({
          dx: nodeX + nodeW + levelHGap,
          dy: startY + rightStack.positions[i].y,
          side: 'right',
          box: b,
        });
      });

      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX, nodeY, children };
    }

    // 1b. Both vertical sides (balanced top / bottom)
    if (effective.flow === 'both-vertical') {
      const topIds: string[] = [];
      const bottomIds: string[] = [];
      const hasTop = validChildIds.some((cid) => mindMap.nodes[cid]?.side === 'top');
      const hasBottom = validChildIds.some((cid) => mindMap.nodes[cid]?.side === 'bottom');
      const respectExistingVerticalSides = hasTop && hasBottom;

      validChildIds.forEach((cid, idx) => {
        const ch = mindMap.nodes[cid];
        if (respectExistingVerticalSides) {
          if (ch.side === 'top') topIds.push(cid);
          else if (ch.side === 'bottom') bottomIds.push(cid);
          else if (idx % 2 === 0) topIds.push(cid);
          else bottomIds.push(cid);
        } else {
          if (idx % 2 === 0) topIds.push(cid);
          else bottomIds.push(cid);
        }
      });

      const topBoxes = topIds.map((cid) =>
        measureSubtree(cid, { flow: 'up', align, columns: 1 }, false)
      );
      const bottomBoxes = bottomIds.map((cid) =>
        measureSubtree(cid, { flow: 'down', align, columns: 1 }, false)
      );

      const topRow = stackHorizontally(topBoxes, vertSiblingHGap, mindMap.nodes, deps);
      const bottomRow = stackHorizontally(bottomBoxes, vertSiblingHGap, mindMap.nodes, deps);

      const topSpan = topBoxes.length > 0 ? topRow.height + levelVGap : 0;
      const bottomSpan = bottomBoxes.length > 0 ? levelVGap + bottomRow.height : 0;
      const boxW = Math.max(nodeW, topRow.width, bottomRow.width);
      const boxH = topSpan + nodeH + bottomSpan;
      const nodeX = alignOffset(boxW, nodeW, align);
      const nodeY = topSpan;

      const children: ChildPlacement[] = [];
      if (topBoxes.length > 0) {
        const startX = alignOffset(boxW, topRow.width, align);
        topBoxes.forEach((b, i) => {
          children.push({
            dx: startX + topRow.positions[i].x,
            dy: topRow.height - b.boxH,
            side: 'top',
            box: b,
          });
        });
      }
      if (bottomBoxes.length > 0) {
        const startX = alignOffset(boxW, bottomRow.width, align);
        bottomBoxes.forEach((b, i) => {
          children.push({
            dx: startX + bottomRow.positions[i].x,
            dy: nodeY + nodeH + levelVGap,
            side: 'bottom',
            box: b,
          });
        });
      }

      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX, nodeY, children };
    }

    // 2. Right flow (supports columns === 2)
    if (effective.flow === 'right') {
      const boxes = validChildIds.map((cid) =>
        measureSubtree(cid, { flow: 'right', align, columns: 1 }, false)
      );
      const cols: SubtreeBox[][] =
        effective.columns === 2 && boxes.length >= 2
          ? [boxes.slice(0, Math.ceil(boxes.length / 2)), boxes.slice(Math.ceil(boxes.length / 2))]
          : [boxes];
      const colGap = Math.max(24, Math.round(hGap * 0.6));
      const colStacks = cols.map((col) => stackVertically(col, vGap, mindMap.nodes, deps));
      const totalChildrenW =
        colStacks.reduce((acc, s) => acc + s.width, 0) + (colStacks.length - 1) * colGap;
      const totalChildrenH = Math.max(...colStacks.map((s) => s.height));
      const boxW = nodeW + levelHGap + totalChildrenW;
      const boxH = Math.max(nodeH, totalChildrenH);
      const nodeY = alignOffset(boxH, nodeH, align);

      const children: ChildPlacement[] = [];
      let cursorX = nodeW + levelHGap;
      colStacks.forEach((stack, cIdx) => {
        const startY = alignOffset(boxH, stack.height, align);
        cols[cIdx].forEach((b, rIdx) => {
          children.push({
            dx: cursorX,
            dy: startY + stack.positions[rIdx].y,
            side: 'right',
            box: b,
          });
        });
        cursorX += stack.width + colGap;
      });
      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX: 0, nodeY, children };
    }

    // 3. Left flow (supports columns === 2)
    if (effective.flow === 'left') {
      const boxes = validChildIds.map((cid) =>
        measureSubtree(cid, { flow: 'left', align, columns: 1 }, false)
      );
      const cols: SubtreeBox[][] =
        effective.columns === 2 && boxes.length >= 2
          ? [boxes.slice(0, Math.ceil(boxes.length / 2)), boxes.slice(Math.ceil(boxes.length / 2))]
          : [boxes];
      const colGap = Math.max(24, Math.round(hGap * 0.6));
      const colStacks = cols.map((col) => stackVertically(col, vGap, mindMap.nodes, deps));
      const totalChildrenW =
        colStacks.reduce((acc, s) => acc + s.width, 0) + (colStacks.length - 1) * colGap;
      const totalChildrenH = Math.max(...colStacks.map((s) => s.height));
      const boxW = totalChildrenW + levelHGap + nodeW;
      const boxH = Math.max(nodeH, totalChildrenH);
      const nodeY = alignOffset(boxH, nodeH, align);

      const children: ChildPlacement[] = [];
      // Place columns right-to-left starting next to the parent node
      let cursorRightX = totalChildrenW;
      colStacks.forEach((stack, cIdx) => {
        const startY = alignOffset(boxH, stack.height, align);
        const colLeftX = cursorRightX - stack.width;
        cols[cIdx].forEach((b, rIdx) => {
          children.push({
            dx: colLeftX + (stack.width - b.boxW),
            dy: startY + stack.positions[rIdx].y,
            side: 'left',
            box: b,
          });
        });
        cursorRightX = colLeftX - colGap;
      });
      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX: totalChildrenW + levelHGap, nodeY, children };
    }

    // 4. Compact tree-down (vertical indented column)
    if (effective.flow === 'tree-down') {
      const boxes = validChildIds.map((cid) =>
        measureSubtree(cid, { flow: 'tree-down', align: 'start' }, false)
      );
      const stack = stackVertically(boxes, vGap, mindMap.nodes, deps);
      const boxW = Math.max(nodeW, treeIndent + stack.width);
      const boxH = nodeH + Math.max(20, vGap + 10) + stack.height;
      const startY = nodeH + Math.max(20, vGap + 10);
      const children: ChildPlacement[] = boxes.map((b, i) => ({
        dx: treeIndent,
        dy: startY + stack.positions[i].y,
        side: 'tree-down',
        box: b,
      }));
      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX: 0, nodeY: 0, children };
    }

    // 4b. Compact tree-up (vertical indented column above parent)
    if (effective.flow === 'tree-up') {
      const boxes = validChildIds.map((cid) =>
        measureSubtree(cid, { flow: 'tree-up', align: 'start' }, false)
      );
      const stack = stackVertically(boxes, vGap, mindMap.nodes, deps);
      const gapY = Math.max(20, vGap + 10);
      const boxW = Math.max(nodeW, treeIndent + stack.width);
      const boxH = stack.height + gapY + nodeH;
      const children: ChildPlacement[] = boxes.map((b, i) => ({
        dx: treeIndent,
        dy: stack.positions[i].y,
        side: 'top',
        box: b,
      }));
      return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX: 0, nodeY: stack.height + gapY, children };
    }

    // 5. Vertical down / up (with optional 2-row wrapping when columns === 2)
    const isUp = effective.flow === 'up';
    const childSide: NodeSide = isUp ? 'top' : 'bottom';
    const boxes = validChildIds.map((cid) =>
      measureSubtree(cid, { flow: effective.flow, align, columns: 1 }, false)
    );

    const rows: SubtreeBox[][] =
      effective.columns === 2 && boxes.length >= 2
        ? [boxes.slice(0, Math.ceil(boxes.length / 2)), boxes.slice(Math.ceil(boxes.length / 2))]
        : [boxes];

    const rowLayouts = rows.map((row) => stackHorizontally(row, vertSiblingHGap, mindMap.nodes, deps));
    const totalChildrenW = Math.max(...rowLayouts.map((r) => r.width));
    const rowGap = Math.max(28, vGap + 18);
    const totalChildrenH =
      rowLayouts.reduce((acc, r) => acc + r.height, 0) + (rowLayouts.length - 1) * rowGap;

    const boxW = Math.max(nodeW, totalChildrenW);
    const boxH = nodeH + levelVGap + totalChildrenH;
    const nodeX = alignOffset(boxW, nodeW, align);
    const nodeY = isUp ? totalChildrenH + levelVGap : 0;

    const children: ChildPlacement[] = [];
    let cursorY = isUp ? 0 : nodeH + levelVGap;
    rowLayouts.forEach((rl, rIdx) => {
      const rowStartX = alignOffset(boxW, rl.width, align);
      rows[rIdx].forEach((b, cIdx) => {
        const dy = isUp ? cursorY + (rl.height - b.boxH) : cursorY;
        children.push({
          dx: rowStartX + rl.positions[cIdx].x,
          dy,
          side: childSide,
          box: b,
        });
      });
      cursorY += rl.height + rowGap;
    });

    return { id: nodeId, nodeW, nodeH, boxW, boxH, nodeX, nodeY, children };
  };

  const placeSubtree = (
    box: SubtreeBox,
    originX: number,
    originY: number,
    side: NodeSide,
    depth: number,
    branchIndex: number
  ) => {
    const x = originX + box.nodeX;
    const y = originY + box.nodeY;
    layoutMap.set(box.id, {
      id: box.id,
      x,
      y,
      width: box.nodeW,
      height: box.nodeH,
      side,
      depth,
      branchIndex,
      bounds: {
        minX: originX,
        maxX: originX + box.boxW,
        minY: originY,
        maxY: originY + box.boxH,
      },
    });

    box.children.forEach((cp, idx) => {
      const nextBranch = depth === 0 ? idx : branchIndex;
      placeSubtree(cp.box, originX + cp.dx, originY + cp.dy, cp.side, depth + 1, nextBranch);
    });
  };

  const rootBox = measureSubtree(mindMap.rootId, resolveInitialLayout(mindMap.layout || 'standard'), true);
  // Anchor the root node center directly at canvasCenter
  const rootOriginX = canvasCenter.x - rootBox.nodeX - rootBox.nodeW / 2;
  const rootOriginY = canvasCenter.y - rootBox.nodeY - rootBox.nodeH / 2;
  placeSubtree(rootBox, rootOriginX, rootOriginY, 'root', 0, 0);

  return layoutMap;
}
