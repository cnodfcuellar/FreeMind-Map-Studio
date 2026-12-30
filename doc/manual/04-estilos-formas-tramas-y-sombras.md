# Capítulo 4 — Estilos, Formas, Tramas, Bordes, Aristas y Sombras

La pestaña **`Estilos`** del Panel de Propiedades (`ToolPanel` → `FormatTab.tsx`) concentra la identidad visual de cada nodo: su geometría exterior, relleno, borde, trazo de arista hacia los hijos y propagación masiva. Las secciones de fondo, borde y geometría comparten moléculas reutilizables con la pestaña **`Nubes`** (`CloudsTab.tsx`), y el nodo participa además en un **sistema de 6 sombras independientes** con controles propios para texto, imagen, tarjeta, nube, aristas y conectores libres.

---

## 4.1. Estructura de la pestaña `Estilos` (`FormatTab.tsx`)

### Acceso
- **Panel derecho (`Panel de Propiedades`) → pestaña `Estilos`** (icono de paleta; es la pestaña activa por defecto al abrir el panel cuando no hay parámetro `?tab=` en la URL).
- Si no hay ningún nodo seleccionado, el panel muestra el aviso *"Ningún nodo seleccionado"* y pide hacer clic en un nodo.

### Cabecera y comportamiento de acordeones
La barra superior muestra la etiqueta **`Formato Visual del Nodo`** y dos enlaces de control global:
- **`Desplegar todo`**: abre las 5 secciones simultáneamente.
- **`Plegar todo`**: cierra las 5 secciones simultáneamente.

| Orden | Sección (`CollapsibleSection`) | Subtítulo literal | Estado inicial | Badge dinámico en cabecera |
| --- | --- | --- | --- | --- |
| 1 | **`Forma y Geometría`** | `Geometría exterior y dimensiones` | **Abierta** | Píldora azul con `selectedNode.shape` o `Burbuja` |
| 2 | **`Fondo y Relleno`** | `Color, degradado, trama o imagen` | Plegada | Muestra circular `w-3.5 h-3.5` si existe `selectedNode.color` |
| 3 | **`Bordes y Contorno`** | `Grosor, color y estilo de línea` | Plegada | Muestra circular `w-3.5 h-3.5` si existe `selectedNode.borderColor` |
| 4 | **`Aristas y Propagación`** | `Estilo de línea hacia los hijos` | Plegada | Sin badge |
| 5 | **`Disposición de Hijos y Numeración`** | `Layout híbrido y numeración por rama` | Plegada | Sin badge |

> **Copiar / Pegar formato (`v3.1`)**: además de la propagación a hijos/hermanos en la sección 4, el editor soporta copiar y pegar el paquete completo de estilo del nodo (`extractNodeStyleBundle`) con **`Alt+Shift+C`** y **`Alt+Shift+V`** desde teclado, desde el menú contextual del lienzo o desde la barra flotante de selección múltiple (aplicación en lote).

### Sección 5 — `Disposición de Hijos y Numeración` (`ChildLayoutSelector mode="branch"`)
Implementada en `v3.2` (`#11` y `#07`), permite configurar la estructura **exclusivamente para los hijos del nodo seleccionado** sin alterar el resto del mapa:
- **Indicador de herencia**: mientras el nodo no tenga `childLayout` propio muestra la píldora **`Hereda: <layout global>`**; cuando tiene una disposición personalizada aparece el botón **`↶ Heredar`** para eliminar el override (`childLayout: undefined`).
- **Cuadrícula `4×2` de direcciones**: `Izquierda`, `Derecha`, `Ambos ↔`, `Ambos ↕`, `Arriba ↑`, `Abajo ↓`, `Árbol ↑` y `Árbol ↓`.
- **Alineación del padre** (visible cuando el flujo no es `Árbol ↑/↓`): `Inicio`, `Centro` o `Fin`.
- **Densidad (filas / columnas)** (visible en `left`, `right`, `up` y `down`): `Simple (1×)` o `Doble (2×)`.
- **Numeración de esta rama**: 5 botones (`Her.`, `No`, `1.2`, `I.II`, `A.B`) que permiten anular o reactivar la numeración automática únicamente en esa subrama.

> **Nota sobre la paleta compartida (`ColorPicker.tsx`)**: todos los selectores de color documentados en este capítulo incluyen un `<input type="color">`, un visor hexadecimal en mayúsculas (muestra `RGBA` para valores `rgba(...)` o `Auto` si no hay valor asignado), un enlace **`Reset`** (solo visible cuando el color tiene valor y existe `onClear`) y una cuadrícula `8×2` de **16 presets fijos (`EDUCATIONAL_COLOR_PRESETS`)**:
> - **Fila 1 (8 fondos de estudio)**: `#ffffff`, `#dbeafe`, `#dcfce7`, `#fef08a`, `#ffedd5`, `#fee2e2`, `#f3e8ff`, `#f1f5f9`.
> - **Fila 2 (8 tintas y énfasis)**: `#0f172a`, `#2563eb`, `#16a34a`, `#d97706`, `#ea580c`, `#dc2626`, `#7c3aed`, `#db2777`.

---

## 4.2. Sección 1 — Forma y Geometría (`NodeShapeSection.tsx`)

### Selector de las 10 formas de nodo (`ShapeSelector.tsx`)
La cabecera muestra **`Forma activa:`** junto con una píldora azul que exhibe el nombre completo sin truncar (por defecto `Burbuja` si `shape` no está definido). Debajo se despliega una cuadrícula **`5×2`** de 10 botones de icono (`h-10`) con `title` y `aria-label` nativos:

| # | `NodeShape` | Nombre literal | Motor de renderizado | Relleno / geometría base en `nodeStyleUtils.ts` y `NodeBackgroundRenderer.tsx` | Panel de cualidades específicas |
| --- | --- | --- | --- | --- | --- |
| 1 | `bubble` | `Burbuja` | CSS + cola SVG | `borderRadius`: `24px` (raíz) / `16px` (resto); padding `5px 10px`; sombra base `0 4px 14px -2px rgba(0,0,0,0.10), 0 2px 6px -1px rgba(0,0,0,0.06)` salvo `nodeShadow === false` | `BubbleTailControl.tsx` (`Estilo de Bocadillo`) |
| 2 | `fork` | `Horquilla` | CSS + SVG (`NodeForkHooks.tsx`) | Fondo transparente, sin sombra de caja, `borderRadius: 0px`, `paddingBottom: 4px`, línea inferior de `borderWidth` (si `> 0`) o **`2.5px`** por defecto | Acordeón inline `Anatomía de Horquilla` |
| 3 | `rectangle` | `Rectángulo` | CSS (`sharp`/`rounded`) o SVG (`bevel`/`concave`) | `borderRadius` calculado por `computeRectangleBorderRadius`; en modo SVG: `padding: 6px 14px` | `RectangleCornerControl.tsx` (`Cualidades del Rectángulo`) |
| 4 | `square` | `Cuadrado` | CSS (`0°` `sharp`/`rounded`) o SVG (`bevel`/`concave` o `45°`) | Mismo cálculo de esquinas; rotado `45°` se dibuja como rombo con `padding: 0px` y `textAlign: center` | `RectangleCornerControl.tsx` (`Cualidades del Cuadrado`, incluye `Cuadrado 0°` / `Rombo 45°`) |
| 5 | `oval` | `Óvalo` | CSS (`0°` o texto rotado) o SVG (rotado + texto horizontal) | `borderRadius: 50%` en modo CSS; padding dinámico vía `computeOvalPadding` | `OvalQualitiesControl.tsx` (`Cualidades del Óvalo (Elipse)`) |
| 6 | `circle` | `Círculo` | CSS | `borderRadius: 9999px` | Sin controles anatómicos extra |
| 7 | `pill` | `Píldora` | CSS | `borderRadius: 9999px`; base `paddingLeft/Right: 20px` (y cálculo inscrito en `computePillPadding`) | Sin controles anatómicos extra |
| 8 | `hexagon` | `Hexágono` | SVG `<polygon>` | `inset = Math.min(w * 0.28, Math.max(28, h * 0.58))`; `paddingLeft/Right: 32px` | Sin controles anatómicos extra |
| 9 | `arrow` | `Flecha` | SVG `<polygon>` | Polígono cardinal calculado por `computeArrowPolygonPoints`; padding dinámico vía `computeArrowContentPadding` | `ArrowQualitiesControl.tsx` (`Cualidades de la Flecha`) |
| 10 | `star` | `Estrella` | SVG `<polygon>` | 10 vértices alternando radio exterior `(Rx, Ry)` y radio interior `(Rx × 0.44, Ry × 0.44)`; `padding: 24px 28px`, `textAlign: center` | Sin controles anatómicos extra |

> **Nota sobre la regla de diseño de `Hexágono`**: según `doc/DESIGN.md`, el contenido del hexágono se ciñe al polígono con texto acotado al `68%` centrado e imágenes de contenido topadas a `96px` para que no desborden las puntas laterales.

### Dimensiones personalizadas (`W` / `H`)
Debajo del selector de formas, la fila **`Dimensiones (Ancho / Alto):`** permite fijar dimensiones fijas en píxeles o dejar el cálculo automático:
- Cuando no hay valor personalizado, muestra el texto **`Automático al texto`**.
- Cuando existe `customWidth` o `customHeight`, aparece el botón **`Resetear a Auto`** (asigna `undefined` a ambos campos).

| Campo | Prefijo / Unidad | Tipo | `min` | `max` | `step` | Placeholder | Regla de guardado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ancho (`customWidth`) | `W` / `px` | `number` | `0` | `600` | `10` | `Auto` | Entero `> 0`; `0`, vacío o `NaN` restablece a `undefined` |
| Alto (`customHeight`) | `H` / `px` | `number` | `0` | `400` | `10` | `Auto` | Entero `> 0`; `0`, vacío o `NaN` restablece a `undefined` |

---

### 4.2.1. Burbuja (`bubble`) — `BubbleTailControl.tsx`
Visible únicamente cuando `(selectedNode.shape || 'bubble') === 'bubble'`. También se reutiliza en **`Nubes`** para nubes de tipo `Burbuja`. Cabecera: **`Estilo de Bocadillo`** con badge verde **`1 Clic`**.

#### 3 Presets rápidos (`1 Clic`)
| Botón | Subtítulo | `tailStyle` | `tailLength` | `tailWidth` | Condición de estado activo |
| --- | --- | --- | --- | --- | --- |
| **`Clásico`** | `Recta` | `'straight'` | `20px` | `20px` | `(node.tailStyle \|\| 'straight') === 'straight'` |
| **`Cómic`** | `Curva` | `'curved'` | `26px` | `24px` | `node.tailStyle === 'curved'` |
| **`Pensar`** | `Nube` | `'thought'` | `36px` | `22px` | `node.tailStyle === 'thought'` |

#### Orientación cardinal (`Hacia dónde apunta:`)
Cuadrícula de 5 botones (`tailSide`): **`Auto`** (`auto`), **`Abajo`** (`bottom`), **`Arriba`** (`top`), **`Izq`** (`left`), **`Der`** (`right`). En modo `auto`, `resolveBubbleTailSide` (`src/utils/bubbleTailUtils.ts`) apunta hacia el lado opuesto de la rama:
- Nodo en rama `left` → cola en `right`.
- Nodo en rama `right` → cola en `left`.
- Nodo en rama `bottom` → cola en `top`.
- Nodo en rama `top` → cola en `bottom`.
- Resto de casos → cola en `left`.

#### Acordeón `Ajustes milimétricos avanzados` / `Ocultar ajustes milimétricos`
| Slider | Propiedad | Rango | `step` | Valor por defecto (render y UI) | Botón `Reset` |
| --- | --- | --- | --- | --- | --- |
| **`Longitud de punta`** | `tailLength` | `0–64 px` | `2 px` | `18px` (`0px` oculta la cola) | Sí (`undefined`) |
| **`Ancho de base`** | `tailWidth` | `8–54 px` | `2 px` | `18px` | Sí (`undefined`) |
| **`Posición en el borde`** | `tailOffset` | `15–85 %` | `5 %` | `50%` (clamp interno en `10–90 %`) | Sí (`undefined`) |

En estilo **`Pensar`** (`thought`), la cola se dibuja como 3 círculos SVG alineados con radios `r1 = max(4.5, min(W * 0.34, L * 0.22))`, `r2 = max(3.2, min(W * 0.24, L * 0.15))` y `r3 = max(2.2, min(W * 0.16, L * 0.10))`.

---

### 4.2.2. Horquilla (`fork`) — `NodeShapeSection.tsx` + `NodeForkHooks.tsx`
Visible únicamente cuando `selectedNode.shape === 'fork'`. Cabecera: **`Anatomía de Horquilla`** con badge verde **`1 Clic`**.

#### 3 Presets rápidos (`1 Clic`)
| Botón | Subtítulo | `forkHooks` | `forkHookHeight` | `forkCornerStyle` | `forkPreset` |
| --- | --- | --- | --- | --- | --- |
| **`⊔ Clásica`** | `Recta 90°` | `'both'` | `6px` | `'sharp'` | `'classic'` |
| **`╰ Orgánica`** | `Curva` | `'both'` | `8px` | `'rounded'` | `'organic'` |
| **`─ Plana`** | `Sin ganchos` | `'none'` | `0px` | No lo modifica | `'flat'` |

#### Distribución de ganchos (`Ganchos laterales:`)
Cuadrícula de 4 botones (`forkHooks`, por defecto `'both'`; al pulsar cualquiera limpia `forkPreset: undefined`):
- **`⊔ Ambos`** (`both`): gancho vertical izquierdo y derecho.
- **`└ Padre`** (`parent`): gancho únicamente en el lado orientado hacia el nodo padre (izquierdo si `side !== 'left'`; derecho si `side === 'left'`).
- **`┘ Hijos`** (`children`): gancho únicamente en el lado orientado hacia los hijos (derecho si `side !== 'left'`; izquierdo si `side === 'left'`).
- **`─ Ninguno`** (`none`): subrayado horizontal puro sin ganchos verticales.

#### Acordeón `Ajustes milimétricos avanzados` / `Ocultar ajustes milimétricos`
- **`Altura del gancho`** (`forkHookHeight`): slider `2–24 px`, paso `2 px`, valor por defecto `6px`, botón `Reset` (`undefined`). En renderizado (`NodeForkHooks.tsx`), si `hookHeight <= 0` se suprimen ambos ganchos.
- **`Forma de la esquina / codo:`** (`forkCornerStyle`, por defecto `'sharp'`):
  - **`└ Recta 90°`** (`sharp`): vértices rectos (`strokeLinecap: square`, `strokeLinejoin: miter`).
  - **`╰ Redonda`** (`rounded`): curva cuadrática con radio `r = min(hookHeight * 0.8, 6, w / 4)` (`strokeLinecap/Linejoin: round`).
  - **`⌞ 45° Bisel`** (`bevel`): chaflán recto con recorte `b = min(hookHeight * 0.6, 5, w / 4)`.

> **Nota de renderizado en `NodeForkHooks.tsx`**: el trazado SVG de horquilla usa `strokeWidth` igual a `borderWidth` (o `2.5px` si no está definido o es `0`) y traduce `dashed` a `strokeDasharray: "5 3"` y `dotted` a `"2 2.5"`.

---

### 4.2.3. Rectángulo (`rectangle`) y Cuadrado (`square`) — `RectangleCornerControl.tsx`
Visible cuando `selectedNode.shape` es `'rectangle'` o `'square'`. También se reutiliza en **`Nubes`** cuando la nube usa forma `Rectángulo`. Cabecera: **`Cualidades del Rectángulo`** o **`Cualidades del Cuadrado`** con badge verde **`1 Clic`**.

#### Orientación exclusiva para `Cuadrado` (`square`)
| Botón | Subtítulo | `squareRotation` | `squareKeepTextHorizontal` | Efecto visual |
| --- | --- | --- | --- | --- |
| **`▢ Cuadrado`** | `0° estándar` | `0` | `true` | Caja cuadrada alineada horizontalmente |
| **`◇ Rombo`** | `45° decisión` | `45` | `true` | Polígono SVG en rombo de decisión manteniendo el texto recto |

#### Fila única de 4 tipos de esquina (`1 Clic`)
Al seleccionar `rounded`, `bevel` o `concave` cuando el radio actual es `0`, se asigna automáticamente su radio por defecto:

| Botón | `rectCornerStyle` | Radio por defecto | `rectPreset` asignado | Subtítulo dinámico | Renderizado |
| --- | --- | --- | --- | --- | --- |
| **`▢ Recta`** | `'sharp'` | `0px` (fuerza `rectRadius: 0`) | `'sharp'` | `0px` | CSS `border-radius: 0px` |
| **`▢ Redonda`** | `'rounded'` | `8px` | `'smooth'` | `<radio>px` | CSS `border-radius` por esquina |
| **`⬡ Bisel`** | `'bevel'` | `6px` | `'bevel'` | `<radio>px` | Path SVG de chaflán recto |
| **`▢ Cóncava`** | `'concave'` | `10px` | `undefined` | `<radio>px` | Path SVG con arco invertido (`sweep-flag = 0`) |

#### Acordeón `Calibración de radio y asimetría`
- **`Radio / Bisel:`**:
  - Badge con valor `<radio>px` y botón **`Reset`** (restablece a `8px`).
  - Slider `min="0"`, `max="32"`, `step="1"` (`px`).
  - Botones stepper **`−`** (`-2px`) y **`+`** (`+2px`).
  - En el rombo (`squareRotation: ±45`), `computeRhombusSvgPath` acota visualmente el radio efectivo a `Math.min(config.radius, 14)`.
- **`Esquinas activas (asimetría):`**:
  - Matriz **`2×2`** independiente: **`⌜ Sup-Izq`** (`rectCornerTopLeft`), **`⌝ Sup-Der`** (`rectCornerTopRight`), **`⌞ Inf-Izq`** (`rectCornerBottomLeft`), **`⌟ Inf-Der`** (`rectCornerBottomRight`).
  - Cada esquina alterna entre activa (estilo aplicado + icono de check) y desactivada (ángulo recto **`90°`**).
  - Cuando al menos una esquina está desactivada, aparece el enlace **`Activar todas (4)`** que restablece las 4 a `true`.

---

### 4.2.4. Óvalo (`oval`) — `OvalQualitiesControl.tsx`
Visible únicamente cuando `selectedNode.shape === 'oval'`. También se reutiliza en **`Nubes`** cuando la nube usa forma `Óvalo`. Cabecera: **`Cualidades del Óvalo (Elipse)`** con badge verde **`1 Clic`**.

#### 3 Presets rápidos de orientación (`1 Clic`)
| Botón | Subtítulo | `ovalPreset` | `ovalRotation` | `ovalKeepTextHorizontal` |
| --- | --- | --- | --- | --- |
| **`⬭ Horiz.`** | `0° clásico` | `'horizontal'` | `0°` | `true` |
| **`⬭ Inclinado`** | `15° dinámico` | `'tilted'` | `15°` | `true` |
| **`⬯ Vertical`** | `90° insignia` | `'vertical'` | `90°` | `true` |

#### Switch `Texto siempre horizontal`
Descripción: *"Mantiene el texto legible aunque la elipse gire"*. Controla `ovalKeepTextHorizontal` (activo por defecto: `node.ovalKeepTextHorizontal !== false`).
- **Activado + `rotation !== 0`**: renderiza la elipse en capa SVG rotada (`rotate(angle cx cy)`) dejando el texto recto en horizontal (`isOvalSvgShape`).
- **Desactivado + `rotation !== 0`**: aplica `transform: rotate(angle deg)` al contenedor CSS completo, girando el texto junto con la elipse.

#### Acordeón `Calibración de grados y esbeltez`
- **`Ángulo exacto:`** (`ovalRotation`):
  - Badge `<ángulo>°` y botón **`Reset`** (vuelve a `0°`).
  - Slider `min="-90"`, `max="90"`, `step="1"` (la función `handleRotationChange` hace clamp interno en `-180°` a `+180°`, por lo que valores fuera de `±90°` guardados en datos se preservan).
  - Botones stepper **`−`** (`-5°`) y **`+`** (`+5°`).
  - 4 botones de atajo rápido: **`-45°`**, **`-15°`**, **`+15°`**, **`+45°`**.
- **`Esbeltez / Proporción:`** (`ovalRatio`, por defecto `'classic'`):

| Botón | `ovalRatio` | Etiqueta de proporción | Padding horizontal base (`computeOvalPadding`) | Padding vertical base |
| --- | --- | --- | --- | --- |
| **`Clásico`** | `'classic'` | `3:2` | `22px` | `6px` |
| **`Esbelto`** | `'slender'` | `2:1` | `34px` | `5px` |
| **`Cápsula`** | `'capsule'` | `3:1` | `14px` | `10px` |

Cuando se pasan `width` y `height`, `computeOvalPadding` asegura un mínimo de `Math.max(baseX, Math.round(width * 0.15))` en horizontal y `Math.max(baseY, Math.round(height * 0.15))` en vertical.

---

### 4.2.5. Flecha (`arrow`) — `ArrowQualitiesControl.tsx`
Visible únicamente cuando `selectedNode.shape === 'arrow'`. Cabecera: **`Cualidades de la Flecha`** con badge verde **`1 Clic`**.

#### 4 Direcciones rápidas (`1 Clic`)
Al pulsar cualquiera, establece `arrowDirection` y desactiva `arrowAutoOrient: false`:
- **`→ Derecha`** (`right`, subtítulo `→ flujo`)
- **`← Izq.`** (`left`, subtítulo `← retorno`)
- **`↑ Arriba`** (`up`, subtítulo `↑ ascenso`)
- **`↓ Abajo`** (`down`, subtítulo `↓ jerarquía`)

#### Switch `Auto-orientación según rama`
Descripción: *"Apunta a la izquierda si el nodo está en rama izquierda"*. Controla `arrowAutoOrient` (por defecto `false`). Cuando está activo, `resolveArrowConfig` (`src/utils/arrowShapeUtils.ts`) fija `effectiveDirection = 'left'` si `node.side === 'left'` y `'right'` en el resto de casos.

#### Acordeón `Calibración de punta, cola y doble punta`
- **`Estilo de cola trasera:`** (cuadrícula de 3 botones):
  - **`❮ Con muesca`** (`arrowTailStyle: 'notch'`, `arrowBidirectional: false`).
  - **`| Plana (Señal)`** (`arrowTailStyle: 'flat'`, `arrowBidirectional: false`).
  - **`↔ Doble punta`** (`arrowTailStyle: 'notch'`, `arrowBidirectional: true`).
- **`Proporción de punta:`** (`arrowTipRatio`):
  - Slider `min="15"`, `max="50"`, `step="1"` (porcentaje entero almacenado como `0.15` a `0.50`).
  - Valor por defecto: **`32%`** (`DEFAULT_ARROW_TIP_RATIO = 0.32`).
  - Botón **`Restablecer`**: vuelve a `DEFAULT_ARROW_TIP_RATIO` (`32%`).
  - Geometría en `computeArrowPolygonPoints`:
    - Horizontal (`left`/`right`): `arrowTip = Math.min(w * tipRatio, Math.max(28, h * 0.7))` y `notch = Math.min(w * (tipRatio * 0.5), Math.max(14, h * 0.4))`.
    - Vertical (`up`/`down`): `arrowTipY = Math.min(h * tipRatio, Math.max(24, w * 0.65))` y `notchY = Math.min(h * (tipRatio * 0.5), Math.max(12, w * 0.35))`.

---

## 4.3. Sección 2 — Fondo y Relleno (`NodeBackgroundSection.tsx`)

El tipo activo `bgType` se resuelve como `selectedNode.bgType || (selectedNode.bgImageUrl ? 'image' : 'color')`.

> **Importante**: la **Sombra #3 del Nodo** (*Sombra del Contorno*) **no** está en esta sección, sino dentro de la Sección 3 (**`Bordes y Contorno`**, `NodeBorderSection.tsx`).

### Selector de 5 modos (`BackgroundModeSelector.tsx`)
Cuadrícula de 5 botones compartida con `Nubes`:

| Modo (`NodeBackgroundType`) | Etiqueta literal | Tooltip (`title`) | Controles que muestra |
| --- | --- | --- | --- |
| `color` | `Sólido` | `Color sólido` | `ColorPicker` `Color de Fondo` (con `Reset`) |
| `gradient` | `Degrad.` | `Gradiente / Degradado` | `GradientControls` |
| `pattern` | `Trama` | `Trama SVG` | `PatternControls` |
| `image` | `Imagen` | `Imagen de fondo` | `ImageBackgroundControls` |
| `transparent` | `Transp.` | `Transparente (sin relleno)` | Sin subcontroles (`backgroundColor: transparent`, `backgroundImage: none`) |

### Modo `Degrad.` (`GradientControls.tsx`)
- **`Color Inicial`** (`gradientColor1`): default en UI `#3b82f6` (en `nodeStyleUtils.ts` cae a `node.color || bgColor || '#3b82f6'`).
- **`Color Final`** (`gradientColor2`): default en UI `#1d4ed8` (en `nodeStyleUtils.ts` cae a `#8b5cf6` si no se ha elegido).
- **`Dirección del Degradado`** (cuadrícula de 4 botones; default de UI `'to-r'`, fallback de `nodeStyleUtils.ts` `'to-br'` si `gradientDirection` es `undefined`):

| `NodeGradientDirection` | Etiqueta literal | CSS generado en `getNodeBackgroundStyles` |
| --- | --- | --- |
| `to-r` | `Horizontal` | `linear-gradient(to right, c1, c2)` |
| `to-b` | `Vertical` | `linear-gradient(to bottom, c1, c2)` |
| `to-br` | `Diagonal` | `linear-gradient(135deg, c1, c2)` |
| `radial` | `Radial` | `radial-gradient(circle, c1, c2)` |

### Modo `Trama` (`PatternControls.tsx`) — las 8 tramas SVG
Rejilla **`4×2`** con borde y fondo de acento ámbar en la opción activa. Si `nodePattern` no está definido, resalta **`Puntos`** (`dots`).

| # | ID (`NodePatternStyle`) | Etiqueta literal | Alias aceptados | Generación en `getNodeBackgroundStyles` (`nodeStyleUtils.ts`) |
| --- | --- | --- | --- | --- |
| 1 | `dots` | `Puntos` | — | SVG `<circle>` doble en `(0.25s, 0.25s)` y `(0.75s, 0.75s)`, radio `max(1, round(size * 0.08, 1))` |
| 2 | `lines` | `Lineas` | — | `linear-gradient(to bottom, ...)` de `1.5px` de grosor, alto `max(6, round(size * 0.75))px` |
| 3 | `stripes` | `Rayas` | — | SVG de 3 `<line>` diagonales (`stroke-width: 1.5`) con envolvente periódica |
| 4 | `grid` | `Cuadros` | `squares` | SVG `<path d="M s 0 L 0 0 L 0 s">` (`stroke-width: 1.2`) |
| 5 | `isometric` | `Isométrico` | `triangles` | SVG de malla triangular en celda `wIso = round(size * √3, 1)` × `size` (`stroke-width: 1.2`) |
| 6 | `diamonds` | `Rombos` | — | SVG `<polygon>` en rombo en celda `size` × `round(size * √3, 1)` (`stroke-width: 1.2`) |
| 7 | `honeycomb` | `Panal` | `hexagons` | SVG hexagonal con `sHex = max(6, round(size * 0.5))`, celda `3 * sHex` × `sHex * √3` (`stroke-width: 1.2`) |
| 8 | `crosses` | `Cruces` | `cross` | SVG de 2 `<line>` cruzadas centradas con semibrazo `max(2.5, round(size * 0.28, 1))` (`stroke-width: 1.4`) |

Controles debajo de la rejilla de tramas:
- **`Color del Fondo Base`** (`node.color`): `ColorPicker` con `Reset`.
- **`Color del Trazo de Trama`** (`node.nodePatternColor`): `ColorPicker` con valor mostrado por defecto `#475569` y `Reset`.
- **`Tamaño del patrón`** (`node.nodePatternSize`): slider `8–40 px`, paso `1 px`, default **`16px`**.
- **`Opacidad del trazo`** (`node.nodePatternOpacity`): slider `10–100 %`, paso `1 %`, default **`40%`** (almacenado como `0.10–1.00`, default `0.4`).

### Modo `Imagen` (`ImageBackgroundControls.tsx`)
- Campo de texto: placeholder `URL de imagen (https://...)`.
- Botón de carga local (`Upload`, `accept="image/*"`): convierte el archivo a Data URL mediante `FileReader.readAsDataURL` y fija automáticamente `bgType: 'image'`.
- Botón **`Trash2`** (`Eliminar imagen de fondo`): solo visible si existe `bgImageUrl`; lo limpia a `undefined`.
- **Vista previa miniatura** (`h-24`, `object-cover`) con etiqueta `Vista previa` cuando hay imagen.
- **`Modo de Ajuste`** (cuadrícula de 3 botones; default `'cover'`):
  - **`Cubrir`** (`cover`, subtítulo `Expandir`): `backgroundSize: cover`, `backgroundRepeat: no-repeat`.
  - **`Contener`** (`contain`, subtítulo `Completa`): `backgroundSize: contain`, `backgroundRepeat: no-repeat` (el alias de tipo `fit` también se renderiza como `contain`).
  - **`Repetir`** (`tile`, subtítulo `Mosaico`): `backgroundSize: auto`, `backgroundRepeat: repeat`.

> **Cálculo automático de luminancia**: `isDarkNodeBackground` (`nodeStyleUtils.ts`) calcula `luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255` y considera oscuro todo fondo con luminancia `< 0.52` (default `#1d4ed8` para raíz y `#ffffff` para nodos normales).

---

## 4.4. Sección 3 — Bordes y Contorno (`NodeBorderSection.tsx`)

Reutiliza la molécula compartida **`BorderStyleControls.tsx`** (con `defaultStyle="solid"`, `defaultWidth={2.5}`, `maxWidth={10}`, `accent="amber"`) y añade debajo la **Sombra #3 del Nodo**.

### Selector de 6 estilos de línea (`LineStyleSelector.tsx`)
Cuadrícula **`3×2`** (`Estilo de Línea`). Al elegir un estilo se actualizan simultáneamente `borderStyle` y `borderDash`:

| Estilo (`NodeBorderStyle`) | Etiqueta literal | Controles contextuales que se muestran |
| --- | --- | --- |
| `solid` | `Sólido` | Ninguno adicional |
| `dashed` | `Guiones` | **`Largo guión`** (`borderDashLength`): `2–32 px`, paso `1 px`, def **`10px`** · **`Espacio`** (`borderDashSpace`): `2–32 px`, paso `1 px`, def **`11px`** |
| `dotted` | `Puntos` | Forma del punto (`borderDotShape`): **`● Esfera`** (`circle`), **`■ Cuadrado`** (`square`), **`◆ Rombo`** (`diamond`) · **`Separación`** (`borderDotSpacing`): `2–24 px`, paso `1 px`, def **`9px`** |
| `double` | `Doble` | **`Separación`** (`borderGap`): `1–16 px`, paso `0.5 px`, def **`4px`** · **`Color Línea Interior`** (`borderColorInner`, fallback `borderColor \|\| '#FACC15'`) · **`Color Línea Exterior`** (`borderColorOuter`, fallback `borderColor \|\| '#FACC15'`) |
| `zigzag` | `Zigzag` | **`Altura picos`** (`borderZigzagHeight`): `2–20 px`, paso `0.5 px`, def **`9.5px`** · **`Frecuencia`** (`borderZigzagFreq`): `6–40 px`, paso `1 px`, def **`19px`** |
| `wavy` | `Ondulado` | **`Altura ondas`** (`borderWaveHeight`): `2–20 px`, paso `0.5 px`, def **`10px`** · **`Ancho onda`** (`borderWaveWidth`): `12–60 px`, paso `1 px`, def **`36px`** |

### Color y grosor del borde
- **`Color del Borde`** (`borderColor`): visible únicamente cuando el estilo **no** es `double` (en modo `double` se reemplaza por `Color Línea Interior` y `Color Línea Exterior`). Incluye `Reset`.
- **`Grosor del borde`** (`borderWidth`): slider `0–10 px`, paso `0.5 px`. Valor mostrado en UI por defecto: **`2.5px`**; valor por defecto en renderizado (`nodeStyleUtils.ts`): **`0px`** en el nodo raíz y **`1.5px`** en el resto de nodos.

> **Cuándo se usa trazo procedural SVG**: `getNodeShapeStyles` activa el overlay SVG procedural (en lugar de `border` CSS) para `zigzag`, `wavy`, `double`, `dashed` cuando se define `borderDashLength` o `borderDashSpace`, y `dotted` cuando `borderDotShape` es `'diamond'` o `'square'` o se define `borderDotSpacing`.

### Sombra del Contorno — Sombra #3 del Nodo
Debajo del grosor, separada por línea divisoria, se ubica **`Sombra del Contorno`** (subtítulo `Relieve y elevación de la tarjeta`) con interruptor `Switch` que activa `selectedNode.nodeShadow`.

Al activar el interruptor aparecen:
- **4 Presets Rápidos** (escriben `nodeShadowPreset`, `nodeShadowBlur`, `nodeShadowOffsetY` y `nodeShadowColor`):

| Botón | `nodeShadowPreset` | `blur` | `offsetY` | `spread` (`box-shadow`) | `color` aplicado por el preset |
| --- | --- | --- | --- | --- | --- |
| **`Suave`** | `'soft'` | `8px` | `3px` | `0px` | `'rgba(0,0,0,0.12)'` |
| **`Media`** | `'medium'` | `14px` | `6px` | `0px` | `'rgba(0,0,0,0.22)'` |
| **`3D`** | `'deep'` | `24px` | `10px` | `2px` | `'rgba(0,0,0,0.35)'` |
| **`Glow`** | `'glow'` | `16px` | `0px` | `0px` | `'#38bdf8'` |

- **`Desenfoque (Blur)`** (`nodeShadowBlur`): slider `1–40 px`, paso `1 px`.
- **`Desplazamiento Vertical (Y)`** (`nodeShadowOffsetY`): slider `0–30 px`, paso `1 px`.
- **`Color de Sombra`** (`nodeShadowColor`): `ColorPicker` con `Reset`.
- **Renderizado (`computeNodeShadowStyle`)**: usa `box-shadow` en formas CSS estándar (añadiendo `spread = 2px` solo en `deep`) y `filter: drop-shadow(...)` en siluetas SVG poligonales (`hexagon`, `arrow`, `star`). En `bubble`, fijar `nodeShadow === false` apaga también la sombra base inline del bocadillo.

---

## 4.5. Sección 4 — Aristas y Propagación (`NodeEdgeSection.tsx`)

Configura las aristas que salen del nodo seleccionado (y su propagación).

### 1. Forma de la conexión (`EdgeStyle`)
Cuadrícula **`4×2`** con **7 formas** locales en `NodeEdgeSection.tsx`:

| ID (`EdgeStyle`) | Etiqueta en `NodeEdgeSection.tsx` (local) | Disponibilidad en `ThemeTab.tsx` (global) | Geometría |
| --- | --- | --- | --- |
| `bezier` | `Curva` | Sí (`Curva`) | Curva Bézier cúbica orgánica |
| `linear` | `Recta` | Sí (`Recta`) | Segmento recto directo |
| `sharp` | `Escuadra` | Sí (`Escuadra`) | Escuadra ortogonal a `90°` |
| `horizontal` | `Horiz.` | Sí (`Horiz.`) | Escalón horizontal-vertical-horizontal |
| `bracket-bevel-45` | `Bisel 45°` | No aparece en el grid global | Bus vertical con biseles a `45°` |
| `bracket-square` | `Ortogonal` | Sí (`Corch. 90°`) | Corchete con quiebres rectos a `90°` |
| `bracket` | `Bisel Simple` | Sí (`Corchete`) | Corchete con diagonal simple desde el bus |
| `hidden` | No aparece en el grid local | Sí (`Oculta`) | Arista invisible |

### 2. Perfil de Grosor — Ribbon (`EdgeProfile`)
Cuadrícula de 4 botones (idéntica en local y global; default `'uniform'`):
- **`═ Uniforme`** (`uniform`): grosor constante.
- **`◣ Cónica`** (`tapered`): más gruesa junto al padre, se estrecha hacia el hijo.
- **`◆ Huso`** (`spindle`): se ensancha en el centro y se afina en los extremos.
- **`⧖ Reloj`** (`hourglass`): ancha en ambos extremos y estrecha en el centro.

> **Interacción con estilos de línea (`doc/DESIGN.md`)**: con trazo `solid`, el perfil se dibuja como polígono cerrado continuo; con `dashed`, `dotted`, `double`, `zigzag` u `wavy`, se proyecta una silueta suave translúcida (`fillOpacity: 0.18`) debajo del trazo estilizado para conservar la lectura de ambos efectos.

### 3. Estilo de línea de la arista (`EdgeBorderStyle`) — comparativa local vs. global
La cuadrícula **`3×2`** local ofrece los 6 estilos (`Sólido`, `Guiones`, `Puntos`, `Doble`, `Zigzag`, `Ondulado`) actualizando simultáneamente `edgeBorderStyle` y `edgeDash`. Los rangos y valores por defecto difieren ligeramente entre la edición por rama (`NodeEdgeSection.tsx`) y la edición global (`ThemeTab.tsx`):

| Estilo | Parámetro | Local (`NodeEdgeSection.tsx`) | Global (`ThemeTab.tsx`) |
| --- | --- | --- | --- |
| `dashed` | Largo de guión (`edgeDashLength`) | **`Largo guión`**: `2–32 px`, paso `1 px`, def `10px` | **`Largo del guion`**: `4–32 px`, paso `1 px`, def `10px` |
| `dashed` | Espacio (`edgeDashSpace`) | **`Espacio`**: `2–32 px`, paso `1 px`, def `11px` | **`Espacio entre guiones`**: `2–24 px`, paso `1 px`, def `8px` |
| `dotted` | Forma del punto (`edgeDotShape`) | `● Esfera` / `■ Cuadrado` / `◆ Rombo` | `Círculo` / `Cuadrado` / `Rombo` |
| `dotted` | Separación (`edgeDotSpacing`) | **`Separación`**: `4–32 px`, paso `1 px`, def `9px` | **`Espaciado de puntos`**: `4–24 px`, paso `1 px`, def `9px` |
| `double` | Separación (`edgeBorderGap`) | **`Separación entre líneas`**: `2–16 px`, paso `1 px`, def `4px` | **`Separación entre líneas`**: `2–14 px`, paso `0.5 px`, def `4px` |
| `double` | 2.º color (`edgeSecondaryColor`) | **`Color de la segunda línea`** (`ColorPicker` con `Reset`, desde `v3.2` Fase 5.2.4) | **`Color de la segunda línea`** (`ColorPicker` con `Reset`) |
| `zigzag` | Altura de picos (`edgeZigzagHeight`) | **`Altura picos`**: `2–20 px`, paso `0.5 px`, def `9.5px` | **`Altura de picos`**: `3–20 px`, paso `0.5 px`, def `8px` |
| `zigzag` | Frecuencia (`edgeZigzagFreq`) | **`Frecuencia`**: `6–40 px`, paso `1 px`, def `19px` | **`Frecuencia (ancho)`**: `8–40 px`, paso `1 px`, def `16px` |
| `wavy` | Altura de onda (`edgeWaveHeight`) | **`Altura ondas`**: `2–20 px`, paso `0.5 px`, def `10px` | **`Altura de onda`**: `3–20 px`, paso `0.5 px`, def `8px` |
| `wavy` | Ancho de onda (`edgeWaveWidth`) | **`Ancho onda`**: `8–50 px`, paso `1 px`, def `36px` | **`Ancho de onda`**: `10–50 px`, paso `1 px`, def `24px` |
| *(todos)* | Grosor de arista (`edgeWidth`) | **`Grosor de la Arista`**: `1–8 px`, paso `0.5 px`, def `Auto` (con `Reset`, desde `v3.2` Fase 5.2.4) | **`Grosor de Aristas Global`**: `1–8 px`, paso `0.5 px`, def `2.5px` |

### 4. Color de la arista y Sombra de la Rama (Sombra #5 local)
- **`Color de la Arista`** (`edgeColor`): `ColorPicker` con `Reset`.
- **`Sombra de la Rama`** (subtítulo `Relieve o resplandor de esta conexión`, `Switch` sobre `edgeShadow`):
  - **3 Presets Rápidos**: **`Suave`** (`blur: 4px`, `offsetY: 2px`, `color: 'rgba(0,0,0,0.20)'`), **`3D`** (`blur: 8px`, `offsetY: 4px`, `color: 'rgba(0,0,0,0.35)'`), **`Glow`** (`blur: 6px`, `offsetY: 0px`, `color: selectedNode.edgeColor || '#3b82f6'`).
  - **`Desenfoque (Blur)`** (`edgeShadowBlur`): slider `1–20 px`, paso `1 px`.
  - **`Desplazamiento Vertical (Y)`** (`edgeShadowOffsetY`): slider `0–16 px`, paso `1 px`.
  - **`Color de Sombra / Resplandor`** (`edgeShadowColor`): `ColorPicker` con `Reset`.
  - **Prioridad en renderizado (`computeEdgeShadowFilter` en `edgeUtils.ts`)**: `childNode.edgeShadow` (local) tiene prioridad sobre `mindMap.edgeShadow` (global). Cuando `preset === 'glow'`, genera `drop-shadow(0 0 <blur>px <color>)`; en `soft` y `deep`, `drop-shadow(0 <offsetY>px <blur>px <color>)`.

### 5. Propagación de Estilo (`extractNodeStyleBundle` en `useMindMapStore.ts`)
Dos botones que guardan un paso previo en el historial (`pushHistory`) antes de aplicar:
- **`Aplicar a Hijos`**: recorre recursivamente **todos** los descendientes del nodo seleccionado.
- **`Aplicar a Hermanos`**: aplica el paquete al resto de hijos del mismo padre (se omite si el nodo es la raíz o hijo único).

**Campos exactos copiados por `extractNodeStyleBundle` (75 propiedades)**:
- **Forma y cola de burbuja**: `shape`, `tailLength`, `tailWidth`, `tailSide`, `tailOffset`, `tailStyle`.
- **Dimensiones**: `customWidth`, `customHeight`.
- **Fondo (sólido, degradado y trama)**: `color`, `bgType`, `gradientColor1`, `gradientColor2`, `gradientDirection`, `nodePattern`, `nodePatternColor`, `nodePatternSize`, `nodePatternOpacity`.
- **Borde completo**: `borderColor`, `borderWidth`, `borderDash`, `borderStyle`, `borderGap`, `borderColorInner`, `borderColorOuter`, `borderDashLength`, `borderDashSpace`, `borderDotShape`, `borderDotSpacing`, `borderZigzagHeight`, `borderZigzagFreq`, `borderWaveHeight`, `borderWaveWidth`.
- **Sombras del nodo, texto e imagen**: `nodeShadow`, `nodeShadowPreset`, `nodeShadowBlur`, `nodeShadowOffsetY`, `nodeShadowColor`, `textShadow`, `textShadowPreset`, `textShadowColor`, `textShadowBlur`, `textShadowOffsetX`, `textShadowOffsetY`, `applyTextShadowToBody`, `imageShadow`, `imageShadowPreset`, `imageShadowBlur`, `imageShadowColor`.
- **Tipografía del título**: `textColor`, `fontSize`, `bold`, `italic`, `fontFamily`, `textAlign`.
- **Arista completa**: `edgeColor`, `edgeSecondaryColor`, `edgeStyle`, `edgeWidth`, `edgeDash`, `edgeBorderStyle`, `edgeBorderGap`, `edgeDashLength`, `edgeDashSpace`, `edgeDotShape`, `edgeDotSpacing`, `edgeZigzagHeight`, `edgeZigzagFreq`, `edgeWaveHeight`, `edgeWaveWidth`, `edgeProfile`, `edgeShadow`, `edgeShadowPreset`, `edgeShadowBlur`, `edgeShadowOffsetY`, `edgeShadowColor`.

**Propiedades deliberadamente NO propagadas**: `text`, `body` y tipografía del cuerpo, imagen de fondo (`bgImageUrl`, `bgImageMode`, `bgImageOpacity`), imágenes adjuntas (`imageUrl`, `images`), cualidades específicas de horquilla (`fork*`), rectángulo/cuadrado (`rect*`, `square*`), óvalo (`oval*`), flecha (`arrow*`), nube (`cloud`), iconos, etiquetas, progreso, enlace y notas.

---

## 4.6. Tabla consolidada — Sistema de 6 Sombras Independientes

Cada capa visual dispone de su propio interruptor, presets, parámetros numéricos y técnica de renderizado:

| # | Objeto | Ubicación exacta en UI | Técnica de renderizado | Presets en UI (`blur` / `offsetY` / `color` / extra) | Sliders / controles numéricos y rangos | Controles adicionales |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | **Texto del nodo** (`textShadow`) | **`Panel de Propiedades` → `Texto` → `Título del Nodo`** (`CompactTextShadowControl.tsx`) | CSS `text-shadow` (`computeNodeTextShadow` en `NodeHeaderRow.tsx`) | Control segmentado **`Off` \| `Suave` \| `Media` \| `Glow`**. Render defaults: `soft` (`3px` / `1px` / `rgba(0,0,0,0.65)`), `medium` (`4px` / `1px` / `rgba(0,0,0,0.75)`), `deep` (`6px` / `2px` / `rgba(0,0,0,0.85)`, soportado por tipo/helper aunque no tiene botón en el segmented), `glow` (`8px` / `0px` / `#38bdf8` + doble halo interior blanco `rgba(255,255,255,0.85)`) | Stepper **`Desenfoque:`** **`1–16 px`** (paso `1 px`, botón reset si es valor custom) | Switch **`En cuerpo`** (`applyTextShadowToBody`) · `ColorPicker` **`Color de Sombra`** |
| **2** | **Imagen adjunta** (`imageShadow`) | **`Panel de Propiedades` → `Texto` → `Imagen Adjunta`** (visible si hay `>= 1` imagen; `ContentTab.tsx`) | CSS `filter: drop-shadow(...)` (`computeNodeImageShadow` en `NodeHeaderRow.tsx`; respeta siluetas PNG transparentes) | **`Suave`** (`4px` / `2px` / `rgba(0,0,0,0.25)`), **`Media`** (`8px` / `3px` / `rgba(0,0,0,0.38)`), **`3D`** (`14px` / `6px` / `rgba(0,0,0,0.55)`), **`Glow`** (`12px` / `0px` / `#38bdf8`) | **`Desenfoque (Blur)`**: **`2–24 px`** (paso `1 px`, con `Reset`) | `ColorPicker` **`Color de la Sombra`** (muestra `#38bdf8` en `glow` o `rgba(0,0,0,0.35)` por defecto en UI) |
| **3** | **Tarjeta / contorno del nodo** (`nodeShadow`) | **`Panel de Propiedades` → `Estilos` → `Bordes y Contorno` → `Sombra del Contorno`** (`NodeBorderSection.tsx`) | `box-shadow` en formas CSS estándar; `filter: drop-shadow(...)` en `hexagon`, `arrow`, `star` (`computeNodeShadowStyle`) | **`Suave`** (`8px` / `3px` / `rgba(0,0,0,0.12)`), **`Media`** (`14px` / `6px` / `rgba(0,0,0,0.22)`), **`3D`** (`24px` / `10px` / `rgba(0,0,0,0.35)`, `spread: 2px` en `box-shadow`), **`Glow`** (`16px` / `0px` / `#38bdf8`) | **`Desenfoque (Blur)`**: **`1–40 px`** · **`Desplazamiento Vertical (Y)`**: **`0–30 px`** | `ColorPicker` **`Color de Sombra`** |
| **4** | **Nube envolvente** (`cloud.shadow`) | **`Panel de Propiedades` → `Nubes` → `Borde y Sombra` → `Sombra Envolvente`** (`CloudsTab.tsx`) | Silueta SVG subyacente con `filter: drop-shadow(...)` (`getCloudShadowConfig` / `computeCloudShadowFilter` en `cloudUtils.ts`) | **`Suave`** (`14px` / `4px` / op. `22%` / `#0f172a`), **`Isla 3D`** (`24px` / `10px` / op. UI `40%`, helper `38%` / `#0f172a`), **`Profunda`** (`36px` / `16px` / op. UI `60%`, helper `58%` / `#0f172a`), **`Glow`** (`18px` / `0px` / op. UI `70%`, helper `65%` / `borderColor \|\| '#3b82f6'`) | **`Intensidad de Sombra`**: **`10–95 %`** · **`Desenfoque (Blur)`**: **`4–48 px`** · **`Desplazamiento Vertical (Y)`**: **`0–30 px`** | `ColorPicker` **`Color de Sombra`** |
| **5** | **Aristas del árbol** (`edgeShadow`) | Dual: **Global** en **`Mapa` → `Aristas Globales` → `Sombra de Aristas Global`** (`ThemeTab.tsx`) · **Local** en **`Estilos` → `Aristas y Propagación` → `Sombra de la Rama`** (`NodeEdgeSection.tsx`) | SVG `filter: drop-shadow(...)` (`computeEdgeShadowFilter` en `edgeUtils.ts`; local sobrevive a global) | **`Suave`** (`4px` / `2px` / `rgba(0,0,0,0.20)`), **`3D`** (`8px` / `4px` / `rgba(0,0,0,0.35)`), **`Glow`** (`6px` / `0px` / `edgeColor \|\| '#3b82f6'`) | **`Desenfoque (Blur)`**: **`1–20 px`** · **`Desplazamiento Vertical (Y)`**: **`0–16 px`** | `ColorPicker` **`Color de Sombra / Resplandor`** |
| **6** | **Conectores libres** (`connector.shadow`) | **`ConnectorModal`** (`Sombra Flotante del Conector`, accesible desde `Mapa` → `Conexiones Libres` o clic en un conector del lienzo) | SVG `filter: drop-shadow(...)` (`computeConnectorShadowFilter` en `connectorUtils.ts`) | **`Suave`** (`4px` / `2px` / `rgba(0,0,0,0.20)`), **`Profunda`** (UI fija `8px` / `4px`; helper default `10px` / `4px` / `rgba(0,0,0,0.35)`), **`Glow`** (UI fija `6px` / `0px`; helper default `8px` / `0px` / `color \|\| '#3b82f6'`) | **`Desenfoque (Blur)`**: **`1–20 px`** · **`Desplazamiento Vertical (Y)`**: **`0–16 px`** | `ColorPicker` **`Color de Sombra / Resplandor`** |

> **Nota sobre diferencias menores entre UI y helpers**: en la tabla anterior se registran literalmente tanto los valores que asignan los botones de preset en los componentes React como los valores de respaldo de las funciones de renderizado en `src/utils/` cuando un dato se carga sin haber pulsado un preset explícito.

---

## Auditoría de cobertura de este capítulo

Archivos de código verificados directamente para redactar cada control, preset, rango, fórmula y comportamiento:
- `src/components/organisms/toolpanel/ToolPanel.tsx`
- `src/components/organisms/toolpanel/FormatTab.tsx`
- `src/components/organisms/toolpanel/format/NodeShapeSection.tsx`
- `src/components/organisms/toolpanel/format/NodeBackgroundSection.tsx`
- `src/components/organisms/toolpanel/format/NodeBorderSection.tsx`
- `src/components/organisms/toolpanel/format/NodeEdgeSection.tsx`
- `src/components/organisms/toolpanel/ContentTab.tsx`
- `src/components/organisms/toolpanel/CloudsTab.tsx`
- `src/components/organisms/toolpanel/ThemeTab.tsx`
- `src/components/Modals/ConnectorModal.tsx`
- `src/components/atoms/ColorPicker.tsx`
- `src/components/atoms/SliderInput.tsx`
- `src/components/molecules/ShapeSelector.tsx`
- `src/components/molecules/BubbleTailControl.tsx`
- `src/components/molecules/RectangleCornerControl.tsx`
- `src/components/molecules/OvalQualitiesControl.tsx`
- `src/components/molecules/ArrowQualitiesControl.tsx`
- `src/components/molecules/BackgroundModeSelector.tsx`
- `src/components/molecules/GradientControls.tsx`
- `src/components/molecules/PatternControls.tsx`
- `src/components/molecules/ImageBackgroundControls.tsx`
- `src/components/molecules/BorderStyleControls.tsx`
- `src/components/molecules/LineStyleSelector.tsx`
- `src/components/molecules/CompactTextShadowControl.tsx`
- `src/components/molecules/node/NodeForkHooks.tsx`
- `src/components/molecules/node/NodeBackgroundRenderer.tsx`
- `src/components/molecules/node/NodeHeaderRow.tsx`
- `src/utils/bubbleTailUtils.ts`
- `src/utils/rectangleCornerUtils.ts`
- `src/utils/ovalShapeUtils.ts`
- `src/utils/arrowShapeUtils.ts`
- `src/utils/nodeStyleUtils.ts`
- `src/utils/edgeUtils.ts`
- `src/utils/cloudUtils.ts`
- `src/utils/connectorUtils.ts`
- `src/hooks/useMindMapStore.ts`
- `src/types/mindmap.ts`
- `doc/DESIGN.md`
