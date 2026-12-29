# Capítulo 7 — Sistema de Presentaciones (Clásica, Dinámica y Elaborada 3D)

FreeMind Map Studio incluye **tres motores de presentación independientes** a pantalla completa. Los tres comparten botón de **Pantalla Completa**, exportación fiel a `.odp` / `.pptx` / `.mp4` / `.webm` (Capítulo 8) y respeto al contenido real del mapa (título, cuerpo, notas Markdown, imágenes, iconos, etiquetas y conectores).

---

## 7.1. Cómo iniciar una presentación y comparativa de los 3 modos

### Formas de acceso
- **Barra superior (`UnifiedTopBar`) → `[Presentar ▾]`**:
  1. `Clásica` — diapositivas lineales con 3 fases automáticas.
  2. `Dinámica (Lienzo)` — cámara cinematográfica sobre el propio mapa mental.
  3. `Elaborada 3D (Espacial)` — tarjetas flotantes en un tablero infinito estilo Prezi.
- **Atajo rápido `F5`**: abre el modo de presentación configurado por defecto desde el editor.
- **Paleta de Comandos (`Ctrl+K` / `⌘K`)**: escribe `presentación`, `clásica`, `dinámica` o `elaborada` para saltar directo a cualquiera de los tres modos.

### Comparativa completa

| Criterio | Clásica (`PresentationMode`) | Dinámica (`CanvasPresentationHUD`) | Elaborada 3D (`ElaboratePresentationSystem`) |
| --- | --- | --- | --- |
| **Metáfora visual** | Diapositivas editoriales a pantalla completa, una idea por vista | Vuelo de cámara (paneo y zoom) directamente sobre el mapa mental real | Tablero espacial infinito con tarjetas flotantes `720×440`, rotación y zoom |
| **Generación de diapositivas** | Automática en **3 fases por nodo** (`Tema Principal`, `Notas del Tema`, `Subtemas`) | Manual (`Seleccionar Nodo` / `Dibujar Recuadro`) o automática (`Auto-generar`) | Automática desde el mapa (5 algoritmos de acomodo) + tarjetas manuales (`+ Nueva Tarjeta`) |
| **Edición dentro del modo** | Ajustes visuales globales (tecla `E`); edición de contenido con `[Editar en Lienzo]` | Crear, seleccionar, borrar y re-enfocar marcos `SlideFrame` con `Deshacer/Rehacer` propio | Mover, rotar, escalar, duplicar, eliminar y editar cada tarjeta (`SlideDetailModal`) |
| **Notas Markdown** | Diapositiva dedicada auto-paginada (~9 líneas / ~550 caracteres) | Cajón flotante `Nota Detallada` (tecla `N`) | Tarjeta dedicada de nota con borde ámbar `#f59e0b` (`isNoteSlide: true`) |
| **Temas visuales** | 8 temas en modal `Opciones` (`E`) | Hereda el aspecto real del mapa mental | 8 temas globales (`Ajustes`) + tema individual por tarjeta (`SlideDetailModal`) |
| **Cuándo elegirla** | Clases, ponencias estructuradas y lectura limpia de notas extensas | Mostrar relaciones jerárquicas y ramas completas sin perder el contexto global | Pitches, charlas de alto impacto y recorridos no lineales con estilo Prezi |
| **Exportación fiel** | `.odp`, `.pptx`, `.mp4` / `.webm` | `.odp`, `.pptx`, `.mp4` / `.webm` con paneo y zoom continuo | `.odp`, `.pptx`, `.mp4` / `.webm` con vuelo de paneo, zoom y rotación |

---

## 7.2. Modo 1 — Presentación Clásica (`PresentationMode`)

Convierte el árbol completo del mapa en una secuencia limpia de diapositivas sin barras de desplazamiento internas.

### Arquitectura de 3 fases automáticas y reglas exactas de paginación

Por cada nodo del mapa, el motor genera hasta tres fases consecutivas según el contenido disponible:

1. **Fase 1 — `Tema Principal` (`body`)**:
   - Muestra el **breadcrumb de ancestros** clicable, el **título**, la **imagen adjunta** (si existe y no está en `Ocultar`), y el **cuerpo/descripción**.
   - **Auto-paginación del cuerpo (`splitBodyTextIntoSlideChunks`)**:
     - **Con imagen visible**: máximo **4 párrafos** o **280 caracteres** por diapositiva.
     - **Sin imagen**: máximo **6 párrafos** o **450 caracteres** por diapositiva.
   - Si el texto supera ese umbral, el badge superior muestra `(Parte X/Y)`.
2. **Fase 2 — `Notas del Tema` (`notes`)**:
   - Se genera solo si el switch `Diapositivas de Notas del Presentador` está activado y el nodo tiene notas.
   - Renderiza Markdown enriquecido.
   - **Auto-paginación de notas (`splitMarkdownIntoSlideChunks`)**: máximo **9 líneas** o **550 caracteres** por diapositiva (con un mínimo de 4 líneas antes de cortar por longitud).
   - Cuando hay varias páginas, el badge ámbar muestra `Notas del Tema (Parte X/Y)`.
3. **Fase 3 — `Subtemas` (`children`)**:
   - Se genera solo si `Diapositivas de Sub-Nodos Hijos` está activado y el nodo tiene hijos (o enlaces cruzados si `Conexiones Cruzadas` está activo).
   - Presenta una cuadrícula de hasta **6 tarjetas de subtema por diapositiva** (`MAX_CHILDREN_PER_SLIDE = 6`). Cada tarjeta muestra su título, hasta 2 líneas de cuerpo (`line-clamp-2`) y un aviso `Nota adjunta` si ese subtema contiene notas.
   - Debajo de los subtemas, si `Conexiones Cruzadas` está activo y el nodo participa en conectores libres, muestra hasta **3 tarjetas de enlaces** con dirección (`Hacia ➔` o `Desde ⬅`), la etiqueta del conector entre comillas y el título del nodo destino.

### Barra superior (Header)

De izquierda a derecha:

| Elemento | Función exacta |
| --- | --- |
| Badge `Modo Presentación Clásica` | Identifica el modo activo con los colores del tema de presentación elegido. |
| Badge de fase | Cambia entre `Tema Principal` (azul), `Notas del Tema` (ámbar) y `Subtemas` (cian), añadiendo `(Parte X/Y)` cuando la fase se auto-pagina. |
| `[Volver]` (contextual) | Solo aparece cuando saltaste a otro nodo desde una tarjeta de subtema, un conector cruzado, el breadcrumb o el Radar MiniMapa. Usa la pila `jumpHistory` y también responde a `Backspace`. |
| `[Editar]` (tecla `E`) | Abre o cierra el modal `Opciones del Modo Presentación`. |
| `[Exportar]` | Abre `PresentationExportModal` con origen `classic` (`.odp`, `.pptx`, `.mp4` / `.webm`). |
| Contador `X / Y` | Muestra el índice de la diapositiva actual sobre el total (oculto en pantallas muy estrechas). |
| `[Pantalla Completa]` | Alterna `Fullscreen` del navegador (`FullscreenButton`). |
| `[Salir]` (tecla `Esc`) | Cierra el modo presentación y regresa al editor. |

### Navegación no lineal desde el lienzo central
- **Breadcrumb superior**: haz clic en el nombre del nodo padre para saltar directamente a su diapositiva principal.
- **Tarjetas de Subtemas**: haz clic en cualquiera para saltar a ese subtema; la diapositiva anterior queda guardada en `jumpHistory` para regresar con `[Volver]` o `Backspace`.
- **Tarjetas de Conexiones Cruzadas**: haz clic en cualquier enlace para saltar al nodo conectado (también apila retorno en `jumpHistory`).

### Barra inferior (Footer)

| Control | Atajo | Acción |
| --- | --- | --- |
| `[Anterior]` | `←` | Retrocede una diapositiva. Se desactiva en la primera diapositiva (`index === 0`). |
| `[Inicio: <Padre>]` | — | Solo visible cuando el nodo actual no es la raíz. Salta al inicio del nodo padre. |
| Puntos indicadores (`dots`) | — | Cada punto representa una diapositiva; el punto activo se ensancha en azul. Clic directo para saltar. |
| `[Siguiente Tema]` | — | Salta directamente al siguiente tema principal o rama hermana. Se desactiva en la última diapositiva. |
| `[Siguiente]` | `→`, `Espacio` o `Enter` | Avanza una diapositiva. Se desactiva en la última diapositiva. |

### Radar MiniMapa flotante

Cuando el switch `MiniMapa en Esquina Inferior` está activado y el mapa tiene layout calculado, se muestra un radar SVG translúcido de navegación con:
- **Ubicación real en pantalla**: `fixed top-2 left-1/2 -translate-x-1/2` (centro superior, aunque la etiqueta histórica del interruptor en el modal diga *"MiniMapa en Esquina Inferior"*).
- **Tamaño adaptable**: `w-52 sm:w-68 md:w-80` y `h-14 sm:h-16 md:h-18`, con opacidad translúcida que sube al `100%` al pasar el cursor.
- **Representación del nodo activo**: doble halo animado (halo difuso azul claro con `animate-ping` + halo sólido azul con `animate-pulse`), relleno blanco con borde azul `3px` y una **baliza circular roja** central con contorno blanco.
- **Interactividad**: hacer clic sobre cualquier nodo del radar salta instantáneamente a su diapositiva (guardando retorno en `jumpHistory`).
- **Etiqueta derecha**: punto rojo parpadeante y nombre truncado del nodo activo.

### Modal `Opciones del Modo Presentación` (tecla `E`)

Al pulsar `[Editar]` o la tecla `E`, se abre el modal de personalización con **10 bloques de control**:

#### 1. `Tema de la Presentación` (`PresentationThemeGrid`)
Aplica inmediatamente uno de los **8 temas** sincronizados con el mapa:

| # | Nombre exacto en pantalla | ID | Polaridad | Fondo | Texto principal | Acento | Tarjeta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `Clásico Azul` | `default` | Claro | `#f8fafc` | `#0f172a` | `#2563eb` | `#ffffff` (borde `#cbd5e1`) |
| 2 | `Arcoíris Vibrante` | `rainbow` | Claro | `#ffffff` | `#0f172a` | `#3b82f6` | `#f8fafc` (borde `#e2e8f0`) |
| 3 | `Modo Oscuro` | `dark` | Oscuro | `#0f172a` | `#f8fafc` | `#38bdf8` | `#1e293b` (borde `#334155`) |
| 4 | `Bosque Esmeralda` | `forest` | Claro | `#f0fdf4` | `#064e3b` | `#059669` | `#ffffff` (borde `#a7f3d0`) |
| 5 | `Atardecer Cálido` | `sunset` | Claro | `#fffbeb` | `#431407` | `#ea580c` | `#ffffff` (borde `#fed7aa`) |
| 6 | `Minimalista Mono` | `minimal` | Claro | `#fafafa` | `#18181b` | `#27272a` | `#ffffff` (borde `#e4e4e7`) |
| 7 | `Plano Técnico Blueprint` | `blueprint` | Oscuro | `#0a2540` | `#f0f9ff` | `#38bdf8` | `#0f3863` (borde `#0284c7`) |
| 8 | `Panal Creativo` | `honeycomb` | Claro | `#fffdf5` | `#78350f` | `#d97706` | `#ffffff` (borde `#fde68a`) |

#### 2. Switch `Diapositivas de Notas del Presentador`
- **Descripción en UI**: *"Presenta las notas en una diapositiva dedicada después del cuerpo"*.
- **ON**: inserta la fase `notes` auto-paginada después del `Tema Principal`.
- **OFF**: omite todas las diapositivas de notas (acorta la presentación para el público).

#### 3. `Tamaño de Imágenes Adjuntas` (4 botones)

| Botón | Valor interno | Límite real en Fase 1 |
| --- | --- | --- |
| `Pequeña` | `small` | `max-h-36` (`144px`) × `max-w-[180px]` |
| `Mediana` | `medium` | `max-h-60` (`240px`) × `max-w-[420px]` |
| `Grande` | `large` | `max-h-80` (`320px`) × `max-w-[560px]` |
| `Ocultar` | `hidden` | No renderiza la imagen en la diapositiva |

#### 4. Switch `Diapositivas de Sub-Nodos Hijos`
- **Descripción en UI**: *"Presenta los subtemas en una diapositiva dedicada al final del nodo"*.
- **ON**: añade la fase `children` con hasta 6 tarjetas clicables por página.
- **OFF**: salta directamente del nodo actual (y sus notas) al siguiente nodo del árbol.

#### 5. Switch `Conexiones Cruzadas`
- **Descripción en UI**: *"Muestra enlaces cruzados junto a las tarjetas de subtemas"*.
- **ON**: incluye la fila `Enlaces y Conectores` (hasta 3 tarjetas) en la fase `children`.
- **OFF**: oculta las tarjetas de conectores libres.

#### 6. Switch `MiniMapa en Esquina Inferior`
- **Descripción en UI**: *"Muestra el minimapa del mapa con el nodo actual resaltado"*.
- **ON/OFF**: muestra u oculta el Radar MiniMapa flotante (ubicado en la parte superior central).

#### 7. `Alineación del Contenido` (2 botones)
- `Centro`: alinea el encabezado, imagen y cuerpo al centro (`items-center text-center`).
- `Izquierda`: alinea todo el contenido a la izquierda (`items-start text-left`).

#### 8. `Escala de Título` (3 botones)

| Botón | Valor interno | Clases Tailwind aplicadas |
| --- | --- | --- |
| `Compact` | `compact` | `text-2xl sm:text-4xl` |
| `Normal` | `normal` | `text-3xl sm:text-5xl md:text-6xl` |
| `Grande` | `large` | `text-4xl sm:text-6xl md:text-7xl` |

#### 9. Controles Tipográficos (`PresentationTypographyControls`)

| Slider | Rango | Paso | Valor de restablecimiento (Reset) | Qué afecta |
| --- | --- | --- | --- | --- |
| `Tamaño de Título` | `18px` – `68px` | `2px` | `44px` | Título principal de cada diapositiva |
| `Tamaño de Cuerpo` | `12px` – `36px` | `1px` | `20px` | Texto del cuerpo/subtexto en Fase 1 |
| `Tamaño de Notas` | `11px` – `32px` | `1px` | `16px` | Texto Markdown en diapositivas de Fase 2 |

#### 10. Acciones de pie del modal
- **`[Editar en Lienzo]`**: cierra la edición y dispara `onEditNode(currentNode.id)` para editar directamente ese nodo en el mapa mental.
- **`[Aplicar y Ver Diapositiva]`**: cierra el modal mostrando inmediatamente los cambios aplicados.

---

## 7.3. Modo 2 — Presentación Dinámica sobre el Lienzo (`CanvasPresentationHUD` + `CanvasDrawingOverlay`)

Este modo no copia el contenido a tarjetas aparte: **recorre el mapa mental real** enfocando marcos rectangulares (`SlideFrame`) mediante transiciones de paneo y zoom sobre el lienzo.

### Alternancia entre sub-modos
- **`[Editor de Marcos]`**: habilita la píldora flotante de creación, el historial `Deshacer/Rehacer` propio de marcos, `Empezar de Cero`, `Auto-generar` y el borrado en hover desde el `Filmstrip`.
- **`[Presentar (F5)]`**: oculta las herramientas de edición para ofrecer una vista limpia durante la exposición.

### Barra superior

| Control | Solo en Editor | Función exacta |
| --- | --- | --- |
| Badge `Modo Presentación Dinámica` + título | No | Identifica el modo activo y muestra el nombre del mapa. |
| `[Editor de Marcos]` / `[Presentar (F5)]` | No | Cambia entre edición de recorrido y exposición limpia. |
| `[Deshacer (Ctrl+Z)]` | Sí | Revierte el último cambio en la lista de marcos (`undoStack` propio). |
| `[Rehacer (Ctrl+Y / Ctrl+Shift+Z)]` | Sí | Reaplica un cambio deshecho en los marcos (`redoStack` propio). |
| `[Empezar de Cero]` | Sí | Elimina todos los marcos (`slides = []`), reinicia el índice a `0` y limpia la selección temporal. |
| `[Auto-generar]` | Sí | Genera automáticamente una secuencia de marcos siguiendo la jerarquía del mapa (`generateDefaultPresentationSlides`). |
| `[Exportar]` | No | Abre `PresentationExportModal` con origen `dynamic` y los marcos actuales. |
| Contador `X / Y` | No | Diapositiva activa sobre el total de marcos (`0 / 0` si el lienzo está vacío). |
| `[Pantalla Completa]` | No | Alterna pantalla completa del navegador. |
| `[Salir]` (tecla `Esc`) | No | Cierra el modo de presentación dinámica y vuelve al editor normal. |

### Píldora flotante de herramientas (en `Editor de Marcos`)

Aparece centrada debajo de la barra superior (`top-14 left-1/2 -translate-x-1/2`) con la etiqueta `Crear marco:`:

1. **`[1. Seleccionar Nodo (Crear Marco)]`** (`editorTool = 'pick_nodes'`):
   - Muestra una ayuda animada: *"Haz clic en cualquier nodo para crear un marco automáticamente"*.
   - Permite seleccionar uno o varios nodos (`stagedNodeIds`).
   - Cuando `stagedNodeIds.size > 0`, aparecen tres elementos dinámicos:
     - Contador azul **`N seleccionados`**.
     - Botón **`[Crear Marco]`**: calcula el bounding box de todos los nodos seleccionados con **`padding = 30px`** por lado y tamaño mínimo de **`160 × 100 px`**, asignando color `#3b82f6` y título `Marco: <primer nodo>`.
     - Botón **`[× Deseleccionar todos]`**: vacía `stagedNodeIds`.
2. **`[2. Dibujar Recuadro]`** (`editorTool = 'draw_frame'`):
   - Permite arrastrar directamente sobre el lienzo para definir un marco libre.
   - Durante el arrastre, `CanvasDrawingOverlay` dibuja un rectángulo discontinuo azul con una etiqueta en vivo: **`Nuevo marco (W × H)`** redondeado a píxeles.
3. **`[Navegar / Mover]`** (`editorTool = 'navigate'`):
   - Desactiva la creación de marcos para poder panear y explorar libremente el mapa.

#### Estado vacío (`Lienzo en Blanco (0 marcos)`)
Si usas `Empezar de Cero` (o aún no hay marcos), se muestra un banner flotante explicando los dos métodos: agrupar nodos con `1. Seleccionar Nodos` o arrastrar con `2. Dibujar Recuadro`.

### Marcos interactivos (`SlideFrame` en `CanvasDrawingOverlay`)
- El plano de marcos usa `pointer-events-none` para que **nunca bloquee el clic sobre los nodos reales** que quedan debajo.
- El marco seleccionado se resalta con borde sólido azul, fondo `bg-blue-500/10`, halo y `z-index: 30`. Los demás usan borde discontinuo gris y `z-index: 15`.
- **Badge `"Slide n"`**:
  - Se coloca en `-top-3.5` con desplazamiento horizontal escalonado: `16 + ((slide.order - 1) % 4) * 32 px`. Esto evita que los badges de marcos superpuestos queden uno exactamente encima del otro.
  - Cuando el marco está seleccionado (o hay `≤ 8` marcos en total), muestra también `• <título>`.
  - Clic directo en el badge enfoca ese marco (salvo cuando está activa la herramienta `2. Dibujar Recuadro`).

### Cajón flotante `Nota Detallada` (tecla `N`)

Se abre a la derecha (`top-20 right-6 sm:right-10 w-84 sm:w-96 max-h-[70vh]`) con borde ámbar y renderizado **Markdown en vivo**. Busca el texto de la nota siguiendo este orden de prioridad:
1. La nota del **nodo activo** (`activeNode.note`).
2. Si no tiene, la nota del nodo principal del marco (`activeSlide.nodeId`).
3. Si tampoco tiene, la nota del **primer nodo que tenga nota** dentro de `activeSlide.nodeIds`.

Si ninguno de los anteriores tiene nota, el cajón no se muestra.

### HUD inferior (`Filmstrip` y barra de acciones)
- **Barra de progreso**: línea azul superior proporcional a `(currentSlideIndex + 1) / slides.length`.
- **`Filmstrip` (tira horizontal de marcos)**:
  - Muestra cada marco con círculo numerado (`slide.order`) y título truncado.
  - Clic en cualquier miniatura desactiva la vista general (`isOverviewActive = false`) y vuela la cámara a ese marco.
  - En **`Editor de Marcos`** y cuando hay **más de 1 marco**, pasar el ratón por encima revela el botón de papelera (`Trash2`) para eliminar ese marco y renumerar automáticamente los restantes.
- **Barra de acciones (`h-12`)**:
  - Izquierda: contador `X / Y` y título del marco activo (o `Sin marcos`).
  - Centro:
    - **`[Anterior]`** (`←` o `Retroceso`).
    - **`[Vista General]`** (`O` / `Home`): alterna entre encuadrar todo el mapa (`overviewBounds`) y volver al marco enfocado.
    - **`[Siguiente]`** (`→` o `Espacio`).
  - Derecha:
    - **`[Notas del Orador (N)]`**: visible cuando `activeNode.note` existe; abre/cierra el cajón flotante.
    - **`[Tira de Diapositivas]`**: muestra u oculta el `Filmstrip` inferior.

---

## 7.4. Modo 3 — Presentación Elaborada 3D estilo Prezi (`ElaboratePresentationSystem`)

Construye un **tablero espacial infinito** con tarjetas independientes de **`720 × 440 px`**, cámara inversa con paneo, zoom y rotación, línea de trayectoria SVG y efecto spotlight.

### Alternancia entre sub-modos
- **`[Editor Espacial]`**: muestra el menú `Acomodar ▾`, `+ Nueva Tarjeta`, los botones hover en cada tarjeta (`Editar`, `Duplicar`, `Eliminar`), las manillas de transformación directa y la cápsula flotante de zoom.
- **`[Presentar (F5)]`**: oculta los controles de edición y activa el efecto **Spotlight** (la tarjeta activa queda nítida al `100%` en `z-index: 60` y las demás se atenúan a `opacity: 0.2` en `z-index: 10`). En la vista panorámica (`O`), todas vuelven a `opacity: 1`.

### Barra superior y los 5 acomodos automáticos

| Control | Solo en Editor | Función exacta |
| --- | --- | --- |
| Badge `Modo Presentación Elaborada 3D` + título | No | Identifica el modo activo y el mapa. |
| `[Editor Espacial]` / `[Presentar (F5)]` | No | Alterna entre diseño espacial y exposición. |
| `[Acomodar ▾]` | Sí | Abre el menú `Disposición` con los **5 algoritmos automáticos** (tabla abajo). |
| `[+ Nueva Tarjeta]` | Sí | Crea una tarjeta libre de `720 × 440 px`, `scale: 1.0`, `rotation: 0°`, desplazada `+800px` en `X` respecto a la última, la selecciona y abre `SlideDetailModal`. |
| `[Ajustes]` | No | Abre el modal `Configuración Global (Modo Prezi)`. |
| `[Exportar]` | No | Abre `PresentationExportModal` con origen `elaborate`. |
| Contador `X / Y` | No | Tarjeta activa sobre el total. |
| `[Pantalla Completa]` | No | Alterna pantalla completa del navegador. |
| `[Salir]` (tecla `Esc`) | No | En `Presentar`, vuelve primero a `Editor Espacial`; en `Editor Espacial`, cierra el modo. |

#### Las 5 disposiciones del menú `[Acomodar ▾]` (`generateDefaultSpatialSlides`)

> En las **5 disposiciones**, si un nodo del mapa tiene notas Markdown, el generador crea automáticamente una **tarjeta dedicada de nota** (`isNoteSlide: true`) con borde ámbar `#f59e0b` justo después de la tarjeta principal del nodo.

| # | Opción en menú | ID interno | Cómo distribuye las tarjetas |
| --- | --- | --- | --- |
| 1 | `Espiral` | `spiral` | Espiral progresiva (paso angular `0.48 rad`, crecimiento radial `180px`). Raíz centrada a escala `1.3` (`0°`); cada tarjeta siguiente rota progresivamente y reduce su escala suavemente hasta un piso de `0.85`. |
| 2 | `Constelación` | `constellation` | Raíz gigante en el centro (escala `1.4`, `0°`). Ramas principales orbitando en un círculo de radio `1200px` con orientación radial; sub-hijos en una segunda órbita a radio `1950px` (`1200 + 750`) y escala `0.85`. |
| 3 | `Matriz` | `grid` | Cuadrícula estructurada de **3 columnas** (`gapX = 880px`, `gapY = 580px`), escala `1.0`, con ligeras inclinaciones alternadas (`±4° × (idx % 3)`). |
| 4 | `Randómico` | `random` | Dispersión artística pseudoaleatoria determinista (semilla `42`, radio de dispersión `350–1750px`). Raíz en el centro a escala `1.3`; el resto con rotaciones aleatorias en `-30°..+30°` y escalas entre `0.85` y `1.20`. |
| 5 | `En Pila` | `stacked` | Estilo baraja de cartas (`flashcards`): todas las tarjetas apiladas en el centro con pequeños desplazamientos en `X`/`Y` e inclinaciones leves (`±3.5° × ((idx % 9) - 4)`). Raíz a escala `1.2`, resto `1.0`. |

### Lienzo espacial infinito, cámara y trayectoria
- **Transformación de cámara**: `translate(camPan.x, camPan.y) scale(camZoom) rotate(camRotation)`.
- **Interpolación suave**: usa `cubic-bezier(0.25, 1, 0.5, 1)` con duración configurable desde `Ajustes` (`450ms`, `750ms` o `1100ms`). Durante paneo manual o arrastre de tarjeta la transición se desactiva para respuesta instantánea.
- **Línea de trayectoria SVG**: curva cuadrática (`Q`) que conecta el centro de cada tarjeta con la siguiente, usando un degradado lineal `#8b5cf6` → `#3b82f6` → `#ec4899`, grosor `4px`, guiones `8 8` y sombra luminosa. Puede ocultarse desde `Ajustes`.
- **Controles flotantes (esquina inferior izquierda, solo en `Editor Espacial`)**:
  - **`Zoom In`**: multiplica el zoom por `1.2` (tope **`3.0×`**).
  - **`Zoom Out`**: divide/multiplica el zoom por `0.8` (piso **`0.15×`**).
  - **`Ver todo el tablero (O)`**: encuadra todas las tarjetas en vista panorámica.
- **Zoom con rueda del ratón** (en `Editor Espacial`): factor `×1.1` / `×0.9`, limitado entre **`0.15×`** y **`3.0×`**.

### Anatomía y edición directa de tarjetas (`SpatialSlideCardComponent`)

Cada tarjeta conserva el estilo visual de su nodo origen cuando se genera desde el mapa:
- **Cabecera**: badge circular azul `#orden`, hasta **2 etiquetas `#tag`** (si `Etiquetas (#tags)` está activado) y barra hover (solo en `Editor Espacial`) con `[Editar]`, `[Duplicar]` (copia desplazada `+80px, +80px`) y `[Eliminar]`.
- **Fondos ricos soportados**:
  - Color sólido (`backgroundColor`).
  - Degradados (`linear-gradient` en `to-r`, `to-b`, `to-br` y `radial-gradient`).
  - Tramas SVG heredadas: `dots` (puntos), `squares` (cuadrícula), `stripes` (rayas diagonales 45°) y `hexagons` (panal hexagonal).
- **Cuerpo estándar**: imagen (según `Tamaño de Imágenes Adjuntas`), iconos vectoriales del nodo, título, cuerpo, hasta **6 sub-items** en cuadrícula de 2 columnas y pie **`Nota del Orador (Ver diapositiva siguiente)`** si `Indicador de Notas en Tarjetas` está activo y el nodo tiene nota.
- **Tarjeta de nota (`isNoteSlide: true`)**: muestra el badge ámbar `Nota Detallada`, el título escalado al `65%` del tamaño de título (mín. `14px`) y un contenedor con scroll de altura máxima `320px` renderizando el Markdown completo.
- **Manillas interactivas al seleccionar una tarjeta (solo en `Editor Espacial`)**:
  1. **Manilla superior de rotación (`-top-10`)**: círculo azul con icono `RotateCw`. Arrastra para rotar la tarjeta en `0°–359°` compensando automáticamente la rotación de la cámara.
  2. **Cápsula inferior de arrastre (`-bottom-4`)**: etiqueta oscura `Mover (X, Y) • R°` que permite arrastrar la tarjeta compensando el zoom y la rotación de la cámara.
  3. **4 tiradores de esquina (`nw`, `ne`, `sw`, `se`)**: ajustan la escala de la tarjeta por arrastre entre **`0.40×`** y **`3.00×`**.
- **Doble clic** en cualquier tarjeta: abre `SlideDetailModal`.

### HUD inferior (`Filmstrip` y navegación)
- **Barra de progreso**: degradado `from-indigo-500 to-blue-500`.
- **`Filmstrip` horizontal**: cada cápsula muestra su número de orden y título truncado (`max-w-[130px]`). Clic vuela la cámara a esa tarjeta.
- **Barra de acciones (`h-12`)**: contador `X / Y` + título activo, `[Anterior (←)]`, `[Vista Panorámica (O)]`, `[Siguiente (→ / Espacio)]` y toggle `[Tira de Diapositivas]`.

### Modal `Configuración Global (Modo Prezi)` (botón `[Ajustes]`)

Aplica ajustes globales a todo el tablero espacial. Contiene **6 bloques**:

1. **`Tema de la Presentación` (`PresentationThemeGrid`)**: los mismos **8 temas** del Modo Clásico (`Clásico Azul`, `Arcoíris Vibrante`, `Modo Oscuro`, `Bosque Esmeralda`, `Atardecer Cálido`, `Minimalista Mono`, `Plano Técnico Blueprint`, `Panal Creativo`). Al elegir uno, actualiza `themeId` y limpia los colores manuales (`backgroundColor`, `textColor`, `borderColor`) de **todas las tarjetas** para unificar el estilo.
2. **`Tamaño de Imágenes Adjuntas` (4 botones)**:

| Botón | Valor interno | Altura máxima en tarjeta |
| --- | --- | --- |
| `Pequeña` | `sm` | `max-h-28` (`112px`) |
| `Mediana` | `md` | `max-h-44` (`176px`) |
| `Grande` | `lg` | `max-h-60` (`240px`) |
| `Ocultar` | `hidden` | Oculta la imagen en todas las tarjetas |

3. **3 Switches de visibilidad global**:
   - **`Indicador de Notas en Tarjetas`**: *"Muestra el aviso de nota del orador al pie"*.
   - **`Etiquetas (#tags)`**: *"Muestra los chips de categoría en cada tarjeta"*.
   - **`Línea de Trayectoria de Vuelo`**: *"Dibuja la curva punteada que une el recorrido"*.
4. **`Alineación del Contenido` global**: `Centro` o `Izquierda` (sobrescribe `style.contentAlign` en todas las tarjetas).
5. **Controles Tipográficos Globales (`PresentationTypographyControls`)**:

| Slider | Rango | Paso | Valor de restablecimiento (Reset) |
| --- | --- | --- | --- |
| `Tamaño de Título` | `18px` – `68px` | `2px` | `28px` |
| `Tamaño de Cuerpo` | `12px` – `36px` | `1px` | `15px` |
| `Tamaño de Notas` | `11px` – `32px` | `1px` | `14px` |

6. **`Velocidad de Vuelo de Cámara` (3 presets)**:

| Botón | Duración de transición | Uso recomendado |
| --- | --- | --- |
| `Rápida (0.45s)` | `450ms` | Presentaciones ágiles o con muchas tarjetas |
| `Normal (0.75s)` | `750ms` | Valor por defecto equilibrado |
| `Cinemática (1.1s)` | `1100ms` | Exposiciones pausadas de alto impacto |

### Modal `Editar Diapositiva (Estilo Clásico)` (`SlideDetailModal`)

Se abre con **doble clic** sobre una tarjeta o pulsando **`[Editar]`** en la barra hover de la tarjeta. Permite personalizar **una sola tarjeta** mediante **6 bloques**:

1. **`Título del Tema`**: campo de texto principal (sincroniza `card.title` y `card.content.titleText`).
2. **`Cuerpo / Explicación`**: área de texto de 3 filas para la descripción que acompaña al título.
3. **`Notas del Orador (Markdown Enriquecido)`**: área monoespaciada de 4 filas con soporte para `# títulos`, `**negrita**`, listas y enlaces. Cuando contiene texto, aparece debajo una caja **`Vista Previa:`** que renderiza el Markdown en tiempo real.
4. **`URL de Imagen Adjunta` + `Alineación del Contenido`**:
   - Campo de URL con **miniatura en vivo** (`36×36 px`) a la izquierda si hay una URL cargada.
   - Botones de alineación individual: **`Izquierda`** o **`Centrado`**.
5. **`Tema Visual de la Diapositiva`**: cuadrícula con los **8 temas** del proyecto (con punto de color `rootBg` y nombre) aplicada únicamente a esta tarjeta.
6. **Controles espaciales numéricos**:

| Slider | Rango | Paso | Precisión mostrada |
| --- | --- | --- | --- |
| `Rotación Espacial` | `-180°` – `+180°` | `1°` | Entero en grados (`°`) |
| `Escala de Tarjeta` | `0.50x` – `2.50x` | `0.05` | Dos decimales (`x`) |

Pie del modal: **`[Cancelar]`** (descarta cambios) y **`[Guardar Cambios]`** (actualiza la tarjeta y persiste en el mapa).

---

## 7.5. Tabla consolidada de atajos de teclado en presentaciones

| Tecla | Clásica | Dinámica | Elaborada 3D |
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

> **Nota sobre campos de texto**: en Clásica y Elaborada 3D los atajos se desactivan automáticamente mientras el cursor está dentro de un `<input>` o `<textarea>` (por ejemplo, dentro de `SlideDetailModal`).

---

## 7.6. Exportación directa desde cualquiera de los 3 modos

Los tres modos incluyen el botón **`[Exportar]`** en su barra superior, que abre `PresentationExportModal` preconfigurado con el origen exacto del modo activo (`classic`, `dynamic` o `elaborate`):

- **Rango**: selector `Desde` / `Hasta` para exportar todo o solo una sección.
- **Pestaña `Diapositivas`**: **LibreOffice Impress ODF (`.odp`)** o **Microsoft PowerPoint (`.pptx`)**, relación `16:9` / `4:3`, 3 estilos visuales (`Tema del mapa`, `Oscuro`, `Claro`) y portada opcional.
- **Pestaña `Video sin audio`**: selector explícito **`.mp4` (H.264)** / **`.webm` (VP9)**, resolución **`1080p`** / **`720p`** a 30 FPS, **duración individual `1–60 s` por diapositiva** (con botón `Aplicar a todas`) y opción de **animación continua de cámara sin cortes** (paneo y zoom en Dinámica; paneo, zoom y rotación en Elaborada 3D).

El detalle control por control de la exportación (PDF vectorial, PNG/JPG/SVG, Markdown/OPML, `.odp`/`.pptx`, `.mp4`/`.webm`, HTML portable, `.mm` y JSON) se documentará en el **Capítulo 8 (`08-exportacion-e-importacion.md`)**.

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, rango y comportamiento:
- `src/components/organisms/presentation/PresentationMode.tsx`
- `src/components/molecules/PresentationThemeGrid.tsx`
- `src/components/molecules/PresentationTypographyControls.tsx`
- `src/components/organisms/canvas/CanvasPresentationHUD.tsx`
- `src/components/organisms/canvas/CanvasDrawingOverlay.tsx`
- `src/components/organisms/presentation/ElaboratePresentationSystem.tsx`
- `src/components/organisms/presentation/SpatialSlideCardComponent.tsx`
- `src/components/organisms/presentation/SlideDetailModal.tsx`
- `src/utils/spatialPresentationGenerator.ts`
