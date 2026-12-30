# 📚 Manual Completo de FreeMind Map Studio (Referencia Exhaustiva)

Este es el **índice maestro** del manual técnico y operativo por capítulos de **FreeMind Map Studio**. Cada capítulo fue redactado de forma independiente y auditado **directamente contra el código fuente en `src/`**, con **cero resúmenes** (`0` ocurrencias de abreviaciones tipo *"etc."*, *"entre otros"* o *"entre otras"*), documentando cada botón, slider, rango numérico, preset, categoría, atajo, clave `localStorage` y comportamiento real — incluidas las diferencias entre etiquetas históricas de UI y la implementación efectiva.

> **Filosofía 100% Offline (Zero-Cloud):** Todo lo descrito en este manual opera de forma local en el navegador sin backend, sin cuentas y sin rastreo.

---

## Tabla de contenidos (9 capítulos)

| # | Capítulo | Líneas | Qué encontrarás |
| --- | --- | --- | --- |
| 01 | [01 — Interfaz y Navegación](01-interfaz-y-navegacion.md) | — | Anatomía de `MainEditorLayout`, `UnifiedTopBar` completo (`Menú ▾`, botón split único `[ + Hijo \| ▾ ]`, `+1`/`−1`, Modo Selección `Crosshair`, `Auto-ordenar`, `Vista`, `Presentar`, `Exportar`), los 3 temas UI (`claro`, `oscuro`, `sepia`), `MindMapCanvas` (incl. `CanvasSummariesLayer`, *marquee*, barra flotante multi-selección y `Ctrl+Clic` nodo flotante), `MiniMap` (`S`/`M`/`L`), `ZoomControls`, `StatusBar` y atajos globales (`v3.0–v3.2`). |
| 02 | [02 — Nodos, Esquema e Historial](02-nodos-esquema-e-historial.md) | — | Ciclo de vida en `useMindMapStore`, `NodeComponent`, las 27 opciones de `CanvasContextMenu`, selección múltiple, Unir/Dividir (`Alt+S`), Ordenar hijos, plegado `+1`/`−1` y pin `alwaysUnfolded`, Nodos Resumen, Nodos Flotantes, numeración jerárquica, `OutlineView`, `CommandPaletteModal` y `HistoryTimelineModal`. |
| 03 | [03 — Texto, Tipografías e Imágenes](03-texto-tipografias-e-imagenes.md) | — | Las 4 secciones de `ContentTab`, `CompactTextToolbar`, Sombra #1 (texto) y Sombra #2 (imagen), `FontFamilySelector`, `FontGalleryModal` (7 grupos con conteos exactos), tabla de las **18 fuentes offline** con licencias, hasta **4 imágenes por nodo**, los **12 presets** uno por uno, brújula 3×3 (`ImagePositionCompass`), `NodeImagesBlock` y `VectorGalleryModal` (**297 SVGs** en 6 colecciones + atribución GitHub). |
| 04 | [04 — Estilos, Formas, Tramas y Sombras](04-estilos-formas-tramas-y-sombras.md) | — | `FormatTab` (**5 secciones**, incl. **`Disposición de Hijos y Numeración`** por rama), Copiar/Pegar formato (`Alt+Shift+C`/`V`), las **10 formas**, los **5 modos de fondo** y **8 tramas SVG**, los **6 estilos de borde**, las **7 aristas locales**, los **4 perfiles Ribbon**, las **75 propiedades** de `extractNodeStyleBundle` y las **6 sombras independientes**. |
| 05 | [05 — Notas, Iconos, Nubes y Mapa](05-notas-iconos-nubes-y-mapa.md) | — | `NotesTab` y Markdown, `IconsTab` y `IconPackModal` (**12 categorías**, **369 iconos `lucide-icons/lucide · ISC`**), `CloudsTab` y `CanvasCloudsLayer`, las **6 secciones de `ThemeTab`** (incl. **`Radial ●`/`Circular ○`**, **`ChildLayoutSelector` `4×2` + Alineación + Densidad `1×/2×`**, **Reset global** y **Numeración automática**), los **8 `THEMES`**, los **12 `BACKGROUND_PRESET_THEMES`**, el **motor híbrido de 2 pasadas (`hybridLayout.ts`)**, comparativa Radial vs Circular, y `ConnectorModal` (Sombra #6). |
| 06 | [06 — Filtros, Plantillas y Guardado](06-filtros-plantillas-y-guardado.md) | — | `FilterBar` y `useSearchFilter.ts`, `TemplatesModal` (`forceLight`, `TemplateMapPreview`, 7 categorías), las **22 plantillas reales** (todas con claves válidas de `THEMES`) más `BLANK_MAP`, `SavedMapsModal` y persistencia/normalización en `localStorage`. |
| 07 | [07 — Presentaciones (Clásica, Dinámica y Elaborada 3D)](07-presentaciones.md) | — | Comparativa de los 3 motores, **Clásica**, **Dinámica** y **Elaborada 3D**. |
| 08 | [08 — Exportación e Importación](08-exportacion-e-importacion.md) | — | `ExportMenuItems`, `PdfExportModal` (`8 mm` por defecto, marcas de corte `15 mm`), `ImageExportModal`, `PresentationExportModal` (`.odp`, `.pptx`, `.mp4`/`.webm`), y `ExportImportModal` (drag-and-drop real + atributo XML `CHILD_NODES_LAYOUT` en `.mm`). |
| 09 | [09 — Referencia Rápida y Atajos](09-referencia-rapida-y-atajos.md) | — | Chuleta maestra actualizada hasta `v3.2`: todos los atajos reales por contexto, catálogos y límites (`hybridLayout`, numeración, llaves de resumen, `369` iconos), formatos, las **5 claves `localStorage`** y rangos numéricos clave. |

**Estado del manual:** sincronizado hasta **`v3.2` (Fases 5.0–5.2.3)** y verificado directamente contra el código fuente.

---

## Guía rápida: ¿Dónde buscar cada tema?

| Necesito consultar... | Capítulo |
| --- | --- |
| Menús de la barra superior, temas Claro/Oscuro/Sepia, MiniMapa o `StatusBar` | [Capítulo 01](01-interfaz-y-navegacion.md) |
| Menú contextual, `OutlineView`, Paleta `⌘K`, copiar/pegar ramas o Historial (64 pasos) | [Capítulo 02](02-nodos-esquema-e-historial.md) |
| Fuentes offline (18), catálogo de tipografías, 4 imágenes/nodo, 12 presets o 297 SVGs | [Capítulo 03](03-texto-tipografias-e-imagenes.md) |
| Formas de nodo (10), degradados, tramas (8), bordes (6), perfiles Ribbon o las 6 sombras | [Capítulo 04](04-estilos-formas-tramas-y-sombras.md) |
| Notas Markdown, 369 iconos Lucide, nubes de rama, 9 layouts, 8 temas, 12 fondos o conectores | [Capítulo 05](05-notas-iconos-nubes-y-mapa.md) |
| Barra de filtros (`Ctrl+F`), las 22 plantillas o mapas guardados en `localStorage` | [Capítulo 06](06-filtros-plantillas-y-guardado.md) |
| Presentación Clásica, Dinámica (lienzo) o Elaborada 3D (estilo Prezi) | [Capítulo 07](07-presentaciones.md) |
| PDF vectorial/mural, PNG/JPEG/SVG, `.odp`/`.pptx`, video `.mp4`/`.webm`, `.mm`, HTML portable o JSON | [Capítulo 08](08-exportacion-e-importacion.md) |
| Todos los atajos, límites exactos, rangos de sliders y claves `localStorage` en un solo vistazo | [Capítulo 09](09-referencia-rapida-y-atajos.md) |

---

## Hallazgos clave verificados durante la auditoría

La lectura directa de `src/` dejó documentadas varias cifras reales y diferencias menores respecto a textos heredados (las marcadas con **✅ Resuelto en `v3.0`** ya fueron alineadas en el código):

- **Iconos vectoriales (`IconPackModal`)**: `TOTAL_VECTOR_ICONS_COUNT` es exactamente **`369` iconos** en 12 categorías (no `500+`/`520+`). **✅ Resuelto en `v3.0`:** el badge de `UnifiedTopBar` usa `{TOTAL_VECTOR_ICONS_COUNT}` dinámico. Ver [Capítulo 05](05-notas-iconos-nubes-y-mapa.md).
- **Plantillas (`ALL_TEMPLATES`)**: **`22` plantillas reales** (`74` etiquetas únicas) más `BLANK_MAP` (no `20`). **✅ Resuelto en `v3.0`:** las 4 plantillas con `'warm'`/`'emerald'` se migraron a `'sunset'`/`'forest'` (verificado por test en `TemplatesModal.test.tsx`). Ver [Capítulo 06](06-filtros-plantillas-y-guardado.md).
- **Galería vectorial (`VectorGalleryModal`)**: **`297` SVGs** en 6 colecciones (`34` temáticas, `10` bocetos, `6` personajes, `48` SVGL, `48` RPG Awesome, `151` doodles). Ver [Capítulo 03](03-texto-tipografias-e-imagenes.md).
- **Atajos de teclado**: **✅ Resuelto en `v3.0`:** conectados `Ctrl+S`, `F11`, `?` (en `useKeyboardShortcuts.ts` + `App.tsx`) y `Ctrl+-` / `Ctrl+0` / `Ctrl++` (en `MindMapCanvas.tsx`). Ver [Capítulo 01](01-interfaz-y-navegacion.md) y [Capítulo 09](09-referencia-rapida-y-atajos.md).
- **Presentaciones**: **✅ Resuelto en `v3.0`:** el switch de Clásica ahora dice *«Radar MiniMapa Superior»* (acorde a `fixed top-2`); en Elaborada 3D, el redimensionado por arrastre permite `0.40×–3.00×` frente al slider `0.50x–2.50x` de `SlideDetailModal`. Ver [Capítulo 07](07-presentaciones.md).
- **Exportación**: **✅ Resuelto en `v3.0`:** `PdfExportModal` inicia en **`8 mm`**, la etiqueta de marcas de corte describe con precisión las guías de esquina de `15 mm`, `ExportImportModal` soporta `onDragOver`/`onDrop` reales y se eliminó `'docs'` muerto en `PresentationExportModal`; en `PresentationExportModal`, la animación continua de cámara sigue siendo automática en `dynamic`/`elaborate` con `≥ 2` diapositivas. Ver [Capítulo 08](08-exportacion-e-importacion.md).

---

## Documentación complementaria del proyecto

- [MANUAL_DE_USUARIO.md](../MANUAL_DE_USUARIO.md) — Guía visual ilustrada con capturas, diagramas SVG y casos prácticos paso a paso.
- [FEATURE_TREE.md](../FEATURE_TREE.md) — Árbol compacto control-por-control de toda la aplicación.
- [DESIGN.md](../DESIGN.md) — Contrato visual y reglas geométricas de nodos.
- [PROJECT_ARCHITECTURE.md](../PROJECT_ARCHITECTURE.md) — Arquitectura técnica Atomic Design, store y utilidades.
- [CHANGELOG.md](../CHANGELOG.md) — Registro histórico de cambios (más reciente primero).
