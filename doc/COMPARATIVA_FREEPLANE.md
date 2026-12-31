# ⚖️ Análisis Comparativo y Roadmap: Freeplane 1.7 vs. FreeMind Map Studio

**Fecha:** 2026-12-30 *(actualizado tras Releases `v3.0`, `v3.1` y `v3.2`)*  
**Referencias base:** Tutorial oficial de **Freeplane 1.7** (aportado por el usuario) vs. auditoría real de **FreeMind Map Studio** documentada en [FEATURE_TREE.md](FEATURE_TREE.md), [PLAN_MEJORAS_V3.md](PLAN_MEJORAS_V3.md) y [doc/manual/README.md](manual/README.md).

---

## 1. Resumen Ejecutivo

- **Dónde FreeMind Map Studio ya supera ampliamente a Freeplane 1.7:** diseño visual moderno, sistema modular de estilos/sombras/tramas/perfiles de arista, catálogo integrado 100% offline (18 tipografías, 297 SVGs, 369 iconos Lucide), hasta 4 imágenes por nodo con 12 presets y brújula 3×3, **3 motores de presentación** (Clásica, Dinámica y Elaborada 3D estilo Prezi) y una suite de exportación de nivel editorial (PDF vectorial/mural, PNG/JPEG/SVG, `.odp`, `.pptx`, video `.mp4`/`.webm` con duración individual `1–60 s`, HTML5 autónomo, Markdown, OPML, `.mm` y JSON).
- **Dónde Freeplane 1.7 sigue por delante (`v3.3–v3.5` pendientes):** estilos nombrados/por nivel/condicionales (`#06b`), atributos `clave=valor` (`#10`), enlaces internos (`#09`), detalles colapsables por nodo (`#17`), LaTeX/KaTeX (`#11b`), fórmulas dinámicas (`#12`), filtros compuestos guardables `.mmfilter` / Buscar y Reemplazar (`#13`), tareas/fechas (`#14`), cifrado AES (`#15`), pestañas/vista dividida (`#16`) y atajos personalizables (`#18`).
- **Ya cerrado en `v3.1–v3.2` (9 de las 11 brechas de Prioridad Alta):** selección múltiple + Modo Selección (`#01`), nodos resumen con llave (`#02`), plegado progresivo `+1`/`−1` + pin `alwaysUnfolded` (`#03`), unir/dividir nodos (`#04`), ordenar hijos (`#05`), copiar/pegar formato (`#06a`), numeración jerárquica automática (`#07`), nodos flotantes libres (`#08`) y motor de layouts híbridos por rama con `CHILD_NODES_LAYOUT` en `.mm` (`#11`).

---

## 2. Matriz Comparativa por Área (10 Dominios)

| Área | Freeplane 1.7 | FreeMind Map Studio | Ventaja actual |
| --- | --- | --- | --- |
| **1. Edición básica y jerarquía** | Core inline/diálogo, `Insert`/`Enter`, drag-and-drop (hermano/hijo), unir (`Join`), dividir (`Split`), ordenar hijos (`Sort`), nodos libres (`Post-it`), desplazamiento manual | Inline (`F2`/doble clic), botón split `[ + Hijo \| ▾ ]`, `Tab`/`Insert`/`Enter`, drag-and-drop anti-ciclos, copiar/cortar/pegar ramas, **Unir/Dividir (`Alt+S`)**, **Ordenar hijos**, **Nodos Flotantes (`Ctrl+Clic`)** | **Empate** (`v3.1–v3.2` igualaron *Join*, *Split*, *Sort* y *Free nodes*) |
| **2. Selección y plegado** | Selección múltiple (`Ctrl`/`Shift`/`Ctrl+A`), auto-selección por hover, plegar/desplegar **1 nivel**, `Siempre desplegado`, `Ir a ID`, centrar nodo (`Alt+C`) | **Selección múltiple (`Ctrl`/`Shift`/`Ctrl+A` + Modo Selección *marquee*)**, **plegado `+1`/`−1`**, **pin `alwaysUnfolded`**, `Esc` a raíz, `⌘K` salto a cualquier nodo | **Empate** (`v3.1` cerró la brecha principal) |
| **3. Vistas y workspace** | Múltiples mapas en pestañas, **vista dividida (`Split view`)**, 2 vistas del mismo mapa, `Outline view`, barras acoplables/ocultables, `F-Bar` | 1 mapa activo a la vez, `OutlineView` (`Alt+O`), `MiniMap` (`S/M/L`), `UnifiedTopBar` limpia, **3 temas UI (`Claro`/`Oscuro`/`Sepia`)** | **Empate** (Freeplane en multi-mapa/split; FreeMind Studio en UX moderna y temas UI) |
| **4. Estilos y formato visual** | **Estilos nombrados**, **estilos por nivel**, **estilos condicionales**, copiar/pegar formato (`Alt+Shift+C/V`), **disposición de hijos por rama (`Child Nodes Layout`, mapas híbridos)**, **numeración automática**, texto rico parcial en el core, 6 formas básicas | **10 formas con cualidades**, **8 tramas SVG**, degradados, **6 estilos de borde/línea** (Doble 2 colores, Zigzag, Ondulado), **4 perfiles Ribbon**, **6 sombras independientes**, **2 modos polares + motor híbrido de 2 pasadas (`CHILD_NODES_LAYOUT` en `.mm`)**, **copiar/pegar formato (`Alt+Shift+C/V`)**, **numeración jerárquica automática (`1.2.3`/`I.II`/`A.B`)**, **8 temas**, **12 fondos**, propagar a hijos/hermanos (**75 propiedades**) | **FreeMind Map Studio** en visual/layouts híbridos; **Freeplane** en estilos nombrados/condicionales (`v3.3 #06b`) |
| **5. Contenido multimedia y metadatos** | 1 imagen por nodo (fija o en detalles), iconos propios PNG, detalles colapsables + tooltip, notas HTML, **atributos `clave=valor`**, **LaTeX**, **fórmulas Groovy**, etiquetas por categoría | **18 fuentes offline**, **297 SVGs**, **369 iconos Lucide**, **hasta 4 imágenes/nodo** (12 presets + brújula 3×3), cuerpo, notas Markdown, etiquetas `#tags`, progreso `%` | **Complementarios** (FreeMind Studio en gráficos/imágenes/tipografía; Freeplane en datos estructurados) |
| **6. Relaciones y agrupaciones** | Aristas, conectores libres con etiquetas, nubes (4 formas), **Nodos Resumen (`Summary node`) con llave**, enlaces internos (`#NodeID`, ancla, alias, rutas), múltiples enlaces inline, `mailto:` | Aristas avanzadas (7 formas + `hidden` global, 4 perfiles), conectores libres con Sombra #6, nubes (6 formas, `box`/`hull`, Sombra #4), **Nodos Resumen con llave SVG (`curly`/`bracket`/`line`)**, 1 enlace URL externo por nodo | **Complementarios** (enlaces internos pendientes en `v3.3 #09`) |
| **7. Búsqueda y filtrado** | **Filter Composer** (`AND`/`OR`, filtros guardables `.mmfilter`, undo/redo de filtro, ocultar no coincidentes, **Buscar y Reemplazar**, refinar filtro, mostrar ancestros/descendientes) | `FilterBar` 2 filas (texto, 1 `#tag`, 7 niveles de progreso, 5 pills de metadatos, 4 fechas, `Árbol Contextual`; atenúa al `22%`) | **Freeplane** (filtros compuestos guardables, ocultar ramas y buscar/reemplazar) |
| **8. Presentaciones** | 1 modo sobre el lienzo con slides guardables (foco, zoom, filtro y plegado por slide) + atenuado | **3 motores completos**: Clásica (3 fases auto-paginadas + modal `E`), Dinámica (marcos + notas `N`) y **Elaborada 3D estilo Prezi** (5 acomodos + `Configuración Global` + `SlideDetailModal`) | **FreeMind Map Studio** (muy por delante) |
| **9. Exportación y publicación** | Impresión, `.mm`, Java Applet (obsoleto), URL remota | **PDF vectorial y mural `2×1..3×3`**, PNG/JPEG/SVG (`1x`/`2x`/`4x`), **`.odp`**, **`.pptx`**, **video `.mp4`/`.webm`** (duración individual `1–60 s`), **HTML5 autónomo**, Markdown (3 modos), OPML 2.0, `.mm`, JSON | **FreeMind Map Studio** (muy por delante) |
| **10. Productividad, seguridad y extensiones** | Recordatorios/calendario + gestor de tareas, **cifrado con contraseña** (mapa o ramas), **historial local**, atajos personalizables, scripts Groovy, add-ons, Code Explorer JVM, batch CLI | **Historial visual de 64 pasos con diff semántico**, **22 plantillas** + mapa en blanco, 100% offline en `localStorage` | **Freeplane** (tareas/fechas, cifrado, scripts y atajos personalizables) |

---

## 3. Fortalezas Donde FreeMind Map Studio Ya Supera a Freeplane 1.7

- **Ecosistema visual integrado 100% offline:** 18 tipografías libres, 297 ilustraciones SVG en 6 colecciones (con licencias/GitHub), 369 iconos Lucide y hasta 4 imágenes por nodo con 12 presets y brújula 3×3.
- **Motor gráfico editorial:** 10 formas con cualidades, 8 tramas SVG, 6 bordes/líneas (incluyendo Doble con 2 colores, Zigzag y Ondulado), 4 perfiles Ribbon, 6 sombras independientes y 9 layouts (incl. `Árbol ↓`).
- **Presentaciones integradas:** 3 modos distintos (`Clásica`, `Dinámica` y `Elaborada 3D` estilo Prezi) sin depender de software externo.
- **Exportación moderna:** PDF vectorial/mural, PNG/JPEG/SVG (`1x`/`2x`/`4x`), `.odp`, `.pptx`, video `.mp4`/`.webm`, HTML5 autónomo, Markdown, OPML, `.mm` y JSON.
- **Experiencia de uso:** barra superior consolidada, `⌘K` (75 comandos estáticos), historial visual de 64 pasos con diff semántico, 22 plantillas y 3 temas de interfaz (`Claro`/`Oscuro`/`Sepia`).

---

## 4. Qué le Falta al Proyecto (Clasificado por Prioridad)

### Prioridad Alta — Brechas funcionales clave en el uso diario (11 ítems)

> 💡 **Galería visual:** los 19 apartados cuentan con **20 infografías SVG** en [`doc/img/comparativa-freeplane/`](img/comparativa-freeplane/) (`19` fichas `960×540` + diseño técnico detallado `19b` de `1200×820`).

1. **✅ Implementado (`v3.1`) — Selección múltiple de nodos (`Ctrl+clic`, `Shift+clic`, `Ctrl+A` / caja de selección):** incluye botón cruz *Modo Selección*, barra flotante superior y acciones en lote.
   ![01 — Selección múltiple de nodos](img/comparativa-freeplane/01-seleccion-multiple.svg)
2. **✅ Implementado (`v3.2`) — Nodos Resumen (`Summary node` con llave/corchete):** `CanvasSummariesLayer` con 3 estilos (`curly`, `bracket`, `line`).
   ![02 — Nodos Resumen (Summary node)](img/comparativa-freeplane/02-nodos-resumen.svg)
3. **✅ Implementado (`v3.1`) — Plegado progresivo por nivel (`+1` / `−1`) y `Siempre desplegado` (`alwaysUnfolded`):** pin verde inmune a plegado global.
   ![03 — Plegado progresivo por nivel](img/comparativa-freeplane/03-plegado-por-nivel.svg)
4. **✅ Implementado (`v3.1`) — Unir nodos (`Join nodes`) y Dividir nodo (`Split node`):** fusión completa (texto, cuerpo, notas `---`, tags, iconos, 4 imágenes, enlace y progreso) y división por cursor (`Alt+S`) o cascada automática.
   ![04 — Unir (Join) y Dividir (Split) nodos](img/comparativa-freeplane/04-unir-y-dividir-nodos.svg)
5. **✅ Implementado (`v3.1`) — Ordenar hijos (`Sort children`):** criterios `alpha` (español numérico), `progress` y `date`, ascendente/descendente y recursivo opcional.
   ![05 — Ordenar hijos (Sort children)](img/comparativa-freeplane/05-ordenar-hijos.svg)
6. **✅ Implementado (`v3.1 #06a` + `v3.3 #06b`) — Estilos nombrados reutilizables + Estilos por Nivel + Copiar/Pegar formato (`Alt+Shift+C` / `Alt+Shift+V`):** paleta de estilos nombrados, captura/aplicación por nivel (`Raíz`/`N1`/`N2`/`N3+`) y conmutador `Básico / Avanzado` en `ToolPanel`.
   ![06 — Estilos nombrados, por nivel y copiar formato](img/comparativa-freeplane/06-estilos-nombrados-y-nivel.svg)
7. **✅ Implementado (`v3.2`) — Numeración automática jerárquica (`1.2.3`, `I.II`, `A.B`):** `nodeNumbering.ts` global o por rama sin mutar `node.text`.
   ![07 — Numeración automática jerárquica](img/comparativa-freeplane/07-numeracion-automatica.svg)
8. **✅ Implementado (`v3.2`) — Nodos flotantes libres (`Free nodes / Post-it`):** botón en `[ + Hijo | ▾ ]`, `Ctrl/Cmd+Clic` en fondo vacío, asa de arrastre libre y reincorporación al soltar.
   ![08 — Nodos flotantes libres (Post-it)](img/comparativa-freeplane/08-nodos-flotantes-libres.svg)
9. **✅ Implementado (`v3.3 #09`) — Enlaces internos entre nodos (`#NodeID`, `node:<id>`, `map:<mapId>#<nodeId>`) y múltiples enlaces inline:** resolución con despliegue de ancestros y vuelo de cámara (`focusTarget`), selector rápido en `ContentTab`, ancla rápida en menú contextual y enlaces Markdown inline `[texto](url|#id)`.
   ![09 — Enlaces internos y múltiples enlaces](img/comparativa-freeplane/09-enlaces-internos.svg)
10. **✅ Implementado (`v3.3 #10`) — Atributos estructurados (`clave = valor`) en tabla dentro del nodo:** sección `Atributos (Clave = Valor)` en `ContentTab` (`Texto`/`Número`/`Fecha`/`Enlace`, reordenar y visibilidad), tabla compacta en lienzo, toggle global en `[Vista ▾]`, filtro `Con Atributos` en `FilterBar`, tabla Markdown y `<attribute NAME="..." VALUE="..."/>` en `.mm`.
    ![10 — Atributos estructurados (clave = valor)](img/comparativa-freeplane/10-atributos-clave-valor.svg)
11. **✅ Implementado (`v3.2`) — Layout por Rama y Global (Mapas Híbridos / `Child Nodes Layout`):** motor recursivo de 2 pasadas (`hybridLayout.ts`), selector unificado Opción B (`4×2` + Alineación + Densidad `1×/2×`), reset global `Restablecer todo el árbol y ramas` y persistencia XML `CHILD_NODES_LAYOUT` en `.mm`.
    ![19 — Layout por Rama y Global (Mapas Híbridos)](img/comparativa-freeplane/19-layout-por-rama-hibrido.svg)
    ![19b — Diseño Detallado: Selector, Motor Recursivo en 2 Pasadas y Resultado Híbrido](img/comparativa-freeplane/19b-layout-por-rama-diseno-detallado.svg)

### Prioridad Media — Potencia para *power-users* (8 ítems)

12. **✅ Implementado (`v3.4 #11b`) — Fórmulas matemáticas LaTeX (KaTeX offline lazy):** soporte de `$E=mc^2$` y `$$...$$` en nodos y notas Markdown con carga diferida y aviso suave ante errores de sintaxis.
    ![11 — Fórmulas matemáticas LaTeX (KaTeX)](img/comparativa-freeplane/11-formulas-latex.svg)
13. **✅ Implementado (`v3.4 #12`) — Fórmulas calculadas seguras (`=SUM`, `=AVG`, `=COUNT`, `=MIN`, `=MAX`):** evaluador seguro sin `eval`/`Function` sobre hijos, `attr:<Clave>` y `#nodeId`, con detección de ciclos (`#CICLO!`) y badge `fx`.
    ![12 — Fórmulas calculadas tipo hoja de cálculo](img/comparativa-freeplane/12-formulas-calculadas.svg)
14. **✅ Implementado (`v3.4 #13`) — Buscar y Reemplazar (`Ctrl+H`) + Filtros compuestos guardables (`AND`/`OR`) + modo `Ocultar`:** reemplazo masivo en 1 snapshot de Undo, constructor de reglas, presets en `localStorage` (`freemind_saved_filters_v1`) y podado temporal de ramas en `MindMapCanvas`.
    ![13 — Buscar/Reemplazar y Filtros compuestos](img/comparativa-freeplane/13-buscar-reemplazar-y-filtros.svg)
15. **✅ Implementado (`v3.4 #14`) — Fechas límite y Gestión de Tareas (`ContentTab → Tareas del Mapa`):** campo `dueDate` + `taskCompleted`, badges de estado en lienzo (rojo/ámbar/verde), filtro `Con Fecha` + `Vencimiento` y subpanel consolidado en la pestaña `Texto`.
    ![14 — Fechas límite y gestor de tareas](img/comparativa-freeplane/14-fechas-limite-y-tareas.svg)
16. **✅ Implementado (`v3.5 #15`) — Protección con contraseña (Web Crypto API — AES-GCM 256-bit):** cifrado/descifrado local por rama (`PBKDF2` SHA-256 `100,000` iteraciones), modal `PasswordModal`, badge 🔒 `Cifrada` y opción en menú contextual.
    ![15 — Protección con contraseña (AES-GCM)](img/comparativa-freeplane/15-proteccion-contrasena-aes.svg)
17. **✅ Implementado (`v3.5 #16`) — Múltiples pestañas de mapas abiertos y Vista Dividida (`Split view`):** barra compacta `WorkspaceTabsBar`, apertura en pestaña desde `UnifiedTopBar` / `SavedMapsModal` y divisor arrastrable con segundo `MindMapCanvas`.
    ![16 — Pestañas múltiples y Vista Dividida](img/comparativa-freeplane/16-pestanas-y-vista-dividida.svg)
18. **✅ Implementado (`v3.3 #17`) — Detalles colapsables por nodo (`bodyCollapsed`) + modo `Minimizar nodo` (tooltip en hover):** botón `▾`/`▸` en nodos con `body`, switch `Minimizar nodo (tooltip)` en `ContentTab`, opción `Minimizar Nodo / Restaurar Nodo` en menú contextual y tooltip flotante completo.
    ![17 — Detalles colapsables y Minimizar nodo](img/comparativa-freeplane/17-detalles-colapsables-y-tooltip.svg)
19. **✅ Implementado (`v3.5 #18`) — Editor de Atajos Personalizables (`shortcutsRegistry.ts`):** `20` atajos editables por captura de tecla en `ShortcutsModal`, presets `FreeMind Studio` / `Freeplane Classic`, detección de conflictos con intercambio y persistencia `freemind_custom_shortcuts_v1`.
    ![18 — Atajos personalizables y conexión real](img/comparativa-freeplane/18-atajos-personalizables.svg)

### Prioridad Baja / No Aplica en Arquitectura Web Offline

- **Java Applet:** tecnología obsoleta; el exportador `_portable.html` ya la reemplaza con ventaja.
- **Code Explorer / ArchUnit (JVM), Scripting Groovy y Batch CLI:** exclusivos del ecosistema Java de escritorio.
- **Indexación de Windows 7 y diccionarios `.ortho`:** el navegador ya provee corrector ortográfico nativo.

---

## 5. Hoja de Ruta Recomendada (Top 5 de Mayor Impacto)

1. **Productividad de edición:** Selección múltiple + Copiar/Pegar formato + Unir / Dividir / Ordenar hijos.
2. **Estructura profesional:** Nodos Resumen (`Summary node`) + **Layout por rama (mapas híbridos)** + Plegado por 1 nivel + Numeración automática.
3. **Consistencia visual rápida:** Estilos nombrados reutilizables y Estilos automáticos por Nivel.
4. **Semántica y datos:** Atributos `clave = valor` + Enlaces internos entre nodos (mejora además el soporte `.mm`).
5. **Búsqueda y rigor técnico:** Buscar y Reemplazar (`Ctrl+H`) + modo ocultar en `FilterBar` + fórmulas LaTeX (KaTeX).
