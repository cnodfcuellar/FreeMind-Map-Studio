export type LatexSegment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string; display: boolean };

/**
 * Comprobación rápida antes de intentar parsear o cargar KaTeX de forma diferida.
 */
export const hasLatexDelimiters = (text?: string): boolean => {
  if (!text || !text.includes('$')) return false;
  return parseLatexSegments(text).some((seg) => seg.type === 'math');
};

/**
 * Divide un texto en segmentos de texto plano y expresiones LaTeX (`$$...$$` o `$...$`).
 * Respeta `\$` escapado y evita falsos positivos con precios aislados como `$100` o `$100 y $200`.
 */
export const parseLatexSegments = (input: string): LatexSegment[] => {
  if (!input || !input.includes('$')) {
    return input ? [{ type: 'text', value: input }] : [];
  }

  const segments: LatexSegment[] = [];
  let buffer = '';
  let i = 0;

  const flushText = () => {
    if (buffer) {
      segments.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    // Escaped dollar \$
    if (input[i] === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }

    // Block math $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const endIdx = input.indexOf('$$', i + 2);
      if (endIdx !== -1) {
        const inner = input.slice(i + 2, endIdx).trim();
        if (inner.length > 0) {
          flushText();
          segments.push({ type: 'math', value: inner, display: true });
          i = endIdx + 2;
          continue;
        }
      }
      buffer += '$$';
      i += 2;
      continue;
    }

    // Inline math $...$
    if (input[i] === '$') {
      let endIdx = -1;
      for (let j = i + 1; j < input.length; j++) {
        if (input[j] === '\\' && input[j + 1] === '$') {
          j++;
          continue;
        }
        if (input[j] === '\n') break;
        if (input[j] === '$') {
          endIdx = j;
          break;
        }
      }

      if (endIdx > i + 1) {
        const inner = input.slice(i + 1, endIdx);
        // Evitar precios como "$10 y $20" (no debe empezar ni terminar con espacio)
        const startsValid = !/^\s/.test(inner);
        const endsValid = !/\s$/.test(inner);
        const looksLikeCurrency = /^\d+([.,]\d+)?\s/.test(inner);
        if (startsValid && endsValid && !looksLikeCurrency) {
          flushText();
          segments.push({ type: 'math', value: inner, display: false });
          i = endIdx + 1;
          continue;
        }
      }

      buffer += '$';
      i++;
      continue;
    }

    buffer += input[i];
    i++;
  }

  flushText();
  return segments;
};

type KatexModule = typeof import('katex');
let katexPromise: Promise<KatexModule> | null = null;

/**
 * Carga KaTeX y su CSS local bajo demanda (chunk diferido, 100% offline).
 */
export const loadKatex = (): Promise<KatexModule> => {
  if (!katexPromise) {
    katexPromise = Promise.all([
      import('katex'),
      import('katex/dist/katex.min.css'),
    ]).then(([mod]) => mod);
  }
  return katexPromise;
};
