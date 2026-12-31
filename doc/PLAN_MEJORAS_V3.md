# Plan Maestro de Mejoras v3 — FreeMind Map Studio

**Fecha:** 2026-12-29  
**Base de partida:** Commit `9d9d81e` (Fases 0–4.104) · [FEATURE_TREE.md](FEATURE_TREE.md) · [doc/manual/README.md](manual/README.md) (10 archivos, 3,648 líneas auditadas contra `src/`) · [COMPARATIVA_FREEPLANE.md](COMPARATIVA_FREEPLANE.md) (19 apartados / 20 infografías SVG).

> [!IMPORTANT]
> **Meta de la v3:** Cerrar las **19 brechas** identificadas frente a Freeplane 1.7 y resolver las **discrepancias detectadas durante la auditoría del manual**, manteniendo intacta la identidad de **FreeMind Map Studio** (100% offline, UI moderna, diseño editorial, 3 modos de presentación y exportación multimedia líder).

---

## 1. Principios de Arquitectura v3 y Diagrama de Dependencias

### Principios irrenunciables
1. **100% Offline (Zero-Cloud):** Cero dependencias de servidores externos o CDNs. Todo paquete nuevo (como KaTeX) debe empaquetarse localmente con `pnpm`.
2. **Retrocompatibilidad total (`undefined` = comportamiento actual):** Ningún campo nuevo en `MindNode` o `MindMap` debe romper mapas existentes en `localStorage`, `.json` o `.mm`.
3. **Cero degradación de rendimiento:** Funciones costosas (sombras, fórmulas, cifrado, resaltado LaTeX) solo se ejecutan cuando el nodo las activa.
4. **Paridad transversal:** Cada mejora estructural o visual debe definirse una sola vez en `src/types/mindmap.ts` + utilidades puras en `src/utils/` para propagarse automáticamente a Lienzo, `MiniMap`, PDF vectorial/mural, PNG/JPEG/SVG, Presentaciones, `_portable.html` y `.mm`.
5. **Atomic Design + tests en cada entrega:** Moléculas reutilizables, pruebas unitarias colocadas en `__tests__/`, `tsc --noEmit` en `0` errores, `pnpm test:regression` y `pnpm build` limpios antes de cerrar cada release.

### Mapa de dependencias entre releases

```mermaid
flowchart LR
  V30["v3.0 Pulido y Deuda Tecnica"] --> V31["v3.1 Productividad y Edicion Masiva"]
  V31 --> V32["v3.2 Layouts Hibridos y Estructura Pro"]
  V31 --> V33["v3.3 Estilos, Atributos y Enlaces Internos"]
  V32 --> V34["v3.4 Busqueda, Formulas y Tareas"]
  V33 --> V34
  V33 --> V35["v3.5 Cifrado, Multitarea y Atajos"]
  V34 --> V35
```

---

## 2. Release `v3.0` — Pulido, Deuda Técnica y Cierre de Auditoría (`✅ Completado`)

Antes de agregar capacidades nuevas, se cierran los **hallazgos reales detectados en la auditoría de `doc/manual/`** para alinear interfaz, código y documentación al 100%.

### Alcance técnico exacto

| ID | Mejora / Corrección | Archivos exactos | Criterio de aceptación |
| --- | --- | --- | --- |
| **3.0.1** | **Conectar los 4 atajos hoy solo visuales:** `Ctrl+S` (guardar inmediato + toast sutil `"Guardado"`), `F11` (pantalla completa), `?` (abrir `ShortcutsModal` fuera de inputs) y `Ctrl+-` / `Ctrl+0` / `Ctrl++` (zoom del lienzo). | `src/hooks/useKeyboardShortcuts.ts`, `src/App.tsx`, `src/components/UnifiedTopBar.tsx`, `src/components/molecules/ZoomControls.tsx` | Todos los atajos mostrados en menús y tooltips ejecutan su acción real; ninguno interfiere cuando el foco está en `<input>`/`<textarea>`. |
| **3.0.2** | **Corregir conteo real de iconos Lucide (`369`):** reemplazar etiquetas heredadas `500+` / `520+` por `TOTAL_VECTOR_ICONS_COUNT` dinámico en `UnifiedTopBar`, `CommandPaletteModal` y docs. | `src/components/UnifiedTopBar.tsx`, `src/components/Modals/CommandPaletteModal.tsx`, `doc/FEATURE_TREE.md` | La UI muestra siempre el número real derivado de `TOTAL_VECTOR_ICONS_COUNT` (`369`). |
| **3.0.3** | **Corregir `themeId` de 4 plantillas (`'warm'` / `'emerald'`):** alinear `customer-journey`, `content-creator`, `financial-budget` y `health-wellness` con IDs válidos de `THEMES` (`sunset` / `forest`) para evitar fallback silencioso a `default`. | `src/utils/sampleMaps.ts`, `src/utils/additionalTemplates.ts` | Las 22 plantillas renderizan su tema real en `TemplateMapPreview` y al abrirse. |
| **3.0.4** | **Etiqueta precisa en Presentación Clásica:** alinear el switch *«MiniMapa en Esquina Inferior»* con su posición real (*«Radar MiniMapa Superior»* o añadir selector `Superior / Inferior`). | `src/components/organisms/presentation/PresentationMode.tsx` | La etiqueta coincide exactamente con la posición en pantalla. |
| **3.0.5** | **Consistencia en `PdfExportModal` y `ExportImportModal`:** fijar margen inicial consistente con un preset (`8 mm` o añadir botón `6 mm`), implementar solapamiento real de `15 mm` en `calculatePaginationGrid` (o corregir texto descriptivo) y añadir `onDragOver`/`onDrop` reales en `ExportImportModal`. | `src/components/Modals/PdfExportModal.tsx`, `src/utils/pdfExporter.ts`, `src/components/Modals/ExportImportModal.tsx` | Arrastrar un `.mm` o `.json` sobre `ExportImportModal` lo importa; márgenes y marcas de corte coinciden con la descripción. |
| **3.0.6** | **Limpiar estado muerto menor:** eliminar o documentar la unión `'docs'` no renderizada en `PresentationExportModal` y sincronizar `doc/manual/README.md` (cerrar hallazgos resueltos). | `src/components/Modals/PresentationExportModal.tsx`, `doc/manual/README.md` | Cero discrepancias activas entre UI y código. |

**Pruebas de cierre v3.0:** ampliar `useKeyboardShortcuts.test.ts`, `PdfExportModal.test.tsx`, `ExportImportModal.test.tsx` y `TemplatesModal.test.tsx`.

---

## 3. Release `v3.1` — Productividad Estructural y Edición Masiva (`✅ Completado`)

Convierte la edición diaria en una experiencia rápida al nivel de Freeplane.

### 3.1. `#01` Selección múltiple de nodos
- **Referencia visual:** ![01](img/comparativa-freeplane/01-seleccion-multiple.svg)
- **Modelo (`useMindMapStore.ts`):**
  - Añadir `selectedNodeIds: string[]` (manteniendo `selectedNodeId` como el **nodo primario / foco** para 100% compatibilidad con inspector y componentes existentes).
  - Acciones: `selectSingleNode(id)`, `toggleNodeSelection(id)` (`Ctrl+clic`), `selectRangeSiblings(id)` (`Shift+clic`), `selectAllNodes()` (`Ctrl+A`), `selectNodesInRect(rect)` (caja *marquee* arrastrando con `Shift` o botón en fondo).
- **UI:**
  - Halo azul coherente sobre todos los nodos en `selectedNodeIds`.
  - **Barra flotante contextual** cuando `selectedNodeIds.length >= 2`: `[Color]` `[Icono]` `[Unir]` `[Copiar estilo]` `[Eliminar (N)]` `[Deseleccionar]`.
  - Los cambios de estilo en `ToolPanel` aplican a todos los nodos seleccionados en un **único snapshot de historial** (1 solo `Ctrl+Z` revierte la edición masiva).
- **Riesgos y mitigación:** proteger la raíz frente a borrado masivo; mantener la selección primaria en `selectedNodeIds[0]` para que `OutlineView` y `StatusBar` sigan coherentes.

### 3.2. `#04` Unir (`Join`) y Dividir (`Split`) nodos
- **Referencia visual:** ![04](img/comparativa-freeplane/04-unir-y-dividir-nodos.svg)
- **Unir (`handleJoinNodes(ids, separator)`):**
  - Disponible con `≥ 2` nodos seleccionados en barra flotante, menú contextual y `⌘K`.
  - Separadores: `\n` (salto de línea), `' '` (espacio) y `', '` (coma y espacio).
  - Ordena los nodos top-down según su posición real en `layoutMap`, preserva metadatos/notas del nodo destino y reasigna los hijos de los nodos absorbidos sin crear ciclos.
- **Dividir (`handleSplitNode(id, mode)`):**
  - Modo 1 (desde menú/nodo): divide un nodo multilínea en 1 hijo por línea.
  - Modo 2 (en edición inline, **`Alt+S`**): parte el texto en la posición del cursor creando un nuevo nodo hermano con el resto.

### 3.3. `#05` Ordenar hijos (`Sort children`)
- **Referencia visual:** ![05](img/comparativa-freeplane/05-ordenar-hijos.svg)
- **Acción (`handleSortChildren(parentId, criterion, direction)`):**
  - Criterios: `alpha` (`localeCompare` con `numeric: true` y sensibilidad española), `progress` (`0–100%`) y `updatedAt` (fecha de modificación, fallback ID timestamp).
  - Dirección: ascendente / descendente. Opción opcional *«Incluir subramas recursivamente»*.
  - Accesible desde `CanvasContextMenu`, `OutlineView` y `⌘K`.

### 3.4. `#03` Plegado progresivo por nivel y `Siempre desplegado`
- **Referencia visual:** ![03](img/comparativa-freeplane/03-plegado-por-nivel.svg)
- **Modelo (`MindNode`):** añadir `alwaysUnfolded?: boolean`.
- **Acciones:**
  - `handleUnfoldOneLevel(nodeId)`: despliega solo la capa inmediata más superficial que tenga nodos plegados.
  - `handleFoldOneLevel(nodeId)`: pliega únicamente la capa más profunda visible dentro del subárbol.
  - `handleToggleAlwaysUnfolded(nodeId)`: impide plegar manualmente o por `Fold all` (útil en cabeceras de nubes); muestra un pequeño icono de pin verde.
- **UI:** botones compactos `[+1]` / `[−1]` junto a `Plegar todas / Desplegar todas` en `UnifiedTopBar` y opción en `CanvasContextMenu`.

### 3.5. `#06a` Copiar y Pegar formato (`Alt+Shift+C` / `Alt+Shift+V`)
- Reutiliza directamente `extractNodeStyleBundle` (las **75 propiedades** ya auditadas en `useMindMapStore.ts`) y la memoria `styleClipboard: Partial<MindNode> | null`.
- Soporta pegar formato sobre **1 nodo o sobre toda la selección múltiple** en 1 snapshot de historial.

**Pruebas de cierre v3.1:** `multiSelect.test.ts`, `nodeBatchOps.test.ts` (join/split/sort/anti-ciclos), `foldingLevels.test.ts`, `styleClipboard.test.ts`.

---

## 4. Release `v3.2` — Motor de Layouts Híbridos y Estructuras Profesionales (`✅ Completado`)

El mayor salto estructural del proyecto: permitir **mapas híbridos** sin colisiones y estructuras de resumen profesionales.

### 4.1. `#11` Layout por Rama y Global (`NodeChildLayout` / Mapas Híbridos)
- **Referencias visuales:** ![19](img/comparativa-freeplane/19-layout-por-rama-hibrido.svg) · ![19b](img/comparativa-freeplane/19b-layout-por-rama-diseno-detallado.svg)
- **Subfase 3.2a — Modelo y motor recursivo de 2 pasadas (`src/types/mindmap.ts`, `src/utils/layoutEngine.ts`):**
  ```ts
  export interface NodeChildLayout {
    flow: 'right' | 'left' | 'both' | 'down' | 'up' | 'tree-down';
    align?: 'start' | 'center' | 'end';
    columns?: 1 | 2;
  }
  ```
  - Propiedad opcional `childLayout?: NodeChildLayout` en `MindNode` (`undefined` = hereda del padre; raíz hereda `mindMap.layout`).
  - **Pasada 1 — `measureSubtree(nodeId, inheritedLayout)` (bottom-up):** devuelve `{ boxW, boxH, anchorX, anchorY }` aislando completamente el tamaño de cada subrama sin importar su `flow`.
  - **Pasada 2 — `placeSubtree(nodeId, x, y, inheritedLayout)` (top-down):** coloca cada nodo y asigna `side` real (`'right'`, `'left'`, `'bottom'`, `'top'`, `'tree-down'`) para que `generateEdgePath` adapte curvas, perfiles Ribbon, estilo Doble y Sombra #5 automáticamente.
  - Los 3 layouts de eje especial (`fishbone`, `timeline`, `radial`) permanecen globales; los 6 layouts estructurales se vuelven 100% componibles entre sí.
  - Verificar transiciones de anclaje cuando un hijo `side: 'right'` tiene nietos `side: 'bottom'` o `'top'`.
- **Subfase 3.2b — Molécula `ChildLayoutSelector.tsx`:**
  - Iconos SVG minimalistas (padre relleno azul + hijos contorno azul).
  - Switch `[Global (Mapa)]` / `[Solo esta rama]`, badge `Hereda: <layout>`, botón **`↶ Reset`** (`childLayout = undefined`).
  - 10 presets clave en rejilla `5×2` (`Izq. centro`, `Ambos centro`, `Der. centro`, `Der. arriba ↑`, `Der. abajo ↓`, `Fila abajo ↓`, `Fila arriba ↑`, `Fila abajo izq.`, `Árbol ↓`, `Doble fila`).
  - Integrado en `ThemeTab` (global), `FormatTab` (por rama) y `CanvasContextMenu` (clic derecho).
- **Subfase 3.2c — Ecosistema:**
  - Mapeo bidireccional del atributo XML `CHILD_NODES_LAYOUT` en `freeplaneConverter.ts`.
  - Sincronización del algoritmo en `htmlExporter.ts`.
  - PDF, SVG, PNG/JPG, `MiniMap` y Presentación Dinámica lo heredan automáticamente desde `computeMindMapLayout`.

### 4.2. `#02` Nodos Resumen (`Summary node` con llave `{`)
- **Referencia visual:** ![02](img/comparativa-freeplane/02-nodos-resumen.svg)
- **Modelo (`MindMap`):** nueva colección `summaries?: SummaryNodeGroup[]`:
  ```ts
  export interface SummaryNodeGroup {
    id: string;
    parentId: string;
    childIds: string[];      // rango contiguo de hermanos agrupados
    summaryNodeId: string;   // nodo conclusión al que apunta la llave
    braceStyle?: 'curly' | 'bracket' | 'line';
    color?: string;
  }
  ```
- **Renderizado:** capa SVG dedicada (`CanvasSummariesLayer.tsx`) que dibuja la llave `{` / `[` abarcando la envolvente vertical u horizontal de `childIds` y conecta su vértice al `summaryNodeId`.
- **UX:** con `≥ 2` hermanos seleccionados (`v3.1`), botón **`Crear Nodo Resumen`** en la barra flotante o menú contextual; compatible con plegado y exportación PDF/SVG/PNG.

### 4.3. `#07` Numeración automática jerárquica
- **Referencia visual:** ![07](img/comparativa-freeplane/07-numeracion-automatica.svg)
- **Modelo:** `autoNumbering?: 'none' | 'decimal' | 'roman' | 'letters'` en `MindMap` (global) y override opcional en `MindNode` (por rama).
- **Utilidad pura (`src/utils/nodeNumbering.ts`):** genera prefijos `1.`, `1.1.`, `1.1.1.`, `1.2.`, `2.` en tiempo de renderizado (sin mutar `node.text`), excluyendo nodos resumen y respetando `OutlineView`, PDF, SVG, Markdown y Presentaciones.

### 4.4. `#08` Nodos flotantes libres (`Free nodes / Post-it`)
- **Referencia visual:** ![08](img/comparativa-freeplane/08-nodos-flotantes-libres.svg)
- **Modelo (`MindNode`):** añadir `isFreeNode?: boolean`, `freeX?: number`, `freeY?: number`.
- **Interacción:**
  - `Ctrl+clic` en el lienzo vacío crea un nodo flotante (sin arista visible o con línea guía punteada al estar seleccionado).
  - Arrastrar su **asa azul** actualiza `(freeX, freeY)` sin alterar el layout del árbol.
  - Botón `Restablecer posición` o arrastrarlo sobre otro nodo lo reincorpora a la jerarquía.
- **Integración con `measureSubtree`:** los nodos `isFreeNode` no consumen espacio en el árbol padre, evitando huecos vacíos.

**Pruebas de cierre v3.2:** `layoutEngine.hybrid.test.ts` (invariante de **0 colisiones** en `mindmap → org-chart → tree-down → right-start`), `summaryNodes.test.ts`, `nodeNumbering.test.ts`, `freeNodes.test.ts` y pruebas de round-trip `.mm`.

---

## 5. Release `v3.3` — Estilos Reutilizables, Datos Estructurados y Enlaces Internos (`✅ Completado`)

### 5.1. `#06b` Estilos nombrados reutilizables + Estilos por Nivel + Modo Básico/Avanzado
- **Referencia visual:** ![06](img/comparativa-freeplane/06-estilos-nombrados-y-nivel.svg)
- **Modelo (`MindMap`):**
  - `customStyles?: NamedNodeStyle[]` (`{ id, name, style: Partial<MindNode>, isSystem?: boolean }`).
  - `levelStylesEnabled?: boolean` y `levelStyles?: Record<number, Partial<MindNode>>` (Raíz, Nivel 1, Nivel 2, Nivel 3+).
- **UI:**
  - Gestor compacto en `FormatTab` / `ThemeTab`: `[Crear estilo desde selección]`, aplicar con 1 clic, editar y eliminar.
  - **Conmutador `Básico / Avanzado` en `ToolPanel`:** reduce la fatiga visual para usuarios nuevos mostrando solo los controles esenciales en modo `Básico` y el inspector completo en `Avanzado`.

### 5.2. `#10` Atributos estructurados (`clave = valor`)
- **Referencia visual:** ![10](img/comparativa-freeplane/10-atributos-clave-valor.svg)
- **Modelo (`MindNode`):** `attributes?: NodeAttribute[]` (`{ id, key, value, type?: 'text' | 'number' | 'date' | 'link' }`).
- **UI:**
  - Nueva sección plegable **`Atributos`** en `ContentTab` para añadir, editar, reordenar y borrar filas `clave = valor`.
  - Tabla compacta opcional bajo el nodo en el lienzo (toggle global `hideAllAttributes` en `[Vista ▾]` de `UnifiedTopBar`).
- **Interoperabilidad:** mapeo exacto `<attribute NAME="..." VALUE="..."/>` en `freeplaneConverter.ts` (importar y exportar `.mm`), exportación en Markdown (tabla) y soporte en `FilterBar`.

### 5.3. `#09` Enlaces internos (`#NodeID`) y múltiples enlaces inline
- **Referencia visual:** ![09](img/comparativa-freeplane/09-enlaces-internos.svg)
- **Capacidades:**
  - Resolver enlaces `node:<id>` o `#<id>` con vuelo cinemático de cámara (`focusTarget`) hacia el nodo destino (y desplegando ancestros si estaban plegados).
  - Resolver enlaces entre mapas guardados (`map:<mapId>#<nodeId>`).
  - Ancla rápida en menú contextual (`Fijar ancla` → `Enlazar desde/hacia ancla`).
  - Soporte de múltiples enlaces inline en `body` y `text` mediante sintaxis Markdown `[texto](url|#nodeId)`.

### 5.4. `#17` Detalles colapsables por nodo + Modo `Minimizar nodo` (tooltip)
- **Referencia visual:** ![17](img/comparativa-freeplane/17-detalles-colapsables-y-tooltip.svg)
- **Modelo (`MindNode`):** `bodyCollapsed?: boolean` y `minimized?: boolean`.
- **UI:**
  - Triángulo discreto `▾` / `▸` en la esquina inferior izquierda de los nodos con `body` para plegar/desplegar individualmente su detalle.
  - Modo `Minimizar nodo`: muestra solo el título truncado (`ellipsis`) + indicador circular; al pasar el cursor despliega un tooltip flotante completo (título, cuerpo, resumen de nota, atributos y enlace).

**Pruebas de cierre v3.3:** `namedStyles.test.ts`, `nodeAttributes.test.ts`, `internalLinks.test.ts` y tests de round-trip `.mm` para `<attribute>`.

---

## 6. Release `v3.4` — Búsqueda Avanzada, Fórmulas y Gestión de Tareas (`✅ Completado`)

### 6.1. `#13` Buscar y Reemplazar (`Ctrl+H`) + Filtros compuestos (`AND`/`OR`) + Modo Ocultar
- **Referencia visual:** ![13](img/comparativa-freeplane/13-buscar-reemplazar-y-filtros.svg)
- **Buscar y Reemplazar (`Ctrl+H`):** modal/barra ligera con `Buscar`, `Reemplazar por`, flags `Mayús/Minús`, `Palabra completa`, alcance (`Títulos`, `Cuerpo`, `Notas`), vista previa de coincidencias, `[Reemplazar]` y `[Reemplazar todo (N)]` en 1 solo snapshot de historial.
- **Filter Composer y presets guardables:** construir reglas `AND`/`OR` combinando campo + operador (`contiene`, `=`, `>`, `<`, `existe`) y guardarlas en `localStorage` (`freemind_saved_filters_v1`).
- **Modo `Ocultar no coincidentes`:** toggle junto a `Atenuar (22%)` en `FilterBar` que oculta completamente las ramas fuera del filtro y recalcula el layout temporalmente.

### 6.2. `#11b` Fórmulas matemáticas LaTeX (`KaTeX` offline)
- **Referencia visual:** ![11](img/comparativa-freeplane/11-formulas-latex.svg)
- **Dependencia:** instalar `katex` vía `pnpm add katex` (paquete ligero, fuentes locales bundleadas con Vite, **100% offline**).
- **Renderizado:** cargar el módulo con **import dinámico (`lazy`)** solo cuando el mapa contenga delimitadores `$...$` o `$$...$$`, en `NodeHeaderRow`, `MarkdownView` (notas), `PresentationMode` y `htmlExporter`.
- **Degradación segura:** si una expresión LaTeX tiene error de sintaxis, mostrar la cadena fuente con un borde sutil de aviso sin romper el nodo.

### 6.3. `#12` Fórmulas calculadas seguras (`=SUM`, `=AVG`, `=COUNT`, `=MIN`, `=MAX`)
- **Referencia visual:** ![12](img/comparativa-freeplane/12-formulas-calculadas.svg)
- **Evaluador puro SIN `eval`/`new Function` (`src/utils/formulaEngine.ts`):**
  - Parser aritmético y de funciones seguro que lee valores numéricos de `node.text` o `node.attributes`.
  - Funciones v1: `=SUM(hijos)`, `=SUM(descendientes)`, `=AVG(hijos)`, `=COUNT(hijos)`, `=MIN(hijos)`, `=MAX(hijos)` y referencias a atributos (`=ATTR("presupuesto")`).
  - **Trazado de precedentes:** al seleccionar un nodo con fórmula, resalta con flechas sutiles los nodos que alimentan el cálculo y detecta referencias circulares (`#CICLO!`).
  - El nodo conserva la fórmula original en `node.formula` (o `text` iniciando en `=`) y muestra el resultado formateado.

### 6.4. `#14` Fechas límite, recordatorios y Modal Gestor de Tareas
- **Referencia visual:** ![14](img/comparativa-freeplane/14-fechas-limite-y-tareas.svg)
- **Modelo (`MindNode`):** `dueDate?: string` (ISO `YYYY-MM-DD`), `reminderAt?: string` (ISO datetime).
- **UI:**
  - Selector de fecha en `ContentTab` junto a `Progreso %`.
  - Badge de reloj en el nodo (rojo = vencida, ámbar = vence en ≤ 3 días, verde = completada al `100%`).
  - **`TasksModal.tsx`:** lista consolidada de todos los nodos con `dueDate`, filtros (`Todas`, `Vencidas`, `Próximas`, `Completadas`), búsqueda, cambio rápido de progreso y botón **`[Ir al nodo]`**.

**Pruebas de cierre v3.4:** `formulaEngine.test.ts` (incl. precedentes y detección de ciclos), `findReplace.test.ts`, `filterHideMode.test.ts` y `tasksUtils.test.ts`.

---

## 7. Release `v3.5` — Seguridad Local, Multitarea y Personalización (`✅ Completado`)

### 7.1. `#15` Protección con contraseña (`Web Crypto API · AES-GCM 256-bit`)
- **Referencia visual:** ![15](img/comparativa-freeplane/15-proteccion-contrasena-aes.svg)
- **Criptografía nativa del navegador (cero librerías inseguras):**
  - Derivación de clave con `PBKDF2` (`SHA-256`, `≥ 100,000` iteraciones, `salt` aleatorio de 16 bytes por rama/mapa).
  - Cifrado con `AES-GCM` 256-bit (`iv` aleatorio de 12 bytes).
  - Los nodos cifrados almacenan `{ salt, iv, ciphertext }` en base64; sus descendientes permanecen ocultos y cifrados hasta desbloquear la sesión en memoria (la contraseña nunca se guarda en `localStorage`).
- **Advertencia clara de UX:** aviso explícito de que, al ser 100% local sin servidores, **si se olvida la contraseña no es posible recuperar los datos**.

### 7.2. `#16` Múltiples pestañas de mapas abiertos y Vista Dividida (`Split view`)
- **Referencia visual:** ![16](img/comparativa-freeplane/16-pestanas-y-vista-dividida.svg)
- **Arquitectura de store:**
  - Evolucionar `useMindMapStore` para mantener un mapa de pestañas abiertas (`openTabs: { id, mapId, title, dirty }[]`, `activeTabId`) sin romper la API existente (selectores apuntan al mapa activo).
  - Barra compacta opcional de pestañas (visible solo cuando hay `≥ 2` mapas abiertos para no ocupar altura vertical en uso simple).
  - **Modo `Split view`:** dos instancias de `MindMapCanvas` lado a lado con divisor redimensionable, permitiendo visualizar dos mapas distintos o dos ramas lejanas del mismo mapa.

### 7.3. `#18` Editor de Atajos Personalizables
- **Referencia visual:** ![18](img/comparativa-freeplane/18-atajos-personalizables.svg)
- **Registro centralizado (`src/utils/shortcutsRegistry.ts`):** única fuente de verdad compartida entre `useKeyboardShortcuts.ts`, `ShortcutsModal.tsx`, `UnifiedTopBar` y `CommandPaletteModal`.
- **Persistencia:** nueva clave `localStorage` `freemind_custom_shortcuts_v1` con detección de conflictos al reasignar, presets (`FreeMind Studio` / `Freeplane Classic`) y botón `[Restablecer valores por defecto]`.

**Pruebas de cierre v3.5:** `cryptoUtils.test.ts` (round-trip AES-GCM y clave errónea), `shortcutsRegistry.test.ts` (detección de conflictos y persistencia) y tests de cambio de pestañas.

---

## 8. Matriz Consolidada de Priorización y Referencias

| Release | Ítem | Impacto | Complejidad | Riesgo | Archivos clave | Infografía SVG |
| --- | --- | :---: | :---: | :---: | --- | --- |
| **v3.0** | Atajos `Ctrl+S`, `F11`, `?`, `Ctrl+-/0/+` + fixes de auditoría | Alto | Baja | Muy bajo | `useKeyboardShortcuts.ts`, `PdfExportModal.tsx`, `ExportImportModal.tsx`, `sampleMaps.ts` | — |
| **v3.1** | `#01` Selección múltiple | Muy alto | Media | Media | `useMindMapStore.ts`, `MindMapCanvas.tsx`, `NodeComponent.tsx` | [01](img/comparativa-freeplane/01-seleccion-multiple.svg) |
| **v3.1** | `#04` Unir (`Join`) y Dividir (`Split`) | Alto | Media | Baja | `useMindMapStore.ts`, `CanvasContextMenu.tsx`, `NodeHeaderRow.tsx` | [04](img/comparativa-freeplane/04-unir-y-dividir-nodos.svg) |
| **v3.1** | `#05` Ordenar hijos (`Sort`) | Alto | Baja | Muy bajo | `useMindMapStore.ts`, `CanvasContextMenu.tsx`, `OutlineView.tsx` | [05](img/comparativa-freeplane/05-ordenar-hijos.svg) |
| **v3.1** | `#03` Plegado por nivel + `Siempre desplegado` | Alto | Baja | Baja | `useMindMapStore.ts`, `UnifiedTopBar.tsx`, `NodeComponent.tsx` | [03](img/comparativa-freeplane/03-plegado-por-nivel.svg) |
| **v3.1** | `#06a` Copiar/Pegar formato (`Alt+Shift+C/V`) | Alto | Baja | Muy bajo | `useMindMapStore.ts`, `useKeyboardShortcuts.ts` | [06](img/comparativa-freeplane/06-estilos-nombrados-y-nivel.svg) |
| **v3.2** | `#11` Layout por Rama y Global (Mapas Híbridos) | Muy alto | Alta | Media-Alta | `layoutEngine.ts`, `ChildLayoutSelector.tsx`, `freeplaneConverter.ts`, `htmlExporter.ts` | [19](img/comparativa-freeplane/19-layout-por-rama-hibrido.svg) · [19b](img/comparativa-freeplane/19b-layout-por-rama-diseno-detallado.svg) |
| **v3.2** | `#02` Nodos Resumen (`Summary node`) | Muy alto | Alta | Media | `types/mindmap.ts`, `CanvasSummariesLayer.tsx`, `layoutEngine.ts` | [02](img/comparativa-freeplane/02-nodos-resumen.svg) |
| **v3.2** | `#07` Numeración automática jerárquica | Alto | Baja | Muy bajo | `utils/nodeNumbering.ts`, `NodeHeaderRow.tsx`, `OutlineView.tsx` | [07](img/comparativa-freeplane/07-numeracion-automatica.svg) |
| **v3.2** | `#08` Nodos flotantes libres (`Post-it`) | Alto | Media | Media | `layoutEngine.ts`, `MindMapCanvas.tsx`, `NodeComponent.tsx` | [08](img/comparativa-freeplane/08-nodos-flotantes-libres.svg) |
| **v3.3** | `#06b` Estilos nombrados / Nivel + modo Básico/Avanzado | Alto | Media | Baja | `FormatTab.tsx`, `ThemeTab.tsx`, `ToolPanel.tsx` | [06](img/comparativa-freeplane/06-estilos-nombrados-y-nivel.svg) |
| **v3.3** | `#10` Atributos estructurados (`clave = valor`) | Alto | Media | Baja | `ContentTab.tsx`, `NodeBadgesBar.tsx`, `freeplaneConverter.ts` | [10](img/comparativa-freeplane/10-atributos-clave-valor.svg) |
| **v3.3** | `#09` Enlaces internos y múltiples enlaces | Alto | Media | Baja | `MindMapCanvas.tsx`, `markdownRenderer.tsx`, `CanvasContextMenu.tsx` | [09](img/comparativa-freeplane/09-enlaces-internos.svg) |
| **v3.3** | `#17` Detalles colapsables y `Minimizar nodo` | Media | Baja | Muy bajo | `NodeComponent.tsx`, `NodeHeaderRow.tsx` | [17](img/comparativa-freeplane/17-detalles-colapsables-y-tooltip.svg) |
| **v3.4** | `#13` Buscar/Reemplazar + Filtros `AND/OR` + Ocultar | Alto | Media | Baja | `FilterBar.tsx`, `useSearchFilter.ts`, `layoutEngine.ts` | [13](img/comparativa-freeplane/13-buscar-reemplazar-y-filtros.svg) |
| **v3.4** | `#11b` Fórmulas LaTeX (`KaTeX` offline) | Media | Baja | Baja | `package.json`, `NodeHeaderRow.tsx`, `markdownRenderer.tsx` | [11](img/comparativa-freeplane/11-formulas-latex.svg) |
| **v3.4** | `#12` Fórmulas calculadas seguras (`=SUM`, `=AVG`) | Media | Media | Media | `utils/formulaEngine.ts`, `NodeComponent.tsx` | [12](img/comparativa-freeplane/12-formulas-calculadas.svg) |
| **v3.4** | `#14` Fechas límite y Gestor de Tareas | Media | Baja | Muy bajo | `ContentTab.tsx`, `TasksModal.tsx`, `NodeBadgesBar.tsx` | [14](img/comparativa-freeplane/14-fechas-limite-y-tareas.svg) |
| **v3.5** | `#15` Cifrado local con contraseña (`AES-GCM`) | Media | Media | Media | `utils/cryptoUtils.ts`, `PasswordModal.tsx`, `useMindMapStore.ts` | [15](img/comparativa-freeplane/15-proteccion-contrasena-aes.svg) |
| **v3.5** | `#16` Pestañas múltiples y `Split view` | Media | Alta | Media-Alta | `useMindMapStore.ts`, `MainEditorLayout.tsx`, `App.tsx` | [16](img/comparativa-freeplane/16-pestanas-y-vista-dividida.svg) |
| **v3.5** | `#18` Editor de Atajos Personalizables | Media | Media | Baja | `utils/shortcutsRegistry.ts`, `ShortcutsModal.tsx`, `useKeyboardShortcuts.ts` | [18](img/comparativa-freeplane/18-atajos-personalizables.svg) |

---

## 9. Protocolo de Verificación Obligatorio por Release

Ningún release `v3.x` se da por cerrado hasta pasar los 5 controles:

1. **Tipos:** `pnpm lint` (`tsc --noEmit`) → **0 errores**.
2. **Pruebas:** `pnpm test:regression` (`vitest run --pool=forks`) → **100% suites verdes**, incluyendo los tests nuevos del release.
3. **Build de producción:** `pnpm build` → **0 errores** y revisión del tamaño del bundle (especialmente en `v3.4` al incorporar `katex` con carga diferida).
4. **Paridad de exportadores:** smoke check manual sobre un mapa de prueba verificando PDF vectorial, PNG `2x`, `_portable.html`, `.mm` y la presentación activa.
5. **Documentación viva:** actualizar inmediatamente `doc/CHANGELOG.md`, `doc/FEATURE_TREE.md` y el capítulo afectado en `doc/manual/` (respetando la regla de cero resúmenes).

---

## 10. Punto de Arranque Recomendado

Para obtener resultados visibles rápidos con riesgo mínimo, iniciar en este orden exacto:
1. **`v3.0`** (rápido y limpia toda la deuda detectada en la auditoría).
2. **`v3.1`** (multi-selección + copiar/pegar formato + join/split/sort + plegado por nivel).
3. **`v3.2a`** (motor recursivo en 2 pasadas para mapas híbridos con tests de **0 colisiones** antes de tocar la UI).
