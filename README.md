<div align="center">

<h1>🧠 FreeMind Map Studio</h1>

<p><strong>Convierte ideas complejas en mapas mentales visuales, documentos y presentaciones — 100% offline, gratis y directo en tu navegador.</strong></p>

<p>
  <a href="#-privacidad-total"><img src="https://img.shields.io/badge/100%25-Offline-0ea5e9?style=flat-square" alt="100% Offline" /></a>
  <a href="#-exporta-imprime-y-comparte"><img src="https://img.shields.io/badge/Compatible-Freeplane_.mm-2563eb?style=flat-square" alt="Compatible Freeplane .mm" /></a>
  <a href="#-privacidad-total"><img src="https://img.shields.io/badge/Sin_cuentas-Sin_límites-8b5cf6?style=flat-square" alt="Sin cuentas ni límites" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="Licencia MIT" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-0284c7?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Zustand-5-443e38?style=flat-square" alt="Zustand 5" />
  <img src="https://img.shields.io/badge/Vitest-Pruebas-6e9f18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/pnpm-Package_Manager-f69220?style=flat-square&logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/Built_with-Google_Antigravity-4285f4?style=flat-square&logo=google&logoColor=white" alt="Built with Google Antigravity" />
</p>

<p>
  <a href="#-qué-puedes-hacer">Qué puedes hacer</a> ·
  <a href="#-un-vistazo-al-editor">Editor</a> ·
  <a href="#-diseña-y-personaliza-cada-idea">Diseño</a> ·
  <a href="#-layouts-polares-y-mapas-híbridos-por-rama">Layouts</a> ·
  <a href="#-control-total-en-mapas-grandes">Mapas grandes</a> ·
  <a href="#-presenta-tus-ideas-en-3-estilos">Presentaciones</a> ·
  <a href="#-exporta-imprime-y-comparte">Exportar</a> ·
  <a href="#-cómo-ejecutarlo-en-tu-equipo">Ejecutar</a>
</p>

<img src="doc/img/screenshots/screenshot-01-editor-principal.png" alt="Editor principal de FreeMind Map Studio" width="100%" />

</div>

---

## ✨ ¿Qué puedes hacer?

- **Capturar ideas sin soltar el teclado:** botón split único **`[ + Hijo | ▾ ]`** (Hijo `Tab`, Hermano `Enter` y **Nodo Flotante** `Ctrl+Clic`), arrastre de ramas con protección anti-ciclos, **Unir/Dividir (`Alt+S`)**, **Ordenar hijos**, **Nodos Resumen con llave `{`/`[`/`|`**, **numeración jerárquica automática (`1.2.3`, `I.II`, `A.B`)** y 64 pasos de historial.
- **Dar identidad visual a cada tema:** elige entre 10 formas, bocadillos de diálogo o pensamiento, 6 sombras independientes, nubes para agrupar áreas, conectores cruzados y **369 iconos vectoriales** (además de 297 SVGs y 18 tipografías offline).
- **Enriquecer cada nodo más allá de un título:** escribe notas con formato Markdown y **fórmulas matemáticas LaTeX offline (`KaTeX`: `$...$`, `$$...$$`)**, **cálculos automáticos tipo Excel (`=SUM(hijos)`, `=AVG`, `=COUNT`, `=MIN`, `=MAX`, con etiqueta o en cuerpo)**, **atributos estructurados (`clave = valor` con round-trip `.mm`)**, enlaces internos (`#id`, ancla rápida y `[texto](#id)`), **detalles colapsables / `Minimizar nodo`**, hasta 4 imágenes por nodo, etiquetas, **fechas límite y subpanel `Tareas del Mapa`**.
- **Dominar mapas grandes sin perderte:** **selección múltiple** (botón cruz Modo Selección, *marquee*, `Ctrl/Shift+Clic`, `Ctrl+A` y barra flotante en lote), **Copiar/Pegar formato (`Alt+Shift+C`/`V`)**, **estilos nombrados y por nivel + modo `[Básico | Avanzado]`**, **plegado progresivo `+1`/`−1`** y pin *Siempre Desplegado*, menú contextual híbrido **`B + C + Buscador`**, **Buscar y Reemplazar (`Ctrl+H`)**, filtros compuestos **`AND`/`OR`** con modo **`Ocultar`** y presets guardados, **pestañas múltiples y Vista Dividida (`Split view`)**, **cifrado local AES-GCM 256-bit** por rama y **editor de atajos personalizables**.
- **Presentar tus ideas en 3 estilos:** diapositivas clásicas listas al instante, cámara cinematográfica sobre el mapa o un escenario espacial 3D interactivo tipo Prezi.
- **Compartir en el formato que necesites:** exporta **videos animados HD (`.webm`)**, imprime pósters gigantes en PDF, genera PowerPoint o LibreOffice, imágenes HD, Markdown, HTML interactivo o ábrelo en Freeplane (`.mm`).

---

## 🧭 Un vistazo al editor

<p><img src="doc/img/manual/manual-tour-interfaz.svg" alt="Recorrido visual por el editor de FreeMind Map Studio" width="100%" /></p>

El editor está organizado en **3 zonas simples** para que todo quede a mano sin tapar tus ideas:

1. **Barra superior:** crea nodos, deshaz cambios, auto-ordena el mapa, abre la búsqueda, lanza una presentación o exporta desde un solo lugar.
2. **Lienzo infinito:** haz zoom libremente, arrastra ramas para reorganizarlas, dibuja relaciones entre ideas lejanas y usa el **clic derecho** para copiar o cortar solo un nodo o toda su rama, pegar como hermano y aplicar estilos en lote.
3. **Panel lateral de edición:** aparece cuando lo necesitas para cambiar textos, colores, formas, notas, iconos, nubes o el tema general del mapa.

---

## 🎨 Diseña y personaliza cada idea

Tienes control total tanto sobre un nodo individual como sobre todo el mapa con un solo clic:

- **Formas y bocadillos:** burbuja, línea, rectángulo, cuadrado, óvalo, círculo, cápsula, hexágono, flecha y estrella. En los bocadillos puedes ajustar estilo (recto, curvo o nube de pensamiento), dirección y tamaño de la colita.
- **Acabados visuales:** colores sólidos, degradados, tramas, imágenes de fondo, bordes personalizados y 6 sombras independientes (texto, imagen, nodo, nube, ramas y conectores).
- **Agrupación y relaciones:** encierra temas relacionados con nubes en 6 formas distintas y une ideas de diferentes ramas con flechas curvas etiquetadas.
- **Estilos listos para usar:** 8 temas de color para el mapa, 12 fondos de lienzo (cuadrícula, puntos, plano técnico, panal, pizarra y más) y 3 apariencias para el editor (**Oscuro**, **Claro** y **Sepia**).

<table>
  <tr>
    <td width="50%" valign="top">
      <p><strong>Textos y tipografía a medida</strong></p>
      <img src="doc/img/screenshots/screenshot-02-panel-contenido.png" alt="Edición de texto, cuerpo y tipografía" width="100%" />
      <p>Personaliza título, descripción, fuente, tamaño, alineación, color y sombra del texto.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Notas enriquecidas, enlaces y progreso</strong></p>
      <img src="doc/img/screenshots/screenshot-03-panel-notas-markdown.png" alt="Notas Markdown, enlaces y progreso" width="100%" />
      <p>Convierte cada nodo en una ficha completa con apuntes Markdown, enlaces y porcentaje de avance.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><strong>369 iconos vectoriales</strong></p>
      <img src="doc/img/screenshots/screenshot-04-panel-iconoteca.png" alt="Galería de iconos vectoriales" width="100%" />
      <p>Señala prioridades, estados, categorías y conceptos con iconos nítidos a cualquier tamaño.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Nubes para agrupar áreas completas</strong></p>
      <img src="doc/img/screenshots/screenshot-05-panel-nubes.png" alt="Nubes de agrupación visual" width="100%" />
      <p>Destaca fases, equipos o bloques enteros con 6 formas de nube, transparencia, tramas y sombra.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><strong>8 temas de mapa y 12 fondos de lienzo</strong></p>
      <img src="doc/img/screenshots/screenshot-06-panel-tema-lienzo.png" alt="Temas del mapa y fondos de lienzo" width="100%" />
      <p>Cambia por completo la estética del mapa en un clic sin perder tu estructura ni tus notas.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Más de 20 plantillas para no empezar en blanco</strong></p>
      <img src="doc/img/screenshots/screenshot-09-galeria-plantillas.png" alt="Galería de plantillas" width="100%" />
      <p>Arranca proyectos, clases, lluvia de ideas, planes estratégicos o resúmenes en segundos.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><strong>Apariencia clara</strong></p>
      <img src="doc/img/screenshots/screenshot-17-tema-claro.png" alt="Editor en apariencia clara" width="100%" />
      <p>Ideal para trabajar con luz de día o preparar capturas limpias para documentos.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Apariencia sepia</strong></p>
      <img src="doc/img/screenshots/screenshot-18-tema-sepia.png" alt="Editor en apariencia sepia" width="100%" />
      <p>Pensada para lectura y sesiones largas de escritura con menor fatiga visual.</p>
    </td>
  </tr>
</table>

---

## 📐 Layouts polares y mapas híbridos por rama

Cambia la estructura global del mapa o **combina distintas disposiciones dentro de un mismo mapa** mediante el motor híbrido de 2 pasadas (`CHILD_NODES_LAYOUT` compatible con Freeplane `.mm`):

- **Modos polares globales:** **`Radial ●`** (compacto y uniforme por hermanos) y **`Circular ○`** (anillos concéntricos con reparto proporcional al peso de hojas).
- **Motor híbrido (`4×2` direcciones + modificadores):** *Izquierda*, *Derecha*, *Ambos ↔*, *Ambos ↕*, *Arriba ↑*, *Abajo ↓*, *Árbol ↑* y *Árbol ↓*, combinables con **Alineación** (`Inicio / Centro / Fin`) y **Densidad** (`Simple 1× / Doble 2×`) a nivel global (`Mapa`) o solo para una rama (`Estilos`, con botón `↶ Heredar` y reset global `Restablecer todo el árbol y ramas`).

<p><img src="doc/img/diagramas/layouts.svg" alt="Comparativa visual de layouts polares y mapas híbridos por rama" width="100%" /></p>

---

## ⚡ Control total en mapas grandes

Cuando un mapa crece a decenas o cientos de ideas, tienes cuatro herramientas para mantener el control:

<table>
  <tr>
    <td width="50%" valign="top">
      <p><strong>Vista de esquema tipo índice (<code>Alt+O</code>)</strong></p>
      <img src="doc/img/screenshots/screenshot-07-outline-arbol.png" alt="Vista de esquema jerárquico" width="100%" />
      <p>Recorre y edita tu mapa como una lista ordenada que se sincroniza al instante con el lienzo.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Búsqueda con filtros y enfoque (<code>Ctrl+F</code>)</strong></p>
      <img src="doc/img/screenshots/screenshot-08-buscador-spotlight.png" alt="Búsqueda avanzada con resaltado" width="100%" />
      <p>Encuentra nodos por texto, notas, etiquetas, progreso, fecha o adjuntos mientras atenúa el resto del mapa.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><strong>Historial visual de 64 pasos (<code>Ctrl+Shift+H</code>)</strong></p>
      <img src="doc/img/screenshots/screenshot-12-linea-tiempo-historial.png" alt="Línea de tiempo del historial" width="100%" />
      <p>Revisa qué cambió en cada paso y vuelve con un clic a una versión anterior de tu sesión.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>Paleta rápida de comandos (<code>⌘K</code>)</strong></p>
      <img src="doc/img/screenshots/screenshot-13-paleta-comandos.png" alt="Paleta rápida de comandos" width="100%" />
      <p>Ejecuta cualquier acción o salta directo a un nodo escribiendo dos o tres letras.</p>
    </td>
  </tr>
</table>

---

## 🎬 Presenta tus ideas en 3 estilos

Sin rehacer nada en otra herramienta: tu mismo mapa se convierte en una presentación lista para exponer.

<p><img src="doc/img/manual/manual-presentaciones-3-modos.svg" alt="Comparativa de los 3 modos de presentación" width="100%" /></p>

<table>
  <tr>
    <td width="50%" valign="top">
      <p><strong>1. Clásica — Diapositivas automáticas</strong></p>
      <img src="doc/img/screenshots/screenshot-15-presentacion-clasica.png" alt="Presentación clásica en diapositivas" width="100%" />
      <p>Ideal para reuniones y clases: genera diapositivas limpias con título, notas y tarjetas navegables de los subtemas.</p>
    </td>
    <td width="50%" valign="top">
      <p><strong>2. Dinámica — Recorrido sobre el mapa</strong></p>
      <img src="doc/img/screenshots/screenshot-14-presentacion-dinamica.png" alt="Presentación dinámica sobre el lienzo" width="100%" />
      <p>Ideal para contar una historia visual: elige qué zonas mostrar y la cámara viaja con fluidez entre ellas.</p>
    </td>
  </tr>
</table>

**3. Espacial 3D — Estilo Prezi interactivo:** perfecto para exposiciones de impacto. Acomoda tarjetas flotantes en espiral, constelación, matriz, pila o libremente, y ajusta tema y tamaños de letra para toda la presentación desde un solo panel:

<p><img src="doc/img/screenshots/screenshot-16-presentacion-elaborada.png" alt="Presentación espacial 3D interactiva" width="100%" /></p>

> 🎥 **Exporta tu presentación lista para compartir:** puedes **grabarla como video HD (`.webm` / `.mp4` en 1080p o 720p a 30 FPS)** o exportarla a **LibreOffice Impress (`.odp`)** y **PowerPoint (`.pptx`)** — consulta la [tabla de exportación de presentaciones](#exportación-de-presentaciones-diapositivas-y-video).

---

## 📤 Exporta, imprime y comparte

<p><img src="doc/img/manual/manual-suite-exportacion.svg" alt="Opciones de exportación disponibles" width="100%" /></p>

### Exportación de Mapas y Nodos

| ¿Qué necesitas hacer? | Formato | Qué obtienes |
| :--- | :--- | :--- |
| **Imprimir en papel o armar un póster** | **PDF vectorial** | Una hoja perfecta o mural gigante (2×1, 2×2, 3×2, 3×3) con guías de corte y solapamiento para pegar. |
| **Compartir con alguien sin instalar nada** | **HTML interactivo** | Un único archivo que cualquiera abre en su navegador con zoom, búsqueda y minimapa incluidos. |
| **Abrir o editar en Freeplane / FreeMind** | **`.mm` XML** | Intercambio completo de nodos, colores, notas, enlaces, iconos, nubes, conectores y layouts por rama (`CHILD_NODES_LAYOUT`). |
| **Insertarlo en un documento o red social** | **PNG / JPG / SVG** | Imágenes nítidas en 1x, 2x o 4x, con fondo transparente o copia directa al portapapeles. |
| **Pasarlo a apuntes u otras apps de esquemas** | **Markdown / OPML** | Estructura jerárquica limpia lista para reutilizar. |
| **Guardar una copia exacta de seguridad** | **JSON** | Respaldo íntegro del mapa para restaurarlo tal cual en cualquier momento. |

### Exportación de Presentaciones (Diapositivas y Video)

Funciona desde cualquiera de los 3 modos (**Clásica**, **Dinámica** y **Elaborada 3D**), respetando exactamente lo que editaste en ese modo:

| Formato | Opciones principales | Qué obtienes |
| :--- | :--- | :--- |
| **Video Cinemático HD (`.webm` / `.mp4`, sin audio)** | `1080p` o `720p` a **30 FPS**, duración individual (`1–60 s`) por diapositiva, rango `Desde / Hasta` y vista previa en vivo | Recorrido listo para demos, clases o redes, con **vuelo continuo de cámara sin cortes** en los modos Dinámica y Elaborada 3D. Sin micrófono ni permisos extra. |
| **LibreOffice Impress ODF (`.odp`)** *(Preferido)* | `16:9` o `4:3`, 3 estilos visuales (*Tema del mapa*, *Oscuro*, *Claro*), portada opcional y rango `Desde / Hasta` | Presentación abierta compatible con LibreOffice Impress, OpenOffice y Google Presentaciones, con imágenes incrustadas y notas del orador editables. |
| **Microsoft PowerPoint (`.pptx`)** | `16:9` o `4:3`, 3 estilos visuales (*Tema del mapa*, *Oscuro*, *Claro*), portada opcional y rango `Desde / Hasta` | Diapositivas nativas compatibles con PowerPoint y Apple Keynote, conservando capturas fieles de marcos dinámicos y tarjetas 3D, imágenes adjuntas y notas del orador. |

<table>
  <tr>
    <td width="50%" valign="top">
      <p><strong>Exportar e importar (<code>.mm</code>, HTML y JSON)</strong></p>
      <img src="doc/img/screenshots/screenshot-10-exportacion-formatos.png" alt="Ventana de exportación e importación" width="100%" />
    </td>
    <td width="50%" valign="top">
      <p><strong>PDF vectorial y mural multipágina</strong></p>
      <img src="doc/img/screenshots/screenshot-11-impresion-pdf-mural.png" alt="Ventana de impresión PDF mural" width="100%" />
    </td>
  </tr>
</table>

---

## ⌨️ Atajos esenciales

<details>
<summary><strong>Ver lista rápida de atajos de teclado</strong></summary>

| Atajo | Acción |
| :--- | :--- |
| `Tab` / `Insert` | Añadir nodo hijo |
| `Enter` | Añadir nodo hermano |
| `F2` o doble clic | Editar texto del nodo |
| `Espacio` | Plegar o desplegar una rama |
| `Supr` / `Backspace` | Eliminar nodo (o conector seleccionado) |
| `↑` `↓` `←` `→` | Moverse entre nodos |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | Copiar, cortar y pegar rama |
| `Ctrl+A` / `Shift+arrastrar` | Seleccionar todos los nodos / selección *marquee* |
| `Ctrl+Clic` (en fondo vacío) | Crear Nodo Flotante (post-it libre) |
| `Alt+S` | Dividir nodo en hijos (en cursor durante edición) |
| `Alt+Shift+C` / `Alt+Shift+V` | Copiar y pegar formato de nodo |
| `Ctrl+Z` / `Ctrl+Y` | Deshacer y rehacer |
| `Ctrl+S` | Guardar mapa actual |
| `Ctrl+K` / `⌘K` | Abrir paleta rápida de comandos |
| `Ctrl+F` | Buscar y filtrar en el mapa |
| `Ctrl+-` / `Ctrl+0` / `Ctrl++` | Alejar, restablecer (100%) o acercar zoom |
| `Alt+O` | Mostrar u ocultar vista de esquema |
| `Alt+P` | Mostrar u ocultar panel de edición |
| `Ctrl+Shift+H` | Abrir historial visual |
| `F5` | Iniciar o salir de la presentación |
| `F11` / `?` | Pantalla completa / guía de atajos |

</details>

---

## 🔒 Privacidad total

Tus mapas se guardan únicamente en tu propio navegador. No hay cuentas, no hay servidores intermediarios, no hay suscripciones ni rastreo: tus ideas nunca salen de tu equipo salvo cuando tú decides exportarlas.

---

## 🚀 Cómo ejecutarlo en tu equipo

Necesitas **Node.js 18+** y **[pnpm](https://pnpm.io/)**:

```bash
git clone https://github.com/cnodfcuellar/FreeMind-Map-Studio.git
cd FreeMind-Map-Studio
pnpm install
pnpm dev
```

Luego abre **http://localhost:3000** en tu navegador.

---

## 📚 Manual y documentación

- **Para aprender a usarlo paso a paso:** lee el [Manual de Usuario](doc/MANUAL_DE_USUARIO.md).
- **Para desarrolladores y colaboradores:** consulta la carpeta [`doc/`](doc/), donde están la [arquitectura](doc/PROJECT_ARCHITECTURE.md), la [guía visual](doc/DESIGN.md), la [hoja de medidas](doc/MEASURES.md), el [árbol de funciones](doc/FEATURE_TREE.md), la [especificación de interfaz](doc/INTERFACE_SPEC.md) y el [historial de cambios](doc/CHANGELOG.md).

---

<div align="center">
  <p><strong>FreeMind Map Studio</strong> · Licencia <a href="LICENSE">MIT</a></p>
  <p><em>Tus ideas, tu navegador, tu control.</em></p>
</div>
