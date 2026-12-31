import type { MindMap, MindNode } from '../types/mindmap';

export interface FindReplaceScopes {
  text: boolean;
  body: boolean;
  note: boolean;
}

export interface FindReplaceOptions {
  findText: string;
  replaceText: string;
  matchCase?: boolean;
  wholeWord?: boolean;
  scopes: FindReplaceScopes;
}

export interface FindMatchItem {
  nodeId: string;
  nodeText: string;
  field: 'text' | 'body' | 'note';
  count: number;
  snippet: string;
}

const escapeRegex = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const buildFindRegex = (options: Pick<FindReplaceOptions, 'findText' | 'matchCase' | 'wholeWord'>): RegExp | null => {
  if (!options.findText) return null;
  const escaped = escapeRegex(options.findText);
  const pattern = options.wholeWord ? `\\b${escaped}\\b` : escaped;
  const flags = options.matchCase ? 'g' : 'gi';
  return new RegExp(pattern, flags);
};

const makeSnippet = (content: string, regex: RegExp): string => {
  const clone = new RegExp(regex.source, regex.flags.replace('g', ''));
  const m = clone.exec(content);
  if (!m) return content.slice(0, 80);
  const start = Math.max(0, m.index - 22);
  const end = Math.min(content.length, m.index + m[0].length + 28);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < content.length ? '…' : '';
  return `${prefix}${content.slice(start, end)}${suffix}`;
};

export const findMatchesInMap = (mindMap: MindMap, options: FindReplaceOptions): FindMatchItem[] => {
  const regex = buildFindRegex(options);
  if (!regex) return [];

  const fields: Array<'text' | 'body' | 'note'> = [];
  if (options.scopes.text) fields.push('text');
  if (options.scopes.body) fields.push('body');
  if (options.scopes.note) fields.push('note');
  if (fields.length === 0) return [];

  const results: FindMatchItem[] = [];
  (Object.values(mindMap.nodes || {}) as MindNode[]).forEach((node) => {
    fields.forEach((field) => {
      const value = node[field];
      if (!value) return;
      const matches = value.match(regex);
      if (matches && matches.length > 0) {
        results.push({
          nodeId: node.id,
          nodeText: node.text || '(Sin título)',
          field,
          count: matches.length,
          snippet: makeSnippet(value, regex),
        });
      }
    });
  });

  return results;
};

export const applyReplaceInMap = (
  mindMap: MindMap,
  options: FindReplaceOptions,
  targetNodeId?: string
): { nextMap: MindMap; replacedCount: number; touchedNodes: number } => {
  const regex = buildFindRegex(options);
  if (!regex) {
    return { nextMap: mindMap, replacedCount: 0, touchedNodes: 0 };
  }

  const fields: Array<'text' | 'body' | 'note'> = [];
  if (options.scopes.text) fields.push('text');
  if (options.scopes.body) fields.push('body');
  if (options.scopes.note) fields.push('note');
  if (fields.length === 0) {
    return { nextMap: mindMap, replacedCount: 0, touchedNodes: 0 };
  }

  let replacedCount = 0;
  let touchedNodes = 0;
  const nextNodes = { ...mindMap.nodes };

  const nodeList = targetNodeId
    ? nextNodes[targetNodeId]
      ? [nextNodes[targetNodeId]]
      : []
    : (Object.values(nextNodes) as MindNode[]);

  nodeList.forEach((node) => {
    let changed = false;
    const patch: Partial<MindNode> = {};

    fields.forEach((field) => {
      const current = node[field];
      if (!current) return;
      const hits = current.match(regex);
      if (hits && hits.length > 0) {
        patch[field] = current.replace(regex, options.replaceText);
        replacedCount += hits.length;
        changed = true;
      }
    });

    if (changed) {
      touchedNodes++;
      nextNodes[node.id] = {
        ...node,
        ...patch,
        updatedAt: Date.now(),
      };
    }
  });

  if (replacedCount === 0) {
    return { nextMap: mindMap, replacedCount: 0, touchedNodes: 0 };
  }

  return {
    nextMap: {
      ...mindMap,
      nodes: nextNodes,
      updatedAt: Date.now(),
    },
    replacedCount,
    touchedNodes,
  };
};
