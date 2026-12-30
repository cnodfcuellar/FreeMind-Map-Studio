# Capítulo 5 — Notas Markdown, Iconos Vectoriales, Nubes, Tema y Conectores

Este capítulo documenta de principio a fin las **cuatro pestañas especializadas** del panel derecho (`NotesTab`, `IconsTab`, `CloudsTab` y `ThemeTab`), la galería modal completa de iconos (`IconPackModal`, **`369` iconos**), los **8 temas del mapa** y **12 fondos predefinidos** (`themes.ts`), el **motor de layouts** (polares + **motor híbrido de 2 pasadas** en `hybridLayout.ts`), la **numeración jerárquica automática**, las **6 formas de nube** con su capa SVG (`CanvasCloudsLayer`), y el editor completo de relaciones transversales (`ConnectorModal`).

---

## 5.1. Notas Markdown (`NotesTab` y `markdownRenderer.tsx`)

Cada nodo admite una nota larga en **Markdown** independiente del título y del cuerpo. La pestaña **`Nota Markdown`** gestiona su edición, su vista previa y su visualización directa sobre el lienzo.

### Modos de vista y botón de visibilidad en el nodo

En la cabecera de la pestaña aparecen dos grupos de controles:

| Control | Estado / Modo | Comportamiento exacto |
| --- | --- | --- |
| **`Mostrar en Nodo`** / **`Debajo del Cuerpo ✓`** | `showNoteInline` (`boolean`) | Cuando está **activo** (botón ámbar `Debajo del Cuerpo ✓`), incrusta la nota debajo del cuerpo dentro del propio nodo en el lienzo y **desactiva el tooltip flotante**. Cuando está **inactivo**, la nota queda disponible mediante tooltip e icono indicador. |
| **Icono lápiz (`Solo editor`)** | `viewMode = 'edit'` | Muestra únicamente el `<textarea>` monoespaciado (`rows={12}`) y la barra de formato Markdown. |
| **Icono columnas (`Vista dividida`)** | `viewMode = 'split'` | Muestra la barra de formato, el `<textarea>` (`rows={6}`) arriba y la vista previa en vivo debajo. |
| **Icono ojo (`Solo vista previa`)** | `viewMode = 'preview'` (defecto) | Oculta el editor y la barra de formato; renderiza la nota mediante `MarkdownView` (`min-h-[120px]`, `max-h-[350px]`, con scroll vertical). |

### Barra de herramientas Markdown (9 botones)

Solo se muestra en los modos **`edit`** y **`split`**. Cada botón envuelve la selección actual del `<textarea id="node-note-textarea">` (o inserta su texto de marcador si no hay selección) y devuelve el foco manteniendo seleccionado el texto interno:

| # | Tooltip en UI | Prefijo | Sufijo | Marcador por defecto |
| --- | --- | --- | --- | --- |
| 1 | `Negrita` | `**` | `**` | `negrita` |
| 2 | `Cursiva` | `*` | `*` | `cursiva` |
| 3 | `H1` | `# ` | *(vacío)* | `Encabezado 1` |
| 4 | `H2` | `## ` | *(vacío)* | `Encabezado 2` |
| 5 | `Lista con viñetas` | `- ` | *(vacío)* | `Elemento` |
| 6 | `Lista numerada` | `1. ` | *(vacío)* | `Elemento` |
| 7 | `Casilla de verificación` | `- [ ] ` | *(vacío)* | `Tarea` |
| 8 | `Código en línea` | `` ` `` | `` ` `` | `código` |
| 9 | `Cita` | `> ` | *(vacío)* | `Cita` |

### Motor de renderizado (`src/utils/markdownRenderer.tsx`)

El proyecto utiliza un parser propio **sin dependencias externas** con dos salidas: **`MarkdownView`** (React JSX en pantalla) y **`renderMarkdownToHTML`** (HTML seguro para exportaciones portables).

#### Sintaxis en línea soportada por `renderInlineMarkdown` (5 reglas)

| Sintaxis | Resultado visual | Restricción / Detalle técnico |
| --- | --- | --- |
| `[texto](https://...)` | Enlace externo `<a target="_blank" rel="noopener noreferrer">` con icono de flecha diagonal | Solo acepta esquemas `http://` o `https://`. Ejecuta `stopPropagation()` para no disparar la selección/arrastre del nodo. |
| `**texto**` | `<strong>` en negrita | Color blanco en `isDark`, `text-slate-900` en claro. |
| `*texto*` | `<em>` en cursiva | Opacidad `0.9`. |
| `` `código` `` | `<code>` monoespaciado (`11px`) | Fondo oscuro `bg-slate-800` / texto ámbar en `isDark`; `bg-slate-100` / texto púrpura en claro. |
| `~~texto~~` | `<span>` tachado (`line-through`) | Opacidad `0.6`. |

#### Sintaxis de bloque soportada por `MarkdownView` (9 reglas)

| # | Sintaxis | Elemento generado | Notas de implementación |
| --- | --- | --- | --- |
| 1 | ```` ``` ```` ... ```` ``` ```` | `<pre><code>` | Bloque monoespaciado `11px` con `overflow-x-auto` (sin resaltado por lenguaje). |
| 2 | `---`, `***` o `___` | `<hr>` | Separador horizontal de sección. |
| 3 | `# `, `## `, `### `, `#### ` | `<h1>`, `<h2>`, `<h3>`, `<h4>` | Colores diferenciados por nivel (azul con borde inferior en H1, ámbar en H2, esmeralda en H3, púrpura en H4). |
| 4 | `> ` | `<blockquote>` | Borde izquierdo `2px` en cursiva (ámbar en `isDark`, azul en claro). |
| 5 | `- [ ] `, `- [x] `, `- [X] ` | Casilla `<input type="checkbox" readOnly>` | Solo lectura; las tareas marcadas aplican `line-through` y opacidad `0.6`. |
| 6 | `- ` o `* ` | `<ul><li>` | Lista con viñetas; agrupa líneas consecutivas antes de cerrar la lista. |
| 7 | `1. `, `2. `, `N. ` | Fila numerada `flex` con prefijo monoespaciado | Empareja `^(\d+)\.\s+(.+)$` y colorea el número en ámbar. |
| 8 | Línea vacía | Espaciador `h-1` | Separa bloques visualmente. |
| 9 | Resto de líneas | `<p>` | Aplica `renderInlineMarkdown` y `break-words`. |

#### Diferencias de `renderMarkdownToHTML` (exportación HTML)

La función escapa primero `&`, `<` y `>`, convierte bloques ```` ``` ````, encabezados **`#`–`###`**, citas **`> `**, casillas **`- [x]` / `- [ ]`**, listas **`*` / `-`**, **`**negrita**`**, **`*cursiva*`**, **`` `código` ``**, enlaces **`http(s)://`** y transforma `\n` en `<br/>`. **No procesa** encabezados `####`, texto tachado `~~texto~~`, separadores `---` ni listas numeradas `1. `.

---

## 5.2. Iconos Vectoriales (`IconsTab`, `IconPackModal` y `vectorIconPack.tsx`)

### Pestaña lateral `IconsTab`

#### 1. Sección plegable `Color y Tamaño de Iconos` (abierta por defecto)

| Control | Rango / Tipo | Valor por defecto | Acción |
| --- | --- | --- | --- |
| **`Tinte del Icono`** | `ColorPicker` con botón limpiar | Sin tinte (color original) | Establece `selectedNode.iconColor` para todos los iconos vectoriales del nodo. |
| **`Tamaño del Icono`** | `SliderInput` `10` – `36 px` (paso `1 px`) | `14px (Estándar)` | Establece `selectedNode.iconSize`. Incluye botón restablecer. |
| **`Copiar a Hijos`** | Botón en bloque `Propagación de Iconos` | — | Invoca `onApplyIconsToChildren(nodeId)` (copia iconos, color y tamaño). |
| **`Copiar a Hermanos`** | Botón en bloque `Propagación de Iconos` | — | Invoca `onApplyIconsToSiblings(nodeId)` (copia iconos, color y tamaño). |

#### 2. Bloque `Iconos Asignados`
Solo aparece cuando `selectedNode.icons.length > 0`. Muestra el enlace **`Quitar todos`** y un chip por cada icono asignado (renderizado con `selectedNode.iconColor`) junto al botón `×` para retirarlo de forma individual.

#### 3. Buscador, categorías y etiquetas rápidas
- **Buscador**: placeholder ``Buscar entre 369+ iconos...`` (interpolado desde `TOTAL_VECTOR_ICONS_COUNT`), con botón `×` para limpiar la consulta.
- **Chips de categoría** (scroll horizontal): botón **`Todos`** más las **12 categorías** de `VECTOR_ICON_CATEGORIES` con su emoji.
- **8 etiquetas rápidas (`QUICK_SEARCH_TAGS`)**: idénticas en `IconsTab` y `IconPackModal`:

| # | Etiqueta visual | Consulta aplicada (`query`) |
| --- | --- | --- |
| 1 | `Prioridad` | `prioridad` |
| 2 | `Check` | `check` |
| 3 | `Alerta` | `alerta` |
| 4 | `Estrella` | `estrella` |
| 5 | `Usuario` | `usuario` |
| 6 | `Flecha` | `flecha` |
| 7 | `Dinero` | `dinero` |
| 8 | `Archivo` | `archivo` |

- **Cuadrícula lateral**: `grid-cols-6`, altura máxima `300px`. Muestra hasta los **primeros 120 iconos coincidentes** (`filteredIcons.slice(0, 120)`).
- **Botón inferior `Ver Galería Completa de Iconos`**: abre el modal `IconPackModal` sin límite de 120 resultados.

### Modal `Explorador de Iconos SVG Vectoriales` (`IconPackModal`)

- **Atribución oficial (`VECTOR_ICON_PACK_SOURCE`)**: **`Lucide Icons`** · repositorio **`lucide-icons/lucide`** · licencia **`ISC`** · enlace `https://github.com/lucide-icons/lucide`.
- **Cabecera**: badge numérico **`369 Iconos`** (`TOTAL_VECTOR_ICONS_COUNT`).
- **Barra de estado del nodo** (si hay nodo seleccionado): muestra el texto (o ID) del nodo activo y el contador `(N iconos activos)`.
- **Panel izquierdo (`Categorías · 12 grupos`)**: botón **`Todos los Iconos`** (`369`) más las 12 categorías con su conteo exacto.
- **Buscador principal**: filtra por **`id`**, **`name`** o cualquiera de los **`tags`** mediante `searchVectorIcons(query, category)`. Los 8 chips de sugerencias alternan (activan/desactivan) la consulta al pulsarlos.
- **Cuadrícula completa**: sin recorte (`3` / `4` / `6` / `8` / `10` columnas según ancho de pantalla). Cada tarjeta muestra icono, `name`, `id` monoespaciado y marca de verificación azul si ya pertenece al nodo.
- **Pie inspector**: al pasar el cursor o pulsar sobre un icono muestra vista previa (`w-6 h-6`), `name`, `id` y la lista completa de `tags`. Incluye la insignia de atribución **`lucide-icons/lucide · ISC`**, el botón **`Copiar ID`** (que copia al portapapeles un esqueleto `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ...><!-- {name} ({id}) --></svg>`) y el botón **`Listo`**.

### Las 12 categorías y sus conteos exactos (`VECTOR_ICON_PACK`)

Conteo verificado directamente sobre `src/utils/vectorIconPack.tsx` (suma total = **369 iconos**):

| # | Emoji | ID de categoría | Nombre en pantalla | Icono (`iconName`) | Descripción exacta | Conteo real |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `🎯` | `priority_status` | `Prioridad & Estados` | `CheckCircle2` | Niveles de prioridad 1-9, completado, alertas, banderas | **44** |
| 2 | `💼` | `business_finance` | `Negocios & Finanzas` | `Briefcase` | Monedas, finanzas, métricas, ventas, gráficos de crecimiento | **50** |
| 3 | `💻` | `tech_code` | `Tecnología & Código` | `Code` | Desarrollo, servidores, nube, hardware, bases de datos | **49** |
| 4 | `💬` | `communication` | `Comunicación & Redes` | `MessageSquare` | Mensajería, correo, usuarios, llamadas, notificaciones | **35** |
| 5 | `🎨` | `design_media` | `Diseño & Multimedia` | `Palette` | Arte, fotografía, vídeo, audio, herramientas de diseño | **32** |
| 6 | `🎓` | `education_science` | `Educación & Ciencia` | `GraduationCap` | Aprendizaje, física, química, investigación, ideas | **19** |
| 7 | `🧭` | `navigation_maps` | `Navegación & Lugares` | `Compass` | Mapas, brújulas, flechas, ubicación, rutas | **30** |
| 8 | `📁` | `documents_files` | `Documentos & Archivos` | `FileText` | Carpetas, hojas de cálculo, notas, libros, proyectos | **27** |
| 9 | `☀️` | `nature_weather` | `Naturaleza & Clima` | `Sun` | Sol, luna, lluvia, plantas, energía, medio ambiente | **26** |
| 10 | `🛡️` | `tools_security` | `Herramientas & Seguridad` | `ShieldCheck` | Seguridad, candados, configuración, ajustes de sistema | **20** |
| 11 | `🏃` | `health_sports` | `Salud, Deportes & Vida` | `Activity` | Bienestar, medicina, fitness, alimentación, ocio | **18** |
| 12 | `✨` | `emojis_symbols` | `Símbolos & Emociones` | `Sparkles` | Estrellas, corazones, trofeos, medallas, emociones | **19** |
| — | — | **Total** | **12 categorías** | — | — | **369** |

> **Nota técnica de verificación**: los comentarios heredados en `vectorIconPack.tsx`, `iconMap.tsx` y el botón del estado vacío de `IconPackModal.tsx` todavía mencionan `"500+"` o `"520+"` iconos, pero la colección real exportada por `VECTOR_ICON_PACK` y contabilizada por `TOTAL_VECTOR_ICONS_COUNT` contiene exactamente **369 iconos** (incluyendo las insignias circulares SVG `p1`–`p9` generadas por `createPriorityBadge`). Además, `src/utils/iconMap.tsx` conserva una lista rápida `AVAILABLE_ICONS` de **29 accesos** y alias heredados (`idea`, `flag-red`, `flag-yellow`, `flag-blue`) como respaldo al renderizar mapas antiguos.

---

## 5.3. Nubes de Agrupación (`CloudsTab` y `CanvasCloudsLayer`)

Las nubes envuelven visualmente un nodo y todo su subárbol desplegado en una capa SVG dedicada situada **detrás de aristas y nodos** (`<g id="clouds-group">`).

### Interruptor maestro y valores iniciales

El interruptor **`Nube de Agrupación`** (*"Envuelve visualmente este nodo y sus descendientes"*) activa o elimina `selectedNode.cloud`. Al activarlo desde cero crea:

- `shape: 'cloud-scallop'`
- `color: '#3b82f6'`
- `opacity: 0.08`
- `bgType: 'color'`
- `borderColor: '#3b82f6'`
- `borderWidth: 1.5`
- `borderDash: 'dashed'`
- `shadow: false`

Debajo aparece la barra **`Formato de la Nube`** con los enlaces **`Desplegar todo`** | **`Plegar todo`** y **3 secciones plegables**.

### Sección 1 — `Forma y Márgenes` (abierta por defecto)

Cuadrícula `3×2` con **6 formas canónicas** (`CLOUD_SHAPES`):

| # | ID | Nombre en UI | Tooltip | Cualidades contextuales reutilizadas |
| --- | --- | --- | --- | --- |
| 1 | `cloud-scallop` | `Nube` | `Nube festoneada` | `CloudQualitiesControl` (envolvente, estilo, arco, esponjosidad) |
| 2 | `rectangle` | `Rectángulo` | `Rectángulo (con esquinas configurables)` | `RectangleCornerControl` (esquinas `sharp`, `rounded`, `bevel`, `concave`, radio e individuales) |
| 3 | `bubble` | `Burbuja` | `Burbuja de diálogo` | `BubbleTailControl` (cola `straight`, `curved` o `thought` de 3 círculos; lado, largo, ancho y desplazamiento) |
| 4 | `oval` | `Óvalo` | `Óvalo / Elipse` | `OvalQualitiesControl` (proporción, rotación SVG y texto horizontal) |
| 5 | `hexagon` | `Hexágono` | `Hexágono` | Sin subcontroles (chaflán lateral `Math.min(32, w / 5)`) |
| 6 | `star` | `Estrella` | `Estrella` | Sin subcontroles (12 puntas, radio interior `0.88`) |

> **Compatibilidad con mapas antiguos**: las formas heredadas `round-rectangle` y `arc` se normalizan visualmente al botón **`Rectángulo`** con esquinas redondeadas automáticas (`rectRadius` por defecto `24` / `36` en el panel y `20` / `28` en el renderizado SVG).

#### Controles específicos de `Nube` (`CloudQualitiesControl`)

| Control | Opciones / Rango | Valores por defecto |
| --- | --- | --- |
| **`Envolvente`** | `Caja rectangular` (`box`) / `Ceñida a nodos` (`hull`) | `box`. En modo `hull`, `generateCloudHullPath` calcula la envolvente convexa (algoritmo de Andrew) sobre las esquinas de cada caja del subárbol con padding `22 + paddingX` y `18 + paddingY` (mínimo `8 px`). |
| **`Estilo de Nube`** | `Clásica` (`classic`: arco `36 px`, esponjosidad `28 %`) · `Orgánica` (`organic`: arco `40 px`, esponjosidad `36 %`) · `Suave` (`soft`: arco `72 px`, esponjosidad `16 %`) | `classic`. Cuando está activo **`Orgánica`**, aparece el botón **`Variar`**, que incrementa `cloudSeed` para regenerar la silueta determinista (FNV-1a + Mulberry32). |
| **`Tamaño de arco`** | `20` – `90 px` (paso `2 px`) | Según estilo (`36` / `40` / `72 px`). |
| **`Esponjosidad`** | `10` – `55 %` (paso `1 %`) | Según estilo (`28` / `36` / `16 %`). |

#### Sliders de margen extra y cálculo real (`computeCloudBounds`)

- **`Margen Horizontal Extra`**: `-50` a `200 px`, paso `5 px` (por defecto `0 px`).
- **`Margen Vertical Extra`**: `-50` a `200 px`, paso `5 px` (por defecto `0 px`).
- **`computeCloudBounds`** parte de un margen base de **`18 px`**, suma **`+12 px`** adicionales si algún descendiente visible tiene nube propia y garantiza un mínimo final de **`4 px`** por eje (`Math.max(4, padding + extraPad)`).

### Sección 2 — `Relleno de la Nube` (cerrada por defecto)

Reutiliza `BackgroundModeSelector` con los **5 modos de relleno**:

| # | ID | Etiqueta | Controles mostrados |
| --- | --- | --- | --- |
| 1 | `color` | `Sólido` | `ColorPicker` (`Color de Nube`, defecto `#3b82f6`). |
| 2 | `gradient` | `Degrad.` | `GradientControls`: `Color Inicial`, `Color Final` (defecto `#8b5cf6` en SVG) y 4 direcciones (`to-r` Horizontal, `to-b` Vertical, `to-br` Diagonal, `radial` Radial). |
| 3 | `pattern` | `Trama` | `PatternControls`: **8 tramas vectoriales** (`dots` Puntos, `lines` Lineas, `stripes` Rayas, `grid` Cuadros [alias `squares`], `isometric` Isométrico [alias `triangles`], `diamonds` Rombos, `honeycomb` Panal [alias `hexagons`], `crosses` Cruces [alias `cross`]), `Color del Fondo Base`, `Color del Trazo de Trama` (`#475569`), `Tamaño del patrón` (`8–40 px`, defecto `16 px`), `Opacidad del trazo` (`10–100 %`, defecto `40 %`). |
| 4 | `image` | `Imagen` | `ImageBackgroundControls`: campo URL, subida local (`FileReader` → data URL), eliminar, miniatura `h-24` y 3 modos de ajuste (`cover` Cubrir, `contain` Contener, `tile` Repetir / Mosaico). |
| 5 | `transparent` | `Transp.` | Sin relleno (`fill="none"`); oculta el slider de opacidad de fondo. |

Para los 4 modos con relleno se muestra **`Opacidad de Fondo`** (`0` – `100 %`, defecto **`8 %`**).

### Sección 3 — `Borde y Sombra` (cerrada por defecto)

#### Contorno (`BorderStyleControls` + `LineStyleSelector`, **6 estilos**)

| # | ID | Etiqueta | Controles contextuales y rangos |
| --- | --- | --- | --- |
| 1 | `solid` | `Sólido` | Solo `Color del Borde` y `Grosor del borde`. |
| 2 | `dashed` | `Guiones` | `Largo guión` (`2–32 px`, paso `1`, def `10 px`) y `Espacio` (`2–32 px`, paso `1`, def `11 px`). |
| 3 | `dotted` | `Puntos` | Forma (`circle` Esfera, `square` Cuadrado, `diamond` Rombo) y `Separación` (`2–24 px`, paso `1`, def `9 px`). |
| 4 | `double` | `Doble` | `Separación` (`1–16 px`, paso `0.5`, def `4 px`), `Color Línea Interior` y `Color Línea Exterior` (sustituyen al color unificado). En SVG traza doble contorno bicolor separado por el color de fondo del lienzo. |
| 5 | `zigzag` | `Zigzag` | `Altura picos` (`2–20 px`, paso `0.5`, def `9.5 px`) y `Frecuencia` (`6–40 px`, paso `1`, def `19 px`). |
| 6 | `wavy` | `Ondulado` | `Altura ondas` (`2–20 px`, paso `0.5`, def `10 px`) y `Ancho onda` (`12–60 px`, paso `1`, def `36 px`). |

- **`Color del Borde`**: visible en todos los estilos excepto `double` (defecto `#3b82f6`).
- **`Grosor del borde`**: `0` – `10 px`, paso `0.5 px`, defecto **`1.5 px`**.

#### Sombra #4 — `Sombra Envolvente` de Isla Conceptual

Para evitar que una opacidad baja de la nube (como `0.08`) diluya la sombra, `CanvasCloudsLayer` aplica una **máscara SVG exclusiva** (`<mask id="cloud-shadow-mask-{node.id}">`) que recorta el interior y proyecta la sombra únicamente hacia el exterior con `filter: blur(Math.max(2, Math.round(blur / 2))px)`.

| Preset en UI | ID | Valores al pulsar el botón (`CloudsTab.tsx`) | Fallback si faltan campos (`getCloudShadowConfig` en `cloudUtils.ts`) |
| --- | --- | --- | --- |
| **`Suave`** | `soft` | Blur `14 px` · Y `4 px` · Opacidad `22 %` · `#0f172a` | Blur `14 px` · Y `4 px` · Opacidad `22 %` · `#0f172a` |
| **`Isla 3D`** *(defecto)* | `island` | Blur `24 px` · Y `10 px` · Opacidad `40 %` · `#0f172a` | Blur `24 px` · Y `10 px` · Opacidad `38 %` · `#0f172a` |
| **`Profunda`** | `deep` | Blur `36 px` · Y `16 px` · Opacidad `60 %` · `#0f172a` | Blur `36 px` · Y `16 px` · Opacidad `58 %` · `#0f172a` |
| **`Glow`** | `glow` | Blur `18 px` · Y `0 px` · Opacidad `70 %` · `borderColor \|\| '#3b82f6'` | Blur `18 px` · Y `0 px` · Opacidad `65 %` · `borderColor \|\| '#3b82f6'` |

Controles finos al activar el switch **`Sombra Envolvente`**:
- **`Intensidad de Sombra`**: `10` – `95 %`.
- **`Desenfoque (Blur)`**: `4` – `48 px`.
- **`Desplazamiento Vertical (Y)`**: `0` – `30 px`.
- **`Color de Sombra`**: `ColorPicker` con botón limpiar.

### Detalles de renderizado de `CanvasCloudsLayer.tsx`
- **Ordenación por área**: ordena de **mayor a menor `width * height`** para que las nubes anidadas interiores queden siempre encima y clicables sobre las exteriores.
- **Compatibilidad `rgba(...)`**: si `cloud.color` viene almacenado en formato `rgba(r,g,b,a)`, extrae el color RGB y acota la opacidad calculada a un máximo de `0.12` cuando no existe `cloud.opacity`.
- **Cola de pensamiento (`bubble` + `thought`)**: dibuja **3 círculos independientes** con relleno y borde coherentes al estilo de la burbuja.

---

## 5.4. Configuración Global del Mapa (`ThemeTab` — 6 secciones plegables)

La pestaña de configuración global del mapa incluye una barra superior **`Desplegar todo | Plegar todo`** y exactamente **6 secciones plegables** (en el orden visual real renderizado por `ThemeTab.tsx`):

| # | Título exacto | Estado inicial | Subtítulo | Resumen de contenido |
| --- | --- | --- | --- | --- |
| 1 | **`Temas del Mapa`** | Abierta | `Paletas de color y estilos` | Cuadrícula `2` columnas con los **8 temas** de `THEMES` (badge con el nombre del tema activo). |
| 2 | **`Diseño del Árbol (Layout)`** | Plegada | `Estructura y distribución global del mapa` | **Modos especiales** (`Radial ●` / `Circular ○`), **`ChildLayoutSelector mode="global"`** (`4×2` direcciones + Alineación `Inicio/Centro/Fin` + Densidad `Simple 1× / Doble 2×`), botón **`Restablecer todo el árbol y ramas (N)`** y selector **`Numeración Jerárquica Automática`** (`Ninguna`, `1.2.3`, `I.II`, `A.B`). |
| 3 | **`Fondo del Lienzo`** | Plegada | `Color de fondo y patrones de rejilla` | `ColorPicker` del fondo + **6 patrones** + color/tamaño/opacidad del trazo. |
| 4 | **`Aristas Globales`** | Plegada | `Estilo por defecto de las ramas` | 7 formas, 4 perfiles Ribbon, color/multicolor/randomizar, 6 estilos de línea + parámetros, grosor y Sombra Global. |
| 5 | **`Espaciado del Mapa`** | Plegada | `Separación horizontal y vertical` | Sliders `Separación Horizontal` (`20–150 px`, paso `2`, def `54 px`) y `Separación Vertical` (`4–60 px`, paso `2`, def `14 px`). |
| 6 | **`Conexiones Libres`** | Abierta | `Relaciones transversales entre nodos` | Badge `{N} activa/activas`, botón `Nueva Conexión / Relación` y listado de conectores con acciones editar/eliminar. |

### Detalle de la Sección 3 — `Fondo del Lienzo` (6 patrones reales)

| # | ID | Etiqueta | Parámetros SVG en `CanvasBackgroundLayer.tsx` |
| --- | --- | --- | --- |
| 1 | `none` | `Liso` | Sin patrón (`return null`); oculta color, tamaño y opacidad de trama. |
| 2 | `dots` | `Puntos` | `<circle cx={s/2} cy={s/2} r={1.5} />` sobre celda `s × s`. |
| 3 | `lines` | `Líneas` | Línea horizontal inferior `y = s`, `strokeWidth="1"`. |
| 4 | `squares` | `Cuadros` | Trazo `M s 0 L 0 0 0 s`, `strokeWidth="1"`. |
| 5 | `triangles` | `Triángulos` | Malla isométrica `W = s × √3`, `H = s` con verticales en `0` y `W/2` y diagonales cruzadas. |
| 6 | `hexagons` | `Panal` | Celda hexagonal `W = s × 1.7320508`, `H = s × 3`, `strokeWidth="1.2"`. |

Controles adicionales cuando `backgroundPattern !== 'none'`:
- **`Color del Trazo del Patrón`**: `ColorPicker` (defecto del tema; fallback `#94a3b8`).
- **`Tamaño del Patrón`**: `12` – `64 px`, paso `2 px` (defecto del tema; fallback `24 px`).
- **`Opacidad del Patrón`**: `5` – `100 %` (defecto del tema; fallback `45 %`).
- **Área cubierta por defecto**: `canvasBounds` de `-20000` a `+20000` en X e Y (`40000 × 40000 px`).

### Detalle de la Sección 4 — `Aristas Globales`

#### 7 formas de conexión global (`EdgeStyle`)

| # | ID | Etiqueta en UI |
| --- | --- | --- |
| 1 | `bezier` | `Curva` |
| 2 | `linear` | `Recta` |
| 3 | `sharp` | `Escuadra` |
| 4 | `horizontal` | `Horiz.` |
| 5 | `bracket` | `Corchete` |
| 6 | `bracket-square` | `Corch. 90°` |
| 7 | `hidden` | `Oculta` |

#### 4 perfiles de grosor Ribbon (`EdgeProfile`)

| # | ID | Etiqueta | Símbolo |
| --- | --- | --- | --- |
| 1 | `uniform` | `Uniforme` | `═` |
| 2 | `tapered` | `Cónica` | `◣` |
| 3 | `spindle` | `Huso` | `◆` |
| 4 | `hourglass` | `Reloj` | `⧖` |

#### Color y modos de rama
- Botón **`Multicolor`**: restablece `edgeColor` a `undefined` para que cada rama principal tome su color de `branchColors` del tema.
- Botón **`Randomizar`**: llama a `onRandomizeEdgeColors` para asignar colores aleatorios vibrantes a los enlaces del mapa.
- **`Color Uniforme de Ramas`**: `ColorPicker` con botón limpiar para volver a multicolor.

#### 6 estilos de línea global (`EdgeBorderStyle`) y sus parámetros exactos

| # | ID | Etiqueta | Controles contextuales exclusivos de `ThemeTab.tsx` |
| --- | --- | --- | --- |
| 1 | `solid` | `Sólido` | Ninguno. |
| 2 | `dashed` | `Guiones` | `Largo del guion`: `4–32 px` (paso `1`, def `10 px`) · `Espacio entre guiones`: `2–24 px` (paso `1`, def `8 px`). |
| 3 | `dotted` | `Puntos` | `Forma del punto`: `Círculo` (`circle`), `Cuadrado` (`square`), `Rombo` (`diamond`) · `Espaciado de puntos`: `4–24 px` (paso `1`, def `9 px`). |
| 4 | `double` | `Doble` | `Separación entre líneas`: `2–14 px` (paso `0.5`, def `4 px`) · `Color de la segunda línea`: `ColorPicker` (`edgeSecondaryColor`). |
| 5 | `zigzag` | `Zigzag` | `Altura de picos`: `3–20 px` (paso `0.5`, def `8 px`) · `Frecuencia (ancho)`: `8–40 px` (paso `1`, def `16 px`). |
| 6 | `wavy` | `Ondulado` | `Altura de onda`: `3–20 px` (paso `0.5`, def `8 px`) · `Ancho de onda`: `10–50 px` (paso `1`, def `24 px`). |

#### Grosor y `Sombra de Aristas Global`
- **`Grosor de Aristas Global`**: `1` – `8 px`, paso `0.5 px`, defecto **`2.5 px`**.
- **Switch `Sombra de Aristas Global`** (*"Relieve o resplandor neón en todas las ramas"*):
  - 3 presets: **`Suave`** (`soft`: blur `4 px`, Y `2 px`, `rgba(0,0,0,0.20)`), **`3D`** (`deep`: blur `8 px`, Y `4 px`, `rgba(0,0,0,0.35)`), **`Glow`** (`glow`: blur `6 px`, Y `0 px`, `edgeColor || '#3b82f6'`).
  - Sliders: **`Desenfoque (Blur)`** (`1–20 px`), **`Desplazamiento Vertical (Y)`** (`0–16 px`), **`Color de Sombra / Resplandor`** (`ColorPicker` con limpiar).

### Detalle de la Sección 6 — `Conexiones Libres`
- Botón **`Nueva Conexión / Relación`** (abre `ConnectorModal` en modo creación).
- Si no hay conectores, muestra estado vacío (*"No hay conexiones libres"*).
- Por cada conector lista: punto de color, título origen, flecha (`ArrowLeftRight` si `arrow === 'both'`, `ArrowRight` en los otros casos), título destino, botones **editar** y **eliminar**, y chips de metadatos: `«etiqueta»` (si existe), estilo (`solid`/`dashed`/`dotted`), capa (`Detrás` o `Frente`) y badge `Sombra {preset}` (si `shadow` está activo).

---

## 5.5. Los 8 temas del mapa y 12 fondos predefinidos (`src/utils/themes.ts`)

### Los 8 temas del mapa (`THEMES`)

Todos comparten `fontFamily: 'Plus Jakarta Sans'`.

| # | ID | Nombre | Fondo | Patrón (color · tamaño · opacidad) | Raíz (fondo / texto) | Nodo (fondo / texto / borde) | `edgeStyle` | `branchColors` reales |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `default` | `Clásico Azul` | `#f8fafc` | `dots` (`#94a3b8` · `24` · `0.45`) | `#2563eb` / `#ffffff` | `#ffffff` / `#1e293b` / `#cbd5e1` | `bezier` | `#3b82f6`, `#10b981`, `#8b5cf6`, `#f59e0b`, `#ec4899`, `#06b6d4`, `#14b8a6` (**7**) |
| 2 | `rainbow` | `Arcoíris Vibrante` | `#ffffff` | `squares` (`#e2e8f0` · `28` · `0.6`) | `#0f172a` / `#ffffff` | `#ffffff` / `#0f172a` / `#e2e8f0` | `bezier` | `#ef4444`, `#f97316`, `#f59e0b`, `#10b981`, `#06b6d4`, `#3b82f6`, `#8b5cf6`, `#d946ef` (**8**) |
| 3 | `dark` | `Modo Oscuro` | `#0f172a` | `dots` (`#475569` · `24` · `0.5`) | `#3b82f6` / `#ffffff` | `#1e293b` / `#f1f5f9` / `#334155` | `bezier` | `#60a5fa`, `#34d399`, `#a78bfa`, `#fbbf24`, `#f472b6`, `#38bdf8` (**6**) |
| 4 | `forest` | `Bosque Esmeralda` | `#f0fdf4` | `dots` (`#86efac` · `24` · `0.55`) | `#047857` / `#ffffff` | `#ffffff` / `#064e3b` / `#a7f3d0` | `bezier` | `#059669`, `#10b981`, `#34d399`, `#0d9488`, `#14b8a6`, `#84cc16` (**6**) |
| 5 | `sunset` | `Atardecer Cálido` | `#fffbeb` | `triangles` (`#fed7aa` · `32` · `0.6`) | `#ea580c` / `#ffffff` | `#ffffff` / `#431407` / `#fed7aa` | `bezier` | `#ea580c`, `#f97316`, `#fb923c`, `#e11d48`, `#f43f5e`, `#d97706` (**6**) |
| 6 | `minimal` | `Minimalista Mono` | `#fafafa` | `none` (`#e4e4e7` · `24` · `0.4`) | `#18181b` / `#ffffff` | `#ffffff` / `#18181b` / `#e4e4e7` | `linear` | `#3f3f46`, `#52525b`, `#71717a`, `#a1a1aa` (**4**) |
| 7 | `blueprint` | `Plano Técnico Blueprint` | `#0a2540` | `squares` (`#0284c7` · `28` · `0.4`) | `#0284c7` / `#ffffff` | `#0f3863` / `#f0f9ff` / `#0369a1` | `sharp` | `#38bdf8`, `#7dd3fc`, `#bae6fd`, `#67e8f9`, `#a5f3fc` (**5**) |
| 8 | `honeycomb` | `Panal Creativo` | `#fffdf5` | `hexagons` (`#fde68a` · `32` · `0.7`) | `#d97706` / `#ffffff` | `#ffffff` / `#78350f` / `#fde68a` | `bezier` | `#d97706`, `#f59e0b`, `#b45309`, `#e11d48`, `#ca8a04` (**5**) |

### Los 12 fondos predefinidos del lienzo (`BACKGROUND_PRESET_THEMES`)

| # | ID | Nombre | Categoría | Color fondo | Patrón | Color trazo | Tamaño | Opacidad | Descripción |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `bg-clean-white` | `Lienzo Puro (Liso)` | `light` | `#ffffff` | `none` | `#cbd5e1` | `24` | `0.3` | Fondo blanco minimalista sin trama para máxima concentración |
| 2 | `bg-dot-grid-slate` | `Cuaderno de Puntos` | `paper` | `#fafaf9` | `dots` | `#78716c` | `24` | `0.4` | Puntos estilo bullet journal sobre papel crema |
| 3 | `bg-square-grid` | `Papel Milimetrado` | `technical` | `#f8fafc` | `squares` | `#94a3b8` | `24` | `0.45` | Cuadrícula precisa para alineación geométrica |
| 4 | `bg-blueprint-pro` | `Blueprint Técnico` | `technical` | `#0c2d48` | `squares` | `#38bdf8` | `28` | `0.35` | Cuadrícula técnica azul eléctrico tipo cianotipo de ingeniería |
| 5 | `bg-honeycomb-gold` | `Panal Hexagonal` | `creative` | `#fffdf5` | `hexagons` | `#d97706` | `32` | `0.4` | Trama de hexágonos dorados interconectados |
| 6 | `bg-triangular-mesh` | `Malla Triangular Isométrica` | `creative` | `#f1f5f9` | `triangles` | `#64748b` | `32` | `0.35` | Estructura poligonal de triángulos equiláteros |
| 7 | `bg-lined-paper` | `Rayas de Cuaderno` | `paper` | `#fafaf9` | `lines` | `#94a3b8` | `24` | `0.45` | Líneas horizontales continuas para redacción ordenada |
| 8 | `bg-dark-matrix-dots` | `Pizarra Oscura Puntos` | `dark` | `#0f172a` | `dots` | `#475569` | `24` | `0.6` | Puntos sutiles sobre lienzo azul noche de alto contraste |
| 9 | `bg-dark-honeycomb` | `Cyber Panal Oscuro` | `dark` | `#090d16` | `hexagons` | `#06b6d4` | `36` | `0.35` | Hexágonos cian sobre fondo de grafito espacial |
| 10 | `bg-dark-isometric` | `Malla Neón Triangular` | `dark` | `#111827` | `triangles` | `#8b5cf6` | `36` | `0.35` | Triángulos en púrpura eléctrico en entorno oscuro |
| 11 | `bg-graphite-lines` | `Grafito con Rayas` | `dark` | `#18181b` | `lines` | `#3f3f46` | `28` | `0.6` | Líneas horizontales en tono grafito mate profesional |
| 12 | `bg-mint-breeze` | `Brisa de Menta (Puntos)` | `light` | `#f0fdf4` | `dots` | `#22c55e` | `24` | `0.45` | Atmósfera fresca y relajante en verde menta suave |

---

## 5.6. Motor de layouts: polares y motor híbrido de 2 pasadas (`layoutEngine.ts` + `hybridLayout.ts`)

### Constantes base y separación automática de nubes

| Constante / Fórmula | Valor real | Uso |
| --- | --- | --- |
| `HORIZONTAL_GAP` | `54 px` | Separación horizontal por defecto (`hGap`). |
| `VERTICAL_GAP` | `14 px` | Separación vertical por defecto (`vGap`). |
| `TREE_INDENT` | `34 px` | Sangría horizontal por nivel en `tree-down` (`Árbol ↓`). |
| `rootHGap` | `Math.max(48, Math.round(hGap * 1.3))` | Distancia raíz → hijos de nivel 1 en layouts horizontales. |
| `vertSiblingHGap` | `Math.max(20, Math.round(hGap * 0.9 + 10))` | Separación horizontal entre subárboles hermanos en layouts verticales. |
| `vertLevelVGap` | `Math.max(50, Math.round(vGap * 2.8 + 45))` | Distancia vertical entre niveles en `top`, `bottom` y `balanced-horizontal`. |
| `vertRootVGap` | `Math.max(70, Math.round(vGap * 3.4 + 60))` | Distancia vertical raíz → nivel 1 en `top`, `bottom`, `balanced-horizontal` y `tree-down`. |
| Holgura de nubes | `cloudPad = 36 px` · `+36 px` si ambos hermanos tienen nube · `+24 px` si solo uno tiene nube | Reserva espacio para que las envolventes no se solapen. |

### Selector unificado en `ThemeTab` (`ChildLayoutSelector mode="global"`)

En `v3.2`, el panel **`Diseño del Árbol (Layout)`** sustituyó la cuadrícula `3×3` anterior por una estructura unificada:
1. **Modos especiales polares**: **`Radial ●`** (`radial`) y **`Circular ○`** (`circular`), que limpian `root.childLayout`.
2. **Dirección del mapa (`4×2`)**: `Izquierda` (`left`), `Derecha` (`right`), `Ambos ↔` (`both`), `Ambos ↕` (`both-vertical`), `Arriba ↑` (`up`), `Abajo ↓` (`down`), `Árbol ↑` (`tree-up`) y `Árbol ↓` (`tree-down`).
3. **Alineación del padre**: `Inicio` (`start`), `Centro` (`center`) o `Fin` (`end`) — oculto para `tree-up`/`tree-down`.
4. **Densidad (filas / columnas)**: `Simple (1×)` o `Doble (2×)` — disponible para `left`, `right`, `up` y `down`.
5. **Botón `Restablecer todo el árbol y ramas (N)`**: deshabilitado si no hay overrides; al pulsar elimina todas las disposiciones personalizadas de raíz y ramas (`resetAllBranchLayouts()`).
6. **Numeración Jerárquica Automática**: `Ninguna` (`none`), `1.2.3` (`decimal`), `I.II` (`roman`) y `A.B` (`letters`).

### Motor híbrido de 2 pasadas (`src/utils/hybridLayout.ts`)

Cuando cualquier nodo (incluida la raíz) define `childLayout` y el layout global no es polar (`radial`/`circular`), `computeMindMapLayout` activa automáticamente **`computeHybridMindMapLayout`**:
- **Pasada 1 (bottom-up)**: mide el tamaño y la caja envolvente de cada subárbol usando la disposición específica de cada padre (`node.childLayout`), admitiendo mezclar ramas derechas, izquierdas, verticales, `tree-up`, `tree-down` o dobles filas/columnas en el mismo mapa.
- **Pasada 2 (top-down)**: posiciona cada subárbol sin solapamientos respetando `align` (`start`/`center`/`end`), `columns` (`1`/`2`) y holguras de nubes.
- **Reparto 50/50 en `both` y `both-vertical`**: solo respeta `node.side` heredado cuando existen hijos explícitamente en ambos lados; en caso contrario reparte equilibradamente mitad y mitad.
- **Compatibilidad `.mm`**: cada `childLayout` se importa y exporta en el atributo XML `CHILD_NODES_LAYOUT` de Freeplane (`src/utils/freeplaneConverter.ts`).

### Diferencia exacta entre los dos modos polares (`Radial ●` vs `Circular ○`)

| Aspecto | `Radial ●` (`layoutRadialTree`) | `Circular ○` (`layoutCircularTree`) |
| --- | --- | --- |
| **Reparto angular (nivel 2+)** | Uniforme por hermanos (`availableSpan / count`), sin importar cuántos nietos tenga cada rama | Proporcional al peso de hojas (`getSubtreeLeafWeight`): las ramas más cargadas reciben un arco más ancho |
| **Radio base (nivel 1)** | Compacto: `Math.max(190, chordRadius, rootClearance)` | Amplio: `Math.max(280, chordRadius, rootClearanceRadius)` |
| **Distancia entre niveles** | Dinámica por rama (`parentLayout.width/2 + maxChildW/2 + hGap + 40`) | Anillos concéntricos regulares (`ringStep = Math.max(220, hGap * 2.5 + 100)`) |
| **Margen entre sectores** | Usa el `92%` del sector (respiro del `8%`, tope `153°`) | Usa el `100%` del arco de forma continua |

### Posicionamiento de Nodos Flotantes y Nodos Resumen

- **Nodos Flotantes (`isFreeFloating`)**: se colocan en su coordenada explícita `freePosition` (o respaldo `canvasCenter + (200, -150)`) y si tienen descendientes no excluidos, estos se despliegan a su derecha mediante `layoutBranchSide`.
- **Nodos Resumen (`mindMap.summaries`)**: se excluyen del flujo regular del árbol y se sitúan al lado externo (`braceGap = 52 px`) del cuadro delimitador de sus hermanos agrupados (`childIds`), conectándose con la llave dibujada por `CanvasSummariesLayer` (`curly`, `bracket` o `line`).

### Tabla de referencia de los modos base (`LAYOUT_OPTIONS`)

| # | ID | Nombre en `ThemeTab` | Función principal | Distribución geométrica exacta |
| --- | --- | --- | --- | --- |
| 1 | `standard` | `Estándar` | `layoutBranchSide` | Equilibrado vertical: reparte nivel 1 a izquierda y derecha respetando `node.side` (si no se define, índices pares → `right`, impares → `left`). |
| 2 | `balanced-horizontal` | `Balanceado` | `layoutVerticalBranch` | Equilibrado horizontal: reparte nivel 1 arriba y abajo respetando `node.side` (si no se define, pares → `bottom`, impares → `top`). |
| 3 | `right` | `Derecha` | `layoutBranchSide` | Todos los subárboles se despliegan hacia la derecha (`'right'`). |
| 4 | `left` | `Izquierda` | `layoutBranchSide` | Todos los subárboles se despliegan hacia la izquierda (`'left'`). |
| 5 | `top` | `Arriba` | `layoutVerticalBranch` | Organigrama ascendente: todos los niveles crecen hacia arriba (`'top'`). |
| 6 | `bottom` | `Abajo` | `layoutVerticalBranch` | Organigrama ancho descendente: todos los niveles crecen hacia abajo (`'bottom'`). |
| 7 | `tree-down` | `Árbol ↓` | `layoutCompactTreeDown` + `layoutCompactTreeDescendants` | **Híbrido compacto**: el nivel 1 se alinea en fila horizontal bajo la raíz (usando `vertRootVGap` y `vertSiblingHGap`), y los niveles `2+` se apilan en **columna vertical con sangría fija `TREE_INDENT = 34 px`** bajo su padre (`extraVGap` `+16 px` nivel 1 / `+14 px` descendientes si el nodo tiene nube). |
| 8 | `radial` | `Radial ●` | `layoutRadialTree` + `layoutRadialSubtree` | Distribuye `360°` uniformemente desde `-π/2` entre los hijos de la raíz con `baseRadius = Math.max(190, chordRadius, rootClearance)` y agrupa cada subárbol alrededor de su padre local dentro de su sector angular. |
| 9 | `circular` | `Circular ○` | `layoutCircularTree` + `layoutCircularDescendants` | Anillos concéntricos alrededor de la raíz con `baseRadius = Math.max(280, chordRadius, rootClearanceRadius)` y salto entre anillos `ringStep = Math.max(220, hGap * 2.5 + 100)`. |

### Reglas de dimensionamiento automático de nodos (`estimateNodeSize`)

Cuando el nodo carece de dimensiones fijas (`customWidth` / `customHeight`):
- **Cajas (`bubble`, `rectangle`)**: guía de envoltura **4:3** (`targetW` acotado entre `80` y `420 px`) con altura ceñida al texto real envuelto (y ajuste opcional mediante `measuredHeights` del DOM).
- **Hexágono (`hexagon`)**: columna útil del **`68 %`**, `targetW` entre `100` y `300 px` y tope de imagen **`96 px`** (`hexImgCap`).
- **Rombo (`square` rotado 45°)**: proporción adaptativa **`~1.55:1`** (`targetW` entre `90` y `320 px`, mínimo `76×48 px`).
- **Cuadrado / Círculo (`square`, `circle`)**: búsqueda binaria (8 iteraciones) del **lado mínimo** desde `48 px` donde el texto envuelto cabe sin huecos.
- **Estrella (`star`)**: ancho mínimo `100 px` (`+48 px`), alto por defecto `Math.max(height * 2.2, width * 0.95, 96)`.
- **Flecha (`arrow`)**: vertical añade `+24 px` ancho / `+48 px` alto (mín `60×56`); horizontal añade `Math.max(72, Math.round(height * 0.75))` al ancho (mín alto `42`).
- **Píldora (`pill`)**: añade `Math.max(36, Math.round(height * 0.62))` al ancho y `+10 px` al alto (mín `38`).
- **Óvalo (`oval`)**: multiplicadores según `ovalRatio` (`classic`: `1.36 / 1.36`, `slender`: `1.44 / 1.28`, `capsule`: `1.28 / 1.42`).

---

## 5.7. Conectores de Relación (`ConnectorModal`, `connectorUtils.ts` y `MindMapCanvas.tsx`)

El modal **`ConnectorModal`** crea y edita enlaces transversales independientes de la jerarquía del árbol. Su cabecera cambia entre **`Crear Conector de Relación`** y **`Editar Conector de Relación`** (con subtítulo `«origen» ➔ «destino»`).

### Tabla exhaustiva de campos y controles del formulario

| # | Etiqueta en UI | Campo `Connector` | Tipo / Opciones exactas | Valor inicial (crear) |
| --- | --- | --- | --- | --- |
| 1 | **`Nodo Origen`** | `fromId` | Caja de solo lectura en modo creación; `<select>` con todos los nodos del mapa en modo edición | `fromNodeId \|\| mindMap.rootId` |
| 2 | **`Nodo Destino`** | `toId` | `<select>` obligatorio (`required`); excluye el nodo origen actual | `""` (`-- Selecciona nodo destino --`) |
| 3 | **`Etiqueta del Conector (Opcional)`** | `label` | `<input type="text">` (`placeholder`: *"ej. Depende de, Relacionado con..."*) | `""` |
| 4 | **`Forma de Curvatura`** | `shape` | `curved` (`Curva Bézier Natural`) · `straight` (`Línea Recta`) · `step` (`En Ángulo (Escalonada)`) | `curved` |
| 5 | **`Dirección de Flechas`** | `arrow` | `end` (`Hacia el Destino (➔)`) · `both` (`Bidireccional (◄➔)`) · `start` (`Hacia el Origen (◄)`) · `none` (`Sin Flechas (Línea)`) | `end` |
| 6 | **`Estilo de Trazo`** | `style` | 3 botones: `solid` (`Sólido`) · `dashed` (`Discontinuo`, SVG `8 6`) · `dotted` (`Puntos`, SVG `2 5`) | `dashed` |
| 7 | **`Capa de Profundidad`** | `layer` | 2 botones: `above` (`Frente`, sobre nodos) · `below` (`Detrás`, bajo nodos) | `above` |
| 8 | **`Grosor de Línea`** | `width` | `SliderInput` `1` – `8 px` | `2 px` |
| 9 | **`Color del Conector`** | `color` | `ColorPicker` | `#3b82f6` |
| 10 | **`Curvatura Inicial`** | `curvature` | `SliderInput` `-150` – `150` (solo visible cuando `shape === 'curved'`) | `-50` |

> **Campos preservados sin control directo en el modal**: al editar un conector existente, `ConnectorModal` conserva su **`opacity`** (por defecto `1`) y su **`controlPoint`** (si el usuario arrastró el tirador de curvatura directamente sobre el lienzo). En el tipo TypeScript también figura `'bezier'`, aunque el selector del modal ofrece `curved`, `straight` y `step`.

### Sombra #6 — `Sombra Flotante del Conector`

Dentro del recuadro inferior del modal, el switch **`Sombra Flotante del Conector`** (*"Proyecta relieve y resplandor neón en la curva y flechas"*) habilita la sombra CSS `drop-shadow(...)` aplicada por `computeConnectorShadowFilter` tanto al trazo como a las puntas de flecha.

| Preset en UI | ID | Valores al pulsar el botón (`ConnectorModal.tsx`) | Fallback si faltan campos (`computeConnectorShadowFilter` en `connectorUtils.ts`) |
| --- | --- | --- | --- |
| **`Suave`** *(defecto)* | `soft` | Blur `4 px` · Y `2 px` · Color `undefined` | Blur `4 px` · Y `2 px` · `rgba(0,0,0,0.20)` |
| **`Profunda`** | `deep` | Blur `8 px` · Y `4 px` · Color `undefined` | Blur `10 px` · Y `4 px` · `rgba(0,0,0,0.35)` |
| **`Glow`** | `glow` | Blur `6 px` · Y `0 px` · Color `conn.color \|\| '#3b82f6'` | Blur `8 px` · Y `0 px` · `conn.color \|\| '#3b82f6'` |

Controles finos al activar **`Sombra Flotante del Conector`**:
- **`Desenfoque (Blur)`**: `1` – `20 px`.
- **`Desplazamiento Vertical (Y)`**: `0` – `16 px`.
- **`Color de Sombra / Resplandor`**: `ColorPicker` con botón limpiar.

### Pie del modal e interacción sobre el lienzo
- **Botones del modal**: **`Eliminar Conector`** (visible únicamente al editar, izquierda), **`Cancelar`** y **`Crear Conector`** / **`Guardar Cambios`** (deshabilitado si falta origen o destino).
- **Renderizado en `MindMapCanvas.tsx`**: los conectores `layer === 'below'` se dibujan antes de los nodos (`#connector-arrow-end` / `#connector-arrow-start`) y los de `layer !== 'below'` encima (`#top-connector-arrow-end` / `#top-connector-arrow-start`). Cada conector dispone de un área invisible de clic/hover de **`strokeWidth="20"`**, un halo de selección `strokeWidth + 5` al `25 %` de opacidad, **clic** para seleccionar y **doble clic** para abrir `ConnectorModal`. La etiqueta se dibuja con halo blanco (`paintOrder: 'stroke fill'`, `strokeWidth: '4px'`) para mantener la legibilidad sobre cualquier fondo.

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, rango, conteo, color y comportamiento:
- `src/components/organisms/toolpanel/NotesTab.tsx`
- `src/utils/markdownRenderer.tsx`
- `src/components/organisms/toolpanel/IconsTab.tsx`
- `src/components/Modals/IconPackModal.tsx`
- `src/utils/vectorIconPack.tsx`
- `src/utils/iconMap.tsx`
- `src/components/organisms/toolpanel/CloudsTab.tsx`
- `src/components/molecules/CloudQualitiesControl.tsx`
- `src/components/molecules/BackgroundModeSelector.tsx`
- `src/components/molecules/PatternControls.tsx`
- `src/components/molecules/GradientControls.tsx`
- `src/components/molecules/ImageBackgroundControls.tsx`
- `src/components/molecules/BorderStyleControls.tsx`
- `src/components/molecules/LineStyleSelector.tsx`
- `src/utils/cloudUtils.ts`
- `src/components/organisms/canvas/CanvasCloudsLayer.tsx`
- `src/components/organisms/canvas/CanvasBackgroundLayer.tsx`
- `src/components/organisms/toolpanel/ThemeTab.tsx`
- `src/utils/themes.ts`
- `src/utils/layoutEngine.ts`
- `src/components/Modals/ConnectorModal.tsx`
- `src/utils/connectorUtils.ts`
- `src/components/MindMapCanvas.tsx`
