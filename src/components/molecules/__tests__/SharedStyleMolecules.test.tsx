import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PatternControls } from '../PatternControls';
import { BorderStyleControls } from '../BorderStyleControls';
import { GradientControls } from '../GradientControls';
import { ImageBackgroundControls } from '../ImageBackgroundControls';
import { CloudQualitiesControl } from '../CloudQualitiesControl';
import { SvgPatternDef } from '../SvgPatternDef';
import { BubbleTailControl } from '../BubbleTailControl';

describe('SharedStyleMolecules', () => {
  it('PatternControls renderiza los 8 patrones y dispara callbacks', () => {
    const onPattern = vi.fn();
    const onSize = vi.fn();
    const onOpacity = vi.fn();

    render(
      <PatternControls
        pattern="dots"
        baseColor="#ffffff"
        patternColor="#475569"
        patternSize={16}
        patternOpacity={0.4}
        onChangePattern={onPattern}
        onChangeBaseColor={vi.fn()}
        onChangePatternColor={vi.fn()}
        onChangePatternSize={onSize}
        onChangePatternOpacity={onOpacity}
      />
    );

    fireEvent.click(screen.getByText('Isométrico'));
    expect(onPattern).toHaveBeenCalledWith('isometric');
    expect(screen.getByText('Color del Fondo Base')).toBeDefined();
    expect(screen.getByText('Opacidad del trazo')).toBeDefined();
  });

  it('BorderStyleControls muestra controles de Doble (Separación e Interior/Exterior)', () => {
    const onChange = vi.fn();
    render(
      <BorderStyleControls
        values={{
          borderStyle: 'double',
          borderGap: 3.5,
          borderColorInner: '#ffffff',
          borderColorOuter: '#dc2626',
          borderWidth: 2,
        }}
        onChange={onChange}
      />
    );

    expect(screen.getByText('Separación')).toBeDefined();
    expect(screen.getByText('Color Línea Interior')).toBeDefined();
    expect(screen.getByText('Color Línea Exterior')).toBeDefined();

    fireEvent.click(screen.getByText('Ondulado'));
    expect(onChange).toHaveBeenCalledWith({ borderStyle: 'wavy', borderDash: 'wavy' });
  });

  it('GradientControls cambia dirección de degradado', () => {
    const onDir = vi.fn();
    render(
      <GradientControls
        color1="#3b82f6"
        color2="#1d4ed8"
        direction="to-r"
        onChangeColor1={vi.fn()}
        onChangeColor2={vi.fn()}
        onChangeDirection={onDir}
      />
    );

    fireEvent.click(screen.getByText('Radial'));
    expect(onDir).toHaveBeenCalledWith('radial');
  });

  it('ImageBackgroundControls permite cambiar URL y modo de ajuste', () => {
    const onUrl = vi.fn();
    const onMode = vi.fn();
    render(
      <ImageBackgroundControls
        imageUrl="https://example.com/a.png"
        imageMode="cover"
        onChangeUrl={onUrl}
        onUploadDataUrl={vi.fn()}
        onChangeMode={onMode}
      />
    );

    expect(screen.getByAltText('Fondo')).toBeDefined();
    fireEvent.click(screen.getByText('Mosaico'));
    expect(onMode).toHaveBeenCalledWith('tile');
    fireEvent.click(screen.getByTitle('Eliminar imagen de fondo'));
    expect(onUrl).toHaveBeenCalledWith(undefined);
  });

  it('CloudQualitiesControl alterna envolvente Caja/Hull, estilo y Variar', () => {
    const onUpdate = vi.fn();
    render(
      <CloudQualitiesControl
        cloud={{
          enabled: true,
          color: '#3b82f6',
          shape: 'cloud-scallop',
          cloudFit: 'box',
          cloudStyle: 'organic',
          cloudSeed: 10,
        }}
        onUpdateCloud={onUpdate}
      />
    );

    fireEvent.click(screen.getByText('Ceñida a nodos'));
    expect(onUpdate).toHaveBeenCalledWith({ cloudFit: 'hull' });

    fireEvent.click(screen.getByText('Variar'));
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ cloudSeed: expect.any(Number) }));
  });

  it('SvgPatternDef genera la malla isométrica con 4 líneas (verticales + ±30°)', () => {
    const { container } = render(
      <svg>
        <defs>
          <SvgPatternDef id="pat-iso" pattern="isometric" size={16} color="#000" opacity={0.5} />
        </defs>
      </svg>
    );
    const pat = container.querySelector('#pat-iso');
    expect(pat).not.toBeNull();
    expect(pat!.querySelectorAll('line').length).toBe(4);
  });

  it('BubbleTailControl usa iconos vectoriales SVG (sin emoji 🎯) y dispara callbacks', () => {
    const onUpdateNode = vi.fn();
    const { container } = render(
      <BubbleTailControl
        node={{
          id: 'n1',
          text: 'Burbuja',
          parentId: 'root',
          children: [],
          shape: 'bubble',
        }}
        onUpdateNode={onUpdateNode}
      />
    );

    expect(container.textContent).not.toContain('🎯');
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(9);

    fireEvent.click(screen.getByText('Abajo'));
    expect(onUpdateNode).toHaveBeenCalledWith('n1', { tailSide: 'bottom' });

    fireEvent.click(screen.getByText('Pensar'));
    expect(onUpdateNode).toHaveBeenCalledWith('n1', {
      tailLength: 36,
      tailWidth: 22,
      tailStyle: 'thought',
    });
  });
});
