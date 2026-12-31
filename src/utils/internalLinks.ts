export type ParsedInternalLink =
  | { kind: 'node'; nodeId: string }
  | { kind: 'map-node'; mapId: string; nodeId?: string }
  | { kind: 'external'; url: string };

export type InlineLinkSegment =
  | { type: 'text'; value: string }
  | { type: 'link'; label: string; href: string };

/**
 * Clasifica un enlace de nodo o inline en:
 * - interno al mapa actual (`#<nodeId>` o `node:<nodeId>`)
 * - hacia otro mapa guardado (`map:<mapId>` o `map:<mapId>#<nodeId>`)
 * - externo (`https://...`, `mailto:...`, etc.)
 */
export function parseInternalLink(raw?: string | null): ParsedInternalLink | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('#') && trimmed.length > 1) {
    return { kind: 'node', nodeId: trimmed.slice(1).trim() };
  }

  if (trimmed.toLowerCase().startsWith('node:') && trimmed.length > 5) {
    return { kind: 'node', nodeId: trimmed.slice(5).trim() };
  }

  if (trimmed.toLowerCase().startsWith('map:') && trimmed.length > 4) {
    const rest = trimmed.slice(4).trim();
    const hashIdx = rest.indexOf('#');
    if (hashIdx >= 0) {
      const mapId = rest.slice(0, hashIdx).trim();
      const nodeId = rest.slice(hashIdx + 1).trim();
      if (mapId) {
        return { kind: 'map-node', mapId, nodeId: nodeId || undefined };
      }
    } else if (rest) {
      return { kind: 'map-node', mapId: rest };
    }
  }

  return { kind: 'external', url: trimmed };
}

export function isInternalLinkHref(raw?: string | null): boolean {
  const parsed = parseInternalLink(raw);
  return parsed?.kind === 'node' || parsed?.kind === 'map-node';
}

const INLINE_MD_LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Divide un texto en segmentos de texto plano y enlaces Markdown inline `[texto](href)`.
 * Diseñado para ejecutarse solo cuando el texto contiene `](`, sin coste extra en nodos normales.
 */
export function parseInlineMarkdownLinks(text: string): InlineLinkSegment[] {
  if (!text || !text.includes('](')) {
    return [{ type: 'text', value: text || '' }];
  }

  const segments: InlineLinkSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  INLINE_MD_LINK_RE.lastIndex = 0;

  while ((match = INLINE_MD_LINK_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: 'link',
      label: match[1],
      href: match[2],
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: text }];
}
