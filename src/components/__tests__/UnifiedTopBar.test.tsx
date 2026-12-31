import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UnifiedTopBar } from '../UnifiedTopBar';
import { BLANK_MAP } from '../../utils/sampleMaps';
import { THEMES } from '../../utils/themes';

const baseProps = {
  mindMap: structuredClone(BLANK_MAP),
  selectedNode: null,
  canUndo: false,
  canRedo: false,
  isFilterBarOpen: false,
  isToolPanelOpen: false,
  onTitleChange: vi.fn(),
  onNewMap: vi.fn(),
  onOpenTemplates: vi.fn(),
  onOpenSavedMaps: vi.fn(),
  onSaveMap: vi.fn(),
  onOpenImportModal: vi.fn(),
  onUndo: vi.fn(),
  onRedo: vi.fn(),
  onAddChild: vi.fn(),
  onAddSibling: vi.fn(),
  onDeleteNode: vi.fn(),
  onFoldAll: vi.fn(),
  onUnfoldAll: vi.fn(),
  onOpenConnectorModal: vi.fn(),
  onToggleCloud: vi.fn(),
  onToggleFilterBar: vi.fn(),
  onToggleOutline: vi.fn(),
  onToggleToolPanel: vi.fn(),
  onToggleFullscreen: vi.fn(),
  onOpenShortcuts: vi.fn(),
  onStartPresentation: vi.fn(),
  onOpenExportModal: vi.fn(),
};

describe('UnifiedTopBar', () => {
  it('renderiza la barra única sin los botones Esquema ni Propiedades fuera del menú', () => {
    render(
      <UnifiedTopBar
        {...baseProps}
        onOpenCommandPalette={vi.fn()}
        onAutoArrange={vi.fn()}
        onToggleGlobalVisibility={vi.fn()}
        uiTheme="sepia"
        onCycleTheme={vi.fn()}
      />
    );

    expect(screen.getByText('Menú')).toBeDefined();
    expect(screen.getByText(baseProps.mindMap.title)).toBeDefined();
    expect(screen.getByText('Hijo')).toBeDefined();
    expect(screen.queryByText('Hermano')).toBeNull();
    expect(screen.getByTitle(/Más tipos de nodo/)).toBeDefined();
    expect(screen.getByText('Auto-ordenar')).toBeDefined();
    expect(screen.getByText('Vista')).toBeDefined();
    expect(screen.getByText('Presentar')).toBeDefined();
    expect(screen.getByText('Exportar')).toBeDefined();

    // No deben existir en la barra superior principal
    expect(screen.queryByText('Esquema')).toBeNull();
    expect(screen.queryByText('Propiedades')).toBeNull();
  });

  it('el botón split + Hijo | ▾ despliega Hijo, Hermano y Nodo Flotante', () => {
    const onAddChild = vi.fn();
    const onAddSibling = vi.fn();
    const onAddFreeNode = vi.fn();

    render(
      <UnifiedTopBar
        {...baseProps}
        onAddChild={onAddChild}
        onAddSibling={onAddSibling}
        onAddFreeNode={onAddFreeNode}
      />
    );

    const dropdown = screen.getByTitle(/Más tipos de nodo/);
    fireEvent.click(dropdown);
    fireEvent.click(screen.getByText('Nodo Hijo'));
    expect(onAddChild).toHaveBeenCalledTimes(1);

    fireEvent.click(dropdown);
    fireEvent.click(screen.getByText('Nodo Hermano'));
    expect(onAddSibling).toHaveBeenCalledTimes(1);

    fireEvent.click(dropdown);
    fireEvent.click(screen.getByText('Nodo Flotante (Post-it)'));
    expect(onAddFreeNode).toHaveBeenCalledTimes(1);
  });

  it('el desplegable Menú expone 100% Offline, Archivo, los 8 temas reales de THEMES y paneles', () => {
    const onChangeTheme = vi.fn();
    const onNewMap = vi.fn();
    const onToggleToolPanel = vi.fn();
    const onToggleOutline = vi.fn();

    render(
      <UnifiedTopBar
        {...baseProps}
        onNewMap={onNewMap}
        onChangeTheme={onChangeTheme}
        onToggleToolPanel={onToggleToolPanel}
        onToggleOutline={onToggleOutline}
      />
    );

    fireEvent.click(screen.getByText('Menú'));
    expect(screen.getByText('100% Offline')).toBeDefined();
    expect(screen.getByText('Archivo')).toBeDefined();
    expect(screen.getByText('Ver y Paneles')).toBeDefined();
    expect(screen.getByText('Insertar y Formato')).toBeDefined();
    expect(screen.getByText('Ramas y Ayuda')).toBeDefined();
    expect(screen.getByText('Nuevo Mapa')).toBeDefined();
    expect(screen.getByText('Guardar Ahora')).toBeDefined();
    expect(screen.getByText('Panel de Esquema')).toBeDefined();
    expect(screen.getByText('Panel de Propiedades')).toBeDefined();
    expect(screen.getByText('Desplegar todo')).toBeDefined();
    expect(screen.getByText('Plegar todo')).toBeDefined();

    // Submenú dinámico de los 8 temas
    const totalThemes = Object.keys(THEMES).length;
    fireEvent.click(screen.getByText(`Temas del Mapa (${totalThemes})`));
    for (const theme of Object.values(THEMES)) {
      expect(screen.getByText(theme.name)).toBeDefined();
    }

    fireEvent.click(screen.getByText(THEMES.forest.name));
    expect(onChangeTheme).toHaveBeenCalledWith('forest');
  });

  it('en el mega-menú expone los 4 botones compactos de plegado cuando hay callbacks de nivel', () => {
    const onUnfoldAll = vi.fn();
    const onFoldAll = vi.fn();
    const onUnfoldOneLevel = vi.fn();
    const onFoldOneLevel = vi.fn();

    render(
      <UnifiedTopBar
        {...baseProps}
        onUnfoldAll={onUnfoldAll}
        onFoldAll={onFoldAll}
        onUnfoldOneLevel={onUnfoldOneLevel}
        onFoldOneLevel={onFoldOneLevel}
      />
    );

    fireEvent.click(screen.getByText('Menú'));
    fireEvent.click(screen.getByRole('button', { name: 'Desplegar todo' }));
    expect(onUnfoldAll).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Menú'));
    fireEvent.click(screen.getByRole('button', { name: 'Plegar todo' }));
    expect(onFoldAll).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Menú'));
    fireEvent.click(screen.getByTitle('Desplegar +1 Nivel'));
    expect(onUnfoldOneLevel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Menú'));
    fireEvent.click(screen.getByTitle('Plegar −1 Nivel'));
    expect(onFoldOneLevel).toHaveBeenCalledTimes(1);
  });

  it('Exportar abre el menú unificado con las 5 opciones y dispara cada callback', () => {
    const onOpenExportModal = vi.fn();
    const onOpenPdfModal = vi.fn();
    const onOpenImageModal = vi.fn();
    const onOpenPresentationExportModal = vi.fn();

    render(
      <UnifiedTopBar
        {...baseProps}
        onOpenExportModal={onOpenExportModal}
        onOpenPdfModal={onOpenPdfModal}
        onOpenImageModal={onOpenImageModal}
        onOpenPresentationExportModal={onOpenPresentationExportModal}
      />
    );

    const trigger = screen.getByTitle(/Exportar mapa/);
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('PDF Vectorial (Póster)'));
    expect(onOpenPdfModal).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Imagen HD (PNG / JPG)'));
    expect(onOpenImageModal).toHaveBeenLastCalledWith('image');

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Esquema (Markdown / OPML)'));
    expect(onOpenImageModal).toHaveBeenLastCalledWith('outline');

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Mapa Interactivo (.mm / HTML)'));
    expect(onOpenExportModal).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Diapositivas y Video (ODF / PPTX)'));
    expect(onOpenPresentationExportModal).toHaveBeenCalledTimes(1);
  });

  it('Vista alterna hideAllBodies y muestra estado Visible/Oculto', () => {
    const onToggleGlobalVisibility = vi.fn();
    const map = structuredClone(BLANK_MAP);
    map.hideAllImages = true;

    render(
      <UnifiedTopBar
        {...baseProps}
        mindMap={map}
        onToggleGlobalVisibility={onToggleGlobalVisibility}
      />
    );

    fireEvent.click(screen.getByTitle(/Visibilidad de elementos/));
    expect(screen.getByText('Oculto')).toBeDefined();
    expect(screen.getAllByText('Visible').length).toBe(5);
    fireEvent.click(screen.getByText('Cuerpos / Explicación'));
    expect(onToggleGlobalVisibility).toHaveBeenCalledWith('hideAllBodies');
  });

  it('permite editar el título del mapa con doble clic y Enter', () => {
    const onTitleChange = vi.fn();
    render(<UnifiedTopBar {...baseProps} onTitleChange={onTitleChange} />);

    fireEvent.doubleClick(screen.getByText(baseProps.mindMap.title));
    const input = screen.getByDisplayValue(baseProps.mindMap.title);
    fireEvent.change(input, { target: { value: 'Nuevo Título' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onTitleChange).toHaveBeenCalledWith('Nuevo Título');
  });

  it('el botón de tema de interfaz dispara onCycleTheme', () => {
    const onCycleTheme = vi.fn();
    render(<UnifiedTopBar {...baseProps} uiTheme="sepia" onCycleTheme={onCycleTheme} />);

    fireEvent.click(screen.getByTitle(/Tema de interfaz: sepia/));
    expect(onCycleTheme).toHaveBeenCalledTimes(1);
  });
});
