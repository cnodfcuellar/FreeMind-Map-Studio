# Capítulo 2 — Nodos, Esquema e Historial

Este capítulo documenta con precisión el ciclo de vida completo de un nodo dentro de FreeMind Map Studio, los controles directos sobre el lienzo y en el menú contextual, el Panel de Esquema (`OutlineView`), la Paleta de Comandos (`Ctrl+K` / `⌘K`) y la Línea de Tiempo del Historial de **64 niveles** (`Ctrl+Shift+H`).

---

## 2.1. Ciclo de vida del nodo y motor de estado (`useMindMapStore`)

Todo el estado operativo del mapa reside en el store de Zustand `useMindMapStore` (`src/hooks/useMindMapStore.ts`), que persiste cada mutación en `localStorage` mediante `saveCurrentMap` y mantiene una pila de historial inmutable.

### Estado base y paneles administrados

| Clave de estado | Valor inicial | Propósito exacto |
| --- | --- | --- |
| `mindMap` | `loadCurrentMap()` | Mapa mental activo con `nodes`, `rootId`, `connectors`, `themeId`, `layout` y propiedades globales |
| `historyPast` | `[]` | Pila de instantáneas anteriores (hasta `MAX_HISTORY_STEPS = 64`) |
| `historyFuture` | `[]` | Pila de instantáneas deshechas disponibles para rehacer |
| `selectedNodeId` | `initialMap.rootId` | Identificador del nodo actualmente seleccionado |
| `editingNodeId` | `null` | Identificador del nodo que tiene abierto el `<textarea>` de edición inline en el lienzo |
| `focusTarget` | `null` | Objeto `{ nodeId, timestamp }` usado para centrar la cámara en un nodo concreto |
| `isOutlineOpen` | `false` | Visibilidad del Panel de Esquema lateral izquierdo (`Alt+O`) |
| `isOutlineFullscreen` | `false` | Estado maximizado del Panel de Esquema |
| `isPresentationMode` | `false` | Estado de presentación dinámica sobre el lienzo (`F5`) |
| `isToolPanelOpen` | `true` | Visibilidad del panel derecho de propiedades y formato (`Alt+P`) |
| `isFilterBarOpen` | `false` | Visibilidad de la barra de búsqueda y filtros (`Ctrl+F`) |
| `filterOptions` | `{ query: '', showAncestors: true, showDescendants: true }` | Criterios activos del filtro del lienzo |
| `clipboard` | `null` | Objeto `{ node, subNodes, isCut }` para copiar, cortar y pegar nodos o ramas |

### Operaciones CRUD y mutaciones estructurales

| Acción del store | Regla exacta y comportamiento interno |
| --- | --- |
| `updateNode(nodeId, updates)` | Comprueba que `mindMap.nodes[nodeId]` exista; guarda instantánea en `pushHistory`, actualiza `updatedAt: Date.now()`, fusiona `{ ...existing, ...updates }` y persiste con `saveCurrentMap`. |
| `handleAddChild(parentId?)` | Toma `parentId \|\| selectedNodeId \|\| mindMap.rootId`. Si el padre es la raíz, equilibra el lado automáticamente: `rightCount <= leftCount ? 'right' : 'left'`. Si no es raíz, hereda `targetParent.side`. Crea el nodo con `id: node-${Date.now()}`, `text: 'Nueva Idea'`, `children: []` y `shape: 'bubble'`. Despliega al padre (`folded: false`), añade el hijo al final, lo selecciona (`selectedNodeId: newId`), activa edición inline (`editingNodeId: newId`) y persiste. |
| `handleAddSibling(siblingId?)` | Si no hay `siblingId` o coincide con `mindMap.rootId`, delega a `handleAddChild(mindMap.rootId)`. En nodos no raíz, crea un nuevo nodo con `text: 'Nueva Idea'`, mismo `side` y `shape: siblingNode.shape \|\| 'bubble'`, y lo inserta justo después del hermano con `splice(siblingIndex + 1, 0, newId)`. Selecciona y abre edición inline sobre el nuevo nodo. |
| `handleDeleteNode(nodeIdToDelete?)` | **Protección de raíz**: aborta si `!targetId \|\| targetId === mindMap.rootId` o si carece de `parentId`. Recolecta recursivamente el nodo y toda su descendencia en `idsToDelete: Set<string>`, borra todas esas entradas de `nodes`, elimina `targetId` de `parentNode.children`, filtra los conectores huérfanos (`!idsToDelete.has(c.fromId) && !idsToDelete.has(c.toId)`), selecciona `parentNode.id` y persiste. |
| `handleToggleFold(nodeId?)` | Solo actúa si el nodo existe y tiene al menos un hijo (`node.children.length > 0`). Llama a `updateNode(targetId, { folded: !node.folded })`. |
| `handleFoldAll()` | Registra en historial y asigna `folded: true` a todo nodo distinto de la raíz que tenga `children.length > 0`. |
| `handleUnfoldAll()` | Registra en historial y asigna `folded: false` a todos los nodos del mapa. |
| `handleReparentNode(draggedId, targetParentId)` | **Doble protección**: aborta si `draggedId === targetParentId`, si `draggedId === mindMap.rootId`, o si el destino es descendiente del nodo arrastrado mediante la guardia anti-ciclos recursiva `isDescendant(draggedId, targetParentId)`. Retira `draggedId` de `oldParent.children`, lo añade al final de `targetParent.children`, actualiza `parentId: targetParent.id` y ajusta `side`: si el nuevo padre es la raíz conserva `draggedNode.side \|\| 'right'`; en caso contrario hereda `targetParent.side`. |

### Portapapeles: copiar, cortar y pegar con clonación de nuevos IDs

| Acción | Alcance | Protección raíz | Detalle exacto de clonación / mutación |
| --- | --- | --- | --- |
| `handleCopyNode(nodeId?)` | Nodo + subrama completa | Permitido en raíz | Recolecta recursivamente cada nodo descendiente en `subNodes` (copias superficiales `{ ...n }`). Guarda `isCut: false`. |
| `handleCopySingleNode(nodeId?)` | Solo el nodo | Permitido en raíz | Guarda `{ ...node, children: [] }` en `node` y `subNodes: { [targetId]: singleNode }`, con `isCut: false`. |
| `handleCutNode(nodeId?)` | Nodo + subrama completa | **Bloqueado en raíz** | Invoca `handleCopyNode(targetId)` seguido de `handleDeleteNode(targetId)`. Nota técnica: al reutilizar `handleCopyNode`, `clipboard.isCut` queda en `false`. |
| `handleCutSingleNode(nodeId?)` | Solo el nodo | **Bloqueado en raíz** | Registra en historial, guarda `{ ...node, children: [] }` con `isCut: true`, elimina `targetId`, **promueve sus hijos directos al padre** conservando su orden original (`splice(idx, 1, ...node.children)` y reasignación de `parentId`), elimina conectores vinculados a `targetId` y selecciona `node.children[0] \|\| parent.id`. |
| `handlePasteNode(targetParentId?)` | Pega como hijo | Destino por defecto: raíz | Genera un mapa `idMap` con IDs únicos `node-${Date.now()}-${Math.random().toString(36).substr(2, 4)}` para cada entrada de `clipboard.subNodes`, remapea `parentId` (la raíz clonada apunta a `targetId`) y `children`, fuerza `side: targetParent.side`, añade `rootClonedId` a `targetParent.children`, selecciona `rootClonedId` y persiste. |
| `handlePasteAsSibling(targetSiblingId?)` | Pega como hermano | Si el destino es la raíz, delega a `handlePasteNode` | Genera IDs únicos `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, remapea `parentId` (la raíz clonada apunta a `parent.id`) y `children`, fuerza `side: targetNode.side`, inserta `rootClonedId` con `splice(idx + 1, 0, rootClonedId)`, selecciona `rootClonedId` y persiste. |

### Historial inmutable de 64 pasos (`MAX_HISTORY_STEPS = 64`)

| Función | Comportamiento exacto |
| --- | --- |
| `pushHistory(current)` | Ejecuta `[...state.historyPast.slice(-(MAX_HISTORY_STEPS - 1)), current]` (mantiene como máximo **64** instantáneas en `historyPast`) y reinicia `historyFuture: []`. |
| `handleUndo()` | Si `historyPast.length === 0`, retorna sin cambios. Toma `previous = historyPast[historyPast.length - 1]`, antepone `mindMap` al inicio de `historyFuture`, restaura `previous` y llama a `saveCurrentMap(previous)`. |
| `handleRedo()` | Si `historyFuture.length === 0`, retorna sin cambios. Toma `next = historyFuture[0]`, añade `mindMap` al final de `historyPast`, restaura `next` y llama a `saveCurrentMap(next)`. |
| `handleJumpToHistory(targetIndex)` | Construye `allMaps = [...historyPast, mindMap, ...historyFuture]`. Ignora índices fuera de rango o iguales a `historyPast.length`. Parte la lista en `newPast = allMaps.slice(0, targetIndex)` y `newFuture = allMaps.slice(targetIndex + 1)`. Si `selectedNodeId` ya no existe en `targetMap.nodes`, lo reasigna a `targetMap.rootId`. Limpia `editingNodeId: null` y persiste `targetMap`. |

### Otras mutaciones de propagación y mapa expuestas por el store

Además del ciclo de vida básico, `useMindMapStore` centraliza las siguientes acciones globales:
- **Propagación de estilo completo** (`extractNodeStyleBundle`): `handleApplyStyleToChildren` (recursiva sobre toda la subrama) y `handleApplyStyleToSiblings` (hermanos directos, bloqueada en raíz).
- **Propagación exclusiva de iconos**: `handleApplyIconsToChildren` y `handleApplyIconsToSiblings` (propagan `icons`, `iconColor`, `iconSize` e `iconPosition`).
- **Colores aleatorios de aristas**: `handleRandomizeEdgeColors` mezcla una paleta de **24 colores** y asigna `edgeColor` a cada nodo no raíz, dejando `mindMap.edgeColor` en `undefined`.
- **Mutaciones globales del mapa**: `updateMapTheme`, `updateMapLayout`, `updateMapEdgeStyle`, `updateMapEdgeWidth`, `updateMapEdgeProfile`, `updateMapEdgeColor`, `updateMapEdgeDash`, `updateMapEdgeLineParams`, `updateMapEdgeShadow`, `updateMapBackgroundColor`, `updateMapBackground`, `resetMapBackground`, `updateMapBackgroundPattern`, `updateMapSpacing`, `updateMapVisibility`, `applyEdgeStyleToAllNodes` y `applyEdgeProfileToAllNodes`.
- **Conectores flotantes**: `deleteConnector` y `updateConnector`.

---

## 2.2. Anatomía y controles del nodo en el lienzo (`NodeComponent`)

`NodeComponent` (`src/components/NodeComponent.tsx`) ensambla cada nodo en 5 capas visuales y delega los controles interactivos a `NodeHeaderRow`, `NodeBadgesBar` y `NodeActionButtons`:

1. **Fondo y borde**: `NodeSvgPolygonBackground` para formas SVG (`hexagon`, `arrow`, `star`, rectángulos SVG y óvalos SVG) o `NodeBorderOverlay` para bordes procedurales sobre formas HTML (`bubble`, `pill`, `circle`, `rectangle`, `square`, `fork`).
2. **Accesorios geométricos**: `NodeBubbleTail` (colita de bocadillo), `NodeForkHooks` (ganchos de horquilla) y `NodeCornerImages` (imágenes de esquina `↖ ↗ ↙ ↘`).
3. **Fila de cabecera (`NodeHeaderRow`)**: imagen superior, fila superior de iconos y progreso, asa de arrastre en hover, iconos/progreso laterales (`left`), imagen izquierda, título y cuerpo (con `between` en medio) e imagen derecha.
4. **Barra de insignias (`NodeBadgesBar`)**: botón de icono de nota (`FileText`, abre el panel de nota), enlace externo (`ExternalLink`), bloque de nota inline (si `node.showNoteInline` o `globalVisibility.showAllNotesInline`), imagen inferior, insignia destacada de enlace, etiquetas `#tag` y tooltip.
5. **Botones de acción (`NodeActionButtons`)**: insignia de plegado/desplegado y botón rápido `+` hijo.

> **Observación de tamaño real**: `NodeComponent` instala un `ResizeObserver` sobre el nodo para medir `offsetWidth` y `offsetHeight` de modo que los bordes y polígonos SVG no se recorten. Solo notifica al motor de layout (`onMeasuredSize`) cuando la altura real supera `layout.height + 8` px o cambia `>= 10` px respecto a la última medición.

### Controles hover y permanentes exactos

| Control | Ubicación exacta | Cuándo aparece | Icono / Etiqueta | `title` exacto | Acción |
| --- | --- | --- | --- | --- | --- |
| **Asa de arrastre** | Borde izquierdo de la fila de texto (`-ml-1.5 mt-0.5`) | Solo en nodos no raíz y con `hover` (`!isRoot && isHovered`) | `GripVertical` (`cursor-grab active:cursor-grabbing`) | `Arrastrar para mover o reordenar rama` | `onMouseDown`: ejecuta `stopPropagation()` y llama `onDragStart(node.id, e)` para iniciar re-parenting |
| **Botón plegar rama** | Borde exterior verticalmente centrado (`-left-2.5` si `side === 'left'`, `-right-2.5` en otro caso) | Siempre que `hasChildren` y `!node.folded` | Círculo blanco `w-4.5 h-4.5` con `Minus` (`−`) y borde `branchColor \|\| '#94a3b8'` | `Plegar rama (Espacio)` | `onToggleFold(node.id, e)` |
| **Botón desplegar rama** | Misma posición exterior que plegar | Siempre que `hasChildren` y `node.folded` | Cápsula ámbar (`bg-amber-50 border-2 border-amber-500`) con `ChevronLeft` (si `left`) o `ChevronRight` (si `right`) + contador numérico `node.children.length` | `Desplegar N sub-nodos (Espacio)` | `onToggleFold(node.id, e)` |
| **Botón rápido `+` hijo** | Esquina superior exterior (`-left-3 -top-2.5` si `side === 'left'`, `-right-3 -top-2.5` en otro caso) | Solo en `hover` y fuera de edición (`isHovered && !isEditing`) | Círculo azul `w-5 h-5` (`bg-blue-600`) con `Plus` blanco | `Agregar nodo hijo (Tab)` | `stopPropagation()` y `onAddChild(node.id)` |
| **Insignia `isStaged`** | Esquina superior derecha (`-top-2.5 -right-2.5`) | Solo durante selección de marcos en Presentación Dinámica (`isStaged`) | Círculo azul `w-6 h-6` animado con `Check` blanco | — | Indicador visual de marco asignado |

### Edición inline en el lienzo

- **Formas de activación**: **doble clic** sobre el nodo (`onDoubleClick`), tecla **`F2`** con el nodo seleccionado, opción **`Editar Texto`** del menú contextual, o inmediatamente tras crear un nodo hijo o hermano.
- **Resincronización**: al pasar `isEditing` a `true`, `NodeComponent` vuelve a sincronizar `editText` con `node.text` para evitar mostrar texto obsoleto tras ediciones en el Esquema, `Undo/Redo`, plantillas o pegado.
- **Foco automático**: `NodeHeaderRow` enfoca el `<textarea>` y selecciona todo el contenido (`focus()` + `select()`).
- **Comportamiento del `<textarea>`**:
  - `Enter` (sin `Shift`): previene el salto de línea, guarda `onTextChange(node.id, editText)` y cierra edición (`onFinishEditing()`).
  - `Shift+Enter`: inserta salto de línea (**edición multilínea**); el alto se ajusta dinámicamente con `rows={Math.max(1, editText.split('\n').length)}`.
  - `Escape`: revierte `editText` a `node.text` y cierra edición sin guardar.
  - Clic fuera (`onBlur`): guarda `onTextChange(node.id, editText)` y cierra edición.

### Drag-and-drop para re-parenting (`MindMapCanvas`)

1. Al presionar el asa **`GripVertical`** de un nodo no raíz, `MindMapCanvas` almacena su ID en `draggedNodeId`.
2. Durante `mousemove`, consulta `document.elementFromPoint(e.clientX, e.clientY)` buscando el ancestro `[id^="node-"]` más cercano; si es distinto de `draggedNodeId`, actualiza `dragOverNodeId`.
3. Al soltar (`mouseup`), si `draggedNodeId && dragOverNodeId && draggedNodeId !== dragOverNodeId`, invoca `onReparentNode(draggedNodeId, dragOverNodeId)` (protegido por la guardia anti-ciclos `isDescendant` y bloqueo de raíz en `useMindMapStore`).
4. Por último, limpia `draggedNodeId` y `dragOverNodeId` a `null`.

> **Nota de precisión**: en la implementación actual, `dragOverNodeId` solo gestiona la lógica de soltado y no pinta todavía un resaltado visual de destino sobre `NodeComponent`.

### Visibilidad efectiva combinada

Cada nodo combina sus banderas individuales con `globalVisibility` del mapa: `isBodyHidden` (`hideBody || hideAllBodies`), `isImageHidden` (`hideImage || hideAllImages`), `isTagsHidden` (`hideTags || hideAllTags`), `isIconsHidden` (`hideIcons || hideAllIcons`), `isLinkHidden` (`hideLink || hideAllLinks`) e `isProgressHidden` (`hideProgress`).

---

## 2.3. Menú contextual del lienzo (`CanvasContextMenu`)

El menú contextual (`src/components/organisms/canvas/CanvasContextMenu.tsx`) aparece con clic derecho sobre cualquier nodo o sobre el fondo del lienzo.

### Auto-ajuste automático al viewport

Dentro de `useLayoutEffect`, el componente mide `menuRef.current.getBoundingClientRect()` y acota las coordenadas `(x, y)` con un margen fijo de **`12 px`** respecto a los cuatro bordes de la ventana:
- `maxX = Math.max(12, window.innerWidth - rect.width - 12)`
- `maxY = Math.max(12, window.innerHeight - rect.height - 12)`
- Además aplica `max-h-[calc(100vh-24px)] overflow-y-auto` para habilitar desplazamiento vertical si la pantalla es baja.

### Todas las opciones al hacer clic derecho sobre un nodo

| # | Opción exacta | Icono | Atajo mostrado | Visibilidad / Etiqueta dinámica |
| --- | --- | --- | --- | --- |
| 1 | `Agregar Nodo Hijo` | `Plus` (azul) | `Tab` | Siempre |
| 2 | `Agregar Nodo Hermano` | `FolderPlus` (esmeralda) | `Enter` | Siempre |
| 3 | `Editar Texto` | `Edit2` (índigo) | `F2` | Siempre |
| — | *Separador horizontal* | — | — | — |
| 4 | `Copiar Rama` / `Copiar Nodo` | `Copy` (gris) | `Ctrl+C` | Etiqueta dinámica: `Copiar Rama` si `hasChildren`, `Copiar Nodo` si no tiene hijos |
| 5 | `Copiar solo Nodo` | *(sin icono, sangría `pl-5`)* | — | Solo si `hasChildren && onCopySingleNode` |
| 6 | `Cortar Rama` / `Cortar Nodo` | `Scissors` (gris) | `Ctrl+X` | **Oculta en nodo raíz** (`!isRootNode`). Etiqueta dinámica según `hasChildren` |
| 7 | `Cortar solo Nodo` | *(sin icono, sangría `pl-5`)* | — | **Oculta en nodo raíz** y solo si `hasChildren && onCutSingleNode` |
| 8 | `Pegar como Hijo` | `Clipboard` (gris) | `Ctrl+V` | Siempre |
| 9 | `Pegar como Hermano` | *(sin icono, sangría `pl-5`)* | — | **Oculta en nodo raíz** y solo si `onPasteAsSibling` |
| — | *Separador horizontal* | — | — | — |
| 10 | `Crear Conector a otro nodo` | `Link` (cian) | — | Siempre |
| 11 | `Alternar Nube de Rama` | `Cloud` (ámbar) | — | Siempre |
| — | *Separador horizontal* | — | — | — |
| 12 | `Aplicar Estilo a Hijos` | `GitFork` (azul) | — | Siempre |
| 13 | `Aplicar Estilo a Hermanos` | `MoveHorizontal` (índigo) | — | **Oculta en nodo raíz** (`nodeId !== rootId`) |
| 14 | `Copiar Formato` | `Paintbrush` (violeta) | `Alt+Shift+C` | Cuando `onCopyFormat` está presente |
| 15 | `Pegar Formato` | `ClipboardCheck` (violeta) | `Alt+Shift+V` | Deshabilitada si no hay `styleClipboard` |
| — | *Separador horizontal* | — | — | Condicional a las acciones de lote/estructura siguientes |
| 16 | `Unir Nodos Seleccionados (N)` | `Merge` (cielo) | — | Solo si `selectedCount >= 2 && onJoinSelectedNodes` |
| 17 | `Dividir en Hijos` | `Split` (verde azulado) | `Alt+S` | Siempre visible; deshabilitada si el nodo no contiene saltos `\n`, comas `,`, separador `\n---` en nota ni `>= 2` imágenes |
| 18 | `Ordenar Hijos (A→Z)` | `ArrowDownAZ` (gris) | — | Solo si `hasChildren && onSortChildren` |
| 19 | `Ordenar Hijos (Progreso)` | `ListChecks` (esmeralda) | — | Solo si `hasChildren && onSortChildren` |
| 20 | `Desplegar +1 Nivel` | `ChevronsUpDown` (índigo) | — | Solo si `hasChildren && onUnfoldOneLevel` |
| 21 | `Plegar −1 Nivel` | `ChevronsDownUp` (índigo) | — | Solo si `hasChildren && onFoldOneLevel` |
| 22 | `Siempre Desplegado` | `Pin` (esmeralda si activo) | — | Solo si `hasChildren && onToggleAlwaysUnfolded`; muestra `Activo` cuando `alwaysUnfolded` es `true` |
| 23 | `Crear Nodo Resumen {` | `Braces` (índigo) | — | Solo si `canCreateSummary && onCreateSummaryNode` |
| 24 | `Hacer Nodo Flotante` / `Reincorporar al Árbol` | `StickyNote` (ámbar) | — | **Oculta en nodo raíz** (`!isRootNode`); etiqueta dinámica según `isFreeFloating` |
| 25 | `Restablecer Disposición de Rama` | `RotateCcw` (azul) | — | Solo si `activeNode?.childLayout` está definido |
| 26 | `Modo Selección` | `Crosshair` (azul si activo) | — | Muestra `Activo` cuando `isSelectionMode` es `true` |
| — | *Separador horizontal* | — | — | **Oculto en nodo raíz** |
| 27 | `Eliminar Nodo` | `Trash2` (rojo) | `Supr` | **Oculta en nodo raíz** (`nodeId !== rootId`) |

### Opciones al hacer clic derecho sobre el lienzo vacío

Cuando `!contextMenu.nodeId`, el menú muestra:
- **`Agregar Rama Principal`** (`Plus` azul) → invoca `onAddChildNode(mindMap.rootId)`.
- **`Nuevo Nodo Flotante`** (`StickyNote` ámbar · atajo mostrado `Ctrl+Clic`) → invoca `onAddFreeNode()` en las coordenadas del lienzo.
- **`Crear Nodo Resumen {`** (`Braces` índigo) → visible cuando `canCreateSummary` es `true`.
- **`Modo Selección`** (`Crosshair`) → alterna el modo de selección por arrastre (*marquee*) y muestra `Activo` cuando corresponde.

### Capacidades estructurales avanzadas (`v3.1` y `v3.2`)

- **Selección múltiple (`selectedNodeIds`)**: soporta `Ctrl/Cmd+Clic` (alternar nodo), `Shift+Clic` (rango de hermanos), `Ctrl+A` (seleccionar todos los nodos) y recuadro de arrastre (*marquee*) con `Shift+arrastrar` o desde el **Modo Selección** (`Crosshair`). Permite acciones en lote desde la barra flotante superior (`top-3`).
- **Unir nodos (`handleJoinNodes`)**: fusiona los nodos seleccionados en el nodo principal combinando `text` (por `\n` o `, `), `body`, `note` (unidas con `\n---\n`), `tags`, `icons`, `images` (hasta 4 sin duplicar URL), `link` y promedio de `progress`.
- **Dividir en hijos (`handleSplitNode`)**: en edición inline (`NodeHeaderRow`), **`Alt+S`** divide el texto en la posición exacta del cursor. Desde menú contextual o comando, sigue una cascada automática: saltos `\n` en título → saltos `\n` en `body` → comas `,` en título → comas `,` en `body` → bloques `\n---` en nota → múltiples imágenes (`>= 2`).
- **Ordenar hijos (`handleSortChildren`)**: ordena los hijos de un nodo por `alpha` (comparación alfabética española con soporte numérico), `progress` o `date`, en sentido `asc` o `desc` (con soporte opcional recursivo).
- **Plegado progresivo (`+1` / `−1`) y pin `alwaysUnfolded`**: permite desplegar o plegar un nivel de profundidad cada vez; los nodos marcados como **Siempre Desplegado** muestran un pin verde en `NodeHeaderRow` y permanecen abiertos ante plegados globales.
- **Nodos Resumen (`SummaryNodeGroup` + `CanvasSummariesLayer`)**: agrupan un subconjunto de hermanos con llave SVG en 3 estilos (`curly` `{`, `bracket` `[` y `line` `|`), generando un nodo resumen independiente fuera del flujo jerárquico estándar.
- **Nodos Flotantes (`isFreeFloating`)**: nodos libres tipo *post-it* sin arista al árbol, posicionados con `freePosition` y creables desde **`[ + Hijo | ▾ ] → Nodo Flotante (Post-it)`**, menú contextual del lienzo o **`Ctrl/Cmd+Clic`** en fondo vacío. Pueden arrastrarse libremente o reincorporarse al árbol al soltarlos sobre otro nodo o elegir **`Reincorporar al Árbol`**.
- **Numeración jerárquica automática (`src/utils/nodeNumbering.ts`)**: calcula prefijos `1.2.3.` (`decimal`), `I.II.` (`roman`) o `A.B.` (`letters`) mediante `computeNodeNumberingMap(mindMap)` sin mutar `node.text`. Excluye nodos resumen y flotantes, y se muestra tanto en `NodeHeaderRow` (`data-number-prefix`) como en `OutlineView`.

---

## 2.4. Panel de Esquema (`OutlineView`)

El Panel de Esquema (`src/components/OutlineView.tsx`) ofrece una vista jerárquica tipo árbol editable sincronizada en tiempo real con el lienzo. Se alterna con **`Alt+O`**.

- **Ancho lateral**: `w-80 md:w-88` (o `flex-1 z-30` cuando `isFullscreen` está activo).
- **Pie de ayuda**: izquierda `Tab: hijo • Enter: hermano`; derecha `Doble clic: editar`.

### Cabecera completa

De izquierda a derecha:
- **Identidad**: icono `ChevronsUpDown`, título **`Panel de Esquema`**, badge contador con el total exacto de nodos (`Object.keys(mindMap.nodes).length`) y subtítulo `Jerarquía y vista outline`.
- **Controles de cabecera**:

| Botón | Icono | `title` exacto | Acción |
| --- | --- | --- | --- |
| Buscador | `Search` | `Buscar en esquema` | Muestra u oculta la barra interna de filtrado; si estaba abierta y se oculta, limpia `searchQuery` |
| Desplegar todas | `FolderOpen` | `Desplegar todas las ramas` | Invoca `onUnfoldAll` (solo si el prop está definido) |
| Plegar todas | `FolderClosed` | `Plegar todas las ramas` | Invoca `onFoldAll` (solo si el prop está definido) |
| Maximizar / Restaurar | `Maximize2` / `Minimize2` | `Maximizar esquema a pantalla completa` / `Reducir a panel lateral` | Alterna `isFullscreen` vía `onToggleFullscreen` |
| Cerrar | `PanelLeftClose` | `Ocultar panel lateral (Alt+O)` | Invoca `onClose` |

### Buscador interno del esquema

Cuando `showSearch || searchQuery` es verdadero, se despliega una barra con input (placeholder `Filtrar por texto o #etiqueta...`) y botón **`X`** para limpiar.
- Evalúa coincidencia insensible a mayúsculas en **`node.text`** (título), **`node.body`** (cuerpo) y **`node.tags`** (etiquetas).
- **Conservación de ancestros**: por cada nodo coincidente, sube por la cadena `curr = mindMap.nodes[curr]?.parentId` y añade todos sus ancestros a `matchedNodeIds` para mantener intacta la jerarquía visible.
- **Resaltado visual**: los nodos que coinciden directamente (y no están seleccionados) se resaltan en **ámbar** (`bg-amber-50/80 dark:bg-amber-950/40 border-amber-400`); el nodo seleccionado mantiene el resaltado **azul** (`bg-blue-50/90 dark:bg-blue-950/50 border-blue-600`).
- **Nota sobre etiquetas y plegado**: la comparación usa `t.toLowerCase().includes(query)` sobre el texto crudo de cada tag (sin `#`). Además, si un nodo está plegado (`node.folded === true`), sus descendientes no se renderizan durante el recorrido recursivo.

### Anatomía exacta de cada fila

Cada fila aplica una sangría izquierda de `depth * 18 + 10` px y contiene, de izquierda a derecha:

| Elemento | Comportamiento exacto |
| --- | --- |
| **Flecha de plegado** | Si `hasChildren`: botón `ChevronRight` (`title="Desplegar rama"`) o `ChevronDown` (`title="Plegar rama"`). Sin hijos: espaciador fijo `w-3.5 h-3.5`. |
| **Punto de color** | Círculo `w-2 h-2 rounded-full` con `node.color \|\| (isRoot ? '#2563eb' : '#64748b')`. La raíz añade halo `ring-2 ring-blue-300`. |
| **Iconos** | Si existen `node.icons`, los renderiza en línea mediante `renderNodeIcon(ic)`. |
| **Prefijo de numeración** | Si la numeración jerárquica automática está activa (`decimal`, `roman` o `letters`), antepone el prefijo calculado por `computeNodeNumberingMap(mindMap)` (sin mutar `node.text`; excluye resúmenes y flotantes). |
| **Badge de progreso `%`** | Si `node.progress !== undefined`, muestra `{node.progress}%`; si es `100`, cambia a fondo verde esmeralda (`bg-emerald-100 text-emerald-700`). |
| **Título, cuerpo y `#tags` (o `<input>` inline)** | En lectura: doble clic sobre el título (`title="Doble clic para editar título"`) activa la edición inline. Aplica contraste seguro WCAG vía `getContrastSafeColor` (en título y cuerpo), negrita/cursiva, cuerpo truncado (`truncate`) y chips `#{t}` de etiquetas. En edición (`<input autoFocus>`): cada pulsación llama `onUpdateText(node.id, e.target.value)`; **`Enter`** cierra y crea hermano (`onAddSibling`); **`Tab`** (`preventDefault`) cierra y crea hijo (`onAddChild`); **`Escape`** o **`onBlur`** cierran edición. |
| **Indicador de nota** | Icono `FileText` (`title="Tiene nota"`) si `node.note` tiene contenido (indicador informativo). |
| **Enlace clicable** | Si `node.link` existe, renderiza `<a href={node.link} target="_blank" rel="noreferrer" title="Enlace: <url>">` con icono `ExternalLink` y `stopPropagation()`. |
| **Botón `+` hijo (hover)** | Visible al pasar el cursor sobre la fila (`group-hover:opacity-100`): icono `Plus` (`title="Agregar nodo hijo (Tab)"`). |
| **Botón `↩` reincorporar (hover, solo flotantes)** | Visible en nodos `isFreeFloating` cuando existe `onReattachFreeNode`: icono `CornerUpLeft` (`title="Reincorporar al árbol"`). |
| **Botón eliminar (hover)** | Visible en hover y **oculto en la raíz** (`!isRoot`): icono `Trash2` (`title="Eliminar nodo (Supr)"`). |

### Sección colapsable `Nodos Flotantes` (`v3.2` Fase 5.2.5)

Siguiendo el patrón XMind / MindManager, cuando el mapa contiene al menos un nodo con `isFreeFloating === true`, al final del árbol principal aparece un divisor punteado ámbar seguido de la cabecera colapsable **`Nodos Flotantes`** (badge con el total visible y etiqueta **`Sin numerar`**):
- Si no existen nodos flotantes, la sección permanece oculta.
- Cada nodo flotante sustituye el punto circular por el icono ámbar **`StickyNote`**, mantiene sus subnodos indentados debajo y **no recibe prefijo de numeración automática**.
- Se integra con el buscador interno de `OutlineView` (se expande automáticamente durante la búsqueda y muestra el nodo flotante si coincide él o alguno de sus descendientes).
- El clic enfoca y centra el nodo en el lienzo; el botón hover **`↩ Reincorporar al árbol`** lo devuelve a su padre original (o a la raíz si ya no existe).

---

## 2.5. Paleta de Comandos (`CommandPaletteModal`)

La Paleta de Comandos (`src/components/Modals/CommandPaletteModal.tsx`) se abre desde cualquier lugar con **`Ctrl+K` / `⌘K`** (incluso si el foco estaba dentro de un `<input>` o `<textarea>`, al cual desenfoca automáticamente y cierra `editingNodeId`).

### Búsqueda difusa, prefijos y navegación por teclado

- **Placeholder**: `Escribe un comando o busca nodos... (ej. tema, hijo, sombra, #tag)`.
- **Coincidencia**: filtra sin distinguir mayúsculas por subcadena sobre `title`, `description`, `categoryLabel` y el arreglo `keywords` de cada comando.
- **Prefijos especiales**:
  - **`>`**: muestra solo comandos y acciones (excluye nodos del mapa).
  - **`@`**: muestra solo nodos del mapa (`category === 'nodos'`).
- **Botón limpiar (`X`)**: vacía la consulta inmediatamente cuando hay texto escrito.
- **Teclado**:
  - **`↑` / `↓`**: navegan cíclicamente por `filteredCommands` con auto-scroll (`scrollIntoView({ block: 'nearest' })`).
  - **`Enter`**: ejecuta el comando seleccionado (si no está `disabled`) y cierra el modal.
  - **`Esc`**: cierra la paleta sin ejecutar cambios.
- **Pie informativo**: muestra las teclas `↑`, `↓` (`Navegar`), `↵` (`Ejecutar`), `ESC` (`Cerrar`) y el contador dinámico de resultados (`resultado` / `resultados`).

### Las 9 pestañas exactas (`CATEGORY_TABS`)

| # | Etiqueta visible | ID interno | Comandos que agrupa |
| --- | --- | --- | --- |
| 1 | `Todos` | `todos` | Todos los nodos del mapa y todos los comandos estáticos (incluidos los 3 de `historial`) |
| 2 | `Acciones` | `acciones` | 17 acciones rápidas sobre nodos, conectores, nubes, galerías y formato |
| 3 | `Nodos` | `nodos` | 1 entrada dinámica por cada nodo existente en `mindMap.nodes` |
| 4 | `Temas` | `temas` | Los 8 temas cromáticos definidos en `THEMES` |
| 5 | `Diseño` | `layouts` | 8 distribuciones espaciales (`LayoutType`) |
| 6 | `Formas` | `formas` | 9 formas geométricas (`NodeShape`) |
| 7 | `Sombras` | `sombras` | 2 alternadores de sombra (nodo y aristas) |
| 8 | `Vistas` | `vistas` | 14 comandos de presentación/paneles/visibilidad + 3 temas de interfaz UI |
| 9 | `Archivo` | `archivo` | 11 comandos de guardado, plantillas, exportación, importación, atajos y nuevo mapa |

> **Nota técnica exacta**: el tipo `CommandCategory` define una categoría interna `'historial'` para los 3 comandos de deshacer, rehacer y línea de tiempo, pero `CATEGORY_TABS` **no incluye una pestaña `Historial`**. Estos 3 comandos aparecen en la pestaña **`Todos`** y al escribir términos como `historial`, `deshacer`, `rehacer` o `timeline`.

### Catálogo completo de comandos generados (75 estáticos + nodos dinámicos)

#### Grupo `nodos` (dinámico, 1 por cada nodo del mapa)
- Título: `node.text` (o `Nodo Raíz` / `Nodo sin título`).
- Descripción: `Nodo Central Raíz • N ramas principales` en la raíz; `Padre: "<padre>" • N hijos • #tags` en el resto.
- Badge: `Raíz` en el nodo central o el primer `#tag` si existe.
- Acción: selecciona el nodo (`onSelectNode`) y centra la cámara (`onFocusNode`).

#### Grupo `acciones` (17 comandos)

| Título | Atajo mostrado | Descripción breve |
| --- | --- | --- |
| `Añadir Nodo Hijo` | `Tab` | Crea una nueva rama descendiente del nodo seleccionado |
| `Añadir Nodo Hermano` | `Enter` | Crea un nuevo nodo al mismo nivel de jerarquía |
| `Editar Texto del Nodo` | `F2` | Abre el editor de texto en el nodo seleccionado |
| `Plegar / Desplegar Rama` | `Espacio` | Oculta o expande las ramas del nodo seleccionado |
| `Eliminar Nodo Seleccionado` | `Supr` | Borra el nodo y toda su descendencia |
| `Copiar Rama del Nodo` | `Ctrl+C` | Copia el nodo y sus subramas al portapapeles |
| `Cortar Rama del Nodo` | `Ctrl+X` | Corta el nodo para moverlo a otra ubicación |
| `Pegar Rama del Portapapeles` | `Ctrl+V` | Pega la rama copiada debajo del nodo seleccionado |
| `Crear Conector Flotante / Relación` | — | Abre el diseñador de arcos y flechas entre nodos |
| `Alternar Nube Envolvente` | — | Activa o desactiva la isla visual sobre el nodo y sus ramas |
| `Abrir Galería de Iconos` | — | Añadir o gestionar emoticonos e insignias en el nodo |
| `Galería de Imágenes Vectoriales` | — | Insertar ilustraciones temáticas, bocetos, personajes, marcas (SVGL) y RPG Awesome |
| `Catálogo de Tipografías` | — | Explorar y previsualizar las 18 fuentes libres offline |
| `Restablecer Formato del Nodo` | — | Vuelve al estilo base limpio eliminando bordes y sombras personalizados |
| `Colores Aleatorios en Ramas` | — | Asigna colores vibrantes automáticos a cada rama principal |
| `Aplicar Estilo a Todos los Hijos` | — | Propaga forma, colores, bordes y sombras a toda la subrama |
| `Aplicar Estilo a Todos los Hermanos` | — | Propaga el estilo del nodo a sus hermanos del mismo nivel |

#### Grupo `formas` (9 comandos)

| Título | Valor `NodeShape` |
| --- | --- |
| `Forma: Bocadillo de Diálogo (Bubble)` | `bubble` |
| `Forma: Rectángulo Redondeado` | `rectangle` |
| `Forma: Píldora (Cápsula)` | `pill` |
| `Forma: Círculo Perfecto` | `circle` |
| `Forma: Óvalo Suave` | `oval` |
| `Forma: Hexágono SVG` | `hexagon` |
| `Forma: Flecha Direccional SVG` | `arrow` |
| `Forma: Estrella SVG` | `star` |
| `Forma: Subrayado Libre (Fork)` | `fork` |

#### Grupo `sombras` (2 comandos)

| Título | Acción |
| --- | --- |
| `Alternar Sombra del Contorno del Nodo` | `onToggleNodeShadow` |
| `Alternar Sombra Global de Aristas` | `onToggleEdgeShadow` |

#### Grupo `layouts` (pestaña `Diseño`, 8 comandos)

| Título | Valor `LayoutType` |
| --- | --- |
| `Diseño: Estándar Bilateral` | `standard` |
| `Diseño: Equilibrado Horizontal` | `balanced-horizontal` |
| `Diseño: Árbol Derecho (Right)` | `right` |
| `Diseño: Árbol Izquierdo (Left)` | `left` |
| `Diseño: Organigrama Descendente (Top-Down)` | `tree-down` |
| `Diseño: Árbol Ascendente (Top)` | `top` |
| `Diseño: Radial 360°` | `radial` |
| `Diseño: Anillo Circular` | `circular` |

#### Grupo `vistas` (17 comandos: 14 de vista/enfoque + 3 de tema UI)

| Título | Atajo / Badge | Acción |
| --- | --- | --- |
| `Iniciar Presentación Dinámica (Vuelo Cinemático)` | `F5` | `onStartPresentation('dynamic')` |
| `Iniciar Presentación Clásica` | — | `onStartPresentation('classic')` |
| `Iniciar Presentación Elaborada (Prezi Espacial)` | — | `onStartPresentation('elaborate')` |
| `Alternar Panel de Esquema (Outline)` | `Alt+O` | `onToggleOutline` |
| `Alternar Panel de Propiedades y Formato` | `Alt+P` | `onToggleToolPanel` |
| `Alternar Barra de Búsqueda y Filtros` | `Ctrl+F` | `onToggleFilterBar` |
| `Alternar Pantalla Completa` | `F11` | `onToggleFullscreen` |
| `Plegar Todas las Ramas del Mapa` | — | `onFoldAll` |
| `Desplegar Todas las Ramas del Mapa` | — | `onUnfoldAll` |
| `Modo Enfoque: Ocultar / Mostrar Cuerpos de Texto` | — | `onToggleGlobalVisibility('hideAllBodies')` |
| `Modo Enfoque: Ocultar / Mostrar Imágenes Adjuntas` | — | `onToggleGlobalVisibility('hideAllImages')` |
| `Modo Enfoque: Ocultar / Mostrar Etiquetas #Tags` | — | `onToggleGlobalVisibility('hideAllTags')` |
| `Modo Enfoque: Ocultar / Mostrar Iconos de Nodos` | — | `onToggleGlobalVisibility('hideAllIcons')` |
| `Modo Enfoque: Ocultar / Mostrar Insignias de Enlaces` | — | `onToggleGlobalVisibility('hideAllLinks')` |
| `Tema de Interfaz: Claro` | Badge `Activo` si `uiTheme === 'claro'` | `onChangeUiTheme('claro')` |
| `Tema de Interfaz: Modo Oscuro` | Badge `Activo` si `uiTheme === 'oscuro'` | `onChangeUiTheme('oscuro')` |
| `Tema de Interfaz: Sepia Cálido` | Badge `Activo` si `uiTheme === 'sepia'` | `onChangeUiTheme('sepia')` |

#### Grupo `archivo` (11 comandos)

| Título | Atajo / Badge | Acción |
| --- | --- | --- |
| `Guardar Mapa Actual en el Navegador` | `Ctrl+S` | `onSaveMap` |
| `Administrador de Mapas Guardados` | — | `onOpenSavedMaps` |
| `Galería de Plantillas de Mapas` | — | `onOpenTemplates` |
| `Exportar a PDF Vectorial (Póster / Mosaico)` | — | `onOpenPdfModal` |
| `Exportar Imagen HD (PNG / JPEG / SVG)` | Badge `2x / 4x HD` | `onOpenImageModal('image')` |
| `Exportar Esquema de Texto (Markdown / OPML)` | Badge `Markdown / OPML` | `onOpenImageModal('outline')` |
| `Exportar Presentación (ODF / PPTX / Video)` | Badge `ODF / PPTX / Video` | `onOpenPresentationExportModal` |
| `Exportar Mapa (HTML, Freeplane .mm, PNG, SVG)` | — | `onOpenExportModal` |
| `Importar Archivo Freeplane / Freemind (.mm)` | — | `onOpenImportModal` |
| `Ver Todos los Atajos de Teclado` | `?` | `onOpenShortcuts` |
| `Crear Nuevo Mapa en Blanco` | — | `onNewMap` |

#### Grupo `historial` (3 comandos, visibles en pestaña `Todos`)

| Título | Atajo mostrado | Estado deshabilitado | Acción |
| --- | --- | --- | --- |
| `Deshacer Última Acción` | `Ctrl+Z` | `!canUndo` | `onUndo` |
| `Rehacer Acción Deshecha` | `Ctrl+Y` | `!canRedo` | `onRedo` |
| `Línea de Tiempo del Historial de Versiones` | `Ctrl+Shift+H` | — | `onOpenHistoryTimeline` |

#### Grupo `temas` (8 comandos dinámicos generados desde `THEMES`)

Muestra cada tema con un punto circular de color (`t.branchColors[0] || t.rootBg`), su fondo y acento principal en la descripción, y el badge `Activo` cuando `mindMap.themeId === t.id`:
1. `Tema del Mapa: Clásico Azul` (`default`)
2. `Tema del Mapa: Arcoíris Vibrante` (`rainbow`)
3. `Tema del Mapa: Modo Oscuro` (`dark`)
4. `Tema del Mapa: Bosque Esmeralda` (`forest`)
5. `Tema del Mapa: Atardecer Cálido` (`sunset`)
6. `Tema del Mapa: Minimalista Mono` (`minimal`)
7. `Tema del Mapa: Plano Técnico Blueprint` (`blueprint`)
8. `Tema del Mapa: Panal Creativo` (`honeycomb`)

---

## 2.6. Línea de Tiempo del Historial y motor de diffs (`HistoryTimelineModal` + `historyDiff`)

El modal `HistoryTimelineModal` (`src/components/Modals/HistoryTimelineModal.tsx`) se abre con **`Ctrl+Shift+H`** (o desde la Paleta de Comandos) y visualiza los hasta **64 niveles pasados**, el estado actual y todos los estados futuros de `historyFuture` procesados por `buildHistoryTimeline` (`src/utils/historyDiff.ts`).

### Cabecera, buscador y filtro temporal

- **Título**: `Línea de Tiempo del Historial`, con subtítulo `Explora cronológicamente los 64 niveles de cambios, compara modificaciones y restaura cualquier versión con un clic`.
- **Buscador**: placeholder `Buscar por texto, nodo o tipo de cambio...`. Filtra sin distinguir mayúsculas sobre `entry.summary`, `entry.details`, `entry.title` y `entry.map.title`.
- **Filtro temporal segmentado**:
  - `Todos (N)` (`all`): todas las instantáneas.
  - `Pasados (N)` (`past`): muestra instantáneas con `isPast || isCurrent`.
  - `Futuros (N)` (`future`): muestra instantáneas con `isFuture || isCurrent`.

### Las 12 categorías automáticas de diff (`HistoryActionCategory`)

`describeMapDiff(prevMap, currentMap)` compara cada par consecutivo de instantáneas siguiendo un **orden estricto de prioridad** (la primera regla que se cumple determina la categoría y el mensaje):

| Orden de evaluación | Categoría | Icono | Color de insignia | Regla exacta de detección | Resumen generado |
| --- | --- | --- | --- | --- | --- |
| 1 | `initial` | `Sparkles` | Azul (`blue`) | `prevMap === null` | `Estado inicial del mapa` |
| 2 | `theme` | `Layers` | Índigo (`indigo`) | `prevMap.themeId !== currentMap.themeId` | `Tema cambiado a "<themeId>"` |
| 3 | `layout` | `Layers` | Índigo (`indigo`) | `prevMap.layout !== currentMap.layout` | `Diseño cambiado a "<layout>"` |
| 4 | `bulk` | `Layers` | Índigo (`indigo`) | `addedIds.length > 1` | `<N> nodos agregados` |
| 5 | `node-add` | `Plus` | Esmeralda (`emerald`) | `addedIds.length === 1` | `Nodo añadido: "<texto>"` |
| 6 | `bulk` | `Layers` | Índigo (`indigo`) | `deletedIds.length > 1` | `<N> nodos eliminados` |
| 7 | `node-delete` | `Trash2` | Rosa (`rose`) | `deletedIds.length === 1` | `Nodo eliminado: "<texto>"` |
| 8a | `node-text` | `Edit3` | Cielo (`sky`) | `pNode.text !== cNode.text` | `Texto editado: "<nuevo>"` |
| 8b | `node-text` | `Edit3` | Cielo (`sky`) | `pNode.body !== cNode.body` | `Nota añadida en "<texto>"` / `Nota quitada en "<texto>"` |
| 8c | `node-move` | `GitBranch` | Ámbar (`amber`) | `pNode.parentId !== cNode.parentId \|\| pNode.side !== cNode.side` | `Nodo reubicado: "<texto>"` |
| 8d | `other` | `RotateCcw` | Pizarra (`slate`) | `pNode.folded !== cNode.folded` | `Rama "<texto>" plegada` / `desplegada` |
| 8e | `cloud` | `Cloud` | Cian (`cyan`) | `pNode.cloud?.enabled !== cNode.cloud?.enabled` o cambio en `JSON.stringify(cloud)` | `Nube envolvente activada` / `desactivada` |
| 8f | `node-style` | `Palette` | Púrpura (`purple`) | Cambio en `nodeShadow`, `nodeShadowPreset`, `textShadow`, `imageShadow` o `edgeShadow` | `Sombra modificada en "<texto>"` |
| 8g | `node-style` | `Palette` | Púrpura (`purple`) | Cambio en `shape`, `tailLength`, `tailWidth`, `tailSide` o `tailStyle` | `Forma cambiada a "<shape>"` |
| 8h | `node-style` | `Palette` | Púrpura (`purple`) | Cambio en `color`, `borderColor`, `borderWidth` o `bgType` | `Color/Estilo modificado en "<texto>"` |
| 8i | `other` | `RotateCcw` | Pizarra (`slate`) | Cambio en `JSON.stringify(icons)` o `progress` | `Iconos o progreso en "<texto>"` |
| 9 | `connector` | `Share2` | Rosa (`pink`) | `prevMap.connectors.length !== currentMap.connectors.length` | `Conector libre añadido` / `eliminado` |
| 10 | `other` | `RotateCcw` | Pizarra (`slate`) | Cambio en `hideAllBodies`, `hideAllImages`, `hideAllTags`, `hideAllIcons` o `hideAllLinks` | `Visibilidad global alternada` |
| 11 | `other` | `RotateCcw` | Pizarra (`slate`) | Fallback cuando ninguna regla anterior coincide | `Modificación del mapa mental` |

### Títulos y formato de tiempo relativo (`buildHistoryTimeline` y `formatHistoryTimestamp`)

- **Títulos de fila**: el índice `0` se etiqueta `Punto de partida`, el paso activo se etiqueta `📍 Versión Actual`, y el resto se numera `Paso #{idx + 1}`.
- **Tiempo relativo**:
  - Sin timestamp: `Reciente`
  - `< 5 s`: `Justo ahora`
  - `< 60 s`: `Hace Xs`
  - `< 60 min`: `Hace X min`
  - `< 24 h`: `Hace X h`
  - `>= 24 h`: hora local (`toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })`)

### Interfaz en dos columnas y acciones

- **Columna izquierda (`lg:w-3/5`)**: lista cronológica unida por una línea vertical continua. Cada tarjeta muestra el icono coloreado de categoría, título, badge **`ACTUAL`** (esmeralda) o **`Rehecho`** (ámbar), marca temporal relativa, resumen, subdetalle y un botón rápido `RotateCcw` (`title="Restaurar a esta versión inmediatamente"`) en las filas que no son la actual. *(Nota de precisión: el botón rápido aplica `opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100` sin clase `group` en el contenedor padre, por lo que se hace visible al pasar el cursor sobre el propio botón o al enfocarlo con teclado).*
- **Columna derecha (`lg:w-2/5`) — Panel de Inspección**:
  - Estado de la instantánea: `Versión Activa` (con punto verde pulsante), `Paso anterior (X cambios atrás)` o `Paso futuro (X pasos adelante)`.
  - Título del mapa y fecha/hora completas (`toLocaleDateString()` y `toLocaleTimeString()`).
  - Tarjeta **`Cambio Realizado`** con `summary` y `details`.
  - Tres contadores numéricos: **`Nodos`**, **`Conectores`** y **`Nubes`**.
  - Bloque **`Estructura Principal`**: muestra el tema (`themeId || 'classic'`), el nodo raíz con icono `MapPin` y hasta **5 ramas hijas directas** (con punto de color `child.color || '#3b82f6'`); si existen más de 5, añade `+ N ramas más...`.
  - Botón primario **`Restaurar a esta Versión`** (deshabilitado con texto `Versión Activa Actual` cuando `isCurrent`): invoca `onJumpToHistory(selectedEntry.index)` y cierra el modal.
  - Botón secundario **`Guardar Copia como Nuevo Mapa...`**: clona la instantánea con `id: map-fork-${Date.now()}`, título `${title} (Paso #${entry.index + 1})` y `updatedAt: Date.now()`, la registra mediante `updateSavedMapsIndex(forked)`, ejecuta `onSaveAsNewMap?.(forked)` y muestra un aviso verde de confirmación durante **`3500 ms`**.

### Navegación por teclado y pie del modal

| Tecla | Acción exacta |
| --- | --- |
| `↑` | Selecciona la entrada anterior dentro de `filteredEntries` |
| `↓` | Selecciona la entrada siguiente dentro de `filteredEntries` |
| `Enter` | Si `selectedEntry && !selectedEntry.isCurrent`, restaura esa versión con `onJumpToHistory` y cierra |
| `Esc` | Cierra el modal sin restaurar |

El pie muestra el recordatorio de `↑`, `↓`, `Enter`, `Esc` y el botón **`Cerrar`**.

---

## 2.7. Tabla consolidada de atajos verificados

| Tecla | Ámbito | Acción verificada |
| --- | --- | --- |
| `Tab` / `Insert` | Lienzo (`useKeyboardShortcuts`) | Añadir nodo hijo (en edición del Esquema solo `Tab`) |
| `Enter` | Lienzo / Esquema / Paleta / Historial | Añadir hermano (lienzo/esquema), confirmar texto (inline), ejecutar comando (paleta) o restaurar versión (historial) |
| `Shift+Enter` | Edición inline en nodo | Insertar salto de línea (texto multilínea) |
| `F2` | Lienzo | Activar edición inline del nodo seleccionado |
| `Espacio` | Lienzo | Plegar o desplegar rama |
| `Delete` / `Backspace` | Lienzo | Eliminar nodo seleccionado y su subrama (bloqueado en raíz) |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | Lienzo | Copiar, cortar (bloqueado en raíz) y pegar rama como hijo |
| `Ctrl+A` / `⌘A` | Lienzo | Seleccionar todos los nodos del mapa |
| `Alt+S` | Edición inline / menú | Dividir el nodo en hijos (en cursor durante edición inline o cascada automática) |
| `Alt+Shift+C` / `Alt+Shift+V` | Lienzo | Copiar y pegar formato/estilo de nodo |
| `Ctrl+S` / `⌘S` | Global | Guardar mapa actual en `localStorage` |
| `F11` | Global | Alternar pantalla completa |
| `?` | Global | Abrir guía de atajos de teclado |
| `Ctrl++` / `Ctrl+-` / `Ctrl+0` | Lienzo | Acercar, alejar o restablecer zoom al `100%` |
| `Ctrl+Z` | Lienzo | Deshacer último cambio (hasta 64 pasos) |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Lienzo | Rehacer cambio deshecho |
| `Ctrl+Shift+H` | Lienzo | Abrir `HistoryTimelineModal` |
| `Ctrl+K` / `⌘K` | Global (incluso en `<input>`/`<textarea>`) | Abrir `CommandPaletteModal` |
| `Ctrl+F` | Lienzo | Alternar barra de búsqueda y filtros |
| `Alt+O` | Lienzo | Alternar Panel de Esquema (`OutlineView`) |
| `Alt+P` | Lienzo | Alternar Panel de Propiedades y Formato (`ToolPanel`) |
| `F5` | Lienzo | Alternar Modo Presentación Dinámica |
| `↑` / `↓` / `←` / `→` | Lienzo | Navegar entre hermanos y niveles del árbol |
| `Esc` | Lienzo / Edición / Modales | En edición cancela o cierra; en lienzo desactiva Modo Selección y selecciona la raíz; en modales los cierra |

> **Actualización `v3.0–v3.2`**: `Ctrl+S`, `F11`, `?` y `Ctrl++`/`-`/`0` ya cuentan con listeners reales conectados en `useKeyboardShortcuts.ts`, `App.tsx` y `MindMapCanvas.tsx`.

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, regla, atajo y comportamiento:
- `src/hooks/useMindMapStore.ts`
- `src/components/NodeComponent.tsx`
- `src/components/molecules/node/NodeHeaderRow.tsx`
- `src/components/molecules/node/NodeActionButtons.tsx`
- `src/components/molecules/node/NodeBadgesBar.tsx`
- `src/components/MindMapCanvas.tsx`
- `src/components/organisms/canvas/CanvasContextMenu.tsx`
- `src/components/OutlineView.tsx`
- `src/components/Modals/CommandPaletteModal.tsx`
- `src/components/Modals/HistoryTimelineModal.tsx`
- `src/utils/historyDiff.ts`
- `src/utils/themes.ts`
- `src/hooks/useKeyboardShortcuts.ts`
- `src/types/mindmap.ts`
