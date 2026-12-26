import { describe, it, expect, vi } from 'vitest';
import { downloadPptxPresentation } from '../presentationPptxExporter';
import { BLANK_MAP } from '../sampleMaps';
import type { MindMap } from '../../types/mindmap';
import PptxGenJS from 'pptxgenjs';

describe('presentationPptxExporter', () => {
  const sampleMap: MindMap = {
    ...BLANK_MAP,
    title: 'Estrategia Cloud PPTX',
    rootId: 'root',
    nodes: {
      root: {
        id: 'root',
        text: 'Nube Corporativa',
        parentId: null,
        children: ['b1'],
        note: 'Nota de apertura.',
      },
      b1: {
        id: 'b1',
        text: 'Microservicios',
        body: 'Arquitectura distribuida y escalable.',
        parentId: 'root',
        children: ['c1'],
        note: 'Detalle técnico.',
      },
      c1: {
        id: 'c1',
        text: 'Docker',
        parentId: 'b1',
        children: [],
      },
    },
  };

  it('downloadPptxPresentation genera diapositivas con PptxGenJS y llama a writeFile', async () => {
    const writeSpy = vi.spyOn(PptxGenJS.prototype, 'writeFile').mockResolvedValue('ok');

    await downloadPptxPresentation(sampleMap, {
      includeCover: true,
      includeNotes: true,
      aspectRatio: '16:9',
      authorName: 'Arquitecto de Soluciones',
    });

    expect(writeSpy).toHaveBeenCalledTimes(1);
    expect(writeSpy.mock.calls[0][0]).toEqual({ fileName: 'Estrategia_Cloud_PPTX.pptx' });
  });

  it('configura LAYOUT_WIDE para 16:9 y LAYOUT_4x3 para 4:3', async () => {
    let capturedLayout = '';
    vi.spyOn(PptxGenJS.prototype, 'addSlide').mockImplementation(function (this: any) {
      capturedLayout = this.layout;
      return {
        background: {},
        addShape: vi.fn(),
        addText: vi.fn(),
        addNotes: vi.fn(),
      } as any;
    });
    vi.spyOn(PptxGenJS.prototype, 'writeFile').mockResolvedValue('ok');

    await downloadPptxPresentation(sampleMap, { aspectRatio: '16:9' });
    expect(capturedLayout).toBe('LAYOUT_WIDE');

    await downloadPptxPresentation(sampleMap, { aspectRatio: '4:3' });
    expect(capturedLayout).toBe('LAYOUT_4x3');
  });
});
