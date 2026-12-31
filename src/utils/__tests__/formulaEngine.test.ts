import { describe, it, expect } from 'vitest';
import { evaluateFormulaText, evaluateNodeFormula, isFormulaText } from '../formulaEngine';
import type { MindMap } from '../../types/mindmap';

const makeMap = (nodes: MindMap['nodes']): MindMap => ({
  id: 'map-formula',
  title: 'Test Formulas',
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes,
});

describe('formulaEngine (v3.4 #12)', () => {
  it('detecta si un texto es fórmula', () => {
    expect(isFormulaText('=SUM(children)')).toBe(true);
    expect(isFormulaText('  =2+2')).toBe(true);
    expect(isFormulaText('Texto normal')).toBe(false);
    expect(isFormulaText('=')).toBe(false);
  });

  it('evalúa SUM, AVG, COUNT, MIN, MAX sobre hijos numéricos y atributos', () => {
    const map = makeMap({
      root: { id: 'root', text: '=SUM(children)', parentId: null, children: ['a', 'b', 'c'] },
      a: {
        id: 'a',
        text: 'Diseño: 200',
        parentId: 'root',
        children: [],
        attributes: [{ id: '1', key: 'Costo', value: '50', type: 'number' }],
      },
      b: {
        id: 'b',
        text: '350',
        parentId: 'root',
        children: [],
        attributes: [{ id: '2', key: 'Costo', value: '150', type: 'number' }],
      },
      c: { id: 'c', text: 'avg', parentId: 'root', children: [] },
      avg: { id: 'avg', text: '=AVG(#a, #b)', parentId: 'root', children: [] },
      cnt: { id: 'cnt', text: '=COUNT(#a, #b)', parentId: 'root', children: [] },
      sumAttr: { id: 'sumAttr', text: '=SUM(attr:Costo)', parentId: null, children: ['a', 'b'] },
    });

    expect(evaluateNodeFormula('root', map)).toMatchObject({ ok: true, value: 550, formatted: '550' });
    expect(evaluateNodeFormula('avg', map)).toMatchObject({ ok: true, value: 275, formatted: '275' });
    expect(evaluateNodeFormula('cnt', map)).toMatchObject({ ok: true, value: 2, formatted: '2' });
    expect(evaluateNodeFormula('sumAttr', map)).toMatchObject({ ok: true, value: 200, formatted: '200' });
  });

  it('respeta precedencia aritmética y división por cero', () => {
    const map = makeMap({
      root: { id: 'root', text: '=(2 + 3) * 4 - 10 / 2', parentId: null, children: [] },
      div0: { id: 'div0', text: '=10 / 0', parentId: 'root', children: [] },
    });

    expect(evaluateNodeFormula('root', map)).toMatchObject({ ok: true, value: 15, formatted: '15' });
    expect(evaluateNodeFormula('div0', map)).toMatchObject({ ok: false, error: '#DIV/0!' });
  });

  it('detecta ciclos entre nodos con referencias mutuas', () => {
    const map = makeMap({
      root: { id: 'root', text: '=SUM(children)', parentId: null, children: ['a'] },
      a: { id: 'a', text: '=#b + 1', parentId: 'root', children: [] },
      b: { id: 'b', text: '=#a + 1', parentId: 'root', children: [] },
    });

    expect(evaluateNodeFormula('a', map)).toMatchObject({ ok: false, error: '#CICLO!' });
    expect(evaluateNodeFormula('b', map)).toMatchObject({ ok: false, error: '#CICLO!' });
  });

  it('soporta etiqueta + fórmula en título y fórmula en cuerpo sin interferir con LaTeX', () => {
    const map = makeMap({
      root: {
        id: 'root',
        text: 'Presupuesto: =SUM(hijos)',
        body: 'Promedio: =AVG(hijos)',
        parentId: null,
        children: ['a', 'b'],
      },
      a: { id: 'a', text: 'Diseño: 200', parentId: 'root', children: [] },
      b: { id: 'b', text: 'Desarrollo: 350', parentId: 'root', children: [] },
    });

    expect(isFormulaText('Presupuesto: =SUM(hijos)')).toBe(true);
    expect(isFormulaText('Energía $E = mc^2$')).toBe(false);
    expect(isFormulaText('https://ejemplo.com?id=12')).toBe(false);

    expect(evaluateNodeFormula('root', map)).toMatchObject({
      ok: true,
      prefix: 'Presupuesto: ',
      value: 550,
      formatted: '550',
    });
    expect(evaluateFormulaText(map.nodes.root.body!, 'root', map)).toMatchObject({
      ok: true,
      prefix: 'Promedio: ',
      value: 275,
      formatted: '275',
    });
  });
});
