import { describe, it, expect, beforeEach } from 'vitest';
import { useMindMapStore } from '../useMindMapStore';
import { BLANK_MAP } from '../../utils/sampleMaps';
import type { Connector } from '../../types/mindmap';

function resetStore() {
  localStorage.clear();
  useMindMapStore.setState({
    mindMap: structuredClone(BLANK_MAP),
    historyPast: [],
    historyFuture: [],
    selectedNodeId: 'root',
    editingNodeId: null,
    focusTarget: null,
    clipboard: null,
  });
}

function state() {
  return useMindMapStore.getState();
}

describe('useMindMapStore', () => {
  beforeEach(resetStore);

  it('inicia con BLANK_MAP y raíz seleccionada', () => {
    const s = state();
    expect(s.mindMap.rootId).toBe('root');
    expect(s.selectedNodeId).toBe('root');
    expect(s.historyPast).toEqual([]);
  });

  it('handleAddChild crea hijo con id nuevo, unfold y selección', () => {
    state().handleAddChild('root');
    const s = state();
    const root = s.mindMap.nodes['root'];
    expect(root.children.length).toBe(3);
    const newId = root.children[2];
    const child = s.mindMap.nodes[newId];
    expect(child.parentId).toBe('root');
    expect(child.text).toBe('Nueva Idea');
    expect(root.folded).toBe(false);
    expect(s.selectedNodeId).toBe(newId);
    expect(s.editingNodeId).toBe(newId);
  });

  it('handleAddChild en raíz balancea left/right', () => {
    // root tiene node-1 (right) y node-2 (left): 1-1 → toca 'right'
    state().handleAddChild('root');
    const s = state();
    const newId = s.mindMap.nodes['root'].children[2];
    expect(s.mindMap.nodes[newId].side).toBe('right');
  });

  it('handleAddSibling inserta tras el hermano y hereda side/shape', () => {
    state().handleAddSibling('node-1');
    const s = state();
    const root = s.mindMap.nodes['root'];
    expect(root.children.length).toBe(3);
    expect(root.children[1]).not.toBe('node-1');
    const sib = s.mindMap.nodes[root.children[1]];
    expect(sib.side).toBe('right');
    expect(sib.parentId).toBe('root');
  });

  it('handleAddSibling en raíz delega a hijo', () => {
    state().handleAddSibling('root');
    expect(state().mindMap.nodes['root'].children.length).toBe(3);
  });

  it('handleDeleteNode borra subárbol y selecciona al padre', () => {
    state().handleAddChild('node-1');
    const childId = state().mindMap.nodes['node-1'].children[0];
    state().handleDeleteNode('node-1');
    const s = state();
    expect(s.mindMap.nodes['node-1']).toBeUndefined();
    expect(s.mindMap.nodes[childId]).toBeUndefined();
    expect(s.mindMap.nodes['root'].children).not.toContain('node-1');
    expect(s.selectedNodeId).toBe('root');
  });

  it('handleDeleteNode veta la raíz', () => {
    state().handleDeleteNode('root');
    expect(state().mindMap.nodes['root']).toBeDefined();
    expect(state().historyPast.length).toBe(0);
  });

  it('handleToggleFold pliega y despliega solo con hijos', () => {
    state().handleToggleFold('root');
    expect(state().mindMap.nodes['root'].folded).toBe(true);
    state().handleToggleFold('root');
    expect(state().mindMap.nodes['root'].folded).toBe(false);
    // sin hijos no hace nada ni push
    const past = state().historyPast.length;
    state().handleToggleFold('node-1');
    expect(state().historyPast.length).toBe(past);
  });

  it('handleFoldAll/handleUnfoldAll (raíz excluida del fold)', () => {
    state().handleAddChild('node-1');
    state().handleFoldAll();
    const s = state();
    expect(s.mindMap.nodes['root'].folded).toBeFalsy();
    expect(s.mindMap.nodes['node-1'].folded).toBe(true);
    state().handleUnfoldAll();
    expect(state().mindMap.nodes['node-1'].folded).toBe(false);
  });

  it('handleReparentNode mueve y veta raíz y ciclos', () => {
    state().handleAddChild('node-1');
    const grand = state().mindMap.nodes['node-1'].children[0];
    // ciclo: node-1 dentro de su nieto → no-op
    state().handleReparentNode('node-1', grand);
    expect(state().mindMap.nodes['node-1'].parentId).toBe('root');
    // raíz no se mueve
    state().handleReparentNode('root', 'node-2');
    expect(state().mindMap.nodes['root'].parentId).toBeNull();
    // válido
    state().handleReparentNode(grand, 'node-2');
    const s = state();
    expect(s.mindMap.nodes[grand].parentId).toBe('node-2');
    expect(s.mindMap.nodes['node-1'].children).not.toContain(grand);
  });

  it('copy/paste clona con IDs nuevos y side del destino', () => {
    state().handleCopyNode('node-1');
    expect(state().clipboard?.isCut).toBe(false);
    state().handlePasteNode('node-2');
    const s = state();
    const dest = s.mindMap.nodes['node-2'];
    expect(dest.children.length).toBe(1);
    const cloneId = dest.children[0];
    expect(cloneId).not.toBe('node-1');
    expect(s.mindMap.nodes[cloneId].side).toBe('left');
    expect(s.selectedNodeId).toBe(cloneId);
  });

  it('cut copia al portapapeles y elimina el original', () => {
    state().handleCutNode('node-1');
    const s = state();
    expect(s.mindMap.nodes['node-1']).toBeUndefined();
    expect(s.clipboard?.node.id).toBe('node-1');
    expect(s.clipboard?.subNodes['node-1']).toBeDefined();
    state().handlePasteNode('root');
    expect(state().mindMap.nodes['root'].children.length).toBe(2);
  });

  it('undo/redo restauran y future se limpia al mutar', () => {
    state().handleAddChild('root');
    expect(state().mindMap.nodes['root'].children.length).toBe(3);
    state().handleUndo();
    expect(state().mindMap.nodes['root'].children.length).toBe(2);
    state().handleRedo();
    expect(state().mindMap.nodes['root'].children.length).toBe(3);
    state().handleUndo();
    state().updateNode('node-1', { text: 'cambio' });
    expect(state().historyFuture).toEqual([]);
  });

  it('pushHistory topa en 64 snapshots', () => {
    const s = state();
    for (let i = 0; i < 70; i++) s.pushHistory(s.mindMap);
    expect(state().historyPast.length).toBe(64);
  });

  it('updateNode fusiona sin tocar history si el nodo no existe', () => {
    state().updateNode('node-1', { text: 'Editado', bold: true });
    const n = state().mindMap.nodes['node-1'];
    expect(n.text).toBe('Editado');
    expect(n.bold).toBe(true);
    expect(n.side).toBe('right');
    const past = state().historyPast.length;
    state().updateNode('fantasma', { text: 'x' });
    expect(state().historyPast.length).toBe(past);
  });

  it('applyStyleToChildren propaga estilo y sombras sin tocar texto', () => {
    state().updateNode('root', {
      color: '#ff0000',
      shape: 'pill',
      textShadow: true,
      textShadowPreset: 'glow',
      imageShadow: true,
      nodeShadow: true,
      nodeShadowPreset: 'deep',
    });
    state().handleApplyStyleToChildren('root');
    const s = state();
    expect(s.mindMap.nodes['node-1'].color).toBe('#ff0000');
    expect(s.mindMap.nodes['node-1'].shape).toBe('pill');
    expect(s.mindMap.nodes['node-1'].textShadow).toBe(true);
    expect(s.mindMap.nodes['node-1'].textShadowPreset).toBe('glow');
    expect(s.mindMap.nodes['node-1'].imageShadow).toBe(true);
    expect(s.mindMap.nodes['node-1'].nodeShadow).toBe(true);
    expect(s.mindMap.nodes['node-1'].nodeShadowPreset).toBe('deep');
    expect(s.mindMap.nodes['node-1'].text).toBe('Rama Principal 1');
  });

  it('handleJumpToHistory salta de forma no destructiva a cualquier índice del timeline', () => {
    // Estado inicial: 2 nodos hijos
    // Paso 1: añadir hijo A
    state().handleAddChild('root');
    // Paso 2: añadir hijo B
    state().handleAddChild('root');
    // Paso 3: añadir hijo C
    state().handleAddChild('root');

    const s = state();
    expect(s.historyPast.length).toBe(3);
    expect(s.historyFuture.length).toBe(0);

    // Total snapshots = 3 past + 1 current = 4 (índices 0, 1, 2, 3)
    // Saltamos al índice 1 (tras el paso 1)
    state().handleJumpToHistory(1);
    const s1 = state();
    expect(s1.historyPast.length).toBe(1);
    expect(s1.historyFuture.length).toBe(2);

    // Saltamos al futuro (índice 3, el más reciente)
    state().handleJumpToHistory(3);
    const s3 = state();
    expect(s3.historyPast.length).toBe(3);
    expect(s3.historyFuture.length).toBe(0);

    // Saltos con índice fuera de rango o igual al actual no hacen nada
    state().handleJumpToHistory(99);
    expect(state().historyPast.length).toBe(3);
    state().handleJumpToHistory(3);
    expect(state().historyPast.length).toBe(3);
  });

  it('updateMapTheme y updateMapLayout actualizan el mapa y guardan historial', () => {
    state().updateMapLayout('top');
    expect(state().mindMap.layout).toBe('top');
    expect(state().historyPast.length).toBe(1);

    state().updateMapTheme('dark');
    expect(state().mindMap.themeId).toBe('dark');
    expect(state().historyPast.length).toBe(2);
  });

  it('updateMapEdgeStyle, updateMapEdgeWidth y updateMapEdgeDash limpian overrides en nodos', () => {
    // Añadimos override en root
    state().updateNode('root', { edgeStyle: 'linear', edgeWidth: 5, edgeBorderStyle: 'dashed' });
    expect(state().mindMap.nodes['root'].edgeStyle).toBe('linear');

    // Cambiamos globalmente la arista a corchete 45°
    state().updateMapEdgeStyle('bracket');
    expect(state().mindMap.edgeStyle).toBe('bracket');
    expect(state().mindMap.nodes['root'].edgeStyle).toBeUndefined();

    // Cambiamos ancho y dash global
    state().updateMapEdgeWidth(3);
    expect(state().mindMap.edgeWidth).toBe(3);
    expect(state().mindMap.nodes['root'].edgeWidth).toBeUndefined();

    state().updateMapEdgeDash('zigzag');
    expect(state().mindMap.edgeBorderStyle).toBe('zigzag');
    expect(state().mindMap.nodes['root'].edgeBorderStyle).toBeUndefined();
  });

  it('updateMapEdgeLineParams aplica ajustes globales y limpia solo los overrides equivalentes en nodos', () => {
    state().updateNode('root', {
      edgeSecondaryColor: '#ff0000',
      edgeBorderGap: 2,
      edgeDotShape: 'square',
      edgeWidth: 4,
    });

    state().updateMapEdgeLineParams({ edgeSecondaryColor: '#00ff88', edgeBorderGap: 8, edgeDotShape: 'diamond' });

    expect(state().mindMap.edgeSecondaryColor).toBe('#00ff88');
    expect(state().mindMap.edgeBorderGap).toBe(8);
    expect(state().mindMap.edgeDotShape).toBe('diamond');
    expect(state().mindMap.nodes['root'].edgeSecondaryColor).toBeUndefined();
    expect(state().mindMap.nodes['root'].edgeBorderGap).toBeUndefined();
    expect(state().mindMap.nodes['root'].edgeDotShape).toBeUndefined();
    expect(state().mindMap.nodes['root'].edgeWidth).toBe(4);

    state().updateMapEdgeLineParams({ edgeSecondaryColor: undefined });
    expect(state().mindMap.edgeSecondaryColor).toBeUndefined();
  });

  it('updateMapBackground y resetMapBackground modifican y restauran fondo', () => {
    state().updateMapBackground({ backgroundColor: '#123456', backgroundPattern: 'dots' });
    expect(state().mindMap.backgroundColor).toBe('#123456');
    expect(state().mindMap.backgroundPattern).toBe('dots');

    state().resetMapBackground();
    expect(state().mindMap.backgroundColor).toBeUndefined();
    expect(state().mindMap.backgroundPattern).toBeUndefined();
  });

  it('updateMapSpacing, deleteConnector y updateConnector operan correctamente', () => {
    state().updateMapSpacing(80, 25);
    expect(state().mindMap.horizontalGap).toBe(80);
    expect(state().mindMap.verticalGap).toBe(25);

    // Añadir conector ficticio
    const testConn: Connector = { id: 'conn-1', fromId: 'root', toId: 'c1', label: 'Test' };
    state().setMindMap((m) => ({ ...m, connectors: [testConn] }));
    expect(state().mindMap.connectors?.length).toBe(1);

    state().updateConnector('conn-1', { label: 'Updated' });
    expect(state().mindMap.connectors?.[0].label).toBe('Updated');

    state().deleteConnector('conn-1');
    expect(state().mindMap.connectors?.length).toBe(0);
  });

  it('handleCopySingleNode copia solo el nodo sin sus hijos', () => {
    // Crear un hijo dentro de node-1
    state().handleAddChild('node-1');
    expect(state().mindMap.nodes['node-1'].children.length).toBe(1);

    state().handleCopySingleNode('node-1');
    const clip = state().clipboard;
    expect(clip).not.toBeNull();
    expect(Object.keys(clip!.subNodes)).toEqual(['node-1']);
    expect(clip!.node.children).toEqual([]);

    state().handlePasteNode('node-2');
    const pastedId = state().selectedNodeId!;
    expect(state().mindMap.nodes[pastedId].text).toBe('Rama Principal 1');
    expect(state().mindMap.nodes[pastedId].children).toEqual([]);
    expect(state().mindMap.nodes['node-2'].children).toContain(pastedId);
  });

  it('handleCutSingleNode quita solo el nodo y promueve sus hijos al padre en la misma posición', () => {
    state().handleAddChild('node-1');
    const childId = state().mindMap.nodes['node-1'].children[0];
    state().updateNode(childId, { text: 'Nieto Promovido' });

    state().handleCutSingleNode('node-1');
    const s = state();
    expect(s.mindMap.nodes['node-1']).toBeUndefined();
    expect(s.mindMap.nodes[childId].parentId).toBe('root');
    expect(s.mindMap.nodes['root'].children).toEqual([childId, 'node-2']);
    expect(s.clipboard?.node.text).toBe('Rama Principal 1');
    expect(s.clipboard?.node.children).toEqual([]);
    expect(s.clipboard?.isCut).toBe(true);
  });

  it('handlePasteAsSibling pega el nodo clonado justo después del hermano seleccionado', () => {
    state().handleCopySingleNode('node-2');
    state().handlePasteAsSibling('node-1');
    const s = state();
    const pastedId = s.selectedNodeId!;
    expect(s.mindMap.nodes[pastedId].parentId).toBe('root');
    expect(s.mindMap.nodes[pastedId].text).toBe('Rama Principal 2');
    expect(s.mindMap.nodes['root'].children).toEqual(['node-1', pastedId, 'node-2']);
  });
});
