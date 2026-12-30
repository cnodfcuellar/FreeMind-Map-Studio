import type { AutoNumberingMode, MindMap } from '../types/mindmap';

const ROMAN_NUMERALS: Array<[number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/**
 * Convierte un entero positivo a numeración romana en mayúsculas (1 → I, 4 → IV, 9 → IX).
 */
export function toRoman(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return String(value);
  let remaining = Math.floor(value);
  let result = '';
  for (const [num, sym] of ROMAN_NUMERALS) {
    while (remaining >= num) {
      result += sym;
      remaining -= num;
    }
  }
  return result;
}

/**
 * Convierte un entero positivo a letras base 26 (1 → A, 26 → Z, 27 → AA).
 */
export function toLetters(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return String(value);
  let n = Math.floor(value);
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function formatSegment(index1Based: number, mode: Exclude<AutoNumberingMode, 'none'>): string {
  if (mode === 'roman') return toRoman(index1Based);
  if (mode === 'letters') return toLetters(index1Based);
  return String(index1Based);
}

/**
 * Calcula un mapa nodeId → prefijo jerárquico ("1.", "1.1.", "I.II.", "A.B.") sin mutar node.text.
 * Excluye nodos resumen y nodos flotantes libres.
 */
export function computeNodeNumberingMap(mindMap: MindMap): Map<string, string> {
  const result = new Map<string, string>();
  const rootNode = mindMap.nodes[mindMap.rootId];
  if (!rootNode) return result;

  const summaryIds = new Set<string>();
  (mindMap.summaries || []).forEach((s) => summaryIds.add(s.summaryNodeId));
  Object.values(mindMap.nodes).forEach((n) => {
    if (n.isSummaryNode) summaryIds.add(n.id);
  });

  const globalMode: AutoNumberingMode = mindMap.autoNumbering || 'none';
  const visited = new Set<string>();

  const walkChildren = (
    parentId: string,
    prefixSegments: string[],
    inheritedMode: AutoNumberingMode
  ) => {
    const parent = mindMap.nodes[parentId];
    if (!parent || !parent.children || parent.children.length === 0) return;

    let counter = 0;
    for (const childId of parent.children) {
      if (visited.has(childId)) continue;
      const child = mindMap.nodes[childId];
      if (!child || child.isFreeFloating || summaryIds.has(childId)) continue;
      visited.add(childId);

      const effectiveMode: AutoNumberingMode = child.autoNumbering ?? inheritedMode;
      if (effectiveMode !== 'none') {
        counter += 1;
        const segment = formatSegment(counter, effectiveMode);
        const nextSegments = [...prefixSegments, segment];
        result.set(childId, `${nextSegments.join('.')}.`);
        walkChildren(childId, nextSegments, effectiveMode);
      } else {
        // Si un nodo desactiva la numeración, no numera pero sus descendientes podrían reactivarla
        walkChildren(childId, [], 'none');
      }
    }
  };

  const rootMode: AutoNumberingMode = rootNode.autoNumbering ?? globalMode;
  visited.add(rootNode.id);
  walkChildren(rootNode.id, [], rootMode);

  return result;
}
