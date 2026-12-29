# ⚖️ Análisis Comparativo y Roadmap: Freeplane 1.7 vs. FreeMind Map Studio

**Fecha:** 2026-12-29  
**Referencias base:** Tutorial oficial de **Freeplane 1.7** (aportado por el usuario) vs. auditoría real de **FreeMind Map Studio** documentada en [FEATURE_TREE.md](FEATURE_TREE.md) y [doc/manual/README.md](manual/README.md) (10 archivos, 3,648 líneas auditadas contra `src/`).

---

## 1. Resumen Ejecutivo

- **Dónde FreeMind Map Studio ya supera ampliamente a Freeplane 1.7:** diseño visual moderno, sistema modular de estilos/sombras/tramas/perfiles de arista, catálogo integrado 100% offline (18 tipografías, 297 SVGs, 369 iconos Lucide), hasta 4 imágenes por nodo con 12 presets y brújula 3×3, **3 motores de presentación** (Clásica, Dinámica y Elaborada 3D estilo Prezi) y una suite de exportación de nivel editorial (PDF vectorial/mural, PNG/JPEG/SVG, `.odp`, `.pptx`, video `.mp4`/`.webm` con duración individual `1–60 s`, HTML5 autónomo, Markdown, OPML, `.mm` y JSON).
- **Dónde Freeplane 1.7 sigue por delante:** productividad estructural y trabajo intensivo con datos dentro de mapas grandes (selección múltiple, *Summary nodes*, plegado progresivo por nivel, *Join/Split/Sort*, estilos nombrados/condicionales, nodos flotantes libres, atributos `clave=valor`, enlaces internos, LaTeX, fórmulas Groovy, filtros compuestos guardables `.mmfilter`, gestión de tareas/recordatorios y cifrado).

---

## 2. Matriz Comparativa por Área (10 Dominios)

| Área | Freeplane 1.7 | FreeMind Map Studio | Ventaja actual |
| --- | --- | --- | --- |
| **1. Edición básica y jerarquía** | Core inline/diálogo, `Insert`/`Enter`, drag-and-drop (hermano/hijo), unir (`Join`), dividir (`Split`), ordenar hijos (`Sort`), nodos libres (`Post-it`), desplazamiento manual | Inline (`F2`/doble clic), `Tab`/`Insert`/`Enter`, drag-and-drop anti-ciclos (`isDescendant`), copiar/cortar/pegar ramas con clonación de IDs | **Freeplane** (tiene *Join*, *Split*, *Sort*, *Free nodes* y desplazamiento manual) |
| **2. Selección y plegado** | Selección múltiple (`Ctrl`/`Shift`/`Ctrl+A`), auto-selección por hover, plegar/desplegar **1 nivel**, `Siempre desplegado`, `Ir a ID`, centrar nodo (`Alt+C`) | Selección individual, plegar/desplegar nodo o todo, `Esc` a raíz, `⌘K` salto a cualquier nodo | **Freeplane** (multi-selección y plegado por niveles) |
| **3. Vistas y workspace** | Múltiples mapas en pestañas, **vista dividida (`Split view`)**, 2 vistas del mismo mapa, `Outline view`, barras acoplables/ocultables, `F-Bar` | 1 mapa activo a la vez, `OutlineView` (`Alt+O`), `MiniMap` (`S/M/L`), `UnifiedTopBar` limpia, **3 temas UI (`Claro`/`Oscuro`/`Sepia`)** | **Empate** (Freeplane en multi-mapa/split; FreeMind Studio en UX moderna y temas UI) |
| **4. Estilos y formato visual** | **Estilos nombrados**, **estilos por nivel**, **estilos condicionales**, copiar/pegar formato (`Alt+Shift+C/V`), **disposición de hijos por rama (`Child Nodes Layout`, mapas híbridos)**, **numeración automática**, texto rico parcial en el core, 6 formas básicas | **10 formas con cualidades**, **8 tramas SVG**, degradados, **6 estilos de borde/línea** (Doble 2 colores, Zigzag, Ondulado), **4 perfiles Ribbon**, **6 sombras independientes**, **9 layouts (solo globales)**, **8 temas**, **12 fondos**, propagar a hijos/hermanos (**75 propiedades**) | **Complementarios** (FreeMind Studio en diseño visual; Freeplane en estilos reutilizables y layouts híbridos por rama) |
| **5. Contenido multimedia y metadatos** | 1 imagen por nodo (fija o en detalles), iconos propios PNG, detalles colapsables + tooltip, notas HTML, **atributos `clave=valor`**, **LaTeX**, **fórmulas Groovy**, etiquetas por categoría | **18 fuentes offline**, **297 SVGs**, **369 iconos Lucide**, **hasta 4 imágenes/nodo** (12 presets + brújula 3×3), cuerpo, notas Markdown, etiquetas `#tags`, progreso `%` | **Complementarios** (FreeMind Studio en gráficos/imágenes/tipografía; Freeplane en datos estructurados) |
| **6. Relaciones y agrupaciones** | Aristas, conectores libres con etiquetas, nubes (4 formas), **Nodos Resumen (`Summary node`) con llave**, enlaces internos (`#NodeID`, ancla, alias, rutas), múltiples enlaces inline, `mailto:` | Aristas avanzadas (7 formas + `hidden` global, 4 perfiles), conectores libres con Sombra #6, nubes (6 formas, `box`/`hull`, Sombra #4), 1 enlace URL externo por nodo | **Freeplane** en semántica (*Summary nodes* y enlaces internos); **FreeMind Studio** en estética de nubes/aristas |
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

1. **Selección múltiple de nodos (`Ctrl+clic`, `Shift+clic`, `Ctrl+A` / caja de selección):** hoy todo opera sobre 1 solo nodo. Permitiría aplicar formato, color, iconos, mover, borrar o unir varios nodos a la vez.
   ![01 — Selección múltiple de nodos](img/comparativa-freeplane/01-seleccion-multiple.svg)
2. **Nodos Resumen (`Summary node` con llave/corchete):** agrupar 2 o más hermanos con una llave visual que apunta a un nodo conclusión.
   ![02 — Nodos Resumen (Summary node)](img/comparativa-freeplane/02-nodos-resumen.svg)
3. **Plegado progresivo por nivel (`Desplegar 1 nivel` / `Plegar 1 nivel`) y `Siempre desplegado`:** hoy solo existe plegar el nodo activo o plegar/desplegar todo el mapa.
   ![03 — Plegado progresivo por nivel](img/comparativa-freeplane/03-plegado-por-nivel.svg)
4. **Unir nodos (`Join nodes`) y Dividir nodo (`Split node`):** fusionar varios nodos seleccionados (por salto de línea, espacio o coma) o partir un nodo multilínea en varios hijos.
   ![04 — Unir (Join) y Dividir (Split) nodos](img/comparativa-freeplane/04-unir-y-dividir-nodos.svg)
5. **Ordenar hijos (`Sort children`):** ordenar los subnodos de una rama alfabéticamente (A→Z / Z→A), por progreso o por fecha de modificación.
   ![05 — Ordenar hijos (Sort children)](img/comparativa-freeplane/05-ordenar-hijos.svg)
6. **Estilos nombrados reutilizables + Estilos por Nivel + Copiar/Pegar formato (`Alt+Shift+C` / `Alt+Shift+V`):** hoy existe propagar a hijos/hermanos, pero no guardar una paleta de estilos propios (*"Título"*, *"Idea"*, *"Alerta"*) ni aplicar estilos automáticos por profundidad (`Nivel 1`, `Nivel 2`...).
   ![06 — Estilos nombrados, por nivel y copiar formato](img/comparativa-freeplane/06-estilos-nombrados-y-nivel.svg)
7. **Numeración automática jerárquica (`1.`, `1.1.`, `1.2.`):** activar numeración automática en una rama o en todo el mapa.
   ![07 — Numeración automática jerárquica](img/comparativa-freeplane/07-numeracion-automatica.svg)
8. **Nodos flotantes libres (`Free nodes / Post-it`) y ajuste manual de posición:** poder colocar notas sueltas o leyendas en cualquier coordenada `(X, Y)` sin depender del layout automático (con opción `Restablecer posición`).
   ![08 — Nodos flotantes libres (Post-it)](img/comparativa-freeplane/08-nodos-flotantes-libres.svg)
9. **Enlaces internos entre nodos (`#NodeID` / ancla / salto rápido) y múltiples enlaces en el texto:** hoy cada nodo solo admite 1 URL externa; falta enlazar un nodo con otro nodo del mismo mapa (o con otro mapa guardado en `localStorage`).
   ![09 — Enlaces internos y múltiples enlaces](img/comparativa-freeplane/09-enlaces-internos.svg)
10. **Atributos estructurados (`clave = valor`) en tabla dentro del nodo:** clave para mapas técnicos, presupuestos, fichas y fidelidad total al importar/exportar `.mm` de Freeplane.
    ![10 — Atributos estructurados (clave = valor)](img/comparativa-freeplane/10-atributos-clave-valor.svg)
11. **Layout por Rama y Global (Mapas Híbridos / `Child Nodes Layout`):** hoy los 9 layouts son exclusivamente globales (`mindMap.layout`). Incorporar un selector dual (global o por nodo `node.childLayout`) para controlar **dirección y alineación de hijos** (columna izq./ambos/der., fila arriba/abajo tipo organigrama, doble fila, alineación arriba/centro/abajo), **herencia automática (`Auto`)** y botón **`Restablecer`** permitiría combinar múltiples layouts en un mismo mapa.
    ![19 — Layout por Rama y Global (Mapas Híbridos)](img/comparativa-freeplane/19-layout-por-rama-hibrido.svg)
    ![19b — Diseño Detallado: Selector, Motor Recursivo en 2 Pasadas y Resultado Híbrido](img/comparativa-freeplane/19b-layout-por-rama-diseno-detallado.svg)

### Prioridad Media — Potencia para *power-users* (8 ítems)

12. **Fórmulas matemáticas LaTeX (KaTeX):** soporte de `$E=mc^2$` en nodos y notas.
    ![11 — Fórmulas matemáticas LaTeX (KaTeX)](img/comparativa-freeplane/11-formulas-latex.svg)
13. **Fórmulas calculadas tipo hoja de cálculo (`=SUM(hijos)`, `=AVG(...)`, `=COUNT(...)`):** útil para presupuestos, estimaciones de horas y seguimiento de proyectos.
    ![12 — Fórmulas calculadas tipo hoja de cálculo](img/comparativa-freeplane/12-formulas-calculadas.svg)
14. **Buscar y Reemplazar (`Ctrl+H`) + Filtros compuestos guardables (`AND`/`OR`) + modo "Ocultar no coincidentes":** hoy `FilterBar` atenúa al `22%` pero no oculta ramas, no guarda filtros ni reemplaza texto masivamente.
    ![13 — Buscar/Reemplazar y Filtros compuestos](img/comparativa-freeplane/13-buscar-reemplazar-y-filtros.svg)
15. **Fechas límite y recordatorios (Gestión de Tareas):** asignar fecha de vencimiento a un nodo, icono de alerta visual y una vista/modal consolidado de tareas pendientes.
    ![14 — Fechas límite y gestor de tareas](img/comparativa-freeplane/14-fechas-limite-y-tareas.svg)
16. **Protección con contraseña (Web Crypto API — AES-GCM):** cifrar una rama sensible o el mapa completo localmente.
    ![15 — Protección con contraseña (AES-GCM)](img/comparativa-freeplane/15-proteccion-contrasena-aes.svg)
17. **Múltiples pestañas de mapas abiertos y Vista Dividida (`Split view`):** comparar dos mapas o trabajar en dos zonas de un mapa grande a la vez.
    ![16 — Pestañas múltiples y Vista Dividida](img/comparativa-freeplane/16-pestanas-y-vista-dividida.svg)
18. **Detalles colapsables por nodo + modo Minimizar nodo (tooltip en hover):** hoy `body` se muestra o se oculta globalmente, sin triángulo individual por nodo ni vista compacta en tooltip.
    ![17 — Detalles colapsables y Minimizar nodo](img/comparativa-freeplane/17-detalles-colapsables-y-tooltip.svg)
19. **Atajos personalizables y conexión de etiquetas sin handler:** implementar los manejadores reales de `Ctrl+S`, `F11`, `?` y `Ctrl+-/0/+` (detectados en la auditoría de `doc/manual/01-interfaz-y-navegacion.md` y `09-referencia-rapida-y-atajos.md`) y permitir reasignar atajos.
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
