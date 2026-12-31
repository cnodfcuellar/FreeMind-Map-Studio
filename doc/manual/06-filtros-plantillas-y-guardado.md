# Capítulo 6 — Filtros, Plantillas y Guardado Local

FreeMind Map Studio funciona completamente **sin servidor ni base de datos**: la búsqueda avanzada por metadatos (`FilterBar` + `useSearchFilter`), la galería interactiva de **22 plantillas** (`TemplatesModal` + `sampleMaps.ts`), el gestor de proyectos (`SavedMapsModal`) y la persistencia automática en `localStorage` (`storage.ts`) operan al 100 % en el navegador del usuario.

---

## 6.1. Formas de acceso a filtros, plantillas y guardado

| Función | Barra superior (`UnifiedTopBar`) | Atajo de teclado | Paleta de Comandos (`Ctrl+K` / `⌘K`) |
| --- | --- | --- | --- |
| **Barra de Filtros (`FilterBar`)** | Botón lupa `Buscar y Filtrar (Ctrl+F)` en la zona central | `Ctrl+F` / `⌘F` (alterna apertura y cierre) | `Alternar Barra de Búsqueda y Filtros` |
| **Galería de Plantillas (`TemplatesModal`)** | Menú `Archivo` → `Plantillas de Ejemplo` | — | `Galería de Plantillas de Mapas` |
| **Mapas Guardados (`SavedMapsModal`)** | Menú `Archivo` → `Mis Mapas Guardados` | — | `Administrador de Mapas Guardados` |
| **Guardar ahora (`saveCurrentMap`)** | Menú `Archivo` → `Guardar Ahora` (etiqueta visual `Ctrl+S`) | Automático en cada mutación del store | `Guardar Mapa Actual en el Navegador` |
| **Nuevo mapa en blanco (`BLANK_MAP`)** | Menú `Archivo` → `Nuevo Mapa` | — | Desde `TemplatesModal` o `SavedMapsModal` |

> **Nota técnica verificada sobre parámetros URL y atajos**:
> - Si la aplicación se abre con `?filter=true` en la URL, `App.tsx` despliega `FilterBar` automáticamente. También soporta `?modal=templates` y `?modal=saved`.
> - Aunque `UnifiedTopBar` y `CommandPaletteModal` muestran la etiqueta visual `Ctrl+S`, `useKeyboardShortcuts.ts` no registra un listener para `Ctrl+S`; la persistencia ocurre automáticamente tras cada operación en `useMindMapStore.ts` (36 llamadas a `saveCurrentMap`).
> - Aunque el botón cerrar (`×`) de `FilterBar` muestra el `title` `"Cerrar barra de filtros (Esc)"`, la tecla `Escape` en `useKeyboardShortcuts.ts` selecciona el nodo raíz (`setSelectedNodeId(mindMap.rootId)`) y no cierra `FilterBar`.

---

## 6.2. Barra de Filtros y Búsqueda Avanzada (`FilterBar`)

`FilterBar` (`src/components/FilterBar.tsx`) se renderiza inmediatamente debajo de la barra superior (`MainEditorLayout`) y **solo se muestra fuera del modo presentación** (`!isPresentationMode && isFilterBarOpen`). Está organizada en **dos filas**: la Fila 1 siempre visible y la Fila 2 desplegable con el botón `+ Metadatos` / `Menos filtros`.

### Fila 1 — Controles principales (siempre visible)

| Control (de izquierda a derecha) | Etiqueta / Placeholder literal | Opciones exactas / comportamiento | Campo en `FilterOptions` |
| --- | --- | --- | --- |
| Encabezado con icono `Search` | `Filtro:` (oculto en móvil `< sm`) | Identifica la barra de filtrado | — |
| Campo de texto | Placeholder: `Buscar por texto, notas, #tags...` | Búsqueda insensible a mayúsculas con botón `×` (`title="Limpiar texto"`) cuando hay texto | `query` |
| Selector de etiqueta *(solo visible si `availableTags.length > 0`)* | Opción vacía: `Todas las Etiquetas` | Lista alfabética de todas las etiquetas del mapa con prefijo `#` (`#<etiqueta>`) | `tag` |
| Selector de progreso | Opción vacía: `Cualquier Progreso` | 7 opciones exactas listadas en la tabla inferior | `progressMode` o `minProgress` |
| Botón expandible (`SlidersHorizontal`) | `+ Metadatos` (cerrado) / `Menos filtros` (abierto); `title="Mostrar más filtros de metadatos"` | Alterna la Fila 2; se resalta en azul (`bg-blue-900/50 border-blue-600 text-blue-300`) si está abierta o si alguno de los 7 filtros avanzados (`hasNote`, `hasLink`, `hasImage`, `hasCloud`, `hasIcon`, `dateFilter`, `includeAncestors`) está activo | Estado local `showAdvanced` |
| Contador de coincidencias *(solo visible si `isFilterActive` es `true`)* | `<N> coincidencia` / `<N> coincidencias` | Icono `Sparkles` + tamaño del `Set` `searchMatches` | Solo lectura |
| Botón limpiar *(solo visible si `isFilterActive` es `true`)* | `Limpiar filtros` | Restablece a `{ query: '', showAncestors: true, showDescendants: true }` | Todos los campos |
| Botón cerrar (`X`) | `title="Cerrar barra de filtros (Esc)"` | Ejecuta `onClose()` (`setIsFilterBarOpen(false)`) | — |

#### Opciones exactas del selector de progreso (Fila 1)

| Valor interno (`<option value>`) | Etiqueta literal | Efecto sobre `FilterOptions` |
| --- | --- | --- |
| `""` | `Cualquier Progreso` | Limpia `progressMode: undefined` y `minProgress: undefined` |
| `"unstarted"` | `Sin Iniciar (0%)` | `progressMode: 'unstarted'`, `minProgress: undefined` |
| `"in_progress"` | `En Curso (1% - 99%)` | `progressMode: 'in_progress'`, `minProgress: undefined` |
| `"completed"` | `Completado (100%)` | `progressMode: 'completed'`, `minProgress: undefined` |
| `"25"` | `Progreso ≥ 25%` | `progressMode: undefined`, `minProgress: 25` |
| `"50"` | `Progreso ≥ 50%` | `progressMode: undefined`, `minProgress: 50` |
| `"75"` | `Progreso ≥ 75%` | `progressMode: undefined`, `minProgress: 75` |

### Fila 2 — Opciones avanzadas de metadatos (expandible)

Aparece cuando `showAdvanced === true`. Se divide en un grupo de **5 píldoras booleanas** bajo la etiqueta `Contenido:` y un grupo derecho de **fecha y contexto jerárquico**:

| Control | Etiqueta literal | Icono | Color cuando está activo | Campo en `FilterOptions` |
| --- | --- | --- | --- | --- |
| Píldora booleana | `Con Notas` | `FileText` | Índigo (`bg-indigo-600 border-indigo-500`) | `hasNote` |
| Píldora booleana | `Con Enlaces` | `Link` | Azul cielo (`bg-sky-600 border-sky-500`) | `hasLink` |
| Píldora booleana | `Con Imágenes` | `ImageIcon` | Púrpura (`bg-purple-600 border-purple-500`) | `hasImage` |
| Píldora booleana | `En Nube` | `Cloud` | Cian (`bg-cyan-600 border-cyan-500`) | `hasCloud` |
| Píldora booleana | `Con Iconos` | `Star` | Ámbar (`bg-amber-600 border-amber-500`) | `hasIcon` |
| Selector de fecha | Ver tabla siguiente | `Calendar` | Slate (`bg-slate-800 border-slate-700`) | `dateFilter` |
| Botón contextual | `Árbol Contextual` (`title="Mantiene visible el camino de ramas padre hasta la raíz para situar cada resultado"`) | `GitBranch` | Esmeralda (`bg-emerald-600 border-emerald-500`) | `includeAncestors` |

#### Opciones exactas del selector de fecha (Fila 2)

| Valor interno (`<option value>`) | Etiqueta literal | Regla aplicada |
| --- | --- | --- |
| `"all"` | `Cualquier Fecha` | Establece `dateFilter: undefined` |
| `"today"` | `Modificados Hoy` | `Date.now() - nodeTimestamp <= 24 * 60 * 60 * 1000` (24 horas) |
| `"week"` | `Últimos 7 días` | `Date.now() - nodeTimestamp <= 7 * 24 * 60 * 60 * 1000` (7 días) |
| `"month"` | `Último Mes` | `Date.now() - nodeTimestamp <= 30 * 24 * 60 * 60 * 1000` (30 días) |

---

## 6.3. Motor de filtrado (`useSearchFilter.ts`) y efecto visual Spotlight

El hook `useSearchFilter(mindMap, filterOptions)` (`src/hooks/useSearchFilter.ts`) calcula dos valores memorizados: `searchMatches` (`Set<string> | undefined`) y `availableTags` (`string[]` ordenado alfabéticamente con todas las etiquetas únicas presentes en `mindMap.nodes`).

### Activación: `isFilterActive(filterOptions)`

Cuando `isFilterActive` devuelve `false`, `searchMatches` es `undefined` (ningún nodo se atenúa y el contador no se muestra). `isFilterActive` devuelve `true` si se cumple **cualquiera** de estas 13 condiciones:

1. `query` contiene texto no vacío tras `.trim()`.
2. `tag` está definido.
3. `tags` es un arreglo con longitud `> 0`.
4. `icon` está definido.
5. `progressMode` está definido y es distinto de `'all'`.
6. `minProgress !== undefined`.
7. `maxProgress !== undefined`.
8. `hasNote` es `true`.
9. `hasLink` es `true`.
10. `hasImage` es `true`.
11. `hasCloud` es `true`.
12. `hasIcon` es `true`.
13. `dateFilter` está definido y es distinto de `'all'`.

> **Matiz importante**: activar únicamente `includeAncestors` (`Árbol Contextual`) o `includeDescendants` resalta el botón `+ Metadatos` en `FilterBar`, pero **no** activa `isFilterActive` por sí solo si no existe ningún otro criterio de búsqueda o filtro.

### Evaluación exacta de cada criterio (lógica conjuntiva `AND`)

Todos los criterios activos deben cumplirse simultáneamente sobre cada nodo `n` de `mindMap.nodes`:

| Criterio | Lógica exacta verificada en `useSearchFilter.ts` | ¿Expuesto en `FilterBar.tsx`? |
| --- | --- | --- |
| **Texto (`query`)** | Comparación `.toLowerCase().includes(q)` sobre 4 campos (basta que coincida uno): `n.text` (título), `n.body` (cuerpo/subtexto), `n.note` (nota Markdown) o cualquiera de los elementos de `n.tags`. | Sí (Fila 1) |
| **Etiqueta única (`tag`)** | Exige que `n.tags` exista y contenga exactamente `filterOptions.tag`. | Sí (Fila 1, si `availableTags.length > 0`) |
| **Múltiples etiquetas (`tags` + `tagsMatchMode`)** | Si `tagsMatchMode` es `'AND'` (valor por defecto), exige `every`; si es `'OR'`, exige `some`. | No (solo API del hook) |
| **Progreso por modo (`progressMode`)** | `'unstarted'`: exige `n.progress === 0` (los nodos con `progress === undefined` no coinciden). `'in_progress'`: exige `n.progress > 0 && n.progress < 100`. `'completed'`: exige `n.progress === 100`. | Sí (Fila 1) |
| **Progreso mínimo (`minProgress`)** | Exige `n.progress !== undefined && n.progress >= minProgress`. | Sí (Fila 1: `25`, `50`, `75`) |
| **Progreso máximo (`maxProgress`)** | Exige `n.progress !== undefined && n.progress <= maxProgress`. | No (solo API del hook) |
| **Presencia de notas (`hasNote`)** | Descarta el nodo solo si `!n.note && !n.body` (es decir, **coinciden nodos con nota Markdown o con cuerpo/subtexto**). | Sí (Fila 2: `Con Notas`) |
| **Presencia de enlace (`hasLink`)** | Exige que `n.link` sea truthy. | Sí (Fila 2: `Con Enlaces`) |
| **Presencia de imagen (`hasImage`)** | Exige que `n.imageUrl` sea truthy. | Sí (Fila 2: `Con Imágenes`) |
| **Presencia de nube (`hasCloud`)** | Exige `n.cloud?.enabled` truthy. | Sí (Fila 2: `En Nube`) |
| **Presencia de iconos (`hasIcon`)** | Exige `n.icons` con longitud `> 0`. | Sí (Fila 2: `Con Iconos`) |
| **Icono específico (`icon`)** | Exige que `n.icons` incluya exactamente `filterOptions.icon`. | No (solo API del hook) |
| **Fecha (`dateFilter`)** | Toma `n.updatedAt \|\| n.createdAt`. Si faltan ambos y `n.id` empieza por `'node-'`, extrae el entero tras `'node-'` si es `> 1600000000000` (marca Unix en ms). Si sigue sin timestamp, el nodo no coincide. Compara `Date.now() - nodeTimestamp` contra 24 h (`today`), 7 días (`week`) o 30 días (`month`). | Sí (Fila 2) |

### Expansión jerárquica tras calcular coincidencias

1. **`includeAncestors` (`Árbol Contextual`)**: recorre `curr.parentId` desde cada nodo coincidente hasta la raíz y añade todos los ancestros a `searchMatches`. Así la ruta jerárquica permanece iluminada y las aristas que la conectan no se atenúan. El contador de `FilterBar` refleja el tamaño total de `searchMatches` (incluidos los ancestros añadidos).
2. **`includeDescendants`**: recorre recursivamente `node.children` desde cada nodo coincidente y añade todos los descendientes a `searchMatches`. Existe en el hook y en el tipo `FilterOptions`, aunque `FilterBar.tsx` no expone un botón para activarlo.
3. **Campos heredados**: `FilterOptions` conserva `showAncestors` y `showDescendants` (ambos se inicializan y restablecen a `true`), pero `useSearchFilter.ts` lee exclusivamente `includeAncestors` e `includeDescendants`.

### Efecto visual en el lienzo (`MindMapCanvas.tsx` y `NodeComponent.tsx`)

| Elemento | Estado cuando **no coincide** (y hay filtro activo) | Estado cuando **coincide** (`isMatch === true`) |
| --- | --- | --- |
| **Nodo (envoltura en `MindMapCanvas.tsx`)** | Opacidad `0.22` con `transition: 'opacity 300ms ease-in-out'`. Si además está en modo presentación y fuera del marco activo, prevalece la opacidad `0.18`. | Opacidad `1`. |
| **Nodo con forma SVG (`NodeComponent.tsx`)** | Opacidad heredada `0.22`. | Clase `brightness-125`. |
| **Nodo estándar no SVG (`NodeComponent.tsx`)** | Opacidad heredada `0.22`. | Anillo ámbar y fondo suave: `ring-2 ring-amber-400 bg-amber-50/90`. |
| **Arista (`MindMapCanvas.tsx`)** | Si `childNode.id` **o** su `parentId` no están en `searchMatches`, la arista baja a `opacity: 0.2` con `transition: 'opacity 300ms ease-in-out'`. | Opacidad normal (si tanto el padre como el hijo pertenecen a `searchMatches`). |

---

## 6.4. Galería de Plantillas (`TemplatesModal`)

`TemplatesModal` (`src/components/Modals/TemplatesModal.tsx`) es un modal de ancho `maxWidth="4xl"` envuelto en `ModalBackdrop` y `ModalHeader` con la propiedad **`forceLight`**.

### Comportamiento de `forceLight`

`forceLight` fuerza la superficie del modal en modo claro incluso cuando el tema de interfaz global está en `oscuro` o `sepia`:
- `ModalBackdrop.tsx` omite las clases `dark:bg-slate-900` y `dark:border-slate-800` e inyecta los tokens inline `'--sp-bg': '#ffffff'` y `'--sp-bg2': '#f8fafc'`.
- `ModalHeader.tsx` omite las variantes `dark:` en fondo, borde, icono, título y subtítulo.
- Esto preserva la fidelidad de contraste de las vistas previas cromáticas de las plantillas y sus bordes de categoría.

### Cabecera, filtros y acción rápida

1. **Cabecera**:
   - Título: `Galería de Plantillas y Ejemplos`.
   - Subtítulo: `Mapas preconfigurados con etiquetas de nodo, estilos de enlace, perfiles de grosor y paletas`.
   - Badge dinámico: `{ALL_TEMPLATES.length} Modelos` → actualmente muestra **`22 Modelos`**.
2. **Categorías exactas (`CATEGORIES`, declarada localmente en `TemplatesModal.tsx`)**:
   - `Todas` (22 plantillas)
   - `Destacada` (2 plantillas)
   - `Estrategia` (5 plantillas)
   - `Tecnología` (4 plantillas)
   - `Gestión` (5 plantillas)
   - `Creatividad` (3 plantillas)
   - `Educación` (3 plantillas)
   *(Nota: `sampleMaps.ts` no exporta una constante `TEMPLATE_CATEGORIES`; las 7 categorías viven en `TemplatesModal.tsx`.)*
3. **Buscador**: placeholder `Buscar por plantilla, etiqueta (#)...`. Filtra simultáneamente por coincidencia parcial (insensible a mayúsculas) en `title`, `desc`, `tags`, `themeName` y `layoutLabel`.
4. **Barra de chips de etiquetas rápidas (`Tags:`)**: reúne dinámicamente los **74 tags únicos** de `ALL_TEMPLATES` ordenados alfabéticamente. Al seleccionar uno, aparece el chip rojo `Limpiar (#<tag>) ×`. Además, hacer clic sobre cualquier `#tag` dentro de una tarjeta aplica el mismo filtro (con `e.stopPropagation()` para no abrir la plantilla).
5. **Acción rápida `Comenzar con Mapa en Blanco` (`BLANK_MAP`)**:
   - Descripción: `Lienzo limpio desde una idea central para estructurar libremente tus pensamientos`.
   - Al pulsarlo, clona `BLANK_MAP` asignando `id: map-${Date.now()}`, `createdAt: Date.now()` y `updatedAt: Date.now()`, y llama a `onSelectTemplate` (en `App.tsx`, guarda el mapa previo en `pushHistory`, sustituye `mindMap` y selecciona `rootId`).
6. **Estado vacío**: si los filtros combinados no devuelven tarjetas, muestra `No se encontraron plantillas con el criterio especificado.` con el botón `Restablecer Filtros` (restablece `selectedTag`, `searchQuery` y `selectedCategory = 'Todas'`).
7. **Pie del modal**: texto informativo `Selecciona cualquier plantilla para cargar su contenido y configuración visual completa.` y botón `Cerrar`.

### Vista previa en vivo: `TemplateMapPreview`

Cada tarjeta renderiza un diagrama SVG en tiempo real calculado con **`computeMindMapLayout(map, { x: 0, y: 0 })`** y **`generateEdgePath`** (altura por defecto `110 px`; las tarjetas de la cuadrícula pasan `height={105}`):

- **Encuadre automático**: calcula el bounding box de todos los nodos con `pad = 24` y mínimo `120 × 80`. Si `nodes.length === 0`, usa `viewBox="-150 -100 300 200"`.
- **Fondo y modo oscuro de vista previa**: `isDark` es `true` cuando `theme.id === 'dark' || theme.id === 'blueprint' || map.backgroundColor === '#0f172a'`. El fondo usa `map.backgroundColor || theme.background || (isDark ? '#0f172a' : '#f8fafc')`.
- **Filtros SVG**: `preview-node-shadow-${map.id}` (aplicado cuando `node?.nodeShadow !== false`) y `preview-edge-shadow-${map.id}` (aplicado cuando `Boolean(map.edgeShadow || childNode.edgeShadow)`).
- **Aristas**: `strokeWidth={childLayout.depth === 1 ? 3 : 2}`, `strokeOpacity={0.85}`, soporte de `dashed` (`4 3`), `dotted` (`2 2`) y `double` (segundo trazo interior de `strokeWidth={1}` en `bgColor`).
- **Formas SVG soportadas**: `circle` (`<circle>`), `oval` (`<ellipse>`), `hexagon` (`<polygon>` con `cut = Math.min(w * 0.18, 12)`), `pill` (`<rect rx={h/2}>`), `fork` (línea inferior con `strokeWidth={strokeW * 2}`), `arrow` (`<polygon>` vía `computeArrowPolygonPoints`), y resto (`bubble`, `rectangle`, `square`, `star`) como `<rect>` con `rx` de `8` (raíz), `2` (`square`), `3` (`rectangle`) o `6` (resto), más segundo `<rect>` interior si `borderStyle === 'double'` o `borderDash === 'double'`.
- **Badge flotante**: al pasar el cursor sobre la tarjeta aparece en la esquina superior derecha el badge `Vista Previa` con icono `Eye`.
- **Ilustración de cabecera**: prioriza `tmpl.map.nodes[tmpl.map.rootId]?.imageUrl`; si no existe, consulta `getTemplateIllustration(id)` (que contiene casos explícitos para las primeras 20 plantillas y `default: TEMPLATE_SVGS.mindMapHub` para `release-timeline` y `user-manual-complete`, aunque ambas sí definen `imageUrl` en su nodo raíz).
- **Al seleccionar una plantilla**: clona `tmpl.map` con `id: map-${Date.now()}` y `updatedAt: Date.now()`, lo carga como mapa activo (lo que dispara `saveCurrentMap` en `useMindMapStore`) y cierra el modal.

---

## 6.5. Catálogo completo: `BLANK_MAP` y las 22 plantillas de `ALL_TEMPLATES`

> **Discrepancia documental detectada en el código**: los comentarios en `sampleMaps.ts` (línea 4260) y `TemplatesModal.tsx` (línea 461) mencionan *"20 plantillas"*, pero el arreglo exportado `ALL_TEMPLATES` contiene exactamente **22 plantillas** (las 10 originales de `sampleMaps.ts`, 11 importadas de `src/utils/additionalTemplates.ts` y `USER_MANUAL_MAP` importada de `src/utils/userManualTemplate.ts`).

### Mapa en blanco (`BLANK_MAP`)

| ID de mapa | Título | Tema (`themeId`) | Layout (`layout`) | Arista (`edgeStyle`) | Nodos | Conectores |
| --- | --- | --- | --- | --- | ---: | ---: |
| `map-new` | `Nuevo Mapa Mental` | `default` | `standard` | `bezier` | 3 | 0 |

### Tabla exhaustiva de `ALL_TEMPLATES` (22 / 22)

Los conteos de nodos y conectores fueron calculados directamente evaluando el objeto `ALL_TEMPLATES` exportado por `src/utils/sampleMaps.ts`:

| # | ID plantilla | ID mapa (`map.id`) | Título | Categoría | Tema (etiqueta / `themeId`) | Layout (etiqueta / `layout`) | Arista (`edgeDesc`) | Etiquetas (`tags`) | Nodos | Conect. |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: |
| 1 | `tutorial` | `map-tutorial-freeplane` | Guía Interactiva & Tutorial Completo | Destacada | Clásico Azul / `default` | Bilateral Clásico / `standard` | Curva Cónica (Buzan) | `#Atajos`, `#Markdown`, `#Tutorial` | 53 | 6 |
| 2 | `okr-strategy` | `map-okr-strategy-2026` | Planificación Estratégica & OKRs 2026 | Estrategia | Atardecer Cálido / `sunset` | Árbol Derecha / `right` | Ángulo Recto (Huso) | `#OKRs`, `#Progreso`, `#Estrategia` | 12 | 2 |
| 3 | `cloud-arch` | `map-cloud-microservices` | Arquitectura Cloud & Microservicios | Tecnología | Modo Oscuro / `dark` | Radial 360° / `radial` | Línea Discontinua | `#DevOps`, `#Cloud`, `#Microservicios` | 16 | 3 |
| 4 | `brainstorming` | `map-creative-brainstorm` | Brainstorming Creativo & Innovación | Creatividad | Arcoíris Vibrante / `rainbow` | Bilateral Fluido / `standard` | Curva en Reloj de Arena | `#Creatividad`, `#Multicolor`, `#Ideas` | 14 | 2 |
| 5 | `org-chart` | `map-org-chart-corp` | Organigrama y Estructura Corporativa | Estrategia | Minimalista Mono / `minimal` | Organigrama Descendente / `bottom` | Ángulo Recto Fino | `#Organigrama`, `#Equipo`, `#Minimal` | 11 | 2 |
| 6 | `agile-sprint` | `map-agile-sprint-scrum` | Tablero Sprint Scrum & Backlog Ágil | Gestión | Bosque Esmeralda / `forest` | Equilibrado Arriba/Abajo / `balanced-horizontal` | Punteado Cónico | `#Scrum`, `#Sprint`, `#Píldoras` | 11 | 1 |
| 7 | `study-exam` | `map-academic-study` | Síntesis de Estudio & Preparación de Examen | Educación | Clásico Azul / `default` | Circular Concéntrico / `circular` | Curva Ancha al Medio | `#Estudio`, `#Horquillas`, `#Examen` | 15 | 2 |
| 8 | `marketing-funnel` | `map-marketing-funnel` | Embudo de Marketing & Growth Hacking | Estrategia | Atardecer Cálido / `sunset` | Árbol Izquierda / `left` | Línea Reloj de Arena | `#Marketing`, `#Embudo`, `#Ventas` | 15 | 1 |
| 9 | `decision-tree` | `map-decision-tree-rca` | Árbol de Decisión & Causa Raíz (RCA) | Tecnología | Modo Oscuro / `dark` | Árbol Derecha / `right` | Ángulo Discontinuo | `#Causa-Raíz`, `#Incidencias`, `#Decisión` | 9 | 1 |
| 10 | `product-gtm` | `map-product-gtm-launch` | Plan de Lanzamiento & Go-To-Market (GTM) | Gestión | Bosque Esmeralda / `forest` | Cronograma Descendente / `bottom` | Curva Continua Fuerte | `#Lanzamiento`, `#GTM`, `#Hitos` | 15 | 2 |
| 11 | `ai-roadmap` | `map-ai-roadmap` | Roadmap de Producto IA Generativa & Agentes | Tecnología | Modo Oscuro / `dark` | Radial Multi-Agente / `radial` | Curva Bézier Cónica | `#IA`, `#GenAI`, `#Agentes`, `#LLM` | 18 | 3 |
| 12 | `swot-matrix` | `map-swot-matrix` | Matriz Estratégica FODA / DAFO Corporativa | Estrategia | Arcoíris Vibrante / `rainbow` | Bilateral 4 Cuadrantes / `standard` | Curva Fluida Multitono | `#FODA`, `#DAFO`, `#Estrategia`, `#Diagnóstico` | 15 | 2 |
| 13 | `cybersecurity-framework` | `map-cybersecurity-framework` | Marco de Ciberseguridad NIST & Zero-Trust | Tecnología | Modo Oscuro / `dark` | Organigrama Descendente / `bottom` | Ángulo Recto Estricto | `#Ciberseguridad`, `#NIST`, `#ZeroTrust`, `#SOC` | 16 | 2 |
| 14 | `customer-journey` | `map-customer-journey` | Mapa de Experiencia de Cliente (Customer Journey & UX) | Gestión | Atardecer Cálido / `sunset` | Flujo Lineal Derecha / `right` | Curva en Reloj de Arena | `#CustomerJourney`, `#UX`, `#Fidelización`, `#NPS` | 16 | 2 |
| 15 | `startup-pitch` | `map-startup-pitch` | Estructura Maestra de Pitch Deck para Inversores | Estrategia | Clásico Azul / `default` | Jerarquía Ascendente / `top` | Curva Cónica Sólida | `#PitchDeck`, `#Startup`, `#Inversión`, `#VC` | 9 | 2 |
| 16 | `fullstack-roadmap` | `map-fullstack-dev` | Ruta Desarrollador Fullstack & DevOps 2026 | Educación | Modo Oscuro / `dark` | Ruta Ascendente / `top` | Curva Bézier Fluida | `#Fullstack`, `#DevOps`, `#NextJS`, `#TypeScript` | 16 | 2 |
| 17 | `financial-budget` | `map-financial-budget` | Plan Financiero Corporativo, Presupuesto & Cash Flow | Gestión | Bosque Esmeralda / `forest` | Equilibrado Arriba/Abajo / `balanced-horizontal` | Curva Suave Esmeralda | `#Finanzas`, `#Presupuesto`, `#OPEX`, `#CashFlow` | 12 | 2 |
| 18 | `design-system` | `map-design-system` | Sistema de Diseño UI/UX & Tokens de Componentes | Creatividad | Arcoíris Vibrante / `rainbow` | Radial Núcleo Diseño / `radial` | Curva en Reloj de Arena | `#DesignSystem`, `#UI/UX`, `#Tokens`, `#Figma` | 11 | 2 |
| 19 | `content-creator` | `map-content-creator` | Sistema de Creación de Contenido Multimedia & Redes | Creatividad | Atardecer Cálido / `sunset` | Circular por Capas / `circular` | Curva Cónica Dinámica | `#Contenido`, `#YouTube`, `#Podcast`, `#Monetización` | 6 | 2 |
| 20 | `health-wellness` | `map-health-wellness` | Plan Integral de Salud, Hábitos & Biohacking | Educación | Bosque Esmeralda / `forest` | Circular Concéntrico / `circular` | Curva Cónica Orgánica | `#Salud`, `#Biohacking`, `#Hábitos`, `#Bienestar` | 7 | 2 |
| 21 | `release-timeline` | `map-release-timeline` | Pipeline de Lanzamiento & Cronograma por Fechas 2026 | Gestión | Modo Oscuro / `dark` | Flujo Cronológico Derecha / `right` | Curva Bézier Cónica | `#Cronograma`, `#Roadmap`, `#Pipeline`, `#Hitos` | 13 | 2 |
| 22 | `user-manual-complete` | `map-user-manual-complete` | Manual de Usuario Completo (16 Secciones) | Destacada | Clásico Azul / `default` | Índice Derecha / `right` | Curva Bézier Cónica | `#Manual`, `#Guía`, `#Referencia`, `#Atajos` | 64 | 3 |

*\*Nota técnica sobre `themeId` (**✅ resuelto en `v3.0`**): las 22 plantillas de `ALL_TEMPLATES` usan exclusivamente claves válidas de `THEMES` (`default`, `rainbow`, `dark`, `forest`, `sunset`, `minimal`, `blueprint` y `honeycomb`). Las 4 plantillas que antes declaraban `'warm'` o `'emerald'` (`customer-journey`, `content-creator`, `financial-budget` y `health-wellness`) fueron migradas a `'sunset'` y `'forest'` (validado automáticamente por `TemplatesModal.test.tsx`).*

---

## 6.6. Administrador de Mapas Guardados (`SavedMapsModal`)

`SavedMapsModal` (`src/components/Modals/SavedMapsModal.tsx`) es un modal de ancho `maxWidth="lg"` que permite listar, abrir, crear y eliminar los mapas guardados localmente en `localStorage`.

### Estructura y controles

1. **Cabecera (`ModalHeader`)**:
   - Título: `Mis Mapas Mentales Guardados`.
   - Subtítulo: `Mapas almacenados localmente en este navegador`.
   - Icono: `FolderOpen` en color ámbar (`text-amber-500`).
   - Cada vez que el modal se abre (`isOpen` cambia a `true`), refresca la lista con `getSavedMapsIndex()`.
2. **Barra de acciones superior**:
   - **Contador**: `<N> mapa guardado en este equipo` (singular) o `<N> mapas guardados en este equipo` (plural).
   - **Botón `Crear Nuevo`** (`variant="primary"`, icono `Plus`): ejecuta `onNewMap()` (clona `BLANK_MAP` con un nuevo `id: map-${Date.now()}`, guarda el mapa previo en `pushHistory` y selecciona la raíz) y cierra el modal.
3. **Estado vacío**: si `mapsList.length === 0`, muestra `No tienes mapas guardados todavía.`.
4. **Tarjeta de cada mapa (`SavedMapMeta`)**:
   - **Badge `(Actual)`**: cuando `m.id === currentMapId`, la tarjeta recibe fondo azul suave (`bg-blue-50/80 dark:bg-blue-950/40`), borde azul con `ring-2 ring-blue-500/20` y añade el badge **`(Actual)`** junto al título.
   - **Fecha de actualización**: formateada con `new Date(m.updatedAt).toLocaleString()` junto al icono `Clock`.
   - **Conteo de nodos**: muestra `• {m.nodeCount || 1} nodos`.
   - **Abrir mapa**: hacer clic sobre la tarjeta invoca `loadMapById(m.id)`; si el mapa se recupera correctamente, llama a `onSelectMap(loaded)` y cierra el modal.
   - **Eliminar con confirmación y protección del mapa actual**: el botón de papelera (`Trash2`, `title="Eliminar mapa"`) **solo se renderiza cuando `!isCurrent`**, impidiendo borrar el mapa que está abierto. Al pulsarlo, ejecuta `e.stopPropagation()` y solicita confirmación nativa con `confirm('¿Estás seguro de eliminar este mapa mental?')`. Si el usuario acepta, llama a `deleteMapById(m.id)` y recarga el índice.

---

## 6.7. Persistencia en `localStorage` (`storage.ts` y claves de UI)

### Inventario completo de claves `localStorage` en la aplicación

Se verificaron todas las llamadas a `localStorage` en el código de producción (`src/`):

| Clave | Archivo fuente | Tipo de dato / Esquema | Propósito |
| --- | --- | --- | --- |
| `freemind_current_map_v1` | `src/utils/storage.ts` | JSON de `MindMap` | Mapa activo completo (nodos, estilos, conectores, marcos de presentación, ajustes globales). |
| `freemind_saved_maps_index_v1` | `src/utils/storage.ts` | JSON de `SavedMapMeta[]` (`{ id, title, updatedAt, nodeCount }`) | Índice ligero para poblar `SavedMapsModal` sin deserializar todos los mapas. |
| `freemind_map_{id}` | `src/utils/storage.ts` | JSON de `MindMap` | Ranura individual por mapa guardado (una clave por cada `id`). |
| `freemind_ui_theme_v1` | `src/utils/uiTheme.ts` | `'claro'` \| `'oscuro'` \| `'sepia'` | Preferencia del tema visual de la interfaz (si no existe o es inválida, usa `prefers-color-scheme: dark` → `'oscuro'` o `'claro'`). |
| `mindmap_minimap_size` | `src/components/organisms/canvas/MiniMap.tsx` | `'compact'` \| `'medium'` \| `'large'` | Tamaño persistido del MiniMapa flotante: `compact` (`S`: `w-44 h-24`, valor por defecto), `medium` (`M`: `w-56 h-32`) y `large` (`L`: `w-72 h-44`). |

### Esquema de guardado automático y actualización del índice

- **Guardado automático reactivo**: `useMindMapStore.ts` llama a `saveCurrentMap(nextMap)` en **36 puntos** (incluidos `setMindMap`, deshacer, rehacer, salto en historial, edición de nodos, conectores, temas, layouts, aristas, fondos, espaciado y visibilidad).
- **Flujo de `saveCurrentMap(map)`**:
  1. Escribe `JSON.stringify(map)` en `freemind_current_map_v1` mediante `safeLocalStorageSetItem`.
  2. Ejecuta `updateSavedMapsIndex(map)`, que construye `SavedMapMeta` con `updatedAt: Date.now()` y `nodeCount: Object.keys(map.nodes).length`.
  3. Si el `id` ya está en el índice, actualiza su entrada en el mismo índice; si es nuevo, lo antepone con `list.unshift(meta)`.
  4. Escribe el índice en `freemind_saved_maps_index_v1` y el mapa completo en `freemind_map_${map.id}` mediante `safeLocalStorageSetItem`.

### Normalización de datos heredados (`normalizeNode` y `normalizeMindMap`)

Al cargar cualquier mapa desde `localStorage`, `normalizeMindMap(raw)` y `normalizeNode(raw)` garantizan integridad estructural y migran propiedades heredadas:

- **Si `raw` no es objeto o carece de `rootId`/`nodes`**: devuelve `TUTORIAL_MAP`.
- **Si `connectors` no es un arreglo**: lo inicializa como `[]`.
- **Campos estructurales de cada nodo**: asigna `id: node-${Date.now()}` si falta o está vacío, `text: ''` si no es cadena, `parentId: null` si falta y `children: []` si no es arreglo.
- **Unificación de borde**: sincroniza `borderStyle` y `borderDash` con `rec.borderStyle ?? rec.borderDash`.
- **Migración de tramas (`LEGACY_PATTERN_MAP`)**: tanto en `nodePattern` como en `cloud.cloudPattern`:
  - `'squares'` → `'grid'`
  - `'triangles'` → `'isometric'`
  - `'hexagons'` → `'honeycomb'`
  - `'cross'` → `'crosses'`
- **Migración de modo de imagen de fondo**: `'fit'` → `'contain'` en `bgImageMode` y `cloud.bgImageMode`.
- **Migración de forma de nube heredada**: si `cloud.shape` es `'round-rectangle'` o `'arc'`, lo convierte a `'rectangle'` y, si no tenía `rectCornerStyle`, asigna `rectCornerStyle: 'rounded'` con `rectRadius: 28` (para `'arc'`) o `18` (para `'round-rectangle'`).

### Carga, borrado, límites y fallbacks

| Función | Comportamiento exacto y fallbacks |
| --- | --- |
| `loadCurrentMap()` | Lee `freemind_current_map_v1`. Si el `id` guardado es `'map-tutorial-freeplane'` o `'map-tutorial-v1'`, devuelve siempre la definición actualizada de `TUTORIAL_MAP` en código. Para cualquier otro mapa, aplica `normalizeMindMap`. Ante ausencia o error JSON, devuelve `TUTORIAL_MAP`. |
| `getSavedMapsIndex()` | Lee y parsea `freemind_saved_maps_index_v1`. Si no existe o falla el parseo, devuelve un índice sintético de 1 elemento apuntando a `TUTORIAL_MAP`. |
| `loadMapById(id)` | Intenta leer y normalizar `freemind_map_${id}`. Si no existe esa clave individual, aplica un fallback leyendo `freemind_current_map_v1` y comprobando si `currentParsed.id === id`. Si tampoco coincide o falla, devuelve `null`. |
| `deleteMapById(id)` | Elimina `freemind_map_${id}` y filtra el `id` fuera de `freemind_saved_maps_index_v1`. |
| `safeLocalStorageSetItem(key, value)` | Detecta errores de cuota mediante `QuotaExceededError`, `NS_ERROR_DOM_QUOTA_REACHED`, `code === 22` o `code === 1014`. Si `getSavedMapsIndex().length > 2`, toma la última entrada del índice (`list[list.length - 1]`) siempre que no sea `TUTORIAL_MAP.id` ni `'map-tutorial-v1'`, borra su clave `freemind_map_${oldest.id}`, recorta el índice, persiste el índice actualizado y reintenta escribir `key`. Devuelve `true` si tuvo éxito o `false` si falló. |

> **Recomendación de respaldo**: como `localStorage` tiene cuota limitada por navegador (típicamente ~5 MB por origen, especialmente sensible si se incrustan imágenes en base64) y el desalojo automático puede eliminar la última entrada del índice al agotarse el espacio, conviene exportar copias periódicas en `.json` o `.mm` (Capítulo 8).

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, plantilla, lógica y clave de almacenamiento:
- `src/components/FilterBar.tsx`
- `src/hooks/useSearchFilter.ts`
- `src/types/mindmap.ts`
- `src/components/MindMapCanvas.tsx`
- `src/components/NodeComponent.tsx`
- `src/components/Modals/TemplatesModal.tsx`
- `src/components/atoms/ModalBackdrop.tsx`
- `src/components/molecules/ModalHeader.tsx`
- `src/utils/sampleMaps.ts`
- `src/utils/additionalTemplates.ts`
- `src/utils/userManualTemplate.ts`
- `src/utils/themes.ts`
- `src/components/Modals/SavedMapsModal.tsx`
- `src/utils/storage.ts`
- `src/utils/uiTheme.ts`
- `src/components/organisms/canvas/MiniMap.tsx`
- `src/hooks/useMindMapStore.ts`
- `src/hooks/useKeyboardShortcuts.ts`
- `src/components/UnifiedTopBar.tsx`
- `src/components/Modals/CommandPaletteModal.tsx`
- `src/App.tsx`


---

## Actualizaciones `v3.3–v3.5`

- **Buscar y Reemplazar (`Ctrl+H` / `FindReplaceModal`):** panel lateral derecho sobre `ToolPanel` (hereda el texto activo de `FilterBar`), flags `Mayús/Minús` y `Palabra completa`, alcances `Títulos`/`Cuerpo`/`Notas`, salto en vivo, `[Reemplazar este]` y `[Reemplazar todo (N)]` en 1 solo paso de Deshacer (`Ctrl+Z`).
- **Modo `Ocultar`, reglas `AND/OR` y presets guardados (`FilterBar.tsx`):** conmutador **`[Atenuar | Ocultar]`** que poda temporalmente las ramas fuera del filtro, pill **`Con Fecha`**, selector **`Vencimiento`**, constructor de reglas compuestas y presets en `localStorage` (`freemind_saved_filters_v1`).
- **Protección con contraseña local (`PasswordModal`):** cifrado `AES-GCM 256-bit` (`PBKDF2` SHA-256 `100,000` iteraciones) por rama desde clic derecho → `Enlace → Bloquear con Contraseña` y badge interactivo `Cifrada` 🔒.
