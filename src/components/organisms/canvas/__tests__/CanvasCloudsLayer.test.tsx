import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { CanvasCloudsLayer } from '../CanvasCloudsLayer';
import { THEMES } from '../../../../utils/themes';
import type { MindMap, CalculatedNodeLayout } from '../../../../types/mindmap';

describe('CanvasCloudsLayer shadow transform', () => {
  it('combina offsetY y shapeTransform en el atributo SVG transform sin sobrescribir con CSS style.transform', () => {
    const mindMap: MindMap = {
      id: 'test-cloud-shadow',
      title: 'Test',
      rootId: 'root',
      layout: 'standard',
      themeId: 'default',
      connectors: [],
      createdAt: 0,
      updatedAt: 0,
      nodes: {
        root: {
          id: 'root',
          text: 'Raíz',
          parentId: null,
          children: ['cld-arc'],
        },
        'cld-arc': {
          id: 'cld-arc',
          text: 'Nube Biselada con Sombra',
          parentId: 'root',
          children: [],
          cloud: {
            enabled: true,
            color: '#a855f7',
            shape: 'rectangle',
            shapeOptions: { rectCornerStyle: 'bevel', rectRadius: 12 },
            shadow: true,
            opacity: 0.12,
          },
        },
      },
    };

    const layoutMap = new Map<string, CalculatedNodeLayout>([
      [
        'root',
        {
          id: 'root',
          x: 0,
          y: 0,
          width: 120,
          height: 50,
          side: 'root',
          depth: 0,
          branchIndex: 0,
          bounds: { minX: 0, maxX: 120, minY: 0, maxY: 50 },
        },
      ],
      [
        'cld-arc',
        {
          id: 'cld-arc',
          x: 500,
          y: 600,
          width: 220,
          height: 80,
          side: 'right',
          depth: 1,
          branchIndex: 0,
          bounds: { minX: 500, maxX: 720, minY: 600, maxY: 680 },
        },
      ],
    ]);

    const { container } = render(
      <svg>
        <CanvasCloudsLayer mindMap={mindMap} theme={THEMES.default} layoutMap={layoutMap} />
      </svg>
    );

    const shadowPath = container.querySelector('path[mask="url(#cloud-shadow-mask-cld-arc)"]');
    expect(shadowPath).not.toBeNull();
    const svgTransform = shadowPath?.getAttribute('transform') || '';
    expect(svgTransform).toContain('translate(0 ');
    expect(svgTransform).toMatch(/translate\([^0]/);
    expect((shadowPath as HTMLElement).style.transform).toBe('');
  });
});
