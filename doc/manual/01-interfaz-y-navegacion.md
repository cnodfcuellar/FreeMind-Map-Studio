# Capítulo 1 — Interfaz, Navegación, Temas de UI y Atajos Globales

FreeMind Map Studio organiza todo el editor alrededor de un espacio de trabajo sin barras de desplazamiento globales (`h-screen w-screen overflow-hidden`) construido con **Atomic Design**. En este capítulo se documentan cada zona de la interfaz, los botones y menús literales, la mecánica exacta de paneo y zoom del lienzo, el MiniMapa radar, la barra de estado, los **3 temas de interfaz** (distintos de los **8 temas del mapa**) y el mapa completo de atajos globales.

---

## 1.1. Anatomía del espacio de trabajo (`MainEditorLayout`)

El componente `src/components/templates/MainEditorLayout.tsx` define la estructura raíz (`flex flex-col h-screen w-screen bg-slate-100 overflow-hidden font-sans text-slate-900 select-none`) con **7 ranuras** en orden fijo de arriba hacia abajo y en capas:

| Orden | Prop (`slot`) | Condición de renderizado | Valor por defecto del flag | Qué monta `src/App.tsx` |
| --- | --- | --- | --- | --- |
| 1 | `menuBar` | `!isPresentationMode` | `isPresentationMode = false` | `UnifiedTopBar` |
| 2 | `toolBar` | `!isPresentationMode` | — | No se monta (las acciones viven integradas en `UnifiedTopBar`) |
| 3 | `filterBar` | `!isPresentationMode && isFilterBarOpen` | `isFilterBarOpen = false` | `FilterBar` (barra plegable de búsqueda y filtros) |
| 4a | `outlineView` | `isOutlineOpen && !isPresentationMode` | `isOutlineOpen = false` | `OutlineView` (cajón lateral izquierdo) |
| 4b | `canvas` | Siempre dentro del área central (`flex-1 relative overflow-hidden flex flex-col`) | — | Controles flotantes + `MindMapCanvas` (oculto si `isOutlineFullscreen`) |
| 4c | `toolPanel` | `isToolPanelOpen && !isOutlineFullscreen && !isPresentationMode` | `isToolPanelOpen = false` | `ToolPanel` (panel lateral derecho de propiedades) |
| 5 | `statusBar` | `!isPresentationMode` | — | `StatusBar` (pie fijo de `24px` / `h-6`) |
| 6 | `presentationOverlay` | `isPresentationMode` | `isPresentationMode = false` | `PresentationMode` (`classic`) o `ElaboratePresentationSystem` (`elaborate`); el modo `dynamic` corre dentro de `MindMapCanvas` |
| 7 | `modals` | Siempre montada (capa independiente) | — | Todos los modales activos de la aplicación |

### Controles flotantes de revelación rápida (`Quick Reveal`)

Dentro de la ranura `canvas`, `src/App.tsx` muestra dos píldoras flotantes cuando los paneles laterales están cerrados:

| Botón literal | Posición y capa | Condición exacta | Tooltip literal | Acción |
| --- | --- | --- | --- | --- |
| `Esquema` | `absolute top-3 left-3 z-20` | `!isOutlineOpen && !isOutlineFullscreen && !isPresentationMode` | `Mostrar panel lateral de esquema (Alt+O)` | Abre el panel lateral izquierdo (`setIsOutlineOpen(true)`) |
| `Propiedades` | `absolute top-3 right-3 z-20` | `!isToolPanelOpen && !isOutlineFullscreen && !isPresentationMode` | `Mostrar panel de propiedades (Alt+P)` | Abre el panel lateral derecho (`setIsToolPanelOpen(true)`) |

### Parámetros URL de arranque directo (`src/App.tsx`)

Al cargar la página, el editor inspecciona `window.location.search` para abrir vistas o estados concretos:

| Parámetro | Valores aceptados | Efecto al iniciar |
| --- | --- | --- |
| `modal` | `templates`, `export`, `pdf`, `image`, `presentationExport`, `history`, `command`, `shortcuts`, `icons`, `fonts`, `saved` | Abre directamente el modal correspondiente |
| `outline` | `true` | Abre el panel `OutlineView` |
| `filter` | `true` | Abre la barra `FilterBar` |
| `toolpanel` | `true` / `false` | Abre o cierra el panel `ToolPanel` |
| `presentation` | `true` | Activa `isPresentationMode` |
| `pType` | `classic`, `dynamic`, `elaborate` | Selecciona el tipo de presentación cuando `presentation=true` |
| `theme` | `claro` (alias `light`), `oscuro` (alias `dark`), `sepia` | Sobrescribe el tema de interfaz inicial |

---

## 1.2. Barra superior unificada (`UnifiedTopBar`)

`src/components/UnifiedTopBar.tsx` renderiza una única cabecera (`<header>`) de altura `h-12 min-h-[46px]`, fondo `var(--chrome-toolbar)`, borde inferior `var(--sp-border)` y capa `z-50`. Gestiona un único estado exclusivo de desplegable (`OpenPopover = 'menu' | 'autoArrange' | 'visibility' | 'presentation' | 'export' | null`): al abrir uno se cierra cualquier otro, y hacer clic fuera de `headerRef` (`document` `mousedown`) cierra el menú abierto. Cambiar a cualquier desplegable distinto de `'menu'` contrae también el acordeón de temas (`isThemesOpen = false`).

Se divide en **3 zonas**: izquierda, píldora central oscura y derecha.

### Zona izquierda: logotipo, `[☰ Menú ▾]` y título editable

1. **Logotipo vectorial**: SVG de `22×22 px` con rectángulo redondeado (`rx="6"`, relleno `#2563eb`), un nodo central blanco (`r="2.6"`), dos nodos secundarios azul claro (`#bfdbfe`, `r="2.1"`) y dos líneas conectoras blancas (`strokeWidth="1.8"`).
2. **Botón `[☰ Menú ▾]`**:
   - **Estilo**: fondo `var(--chrome-bar)`, texto blanco, etiqueta `Menú` oculta por debajo del breakpoint `sm:`.
   - **Tooltip literal**: `Menú principal (Archivo, Insertar, Formato, Ver y Ayuda)`.
   - **Popover**: ancho `w-72`, altura máxima `calc(100vh-64px)` con scroll vertical, fondo `var(--sp-pop)` con `backdrop-blur-md`, cabecera con título `FreeMind Map Studio` y píldora verde `100% Offline`.

#### Sección `Archivo` (5 entradas)

| Entrada literal | Atajo mostrado | Acción exacta |
| --- | --- | --- |
| `Nuevo Mapa` | — | Guarda historial, crea copia de `BLANK_MAP` con `id: map-${Date.now()}` y selecciona `'root'` |
| `Plantillas de Ejemplo` | — | Abre `TemplatesModal` |
| `Mis Mapas Guardados` | — | Abre `SavedMapsModal` |
| `Guardar Ahora` | `Ctrl+S` | Llama a `saveCurrentMap(mindMap)` en `localStorage` |
| `Importar Freeplane (.mm)` | — | Abre `ExportImportModal` |

#### Sección `Insertar y Formato` (7 entradas)

| Entrada literal | Badge / detalle | Prop requerida | Acción exacta |
| --- | --- | --- | --- |
| `Conector de Relación` | — | Obligatoria | Abre `ConnectorModal` tomando `selectedNodeId || mindMap.rootId` como origen |
| `Nube de Rama` | — | Obligatoria | Alterna `node.cloud` en el nodo seleccionado (si no existe, crea nube `cloud-scallop` `#3b82f6`, `opacity: 0.08`, borde discontinuo `1.5px` con sombra) |
| `Pack Iconos Vectoriales` | Píldora `500+` | `onOpenIconPackModal` | Abre `IconPackModal` |
| `Galería de Imágenes Vectoriales` | Píldora `{VECTOR_GALLERY.length}` (`297`: `146` en `GALLERY_METADATA` + `151` doodles SVG) | `onOpenVectorGalleryModal` | Abre `VectorGalleryModal` |
| `Catálogo de Tipografías` | Píldora `{FONT_CATALOG.length}` (`18`) | `onOpenFontGalleryModal` | Abre `FontGalleryModal` con objetivo `'title'` |
| `Temas del Mapa (8)` | Acordeón desplegable (`isThemesOpen`) | `onChangeTheme` | Muestra la lista de los **8 temas** de `THEMES` (`src/utils/themes.ts`) con círculo de color `rootBg` y etiqueta `Activo` en el `mindMap.themeId` vigente |
| `Restablecer Formato del Nodo` | Texto rojo | `onResetFormat` | Limpia forma (vuelve a `'bubble'`), colores, bordes, gradientes, tramas, sombras de nodo/texto/imagen/arista, cola de globo y estilo de cuerpo (`bodyFontSize: 13`, `bodyBold: false`, `bodyItalic: false`, `bodyAlign: 'left'`) |

##### Los 8 temas del mapa incluidos en el acordeón `Temas del Mapa (8)`

| ID (`themeId`) | Nombre literal | Fondo raíz (`rootBg`) | Fondo lienzo (`background`) | Trama (`backgroundPattern`) | Estilo de arista (`edgeStyle`) |
| --- | --- | --- | --- | --- | --- |
| `default` | `Clásico Azul` | `#2563eb` | `#f8fafc` | `dots` | `bezier` |
| `rainbow` | `Arcoíris Vibrante` | `#0f172a` | `#ffffff` | `squares` | `bezier` |
| `dark` | `Modo Oscuro` | `#3b82f6` | `#0f172a` | `dots` | `bezier` |
| `forest` | `Bosque Esmeralda` | `#047857` | `#f0fdf4` | `dots` | `bezier` |
| `sunset` | `Atardecer Cálido` | `#ea580c` | `#fffbeb` | `triangles` | `bezier` |
| `minimal` | `Minimalista Mono` | `#18181b` | `#fafafa` | `none` | `linear` |
| `blueprint` | `Plano Técnico Blueprint` | `#0284c7` | `#0a2540` | `squares` | `sharp` |
| `honeycomb` | `Panal Creativo` | `#d97706` | `#fffdf5` | `hexagons` | `bezier` |

#### Sección `Ver y Ayuda` (7 entradas)

| Entrada literal | Atajo mostrado | Acción exacta |
| --- | --- | --- |
| `Panel de Esquema` | `Alt+O` | Alterna `isOutlineOpen` |
| `Panel de Propiedades` | `Alt+P` | Alterna `isToolPanelOpen` |
| `Buscar y Filtrar` | `Ctrl+F` | Alterna `isFilterBarOpen` |
| `Desplegar Todo el Mapa` | — | Llama a `handleUnfoldAll` |
| `Plegar Todas las Ramas` | — | Llama a `handleFoldAll` |
| `Pantalla Completa` | `F11` | Alterna `document.documentElement.requestFullscreen()` / `document.exitFullscreen()` |
| `Atajos de Teclado` | `?` | Abre `ShortcutsModal` |

3. **Título editable inline del mapa**:
   - En reposo: botón truncado (`max-w-[140px] lg:max-w-[210px] xl:max-w-[260px]`) con el texto `mindMap.title`, cursor `cursor-text` y tooltip literal `Doble clic para cambiar el título del mapa`.
   - En edición (activada con doble clic): `<input type="text" autoFocus>` de ancho `w-44 lg:w-56`, fondo `var(--sp-input)` y borde azul (`border-blue-500`).
   - Confirmación: pulsar `Enter` o perder el foco (`onBlur`) guarda `titleInput.trim()` si no está vacío; si quedó vacío, restaura `mindMap.title`.
   - Cancelación: pulsar `Escape` restaura `mindMap.title` y cierra la edición sin modificar el mapa.

### Zona central: píldora oscura de edición

Contenedor redondeado (`bg-[var(--chrome-bar)] text-white rounded-full px-1.5 py-1`) con **3 subgrupos** separados por divisores verticales (`w-px h-4 bg-white/15 mx-1`):

| Subgrupo | Orden | Control / etiqueta visible | Icono | Tooltip literal | Condición `disabled` / estado | Visibilidad responsiva |
| --- | --- | --- | --- | --- | --- | --- |
| Historial | 1 | Botón icono | `Undo2` | `Deshacer (Ctrl+Z)` | `disabled` cuando `!canUndo` (`historyPast.length === 0`) | Siempre |
| Historial | 2 | Botón icono | `Redo2` | `Rehacer (Ctrl+Y)` | `disabled` cuando `!canRedo` (`historyFuture.length === 0`) | Siempre |
| Historial | 3 | Botón icono + contador `historyCount` | `History` | `Línea de Tiempo del Historial (Ctrl+Shift+H)` | Solo se renderiza si existe `onOpenHistoryTimeline`; muestra píldora índigo (`historyPast.length + historyFuture.length`) si `historyCount > 0` | Siempre |
| Estructura | 4 | Botón split azul `[ + Hijo \| ▾ ]` | `Plus` + `ChevronDown` | Botón izquierdo: `Agregar Nodo Hijo (Tab o Insert)`. Flecha `▾`: `Más tipos de nodo (Hijo, Hermano, Flotante)` — despliega **`Nodo Hijo`** (`Tab`), **`Nodo Hermano`** (`Enter`) y **`Nodo Flotante (Post-it)`** (`Ctrl+Clic`, libre en el lienzo, sin arista) | Siempre activo (`Nodo Flotante` visible cuando existe `onAddFreeNode`) | Texto `Hijo` oculto bajo `sm:` |
| Estructura | 5 | Botón icono rosa | `Trash2` | `Eliminar Nodo Seleccionado (Supr / Delete)` | `disabled` si no hay nodo seleccionado o es la raíz (`!(selectedNode && selectedNode.parentId !== null)`) | Siempre |
| Estructura | 6 | Botón icono | `Maximize2` si `selectedNode?.folded`, `Minimize2` si está desplegado | `Plegar / Desplegar Rama (Espacio)` | `disabled` si no hay nodo seleccionado o no tiene hijos (`!(selectedNode && selectedNode.children && selectedNode.children.length > 0)`) | Siempre |
| Estructura | 7 | Botón de texto `+1` | — (`font-mono`) | `Desplegar +1 nivel progresivamente` | Solo se renderiza si existe `onUnfoldOneLevel` | Oculto bajo `md:` |
| Estructura | 8 | Botón de texto `−1` | — (`font-mono`) | `Plegar −1 nivel progresivamente` | Solo se renderiza si existe `onFoldOneLevel` | Oculto bajo `md:` |
| Búsqueda | 9 | Botón azulado `⌘K` | `Command` | `Paleta de Comandos Rápida (Ctrl+K / ⌘K)` | Solo se renderiza si existe `onOpenCommandPalette` | Texto `⌘K` oculto bajo `sm:` |
| Búsqueda | 10 | Botón icono | `Search` | `Buscar y Filtrar (Ctrl+F)` | Fondo `bg-blue-500 text-white` cuando `isFilterBarOpen === true` | Siempre |
| Selección | 11 | Botón cruz | `Crosshair` | `Modo selección múltiple (arrastra para enmarcar o haz clic en nodos)` | Solo se renderiza si existe `onToggleSelectionMode`; `aria-pressed={isSelectionMode}`, fondo `bg-blue-500 text-white` cuando está activo | Siempre |

### Zona derecha: `Auto-ordenar`, `Vista`, `Presentar`, `Exportar` y tema UI

#### 1. Botón dividido `[Auto-ordenar ▾]` (condicional a `onAutoArrange`)

- **Parte principal**: icono `Sparkles` + texto `Auto-ordenar` (oculto bajo `xl:`). Tooltip literal: `Auto-ordenar mapa (evita colisiones y solapamientos)`. Ejecuta directamente `onAutoArrange('balanced')`.
- **Flecha desplegable**: tooltip literal `Opciones de densidad de auto-ordenamiento`. Abre popover `w-64` con encabezado `Auto-ordenar (Anti-colisión)` y **4 opciones**:

| Opción literal | Subtítulo / estilo | Parámetro `mode` | Efecto exacto en `src/App.tsx` |
| --- | --- | --- | --- |
| `Equilibrado` | `Recomendado` (negrita) | `'balanced'` | Fija `horizontalGap: 48`, `verticalGap: 26` y centra la cámara en `rootId` |
| `Compacto` | `Más denso` | `'compact'` | Fija `horizontalGap: 28`, `verticalGap: 14` y centra la cámara en `rootId` |
| `Amplio` | `Más aire` | `'spacious'` | Fija `horizontalGap: 80`, `verticalGap: 42` y centra la cámara en `rootId` |
| `Solo separar y centrar vista` | Separado por divisor, texto azul + `Maximize2` | `'fit'` | Conserva los huecos actuales y centra la cámara en `rootId` |

#### 2. Desplegable `[Vista ▾]`

- **Tooltip literal**: `Visibilidad de elementos y modo enfoque (Ocultar/Mostrar imágenes, cuerpo, tags)`.
- **Etiqueta**: `Vista` (oculta bajo `lg:`).
- **Indicador de modo enfoque activo**: cuando cualquiera de las 5 banderas globales está en `true` (`hasAnyHiddenGlobal`), el icono cambia de `Eye` a `EyeOff` y el botón adopta acento ámbar (`bg-amber-50 border-amber-300 text-amber-700`).
- **Popover**: ancho `w-64`, encabezado `Visibilidad Global (Modo Enfoque)`, **5 interruptores globales** con píldora derecha `Visible` (color de categoría) u `Oculto` (`bg-rose-100 text-rose-700`):

| Etiqueta literal | Propiedad en `MindMap` | Icono | Color de píldora cuando `Visible` |
| --- | --- | --- | --- |
| `Cuerpos / Explicación` | `hideAllBodies` | `FileText` | `bg-emerald-100 text-emerald-700` |
| `Imágenes adjuntas` | `hideAllImages` | `ImageIcon` | `bg-purple-100 text-purple-700` |
| `Etiquetas (#Tags)` | `hideAllTags` | `Tag` | `bg-amber-100 text-amber-700` |
| `Iconos temáticos` | `hideAllIcons` | `Sparkles` | `bg-blue-100 text-blue-700` |
| `Insignias de enlace` | `hideAllLinks` | `Link` | `bg-cyan-100 text-cyan-700` |

> El desplegable no se cierra automáticamente al alternar una bandera, lo que permite encender o apagar cualquiera de las 5 capas de forma consecutiva sin reabrir el menú.

#### 3. Desplegable `[Presentar ▾]`

- **Tooltip literal**: `Modos de Presentación (F5)`.
- **Etiqueta**: `Presentar` (oculta bajo `lg:`).
- **Popover**: ancho `w-72`, encabezado `Tipos de Presentación` con badge `F5` y **3 modos** (el detalle completo de cada modo vive en el Capítulo 7):

| Título literal | Descripción literal | Parámetro `mode` | Icono / acento |
| --- | --- | --- | --- |
| `Clásico` | `Diapositivas paso a paso por nodos y notas` | `'classic'` | `Presentation` (púrpura) |
| `Elaborado (Espacial Prezi)` | `Lienzo libre, rotación de tarjetas y vuelo cinemático con zoom` | `'elaborate'` | `Map` (índigo) |
| `Dinámico (Estilo Mindomo)` | `Vuelo de cámara sobre el lienzo con editor de marcos y foco Spotlight` | `'dynamic'` | `Zap` (rosa) |

#### 4. Desplegable `[Exportar ▾]`

- **Estilo**: botón primario azul (`bg-blue-600 text-white hover:bg-blue-700`).
- **Etiqueta**: `Exportar` (oculta bajo `sm:`).
- **Tooltip literal**: `Exportar mapa (PDF, Imagen HD, Markdown, .mm/HTML, Diapositivas)`.
- **Contenido**: renderiza `ExportMenuItems` dentro de un popover `w-72` (ver sección 1.3).

#### 5. Botón para ciclar tema de interfaz (condicional a `onCycleTheme`)

- **Tooltip literal dinámico**: ``Tema de interfaz: ${uiTheme} (clic para cambiar)``.
- **Iconos**: `Sun` cuando `uiTheme === 'claro'`, `Moon` cuando `uiTheme === 'oscuro'`, `Coffee` cuando `uiTheme === 'sepia'`.
- **Ciclo**: `claro` → `oscuro` → `sepia` → `claro` (detalles en sección 1.8).

---

## 1.3. Entradas del menú `[Exportar ▾]` (`ExportMenuItems`)

`src/components/molecules/ExportMenuItems.tsx` centraliza las opciones de exportación en **3 secciones** y **5 entradas**. Admite la prop `compact` (por defecto `false`: relleno `px-2.5 py-2` y texto `text-xs`; en `true`: `px-2.5 py-1.5` y `text-[11.5px]`). En `UnifiedTopBar` se usa con `compact = false`. Al pulsar cualquier entrada se ejecuta su acción y después `onItemSelect` (`closeAll`).

| Sección literal | Entrada literal | Badge derecho | Condición de renderizado | Acción ejecutada |
| --- | --- | --- | --- | --- |
| `Visual / Impresión` | `PDF Vectorial (Póster)` | `Póster` | `onOpenPdfModal` | Abre `PdfExportModal` |
| `Visual / Impresión` | `Imagen HD (PNG / JPG)` | `2x / 4x` | `onOpenImageModal` | Abre `ImageExportModal` en pestaña `'image'` |
| `Documento / Mapa` | `Esquema (Markdown / OPML)` | — | `onOpenImageModal` | Abre `ImageExportModal` en pestaña `'outline'` |
| `Documento / Mapa` | `Mapa Interactivo (.mm / HTML)` | — | Obligatoria | Abre `ExportImportModal` |
| `Presentación` | `Diapositivas y Video (ODF / PPTX)` | `ODF` | `onOpenPresentationExportModal` | Abre `PresentationExportModal` |

> La sección `Visual / Impresión` solo se renderiza si existe al menos una de las dos props (`onOpenPdfModal || onOpenImageModal`), y la sección `Presentación` solo si existe `onOpenPresentationExportModal`.

---

## 1.4. Lienzo interactivo (`MindMapCanvas`): paneo, zoom, foco y capas

`src/components/MindMapCanvas.tsx` gestiona el viewport (`transform: translate(pan.x, pan.y) scale(zoom)` con `transformOrigin: '0 0'`), la interacción por ratón y rueda, el cálculo de layout con medición real del DOM y el motor de cámara de la presentación dinámica.

### Estado inicial y reporte al padre

- `zoom`: `1` (`100%`).
- `pan`: `{ x: 0, y: 0 }`; al montar el contenedor (`useEffect`), se centra el origen del mapa en `(rect.width / 2, rect.height / 2)`.
- `showMiniMap`: `true`.
- `containerSize`: inicializado en `{ width: 1200, height: 800 }` y actualizado en vivo mediante `ResizeObserver`.
- Cada cambio de `zoom`, `pan.x` o `pan.y` se notifica a `src/App.tsx` mediante `onViewportChange({ zoom, x: pan.x, y: pan.y })` para alimentar la `StatusBar`.

### Mecánica exacta de zoom y paneo

| Operación | Disparador | Regla matemática / comportamiento | Límite inferior | Límite superior |
| --- | --- | --- | --- | --- |
| Paneo libre | Botón izquierdo (`e.button === 0`) sobre `#canvas-background`, `#svg-edges-layer` o el contenedor raíz | Activa `isPanning`, guarda `panStart = { x: e.clientX - pan.x, y: e.clientY - pan.y }`, deselecciona nodo (`onSelectNode(null)`), deselecciona conector y oculta el menú contextual | Sin límite | Sin límite |
| Zoom con rueda | Evento nativo `wheel` con `{ passive: false }` y `e.preventDefault()` | Multiplica por `1.12` si `deltaY < 0` (acercar) o `0.89` si `deltaY >= 0` (alejar). Anclado al cursor: `newPanX = mouseX - (mouseX - currentPan.x) * (newZoom / currentZoom)` (igual en `Y`) | `0.2` (`20%`) | `2.5` (`250%`) |
| Botón Acercar (`MiniMap` → `ZoomControls`) | Clic en `ZoomIn` o `Ctrl++` | `z * 1.15` (sin alterar `pan`) | — | `2.5` (`250%`) |
| Botón Alejar (`MiniMap` → `ZoomControls`) | Clic en `ZoomOut` o `Ctrl+-` | `z / 1.15` (sin alterar `pan`) | `0.2` (`20%`) | — |
| Restablecer zoom | Clic en `{zoomPercentage}%` o `Ctrl+0` | Fija `zoom = 1` (conserva `pan` actual) | `1` (`100%`) | `1` (`100%`) |
| Ajustar vista (`handleFitView`) | Clic en `Maximize2` | Calcula caja de todos los nodos con relleno `+160px` en ancho y alto; centra el punto medio `(minX+maxX)/2, (minY+maxY)/2` en el viewport | `0.35` (`35%`) | `1.25` (`125%`) |
| Foco en nodo (`focusTarget`) | Clic en `OutlineView` o `Auto-ordenar` | Deduplicado por `focusTarget.timestamp`; usa `targetZoom = Math.max(zoom, 1.15)` y centra el nodo | `1.15` (`115%`) | `zoom` actual si ya era `> 1.15` |
| Vuelo de cámara (`flyCameraToBounds`) | Modo Presentación Dinámica | `scaleX = (vw * 0.92) / bounds.width`, `scaleY = (vh * 0.88) / bounds.height`; transición CSS `750ms cubic-bezier(0.25, 1, 0.5, 1)` y limpieza de `isCameraFlying` por `onTransitionEnd` o timeout de `780ms` | `0.35` (`35%`) | `3.2` (`320%`) |

- **`overviewBounds`** (Vista General en presentación dinámica): agrega relleno `pad = 80` a cada lado con tamaño mínimo `500×350` (si no hay nodos en el layout, usa `{ x: -300, y: -200, width: 600, height: 400 }`).

### Otras interacciones directas en el lienzo

- **Modo Selección y rectángulo de arrastre (*marquee*)**: cuando el botón cruz `Crosshair` está activo (`isSelectionMode`), o al mantener `Shift` y arrastrar con el botón izquierdo sobre el fondo vacío, se dibuja un recuadro de selección que marca todos los nodos dentro del área. Además, **`Ctrl/Cmd+Clic`** sobre nodos alterna su pertenencia a la selección múltiple y **`Shift+Clic`** selecciona un rango de hermanos.
- **Barra flotante de selección múltiple (`top-3`)**: píldora en una sola línea centrada en la parte superior del lienzo (`--sp-*`), diseñada para no colisionar con el `MiniMap`. En Modo Selección sin grupo muestra la indicación y botón `×` (`Esc`). Con `≥ 2` nodos seleccionados muestra: **`N seleccionados`**, botón dividido **`Unir` (`\n`) | `,` (`", "`)**, **`Resumen`** (solo si los nodos son hermanos válidos bajo el mismo padre), **`Copiar estilo`** (`Alt+Shift+C`), **`Pegar estilo`** (`Alt+Shift+V`), **`Eliminar`** (`Supr`) y **`×`** para limpiar.
- **Crear Nodo Flotante (`Ctrl/Cmd+Clic` en fondo vacío)**: `Ctrl/Cmd+Clic` izquierdo (sin `Shift`) sobre el fondo vacío llama a `handleAddFreeNode(canvasX, canvasY)` creando un nodo libre sin arista en esas coordenadas exactas.
- **Re-parenting por arrastre**: al arrastrar un nodo (`draggedNodeId`), en `onMouseMove` consulta `document.elementFromPoint(e.clientX, e.clientY)?.closest('[id^="node-"]')`; al soltar (`onMouseUp`) sobre otro nodo distinto invoca `onReparentNode(draggedNodeId, dragOverNodeId)` (incluye reincorporación de nodos flotantes al árbol).
- **Conectores interactivos**:
  - Área de impacto invisible (`strokeWidth="20"`) para facilitar clic y hover.
  - Al pasar el cursor o seleccionar se dibuja un halo (`strokeWidth + 5`, `strokeOpacity="0.25"`).
  - **Doble clic** en el conector abre `onEditConnector(conn)`.
  - **Manija de control**: círculo arrastrable (`r=6` en reposo, `r=8` al arrastrar) unido por línea guía punteada (`strokeDasharray="3 3"`) con tooltip `Arrastra para curvar o doble clic para restablecer`. Doble clic en la manija restablece `{ controlPoint: undefined, curvature: -50 }`.
- **Menú contextual (clic derecho)**: previene el menú nativo del navegador, selecciona el nodo bajo el cursor si existe y ajusta coordenadas (`posX`, `posY`) asumiendo `240×480 px` con margen `12 px` para evitar recortes en los bordes de la ventana. Se cierra con cualquier `click` global.
- **Medición real de alturas DOM (`handleNodeMeasuredSize`)**: agrupa cambios por `requestAnimationFrame` y solo actualiza `measuredHeights` si la diferencia frente al estimado o valor previo es `>= 10px`, evitando oscilaciones por subpíxeles.
- **Cadena de respaldo del fondo del lienzo**:
  - Color: `mindMap.backgroundColor || theme.background || '#f8fafc'`.
  - Trama: `mindMap.backgroundPattern || theme.backgroundPattern || 'dots'`.
  - Color de trama: `mindMap.backgroundPatternColor || theme.backgroundPatternColor || '#94a3b8'`.
  - Tamaño de trama: `mindMap.backgroundPatternSize || theme.backgroundPatternSize || 24`.
  - Opacidad de trama: `mindMap.backgroundPatternOpacity ?? theme.backgroundPatternOpacity ?? 0.45`.

### Orden exacto de capas de renderizado (atrás → adelante)

1. `CanvasBackgroundLayer` (trama SVG).
2. `CanvasCloudsLayer` (nubes de rama detrás de aristas y nodos).
3. `CanvasSummariesLayer` (llaves SVG `{`, `[`, `|` de Nodos Resumen en `#summaries-layer`).
4. `#tree-edges-group` (aristas jerárquicas del árbol).
5. `#connectors-below-group` (conectores con `layer === 'below'`).
6. `#nodes-layer` (nodos en DOM real para tipografía nítida e inputs inline).
7. `#svg-top-connectors-layer` (`zIndex: 20`, conectores con `layer !== 'below'`).
8. `CanvasDrawingOverlay` (solo si `isPresentationMode && presMode === 'editor'`).
9. `CanvasPresentationHUD` (solo si `isPresentationMode`).
10. `MiniMap` + `ZoomControls` (solo si `!isPresentationMode`) y barra flotante de selección múltiple (arriba al centro en `top-3`, cuando `isSelectionMode` o `selectedNodeIds.length >= 2`).

### Listeners de teclado propios de `MindMapCanvas`

1. **Con un conector seleccionado (`selectedConnectorId`)** — se ignoran si el foco está en `INPUT`, `TEXTAREA` o `contenteditable="true"`:
   - `Delete` / `Backspace`: elimina el conector (`onDeleteConnector`) y limpia la selección.
   - `Escape`: deselecciona el conector.
2. **Durante Presentación Dinámica (`isPresentationMode === true`)** — se ignoran si el foco está en `INPUT` o `TEXTAREA`:
   - `Ctrl/Cmd+Z`: deshace en la pila de marcos (`undoStack`, retiene hasta 25 entradas previas con `slice(-25)`).
   - `Ctrl/Cmd+Shift+Z` / `Ctrl/Cmd+Y`: rehace en la pila de marcos (`redoStack`).
   - `ArrowRight` / `Espacio` / `Enter`: siguiente marco.
   - `ArrowLeft` / `Backspace`: marco anterior.
   - `O` / `Home`: alterna `Vista General`.
   - `N`: alterna el cajón `Nota Detallada`.
   - `E`: alterna entre `'play'` y `'editor'`.
   - `Escape`: cierra la presentación (`onClosePresentation`).

---

## 1.5. MiniMapa radar interactivo (`MiniMap`)

`src/components/organisms/canvas/MiniMap.tsx` se ubica fijo en la esquina inferior derecha (`absolute bottom-2 right-5 z-40 flex flex-col items-end gap-1.5`) y contiene el radar SVG arriba y la barra `ZoomControls` inmediatamente debajo.

- **Visibilidad**: la tarjeta del radar se muestra solo cuando `showMiniMap && layoutMap.size > 0`. Tiene opacidad `opacity-85` en reposo y sube a `opacity-100` al pasar el cursor (`backdrop-blur-md`).
- **Cabecera**: icono `Compass` con título `MiniMapa` (el texto `MiniMapa` solo se muestra en tamaños `M` y `L`; en `S` queda solo el icono), selector de tamaño `S / M / L` y botón minimizar (`ChevronDown`, tooltip `Minimizar MiniMapa`).

### Los 3 tamaños persistidos (`localStorage`: `mindmap_minimap_size`)

El tamaño seleccionado se lee al iniciar y se guarda en `localStorage` bajo la clave literal **`mindmap_minimap_size`** (valor por defecto: `'compact'`).

| Botón | Valor guardado (`MiniMapSize`) | Ancho tarjeta (`cardWidth`) | Alto SVG (`svgHeight`) | Tooltip literal |
| --- | --- | --- | --- | --- |
| `S` | `compact` | `w-44` (`176px`) | `h-24` (`96px`) | `Tamaño Pequeño` |
| `M` | `medium` | `w-56` (`224px`) | `h-32` (`128px`) | `Tamaño Mediano` |
| `L` | `large` | `w-72` (`288px`) | `h-44` (`176px`) | `Tamaño Grande` |

### Representación SVG e interacciones

- **Fondo y `viewBox`**: fondo oscuro fijo `#0f172a` (aspecto radar) dentro del marco translúcido claro/adaptable. Si el layout está vacío o el contenedor mide `<= 0`, usa `'-400 -300 800 600'`. En uso normal expande los límites para abarcar todos los nodos (`±60px`) y el viewport actual (`±40px`).
- **Aristas**: curvas Bézier cúbicas ancladas según `childLayout.side` (`left`, `bottom`, `top` o derecha por defecto). Color: `childNode.edgeColor || theme.branchColors[...] || '#38bdf8'`. Nivel 1: `strokeWidth=3`, `strokeOpacity=0.95`; niveles más profundos: `strokeWidth=2`, `strokeOpacity=0.75`.
- **Nodos mínimos legibles**:
  - Raíz (`depth === 0`): mínimo `50×30`, `rx=8`, `strokeW=3`.
  - Nivel 1 (`depth === 1`): mínimo `36×20`, `rx=6`, `strokeW=2`.
  - Niveles `>= 2`: mínimo `24×16`, `rx=4`, `strokeW=2`.
  - Relleno: usa `node.color`; si falta o es `#ffffff` / `#f8fafc`, usa `#3b82f6` en la raíz o `branchColor` en el resto.
  - Borde: `#fbbf24` (`strokeW=4`) si es el nodo seleccionado; `#ffffff` en los demás.
  - Indicador de rama plegada: si `node.folded && node.children.length > 0`, dibuja un círculo rojo (`#ef4444`, `r=4`, borde blanco `2px`) en la esquina superior derecha.
- **Clic para saltar**:
  - Clic sobre el fondo del SVG (`handleMiniMapClick`): convierte la posición del ratón a coordenadas del mapa y centra el lienzo en ese punto.
  - Clic sobre un rectángulo de nodo: detiene la propagación (`e.stopPropagation()`), selecciona ese nodo (`onSelectNode`) y centra el lienzo en su centro exacto.
- **Arrastre del rectángulo de viewport**:
  - Rectángulo translúcido `fill="rgba(56, 189, 248, 0.2)"`, borde `#38bdf8`, `strokeWidth="3"`, `strokeDasharray="6 3"`, `rx="6"`, cursor `cursor-move`.
  - `onMouseDown` detiene la propagación y activa `isDraggingViewport`; `onMouseMove` sobre el SVG re-centra el `pan` continuamente en la coordenada del cursor; `onMouseUp` está asociado al contenedor exterior del `MiniMap` (por lo que soltar el ratón fuera de la tarjeta no dispara `handleMouseUp` hasta el siguiente `mouseup` sobre el propio widget).

---

## 1.6. Controles de zoom flotantes (`ZoomControls`)

`src/components/molecules/ZoomControls.tsx` renderiza la píldora ubicada debajo del `MiniMap` (`flex items-center gap-1 p-1 bg-[var(--sp-bg)] backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-lg shadow-slate-900/5`). Contiene **5 controles** en orden de izquierda a derecha:

| Orden | Control | Icono / contenido | Tooltip literal | Visibilidad y estilo activo |
| --- | --- | --- | --- | --- |
| 1 | Alternar MiniMapa | `Compass` (`w-4 h-4`) | `Ocultar MiniMapa` (visible) / `Mostrar MiniMapa` (oculto) | Condicional a `onToggleMiniMap`; cuando `showMiniMap` es `true`, lleva `bg-blue-50 text-blue-600 font-bold`; si es `false`, `text-slate-600`. Seguido de divisor vertical |
| 2 | Reducir zoom | `ZoomOut` (`w-3.5 h-3.5`) | `Reducir zoom (Ctrl + -)` | Siempre visible |
| 3 | Indicador porcentual | `{Math.round(zoom * 100)}%` (`font-mono tabular-nums`) | `Restablecer zoom al 100% (Ctrl + 0)` | Siempre visible; al hacer clic restablece `zoom` a `1` |
| 4 | Aumentar zoom | `ZoomIn` (`w-3.5 h-3.5`) | `Aumentar zoom (Ctrl + +)` | Siempre visible. Seguido de divisor vertical |
| 5 | Ajustar y centrar | `Maximize2` (`w-3.5 h-3.5`) | `Ajustar y centrar todo el mapa` | Condicional a `onFitToScreen` |

---

## 1.7. Barra de estado inferior (`StatusBar`)

`src/components/StatusBar.tsx` es una franja fija de `24px` (`h-6 bg-[var(--chrome-bar)] text-slate-400 px-3 flex items-center gap-4 z-30 shrink-0 select-none border-t border-slate-800 text-[10px] sm:text-xs`) con **5 campos** separados por divisores `w-px h-3 bg-slate-700`:

| Orden | Texto literal renderizado | Origen del valor / valor por defecto | Visibilidad responsiva |
| --- | --- | --- | --- |
| 1 | `Nodos totales: <count>` | Prop `totalNodes` o `Object.keys(store.mindMap.nodes).length` | Siempre visible |
| 2 | `Seleccionado: "<selText>" (ID: <selId>)` o `Seleccionado: Ninguno` | Prop `selectedNodeText`/`selectedNodeId` o nodo seleccionado del store; `(ID: ...)` solo aparece cuando `selId` es verdadero; truncado `max-w-[200px] sm:max-w-md` | Siempre visible |
| 3 | `Zoom: <zoom>%` | Prop `zoom` (por defecto `100`); `App.tsx` pasa `Math.round(viewport.zoom * 100)` | Oculto bajo `sm:` |
| 4 | `Posición: (X: <positionX>, Y: <positionY>)` | Props `positionX`/`positionY` (por defecto `0`, `0`); `App.tsx` pasa `Math.round(viewport.x)` y `Math.round(viewport.y)` | Oculto bajo `sm:` |
| 5 | `Modo: <currentMode>` | Prop `mode` o `'Editando'` cuando `store.editingNodeId` existe, de lo contrario `'Listo'` | Oculto bajo `sm:` |

---

## 1.8. Temas de interfaz: Claro, Oscuro y Sepia (`uiTheme.ts` e `index.css`)

Los **3 temas de interfaz** controlan exclusivamente el cromo del editor (barras, desplegables, paneles laterales, entradas y superficies glassmorphism). Se gestionan en `src/utils/uiTheme.ts` y `src/index.css`.

### Mecánica de inicialización, aplicación y persistencia

- **Tipo y ciclo (`UI_THEMES`)**: `UiTheme = 'claro' | 'oscuro' | 'sepia'`, en orden `['claro', 'oscuro', 'sepia']`. `getNextTheme()` avanza de forma circular con módulo `UI_THEMES.length`.
- **Clave en `localStorage`**: **`freemind_ui_theme_v1`**.
- **Resolución inicial (`resolveInitialTheme`)**: si el valor guardado es exactamente `'claro'`, `'oscuro'` o `'sepia'`, lo respeta; si falta o es inválido, consulta `window.matchMedia('(prefers-color-scheme: dark)').matches` y devuelve `'oscuro'` o `'claro'`. Los errores de acceso a `localStorage` se capturan silenciosamente.
- **Aplicación al DOM (`applyUiTheme`)**:
  - Escribe `document.documentElement.dataset.theme = theme` (`data-theme="claro" | "oscuro" | "sepia"`).
  - Activa o quita la clase `.dark` en `<html>` **únicamente cuando `theme === 'oscuro'`**.
  - Persiste el valor en `freemind_ui_theme_v1`.
- **Variante Tailwind v4 (`src/index.css`)**: `@custom-variant dark (&:where(.dark, .dark *));` — el modo oscuro depende de la clase `.dark`, nunca de la preferencia media query del sistema operativo.
- **Hook reactivo (`useIsDarkUi`)**: observa cambios en los atributos `['class', 'data-theme']` de `document.documentElement` mediante `MutationObserver` y devuelve `boolean`.

### Tabla completa de los 11 tokens CSS (`src/index.css`)

| Token CSS | `claro` (`:root`, `:root[data-theme="claro"]`) | `oscuro` (`:root[data-theme="oscuro"]`) | `sepia` (`:root[data-theme="sepia"]`) | Uso principal |
| --- | --- | --- | --- | --- |
| `--chrome-bar` | `#0f172a` | `#0b1120` | `#433422` | Botón `Menú`, píldora central y `StatusBar` |
| `--chrome-toolbar` | `#ffffff` | `#1e293b` | `#efe3c8` | Fondo de `UnifiedTopBar` |
| `--sp-bg` | `#ffffff` | `#0f172a` | `#f7efdc` | Superficie principal de paneles y `ZoomControls` |
| `--sp-bg2` | `#f8fafc` | `#1e293b` | `#efe2c6` | Superficie secundaria (acordeones y bloques internos) |
| `--sp-hover` | `#f1f5f9` | `#1e293b` | `#e5d4b2` | Estado hover de botones y filas |
| `--sp-glass` | `rgba(255, 255, 255, 0.65)` | `rgba(15, 23, 42, 0.65)` | `rgba(247, 239, 220, 0.72)` | Fondo translúcido del `MiniMap` |
| `--sp-pop` | `rgba(255, 255, 255, 0.95)` | `rgba(15, 23, 42, 0.95)` | `rgba(247, 239, 220, 0.96)` | Fondo de menús desplegables y popovers |
| `--sp-text` | `#1e293b` | `#e2e8f0` | `#3b2d1f` | Texto principal |
| `--sp-muted` | `#64748b` | `#94a3b8` | `#7a6650` | Etiquetas secundarias, títulos de sección y `<kbd>` |
| `--sp-border` | `#e2e8f0` | `#334155` | `#d8c7a8` | Bordes y divisores |
| `--sp-input` | `#ffffff` | `#1e293b` | `#fbf5e6` | Campos de entrada y botones con borde |
| `color-scheme` | (por defecto) | `dark` | `light` | Controles nativos del navegador |

### Diferencia entre los 3 temas de interfaz y los 8 temas del mapa

| Aspecto | Temas de interfaz (`uiTheme.ts`) | Temas del mapa (`src/utils/themes.ts`) |
| --- | --- | --- |
| Cantidad | **3** (`claro`, `oscuro`, `sepia`) | **8** (`default`, `rainbow`, `dark`, `forest`, `sunset`, `minimal`, `blueprint`, `honeycomb`) |
| Qué modifican | Barras, paneles, desplegables, inputs y `StatusBar` | Fondo y trama del lienzo, colores de raíz/nodos, paleta de ramas y estilo de aristas |
| Dónde se cambian | Botón de sol/luna/taza en la zona derecha de `UnifiedTopBar` | Acordeón `[☰ Menú ▾]` → `Temas del Mapa (8)` (y controles de tema del mapa) |
| Persistencia | Global del navegador en `freemind_ui_theme_v1` | Propiedad `mindMap.themeId` dentro de cada mapa |

---

## 1.9. Atajos de teclado globales (`useKeyboardShortcuts.ts`)

`src/hooks/useKeyboardShortcuts.ts` registra un único listener global `keydown` en `window`. Antes de ejecutar cada atajo aplica una **cadena estricta de guardas y prioridades**:

1. **`Ctrl+K` / `⌘K` (prioridad máxima)**: funciona incluso mientras se escribe en un `INPUT` o `TEXTAREA`; desenfoca el campo activo, limpia `editingNodeId` y abre/cierra la Paleta de Comandos.
2. **Guarda de escritura (`activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA'`)**: mientras el usuario escribe, solo deja pasar `Escape` (desenfoca el campo y limpia `editingNodeId`). *(En la edición inline de `NodeHeaderRow`, **`Alt+S`** se intercepta para dividir el texto del nodo exactamente en la posición del cursor.)*
3. **Guarda de modales (`isAnyModalOpen`)**: si hay algún modal abierto, solo deja pasar `Escape` (llama a `onCloseModals()`).
4. **Atajos globales siempre activos fuera de escritura/modales**: `Ctrl+S` / `⌘S` (guardar), `F11` (pantalla completa), `?` (modal de atajos) y `F5` (presentación).
5. **Guarda de presentación (`isPresentationMode`)**: si la presentación está activa, retorna de inmediato para que el motor de presentación gestione sus propias teclas (Capítulo 7 y sección 1.4).

### Tabla completa de atajos globales del editor

| Atajo | Categoría | Acción exacta | `preventDefault` |
| --- | --- | --- | --- |
| `Ctrl+K` / `⌘K` | Comandos | Abre o cierra la Paleta de Comandos Rápida (incluso desde un campo de texto) | Sí |
| `Ctrl+S` / `⌘S` | Archivo | Guarda el mapa actual en `localStorage` (`onSaveMap`) | Sí |
| `F11` | Vista | Alterna pantalla completa (`onToggleFullscreen`) | Sí |
| `?` | Ayuda | Abre el modal de atajos de teclado (`onOpenShortcuts`) | Sí |
| `F5` | Presentación | Alterna el modo de presentación (`isPresentationMode`) | Sí |
| `Ctrl+Z` / `⌘Z` | Historial | Deshace la última acción (`handleUndo`) | Sí |
| `Ctrl+Shift+Z` / `⌘Shift+Z` | Historial | Rehace la última acción (`handleRedo`) | Sí |
| `Ctrl+Y` / `⌘Y` | Historial | Rehace la última acción (`handleRedo`) | Sí |
| `Ctrl+Shift+H` / `⌘Shift+H` | Historial | Abre la Línea de Tiempo del Historial (`onOpenHistoryTimeline`) | Sí |
| `Ctrl+A` / `⌘A` | Selección | Selecciona todos los nodos del mapa (`selectAllNodes`) | Sí |
| `Alt+Shift+C` | Formato | Copia el estilo/formato del nodo seleccionado (`handleCopyFormat`) | Sí |
| `Alt+Shift+V` | Formato | Pega el formato copiado en el nodo o selección activa (`handlePasteFormat`) | Sí |
| `Alt+S` | Edición | Divide el nodo en hijos (en edición inline `NodeHeaderRow`, corta en la posición del cursor) | Sí |
| `Ctrl+C` / `⌘C` | Portapapeles | Copia el nodo seleccionado (`handleCopyNode`) | Sí |
| `Ctrl+X` / `⌘X` | Portapapeles | Corta el nodo seleccionado (`handleCutNode`) | Sí |
| `Ctrl+V` / `⌘V` | Portapapeles | Pega como hijo del nodo seleccionado (`handlePasteNode`) | Sí |
| `Ctrl+F` / `⌘F` | Búsqueda | Alterna la barra `FilterBar` (`setIsFilterBarOpen`) | Sí |
| `Ctrl++` / `Ctrl+-` / `Ctrl+0` | Zoom | Acerca (`×1.15`), aleja (`÷1.15`) o restablece al `100%` en `MindMapCanvas` | Sí |
| `Alt+O` | Paneles | Alterna el panel izquierdo `OutlineView` (`setIsOutlineOpen`) | Sí |
| `Alt+P` | Paneles | Alterna el panel derecho `ToolPanel` (`setIsToolPanelOpen`) | Sí |
| `Tab` o `Insert` | Estructura | Agrega nodo hijo (`handleAddChild`) | Sí |
| `Enter` | Estructura | Agrega nodo hermano (`handleAddSibling`) | Sí |
| `F2` | Edición | Inicia edición inline del nodo seleccionado (`setEditingNodeId(selectedNodeId)`) | Sí |
| `Espacio` (`' '`) | Estructura | Pliega o despliega la rama seleccionada (`handleToggleFold`) | Sí |
| `Delete` o `Backspace` | Estructura | Elimina el nodo o los nodos seleccionados (`handleDeleteNode`) | Sí |
| `Escape` | Navegación | Si escribe: sale de edición. Si hay modal: cierra modales. En lienzo: desactiva `isSelectionMode` (si estaba activo) y selecciona la raíz (`mindMap.rootId`) | Sí (en lienzo) |
| `ArrowUp` | Navegación | Si el nodo tiene `parentId` e índice `> 0`, selecciona el hermano anterior (`parent.children[idx - 1]`) | Sí |
| `ArrowDown` | Navegación | Si el nodo tiene `parentId` e índice `< length - 1`, selecciona el hermano siguiente (`parent.children[idx + 1]`) | Sí |
| `ArrowRight` | Navegación | En la raíz: salta al primer hijo con `side === 'right'`. En rama `right` desplegada con hijos: baja a `children[0]`. En rama `left`: sube a `parentId` | Sí |
| `ArrowLeft` | Navegación | En la raíz: salta al primer hijo con `side === 'left'`. En rama `left` desplegada con hijos: baja a `children[0]`. En rama `right`: sube a `parentId` | Sí |

> **Actualización `v3.0–v3.2`**: desde la Fase 5.0 (`v3.0`), `Ctrl+S`, `F11`, `?` y `Ctrl+-`/`0`/`+` cuentan con manejadores reales conectados en `useKeyboardShortcuts.ts`, `App.tsx` y `MindMapCanvas.tsx`. En `v3.1` se incorporaron `Ctrl+A`, `Alt+S`, `Alt+Shift+C` y `Alt+Shift+V`.

---

## Auditoría de cobertura de este capítulo

Archivos fuente verificados directamente para redactar cada control, tooltip, límite numérico, token CSS, clave `localStorage` y atajo:
- `src/components/templates/MainEditorLayout.tsx`
- `src/components/UnifiedTopBar.tsx`
- `src/components/molecules/ExportMenuItems.tsx`
- `src/components/MindMapCanvas.tsx`
- `src/components/organisms/canvas/MiniMap.tsx`
- `src/components/molecules/ZoomControls.tsx`
- `src/components/StatusBar.tsx`
- `src/utils/uiTheme.ts`
- `src/hooks/useKeyboardShortcuts.ts`
- `src/App.tsx` (ranuras montadas, botones flotantes `Esquema`/`Propiedades`, parámetros URL, gaps de `Auto-ordenar` y enlace de `StatusBar`)
- `src/index.css` (tabla completa de los 11 tokens CSS y `@custom-variant dark`)
- `src/utils/themes.ts` (los 8 temas del mapa)
- `src/utils/fonts.ts` (`FONT_CATALOG.length = 18`)
- `src/utils/vectorGallery.ts` (`VECTOR_GALLERY.length = 297`: `146` en `GALLERY_METADATA` + `151` doodles SVG)


---

## Actualizaciones `v3.3–v3.5`

- **Menú contextual híbrido `B + C + Buscador` (`CanvasContextMenu.tsx`):** buscador global superior insensible a tildes (`↑`/`↓`, `Enter`, `Esc`), fila de **7 iconos rápidos** (`Hijo`, `Herm.`, `Editar`, `Copiar`, `Cortar`, `Pegar`, `Elim.`) y **4 pestañas sin flyouts** (`Rama`, `Estilo`, `Enlace`, `Portap.`).
- **Paneles laterales contextuales (`rightPanelOverlay` en `MainEditorLayout.tsx`):** `ConnectorModal` y `FindReplaceModal` se acoplan sobre `ToolPanel` (`w-84`, `z-20`, entre `UnifiedTopBar`/`FilterBar` y `StatusBar`, cierre con `Esc`), dejando el mapa visible e interactivo.
- **Modo del inspector (`ToolPanel.tsx`):** conmutador **`[Básico | Avanzado]`** persistido en `freemind_inspector_mode_v1` (en `Básico` se ocultan `Nubes`, bordes avanzados, aristas locales y atributos).
- **Pestañas múltiples y Vista Dividida (`WorkspaceTabsBar.tsx`):** barra compacta visible con `≥ 2` pestañas o `Split view`, **`Nueva Pestaña`** en `☰ Menú`, **`Abrir en nueva pestaña`** en `SavedMapsModal` y divisor arrastrable con un segundo `MindMapCanvas`.
