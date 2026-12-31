# Capítulo 9 — Referencia Rápida, Atajos de Teclado y Límites del Sistema

Este capítulo concentra en tablas consultables todos los **atajos de teclado por contexto**, los **catálogos y límites numéricos verificados**, los **formatos de exportación e importación**, las **5 claves de `localStorage`** y los **rangos numéricos exactos** de FreeMind Map Studio. Cada cifra y comportamiento está cruzado directamente contra el código fuente y los capítulos `01` a `07`.

---

## 9.1. Tabla maestra de atajos de teclado por contexto

### 9.1.1. Editor Global (`src/hooks/useKeyboardShortcuts.ts`)

`useKeyboardShortcuts.ts` registra un único listener `keydown` sobre `window` con la siguiente cadena estricta de guardas antes de despachar cada combinación:

1. **`Ctrl+K` / `⌘K` (prioridad máxima)**: se ejecuta incluso con foco en `<input>` o `<textarea>`; desenfoca el campo, limpia `editingNodeId` y alterna `CommandPaletteModal`.
2. **Guarda de escritura (`INPUT` o `TEXTAREA`)**: mientras el usuario escribe, únicamente deja pasar `Escape` (desenfoca el campo y limpia `editingNodeId`).
3. **Guarda de modales (`isAnyModalOpen`)**: si hay un modal abierto, únicamente deja pasar `Escape` (`onCloseModals()`).
4. **`F5` (Presentación)**: alterna `isPresentationMode` usando el último modo seleccionado (`App.tsx` inicia con `'dynamic'`).
5. **Guarda de presentación (`isPresentationMode`)**: cuando hay una presentación activa, retorna inmediatamente para que el motor de presentación gestione sus propias teclas.

| Atajo | Categoría | Acción exacta en código | `preventDefault` |
| --- | --- | --- | --- |
| `Ctrl+K` / `⌘K` | Comandos | Abre o cierra `CommandPaletteModal` (incluso desde un `<input>` o `<textarea>`) | Sí |
| `Ctrl+S` / `⌘S` | Archivo | Guarda el mapa actual en `localStorage` (`onSaveMap`) | Sí |
| `F11` | Vista | Alterna pantalla completa (`onToggleFullscreen`) | Sí |
| `?` | Ayuda | Abre `ShortcutsModal` (`onOpenShortcuts`) | Sí |
| `F5` | Presentación | Alterna `isPresentationMode` | Sí |
| `Ctrl+Z` / `⌘Z` | Historial | Deshace la última acción (`handleUndo`, hasta 64 pasos) | Sí |
| `Ctrl+Shift+Z` / `⌘Shift+Z` | Historial | Rehace la última acción deshecha (`handleRedo`) | Sí |
| `Ctrl+Y` / `⌘Y` | Historial | Rehace la última acción deshecha (`handleRedo`) | Sí |
| `Ctrl+Shift+H` / `⌘Shift+H` | Historial | Abre `HistoryTimelineModal` (`onOpenHistoryTimeline`) | Sí |
| `Ctrl+A` / `⌘A` | Selección | Selecciona todos los nodos del mapa (`selectAllNodes`) | Sí |
| `Alt+Shift+C` | Formato | Copia el paquete de estilo del nodo seleccionado (`handleCopyFormat`) | Sí |
| `Alt+Shift+V` | Formato | Pega el formato copiado sobre el nodo o selección múltiple (`handlePasteFormat`) | Sí |
| `Ctrl+C` / `⌘C` | Portapapeles | Copia el nodo seleccionado y su subrama (`handleCopyNode`) | Sí |
| `Ctrl+X` / `⌘X` | Portapapeles | Corta el nodo seleccionado y su subrama (`handleCutNode`; bloqueado en raíz) | Sí |
| `Ctrl+V` / `⌘V` | Portapapeles | Pega la subrama clonada con nuevos IDs como hija del nodo seleccionado (`handlePasteNode`) | Sí |
| `Ctrl+F` / `⌘F` | Búsqueda | Alterna la barra `FilterBar` (`setIsFilterBarOpen`) | Sí |
| `Ctrl++` / `Ctrl+-` / `Ctrl+0` | Zoom | Acerca (`×1.15`), aleja (`÷1.15`) o restablece al `100%` en `MindMapCanvas` | Sí |
| `Alt+O` | Paneles | Alterna el panel izquierdo `OutlineView` (`setIsOutlineOpen`) | Sí |
| `Alt+P` | Paneles | Alterna el panel derecho `ToolPanel` (`setIsToolPanelOpen`) | Sí |
| `Tab` o `Insert` | Estructura | Crea un nuevo nodo hijo del nodo seleccionado (`handleAddChild`) | Sí |
| `Enter` | Estructura | Crea un nuevo nodo hermano al mismo nivel (`handleAddSibling`) | Sí |
| `F2` | Edición | Activa la edición inline del nodo seleccionado (`setEditingNodeId(selectedNodeId)`) | Sí |
| `Espacio` (`' '`) | Estructura | Pliega o despliega la rama del nodo seleccionado (`handleToggleFold`) | Sí |
| `Delete` o `Backspace` | Estructura | Elimina el nodo o los nodos seleccionados y sus hijos (`handleDeleteNode`; bloqueado en raíz) | Sí |
| `Escape` | Navegación | En campo de texto: desenfoca y limpia `editingNodeId`. Con modal abierto: ejecuta `onCloseModals()`. En lienzo: desactiva Modo Selección (`isSelectionMode`) y selecciona la raíz (`mindMap.rootId`) | Sí (en lienzo) |
| `ArrowUp` | Navegación | Si el nodo tiene `parentId` e índice `> 0`, selecciona el hermano anterior (`parent.children[idx - 1]`) | Sí |
| `ArrowDown` | Navegación | Si el nodo tiene `parentId` e índice `< length - 1`, selecciona el hermano siguiente (`parent.children[idx + 1]`) | Sí |
| `ArrowRight` | Navegación | En raíz: primer hijo con `side === 'right'`. En rama `right` desplegada con hijos: `children[0]`. En rama `left`: sube a `parentId` | Sí |
| `ArrowLeft` | Navegación | En raíz: primer hijo con `side === 'left'`. En rama `left` desplegada con hijos: `children[0]`. En rama `right`: sube a `parentId` | Sí |

### 9.1.2. Edición Inline en Nodo (`NodeHeaderRow.tsx`) y Panel de Esquema (`OutlineView.tsx`)

| Contexto | Tecla | Acción exacta |
| --- | --- | --- |
| **Edición inline en nodo** (`NodeHeaderRow.tsx`) | `Enter` | Confirma el texto editado y cierra el editor (`!e.shiftKey`) |
| **Edición inline en nodo** (`NodeHeaderRow.tsx`) | `Shift+Enter` | Inserta un salto de línea dentro del nodo (texto multilínea) |
| **Edición inline en nodo** (`NodeHeaderRow.tsx`) | `Alt+S` | Divide el nodo en la posición exacta del cursor (`onSplitAtCursor`) |
| **Edición inline en nodo** (`NodeHeaderRow.tsx`) | `Escape` | Cancela los cambios y cierra el editor |
| **Lienzo vacío** (`MindMapCanvas.tsx`) | `Ctrl/Cmd+Clic` | Crea un Nodo Flotante (post-it) en las coordenadas del cursor (`handleAddFreeNode`) |
| **Lienzo / Nodos** (`MindMapCanvas.tsx`) | `Ctrl/Cmd+Clic` en nodo | Alterna el nodo dentro de la selección múltiple (`toggleNodeSelection`) |
| **Lienzo / Nodos** (`MindMapCanvas.tsx`) | `Shift+Clic` en nodo | Selecciona un rango de hermanos (`selectRangeSiblings`) |
| **Lienzo vacío** (`MindMapCanvas.tsx`) | `Shift+arrastrar` (o Modo Selección) | Dibuja el rectángulo *marquee* de selección múltiple |
| **Edición inline en `OutlineView`** (`OutlineView.tsx`) | `Enter` | Cierra la edición (`setEditingId(null)`) y añade un nodo hermano (`onAddSibling`) |
| **Edición inline en `OutlineView`** (`OutlineView.tsx`) | `Tab` | Previene el salto de foco, cierra la edición y añade un nodo hijo (`onAddChild`) |
| **Edición inline en `OutlineView`** (`OutlineView.tsx`) | `Escape` | Cierra la edición (`setEditingId(null)`) |
| **Etiquetas (`TagManager` en `ContentTab`)** | `Enter` | Añade la etiqueta si no está duplicada |

### 9.1.3. Paleta de Comandos (`CommandPaletteModal.tsx`)

Apertura y cierre global con **`Ctrl+K` / `⌘K`**. Incluye **9 pestañas de filtro** (`Todos`, `Acciones`, `Nodos`, `Temas`, `Diseño`, `Formas`, `Sombras`, `Vistas`, `Archivo`); la categoría interna `historial` no posee pestaña propia pero aparece en `Todos` y por palabra clave.

| Entrada / Tecla | Tipo | Comportamiento verificado en `CommandPaletteModal.tsx` |
| --- | --- | --- |
| `>` al inicio | Prefijo de filtro | Muestra únicamente comandos y acciones (excluye resultados de categoría `nodos`) |
| `@` al inicio | Prefijo de filtro | Muestra únicamente nodos del mapa (`category === 'nodos'`) |
| `↑` | Navegación | Mueve la selección al resultado anterior (circular con `%`) |
| `↓` | Navegación | Mueve la selección al resultado siguiente (circular con `%`) |
| `Enter` (`↵`) | Ejecución | Ejecuta el comando seleccionado si no está `disabled` y cierra la paleta |
| `Escape` | Cierre | Cierra la paleta sin ejecutar ningún comando |

> **Nota sobre el prefijo `#`**: el comentario en `CommandPaletteModal.tsx` menciona `#` y el placeholder sugiere `#tag`, pero el parser real de `filteredCommands` únicamente implementa los prefijos `>` y `@`; escribir `#etiqueta` funciona mediante coincidencia de subcadena sobre `keywords` y `description` (donde los nodos exponen sus `#tags`), no como prefijo exclusivo.

### 9.1.4. Línea de Tiempo del Historial (`HistoryTimelineModal.tsx`)

Apertura con **`Ctrl+Shift+H` / `⌘Shift+H`**.

| Tecla | Acción exacta |
| --- | --- |
| `↑` | Selecciona la entrada anterior dentro de `filteredEntries` |
| `↓` | Selecciona la entrada siguiente dentro de `filteredEntries` |
| `Enter` | Si `selectedEntry && !selectedEntry.isCurrent`, ejecuta `onJumpToHistory(selectedEntry.index)` y cierra el modal |
| `Escape` | Cierra el modal sin restaurar |

### 9.1.5. Motores de Presentación (`Clásica`, `Dinámica` y `Elaborada 3D`)

| Tecla | Clásica (`PresentationMode`) | Dinámica (`CanvasPresentationHUD`) | Elaborada 3D (`ElaboratePresentationSystem`) |
| --- | --- | --- | --- |
| `→` | Siguiente diapositiva | Siguiente marco | Siguiente tarjeta |
| `Espacio` | Siguiente diapositiva | Siguiente marco | Siguiente tarjeta |
| `Enter` | Siguiente diapositiva | — | — |
| `PageDown` | — | — | Siguiente tarjeta |
| `←` | Diapositiva anterior | Marco anterior | Tarjeta anterior |
| `PageUp` | — | — | Tarjeta anterior |
| `Backspace` | Volver tras salto (`jumpHistory`) | Marco anterior | Tarjeta anterior |
| `E` | Abrir / cerrar `Opciones` | — | — |
| `O` / `Home` | — | Alternar `Vista General` | Alternar `Vista Panorámica` |
| `N` | — | Mostrar / ocultar `Nota Detallada` | — |
| `Ctrl+Z` | — | Deshacer en marcos (`Editor`) | — |
| `Ctrl+Y` / `Ctrl+Shift+Z` | — | Rehacer en marcos (`Editor`) | — |
| `Esc` | Cierra `Opciones`; si no está abierto, sale | Sale al editor normal | Si está en `Presentar`, vuelve a `Editor Espacial`; si no, sale |

> **Desactivación en campos de texto**: en Clásica y Elaborada 3D estos atajos se ignoran mientras el foco está en un `<input>` o `<textarea>` (por ejemplo, al editar dentro de `SlideDetailModal`).

### 9.1.6. Comparativa con `ShortcutsModal.tsx` (17 atajos exactos)

El modal **`Atajos de Teclado`** lista literalmente **17 filas** agrupadas en 6 categorías internas (`cat`). La columna derecha indica si cada combinación tiene listener activo en `useKeyboardShortcuts.ts`:

| # | Etiqueta literal (`key`) | Categoría (`cat`) | Descripción literal (`desc`) | Estado real en `useKeyboardShortcuts.ts` |
| ---: | --- | --- | --- | --- |
| 1 | `Tab / Insert` | `Nodos` | Crear nuevo nodo hijo del nodo seleccionado | Activo |
| 2 | `Enter` | `Nodos` | Crear nuevo nodo hermano al mismo nivel | Activo |
| 3 | `Shift + Enter` | `Edición` | Salto de línea multilínea dentro del nodo | Activo en `NodeHeaderRow.tsx` (edición inline) |
| 4 | `F2 / Doble Clic` | `Edición` | Editar el texto del nodo en el mapa | Activo (`F2` global; doble clic en nodo) |
| 5 | `Supr / Delete` | `Nodos` | Eliminar el nodo seleccionado y sus hijos | Activo (`Delete` y `Backspace`) |
| 6 | `Espacio (Space)` | `Navegación` | Plegar o desplegar la rama del nodo | Activo |
| 7 | `Flechas (↑ ↓ ← →)` | `Navegación` | Navegar rápidamente entre nodos y ramas | Activo |
| 8 | `Escape` | `Navegación` | Volver al nodo raíz o cancelar edición | Activo |
| 9 | `Ctrl + Z` | `Historial` | Deshacer la última acción | Activo (también `⌘Z`) |
| 10 | `Ctrl + Y` | `Historial` | Rehacer la acción deshecha | Activo (también `⌘Y`, `Ctrl+Shift+Z`, `⌘Shift+Z`) |
| 11 | `Ctrl + C / X / V` | `Portapapeles` | Copiar, cortar y pegar ramas completas | Activo (también `⌘C / X / V`) |
| 12 | `Ctrl + K / ⌘K` | `Navegación` | Abrir paleta de comandos rápida y búsqueda de nodos | Activo (prioridad máxima) |
| 13 | `Ctrl + F` | `Vistas` | Abrir la barra de búsqueda y filtrado | Activo (también `⌘F`) |
| 14 | `Alt + O` | `Vistas` | Mostrar u ocultar el panel lateral de esquema | Activo |
| 15 | `Alt + P` | `Vistas` | Mostrar u ocultar el panel de propiedades | Activo |
| 16 | `F5` | `Vistas` | Iniciar el modo presentación de diapositivas | Activo (alterna `isPresentationMode`) |
| 17 | `F11` | `Vistas` | Alternar modo pantalla completa | Activo (`useKeyboardShortcuts.ts` + `App.tsx`, desde `v3.0`) |

> **Actualización de cobertura de atajos (`v3.0–v3.2`)**:
> - **`Ctrl+S`**, **`F11`**, **`?`** y **`Ctrl+-` / `Ctrl+0` / `Ctrl++`** quedaron **conectados con listeners reales** en `v3.0` (`useKeyboardShortcuts.ts`, `App.tsx` y `MindMapCanvas.tsx`).
> - En `v3.1` se añadieron **`Ctrl+A`**, **`Alt+S`** (división en cursor), **`Alt+Shift+C`** y **`Alt+Shift+V`**.
> - **Atajos activos aún no listados en `ShortcutsModal.tsx`**: `Ctrl+Shift+Z` / `⌘Shift+Z` (rehacer), `Ctrl+Shift+H` / `⌘Shift+H` (Historial), `Backspace` (eliminar), `Ctrl+A`, `Alt+S`, `Alt+Shift+C/V` y `Ctrl+Clic` (nodo flotante / multi-selección).

---

## 9.2. Tabla maestra de catálogos, colecciones y límites reales del sistema

| Categoría / Recurso | Cantidad exacta | Detalle / Valores literales | Fuente verificada |
| --- | ---: | --- | --- |
| **Modos de layout y motor híbrido (`LayoutType` + `NodeChildLayout`)** | **2 polares + 8×3×2** | Polares globales: `radial`, `circular`. Motor híbrido de 2 pasadas (`hybridLayout.ts`): **8 flujos** (`left`, `right`, `both`, `both-vertical`, `up`, `down`, `tree-up`, `tree-down`) × **3 alineaciones** (`start`, `center`, `end`) × **2 densidades** (`1×`, `2×`) combinables por rama y persistidos en `.mm` (`CHILD_NODES_LAYOUT`) | `src/utils/layoutEngine.ts`, `src/utils/hybridLayout.ts`, `ChildLayoutSelector.tsx` |
| **Numeración jerárquica automática (`AutoNumberingMode`)** | **3 + Ninguna** | `none`, `decimal` (`1.2.3`), `roman` (`I.II`), `letters` (`A.B`) — global o por rama, sin mutar `node.text` | `src/utils/nodeNumbering.ts` |
| **Estilos de llave en Nodos Resumen (`braceStyle`)** | **3** | `curly` (`{`), `bracket` (`[`), `line` (`\|`) | `CanvasSummariesLayer.tsx` |
| **Formas de nodo (`NodeShape`)** | **10** | `bubble`, `fork`, `rectangle`, `square`, `oval`, `circle`, `pill`, `hexagon`, `arrow`, `star` *(la Paleta expone 9: omite `square`)* | `src/types/mindmap.ts`, `ShapeSelector.tsx` |
| **Modos de relleno (nodo y nube)** | **5** | `color`, `gradient`, `pattern`, `image`, `transparent` | `BackgroundModeSelector.tsx` |
| **Tramas SVG (nodo y nube)** | **8** | `dots`, `lines`, `stripes`, `grid` (alias `squares`), `isometric` (alias `triangles`), `diamonds`, `honeycomb` (alias `hexagons`), `crosses` (alias `cross`) | `PatternControls.tsx`, `src/utils/storage.ts` |
| **Patrones de fondo del lienzo** | **6** | `none`, `dots`, `lines`, `squares`, `triangles`, `hexagons` | `CanvasBackgroundLayer.tsx`, `ThemeTab.tsx` |
| **Estilos de línea de borde y arista** | **6** | `solid`, `dashed`, `dotted`, `double`, `zigzag`, `wavy` *(más 3 formas de punto: `circle`, `square`, `diamond`)* | `LineStyleSelector.tsx`, `src/types/mindmap.ts` |
| **Formas de arista (`EdgeStyle`)** | **8** | **7** en selector local (`bezier`, `linear`, `sharp`, `horizontal`, `bracket-bevel-45`, `bracket-square`, `bracket`) y **7** en selector global (`bezier`, `linear`, `sharp`, `horizontal`, `bracket`, `bracket-square`, `hidden`) | `NodeEdgeSection.tsx`, `ThemeTab.tsx` |
| **Perfiles de grosor Ribbon (`EdgeProfile`)** | **4** | `uniform`, `tapered`, `spindle`, `hourglass` | `src/types/mindmap.ts`, `NodeEdgeSection.tsx` |
| **Formas de nube (`CLOUD_SHAPES`)** | **6** | `cloud-scallop`, `bubble`, `rectangle`, `hexagon`, `oval`, `star` *(2 aliases heredados en TS: `round-rectangle` y `arc`, migrados a `rectangle` por `normalizeNode`)* | `CloudsTab.tsx`, `src/utils/storage.ts` |
| **Capas de sombra independientes** | **6** | `textShadow` (CSS `text-shadow`), `imageShadow` (`drop-shadow`), `nodeShadow` (`box-shadow` / `drop-shadow`), `cloud.shadow` (máscara SVG + `blur`), `edgeShadow` (dual local/global), `connector.shadow` (`drop-shadow`) | Cap. 4 §4.6 |
| **Temas del mapa (`THEMES`)** | **8** | `default`, `rainbow`, `dark`, `forest`, `sunset`, `minimal`, `blueprint`, `honeycomb` | `src/utils/themes.ts` |
| **Fondos predefinidos del lienzo** | **12** | `BACKGROUND_PRESET_THEMES` (categorías `light`, `paper`, `technical`, `creative`, `dark`) | `src/utils/themes.ts` |
| **Temas de interfaz UI (`UI_THEMES`)** | **3** | `claro`, `oscuro`, `sepia` (independientes de los 8 temas del mapa) | `src/utils/uiTheme.ts` |
| **Paleta fija de color (`EDUCATIONAL_COLOR_PRESETS`)** | **16** | Cuadrícula `8×2`: 8 fondos de estudio + 8 tintas y énfasis | `ColorPicker.tsx` |
| **Tipografías offline (`FONT_CATALOG`)** | **18** | Fuentes locales empaquetadas sin CDN (selector para título, cuerpo y `FontGalleryModal`) | `src/utils/fonts.ts`, Cap. 3 |
| **Galería Vectorial Interna (`VECTOR_GALLERY`)** | **297** | **6 colecciones**: `tematicas` (`34`), `bocetos` (`10`), `personajes` (`6`), `marcas` SVGL (`48`), `videojuegos` RPG (`48`), `doodles` (`151`); **6 categorías** temáticas (+ `Todas`); **8 colores de acento** (`64` ítems compatibles) | `src/utils/vectorGallery.ts`, Cap. 3 §3.10 |
| **Iconos vectoriales Lucide (`VECTOR_ICON_PACK`)** | **369** | **12 categorías** + **8 etiquetas rápidas** (`QUICK_SEARCH_TAGS`). `IconsTab` muestra los primeros `120` coincidentes; `IconPackModal` lista los `369` sin recorte | `src/utils/vectorIconPack.tsx`, Cap. 5 §5.2 |
| **Imágenes adjuntas por nodo** | **4** | `MAX_NODE_IMAGES = 4`; **12 presets** de composición (`9` `grouped`, `3` `per-slot`); **8 posiciones** perimetrales en brújula (`+ between` y `fit` legacy en `grouped`) | `ContentTab.tsx`, Cap. 3 |
| **Plantillas (`ALL_TEMPLATES` + `BLANK_MAP`)** | **22 + 1** | **22** plantillas en `ALL_TEMPLATES` (`10` en `sampleMaps.ts`, `11` en `additionalTemplates.ts`, `1` en `userManualTemplate.ts`) + **`BLANK_MAP`** (`3` nodos, `0` conectores) | `src/utils/sampleMaps.ts`, Cap. 6 §6.5 |
| **Pasos de historial (`MAX_HISTORY_STEPS`)** | **64** | Pila inmutable `historyPast` truncada a `64` estados | `src/hooks/useMindMapStore.ts:17` |
| **Propiedades en `extractNodeStyleBundle`** | **75** | Propagación completa (`Aplicar a Hijos` / `Aplicar a Hermanos`): forma, cola, dimensiones, fondo, borde, sombras de nodo/texto/imagen, tipografía de título y arista | `src/hooks/useMindMapStore.ts:145-223` |
| **Puntos de autoguardado (`saveCurrentMap`)** | **36** | Invocaciones automáticas en el store tras cada mutación del mapa | `src/hooks/useMindMapStore.ts` |
| **Modales (`src/components/Modals/`)** | **13** | `CommandPaletteModal`, `ConnectorModal`, `ExportImportModal`, `FontGalleryModal`, `HistoryTimelineModal`, `IconPackModal`, `ImageExportModal`, `PdfExportModal`, `PresentationExportModal`, `SavedMapsModal`, `ShortcutsModal`, `TemplatesModal`, `VectorGalleryModal` | `src/components/Modals/` |
| **Modos de presentación** | **3** | `Clásica` (`PresentationMode`), `Dinámica` (`CanvasPresentationHUD`), `Elaborada 3D` (`ElaboratePresentationSystem`) | Cap. 7 |
| **Tamaños de MiniMapa** | **3** | `compact` (`S`: `w-44 h-24`, default), `medium` (`M`: `w-56 h-32`), `large` (`L`: `w-72 h-44`) | `MiniMap.tsx` |
| **Claves `localStorage`** | **5** | `freemind_current_map_v1`, `freemind_saved_maps_index_v1`, `freemind_map_{id}`, `freemind_ui_theme_v1`, `mindmap_minimap_size` | `storage.ts`, `uiTheme.ts`, `MiniMap.tsx` |
| **Tamaños de papel PDF (`PAPER_SIZES_MM`)** | **7** | `A4` (`210×297 mm`), `A3` (`297×420 mm`), `A2` (`420×594 mm`), `Letter` (`215.9×279.4 mm`), `Legal` (`215.9×355.6 mm`), `Tabloid` (`279.4×431.8 mm`), `Poster` (ajuste proporcional) | `src/utils/pdfExporter.ts`, `PdfExportModal.tsx` |
| **Modos de paginación PDF** | **5** | `single` (1 hoja), `grid-2x1` (2 págs.), `grid-2x2` (4 págs.), `grid-3x2` (6 págs.), `grid-3x3` (9 págs.) | `PdfExportModal.tsx`, `pdfExporter.ts` |
| **Área de patrón de lienzo (`canvasBounds`)** | **40000×40000 px** | Coordenadas `-20000` a `+20000` en X e Y | `CanvasBackgroundLayer.tsx`, Cap. 5 |
| **Paginación en Presentación Clásica** | **6 / 9 / 4–6** | Cuerpo con imagen: `4` párrafos / `280` caracteres. Cuerpo sin imagen: `6` párrafos / `450` caracteres. Notas: `9` líneas / `550` caracteres (mín. `4` líneas). Subtemas: `6` tarjetas por diapositiva. Conexiones cruzadas: hasta `3` tarjetas | `PresentationMode.tsx`, Cap. 7 §7.2 |

---

## 9.3. Tabla maestra de formatos de exportación e importación

| Formato / Extensión | Dirección | Contenido y fidelidad | Modal de acceso |
| --- | --- | --- | --- |
| **`.mm`** (Freeplane / FreeMind XML) | Exportar e Importar | Árbol XML estándar compatible con Freeplane y FreeMind. En importación se activa para cualquier archivo seleccionado que no termine en `.json` (`accept=".mm,.json,.xml"`). | `ExportImportModal` |
| **`.json`** (Copia completa JSON) | Exportar e Importar | Respaldo íntegro (`JSON.stringify(mindMap, null, 2)`): nodos, posiciones, estilos, notas, conectores, nubes y presentaciones. En importación exige `parsed.rootId && parsed.nodes`. | `ExportImportModal` |
| **`.xml`** | Importar | Aceptado en el selector `accept=".mm,.json,.xml"`; se procesa con `importFromFreeplaneXML`. | `ExportImportModal` |
| **`_portable.html`** (HTML autónomo) | Exportar | Documento HTML único e independiente para abrir sin conexión ni servidor. | `ExportImportModal` |
| **`.md`** (Markdown) | Exportar y Copiar | Tres modos en `ImageExportModal` (`Encabezados #`, `Viñetas -`, `Checklist [ ]`) con switches para `body`, `notes`, `links`, `tags` y `connectors`. En `ExportImportModal` descarga directamente modo `headers` con los 5 bloques incluidos. | `ExportImportModal`, `ImageExportModal` (pestaña `Esquemas & Notas`) |
| **`.opml`** (OPML 2.0 XML) | Exportar y Copiar | Jerarquía estándar XML compatible con gestores de esquemas. | `ExportImportModal`, `ImageExportModal` (pestaña `Esquemas & Notas`) |
| **`.pdf`** (Vectorial directo e impresión) | Exportar | Descarga directa (`downloadDirectPdf`) o impresión nativa (`triggerBrowserPdfPrint`). 7 tamaños de papel, orientación `auto`/`landscape`/`portrait`, 5 modos de mosaico, fondo y cabecera/pie opcionales, marcas de corte de `15 mm`. | `PdfExportModal` |
| **`.svg`** (Vectorial puro) | Exportar | Gráficos vectoriales sin pérdida. `PdfExportModal` ofrece descarga vectorial; `ImageExportModal` ofrece vista previa y descarga con fondo `transparent`, `theme` o `white`. | `PdfExportModal`, `ImageExportModal` (pestaña `Imagen`) |
| **`.png`** (Alta resolución) | Exportar y Copiar | Escalas `1x`, `2x Retina` y `4x Ultra`; fondos `transparent`, `theme` o `white`. Único formato con botón `Copiar Imagen PNG` al portapapeles. | `ImageExportModal` (pestaña `Imagen`) |
| **`.jpeg`** (Comprimido) | Exportar | Escalas `1x`, `2x Retina` y `4x Ultra`; sin canal alfa (deshabilita `transparent`). | `ImageExportModal` (pestaña `Imagen`) |
| **`.odp`** (LibreOffice / OpenOffice ODF) | Exportar | Formato por defecto y preferido para diapositivas. Soporta los 3 orígenes (`classic`, `dynamic`, `elaborate`), rango `Desde`/`Hasta`, `16:9` o `4:3`, 3 estilos (`map`, `dark`, `light`), portada y notas del orador. | `PresentationExportModal` (pestaña `Ofimática`) |
| **`.pptx`** (Microsoft PowerPoint) | Exportar | Mismas opciones de rango, proporción, estilo visual, portada y notas del orador que `.odp`. | `PresentationExportModal` (pestaña `Ofimática`) |
| **`.mp4` (H.264) / `.webm` (VP9)** | Exportar | Video **sin pista de audio** a `30 FPS`, `1080p` (`1920×1080`) o `720p` (`1280×720`). Duración individual `1–60 s` por diapositiva; detección automática de códec con `getSupportedVideoFormats()`. En `Dinámica` y `Elaborada 3D` (con `>= 2` marcos/tarjetas) graba vuelo continuo de cámara sin cortes (`1.0 s` y `1.1 s` de transición). | `PresentationExportModal` (pestaña `Video Cinemático`) |

---

## 9.4. Tabla maestra de claves `localStorage`

Se verificaron las **5 claves reales** escritas en `localStorage` por todo el código fuente (`src/`):

| Clave | Archivo fuente | Formato / Esquema | Valor por defecto | Cuándo se escribe / elimina |
| --- | --- | --- | --- | --- |
| `freemind_current_map_v1` | `src/utils/storage.ts` | JSON de `MindMap` | Si falta, falla el parseo o el `id` guardado es `'map-tutorial-freeplane'` o `'map-tutorial-v1'`, devuelve `TUTORIAL_MAP` | Se escribe mediante `safeLocalStorageSetItem` en cada llamada a `saveCurrentMap` (36 puntos en `useMindMapStore.ts`) |
| `freemind_saved_maps_index_v1` | `src/utils/storage.ts` | JSON de `SavedMapMeta[]`: `{ id, title, updatedAt, nodeCount }` | Si falta o falla el parseo, devuelve un arreglo sintético de 1 elemento apuntando a `TUTORIAL_MAP` | Se actualiza en `updateSavedMapsIndex` (invocado por `saveCurrentMap` y por `HistoryTimelineModal` al bifurcar una copia) y se filtra en `deleteMapById` o al desalojar por cuota |
| `freemind_map_{id}` | `src/utils/storage.ts` | JSON de `MindMap` (una clave por cada `id`) | Si no existe al llamar `loadMapById(id)`, hace fallback leyendo `freemind_current_map_v1` si su `id` coincide; si no, devuelve `null` | Se escribe en `updateSavedMapsIndex` y se elimina en `deleteMapById(id)` o por desalojo automático ante `QuotaExceededError` |
| `freemind_ui_theme_v1` | `src/utils/uiTheme.ts` | Cadena literal: `'claro'` \| `'oscuro'` \| `'sepia'` | Si falta o es inválida, evalúa `prefers-color-scheme: dark` → `'oscuro'` o `'claro'` | Se escribe en `applyUiTheme(theme)` al cambiar el tema de la interfaz; también actualiza `data-theme` y la clase `.dark` en `<html>` |
| `mindmap_minimap_size` | `src/components/organisms/canvas/MiniMap.tsx` | Cadena literal: `'compact'` \| `'medium'` \| `'large'` | `'compact'` (`S`: `w-44 h-24`) | Se escribe en `handleSizeChange(newSize)` al pulsar `S`, `M` o `L` en la cabecera del MiniMapa |

> **Recuperación ante límite de cuota (`safeLocalStorageSetItem`)**: captura `QuotaExceededError`, `NS_ERROR_DOM_QUOTA_REACHED`, `code === 22` o `code === 1014`. Si `getSavedMapsIndex().length > 2`, elimina la última entrada del índice (`list[list.length - 1]`) siempre que no sea `TUTORIAL_MAP.id` ni `'map-tutorial-v1'`, borra `freemind_map_${oldest.id}`, reescribe el índice recortado y reintenta la escritura original.

---

## 9.5. Tabla rápida de rangos numéricos clave

| Ámbito | Parámetro / Propiedad | Mínimo | Máximo | Paso | Valor por defecto |
| --- | --- | ---: | ---: | ---: | --- |
| **Zoom del lienzo** | Rueda y botones `ZoomIn`/`ZoomOut` (`MindMapCanvas.tsx`) | `0.2` (`20%`) | `2.5` (`250%`) | `×1.15` / `÷1.15` (botones) | `1.0` (`100%`) |
| **Zoom automático** | Ajustar vista (`handleFitView`) | `0.35` (`35%`) | `1.25` (`125%`) | — | Calculado por bounding box |
| **Zoom cámara** | Vuelo en Presentación Dinámica (`flyCameraToBounds`) | `0.35` (`35%`) | `3.2` (`320%`) | — | Calculado por marco |
| **Zoom foco nodo** | Centrar nodo desde Esquema/Paleta | `max(zoom, 1.15)` | — | — | `1.15` (`115%`) |
| **Texto del nodo** | Tamaño título (`fontSize` en `CompactTextToolbar`) | `10 px` | `36 px` | `1 px` | `14 px` |
| **Texto del cuerpo** | Tamaño cuerpo (`bodyFontSize` en `CompactTextToolbar`) | `9 px` | `24 px` | `1 px` | `12 px` |
| **Catálogo de fuentes** | Vista previa (`FontGalleryModal.tsx`) | `12 px` | `30 px` | `2 px` | `18 px` |
| **Iconos del nodo** | Tamaño (`iconSize` en `IconsTab`) | `10 px` | `36 px` | `1 px` | `14 px` |
| **Progreso del nodo** | Barra de progreso (`progress`) | `0 %` | `100 %` | `5 %` | `undefined` (`Sin asignar`) |
| **Imágenes del nodo** | Ranuras simultáneas (`MAX_NODE_IMAGES`) | `0` | `4` | `1` | `0` |
| **Imágenes (`per-slot`)** | Tamaño individual / Rotación individual | `28 px` / `-45°` | `240 px` / `+45°` | `4 px` / `1°` | `60 px` / `0°` |
| **Imágenes (`grouped`)** | Ancho del bloque / imagen única | `60 px` | `500 px` | `10 px` | `140 px` |
| **Dimensiones nodo** | `customWidth` / `customHeight` | `0` (`Auto`) | `600 px` / `400 px` | `10 px` | `undefined` (`Auto`) |
| **Cola de burbuja** | `tailLength` / `tailWidth` / `tailOffset` | `0 px` / `8 px` / `15 %` | `64 px` / `54 px` / `85 %` | `2 px` / `2 px` / `5 %` | `18 px` / `18 px` / `50 %` |
| **Horquilla** | Altura del gancho (`forkHookHeight`) | `2 px` | `24 px` | `2 px` | `6 px` |
| **Rectángulo / Cuadrado** | Radio / Bisel (`rectRadius`) | `0 px` | `32 px` | `1 px` (stepper `±2 px`) | `0` / `8` / `6` / `10 px` según esquina *(rombo clamp `<= 14 px`)* |
| **Óvalo** | Rotación (`ovalRotation`) | `-90°` *(clamp `-180°`)* | `+90°` *(clamp `+180°`)* | `1°` (stepper `±5°`) | `0°` |
| **Flecha** | Proporción de punta (`arrowTipRatio`) | `15 %` (`0.15`) | `50 %` (`0.50`) | `1 %` | `32 %` (`0.32`) |
| **Trama de nodo / nube** | Tamaño / Opacidad | `8 px` / `10 %` | `40 px` / `100 %` | `1 px` / `1 %` | `16 px` / `40 %` |
| **Patrón de lienzo** | Tamaño / Opacidad (`ThemeTab.tsx`) | `12 px` / `5 %` | `64 px` / `100 %` | `2 px` / `1 %` | `24 px` / `45 %` (o tema) |
| **Borde (nodo y nube)** | Grosor (`borderWidth`) | `0 px` | `10 px` | `0.5 px` | UI `2.5 px` (nodo) / `1.5 px` (nube); render raíz `0 px`, hijo `1.5 px` |
| **Arista global** | Grosor (`edgeWidth` en `ThemeTab.tsx`) | `1 px` | `8 px` | `0.5 px` | `2.5 px` |
| **Estilos de línea** | Guión / Espacio (borde y arista local) | `2 px` / `2 px` | `32 px` / `32 px` | `1 px` | `10 px` / `11 px` *(global: `4–32`, `2–24`, def `10` / `8 px`)* |
| **Estilos de línea** | Puntos: separación (`borderDotSpacing` / `edgeDotSpacing`) | `2 px` (borde) / `4 px` (arista) | `24 px` (borde y global) / `32 px` (arista local) | `1 px` | `9 px` |
| **Estilos de línea** | Doble: separación (`borderGap` / `edgeBorderGap`) | `1 px` (borde) / `2 px` (arista) | `16 px` (borde y local) / `14 px` (global) | `0.5 px` (borde/global) / `1 px` (local) | `4 px` |
| **Estilos de línea** | Zigzag: altura / frecuencia | `2 px` / `6 px` *(global `3`/`8`)* | `20 px` / `40 px` | `0.5 px` / `1 px` | `9.5 px` / `19 px` *(global `8`/`16 px`)* |
| **Estilos de línea** | Ondulado: altura / ancho | `2 px` / `12 px` *(arista local `8`, global `3`/`10`)* | `20 px` / `60 px` *(arista `50`)* | `0.5 px` / `1 px` | `10 px` / `36 px` *(global `8`/`24 px`)* |
| **Sombra #1 (Texto)** | Desenfoque (`textShadowBlur`) | `1 px` | `16 px` | `1 px` | `3` / `4` / `8 px` (`soft` / `medium` / `glow`) |
| **Sombra #2 (Imagen)** | Desenfoque (`imageShadowBlur`) | `2 px` | `24 px` | `1 px` | `4` / `8` / `14` / `12 px` |
| **Sombra #3 (Nodo)** | Desenfoque / Offset Y | `1 px` / `0 px` | `40 px` / `30 px` | `1 px` | `8`/`3`, `14`/`6`, `24`/`10`, `16`/`0 px` |
| **Sombra #4 (Nube)** | Intensidad / Desenfoque / Offset Y | `10 %` / `4 px` / `0 px` | `95 %` / `48 px` / `30 px` | `1 %` / `1 px` / `1 px` | `40 %` / `24 px` / `10 px` (`island`) |
| **Sombra #5 (Arista)** | Desenfoque / Offset Y | `1 px` / `0 px` | `20 px` / `16 px` | `1 px` | `4`/`2`, `8`/`4`, `6`/`0 px` |
| **Sombra #6 (Conector)** | Desenfoque / Offset Y | `1 px` / `0 px` | `20 px` / `16 px` | `1 px` | `4`/`2`, `8`/`4`, `6`/`0 px` *(helper `10`/`4`, `8`/`0 px`)* |
| **Nube** | Opacidad de fondo / Arco / Esponjosidad | `0 %` / `20 px` / `10 %` | `100 %` / `90 px` / `55 %` | `1 %` / `2 px` / `1 %` | `8 %` / `36 px` / `28 %` (`classic`) |
| **Nube** | Margen horizontal / vertical extra | `-50 px` | `200 px` | `5 px` | `0 px` (`+18 px` base en `computeCloudBounds`) |
| **Espaciado del mapa** | Horizontal / Vertical (`ThemeTab.tsx`) | `20 px` / `4 px` | `150 px` / `60 px` | `2 px` | `54 px` / `14 px` |
| **Conector libre** | Grosor / Curvatura inicial | `1 px` / `-150` | `8 px` / `150` | `1 px` / `1` | `2 px` / `-50` |
| **Exportación PDF** | Márgenes de hoja (`MARGIN_OPTIONS` / default) | `4 mm` | `14 mm` | Presets `4` / `8` / `14 mm` | `6 mm` (`options.marginMm ?? 6`) |
| **Exportación PDF** | Marcas de corte en mosaico (`cut-mark`) | — | — | Fijo | `15 mm × 15 mm` *(la etiqueta de UI menciona «solapamiento de 15mm», pero los `viewBox` de `calculatePaginationGrid` dividen sin solape)* |
| **Elaborada 3D** | Rotación / Escala de tarjeta (`SlideDetailModal`) | `-180°` / `0.50x` | `+180°` / `2.50x` | `1°` / `0.05` | `0°` / `1.00x` |
| **Video sin audio** | Duración por diapositiva (`PresentationExportModal`) | `1 s` | `60 s` | `1 s` | `4 s` (`secondsPerSlide`) |
| **Video sin audio** | Transición de cámara continua | — | — | Fijo | `1.0 s` (Dinámica) / `1.1 s` (Elaborada 3D) |

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada tabla, atajo, catálogo, límite, clave `localStorage` y rango numérico:
- `src/components/Modals/ShortcutsModal.tsx`
- `src/hooks/useKeyboardShortcuts.ts`
- `src/components/Modals/CommandPaletteModal.tsx`
- `src/components/Modals/HistoryTimelineModal.tsx`
- `src/components/molecules/node/NodeHeaderRow.tsx`
- `src/components/OutlineView.tsx`
- `src/components/MindMapCanvas.tsx`
- `src/components/organisms/canvas/MiniMap.tsx`
- `src/components/organisms/toolpanel/ThemeTab.tsx`
- `src/components/Modals/FontGalleryModal.tsx`
- `src/components/Modals/PdfExportModal.tsx`
- `src/components/Modals/ImageExportModal.tsx`
- `src/components/Modals/PresentationExportModal.tsx`
- `src/components/Modals/ExportImportModal.tsx`
- `src/utils/storage.ts`
- `src/utils/uiTheme.ts`
- `src/utils/pdfExporter.ts`
- `src/hooks/useMindMapStore.ts`
- `src/types/mindmap.ts`
- Capítulos cruzados: `doc/manual/01-interfaz-y-navegacion.md`, `02-nodos-esquema-e-historial.md`, `03-texto-tipografias-e-imagenes.md`, `04-estilos-formas-tramas-y-sombras.md`, `05-notas-iconos-nubes-y-mapa.md`, `06-filtros-plantillas-y-guardado.md` y `07-presentaciones.md`


---

## Actualizaciones `v3.5` — Editor de Atajos Personalizables

- **Registro centralizado (`src/utils/shortcutsRegistry.ts`):** `20` atajos configurables (incluyendo `Ctrl+H` para Buscar y Reemplazar) compartidos entre `useKeyboardShortcuts.ts` y `ShortcutsModal.tsx`.
- **Persistencia local:** clave `freemind_custom_shortcuts_v1`.
- **Perfiles integrados:** **`FreeMind Studio`** (valores por defecto) y **`Freeplane Classic`** (`Insert`, `Ctrl+Shift+P`, `Ctrl+Shift+F`, `Ctrl+Alt+P`).
- **Edición y conflictos:** captura interactiva por tecla (`Pulsa una tecla...`), detección de conflictos con aviso ámbar e intercambio en 1 clic, y botón **`Restablecer por defecto`**.
