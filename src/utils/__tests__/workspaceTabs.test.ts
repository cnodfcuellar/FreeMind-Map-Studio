import { describe, it, expect, beforeEach } from 'vitest';
import { useMindMapStore } from '../../hooks/useMindMapStore';
import type { MindMap } from '../../types/mindmap';

const createMap = (id: string, title: string): MindMap => ({
  id,
  title,
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes: {
    root: { id: 'root', text: title, parentId: null, children: [] },
  },
});

describe('workspaceTabs & Split view (v3.5 #16)', () => {
  beforeEach(() => {
    const mapA = createMap('map-a', 'Mapa A');
    useMindMapStore.setState({
      mindMap: mapA,
      openTabs: [{ id: 'tab-a', mapId: 'map-a', title: 'Mapa A', map: mapA }],
      activeTabId: 'tab-a',
      isSplitView: false,
      splitRatio: 0.5,
      secondaryTabId: null,
      historyPast: [],
      historyFuture: [],
    });
  });

  it('abre mapas en nuevas pestañas, cambia entre ellas y sincroniza ediciones', () => {
    const mapB = createMap('map-b', 'Mapa B');
    useMindMapStore.getState().openMapInNewTab(mapB);

    let s = useMindMapStore.getState();
    expect(s.openTabs).toHaveLength(2);
    expect(s.mindMap.id).toBe('map-b');

    // Modificar mapa activo y volver al primero
    s.setMindMap((prev) => ({ ...prev, title: 'Mapa B Editado' }));
    useMindMapStore.getState().switchTab('tab-a');

    s = useMindMapStore.getState();
    expect(s.mindMap.id).toBe('map-a');
    expect(s.openTabs.find((t) => t.mapId === 'map-b')?.title).toBe('Mapa B Editado');
  });

  it('alterna Split view y protege el cierre de la última pestaña', () => {
    const mapB = createMap('map-b', 'Mapa B');
    useMindMapStore.getState().openMapInNewTab(mapB);
    useMindMapStore.getState().toggleSplitView();

    let s = useMindMapStore.getState();
    expect(s.isSplitView).toBe(true);
    expect(s.secondaryTabId).toBeTruthy();

    s.setSplitRatio(0.95);
    expect(useMindMapStore.getState().splitRatio).toBe(0.75);

    const activeId = useMindMapStore.getState().activeTabId;
    useMindMapStore.getState().closeTab(activeId);
    expect(useMindMapStore.getState().openTabs).toHaveLength(1);

    // No permite cerrar la última pestaña restante
    const remainingId = useMindMapStore.getState().activeTabId;
    useMindMapStore.getState().closeTab(remainingId);
    expect(useMindMapStore.getState().openTabs).toHaveLength(1);
  });
});
