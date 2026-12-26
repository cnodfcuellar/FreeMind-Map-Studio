import { describe, it, expect, vi } from 'vitest';
import {
  isVideoExportSupported,
  renderSlideToCanvas,
  downloadRecordedVideo,
} from '../presentationVideoRecorder';
import { StructuredSlideData } from '../presentationOdpExporter';

describe('presentationVideoRecorder', () => {
  it('isVideoExportSupported devuelve boolean seguro', () => {
    const supported = isVideoExportSupported();
    expect(typeof supported).toBe('boolean');
  });

  it('renderSlideToCanvas dibuja título, viñetas y pie de diapositiva', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      measureText: vi.fn().mockReturnValue({ width: 50 }),
    } as unknown as CanvasRenderingContext2D;

    const sampleSlide: StructuredSlideData = {
      id: 's1',
      type: 'content',
      title: 'Diapositiva de Prueba',
      body: 'Descripción de la diapositiva.',
      bullets: ['Viñeta 1', 'Viñeta 2'],
      depth: 1,
    };

    renderSlideToCanvas(mockCtx, sampleSlide, 0, 5, 'Mapa de Prueba', '#2563eb');

    expect(mockCtx.fillRect).toHaveBeenCalled();
    expect(mockCtx.fillText).toHaveBeenCalledWith('Diapositiva de Prueba', expect.any(Number), expect.any(Number));
    expect(mockCtx.fillText).toHaveBeenCalledWith('🔹 Viñeta 1', expect.any(Number), expect.any(Number));
    expect(mockCtx.fillText).toHaveBeenCalledWith('🔹 Viñeta 2', expect.any(Number), expect.any(Number));
    expect(mockCtx.fillText).toHaveBeenCalledWith('1 / 5', expect.any(Number), expect.any(Number));
  });

  it('renderSlideToCanvas dibuja tarjetas en cuadrícula para diapositiva tipo subtopics', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      measureText: vi.fn().mockReturnValue({ width: 50 }),
    } as unknown as CanvasRenderingContext2D;

    const subtopicsSlide: StructuredSlideData = {
      id: 'subtopics-1',
      type: 'subtopics',
      title: 'AI Agentic Architecture 2026',
      bullets: [],
      depth: 0,
      pageIndex: 0,
      totalPages: 1,
      totalChildrenCount: 6,
      cards: [
        { id: 'c1', title: 'Modelos & Enrutamiento', body: 'Selección dinámica' },
        { id: 'c2', title: 'Multi-Agent System', body: 'Orquestación de agentes' },
        { id: 'c3', title: 'RAG Híbrido Avanzado', body: 'Recuperación densa + dispersa' },
      ],
    };

    renderSlideToCanvas(mockCtx, subtopicsSlide, 0, 3, 'AI Map', '#38bdf8');

    expect(mockCtx.fillRect).toHaveBeenCalled();
    expect(mockCtx.roundRect).toHaveBeenCalled();
    expect(mockCtx.fillText).toHaveBeenCalledWith('AI Agentic Architecture 2026', expect.any(Number), expect.any(Number), expect.any(Number));
    expect(mockCtx.fillText).toHaveBeenCalledWith(expect.stringContaining('Modelos & Enrutamiento'), expect.any(Number), expect.any(Number));
  });

  it('downloadRecordedVideo crea y descarga el blob de video', () => {
    const appendSpy = vi.spyOn(document.body, 'appendChild');
    const removeSpy = vi.spyOn(document.body, 'removeChild');

    const dummyBlob = new Blob(['video data'], { type: 'video/webm' });
    downloadRecordedVideo(dummyBlob, 'test_video.webm');

    expect(appendSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
  });
});
