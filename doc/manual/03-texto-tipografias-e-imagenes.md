# Capítulo 3 — Texto, Tipografías, Imágenes y Metadatos del Nodo

La pestaña **Contenido (`ContentTab`)** del panel lateral derecho centraliza la edición completa de cada nodo del mapa: texto principal, subtexto descriptivo, **18 tipografías 100% offline**, sombras independientes para texto e imagen, **hasta 4 ilustraciones simultáneas** con brújula de 8 posiciones y **12 presets de composición**, Galería Vectorial interna con **297 ilustraciones SVG**, y metadatos (etiquetas, enlace web, progreso e iconos).

---

## 3.1. Estructura de la pestaña `Contenido` (`ContentTab`)

En la parte superior de `ContentTab` se muestra la barra **`Secciones de Contenido`** con dos acciones rápidas separadas por `|`:
- **`Desplegar todo`**: abre las 4 secciones plegables a la vez.
- **`Plegar todo`**: colapsa las 4 secciones a la vez.

Las **4 secciones plegables (`CollapsibleSection`)** y su estado inicial al montar el panel son:

| # | Título exacto | Subtítulo | Estado inicial | Badge en cabecera | Acción rápida en cabecera |
| --- | --- | --- | --- | --- | --- |
| 1 | `Título del Nodo` | `Texto principal y tipografía` | **Abierta** (`true`) | Punto de color (`textColor`, si está definido) + píldora `{fontSize \|\| 14}px` | — |
| 2 | `Cuerpo / Subtexto` | `Descripción adicional del nodo` | **Plegada** (`false`) | Si hay `body`: punto de color (`bodyColor`, si existe) + píldora `Activo` (verde) u `Oculto` (ámbar) | Botón ojo (`Eye` / `EyeOff`) para alternar `hideBody` cuando existe `body` |
| 3 | `Imagen Adjunta` | `Hasta 4 ilustraciones por nodo` | **Plegada** (`false`) | Si hay imágenes: píldora `{n}/4` (azul) u `Ocultas` (ámbar) | Botón ojo (`Eye` / `EyeOff`) para alternar `hideImage` cuando hay imágenes |
| 4 | `Metadatos y Visibilidad` | `Tags, enlace, progreso e iconos` | **Plegada** (`false`) | — | — |

### Sección 1 — `Título del Nodo`
1. **Área de texto (`<textarea rows={2}>`)**: placeholder `"Escribe el título..."`, actualiza `selectedNode.text` en tiempo real.
2. **`CompactTextToolbar`** (configuración título): negrita, cursiva, 3 alineaciones y tamaño **`10–36px`** (por defecto `14px`).
3. **`FontFamilySelector`**: etiqueta `"Tipografía del Título"`, actualiza `fontFamily`.
4. **Botón catálogo completo**: **`Explorar Catálogo de Tipografías (18)`**, abre `FontGalleryModal` apuntando a `'title'`.
5. **`ColorPicker`**: etiqueta `"Color del Título"`, actualiza `textColor` o lo limpia (`undefined`).
6. **`CompactTextShadowControl`**: Sombra #1 (texto), con opción de propagación al cuerpo (`applyTextShadowToBody`).

### Sección 2 — `Cuerpo / Subtexto`
1. **Área de texto (`<textarea rows={3}>`)**: placeholder `"Escribe detalles o párrafos explicativos..."`, actualiza `selectedNode.body` (si queda vacío guarda `undefined`).
2. **Controles condicionales** (visibles únicamente cuando `selectedNode.body` tiene contenido):
   - **`CompactTextToolbar`** (configuración cuerpo): negrita (`bodyBold`), cursiva (`bodyItalic`), 3 alineaciones (`bodyAlign`, por defecto `'left'`) y tamaño **`9–24px`** (`bodyFontSize`, por defecto `12px`).
   - **`FontFamilySelector`**: etiqueta `"Tipografía del Cuerpo"`, actualiza `bodyFontFamily`.
   - **Botón catálogo completo**: **`Explorar Catálogo de Tipografías (18)`**, abre `FontGalleryModal` apuntando a `'body'`.
   - **`ColorPicker`**: etiqueta `"Color del Cuerpo"`, actualiza `bodyColor` o lo limpia (`undefined`).

### Sección 3 — `Imagen Adjunta`
1. **Tira de hasta 4 ranuras** (visible con 1 o más imágenes): cabecera `Ranuras del nodo (X/4)`, botones de reordenar `←` y `→` (visibles con 2 o más imágenes), miniatura numerada (`1`–`4`), botón flotante `×` para quitar cada ranura, etiqueta de posición en modo `per-slot` (`COMPASS_LABELS[slotPos].symbol` + `short`) y botón punteado `+ #N` mientras haya menos de 4 imágenes.
2. **Fila de carga**: campo de texto URL (`"URL ranura #N (https://...)"` o `"URL de la imagen (https://...)"`), botón **`Subir imagen local`** (`<input type="file" accept="image/*">`, añade una nueva ranura si hay menos de 4 o reemplaza la ranura activa si ya está lleno) y botón **`Eliminar`** (`Trash2`, visible si hay imágenes).
3. **Botón Galería Vectorial**: **`Abrir Galería Vectorial (297)`** (añade sufijo `· + #N` si hay menos de 4 imágenes, o `· Reemp. #N` si ya hay 4).
4. **Conmutador de modo y 12 presets** (visible con 2–4 imágenes): `Agrupado (Presets)` / `Por ranura (8 pos.)` + cuadrícula 4×3 de 12 presets.
5. **`ImagePositionCompass`**: brújula 3×3 con las 8 posiciones perimetrales. En `per-slot` su etiqueta es `"Posición de la ranura #N"` y muestra badges `#1`–`#4`; en `grouped` su etiqueta es `"Posición del bloque (8 pos.)"`.
6. **Opciones legacy de modo `grouped`** (ocultas en `per-slot`): botón **`Entre texto`** (`imagePosition: 'between'`) y botón **`Ajustar`** (`imagePosition: 'fit'`).
7. **Sliders de dimensiones y rotación**:
   - En modo `per-slot`: **`Tamaño (#N)`** (`28–240px`, paso `4px`, por defecto `60px`) y **`Rotación (#N)`** (`-45°` a `45°`, paso `1°`, por defecto `0°`).
   - En modo `grouped`: **`Ancho del bloque`** (2–4 imágenes) o **`Ancho de imagen`** (1 imagen), rango **`60–500px`**, paso `10px`, por defecto `140px`.
8. **Subpanel Sombra #2 — `Sombra en Imagen`**: ver sección 3.3.2.

### Sección 4 — `Metadatos y Visibilidad`
Agrupa 5 bloques de metadatos:

| Bloque | Control exacto | Propiedades del nodo | Rango / Comportamiento |
| --- | --- | --- | --- |
| **`Etiquetas (Tags)`** | `TagManager` (`input` placeholder `"Añadir etiqueta..."` + botón `+` + chips con `X`) y botón ojo `Visible`/`Oculto` | `tags`, `hideTags` | Evita duplicados (`!tags.includes(trimmed)`); la tecla `Enter` añade la etiqueta. El botón ojo aparece cuando `tags.length > 0`. |
| **`Enlace Web`** | Icono `Link` + `<input type="text">` placeholder `"https://ejemplo.com"` y botón ojo `Visible`/`Oculto` | `link`, `hideLink` | Si queda vacío guarda `undefined`. El botón ojo aparece cuando `link` tiene valor. |
| **`Barra de Progreso`** | `SliderInput` etiqueta `"Porcentaje"` y botón ojo `Visible`/`Oculto` | `progress`, `hideProgress` | Rango **`0–100%`**, paso **`5%`**. Badge `{progress}%` o **`Sin asignar`** cuando es `undefined`; botón restablecer fija `progress: undefined`. El botón ojo aparece cuando `progress !== undefined`. |
| **`Iconos (N)`** | Fila condicional visible solo cuando `icons.length > 0` con botón ojo `Visibles`/`Ocultos` | `icons`, `hideIcons` | Alterna la visibilidad de los iconos asignados al nodo en el lienzo. |
| **`Abrir Galería de Iconos`** | Botón azul completo con icono `Smile` (visible cuando `onOpenIconPackModal` está conectado) | — | Abre el modal selector de packs de iconos. |

---

## 3.2. Barra compacta de texto (`CompactTextToolbar`)

Componente reutilizable de 3 grupos en línea (`src/components/molecules/CompactTextToolbar.tsx`), compartido por `Título del Nodo` y `Cuerpo / Subtexto`:

1. **Estilos tipográficos**:
   - **`Negrita`** (`Bold`, `aria-pressed={!!bold}`): alterna `bold` / `bodyBold`.
   - **`Cursiva`** (`Italic`, `aria-pressed={!!italic}`): alterna `italic` / `bodyItalic`.
2. **Alineación (3 estados)**:
   - **`Alinear a la izquierda`** (`AlignLeft`, valor `'left'`).
   - **`Centrar`** (`AlignCenter`, valor `'center'`).
   - **`Alinear a la derecha`** (`AlignRight`, valor `'right'`).
3. **Stepper de tamaño `[- {N}px +]`**:
   - Botón `−` (`Minus`): reduce `1px` hasta `minFontSize`; se deshabilita al llegar al mínimo.
   - Lectura numérica tabular: muestra `{currentSize}px` (en azul cuando difiere de `defaultFontSize`).
   - Botón `+` (`Plus`): aumenta `1px` hasta `maxFontSize`; se deshabilita al llegar al máximo.
   - Botón **`Restablecer tamaño por defecto`** (`RotateCcw`): aparece solo cuando `fontSize !== undefined && fontSize !== defaultFontSize` y fija el valor a `undefined`.
   - Si el usuario pulsa `−` o `+` y el resultado coincide exactamente con `defaultFontSize`, el control guarda automáticamente `undefined`.

| Uso en `ContentTab` | Por defecto | Mínimo | Máximo | Paso | Propiedades actualizadas |
| --- | --- | --- | --- | --- | --- |
| **Título del Nodo** | `14px` | `10px` | `36px` | `1px` | `bold`, `italic`, `textAlign`, `fontSize` |
| **Cuerpo / Subtexto** | `12px` | `9px` | `24px` | `1px` | `bodyBold`, `bodyItalic`, `bodyAlign`, `bodyFontSize` |

---

## 3.3. Sistema de dos sombras independientes

### 3.3.1. Sombra #1 — Texto (`CompactTextShadowControl` + `computeNodeTextShadow`)

Ubicada dentro de `Título del Nodo` (`src/components/molecules/CompactTextShadowControl.tsx`). Controla la propiedad CSS `text-shadow` calculada en `src/components/molecules/node/NodeHeaderRow.tsx`.

- **Cabecera**: icono `Sparkles`, etiqueta **`Sombra`** y badge azul **`ON`** cuando `enabled` es `true`.
- **Control segmentado de 4 botones**: `Off` (`textShadow: false`), `Suave` (`preset: 'soft'`), `Media` (`preset: 'medium'`) y `Glow` (`preset: 'glow'`).
- **Controles visibles cuando la sombra está activa (`enabled === true`)**:
  - **Stepper `Desenfoque`**: rango **`1–16px`**, paso `1px`. Muestra botón `RotateCcw` (`"Restablecer desenfoque sugerido"`) cuando el valor difiere del desenfoque por defecto del preset; al coincidir o restablecer guarda `textShadowBlur: undefined`.
  - **Switch `En cuerpo`**: tamaño `sm`, alterna **`applyTextShadowToBody`**. Cuando está activo, `NodeHeaderRow.tsx` replica exactamente la misma cadena `textShadowStyle` al contenedor del cuerpo (`node.body`).
  - **`ColorPicker` (`Color de Sombra`)**: actualiza `textShadowColor` o lo limpia (`undefined`).

| Preset ID | Botón en UI | Desenfoque por defecto | Color por defecto (`computeNodeTextShadow`) | Desplazamiento (`offX`, `offY`) | Salida CSS exacta |
| --- | --- | --- | --- | --- | --- |
| `soft` | `Suave` | `3px` | `rgba(0,0,0,0.65)` | `(0, 1)` | `{offX}px {offY}px {blur}px {color}` |
| `medium` | `Media` | `4px` | `rgba(0,0,0,0.75)` | `(0, 1)` | `{offX}px {offY}px {blur}px {color}` |
| `deep` | *(Sin botón en el control compacto)* | `6px` | `rgba(0,0,0,0.85)` | `(0, 2)` | `{offX}px {offY}px {blur}px {color}` |
| `glow` | `Glow` | `8px` | `#38bdf8` | `(0, 0)` | `0 0 {blur}px {color}, 0 0 {max(2, round(blur/2))}px rgba(255,255,255,0.85)` |

> **Nota técnica verificada**: el tipo `textShadowPreset`, `defaultBlur` en `CompactTextShadowControl.tsx` y `computeNodeTextShadow` en `NodeHeaderRow.tsx` contemplan el valor `'deep'` (`6px`), pero el control segmentado de la UI únicamente expone los 4 botones `Off`, `Suave`, `Media` y `Glow`. Además, `computeNodeTextShadow` respeta `node.textShadowOffsetX` y `node.textShadowOffsetY` si están definidos en el nodo.

### 3.3.2. Sombra #2 — Imagen (`ContentTab` + `computeNodeImageShadow`)

Ubicada al final de la sección `Imagen Adjunta`. Controla el filtro CSS `filter: drop-shadow(...)` calculado en `src/components/molecules/node/NodeHeaderRow.tsx` para las imágenes adjuntas (incluidas las esquinas).

- **Switch `Sombra en Imagen`**: descripción `"Relieve de marco fotográfico flotante"`. Al activarse fija `imageShadow: true` e `imageShadowPreset: selectedNode.imageShadowPreset || 'soft'`; al desactivarse fija `imageShadow: false` e `imageShadowPreset: undefined`.
- **Controles visibles cuando `imageShadow === true`**:
  - **Selector `Preset de Sombra`** (cuadrícula 4 columnas): `Suave` (`soft`), `Media` (`medium`), `3D` (`deep`) y `Glow` (`glow`).
  - **Slider `Desenfoque (Blur)`**: rango **`2–24px`**, unidad `px`, con botón de reinicio (`imageShadowBlur: undefined`).
  - **`ColorPicker` (`Color de la Sombra`)**: actualiza `imageShadowColor` o lo limpia (`undefined`). En el selector se muestra como valor inicial `#38bdf8` cuando el preset es `glow`, o `rgba(0,0,0,0.35)` en el resto de presets.

| Preset ID | Botón en UI | Desenfoque por defecto | Color de respaldo en renderizador (`computeNodeImageShadow`) | Desplazamiento vertical (`offY`) | Salida CSS exacta |
| --- | --- | --- | --- | --- | --- |
| `soft` | `Suave` | `4px` | `rgba(0,0,0,0.25)` | `2px` | `drop-shadow(0px 2px {blur}px {color})` |
| `medium` | `Media` | `8px` | `rgba(0,0,0,0.38)` | `3px` | `drop-shadow(0px 3px {blur}px {color})` |
| `deep` | `3D` | `14px` | `rgba(0,0,0,0.55)` | `6px` | `drop-shadow(0px 6px {blur}px {color})` |
| `glow` | `Glow` | `12px` | `#38bdf8` | `0px` | `drop-shadow(0px 0px {blur}px {color})` |

---

## 3.4. Selector rápido de fuentes (`FontFamilySelector`)

Implementado en `src/components/molecules/FontFamilySelector.tsx`, ofrece selección rápida de tipografía sin abrir el modal completo:

- **Botón disparador (`aria-haspopup="listbox"`)**: muestra el nombre de la fuente activa renderizado con su propia `fontFamily`, el texto literal `Por defecto (Tema)` cuando no hay asignación, o la cadena personalizada si no coincide con `FONT_CATALOG`.
- **Botón `Reset`** (icono `RotateCcw`): visible junto a la etiqueta únicamente cuando `value` está definido; limpia la propiedad (`onChange(undefined)`).
- **Menú desplegable en Portal (`createPortal(..., document.body)`)**:
  - Se posiciona con **`position: 'fixed'`**, `zIndex: 9999` y ancho idéntico al botón disparador (`width: rect.width`) para no quedar recortado por el scroll o `overflow` del panel lateral.
  - **Auto-flip vertical**: calcula `spaceBelow = window.innerHeight - rect.bottom - 12` y `spaceAbove = rect.top - 12`. Si `spaceBelow >= 220` o `spaceBelow >= spaceAbove`, abre hacia abajo (`top: rect.bottom + 4`); de lo contrario, abre hacia arriba (`bottom: window.innerHeight - rect.top + 4`). Altura máxima: `Math.min(380, Math.max(160, espacioDisponible))`.
  - **Recalculo dinámico y cierre**: se reposiciona ante eventos `resize` y `scroll` (en fase de captura, ignorando el propio scroll interno del menú). Se cierra con clic fuera (`mousedown`) o tecla `Escape`.
- **Opciones listadas**: la entrada superior **`Por defecto (Tema)`** seguida de un separador y las **18 tipografías** de `FONT_CATALOG`, cada una con vista previa real en su fuente, píldora de categoría y marca `Check` si está seleccionada.

---

## 3.5. Modal `Catálogo de Tipografías` (`FontGalleryModal`)

Implementado en `src/components/Modals/FontGalleryModal.tsx` sobre `ModalBackdrop` (`maxWidth="4xl"`) y `ModalHeader`.

- **Cabecera**: título **`Catálogo de Tipografías`**, subtítulo **`18 fuentes libres 100% offline — SIL OFL 1.1 / Apache 2.0`**.
- **Barra de vista previa en vivo y controles**:
  - **Campo de texto de vista previa** (`aria-label="Texto de vista previa"`): se inicializa con `nodeText.trim()` del nodo seleccionado o, si está vacío, con **`Arquitectura 2026 — 14:30 · Ñandú`**.
  - **Buscador** (`aria-label="Buscar tipografía"`, placeholder `"Buscar fuente o categoría..."`): filtra en minúsculas por `name`, `category`, `license`, `id` y `sourceRepo`.
  - **Selector de destino**: botones **`Título`** (`'title'`) y **`Cuerpo`** (`'body'`). Al cambiar de destino, la selección interna se sincroniza con `currentFontFamily` o `currentBodyFontFamily`.
  - **Toggle negrita **`B`** (`aria-label="Negrita en vista previa"`)**: alterna `fontWeight` entre `400` y `700` exclusivamente en la vista previa del modal.
  - **Selector de tamaño de vista previa**: botones `−` y `+` con rango **`12–30px`**, paso **`2px`**, valor inicial **`18px`**.
- **7 pestañas de grupo (`FONT_GROUPS`)** con conteos reales verificados contra `FONT_CATALOG`:

| # | Pestaña (`label`) | ID | Categorías incluidas | Conteo real |
| --- | --- | --- | --- | --- |
| 1 | `Todas` | `all` | Todas las categorías | **18** |
| 2 | `Modernas / Adobe` | `modern` | `Moderna`, `Adobe Sans`, `Adobe Serif` | **3** |
| 3 | `Código / Consolas` | `code` | `Adobe Código`, `Código`, `Consolas`, `Mono` | **4** |
| 4 | `Clásicas / Máquina` | `classic` | `Times`, `Máquina` | **2** |
| 5 | `Cómic / Cursiva` | `creative` | `Cómic`, `Cómic Título`, `Cursiva`, `Manuscrita` | **4** |
| 6 | `Gótica` | `gothic` | `Gótica`, `Gótica Mod.` | **2** |
| 7 | `LED / Reloj LCD` | `digital` | `LED`, `Digital`, `Reloj LCD` | **3** |

- **Tarjetas de la cuadrícula (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`)**:
  - Cada tarjeta (`data-testid="font-card-{id}"`) muestra badges de `category` y `license`, marca `Check` si está seleccionada, el texto de vista previa en vivo (`line-clamp-2`), el nombre, la indicación `Seleccionada` o `Doble clic aplica`, y enlace externo `<a>` al repositorio GitHub (`sourceUrl`) que detiene propagación para no seleccionar ni aplicar al abrir el enlace.
  - **Interacción**: un clic (o `Enter`/`Espacio`) selecciona la tarjeta; **doble clic** aplica la fuente inmediatamente con el `target` y `scope` activos y cierra el modal.
- **Pie del modal**:
  - **`Restablecer (Por defecto del tema)`** (`RotateCcw`): ejecuta `onApply(undefined, target, scope)` y cierra.
  - **Selector de alcance (`Alcance de aplicación`)**: **`Solo nodo`** (`'node'`, por defecto) o **`Rama`** (`'branch'`).
  - **`Cancelar`**: cierra sin aplicar cambios.
  - **`Aplicar fuente`**: deshabilitado si no hay ninguna fuente seleccionada; ejecuta `onApply(selectedFamily, target, scope)` y cierra.

---

## 3.6. Catálogo completo de las 18 tipografías offline (`src/utils/fonts.ts`)

17 tipografías se cargan localmente mediante paquetes `@fontsource/*` (subconjunto `latin`) importados en `src/utils/fonts.ts`; la número 18 (`DSEG14 Classic`) se declara mediante `@font-face` en `src/index.css` desde el paquete `dseg` (`DSEG14Classic-Regular.woff2` y `DSEG14Classic-Bold.woff2`, `font-display: swap`).

| # | Nombre | ID | Categoría | Pesos locales | Repositorio GitHub (`sourceRepo`) | Licencia |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `Plus Jakarta Sans` | `plus-jakarta-sans` | `Moderna` | `400`, `500`, `600`, `700` | [tokotype/PlusJakartaSans](https://github.com/tokotype/PlusJakartaSans) | `SIL OFL 1.1` |
| 2 | `Source Sans 3` | `source-sans-3` | `Adobe Sans` | `400`, `600`, `700` | [adobe-fonts/source-sans](https://github.com/adobe-fonts/source-sans) | `SIL OFL 1.1` |
| 3 | `Source Serif 4` | `source-serif-4` | `Adobe Serif` | `400`, `600`, `700` | [adobe-fonts/source-serif](https://github.com/adobe-fonts/source-serif) | `SIL OFL 1.1` |
| 4 | `Source Code Pro` | `source-code-pro` | `Adobe Código` | `400`, `600`, `700` | [adobe-fonts/source-code-pro](https://github.com/adobe-fonts/source-code-pro) | `SIL OFL 1.1` |
| 5 | `JetBrains Mono` | `jetbrains-mono` | `Código` | `400`, `500` | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | `SIL OFL 1.1` |
| 6 | `Tinos` | `tinos` | `Times` | `400`, `700` | [google/fonts (apache/tinos)](https://github.com/google/fonts/tree/main/apache/tinos) | `Apache 2.0` |
| 7 | `Special Elite` | `special-elite` | `Máquina` | `400` | [google/fonts (apache/specialelite)](https://github.com/google/fonts/tree/main/apache/specialelite) | `Apache 2.0` |
| 8 | `Comic Neue` | `comic-neue` | `Cómic` | `400`, `700` | [crozynski/comicneue](https://github.com/crozynski/comicneue) | `SIL OFL 1.1` |
| 9 | `Bangers` | `bangers` | `Cómic Título` | `400` | [google/fonts (ofl/bangers)](https://github.com/google/fonts/tree/main/ofl/bangers) | `SIL OFL 1.1` |
| 10 | `Dancing Script` | `dancing-script` | `Cursiva` | `400`, `700` | [impallari/DancingScript](https://github.com/impallari/DancingScript) | `SIL OFL 1.1` |
| 11 | `Caveat` | `caveat` | `Manuscrita` | `400`, `700` | [impallari/Caveat](https://github.com/impallari/Caveat) | `SIL OFL 1.1` |
| 12 | `Orbitron` | `orbitron` | `LED` | `400`, `700` | [theleagueof/orbitron](https://github.com/theleagueof/orbitron) | `SIL OFL 1.1` |
| 13 | `VT323` | `vt323` | `Digital` | `400` | [phoikoi/VT323](https://github.com/phoikoi/VT323) | `SIL OFL 1.1` |
| 14 | `Inconsolata` | `inconsolata` | `Consolas` | `400`, `700` | [googlefonts/Inconsolata](https://github.com/googlefonts/Inconsolata) | `SIL OFL 1.1` |
| 15 | `IBM Plex Mono` | `ibm-plex-mono` | `Mono` | `400`, `700` | [IBM/plex](https://github.com/IBM/plex) | `SIL OFL 1.1` |
| 16 | `UnifrakturMaguntia` | `unifraktur-maguntia` | `Gótica` | `400` | [google/fonts (ofl/unifrakturmaguntia)](https://github.com/google/fonts/tree/main/ofl/unifrakturmaguntia) | `SIL OFL 1.1` |
| 17 | `Pirata One` | `pirata-one` | `Gótica Mod.` | `400` | [rfuenzalida/Pirata](https://github.com/rfuenzalida/Pirata) | `SIL OFL 1.1` |
| 18 | `DSEG14 Classic` | `dseg14-classic` | `Reloj LCD` | `400`, `700` (woff2 local) | [keshikan/DSEG](https://github.com/keshikan/DSEG) | `SIL OFL 1.1` |

---

## 3.7. Sistema multi-imagen (`src/utils/nodeImages.ts`)

### Constantes, límites y retrocompatibilidad
- **`MAX_NODE_IMAGES = 4`**: cada nodo admite entre `0` y `4` imágenes simultáneas. Tanto `getNodeImages` como `buildNodeImageUpdates` filtran entradas sin URL válida y recortan con `.slice(0, MAX_NODE_IMAGES)`.
- **Retrocompatibilidad `imageUrl`**: si un nodo no tiene arreglo `images` pero sí posee `imageUrl`, `getNodeImages` lo normaliza como `[ { id: 'img-0', url: node.imageUrl, position: isCompassPosition(imagePosition) ? imagePosition : 'top', width: imageWidth } ]`.
- **Sincronización automática (`buildNodeImageUpdates`)**: al guardar una lista no vacía, mantiene `imageUrl: clean[0].url` sincronizado con la imagen `#1`. Si la lista queda vacía (`length === 0`), limpia `images`, `imageUrl`, `imagePosition`, `imageWidth`, `imageHeight`, `imageLayoutMode` y `imageGroupPreset` a `undefined`.
- **Generación de ID (`createNodeImageItem`)**: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`.

### Dos modos de distribución (`NodeImageLayoutMode`)
1. **`grouped`** (valor por defecto — `Agrupado (Presets)`): todas las imágenes forman un bloque único que se coloca en la posición del nodo (`imagePosition`) y se maqueta según uno de los 9 presets agrupados.
2. **`per-slot`** (`Por ranura (8 pos.)`): cada imagen ocupa individualmente su propia coordenada (`item.position`, por defecto `'top'`) con su propio ancho (`item.width`) y su propia rotación (`item.rotation`).

### Reglas de `applyImagePreset(images, preset)`
- Para **`stickers`**: fuerza `imageLayoutMode: 'per-slot'`, `imageGroupPreset: 'stickers'`, asigna `position` cíclicamente desde `STICKER_CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']`, `rotation` desde `STICKER_ROTATIONS = [-8, 10, 7, -9]` y `width: item.width || 48`.
- Para **`sides`**: fuerza `imageLayoutMode: 'per-slot'`, `imageGroupPreset: 'sides'`, **elimina `rotation`**, divide con `half = Math.ceil(clean.length / 2)` (primeras `half` a `'left'`, resto a `'right'`) y asigna `width: item.width || 54`.
- Para **`cross`**: fuerza `imageLayoutMode: 'per-slot'`, `imageGroupPreset: 'cross'`, **elimina `rotation`**, asigna `position` cíclicamente desde `CROSS_SIDES = ['top', 'right', 'bottom', 'left']` y asigna `width: item.width || 56`.
- Para los **9 presets restantes** (`row`, `column`, `grid-2x2`, `hero`, `bento`, `stack`, `collage`, `fan`, `arc`): fuerza `imageLayoutMode: 'grouped'`, `imageGroupPreset: preset` y **elimina `rotation`** de cada elemento.

### Los 12 presets explicados uno por uno (`nodeImages.ts` + `NodeImagesBlock.tsx`)

| # | Preset ID | Etiqueta UI | Modo asignado | Comportamiento exacto de composición y renderizado |
| --- | --- | --- | --- | --- |
| 1 | `row` | `Fila` | `grouped` | Valor por defecto. Fila horizontal sin salto (`flex-row flex-nowrap items-center justify-center gap-1.5`). Ancho por imagen: `Math.max(24, Math.floor((totalW - (items.length - 1) * 6) / items.length))`. |
| 2 | `column` | `Columna` | `grouped` | Apilado vertical (`flex-col items-center justify-center gap-1.5`). Ancho por imagen limitado a `Math.min(totalW, 88)`. |
| 3 | `grid-2x2` | `2×2` | `grouped` | Cuadrícula de 2 columnas (`grid grid-cols-2 gap-1.5 items-center justify-items-center`). Ancho de celda: `Math.max(28, Math.floor((totalW - 6) / 2))`. Con exactamente **3 imágenes**, la tercera (`idx === 2`) abarca `col-span-2` con ancho `Math.min(totalW, cellW + 16)`. |
| 4 | `hero` | `Hero` | `grouped` | Primera imagen (`hero`) a ancho completo `totalW` arriba; el resto (`rest`) en una fila inferior centrada con ancho `Math.max(24, Math.floor((totalW - (rest.length - 1) * 6) / Math.max(1, rest.length)))`. |
| 5 | `bento` | `Bento` | `grouped` | Fila horizontal con la primera imagen (`main`) a la izquierda ocupando `Math.max(48, Math.floor(totalW * 0.6))` y el resto (`rest`) apiladas verticalmente a la derecha con `Math.max(26, Math.floor(totalW * 0.36))` y separación `gap-1`. |
| 6 | `stack` | `Pila` | `grouped` | Avatares circulares superpuestos (`rounded-full bg-white p-1.5 border-2 border-white shadow-sm aspect-square overflow-hidden -space-x-3`). Diámetro de cada círculo: `Math.max(30, Math.min(54, Math.floor(totalW * 0.44)))`, `zIndex: idx + 1` y `filter: imageShadowStyle` aplicado al marco circular. |
| 7 | `collage` | `Collage` | `grouped` | Tarjetas blancas tipo polaroid (`bg-white p-1 rounded-md shadow-sm border border-slate-200/80`) superpuestas con `-space-x-3`. Ancho por tarjeta: `Math.max(30, Math.floor(totalW * 0.56))`. Rotaciones fijas cíclicas `COLLAGE_ROTATIONS = [-6, 5, -3, 7]` (en grados), `zIndex: idx + 1` y `filter: imageShadowStyle` en la tarjeta. |
| 8 | `fan` | `Abanico` | `grouped` | Tarjetas blancas pivotadas desde el borde inferior (`transformOrigin: 'bottom center'`), alineadas abajo (`items-end -space-x-3 py-1.5 px-2`). Ancho: `Math.max(28, Math.floor(totalW * 0.44))`. Ángulos `FAN_ANGLES`: 2 → `[-10, 10]`, 3 → `[-14, 0, 14]`, 4 → `[-16, -6, 6, 16]` (respaldo `[-14, 0, 14]`). Desplazamiento vertical `FAN_OFFSETS` (`translateY`): 2 → `[2, 2]`, 3 → `[5, 0, 5]`, 4 → `[7, 1, 1, 7]` (respaldo `[5, 0, 5]`). |
| 9 | `arc` | `Arco` | `grouped` | Fila horizontal sin salto (`flex-row flex-nowrap items-start justify-center gap-1.5 pt-0.5 pb-1`). Ancho por imagen: `Math.max(24, Math.floor((totalW - (items.length - 1) * 6) / items.length))`. Desplazamientos `marginTop` (`arcOffsets`): 2 → `[0, 0]`, 3 → `[12, 0, 12]`, 4 → `[14, 0, 0, 14]` (respaldo `[12, 0, 12]`). |
| 10 | `sides` | `Lados` | `per-slot` | Elimina `rotation`, coloca la primera mitad (`Math.ceil(length / 2)`) en `left` y la segunda mitad en `right`, con ancho por defecto `54px` (`item.width \|\| 54`). |
| 11 | `cross` | `Cruz` | `per-slot` | Elimina `rotation`, reparte cada ranura en sentido horario por `top`, `right`, `bottom`, `left` (`idx % 4`), con ancho por defecto `56px` (`item.width \|\| 56`). |
| 12 | `stickers` | `Stickers` | `per-slot` | Reparte cada ranura por las 4 esquinas `top-left`, `top-right`, `bottom-left`, `bottom-right` (`idx % 4`), aplica rotaciones `[-8, 10, 7, -9]` grados (`idx % 4`) y asigna ancho por defecto `48px` (`item.width \|\| 48`). |

---

## 3.8. Brújula 3×3 de posiciones (`ImagePositionCompass`)

Componente `src/components/molecules/ImagePositionCompass.tsx` basado en `grid grid-cols-3 gap-1.5`. La celda central es un indicador informativo no interactivo con el texto **`NODO`** / **`Texto`**. Las **8 posiciones clicables** exactas (`COMPASS_LABELS` + `data-testid`) son:

| Celda 3×3 | ID (`position`) | `data-testid` | Símbolo | Etiqueta corta (`short`) | Etiqueta brújula (`label`) | Es esquina (`CORNER_POSITIONS`) |
| --- | --- | --- | --- | --- | --- | --- |
| Fila 1, Col 1 | `top-left` | `compass-top-left` | `↖` | `Sup-I` | `Sup-Izq` | Sí |
| Fila 1, Col 2 | `top` | `compass-top` | `↑` | `Arr.` | `Arriba` | No |
| Fila 1, Col 3 | `top-right` | `compass-top-right` | `↗` | `Sup-D` | `Sup-Der` | Sí |
| Fila 2, Col 1 | `left` | `compass-left` | `←` | `Izq.` | `Izquierda` | No |
| Fila 2, Col 2 | *(Centro)* | — | — | — | `NODO` / `Texto` | — |
| Fila 2, Col 3 | `right` | `compass-right` | `→` | `Der.` | `Derecha` | No |
| Fila 3, Col 1 | `bottom-left` | `compass-bottom-left` | `↙` | `Inf-I` | `Inf-Izq` | Sí |
| Fila 3, Col 2 | `bottom` | `compass-bottom` | `↓` | `Abj.` | `Abajo` | No |
| Fila 3, Col 3 | `bottom-right` | `compass-bottom-right` | `↘` | `Inf-D` | `Inf-Der` | Sí |

- **Badges `#1`–`#4`**: en modo `per-slot`, `ContentTab` calcula `getOccupiedCompassMap(nodeImages)` que mapea cada posición ocupada a los índices 1-based de las ranuras asignadas (por ejemplo `#1 #3`). Cada celda ocupada se resalta en azul suave y muestra su píldora de badges; la celda de la ranura activa se muestra en azul sólido (`bg-blue-600 text-white`) con la píldora invertida en blanco.

---

## 3.9. Renderizado real de imágenes en el nodo (`NodeImagesBlock` y `NodeCornerImages`)

Implementado en `src/components/molecules/node/NodeImagesBlock.tsx`.

### Reglas de rotación y resolución de ranura
- **Rotación individual (`item.rotation`)**: `renderItemImg` recibe `allowRotation = false` por defecto. **Solo en modo `per-slot`** (`!isGrouped`) se pasa `allowRotation = true`, aplicando `transform: rotate(${item.rotation}deg)`. En modo `grouped`, la rotación por ranura se ignora (y los presets `collage`/`fan` aplican sus propios ángulos sobre el marco blanco contenedor).
- **Filtro `getImagesForSlot`**:
  - En modo `per-slot`, la ranura `'between'` siempre devuelve lista vacía (`items: []`), y las imágenes sin `position` caen en `'top'`.
  - En modo `grouped`, si `imagePosition === 'background'`, `getImagesForSlot` devuelve vacío (`items: []`); si `!imagePosition` o `imagePosition === 'fit'`, el bloque se renderiza en `'top'`.
- **1 sola imagen en modo `grouped`**: se renderiza como `<img>` directa sin contenedor flex de preset.

### Espaciado, anchos base y `overflow` de `NodeImagesBlock`

| Ranura (`slot`) | Clase de espaciado | Ancho base `grouped` | Ancho base `per-slot` |
| --- | --- | --- | --- |
| `top` | `w-full flex justify-center mb-1.5` | `node.imageWidth \|\| 140` px | `72px` (o `item.width`) |
| `bottom` | `w-full flex justify-center mt-1.5` | `node.imageWidth \|\| 140` px | `72px` (o `item.width`) |
| `between` | `w-full flex justify-center my-1.5` | `node.imageWidth \|\| 140` px | *(No se renderiza)* |
| `left` | `shrink-0 flex items-center justify-center mr-1.5` | `node.imageWidth \|\| 100` px | `56px` (o `item.width`) |
| `right` | `shrink-0 flex items-center justify-center ml-1.5` | `node.imageWidth \|\| 100` px | `56px` (o `item.width`) |

- **Control de desbordamiento (`overflowClass`)**: utiliza `overflow-visible` cuando hay sombra #2 (`imageShadowStyle`) o cuando en modo `grouped` el preset es `collage`, `fan`, `arc` o `stack`; en el resto de combinaciones utiliza `overflow-hidden`.
- **Sombra #2 en presets de tarjeta/avatar**: en `stack`, `collage` y `fan`, `filter: imageShadowStyle` se aplica además al contenedor con fondo blanco de cada ficha para que la sombra siga la silueta del marco o círculo.

### Renderizado de las 4 esquinas (`NodeCornerImages`)
Cada esquina ocupada se monta como capa absoluta `z-20 pointer-events-none flex items-center justify-center` con `data-testid="node-corner-${corner}"`:

| Esquina | Clases de posicionamiento absoluto | Ancho base `grouped` | Ancho base `per-slot` | Marco compacto en `per-slot` |
| --- | --- | --- | --- | --- |
| `top-left` | `-top-4 -left-4` | `Math.min(node.imageWidth \|\| 88, 110)` px | `Math.min(items[0]?.width \|\| 48, 96)` px | `bg-white/95 p-0.5 rounded-lg border border-white shadow-sm` |
| `top-right` | `-top-4 -right-4` | `Math.min(node.imageWidth \|\| 88, 110)` px | `Math.min(items[0]?.width \|\| 48, 96)` px | `bg-white/95 p-0.5 rounded-lg border border-white shadow-sm` |
| `bottom-left` | `-bottom-4 -left-4` | `Math.min(node.imageWidth \|\| 88, 110)` px | `Math.min(items[0]?.width \|\| 48, 96)` px | `bg-white/95 p-0.5 rounded-lg border border-white shadow-sm` |
| `bottom-right` | `-bottom-4 -right-4` | `Math.min(node.imageWidth \|\| 88, 110)` px | `Math.min(items[0]?.width \|\| 48, 96)` px | `bg-white/95 p-0.5 rounded-lg border border-white shadow-sm` |

---

## 3.10. Modal `Galería Vectorial Interna` (`VectorGalleryModal` + `vectorGallery.ts`)

Carga **297 archivos `.svg` reales** empaquetados localmente mediante `import.meta.glob('../assets/gallery/**/*.svg', { query: '?raw', import: 'default', eager: true })` y los convierte a `data:image/svg+xml;utf8,...` para funcionar 100% sin conexión.

- **Cabecera**: título **`Galería Vectorial Interna`**, subtítulo **`297 ilustraciones SVG 100% offline — temáticas, bocetos, personajes, marcas (SVGL), videojuegos (RPG Awesome) y doodles (Mega Doodles Pack)`**.
- **Barra contextual de ranuras** (visible cuando `currentImageCount > 0`):
  - Badge azul: **`Nodo actual: X/4`** (`MAX_NODE_IMAGES = 4`).
  - Etiqueta **`Al elegir un SVG:`** y selector de modo: **`Añadir a #{X+1}`** (se deshabilita con el texto **`Lleno (4/4)`** cuando ya existen 4 imágenes) y **`Reemplazar #{min(activeSlotIndex + 1, currentImageCount)}`**.
- **Buscador**: placeholder `"Buscar ilustración (ej. ideas, equipo, cohete, líder, IA)..."`; filtra en minúsculas por `title`, `tags`, `category` y `collection`.

### 7 pestañas de colección (`COLLECTION_TABS`) con conteos reales

| # | Pestaña (`label`) | ID (`collection`) | Conteo real | Etiqueta corta en tarjeta | Acepta color de acento (`supportsAccent`) |
| --- | --- | --- | --- | --- | --- |
| 1 | `Todas` | `all` | **297** | *(La propia de cada ítem)* | Sí (visible el selector para los 64 ítems compatibles) |
| 2 | `Temáticas` | `tematicas` | **34** | `SVG` | No |
| 3 | `Bocetos` | `bocetos` | **10** | `Boceto` | Sí (los 10) |
| 4 | `Personajes` | `personajes` | **6** | `Persona` | Sí (los 6) |
| 5 | `Marcas (SVGL)` | `marcas` | **48** | `Marca` | No |
| 6 | `Videojuegos (RPG)` | `videojuegos` | **48** | `RPG` | Sí (los 48) |
| 7 | `Doodles` | `doodles` | **151** | `Doodle` | No |

### Los 8 colores de acento (`VECTOR_GALLERY_ACCENTS`)
El selector **`Acento:`** (`showAccentPicker`) se muestra únicamente en las pestañas **`all`**, **`bocetos`**, **`personajes`** y **`videojuegos`** (permanece oculto en `tematicas`, `marcas` y `doodles`). Reemplaza en vivo el color base `#2563eb` (sin distinguir mayúsculas/minúsculas) en los **64 ítems con `supportsAccent: true`** (10 `bocetos` + 6 `personajes` + 48 `videojuegos`), validando el valor con la expresión regular `/^#[0-9a-fA-F]{3,8}$/` (respaldo `#2563eb`).

| # | Nombre | Hexadecimal exacto | Estado inicial |
| --- | --- | --- | --- |
| 1 | `Azul` | `#2563eb` | Seleccionado por defecto |
| 2 | `Verde` | `#16a34a` | — |
| 3 | `Ámbar` | `#d97706` | — |
| 4 | `Naranja` | `#ea580c` | — |
| 5 | `Rojo` | `#dc2626` | — |
| 6 | `Violeta` | `#7c3aed` | — |
| 7 | `Magenta` | `#db2777` | — |
| 8 | `Oscuro` | `#0f172a` | — |

### Categorías temáticas (`VECTOR_CATEGORIES`) con conteos reales

| # | Etiqueta (`label`) | ID (`category`) | Ítems en `GALLERY_METADATA` (146) | Ítems en `doodles` (151) | Total real en galería |
| --- | --- | --- | --- | --- | --- |
| 1 | `Todas` | `todas` | 146 | 151 | **297** |
| 2 | `Negocios` | `negocios` | 28 | 0 | **28** |
| 3 | `Tecnología` | `tecnologia` | 42 | 0 | **42** |
| 4 | `Educación` | `educacion` | 15 | 0 | **15** |
| 5 | `Creatividad` | `creatividad` | 23 | 151 | **174** |
| 6 | `Personas` | `personas` | 17 | 0 | **17** |
| 7 | `Metas` | `metas` | 21 | 0 | **21** |

### Atribución GitHub y licencias (`VECTOR_COLLECTION_SOURCES`)

El pie del modal (**`Origen y licencias:`**) muestra el enlace y licencia de la colección activa cuando hay una pestaña específica seleccionada; en la pestaña **`Todas`** muestra los tres repositorios externos (`pheralb/svgl`, `nagoshiashumari/Rpg-Awesome`, `MariaLetta/mega-doodles-pack`) junto a la píldora **`Internas · MIT`**.

| Colección ID | Nombre (`name`) | Repositorio GitHub (`repo`) | URL (`url`) | Licencia (`license`) |
| --- | --- | --- | --- | --- |
| `tematicas` | `FreeMind Map Studio (Interno)` | — | — | `MIT` |
| `bocetos` | `FreeMind Map Studio (Interno)` | — | — | `MIT` |
| `personajes` | `FreeMind Map Studio (Interno)` | — | — | `MIT` |
| `marcas` | `SVGL` | `pheralb/svgl` | [https://github.com/pheralb/svgl](https://github.com/pheralb/svgl) | `MIT` |
| `videojuegos` | `RPG Awesome` | `nagoshiashumari/Rpg-Awesome` | [https://github.com/nagoshiashumari/Rpg-Awesome](https://github.com/nagoshiashumari/Rpg-Awesome) | `BSD-2-Clause / CC BY 3.0` |
| `doodles` | `Mega Doodles Pack` | `MariaLetta/mega-doodles-pack` | [https://github.com/MariaLetta/mega-doodles-pack](https://github.com/MariaLetta/mega-doodles-pack) | `CC BY-SA 4.0` |

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, rango, conteo, licencia y comportamiento:
- `src/components/organisms/toolpanel/ContentTab.tsx`
- `src/components/molecules/CompactTextToolbar.tsx`
- `src/components/molecules/CompactTextShadowControl.tsx`
- `src/components/molecules/FontFamilySelector.tsx`
- `src/components/Modals/FontGalleryModal.tsx`
- `src/utils/fonts.ts`
- `src/index.css` (`@font-face` de `DSEG14 Classic`)
- `src/utils/nodeImages.ts`
- `src/components/molecules/ImagePositionCompass.tsx`
- `src/components/molecules/node/NodeImagesBlock.tsx`
- `src/components/molecules/node/NodeHeaderRow.tsx` (`computeNodeTextShadow`, `computeNodeImageShadow`, propagación `applyTextShadowToBody`)
- `src/components/molecules/TagManager.tsx`
- `src/components/Modals/VectorGalleryModal.tsx`
- `src/utils/vectorGallery.ts`
- `src/assets/gallery/` (conteo exacto de archivos `.svg` en las 6 subcarpetas)


---

## Actualizaciones `v3.3–v3.5`

- **Atributos estructurados (`clave = valor`):** tipos `Texto`, `Número`, `Fecha` y `Enlace` en `Texto → Atributos`, reordenables, toggle `hideAttributes` por nodo y `hideAllAttributes` en `[Vista ▾]`, round-trip XML `<attribute NAME VALUE TYPE/>` en `.mm` y tabla Markdown.
- **Enlaces internos y Markdown inline:** `Fijar Ancla de Enlace` → `Enlazar hacia Ancla`, selector rápido en `Texto`, salto entre mapas (`map:<id>#<nodeId>`) y enlaces clicables `[texto](url|#id)` con despliegue automático de ancestros.
- **Detalles colapsables y `Minimizar nodo`:** triángulo `▾`/`▸` individual sobre `body` y modo compacto truncado (`•••`) con tooltip completo en hover.
- **Fórmulas matemáticas LaTeX (`KaTeX` offline lazy):** `$...$` y `$$...$$` en nodos y notas Markdown (con aviso ámbar si hay error de sintaxis y sin confundir precios `$100`).
- **Fórmulas calculadas seguras (`=SUM`, `=AVG`, `=COUNT`, `=MIN`, `=MAX`):** válidas como fórmula pura (`=SUM(hijos)`), con etiqueta (`Presupuesto: =SUM(hijos)`) o en `Cuerpo / Subtexto`, con detección de ciclos (`#CICLO!`) y badge `fx`.
- **Fechas límite y subpanel `Tareas del Mapa`:** selector `Fecha límite (Tarea)` y casilla `Completada` en `Metadatos y Visibilidad`, badges en lienzo (rojo/ámbar/verde) y sección plegable consolidada al final de la pestaña `Texto`.
