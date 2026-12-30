# Capítulo 8 — Exportación e Importación (PDF, Imagen HD, Esquemas, Diapositivas, Video, `.mm`, HTML y JSON)

FreeMind Map Studio centraliza todas sus salidas e importaciones en un único punto de entrada desplegable (**`UnifiedTopBar` → `[Exportar ▾]`**), que da acceso a **cuatro modales especializados** y a los **cinco formatos portables de intercambio**. Todo el procesamiento ocurre **100% en el navegador**, sin backend ni subida de archivos.

---

## 8.1. Punto de entrada unificado (`ExportMenuItems`)

Al pulsar el botón azul **`[Exportar ▾]`** en la barra superior (`UnifiedTopBar`, tooltip *"Exportar mapa (PDF, Imagen HD, Markdown, .mm/HTML, Diapositivas)"*), se despliega un menú flotante de **`288 px`** (`w-72`) renderizado por `ExportMenuItems` con **3 grupos exactos**:

| Grupo | Opción visible | Badge | Destino exacto |
| --- | --- | --- | --- |
| **Visual / Impresión** | `PDF Vectorial (Póster)` | `Póster` | Abre `PdfExportModal` |
| **Visual / Impresión** | `Imagen HD (PNG / JPG)` | `2x / 4x` | Abre `ImageExportModal` en pestaña `image` |
| **Documento / Mapa** | `Esquema (Markdown / OPML)` | — | Abre `ImageExportModal` en pestaña `outline` |
| **Documento / Mapa** | `Mapa Interactivo (.mm / HTML)` | — | Abre `ExportImportModal` |
| **Presentación** | `Diapositivas y Video (ODF / PPTX)` | `ODF` | Abre `PresentationExportModal` |

> **Nota de implementación**: `ExportMenuItems` admite la prop booleana `compact` (por defecto `false`) para reducir relleno y tamaño de fuente (`px-2.5 py-1.5` y `text-[11.5px]` frente a `px-2.5 py-2` y `text-xs`). Además, los 3 modos de presentación incluyen su propio botón `[Exportar]` que abre directamente `PresentationExportModal` con su origen real (`classic`, `dynamic` o `elaborate`).

---

## 8.2. Exportar a PDF Vectorial, Impresión y SVG (`PdfExportModal` + `pdfExporter.ts`)

Título del modal: **`Exportar a PDF Vectorial e Impresión Profesional`** (`maxWidth="4xl"`). Subtítulo: *"Generación vectorial sin pérdida de calidad para 'Guardar como PDF' o descargar en SVG"*.

### 1. Tamaño de Papel (7 opciones en `PAPER_SIZES_MM`)

| ID interno | Nombre en pantalla | Descripción en el modal | Dimensiones base (mm) | Comportamiento real |
| --- | --- | --- | --- | --- |
| `A4` *(default)* | `A4 Estándar` | `210 × 297 mm (impresora común)` | `210 × 297` | Tamaño fijo estándar |
| `A3` | `A3 Mediano` | `297 × 420 mm (doble carta)` | `297 × 420` | Tamaño fijo estándar |
| `A2` | `A2 Grande` | `420 × 594 mm (planos y mural)` | `420 × 594` | Tamaño fijo estándar |
| `Letter` | `Carta (Letter)` | `8.5 × 11 pulgadas` | `215.9 × 279.4` | Tamaño fijo estándar |
| `Legal` | `Oficio (Legal)` | `8.5 × 14 pulgadas` | `215.9 × 355.6` | Tamaño fijo estándar |
| `Tabloid` | `Tabloide` | `11 × 17 pulgadas` | `279.4 × 431.8` | Tamaño fijo estándar |
| `Poster` | `Ajuste al Mapa (Sin Desperdicio)` | `Proporcional al mapa, sin bordes vacíos` | `500 × 500` (base) | Dinámico: fija el lado mayor a `600 mm` y calcula el otro según `width / height` del mapa (mínimo `100 mm`) |

### 2. Orientación de Hoja (3 opciones)

| ID interno | Etiqueta en pantalla | Regla de resolución |
| --- | --- | --- |
| `auto` *(default)* | `Auto` | Si `box.width >= box.height`, selecciona `landscape`; en caso contrario, `portrait`. Muestra en la cabecera `Horizontal detectado` o `Vertical detectado`. |
| `landscape` | `Horizontal (Apaisado)` | Asigna el lado mayor del papel al ancho (`paperWidthMm`). |
| `portrait` | `Vertical (Retrato)` | Asigna el lado mayor del papel al alto (`paperHeightMm`). |

### 3. Márgenes de Hoja (3 botones + valor por defecto real)

| Botón | Valor | Descripción en el modal |
| --- | --- | --- |
| `Mínimo (4 mm)` | `4 mm` | `Aprovechamiento máximo sin espacio desperdiciado` |
| `Estándar (8 mm)` | `8 mm` | `Margen seguro para impresoras domésticas` |
| `Amplio (14 mm)` | `14 mm` | `Ideal para anillados, carpetas y encuadernación` |

> **Valor por defecto real en código (**✅ actualizado en `v3.0`**)**: el estado inicial de `PdfExportModal` (`useState<number>(8)`) arranca directamente en **`8 mm`** (`Estándar (8 mm)`), coincidiendo con el botón predefinido recomendado. Las marcas de corte `.cut-mark` dibujadas en la salida **Imprimir / Guardar como PDF Vectorial** miden `15 mm × 15 mm`.

### 4. Modo de Paginación / Mosaico Mural (5 modos)

| ID interno | Nombre en pantalla | Badge | Cuadrícula (`cols × rows`) | Descripción en el modal |
| --- | --- | --- | --- | --- |
| `single` *(default)* | `1 Sola Hoja (Ajuste Óptimo 100%)` | `1 hoja` + `Recomendado` | `1 × 1` | `Todo el mapa mental escalado y centrado en 1 única hoja sin cortes` |
| `grid-2x1` | `Mosaico 2×1 (Horizontal)` | `2 págs.` | `2 × 1` | `Divide horizontalmente en 2 hojas` |
| `grid-2x2` | `Mosaico 2×2 (Cuadrícula)` | `4 págs.` | `2 × 2` | `Mural en cuadrícula de 4 hojas` |
| `grid-3x2` | `Mosaico 3×2 (Panorámico)` | `6 págs.` | `3 × 2` | `Mural panorámico en 6 hojas` |
| `grid-3x3` | `Mosaico 3×3 (Mural Gigante)` | `9 págs.` | `3 × 3` | `Mural gigante en 9 hojas` |

Cada tesela (`PageTile`) recibe un `viewBox` exacto dividiendo el `MapBoundingBox` (calculado con padding de **`24`** unidades por lado, incluyendo conectores y nubes) en partes iguales, y se etiqueta `Hoja X de Y (Fila R, Col. C)` o `1 Sola Hoja (Ajuste Óptimo)`.

### 5. Casillas de ajuste fino (3 checkboxes)

| Estado | Por defecto | Etiqueta exacta | Condición de visibilidad |
| --- | --- | --- | --- |
| `includeBackground` | `true` | `Incluir fondo y trama del mapa (desmarcar para fondo blanco)` | Siempre visible |
| `includeHeaderFooter` | `true` | `Incluir título, autor y pie técnico de página` | Siempre visible |
| `includeCropMarks` | `true` | `Marcas de corte y solapamiento de 15mm para unir hojas` | Solo si `gridInfo.totalPages > 1` |

> **Comportamiento real de las marcas de corte y `authorName`**:
> - Las marcas `.cut-mark` (cuatro escuadras de **`15 mm × 15 mm`** con borde `1px dashed #94a3b8` en las esquinas superior izquierda, superior derecha, inferior izquierda e inferior derecha) se imprimen en `generatePrintHtml` (salida **Imprimir / Guardar como PDF Vectorial**). La salida **PDF Directo (`jsPDF`)** **no dibuja** marcas de corte en las páginas del archivo `.pdf`.
> - Aunque la interfaz `PdfExportOptions` admite `authorName?: string`, `PdfExportModal` no incluye un campo de texto para editarlo; si no se pasa externamente, el pie técnico omite el fragmento `• Autor: ...`.

### 6. Panel derecho — `Simulación de Hoja de Impresión`

- Muestra en la cabecera las dimensiones activas y el total de páginas: `<ancho> × <alto> mm • 1 Hoja única` (o `<N> Páginas`) junto a `(Horizontal)` o `(Vertical)`.
- Dibuja una **hoja virtual** proporcional (`aspectRatio: paperWidthMm / paperHeightMm`, altura máxima `340 px`) que renderiza en vivo el SVG generado por `generateMindMapVectorSvg` con las capas:
  1. `pdf-clouds` (nubes con bordes discontinuos `4 4`).
  2. `pdf-edges` (ramas estándar o cintas variables `generateRibbonEdgePath`, estilos `solid`, `dashed` y `dotted`, sombras opcionales).
  3. `pdf-connectors` (curvas cuadráticas con etiqueta opcional en rectángulo blanco).
  4. `pdf-nodes` (formas `bubble` con cola de diálogo o círculos de pensamiento, `pill`, `circle`, `oval`, `square` normal y rotado/rombo, `hexagon`, `arrow`, `star`, `fork` y rectángulo por defecto con estilos de esquina; títulos y cuerpo con ajuste de línea `wrapSvgTextLines`; etiquetas `#tag`).
- Si `includeHeaderFooter` está activo, muestra una barra superior simulada con `mindMap.title` y `100% Vectorial`.
- Si `totalPages > 1`, superpone la cuadrícula discontinua morada con el número de cada hoja (`Pág. 1` … `Pág. N`).

### 7. Las 3 salidas reales y botón de cierre

| Botón | Función interna | Archivo / flujo real | Fallback y detalles técnicos |
| --- | --- | --- | --- |
| **`Descargar SVG Vectorial (.svg)`** | `downloadVectorSvg` | `${safeTitle}_vector.svg` (`image/svg+xml`) | Descarga directa del SVG completo (`generateMindMapVectorSvg`) sin marcas ni cabeceras HTML. |
| **`Imprimir / Guardar como PDF Vectorial`** | `triggerBrowserPdfPrint` | Ventana nueva con HTML generado por `generatePrintHtml` | Aplica `@page { size: ...; margin: 0; }` (usa nombre CSS + orientación para `a4`, `a3`, `letter` y `legal`; `${W}mm ${H}mm` para `A2`, `Tabloid` y `Poster`). Lanza `window.print()` tras `400 ms`. **Fallback si el bloqueador impide abrir ventana**: crea un `<iframe>` oculto (`top: -9999px; left: -9999px`), imprime tras `500 ms` y elimina el iframe tras `2000 ms`. |
| **`Descargar PDF Directo (.pdf)`** | `downloadDirectPdf` | `${safeTitle}.pdf` mediante `jsPDF` (`compress: true`) | Crea páginas con tamaño `[paperWidthMm, paperHeightMm]` y orientación efectiva. Rasteriza cada tesela SVG en `<canvas>` a escala **`2.5×`** (`usableW × (96 / 25.4) × 2.5`), la incrusta como `image/png` (`FAST`), y añade cabecera/pie con fuente `helvetica`. Durante el proceso muestra spinner `Generando PDF...` y deshabilita el botón. `renderSvgStringToCanvas` incluye un timeout de seguridad de `50 ms` pensado para entornos sin carga de `blob:` URL (por ejemplo `jsdom`). Si falla, registra el error en `console.error` sin mostrar banner en el modal. |
| **`Cancelar`** | `onClose` | Cierra el modal | — |

---

## 8.3. Imagen HD y Esquemas de Texto (`ImageExportModal` + `imageExporter.ts` + `outlineExporter.ts`)

Título del modal: **`Exportar Mapa: Imagen HD y Esquemas`** (`maxWidth="3xl"`). Subtítulo: *"Genera imágenes retina en alta resolución (PNG/JPEG) o esquemas estructurados para Notion, Obsidian y OPML"*. Tiene **2 pestañas superiores**.

### Pestaña 1 — `Imagen en Alta Resolución (PNG / JPG / SVG)`

#### Controles

| Bloque | Opciones exactas | Por defecto | Reglas reales |
| --- | --- | --- | --- |
| **Formato de Imagen** | `PNG` (`Sin pérdida`), `JPEG` (`Comprimido`), `SVG` (`Vectorial`) | `png` | `JPEG` usa compresión `quality = 0.92` en `exportMindMapToBlob` y descarga con extensión `.jpg`. |
| **Resolución / Nitidez** | `1x` (`Web / Email`), `2x Retina` (`Presentación PPT`), `4x Ultra` (`Impresión 4K`) | `2` (`2x`) | Bloque **oculto** cuando el formato es `SVG`. Muestra a la derecha las dimensiones calculadas en px (`width × height px`). |
| **Fondo de la Imagen** | `Transparente`, `Lienzo Mapa`, `Blanco Puro` | `transparent` | En **`JPEG`**, el botón `Transparente` queda **deshabilitado** y aparece el aviso: *"`* El formato JPEG no soporta canal alfa de transparencia.`"*. |

#### Cálculo de dimensiones (`getImageDimensions`)
- Calcula `computeMapBoundingBox(mindMap, 50)` (padding de **`50`** unidades por lado, distinto del padding `24` de PDF).
- Multiplica `box.width * scale` y `box.height * scale` redondeando al entero más cercano, con un mínimo de **`100 × 100 px`**.

#### Vista previa y acciones
- **Vista Previa de Renderizado** (`h-80`):
  - Fondo `transparent`: patrón ajedrezado CSS (`repeating-conic-gradient(#e2e8f0 0% 25%, #f8fafc 0% 50%) 50% / 16px 16px`).
  - Fondo `white`: blanco sólido `#ffffff`.
  - Fondo `theme`: hereda `style="background-color: ..."` del propio SVG.
- **Botón principal**: `Descargar PNG/JPEG/SVG (<scale>x)` → archivo `${safeTitle}_${scale}x.${format === 'jpeg' ? 'jpg' : format}` (mientras procesa muestra `Procesando imagen...`). **Detalle real**: aunque el selector de escala se oculta al elegir `SVG`, el texto del botón mantiene `(${scale}x)`.
- **Botón secundario (solo visible cuando `format === 'png'`)**: `Copiar Imagen PNG (Pegar en PPT/Word)`. Usa `ClipboardItem({ 'image/png': blob })` mediante `navigator.clipboard.write`. Al completar muestra `¡Imagen copiada al portapapeles!` durante `2200 ms`.
- **Errores posibles en `imageExporter.ts`**: `No se pudo inicializar el contexto 2D del Canvas`, `Error al rasterizar el SVG del mapa mental a la imagen`, `Fallo al exportar canvas a formato <formato>`, `Portapapeles no soportado en este navegador` (el modal los envía a `console.error` sin banner visible).

### Pestaña 2 — `Esquemas & Notas (Markdown / OPML)`

#### 4 formatos de salida (`Estilo de Esquema`)

| ID en modal | Etiqueta | Descripción | Función y formato exacto |
| --- | --- | --- | --- |
| `md-headers` *(default)* | `Encabezados #` | `Notion / Obsidian` | `exportToMarkdown` con `mode: 'headers'`. Genera `##`, `###`, hasta `######` (`Math.min(6, depth + 1)`) con línea en blanco entre nodos. |
| `md-bullets` | `Viñetas -` | `Listas anidadas` | `exportToMarkdown` con `mode: 'bullets'`. Sangría de 2 espacios por nivel y texto del nodo en `**negrita**`. |
| `md-tasks` | `Checklist [ ]` | `Lista de tareas` | `exportToMarkdown` con `mode: 'tasks'`. Usa `- [x]` si `progress >= 100` y `- [ ]` en caso contrario. Omite el badge `` `[XX%]` ``. |
| `opml` | `OPML 2.0` | `Estándar XML` | `exportToOPML`. Genera XML OPML 2.0 con `<head>` (`title`, `dateCreated`, `dateModified`, `ownerName: FreeMind Map Studio`) y `<outline>`. |

#### 5 checkboxes de contenido (`Contenido a Incluir`)

Todos arrancan en **`true`**:

| ID | Etiqueta exacta | Efecto en Markdown (`exportToMarkdown`) |
| --- | --- | --- |
| `body` | `Cuerpo y descripciones de nodos` | Incluye `node.body` sangrado bajo el nodo. |
| `notes` | `Notas extensas en citas (> quote)` | Incluye `node.note` con prefijo `> ` por cada línea. |
| `links` | `Enlaces e hipervínculos externos` | Añade ` ([Enlace](<url>))` al título del nodo. |
| `tags` | `Etiquetas (#tags)` | Añade `#etiqueta` (reemplaza espacios internos por `-`). |
| `connectors` | `Tabla de relaciones libres` | Añade una sección final `## Relaciones y Conexiones Libres` con tabla Markdown `Origen | Destino | Etiqueta / Tipo`. |

> **Comportamientos internos verificados en `outlineExporter.ts`**:
> - **`exportToMarkdown`** incluye dos opciones adicionales sin checkbox propio en el modal (siempre activas por defecto): `includeMetadata: true` (bloque YAML frontmatter con `title`, `date`, `theme`, `nodes_count` y `generator: FreeMind Map Studio`) e `includeProgress: true` (añade `` `[XX%]` `` en modos `headers` y `bullets`, nunca en `tasks`).
> - **`exportToOPML(mindMap)`** **no recibe opciones**: ignora los 5 checkboxes del modal. Exporta siempre `text`, `_description` (si hay `body`), `_note` (si hay `note`), `type="link" url="..."` (si hay `link`), `_status="checked|unchecked"` y `_progress` (si hay `progress`), y `category` (etiquetas separadas por comas). No exporta conectores cruzados.

#### Vista previa y acciones
- `<textarea readOnly rows={14}>` con tipografía monoespaciada (`select-all`) y contador superior exacto `<N> líneas` (`outlineContent.split('\n').length`).
- **`Descargar Archivo .md`** / **`.opml`**: `${safeTitle}.${extension}` con MIME `text/markdown;charset=utf-8` o `text/xml;charset=utf-8`.
- **`Copiar Texto Completo`**: copia mediante `navigator.clipboard.writeText` y muestra `¡Texto copiado al portapapeles!` durante `2200 ms`.

---

## 8.4. Exportación de Presentaciones y Video sin Audio (`PresentationExportModal`)

Título del modal: **`Exportar Presentación Multi-Formato`** (`maxWidth="4xl"`). Subtítulo dinámico: `Origen: <sourceLabel> · ODF Impress, PowerPoint y Video sin audio`.

### 1. Origen dinámico (`sourceMode`)

| Valor de `sourceMode` | Etiqueta exacta (`sourceLabel`) | Constructor de secuencia (`buildExportDeck`) | Render de imagen de diapositiva |
| --- | --- | --- | --- |
| `classic` *(default)* | `Presentación Clásica (<N> diapositivas)` | `extractStructuredSlides`: genera diapositiva `content` por nodo y diapositivas `subtopics` (cuadrícula `2×3`, máx. 6 tarjetas por página). Recorre hijos con descendientes, `body` o `note`. | Tarjetas nativas ODF/PPTX y render Canvas 2D (`renderSlideToCanvas`). |
| `dynamic` | `Presentación Dinámica (<N> marco/marcos)` | Ordena `SlideFrame[]` por `order`. Marcos tipo `branch` o con `>1` nodo generan `subtopics`; el resto `content`. | `generateDynamicFrameSvg` + `renderDynamicFramesToImages` (padding `8%`, `1920×1080` en `16:9` o `1600×1200` en `4:3`). |
| `elaborate` | `Presentación Elaborada 3D (<N> tarjeta/tarjetas)` | Ordena `SpatialSlideCard[]` por `order` como diapositivas `content`. | `generateSpatialCardSvg` + `renderSpatialCardsToImages` (`1920×1080` o `1600×1200`, preservando gradientes, patrones SVG, bordes, alineación, sub-ítems, progreso y etiquetas). |

### 2. Rango compartido (`Desde` / `Hasta`)

Visible cuando `totalAvailable > 1`. Aplica a **los 3 modos y a todos los formatos** (`.odp`, `.pptx`, `.mp4`, `.webm`) mediante `sliceSlidesByRange` (índices 1-based inclusivos):
- Campo numérico **`Desde`** (`aria-label="Diapositiva inicial"`, rango `1` a `effectiveEnd`).
- Campo numérico **`Hasta`** (`aria-label="Diapositiva final"`, rango `effectiveStart` a `totalAvailable`).
- Contador derecho: `<seleccionadas> de <totalAvailable>`.

### 3. Pestañas visibles del modal

> **Nota de código**: la prop `defaultTab` tipa `'office' | 'video' | 'docs'`, pero la interfaz renderiza **únicamente 2 pestañas**:
> 1. **`Ofimática (ODF .odp y PowerPoint .pptx)`** (badge `ODF Preferido`).
> 2. **`Video Cinemático (.mp4 / .webm)`** (badge `Sin Audio`).

### 4. Pestaña `Ofimática (ODF .odp y PowerPoint .pptx)`

| Bloque | Opciones exactas | Por defecto | Detalles técnicos verificados |
| --- | --- | --- | --- |
| **Formato de Diapositivas** | `LibreOffice / OpenOffice ODF (.odp)` (badge `Preferido`) · `Microsoft PowerPoint (.pptx)` | `odp` | **`.odp`** (`presentationOdpExporter.ts`, `JSZip`): estándar OASIS ODF 1.3 con `mimetype` sin comprimir (`STORE`), `styles.xml`, `content.xml`, `META-INF/manifest.xml` y carpeta `Pictures/` (`DEFLATE` nivel 6). Tamaño: **`28.0 × 15.75 cm`** (`16:9`) o **`28.0 × 21.0 cm`** (`4:3`). **`.pptx`** (`presentationPptxExporter.ts`, `pptxgenjs`): `LAYOUT_WIDE` (**`13.333 × 7.5 in`**) o `LAYOUT_4x3` (**`10.0 × 7.5 in`**). |
| **Estilo Visual de Diapositiva** | `Tema del mapa` (`map`) · `Oscuro` (`dark`, fondo marino `#0b132b`) · `Claro` (`light`, fondo `#f8fafc`) | `map` | `resolvePresentationTheme` en modo `map` calcula la luminancia relativa (`getRelativeLuminance`) del fondo del mapa y elige texto claro u oscuro con umbral `0.45`. |
| **Checkboxes** | `Inyectar notas del orador en el panel de diapositiva` (`includeNotes`) · `Generar diapositiva de portada inicial` (`includeCover`) | Ambos `true` | Si `includeCover` es `true` y la diapositiva raíz (`depth === 0`, `type === 'content'`) no tiene `body` ni `imageDataUrl`, se omite para evitar duplicar la portada. |
| **Proporción de Pantalla** | `16:9 Panorámica (Estándar)` · `4:3 Clásica` | `16:9` | Aplica a las dimensiones reales del `.odp`/`.pptx` y al render de marcos dinámicos y tarjetas espaciales. |

- **Imágenes de nodo embebidas (modo clásico)**: tanto `.odp` como `.pptx` embeben `nodeImageUrl` únicamente cuando es una URL de datos `data:image/png;base64,` o `data:image/jpeg;base64,`.
- **Botón principal dinámico**: `Descargar LibreOffice ODF (.odp)` o `Descargar PowerPoint (.pptx)`. Durante la exportación se deshabilita con spinner `Generando ODF...` / `Generando PPTX...`.

### 5. Pestaña `Video Cinemático (.mp4 / .webm)`

- **Banner informativo fijo**: `Grabación Visual Pura (Sin Audio)` — el lienzo se captura con `canvas.captureStream(30)` sin pista de audio ni solicitud de micrófono.
- **Estilo Visual de Video**: `Tema mapa` *(default)*, `Oscuro` (`Marino 2×3`), `Claro` (`Suave`).
- **Duración por Diapositiva (`1–60 s`)**:
  - Lista desplazable (`max-h-48`) con **un campo numérico individual (`1–60 s`) por cada diapositiva, marco o tarjeta**. Al hacer clic en una fila o enfocar su campo, el panel derecho actualiza la vista previa en vivo.
  - **Cálculo de duración total mostrada (`Total ~X s`)**: suma las duraciones individuales (por defecto `4 s`) y añade **`1 s` por transición** en modo `dynamic` con `>= 2` marcos, o **`Math.round((n - 1) * 1.1) s`** en modo `elaborate` con `>= 2` tarjetas.
  - **Control masivo**: fila `Aplicar a todas:` con campo numérico (`1–60 s`, default `4`) y botón **`[Aplicar]`** que sobreescribe todas las entradas de `slideDurations`.
- **Animación continua de cámara sin cortes (comportamiento real verificado)**:
  - **No existe un switch manual** en `PresentationExportModal`: el modo continuo se activa **automáticamente** cuando hay al menos **2** elementos en el rango dentro de `dynamic` o `elaborate`, mostrando el aviso verde `Animación continua de cámara (paneo y zoom / paneo, zoom y rotación sin cortes, máx. 1080p)`:
    - **`dynamic` (`>= 2` marcos)**: `recordDynamicCameraVideo` genera una textura maestra del mapa limitada a **`2560 px`** y realiza paneo y zoom continuo con curva `easeInOutCubic` (`transitionSeconds = 1.0`).
    - **`elaborate` (`>= 2` tarjetas)**: `recordSpatialCameraVideo` pre-renderiza cada tarjeta y realiza vuelo de paneo, zoom y rotación por el ángulo más corto (`lerpAngleDeg`, `transitionSeconds = 1.1`) con cross-fade entre la tarjeta saliente y la entrante.
    - **`classic` (o `1` solo marco/tarjeta)**: `recordPresentationVideo` graba cada diapositiva estática según su duración individual.
- **Selector explícito de formato (detección real con `MediaRecorder.isTypeSupported`)**:

| Botón | Códecs probados (`presentationVideoRecorder.ts`) | Estado por defecto | Si no está soportado |
| --- | --- | --- | --- |
| **`.mp4 (H.264)`** | `video/mp4;codecs=avc1`, `video/mp4;codecs=h264`, `video/mp4` | Preseleccionado si `supportedVideoFormats.mp4` es `true` | Botón deshabilitado con texto `No soportado en este navegador` |
| **`.webm (VP9)`** | `video/webm;codecs=vp9`, `video/webm;codecs=vp8`, `video/webm` | Preseleccionado si `.mp4` no está soportado | Botón deshabilitado con texto `No soportado en este navegador` |

  - **Fallback de códec (`createSafeMediaRecorder`)**: si el formato preferido falla al instanciar `MediaRecorder`, recorre los candidatos del otro contenedor y, como último recurso, crea `new MediaRecorder(stream)` sin `mimeType` forzado. La extensión descargada se determina según el MIME real resultante (`videoBlob.type.includes('mp4') ? 'mp4' : 'webm'`).
- **Resolución y FPS**:

| Botón | Resolución exacta | FPS | Tasa de bits (`videoBitsPerSecond`) |
| --- | --- | --- | --- |
| `1080p Full HD (1920×1080)` *(default)* | `1920 × 1080` | `30 FPS` | `4 000 000 bps` (4 Mbps) |
| `720p HD (1280×720)` | `1280 × 720` | `30 FPS` | `2 500 000 bps` (2.5 Mbps) en vuelo dinámico/espacial; `4 000 000 bps` en `recordPresentationVideo` |

- **Barra de progreso en vivo**: mientras `isRecordingVideo` es `true`, muestra `Grabando diapositiva <current> de <total>...`, el porcentaje exacto (`<percent>%`) y una barra azul animada.
- **Botón principal dinámico**: `Grabar y Descargar Video (.mp4)` o `Grabar y Descargar Video (.webm)` (con spinner `Grabando Video...` mientras graba).
- **Manejo de errores (`exportError`, banner rojo)**:
  - `Tu navegador no soporta la grabación de video local (MediaRecorder API).`
  - `El navegador no generó datos de video. Prueba con 720p o en Chrome/Edge.`
  - `El mapa mental no contiene diapositivas para grabar.` / `No hay marcos dinámicos para grabar.` / `No hay tarjetas espaciales para grabar.`
  - `No se pudo inicializar el contexto 2D del Canvas.` / `No se pudo exportar la presentación.` / `No se pudo grabar el video en este navegador.`

### 6. Panel derecho — `Simulación de Diapositiva Generada`

- En **`dynamic`** y **`elaborate`** muestra el SVG real del marco o tarjeta seleccionada (`generateDynamicFrameSvg` / `generateSpatialCardSvg`) respetando `16:9` o `4:3`, con etiqueta inferior `Marco X de Y: <título>` o `Tarjeta X de Y: <título>`.
- En **`classic`** muestra la tarjeta simulada del tema elegido (cabecera, insignia de nivel o `Subtemas (A-B de C)`, cuadrícula `2×3` de tarjetas o cuerpo + hasta 4 bullets). **Detalle real en código**: en modo clásico, tanto el badge de cabecera como la proporción del contenedor de vista previa muestran `16:9` fijo aunque el usuario elija `4:3` (la exportación real `.odp`/`.pptx` sí aplica `4:3`).
- Si `includeNotes` está activo y la diapositiva previsualizada tiene notas, se muestra debajo el recuadro ámbar `📝 Notas del Orador:`.

---

## 8.5. Formatos Portables e Importación (`ExportImportModal` + `freeplaneConverter.ts` + `htmlExporter.ts`)

Título del modal: **`Exportar e Importar Mapas Mentales`** (`maxWidth="xl"`). Subtítulo: *"Intercambio de archivos con Freeplane, HTML portable, Markdown e imágenes"*. Cuenta con **2 pestañas**.

### Pestaña 1 — `Exportar (Formatos Portables)`

#### Accesos directos a los otros modales

Cuando el padre pasa los callbacks correspondientes, la parte superior muestra **3 tarjetas de salto directo** que cierran este modal y abren el configurador correspondiente:

| Tarjeta | Badge | Botón | Destino |
| --- | --- | --- | --- |
| `Documento PDF Vectorial & Mosaico` | `Póster / Mosaico` | `Configurar PDF...` | `PdfExportModal` |
| `Diapositivas y Video (ODF / PPTX / Video)` | `ODF .odp Preferido` | `Configurar Diapositivas...` | `PresentationExportModal` |
| `Imagen en Alta Resolución (PNG / JPEG)` | `Retina 2x / 4x HD` | `Configurar Imagen...` | `ImageExportModal` (pestaña `image`) |

#### 5 descargas directas

| Tarjeta | Badge | Botón | Archivo y MIME | Motor real |
| --- | --- | --- | --- | --- |
| `Formato Freeplane / FreeMind (.mm)` | `100% Compatible` | `Descargar .mm` | `${safeTitle}.mm` (`application/xml`) | `exportToFreeplaneXML` (`freeplaneConverter.ts`), cabecera `<map version="freeplane 1.7.0">`. |
| `HTML Portable (Autónomo & Offline)` | `Recomendado` | `Descargar .html` | `${safeTitle}_portable.html` (`text/html`) | `exportToStandaloneHTML` (`src/utils/htmlExporter.ts`, reexportado por `freeplaneConverter.ts`). |
| `Esquema Markdown (.md)` | `Texto Plano` | `OPML` (botón secundario) | `${safeTitle}.opml` (`text/xml`) | `exportToOPML` (`outlineExporter.ts`). |
| `Esquema Markdown (.md)` | `Texto Plano` | `Descargar .md` | `${safeTitle}.md` (`text/markdown`) | `exportToMarkdown` (`outlineExporter.ts`) con `mode: 'headers'` y los 5 flags (`includeNotes`, `includeBody`, `includeLinks`, `includeTags`, `includeConnectors`) en `true`. |
| `Copia Completa JSON (.json)` | `Respaldo 100%` | `Descargar .json` | `${safeTitle}.json` (`application/json`) | `JSON.stringify(mindMap, null, 2)` — conserva íntegramente nodos, estilos, posiciones, conectores y presentaciones. |

#### Funciones interactivas reales del archivo `_portable.html` (`src/utils/htmlExporter.ts`)

1. **9 layouts nativos + anticolisiones**: `standard`, `right`, `left`, `top`, `bottom`, `tree-down`, `balanced-horizontal`, `radial` y `circular`, más `resolveLayoutCollisions`. *(El comentario de cabecera del archivo menciona "8", anterior a la incorporación de `tree-down`.)*
2. **Capas de renderizado**: 3 capas SVG (`clouds-layer`, `edges-layer`, `connectors-layer` con flechas `connector-arrow-end` y `connector-arrow-start`) + capa DOM (`nodes-layer`) con formas (`bubble`, `pill`, `rectangle`/`box`, `square`, `circle`/`oval`, `underline`, `fork`, `hexagon`, `diamond`), imágenes (`top`/`bottom`), iconos SVG integrados (15 nombres + fallback), enlace destacado (`node-link-badge`), enlaces Markdown `[texto](url)` y URLs crudas en línea, barra de progreso, etiquetas `#tag`, tooltip flotante de notas al pasar el ratón y botones individuales `+` / `−` para plegar/desplegar ramas.
3. **Barra superior**:
   - Buscador en vivo (`Buscar nodo...`): resalta coincidencias en `text`, `body`, `link` y `tags` con borde pulsante `search-match`.
   - Botón `Plegar Todo` / `Desplegar Todo` (`toggleFoldAll`, seguido de `fitToScreen`).
   - Botón `Imprimir / PDF` (`window.print()`, con `@media print` que oculta barra superior, barra flotante y cajón de notas).
   - Botón `Exportar PNG` (**limitación real**: en el código actual `exportCanvasPng()` invoca directamente `window.print()`, no descarga un archivo `.png`).
4. **Navegación con ratón y táctil**: arrastre para paneo, rueda del ratón con zoom centrado en el cursor (`15%`–`300%`), y gestos táctiles (1 dedo para panear, 2 dedos para pellizco/zoom).
5. **Barra flotante inferior**: reducir zoom (`×0.85`), indicador porcentual, aumentar zoom (`×1.18`), `Centrar` (`resetView`: zoom `100%` centrado) y `Ajustar Vista` (`fitToScreen`: zoom entre `25%` y `180%`).
6. **Cajón lateral de notas (`note-drawer`)**: renderiza Markdown (`#`/`##`/`###`, bloques de código ```` ``` ````, citas `>`, checklists `[x]`/`[ ]`, listas con `*`/`-`, `**negrita**`, `*cursiva*` y `` `código` ``).

### Pestaña 2 — `Importar Archivo`

- Zona punteada con texto *"Arrastra o selecciona un archivo .mm o .json"* y botón **`[Seleccionar Archivo]`** (`<input type="file" accept=".mm,.json,.xml">`).
  - **Soporte drag-and-drop real (**✅ añadido en `v3.0`**)**: la zona punteada implementa `onDragOver` y `onDrop` (`handleDragOver` / `handleDrop`), permitiendo tanto arrastrar y soltar archivos directamente como usar el botón de selección.

#### Validación de estructura y flujo de lectura (`FileReader.readAsText`)

1. Si `file.name.endsWith('.json')`: ejecuta `JSON.parse(text)` y comprueba que existan `parsed && parsed.rootId && parsed.nodes`. Si cumple, invoca `onImportMap(parsed)` y cierra el modal.
   - **Detalle de fallback**: si un `.json` es válido sintácticamente pero le falta `rootId` o `nodes`, **no** muestra un error específico de JSON; continúa hacia `importFromFreeplaneXML(text)`, que lanza el error de XML al no hallar `<node>`.
2. En cualquier otro caso (`.mm`, `.xml` o `.json` incompleto): ejecuta `importFromFreeplaneXML(text)` usando `DOMParser().parseFromString(xmlString, 'application/xml')` y busca el nodo raíz con `map > node` o `node`. Si no existe, lanza `'No se encontró un nodo raíz válido en el archivo .mm XML.'`.

#### Atributos `.mm` soportados al exportar e importar (`freeplaneConverter.ts`)

| Atributo / etiqueta XML | Exporta (`.mm`) | Importa (`.mm`) | Regla / fallback exacto |
| --- | --- | --- | --- |
| `TEXT` / `text` | Sí | Sí | Fallback `'Nodo'` al importar |
| `ID` | Sí (prefijo `ID_`) | Sí | Fallback `node_<contador>` |
| `BODY` / `body` | Sí | Sí | Opcional |
| `BODY_BOLD`, `BODY_ITALIC`, `BODY_SIZE`, `BODY_COLOR`, `BODY_ALIGN` | Sí | Sí | `BODY_ALIGN` valida `'left'`, `'center'` o `'right'` |
| `POSITION` / `position` | Sí (excepto raíz) | Sí | Raíz `'root'`; hijos `'left'` si coincide, si no hereda `sideHint` o `'right'` |
| `BACKGROUND_COLOR` / `background_color` | Sí | Sí | — |
| `COLOR` / `color` | Sí | Sí | Color de texto |
| `STYLE` / `style` | Sí | Sí | Fallback `'bubble'` al importar |
| `LINK` / `link` | Sí | Sí | — |
| `FOLDED` | Sí (`"true"`) | Sí (`=== 'true'`) | — |
| `CHILD_NODES_LAYOUT` | Sí (`serializeChildLayout`) | Sí (`parseChildLayout`) | Formato `<FLOW>_<ALIGN>[_2]` (p. ej. `RIGHT_START_2`, `TREE_DOWN_START`); valida los 8 flujos (`right`, `left`, `both`, `both-vertical`, `down`, `up`, `tree-down`, `tree-up`), alineación (`start`/`center`/`end`) y densidad doble (`_2`). Añadido en `v3.2` (`#11`) |
| `<font SIZE BOLD ITALIC/>` | Sí | Sí | Solo si hay alguno definido |
| `<icon BUILTIN="..."/>` | Sí | Sí | Array de iconos |
| `<cloud COLOR="..." SHAPE="..."/>` | Sí | Sí | Valida 8 formas (`cloud-scallop`, `rectangle`, `bubble`, `oval`, `hexagon`, `star`, `arc`, `round-rectangle`); fallback `'rectangle'` |
| `<hook NAME="accessories/plugins/NodeNote.properties"><text>` | Sí | Sí | Importa también `<hook> > text` como fallback |

#### Limitaciones de pérdida al usar `.mm` frente a `.json`

El formato `.mm` **no exporta ni importa**: `tags`, `progress`, `imageUrl`, `connectors` (se inicializan vacíos `[]`), `layout` (se fija `'standard'`), `themeId` (se fija `'default'`), `presentations` / marcos dinámicos / tarjetas espaciales, estilos de borde/arista ni fondo de lienzo. El `title` del mapa importado se toma de la primera línea del texto raíz (fallback `'Mapa Importado'`). Para respaldos sin pérdida de información, usa siempre **`.json`**.

#### Manejo de errores

Cualquier excepción durante `JSON.parse` o `importFromFreeplaneXML` se muestra en un banner rojo bajo el selector (`importError`): conserva `err.message` si existe, o usa el texto por defecto `'Error al procesar el archivo. Asegúrate de que sea un archivo .mm o .json válido.'`.

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada formato, dimensión, margen, checkbox, fallback, error y comportamiento:
- `src/components/UnifiedTopBar.tsx`
- `src/components/molecules/ExportMenuItems.tsx`
- `src/components/Modals/PdfExportModal.tsx`
- `src/utils/pdfExporter.ts`
- `src/components/Modals/ImageExportModal.tsx`
- `src/utils/imageExporter.ts`
- `src/utils/outlineExporter.ts`
- `src/components/Modals/PresentationExportModal.tsx`
- `src/utils/presentationOdpExporter.ts`
- `src/utils/presentationPptxExporter.ts`
- `src/utils/presentationVideoRecorder.ts`
- `src/utils/dynamicFrameRenderer.ts`
- `src/utils/spatialCardRenderer.ts`
- `src/components/Modals/ExportImportModal.tsx`
- `src/utils/freeplaneConverter.ts`
- `src/utils/htmlExporter.ts`
