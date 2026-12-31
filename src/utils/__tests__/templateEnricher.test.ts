import { describe, it, expect } from 'vitest';
import { ALL_TEMPLATES } from '../sampleMaps';
import { evaluateFormulaText, isFormulaText } from '../formulaEngine';
import { computeMindMapLayout } from '../layoutEngine';
import { hasLatexDelimiters } from '../latexRenderer';

describe('templateEnricher — Las 22 plantillas con capacidades v3.1–v3.5', () => {
  it('enriquece las 22 plantillas con estilos nombrados, atributos, tareas y flotantes', () => {
    expect(ALL_TEMPLATES.length).toBe(22);

    for (const tpl of ALL_TEMPLATES) {
      const m = tpl.map;
      expect(m.customStyles?.length, `customStyles en ${tpl.id}`).toBeGreaterThanOrEqual(3);
      expect(m.levelStylesEnabled, `levelStylesEnabled en ${tpl.id}`).toBe(true);

      const allNodes = Object.values(m.nodes);
      const hasAttrs = allNodes.some((n) => (n.attributes?.length || 0) > 0);
      const hasFloating = allNodes.some((n) => Boolean(n.isFreeFloating));
      const hasTasks = allNodes.some((n) => Boolean(n.dueDate));
      const hasInternalLink = allNodes.some((n) => Boolean(n.link?.startsWith('#')));

      expect(hasAttrs, `attributes en ${tpl.id}`).toBe(true);
      expect(hasFloating, `floating node en ${tpl.id}`).toBe(true);
      expect(hasTasks, `dueDate task en ${tpl.id}`).toBe(true);
      expect(hasInternalLink, `internal link en ${tpl.id}`).toBe(true);
    }
  });

  it('todas las fórmulas calculadas en las 22 plantillas evalúan con ok: true y sin ciclos', () => {
    let formulaCount = 0;
    for (const tpl of ALL_TEMPLATES) {
      for (const node of Object.values(tpl.map.nodes)) {
        if (isFormulaText(node.text)) {
          formulaCount++;
          const res = evaluateFormulaText(node.text, node.id, tpl.map);
          expect(res.ok, `fórmula título en ${tpl.id}/${node.id}: ${node.text}`).toBe(true);
        }
        if (node.body && isFormulaText(node.body)) {
          formulaCount++;
          const res = evaluateFormulaText(node.body, node.id, tpl.map);
          expect(res.ok, `fórmula cuerpo en ${tpl.id}/${node.id}: ${node.body}`).toBe(true);
        }
      }
    }
    expect(formulaCount).toBeGreaterThanOrEqual(8);
  });

  it('incluye ecuaciones LaTeX válidas y calcula el layout sin errores en las 22 plantillas', () => {
    let latexCount = 0;
    for (const tpl of ALL_TEMPLATES) {
      for (const node of Object.values(tpl.map.nodes)) {
        if (hasLatexDelimiters(node.body)) latexCount++;
      }
      const layout = computeMindMapLayout(tpl.map);
      expect(layout.has(tpl.map.rootId), `layout raíz en ${tpl.id}`).toBe(true);
      expect(layout.size, `layout nodos en ${tpl.id}`).toBeGreaterThan(2);
    }
    expect(latexCount).toBeGreaterThanOrEqual(9);
  });
});
