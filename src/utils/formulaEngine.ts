import type { MindMap, MindNode } from '../types/mindmap';

export interface FormulaResult {
  isFormula: boolean;
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
  expression: string;
  prefix?: string;
}

const KNOWN_FN_PATTERN = '(?:SUM|SUMA|AVG|PROMEDIO|COUNT|CONTAR|MIN|MAX)\\s*\\(';

/**
 * Detecta tanto fórmulas puras (`=SUM(hijos)`) como etiquetadas (`Presupuesto: =SUM(hijos)`).
 * Evita falsos positivos con LaTeX (`$E = mc^2$`) y URLs con query params (`?id=5`).
 */
export const splitLabeledFormula = (
  raw?: string
): { prefix: string; formula: string } | null => {
  if (!raw) return null;
  if (raw.includes('$') || /https?:\/\//i.test(raw)) return null;

  const direct = raw.match(/^\s*=(.+)$/s);
  if (direct && direct[1].trim().length > 0) {
    return { prefix: '', formula: direct[1].trim() };
  }

  const labeledRegex = new RegExp(
    `^(.*?(?::\\s*|\\s))=\\s*((?:${KNOWN_FN_PATTERN}|#[a-zA-Z0-9_-]+|\\(|[+-]?\\d).*)$`,
    'is'
  );
  const labeled = raw.match(labeledRegex);
  if (labeled && labeled[2].trim().length > 0) {
    const candidate = labeled[2].trim();
    // Evitar falsos positivos en prosa como "CLS = 0 y accesibilidad WCAG 2.1 AA":
    // en fórmulas con etiqueta, solo aceptar llamadas a funciones conocidas, referencias #id
    // o expresiones puramente aritméticas (números, operadores y paréntesis).
    const isKnownCall = new RegExp(`^${KNOWN_FN_PATTERN}`, 'i').test(candidate) && candidate.endsWith(')');
    const isPureMathOrRef = /^[0-9#a-zA-Z_+\-*/(),.\s:]+$/.test(candidate) && !/\b[a-zA-Z]{2,}\b/.test(
      candidate
        .replace(/#[a-zA-Z0-9_-]+/g, '')
        .replace(/\b(?:SUM|SUMA|AVG|PROMEDIO|COUNT|CONTAR|MIN|MAX|children|hijos)\b/gi, '')
        .replace(/attr:[a-zA-Z0-9_-]+/gi, '')
    );
    if (isKnownCall || isPureMathOrRef) {
      return { prefix: labeled[1], formula: candidate };
    }
  }

  return null;
};

const formatNumber = (val: number): string => {
  if (!Number.isFinite(val)) return '#ERR';
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
};

const parseNumericText = (raw?: string): number | null => {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/,/g, '');
  if (!cleaned) return null;
  if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }
  const trailing = cleaned.match(/(-?\d+(?:\.\d+)?)\s*$/);
  if (trailing) {
    const n = Number(trailing[1]);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

const extractAttributeNumber = (node: MindNode, key: string): number | null => {
  const target = key.trim().toLowerCase();
  const attr = node.attributes?.find((a) => a.key.trim().toLowerCase() === target);
  if (!attr) return null;
  return parseNumericText(attr.value);
};

class FormulaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FormulaError';
  }
}

const extractNodeNumericValue = (
  nodeId: string,
  mindMap: MindMap,
  visiting: Set<string>
): number | null => {
  const node = mindMap.nodes[nodeId];
  if (!node) return null;

  if (splitLabeledFormula(node.text)) {
    const res = evaluateExpressionForText(node.text, nodeId, mindMap, visiting);
    if (!res.ok) throw new FormulaError(res.error || '#ERR');
    return res.value ?? null;
  }

  if (splitLabeledFormula(node.body)) {
    const res = evaluateExpressionForText(node.body || '', nodeId, mindMap, visiting);
    if (!res.ok) throw new FormulaError(res.error || '#ERR');
    return res.value ?? null;
  }

  const fromText = parseNumericText(node.text);
  if (fromText !== null) return fromText;

  const fromBody = parseNumericText(node.body);
  if (fromBody !== null) return fromBody;

  const firstNumAttr = node.attributes?.find((a) => a.type === 'number');
  if (firstNumAttr) return parseNumericText(firstNumAttr.value);

  return null;
};

const tokenize = (expr: string): string[] => {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ('+-*/(),'.includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    if (ch === '#') {
      let j = i + 1;
      while (j < expr.length && /[a-zA-Z0-9_-]/.test(expr[j])) j++;
      if (j === i + 1) throw new FormulaError('#REF!');
      tokens.push(expr.slice(i, j));
      i = j;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      tokens.push(expr.slice(i, j));
      i = j;
      continue;
    }
    if (/[a-zA-ZáéíóúÁÉÍÓÚñÑ_]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9_:-]/.test(expr[j])) j++;
      tokens.push(expr.slice(i, j));
      i = j;
      continue;
    }
    throw new FormulaError('#SINTAX!');
  }
  return tokens;
};

const evaluateExpressionForText = (
  rawText: string,
  nodeId: string,
  mindMap: MindMap,
  visiting: Set<string>
): FormulaResult => {
  const node = mindMap.nodes[nodeId];
  const split = splitLabeledFormula(rawText);
  if (!split || !node) {
    return { isFormula: false, ok: false, expression: rawText };
  }

  const { prefix, formula: expression } = split;
  if (visiting.has(nodeId)) {
    return { isFormula: true, ok: false, error: '#CICLO!', expression, prefix };
  }

  visiting.add(nodeId);
  try {
    const tokens = tokenize(expression);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const resolveListArg = (token: string): number[] | null => {
      const lower = token.toLowerCase();
      if (lower === 'children' || lower === 'hijos') {
        const vals: number[] = [];
        for (const cid of node.children || []) {
          const v = extractNodeNumericValue(cid, mindMap, visiting);
          if (v !== null) vals.push(v);
        }
        return vals;
      }
      if (lower.startsWith('attr:')) {
        const key = token.slice(5);
        const vals: number[] = [];
        for (const cid of node.children || []) {
          const child = mindMap.nodes[cid];
          if (!child) continue;
          const v = extractAttributeNumber(child, key);
          if (v !== null) vals.push(v);
        }
        if (vals.length === 0) {
          const own = extractAttributeNumber(node, key);
          if (own !== null) vals.push(own);
        }
        return vals;
      }
      return null;
    };

    const parseFunctionCall = (fnName: string): number => {
      const upper = fnName.toUpperCase();
      if (consume() !== '(') throw new FormulaError('#SINTAX!');
      const args: number[] = [];

      while (peek() && peek() !== ')') {
        const nextTok = peek();
        if (
          nextTok &&
          (nextTok.toLowerCase() === 'children' ||
            nextTok.toLowerCase() === 'hijos' ||
            nextTok.toLowerCase().startsWith('attr:'))
        ) {
          consume();
          const list = resolveListArg(nextTok);
          if (list) args.push(...list);
        } else {
          args.push(parseAddSub());
        }
        if (peek() === ',') {
          consume();
        } else {
          break;
        }
      }

      if (consume() !== ')') throw new FormulaError('#SINTAX!');

      switch (upper) {
        case 'SUM':
        case 'SUMA':
          return args.reduce((acc, v) => acc + v, 0);
        case 'AVG':
        case 'PROMEDIO':
          return args.length === 0 ? 0 : args.reduce((acc, v) => acc + v, 0) / args.length;
        case 'COUNT':
        case 'CONTAR':
          return args.length;
        case 'MIN':
          return args.length === 0 ? 0 : Math.min(...args);
        case 'MAX':
          return args.length === 0 ? 0 : Math.max(...args);
        default:
          throw new FormulaError('#FN!');
      }
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) throw new FormulaError('#SINTAX!');

      if (tok === '(') {
        consume();
        const val = parseAddSub();
        if (consume() !== ')') throw new FormulaError('#SINTAX!');
        return val;
      }
      if (tok === '-') {
        consume();
        return -parsePrimary();
      }
      if (tok === '+') {
        consume();
        return parsePrimary();
      }
      if (tok.startsWith('#')) {
        consume();
        const refId = tok.slice(1);
        if (!mindMap.nodes[refId]) throw new FormulaError('#REF!');
        if (visiting.has(refId)) throw new FormulaError('#CICLO!');
        const val = extractNodeNumericValue(refId, mindMap, visiting);
        return val ?? 0;
      }
      if (/^[0-9.]/.test(tok)) {
        consume();
        const n = Number(tok);
        if (!Number.isFinite(n)) throw new FormulaError('#NUM!');
        return n;
      }
      if (/^[a-zA-ZáéíóúÁÉÍÓÚñÑ_]/.test(tok)) {
        consume();
        if (peek() === '(') {
          return parseFunctionCall(tok);
        }
        const resolved = resolveListArg(tok);
        if (resolved) {
          return resolved.reduce((acc, v) => acc + v, 0);
        }
        throw new FormulaError('#NOMBRE!');
      }
      throw new FormulaError('#SINTAX!');
    };

    const parseMulDiv = (): number => {
      let left = parsePrimary();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parsePrimary();
        if (op === '*') {
          left *= right;
        } else {
          if (right === 0) throw new FormulaError('#DIV/0!');
          left /= right;
        }
      }
      return left;
    };

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const result = parseAddSub();
    if (pos < tokens.length) {
      throw new FormulaError('#SINTAX!');
    }
    return {
      isFormula: true,
      ok: true,
      value: result,
      formatted: formatNumber(result),
      expression,
      prefix,
    };
  } catch (err) {
    const message = err instanceof FormulaError ? err.message : '#ERR';
    return {
      isFormula: true,
      ok: false,
      error: message,
      expression,
      prefix,
    };
  } finally {
    visiting.delete(nodeId);
  }
};

export const evaluateFormulaText = (
  rawText: string,
  nodeId: string,
  mindMap: MindMap
): FormulaResult => {
  return evaluateExpressionForText(rawText, nodeId, mindMap, new Set());
};

export const evaluateNodeFormula = (nodeId: string, mindMap: MindMap): FormulaResult => {
  const node = mindMap.nodes[nodeId];
  return evaluateExpressionForText(node?.text || '', nodeId, mindMap, new Set());
};

export const isFormulaText = (text?: string): boolean => {
  return splitLabeledFormula(text) !== null;
};
