import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  extractStructuredSlides,
  generateOdpBlob,
  downloadOdpPresentation,
  resolvePresentationTheme,
} from '../presentationOdpExporter';
import { BLANK_MAP } from '../sampleMaps';
import type { MindMap } from '../../types/mindmap';
import JSZip from 'jszip';

describe('presentationOdpExporter', () => {
  const sampleMap: MindMap = {
    ...BLANK_MAP,
    title: 'Estrategia de Transformación Digital',
    rootId: 'root',
    nodes: {
      root: {
        id: 'root',
        text: 'Transformación Digital',
        parentId: null,
        children: ['b1', 'b2'],
        note: 'Nota introductoria del expositor para el tema principal.',
      },
      b1: {
        id: 'b1',
        text: 'Infraestructura Cloud',
        body: 'Migración a arquitectura serverless y microservicios escalables.',
        parentId: 'root',
        children: ['c1', 'c2'],
        note: 'Destacar reducción del 30% en costos de servidores.',
      },
      c1: {
        id: 'c1',
        text: 'Kubernetes y Docker',
        parentId: 'b1',
        children: [],
      },
      c2: {
        id: 'c2',
        text: 'Bases de Datos Distribuidas',
        parentId: 'b1',
        children: [],
      },
      b2: {
        id: 'b2',
        text: 'Cultura Ágil',
        parentId: 'root',
        children: [],
        note: 'Mencionar capacitación del personal técnico.',
      },
    },
  };

  it('extractStructuredSlides extrae jerarquía de diapositivas con viñetas y notas', () => {
    const slides = extractStructuredSlides(sampleMap);
    expect(slides.length).toBeGreaterThanOrEqual(2);

    const rootSlide = slides[0];
    expect(rootSlide.title).toBe('Transformación Digital');
    expect(rootSlide.bullets).toContain('Infraestructura Cloud');
    expect(rootSlide.bullets).toContain('Cultura Ágil');
    expect(rootSlide.notes).toContain('Nota introductoria');

    const b1Slide = slides.find((s) => s.title === 'Infraestructura Cloud');
    expect(b1Slide).toBeDefined();
    expect(b1Slide?.body).toContain('Migración a arquitectura');
    expect(b1Slide?.bullets).toContain('Kubernetes y Docker');
    expect(b1Slide?.bullets).toContain('Bases de Datos Distribuidas');
    expect(b1Slide?.notes).toContain('reducción del 30%');
  });

  it('generateOdpBlob crea un archivo ZIP ODF válido con mimetype, manifest y content.xml', async () => {
    const blob = await generateOdpBlob(sampleMap, {
      includeCover: true,
      includeNotes: true,
      aspectRatio: '16:9',
      authorName: 'Equipo Arquitectura',
    });

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/vnd.oasis.opendocument.presentation');
    expect(blob.size).toBeGreaterThan(500);

    // Unpack ZIP to verify ODF specification structure
    const zip = await JSZip.loadAsync(blob);
    expect(zip.file('mimetype')).toBeDefined();
    expect(zip.file('META-INF/manifest.xml')).toBeDefined();
    expect(zip.file('styles.xml')).toBeDefined();
    expect(zip.file('content.xml')).toBeDefined();

    const mimetypeContent = await zip.file('mimetype')!.async('string');
    expect(mimetypeContent).toBe('application/vnd.oasis.opendocument.presentation');

    const contentXml = await zip.file('content.xml')!.async('string');
    expect(contentXml).toContain('Estrategia de Transformación Digital');
    expect(contentXml).toContain('Infraestructura Cloud');
    expect(contentXml).toContain('Kubernetes y Docker');
    expect(contentXml).toContain('Notas del Orador');
    expect(contentXml).toContain('Equipo Arquitectura');
  });

  it('resolvePresentationTheme resuelve paleta oscura idéntica al visor por defecto y clara opcional', () => {
    const darkTheme = resolvePresentationTheme(sampleMap);
    expect(darkTheme.isDark).toBe(true);
    expect(darkTheme.bgColor).toBe('#0b132b');
    expect(darkTheme.cardBgColor).toBe('#16223f');
    expect(darkTheme.cardBorderColor).toBe('#273860');
    expect(darkTheme.accentColor).toBe('#38bdf8');

    const lightTheme = resolvePresentationTheme(sampleMap, { useDarkTheme: false });
    expect(lightTheme.isDark).toBe(false);
    expect(lightTheme.bgColor).toBe('#f8fafc');
    expect(lightTheme.cardBgColor).toBe('#ffffff');
  });

  it('generateOdpBlob genera estilos CardBg con bordes redondeados para la cuadrícula 2x3', async () => {
    const blob = await generateOdpBlob(sampleMap, {
      useDarkTheme: true,
      includeCover: false,
    });

    const zip = await JSZip.loadAsync(blob);
    const contentXml = await zip.file('content.xml')!.async('string');

    // Debe incluir estilos de fondo oscuro, tarjetas y frames de texto transparentes
    expect(contentXml).toContain('SlideBg');
    expect(contentXml).toContain('CardBg');
    expect(contentXml).toContain('TransparentFrame');
    expect(contentXml).toContain('draw:corner-radius="0.35cm"');
    // Verifica que los rectángulos sean independientes y el texto esté en frames con draw:text-box
    expect(contentXml).toContain('<draw:frame draw:style-name="TransparentFrame"');
    expect(contentXml).toContain('<text:p text:style-name="CardTitle">');
  });

  it('downloadOdpPresentation crea y descarga el archivo .odp', async () => {
    const appendSpy = vi.spyOn(document.body, 'appendChild');
    const removeSpy = vi.spyOn(document.body, 'removeChild');

    await downloadOdpPresentation(sampleMap);

    expect(appendSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
  });
});
