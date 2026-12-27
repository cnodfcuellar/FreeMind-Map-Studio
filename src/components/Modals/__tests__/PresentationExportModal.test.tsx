import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PresentationExportModal } from '../PresentationExportModal';
import { BLANK_MAP } from '../../../utils/sampleMaps';
import * as odpExporter from '../../../utils/presentationOdpExporter';

describe('PresentationExportModal', () => {
  const sampleMap = {
    ...BLANK_MAP,
    title: 'Mapa Presentación Test',
    rootId: 'root',
    nodes: {
      root: {
        id: 'root',
        text: 'Estrategia General',
        parentId: null,
        children: ['n1'],
        note: 'Nota para el expositor.',
      },
      n1: {
        id: 'n1',
        text: 'Fase de Lanzamiento',
        body: 'Detalle de la fase de lanzamiento.',
        parentId: 'root',
        children: [],
      },
    },
  };

  const defaultProps = {
    mindMap: sampleMap,
    isOpen: true,
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no renderiza nada cuando isOpen es false', () => {
    const { container } = render(<PresentationExportModal {...defaultProps} isOpen={false} />);
    expect(container.textContent).toBe('');
  });

  it('renderiza título, pestañas y selecciona ODF (.odp) como preferido por defecto', () => {
    render(<PresentationExportModal {...defaultProps} />);

    expect(screen.getByText('Exportar Presentación Multi-Formato')).toBeDefined();
    expect(screen.getByText('LibreOffice / OpenOffice ODF (.odp)')).toBeDefined();
    expect(screen.getByText('Preferido')).toBeDefined();
    expect(screen.getByText('Descargar LibreOffice ODF (.odp)')).toBeDefined();
  });

  it('permite cambiar a la pestaña de Video Cinemático y muestra advertencia sin audio', () => {
    render(<PresentationExportModal {...defaultProps} />);

    const videoTab = screen.getByText('Video Cinemático (.mp4 / .webm)').closest('button') as HTMLElement;
    fireEvent.click(videoTab);

    expect(screen.getByText('Grabación Visual Pura (Sin Audio)')).toBeDefined();
    expect(screen.getByText('Formato de Archivo de Video')).toBeDefined();
    expect(screen.getByText(/Grabar y Descargar Video \(\.(mp4|webm)\)/)).toBeDefined();
  });

  it('permite alternar entre formato ODP y PPTX', () => {
    render(<PresentationExportModal {...defaultProps} />);

    const pptxBtn = screen.getByText('Microsoft PowerPoint (.pptx)').closest('button') as HTMLElement;
    fireEvent.click(pptxBtn);

    expect(screen.getByText('Descargar PowerPoint (.pptx)')).toBeDefined();

    const odpBtn = screen.getByText('LibreOffice / OpenOffice ODF (.odp)').closest('button') as HTMLElement;
    fireEvent.click(odpBtn);

    expect(screen.getByText('Descargar LibreOffice ODF (.odp)')).toBeDefined();
  });

  it('ejecuta downloadOdpPresentation al hacer clic en el botón de descarga', async () => {
    const downloadSpy = vi.spyOn(odpExporter, 'downloadOdpPresentation').mockResolvedValue();
    render(<PresentationExportModal {...defaultProps} />);

    const downloadBtn = screen.getByText('Descargar LibreOffice ODF (.odp)').closest('button') as HTMLElement;
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('muestra el origen exacto del modo activo y la opción Tema del mapa', () => {
    render(
      <PresentationExportModal
        {...defaultProps}
        sourceMode="dynamic"
        dynamicSlides={[
          {
            id: 'f1',
            order: 1,
            title: 'Marco Inicial',
            type: 'node',
            nodeId: 'root',
            bounds: { x: 0, y: 0, width: 300, height: 200 },
          },
        ]}
      />
    );

    expect(screen.getByText(/Origen: Presentación Dinámica \(1 marco\)/i)).toBeDefined();
    expect(screen.getByText('Tema del mapa')).toBeDefined();
  });
});
