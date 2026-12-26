# 📖 Manual de Usuario y Guía Visual Definitiva — FreeMind Map Studio

Bienvenido al **Manual de Usuario y Guía Visual Definitiva de FreeMind Map Studio**, la plataforma web avanzada de mapas conceptuales y diagramas mentales de nivel editorial diseñada para profesionales, investigadores, estudiantes, gerentes de producto y equipos ágiles.

Este manual ofrece una descripción didáctica, visual y completa de cada funcionalidad, menú, atajo, algoritmo matemático de layout, sistema de iluminación, motor de exportación e interacción en el lienzo, enriquecida con **capturas de pantalla reales de la aplicación**, **infografías vectoriales SVG** y **casos prácticos paso a paso**.

> [!NOTE]
> **Filosofía 100% Offline (Zero-Cloud):** FreeMind Map Studio opera con total soberanía de datos. No utiliza servidores remotos, bases de datos externas ni telemetría. Tu información reside exclusivamente en tu navegador bajo almacenamiento local seguro (`localStorage`).

---

## 📑 Tabla de Contenidos

1. [Visión General, Filosofía Offline y Almacenamiento Local](#1-visión-general-filosofía-offline-y-almacenamiento-local)
2. [Estructura Ergonómica de la Interfaz y Áreas de Trabajo](#2-estructura-ergonómica-de-la-interfaz-y-áreas-de-trabajo)
   * [2.1 Menú Superior (MenuBar)](#21-menú-superior-menubar)
   * [2.2 Barra de Acceso Rápido (ToolBar)](#22-barra-de-acceso-rápido-toolbar)
   * [2.3 Barra de Búsqueda y Filtros (FilterBar)](#23-barra-de-búsqueda-y-filtros-filterbar)
   * [2.4 Lienzo Infinito Vectorial (MindMapCanvas)](#24-lienzo-infinito-vectorial-mindmapcanvas)
   * [2.5 Inspector Lateral de Propiedades (ToolPanel: 6 Pestañas Reales)](#25-inspector-lateral-de-propiedades-toolpanel-6-pestañas-reales)
   * [2.6 Vista de Esquema Jerárquico (OutlineView)](#26-vista-de-esquema-jerárquico-outlineview)
   * [2.7 Radar Minimapa y Controles Ópticos (MiniMap)](#27-radar-minimapa-y-controles-ópticos-minimap)
   * [2.8 Barra de Estado del Sistema (StatusBar)](#28-barra-de-estado-del-sistema-statusbar)
   * [2.9 Temas de Interfaz (Claro / Oscuro / Sepia) y Contraste Automático](#29-temas-de-interfaz-claro--oscuro--sepia-y-contraste-automático)
3. [Creación y Gestión Avanzada de Nodos (El Árbol Mental)](#3-creación-y-gestión-avanzada-de-nodos-el-árbol-mental)
   * 🌟 **[Caso Práctico Real 1: Construcción de un Mapa Estratégico en 3 Minutos con el Teclado](#caso-práctico-real-1-construcción-de-un-mapa-estratégico-en-3-minutos-solo-con-el-teclado)**
4. [Metadatos y Enriquecimiento Técnico de Contenido](#4-metadatos-y-enriquecimiento-técnico-de-contenido)
   * 🌟 **[Caso Práctico Real 2: Ficha Técnica de Tarea con Notas Markdown, Tags y Progreso](#caso-práctico-real-2-ficha-técnica-de-tarea-con-notas-markdown-tags-y-progreso)**
5. [Estilos Visuales, Formas Geométricas y Bocadillos](#5-estilos-visuales-formas-geométricas-y-bocadillos)
   * 🌟 **[Caso Práctico Real 3: Diseñando un Bocadillo Expresivo de Diálogo (Bubble)](#caso-práctico-real-3-diseñando-un-bocadillo-expresivo-de-diálogo-bubble)**
6. [Arquitectura del Sistema Modular de Sombras (6 Objetos)](#6-arquitectura-del-sistema-modular-de-sombras-6-objetos)
   * 🌟 **[Caso Práctico Real 4: Iluminación Editorial con Elevación 3D y Glow Neón](#caso-práctico-real-4-iluminación-editorial-con-elevación-3d-y-glow-neón)**
7. [Nubes de Territorio y Conectores Libres Transversales](#7-nubes-de-territorio-y-conectores-libres-transversales)
   * 🌟 **[Caso Práctico Real 5: Nube de Territorio y Conector Transversal con Etiqueta](#caso-práctico-real-5-nube-de-territorio-y-conector-transversal-con-etiqueta)**
8. [Los 9 Algoritmos de Distribución Espacial (Layout Engine) y Temas](#8-los-9-algoritmos-de-distribución-espacial-layout-engine-y-temas)
9. [Búsqueda Avanzada, Filtros de Metadatos y Efecto Spotlight](#9-búsqueda-avanzada-filtros-de-metadatos-y-efecto-spotlight)
   * 🌟 **[Caso Práctico Real 6: Auditoría de Emergencia del Sprint con Filtro Spotlight](#caso-práctico-real-6-auditoría-de-emergencia-del-sprint-con-filtro-spotlight)**
10. [Línea de Tiempo del Historial de Versiones (Undo / Redo)](#10-línea-de-tiempo-del-historial-de-versiones-undo--redo)
    * 🌟 **[Caso Práctico Real 7: Recuperar una Idea Eliminada sin Perder el Trabajo Reciente](#caso-práctico-real-7-recuperar-una-idea-eliminada-sin-perder-el-trabajo-reciente)**
11. [Paleta de Comandos Universal (Ctrl + K / Cmd + K)](#11-paleta-de-comandos-universal-ctrl--k--cmd--k)
12. [Modos de Presentación Cinematográficos (3 Modos)](#12-modos-de-presentación-cinematográficos-3-modos)
13. [Exportación Profesional e Impresión Técnica](#13-exportación-profesional-e-impresión-técnica)
    * 🌟 **[Caso Práctico Real 8: Impresión de un Mural Gigante de 1 Metro para la Sala de Juntas](#caso-práctico-real-8-impresión-de-un-mural-gigante-de-1-metro-para-la-sala-de-juntas)**
14. [Gestión de Mapas y Galería de Plantillas Profesionales](#14-gestión-de-mapas-y-galería-de-plantillas-profesionales)
15. [Tabla Maestra Completa de Atajos de Teclado](#15-tabla-maestra-completa-de-atajos-de-teclado)
16. [Preguntas Frecuentes, Resolución de Problemas y Diagnóstico](#16-preguntas-frecuentes-resolución-de-problemas-y-diagnóstico)

---

## 1. Visión General, Filosofía Offline y Almacenamiento Local

**FreeMind Map Studio** es una aplicación de escritorio web moderna concebida bajo el principio de **soberanía total de datos y ejecución puramente local**:

* **Filosofía 100% Offline (Zero-Cloud):** No existe ninguna base de datos remota, servidor intermedio ni telemetría oculta. La aplicación funciona de manera óptima sin conexión a internet, en aviones o entornos corporativos de alta confidencialidad.
* **Persistencia Inmediata en `localStorage`:** Los cambios se persisten automáticamente en milisegundos tras cada mutación del árbol mediante el módulo [storage.ts](../src/utils/storage.ts).
* **Claves de Almacenamiento Gobernadas:**
  * `freemind_current_map_v1`: Contiene el estado íntegro del mapa activo en sesión (nodos, estilos, posiciones relativas, historial de versiones y configuraciones de lienzo).
  * `freemind_saved_maps_index_v1`: Índice de catálogo de todos los mapas almacenados en el navegador con fecha de modificación, conteo de nodos y metadatos.
  * `freemind_map_{id}`: Almacena los volcados de mapas guardados individualmente para su restauración rápida.
  * `freemind_ui_theme_v1`: Registra el tema de interfaz del usuario (`light`, `dark`, `sepia`).
* **Renderizado Vectorial SVG Nativo:** Cada nodo, curva Bézier, nube y sombra se calcula matemáticamente en tiempo de ejecución. Al aplicar zoom hasta el 400%, los textos permanecen 100% nítidos sin pixelación.
* **Compatibilidad Estándar:** Importación y exportación de archivos nativos `.mm` compatibles con **Freeplane** y **FreeMind**, además de documentos autónomos en formato `.html`, `.md`, `.json`, `.odp`, `.pptx` y `.pdf`.

> [!TIP]
> **Respaldo con un Clic:** Puedes descargar una copia de seguridad en JSON de toda tu biblioteca en cualquier momento desde **Archivo > Respaldar Mapas**. También puedes arrastrar archivos `.mm` directamente sobre la ventana para abrirlos al instante.

---

## 2. Estructura Ergonómica de la Interfaz y Áreas de Trabajo

La interfaz de usuario ha sido concebida siguiendo una arquitectura modular de **6 superficies de interacción principales**:

### Vista Real del Editor en Funcionamiento
![Pantalla Principal Real del Editor](img/screenshots/screenshot-01-editor-principal.png)

### Mapa de Zonas e Identificación
![Tour Visual de la Interfaz con Áreas Numeradas](img/manual/manual-tour-interfaz.svg)

```
┌────────────────────────────────────────────────────────────────────────┐
│ ① MENUBAR   [Archivo] [Editar] [Insertar] [Formato] [Ver] [Ayuda]     │
├────────────────────────────────────────────────────────────────────────┤
│ ② TOOLBAR   [+Hijo] [+Herm] [Supr] | [Forma] [Nube] [🔗] | [↺ ↻ ⏳] │
├────────────────────────────────────────────────────────────────────────┤
│ ③ FILTERBAR (Ctrl+F) [🔍 Buscar...] [#Tags] [Progreso] [+Metadatos]  │
├────────────────────────────────────────┬───────────────────────────────┤
│                                        │ ⑤ TOOLPANEL (Inspector)      │
│                                        │ ┌───────────────────────────┐ │
│         ④ LIENZO INFINITO              │ │ 📝 Contenido              │ │
│         (MindMapCanvas)                │ │ 🎨 Estilos & Sombras      │ │
│                                        │ │ 📋 Notas Markdown         │ │
│           [NODO CENTRAL]               │ │ 😀 Iconoteca (520+)       │ │
│           /            \               │ │ ☁️ Nube de Agrupación     │ │
│      [Rama A]        [Rama B]          │ │ 🎭 Temas & Fondo          │ │
│                                        │ └───────────────────────────┘ │
│                                        │                               │
│ [MINIMAPA RADAR ▢]   [Zoom +/- 100%]   │ [Propagar a Hijos/Hermanos]   │
├────────────────────────────────────────┴───────────────────────────────┤
│ ⑥ STATUSBAR  Nodos: 53 | Selec: "FreeMind" | Zoom: 100% | Listo        │
└────────────────────────────────────────────────────────────────────────┘
```

> [!NOTE]
> Las especificaciones técnicas de píxeles, cotas exactas y clases Tailwind de cada superficie se encuentran consolidadas en el documento de ingeniería [MEASURES.md](MEASURES.md).

---

### 2.1 Menú Superior (MenuBar)

El componente [MenuBar.tsx](../src/components/MenuBar.tsx) proporciona acceso estructurado a todas las capacidades de la plataforma:

1. **Menú Archivo:**
   * **Nuevo Mapa (<kbd>Ctrl</kbd> + <kbd>N</kbd>):** Inicializa un mapa limpio con un nodo raíz predeterminado.
   * **Abrir Mapa Guardado... (<kbd>Ctrl</kbd> + <kbd>O</kbd>):** Despliega el gestor `SavedMapsModal` con la biblioteca local.
   * **Guardar Mapa (<kbd>Ctrl</kbd> + <kbd>S</kbd>):** Consolida el mapa activo en el almacenamiento local persistente.
   * **Galería de Plantillas...:** Abre el catálogo interactivo con más de 20 estructuras prediseñadas.
   * **Importar (.mm, .json):** Carga archivos generados en Freeplane clásico o copias de seguridad JSON.
   * **Exportar a PDF...:** Abre el motor de impresión vectorial con soporte póster y mosaico.
   * **Exportar como HTML Autónomo (.html):** Genera un archivo web single-file autocontenido con visor interactivo.
   * **Exportar Diapositivas (.odp / .pptx):** Genera presentaciones en formato LibreOffice u Office PowerPoint.
   * **Exportar como Freeplane (.mm):** Exporta el árbol en sintaxis XML estándar de Freeplane.
   * **Exportar como Markdown (.md):** Exporta la jerarquía en texto estructurado con encabezados o viñetas.
2. **Menú Editar:**
   * **Deshacer (<kbd>Ctrl</kbd> + <kbd>Z</kbd>):** Retrocede un paso en la historia de cambios.
   * **Rehacer (<kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>):** Avanza un paso en la historia de rehacer.
   * **Línea de Tiempo del Historial (<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd>):** Abre el modal cronológico de snapshots.
   * **Cortar (<kbd>Ctrl</kbd> + <kbd>X</kbd>), Copiar (<kbd>Ctrl</kbd> + <kbd>C</kbd>), Pegar (<kbd>Ctrl</kbd> + <kbd>V</kbd>):** Gestión profunda de subárboles con reasignación de IDs.
   * **Eliminar Nodo (<kbd>Supr</kbd> / <kbd>Delete</kbd>):** Remueve el nodo activo y todos sus descendientes.
3. **Menú Insertar:**
   * **Añadir Nodo Hijo (<kbd>Tab</kbd> / <kbd>Insert</kbd>):** Añade un descendiente balanceado.
   * **Añadir Nodo Hermano (<kbd>Enter</kbd>):** Inserta un nodo colateral en el mismo nivel.
   * **Insertar Enlace Web... (<kbd>Ctrl</kbd> + <kbd>K</kbd> en modo link):** Abre el cuadro de asignación de URL.
   * **Añadir Imagen...:** Incorpora una ilustración con tamaño y posición configurable.
   * **Crear Conector Libre:** Inicia el modo de enlace transversal entre dos nodos distantes.
   * **Añadir Nube de Agrupación:** Envuelve el subárbol en una nube conceptual.
4. **Menú Formato:**
   * **Texto en Negrita (<kbd>Ctrl</kbd> + <kbd>B</kbd>), Cursiva (<kbd>Ctrl</kbd> + <kbd>I</kbd>):** Formato tipográfico rápido.
   * **Formas Geométricas:** Acceso directo a las 10 formas de nodo (incluyendo flechas y chevrons).
   * **Colitas de Bocadillo:** Configuración rápida del estilo de diálogo.
   * **Propagar Estilos:** Clonar estética a descendientes o nodos hermanos.
5. **Menú Ver:**
   * **Acercar Zoom (<kbd>Ctrl</kbd> + <kbd>+</kbd>), Alejar Zoom (<kbd>Ctrl</kbd> + <kbd>-</kbd>), Zoom 100% (<kbd>Ctrl</kbd> + <kbd>0</kbd>):** Ajustes ópticos.
   * **Ajustar al Lienzo (Fit View):** Reubica y centra el mapa completo en la pantalla.
   * **Modo Presentación (<kbd>F5</kbd>):** Despliega el selector de presentaciones cinemáticas.
   * **Alternar Inspector Lateral (<kbd>Alt</kbd> + <kbd>P</kbd>):** Abre o cierra el ToolPanel.
   * **Alternar Vista de Esquema (<kbd>Alt</kbd> + <kbd>O</kbd>):** Abre o cierra el árbol jerárquico textual.
   * **Alternar Filtros (<kbd>Ctrl</kbd> + <kbd>F</kbd>):** Despliega la barra de búsqueda y Spotlight.
   * **Tema de Interfaz (Claro / Oscuro / Sepia):** Conmuta la paleta global de la aplicación.
6. **Menú Ayuda:**
   * **Manual de Usuario:** Abre este documento interactivo.
   * **Tabla de Atajos de Teclado:** Modal sintético con los comandos de uso frecuente.
   * **Acerca de FreeMind Map Studio:** Versión del motor, licencias y créditos técnicos.

---

### 2.2 Barra de Acceso Rápido (ToolBar)

Ubicada en la franja superior debajo del menú, la [ToolBar.tsx](../src/components/ToolBar.tsx) reúne los controles de más alta frecuencia:

* **Grupo Estructural:** Botones directos para crear nodo hijo (`+Hijo`), hermano (`+Hermano`) y eliminar (`Eliminar`).
* **Grupo de Modificación Rápida:** Selector visual de forma geométrica desplegable, conmutador de nube envolvente y herramienta de trazado de conectores transversales (`🔗 Conector`).
* **Grupo Historial:** Deshacer (`↺`), Rehacer (`↻`) y acceso directo a la Línea de Tiempo de Versiones (`⏳`).
* **Grupo de Productividad:** Botón de la Paleta de Comandos (`⌘K` / `Ctrl+K`), botón de Presentación (`F5`), alternador de Vista de Esquema (`Outline`) y botón para plegar/desplegar el panel de propiedades.

---

### 2.3 Barra de Búsqueda y Filtros (FilterBar)

Invocada con <kbd>Ctrl</kbd> + <kbd>F</kbd>, la [FilterBar.tsx](../src/components/FilterBar.tsx) incorpora un sistema de filtrado multicampo en vivo con atenuación Spotlight:

![Barra de Filtros y Búsqueda en la Interfaz Real](img/screenshots/screenshot-08-buscador-spotlight.png)

* **Buscador de Texto:** Indexa en tiempo real títulos, subtítulos (`body`), notas Markdown y etiquetas.
* **Filtro de Etiquetas (`#tags`):** Desplegable multi-selección con modos lógicos `AND` y `OR`.
* **Filtro de Progreso:** Presets rápidos (`Sin Iniciar 0%`, `En Curso 1-99%`, `Completado 100%`) y umbrales mayores o iguales ($\ge 25\%$, $\ge 50\%$, $\ge 75\%$).
* **Panel Expandible de Metadatos (`+ Metadatos`):** Filtra por presencia de notas (`📝`), enlaces (`🔗`), fotos (`🖼️`), nubes (`☁️`), iconos (`⭐`), filtros de fecha y modo Árbol Contextual (`includeAncestors`).

---

### 2.4 Lienzo Infinito Vectorial (MindMapCanvas)

El componente orquestador visual [MindMapCanvas.tsx](../src/components/MindMapCanvas.tsx) gestiona la física y renderizado del espacio:

* **Paneo Libre (Arrastre):**
  * Arrastra con el botón principal del ratón sobre cualquier área vacía del fondo.
  * También puedes usar el botón central del ratón (rueda) o mantener presionada la barra espaciadora (<kbd>Espacio</kbd> + Arrastre).
* **Zoom Óptico Infinito:**
  * Usa la rueda del ratón (<kbd>Ctrl</kbd> + Rueda o rueda directa según configuración) para escalar suavemente de 10% a 400%.
  * El zoom se calcula tomando como pivote la coordenada exacta del puntero del ratón, evitando desplazamientos involuntarios.
* **Selección Interactiva:**
  * Clic simple sobre un nodo: lo selecciona y sincroniza automáticamente las propiedades en el ToolPanel.
  * Clic sobre el lienzo vacío: deselecciona y transfiere el ToolPanel al modo "Tema del Mapa y Lienzo".
  * Clic sobre una curva de conector: selecciona la relación y muestra sus puntos de control Bézier.

---

### 2.5 Inspector Lateral de Propiedades (ToolPanel: 6 Pestañas Reales)

Deslizable desde el costado derecho con <kbd>Alt</kbd> + <kbd>P</kbd>, el [ToolPanel.tsx](../src/components/organisms/toolpanel/ToolPanel.tsx) se organiza en 6 pestañas especializadas con interfaces diseñadas al detalle:

#### 1. 📝 Pestaña Contenido
Configura el texto del nodo, tamaño de fuente, alineación, color, cuerpo/subtexto, fotos y metadatos:
![Pestaña de Contenido](img/screenshots/screenshot-02-panel-contenido.png)

#### 2. 🎨 Pestaña Estilos y Formas
Elige entre las 10 geometrías poligonales, modela la colita del bocadillo cómic, bordes, degradados y sombras:
![Pestaña de Estilos](img/screenshots/screenshot-01-editor-principal.png)

#### 3. 📋 Pestaña Notas Markdown
Editor de texto enriquecido con soporte de sintaxis Markdown completa, listas de tareas y visualización en tarjeta o tooltip:
![Pestaña de Notas Markdown](img/screenshots/screenshot-03-panel-notas-markdown.png)

#### 4. 😀 Pestaña Iconoteca Vectorial
Catálogo de más de 520 glifos vectoriales clasificados en 12 categorías con selector de tinte individual:
![Pestaña de Iconoteca](img/screenshots/screenshot-04-panel-iconoteca.png)

#### 5. ☁️ Pestaña Nubes de Territorio
Envolventes para agrupar visualmente subárboles con 8 geometrías (incluyendo la festoneada tradicional de Freeplane), opacidad y sombras 3D:
![Pestaña de Nubes](img/screenshots/screenshot-05-panel-nubes.png)

#### 6. 🎭 Pestaña Tema y Distribución Espacial
Conmuta entre los 9 algoritmos de distribución espacial (layouts), 8 temas cromáticos y 12 tramas matemáticas de fondo:
![Pestaña de Tema y Lienzo](img/screenshots/screenshot-06-panel-tema-lienzo.png)

---

### 2.6 Vista de Esquema Jerárquico (OutlineView)

Invocada con <kbd>Alt</kbd> + <kbd>O</kbd>, la [OutlineView.tsx](../src/components/OutlineView.tsx) ofrece una representación textual estructurada del mapa mental junto al lienzo:

![Panel de Esquema Jerárquico](img/screenshots/screenshot-07-outline-arbol.png)

* Permite revisar la jerarquía completa del árbol como una lista anidada sangrada.
* Haz clic sobre cualquier ítem del esquema para que la cámara del lienzo vuele de inmediato hacia ese nodo y lo seleccione.
* Incluye indicadores visuales de progreso, notas y tags para cada entrada.

---

### 2.7 Radar Minimapa y Controles Ópticos (MiniMap)

Ubicado en la esquina inferior derecha, el componente [MiniMap.tsx](../src/components/MiniMap.tsx) mantiene la orientación espacial en mapas extensos:

* **Ventana de Radar 180×120px:** Dibuja una miniatura en tiempo real de todos los nodos y ramas del mapa mental con tres tamaños seleccionables (`S`, `M`, `L`).
* **Marco de Visor Arrastrable:** El rectángulo translúcido representa la porción de lienzo actualmente visible en tu pantalla. Puedes hacer clic y arrastrar este rectángulo dentro del minimapa para navegar velozmente sin tener que hacer scroll.
* **Botones de Control Óptico:** Accesos directos para zoom in (`+`), zoom out (`-`), reinicio al 100% y centrado total (*Fit to View*).

---

### 2.8 Barra de Estado del Sistema (StatusBar)

En la base de la pantalla, la [StatusBar.tsx](../src/components/StatusBar.tsx) expone telemetría en tiempo real:

* Conteo total de nodos activos en el árbol mental.
* Título del nodo seleccionado actualmente y su identificador interno.
* Porcentaje exacto de escala óptica del zoom y coordenadas cartesianas $(X, Y)$.
* Indicador de guardado local persistente (`Modo: Listo`).

---

### 2.9 Temas de Interfaz (Claro / Oscuro / Sepia) y Contraste Automático

Desde el botón circular al extremo derecho de la **MenuBar** (Sol / Luna / Café) puedes alternar entre **3 temas de interfaz** persistidos en `localStorage` (`freemind_ui_theme_v1`):

* **Claro (`claro`):** Barras blancas, paneles neutros y contraste limpio para entornos bien iluminados.
* **Oscuro (`oscuro`):** Superficies azul noche (`#0f172a` / `#1e293b`) unificadas mediante tokens `--sp-*` en todo el **Panel de Propiedades** (`ToolPanel`), el **Panel de Esquema** (`OutlineView`) y la **ToolBar**.
* **Sepia (`sepia`):** Tonos crema y marrón cálido (`#f7efdc` / `#efe3c8` / `#3b2d1f`) pensados para sesiones largas de lectura y estudio.

> [!NOTE]
> **Lienzo Independiente:** El tema de interfaz **no modifica el fondo ni los colores de tu mapa** — el lienzo se controla por separado desde los **8 Temas del Mapa** en la pestaña *Mapa* (`ThemeTab`).

> [!TIP]
> **Contraste Automático WCAG ([contrast.ts](../src/utils/contrast.ts)):** Tanto el **Panel de Esquema (`OutlineView`)** como el **Modo Presentación Clásica** calculan la luminancia relativa de los colores personalizados del nodo para garantizar que los textos oscuros nunca desaparezcan sobre fondos oscuros ni los tonos pastel se laven sobre fondos blancos.

#### Vista en Tema Claro
![Interfaz en Tema Claro](img/screenshots/screenshot-17-tema-claro.png)

#### Vista en Tema Sepia
![Interfaz en Tema Sepia](img/screenshots/screenshot-18-tema-sepia.png)

---

## 3. Creación y Gestión Avanzada de Nodos (El Árbol Mental)

El árbol mental de FreeMind Map Studio se rige por un motor estructural de grafo acíclico dirigido optimizado para máxima agilidad por teclado. Puedes construir mapas completos a la velocidad del pensamiento sin levantar las manos del teclado:

![Flujo Rápido de Creación de Nodos con Teclado](img/manual/manual-flujo-teclado-nodos.svg)

![Ejemplo Práctico Real de Mapa Mental](img/manual/manual-arbol-ejemplo-real.svg)

### Inserción Rápida por Teclado

* **Crear Nodo Hijo (<kbd>Tab</kbd> o <kbd>Insert</kbd>):** Añade un nodo subordinado. Si estás situado sobre el nodo raíz, el sistema ejecuta un balanceo inteligente distribuyendo la nueva rama entre el hemisferio derecho o izquierdo de forma simétrica.
* **Crear Nodo Hermano (<kbd>Enter</kbd>):** Inserta un nodo al mismo nivel jerárquico inmediatamente debajo del seleccionado.
* **Edición Rápida en Línea (<kbd>F2</kbd> o Doble Clic):** Abre el editor contextual directo sobre la tarjeta del nodo. Pulsa <kbd>Enter</kbd> o haz clic fuera para confirmar; pulsa <kbd>Escape</kbd> para descartar los cambios.
* **Plegado / Desplegado Dinámico (<kbd>Espacio</kbd>):** Pulsa la barra espaciadora para ocultar o revelar la descendencia de una rama. Los nodos plegados exhiben un badge numérico circular (`+3`) indicando el número de tareas contenidas.
* **Navegación Espacial por Teclado (<kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>):** Recorre el árbol saltando naturalmente entre nodos padres, hijos y hermanos adyacentes.

### Reorganización Espacial por Arrastre (Drag & Drop)

* Haz clic sobre el asa lateral de arrastre de cualquier nodo y suéltalo sobre otro nodo para cambiar su pertenencia (*reparenting*).
* **Guarda Anti-Ciclos Infinitos (`isDescendant`):** El motor implementa una verificación recursiva rigurosa en [useMindMapStore.ts](../src/hooks/useMindMapStore.ts). Si un usuario intenta arrastrar un nodo padre para convertirlo en hijo de uno de sus propios descendientes, la operación se bloquea de forma transparente impidiendo la corrupción del árbol.

### Portapapeles Inteligente con Reasignación de Identificadores

* **Copiar Rama (<kbd>Ctrl</kbd> + <kbd>C</kbd>):** Almacena en la memoria del portapapeles el nodo seleccionado y todo su subárbol descendiente.
* **Cortar Rama (<kbd>Ctrl</kbd> + <kbd>X</kbd>):** Copia el subárbol y lo remueve del mapa mental.
* **Pegar Rama (<kbd>Ctrl</kbd> + <kbd>V</kbd>):** Clona el subárbol asignando **nuevos identificadores únicos (`node-${Date.now()}-${random}`)** a cada elemento clonado, preservando intactos sus colores, sombras, notas, enlaces y porcentajes de avance.

> [!IMPORTANT]
> Al duplicar o pegar ramas, todos los IDs se recalculan de inmediato, asegurando que los enlaces de conectores libres transversales o referencias a nodos no colisionen.

---

### 🌟 Caso Práctico Real 1: Construcción de un Mapa Estratégico en 3 Minutos solo con el Teclado

Supón que debes preparar el plan de lanzamiento de una solución SaaS antes de entrar a una reunión ejecutiva:

1. **Establecer el Nodo Raíz:**
   - Haz doble clic en el nodo central o presiona <kbd>F2</kbd>.
   - Escribe `🚀 Lanzamiento SaaS Q4` y presiona <kbd>Enter</kbd>.
2. **Crear las 4 Ramas Principales de Negocio:**
   - Estando en el nodo raíz, pulsa <kbd>Tab</kbd>: El sistema abre una rama a la derecha. Escribe `⚙️ Producto & Backend` y presiona <kbd>Enter</kbd>.
   - Pulsa <kbd>Enter</kbd> de nuevo: Se crea un hermano colateral debajo. Escribe `🎨 Experiencia & UI/UX` y presiona <kbd>Enter</kbd>.
   - Selecciona nuevamente la raíz (flecha <kbd>←</kbd>) y pulsa <kbd>Tab</kbd>: El motor detecta el peso a la derecha y orienta automáticamente la rama hacia la izquierda. Escribe `📣 Marketing & Growth` y presiona <kbd>Enter</kbd>.
   - Pulsa <kbd>Enter</kbd>: Escribe `⚖️ Cumplimiento & Legal` y presiona <kbd>Enter</kbd>.
3. **Desglosar Tareas Subordinadas:**
   - Con las flechas de dirección, sitúate en `⚙️ Producto & Backend`.
   - Pulsa <kbd>Tab</kbd>: Escribe `API Gateway & Auth` y presiona <kbd>Enter</kbd>.
   - Pulsa <kbd>Enter</kbd>: Escribe `Pasarela de Pagos Stripe` y confirma.
4. **Plegar para una Exposición Ejecutiva Limpia:**
   - Selecciona `Cumplimiento & Legal` y pulsa la barra espaciadora (<kbd>Espacio</kbd>). La rama se oculta mostrando una insignia `+1`, permitiéndote despejar el lienzo y enfocarte en las metas operativas.

---

## 4. Metadatos y Enriquecimiento Técnico de Contenido

A través del panel de propiedades (**ToolPanel**), cada nodo puede convertirse en una base de conocimiento técnica profunda:

![Editor de Contenido y Metadatos](img/screenshots/screenshot-02-panel-contenido.png)

![Editor de Notas Markdown Integrado](img/screenshots/screenshot-03-panel-notas-markdown.png)

### 1. Subtexto o Cuerpo Descriptivo (`body`)
* Texto secundario renderizado debajo del título principal del nodo.
* Cuenta con controles dedicados de tamaño de fuente tipográfica (`bodyFontSize`), color y alineación.

### 2. Notas Enriquecidas en Markdown (`note`)
* Motor Markdown completo que interpreta:
  * Jerarquías de encabezados (`# H1`, `## H2`, `### H3`).
  * Estilos tipográficos: **negrita** (`**texto**`), *cursiva* (`*texto*`), tachado (`~~texto~~`).
  * Bloques de código con resaltado sintáctico e inline code (`` `const api = true;` ``).
  * Tablas completas con alineación por columnas.
  * Citas en bloque (`> Nota importante`) y listas de tareas interactivas (`- [x] Tarea hecha`, `- [ ] Tarea pendiente`).
* **Selector de Despliegue (Inline vs Tooltip):**
  * *Modo Inline (`showNoteInline: true`):* Despliega la nota formateada directamente dentro del cuerpo de la tarjeta del nodo en el lienzo, recalculando sus dimensiones vectoriales.
  * *Modo Tooltip:* Mantiene la tarjeta del nodo compacta y muestra la nota en una ventana flotante al pasar el cursor o hacer clic sobre el icono `📝`.

### 3. Enlaces Web e Hipervínculos (`link`)
* Admite direcciones web estándar (`https://...`), correos electrónicos (`mailto:...`) o deep-links a otros nodos del mismo mapa (`#node-id`).
* Muestra un distintivo azul con icono de enlace para apertura inmediata en nueva pestaña con un solo clic.

### 4. Motor de Imágenes Adjuntas
* Monta fotografías, bocetos de UI o logotipos corporativos mediante URL.
* **6 Posiciones de Ensamblado:** `top` (arriba del título), `bottom` (debajo del contenido), `left` (lateral izquierda), `right` (lateral derecha), `between` (entre título y cuerpo) y `fit`/`background` (relleno completo de la tarjeta).
* **Control Métrico:** Deslizador de tamaño continuo de 60px a 500px de ancho/alto.

### 5. Barra de Progreso de Tareas (0% a 100%)
* Permite dar seguimiento al estado de ejecución de proyectos.
* Gamificación cromática automática:
  * `0%`: Indicador gris/rojo de tarea pendiente.
  * `1% - 49%`: Barra naranja de avance inicial.
  * `50% - 99%`: Barra ámbar/azul de desarrollo activo.
  * `100%`: Barra verde esmeralda con emblema de verificación completada (`✓`).

### 6. Sistema de Etiquetas Semánticas (`#tags`)
* Permite catalogar nodos con palabras clave (ej. `#urgente`, `#backend`, `#marketing`, `#diseño`).
* Se renderizan como píldoras de colores y habilitan el filtrado instantáneo por metadatos.

### 7. Catálogo de Iconoteca Vectorial (520+ Iconos)
* Modal especializado [IconPackModal.tsx](../src/components/Modals/IconPackModal.tsx) con más de 520 glifos vectoriales clasificados en 12 categorías:
  * *Acciones, Negocios, Educación, Desarrollo, Emociones, Flechas, Estado, Clima, Multimedia, Seguridad, etc.*
* Permite tintar individualmente cada icono y asignar múltiples iconos por nodo:

![Pestaña de Iconoteca](img/screenshots/screenshot-04-panel-iconoteca.png)

---

### 🌟 Caso Práctico Real 2: Ficha Técnica de Tarea con Notas Markdown, Tags y Progreso

Tomemos el nodo `Pasarela de Pagos Stripe` para dotarlo de especificaciones de ingeniería:

1. **Seleccionar el Nodo y Abrir Inspector:**
   - Haz clic sobre `Pasarela de Pagos Stripe` y pulsa <kbd>Alt</kbd> + <kbd>P</kbd>.
2. **Asignar Etiquetas y Nivel de Cumplimiento:**
   - En la pestaña **Contenido**, escribe `urgente` en el gestor de etiquetas y presiona <kbd>Enter</kbd> (se crea `#urgente` en tono ámbar).
   - Escribe `dev` y presiona <kbd>Enter</kbd> (se crea `#dev` en tono azul).
   - Desplaza el selector de progreso al **90%**. En el lienzo, la tarjeta muestra una mini barra verde esmeralda y el badge `90%`.
3. **Redactar Especificación Markdown Desplegada (Inline):**
   - Ve a la pestaña **Notas**. En el editor, redacta la ficha técnica:
     ```markdown
     ### Integración de Pagos con Stripe API
     - [x] Crear cuenta y llaves de prueba en modo Sandbox
     - [x] Configurar Webhook para evento `checkout.session.completed`
     - [ ] Habilitar autenticación biométrica 3D Secure 2.0
     > Para detalles de credenciales consultar: [Documentación Stripe](https://stripe.com/docs)
     ```
   - Activa el interruptor **"Mostrar nota en el lienzo (Inline)"**.
   - En el lienzo, la tarjeta de `Pasarela de Pagos Stripe` se ensancha y alarga automáticamente, mostrando la checklist y el hipervínculo directamente sobre el fondo del mapa mental.

---

## 5. Estilos Visuales, Formas Geométricas y Bocadillos

Personaliza la apariencia estética de cada nodo en la pestaña **Estilos** (`FormatTab.tsx`):

![Guía Visual de Formas Geométricas y Bocadillos](img/manual/manual-formas-bocadillos.svg)

### Las 10 Formas Geométricas de Nodo

1. **`bubble` (Bocadillo de Diálogo / Cómic):** Tarjeta redondeada con colita anatómica orientable 360°.
2. **`fork` (Subrayado / Rama Tony Buzan):** Estilo minimalista donde el texto descansa directamente sobre una línea horizontal coloreada.
3. **`rectangle` (Rectángulo Puro):** Bordes rectos afilados de 90° para documentación técnica y diagramas de flujo formales.
4. **`rounded` (Rectángulo Redondeado):** La forma predilecta moderna con esquinas suavizadas de radio constante (`rx=10`).
5. **`square` (Cuadrado 1:1):** Proporción simétrica para códigos, siglas o números de paso.
6. **`oval` (Óvalo / Elipse):** Geometría elíptica fluida para conceptos integradores.
7. **`circle` (Círculo 1:1):** Tarjeta circular con auto-centrado del texto e iconos.
8. **`pill` (Píldora / Cápsula):** Bordes laterales curvados al máximo (`radio 9999px`) ideal para etiquetas, estados o roles.
9. **`hexagon` (Hexágono SVG):** Polígono geométrico celular de 6 vértices para arquitectura de software y biología.
10. **`arrow` / `star` (Flecha SVG y Estrella):** 
    * `arrow`: Nodos direccionales tipo Chevron para procesos paso a paso, cronogramas de hitos y pipelines. Soporta cola plana (`flat`), muesca chevron (`notch`) y modo bidireccional (`arrowBidirectional`).
    * `star`: Estrella de 5 puntas para hitos supremos y llamadas de atención.

---

### 💬 Anatomía Configurable de la Colita de Bocadillo (`NodeBubbleTail`)

Al elegir la forma `bubble`, el sistema habilita el subpanel de control anatómico:

![Anatomía de la Colita de Bocadillo](img/propuestas/propuesta-anatomia-colita-burbuja.svg)

1. **Longitud de la Colita (`tailLength`):**
   * Rango continuo de `0px` a `32px`. Al deslizarlo a `0px`, la colita se suprime convirtiendo el bocadillo en una tarjeta redondeada limpia sin saliente.
   * Presets rápidos: `Ninguna (0px)`, `Corta (8px)`, `Media (16px)`, `Larga (26px)`.
2. **Ancho de Base (`tailWidth`):** Regula la amplitud de la raíz donde la colita brota del nodo (de 6px a 30px).
3. **Orientación Cardinal (`tailSide`):**
   * Opciones: `Auto (Hacia el Padre)`, `↓ Abajo`, `↑ Arriba`, `← Izquierda`, `→ Derecha`.
   * En modo `Auto`, el motor calcula el vector angular entre el centro del nodo padre y el nodo actual, orientando la colita exactamente hacia su origen sin importar cómo se mueva el árbol.
4. **Estilo Anatómico (`tailStyle`):**
   * `▲ Recta / Clásica`: Triángulo recto estilizado para diálogos corporativos.
   * `~ Curva / Cómic`: Curva Bézier arqueada dinámica para viñetas o lluvia de ideas.
   * `○ Nube / Pensamiento`: Hilera de esferas decrecientes para hipótesis, dudas o ideas no consolidadas.

---

### 🌟 Caso Práctico Real 3: Diseñando un Bocadillo Expresivo de Diálogo (Bubble)

1. **Transformar la Rama de Marketing:**
   - Selecciona el nodo `📣 Marketing & Growth`. En el ToolPanel > pestaña **Estilos**, pulsa el icono **"Bocadillo (Bubble)"**.
2. **Modelar la Colita:**
   - En el selector de estilo anatómico, elige **`~ Curva` (Cómic)**.
   - Ajusta la longitud a **16px** y el ancho de base a **18px**.
   - En orientación cardinal, marca **`Auto`**. Nota cómo la curva de diálogo apunta hacia el nodo raíz a su derecha.
3. **Estandarizar con Propagación en Cascada:**
   - Haz clic sobre el botón **"Aplicar Estilo a Hijos"**. De forma instantánea, las tareas `Google Ads` y `Webinar Demo` adoptan la misma forma de bocadillo cómic sin alterar sus títulos ni sus notas.

---

### 🧱 Bordes y Contornos de Nodos (6 Estilos de Línea)

Además de la forma geométrica, en **ToolPanel > Estilos > Bordes y Contorno** ([NodeBorderSection.tsx](../src/components/organisms/toolpanel/format/NodeBorderSection.tsx)) puedes personalizar el perímetro de cada nodo con **6 estilos de línea** y controles milimétricos contextuales:

![Bordes y Contornos de Nodos — 6 Estilos de Línea](img/manual/manual-bordes-contornos-nodos.svg)

| Estilo | Uso recomendado | Controles adicionales |
|---|---|---|
| **Sólido (`solid`)** | Tarjetas estándar y diagramas formales | Grosor (0–8px), color personalizado o `Auto` |
| **Guiones (`dashed`)** | Ideas en borrador, tareas opcionales o hipótesis | *Largo guión* (2–32px) y *Espacio* (2–32px) |
| **Puntos (`dotted`)** | Notas secundarias o énfasis ligero | Forma: `● Esfera`, `■ Cuadrado`, `◆ Rombo` + *Separación* (2–24px) |
| **Doble (`double`)** | Nodos clave, portadas o hitos principales | *Separación* (1–16px), **Color línea interior** y **Color línea exterior** |
| **Zigzag (`zigzag`)** | Alertas, riesgos o puntos críticos | *Altura picos* (2–20px) y *Frecuencia* (6–40px) |
| **Ondulado (`wavy`)** | Conceptos creativos o recordatorios suaves | *Altura ondas* y *Ancho de onda* |

> [!TIP]
> **Propagación rápida:** tras diseñar un borde llamativo (por ejemplo, doble carril bicromático o guiones), pulsa **"Aplicar a Hijos"** o **"Aplicar a Hermanos"** en la sección de Aristas para unificar toda una rama en un clic.

---

## 6. Arquitectura del Sistema Modular de Sombras (6 Objetos)

Para evitar la sobrecarga de GPU en ordenadores portátiles o mapas con cientos de nodos, FreeMind Map Studio implementa un **sistema de iluminación modular gobernado por interruptores dedicados `<Switch />`** (apagados por defecto, 0% costo de GPU):

![Sistema Modular de Sombras](img/manual/manual-sombras-6-objetos.svg)

![Mockup del Sistema de Sombras](img/diagramas/mockup-sistema-sombras.svg)

| Objeto de Sombra | Ubicación en Inspector | Técnica de Renderizado | Presets Disponibles |
|---|---|---|---|
| **1. Sombra de Texto** | Pestaña *Contenido* > Título | CSS `text-shadow` optimizado | `Suave`, `Media`, `Fuerte`, `Glow Neón` |
| **2. Sombra de Imagen** | Pestaña *Contenido* > Imagen | CSS `filter: drop-shadow()` en canal alpha | `Suave`, `Media`, `3D Elevada`, `Glow` |
| **3. Sombra de Contorno** | Pestaña *Estilos* > Sombras | Híbrido: `box-shadow` / `feDropShadow` SVG | `Suave`, `Media`, `3D Elevada`, `Glow` |
| **4. Sombra de Nube** | Pestaña *Nube* > Sombra | Silueta sólida opaca con `feGaussianBlur` | `Suave`, `Isla 3D`, `Profunda`, `Glow` |
| **5. Sombra de Aristas** | Dual: Pestaña *Tema* (Global) y *Estilos* (Local) | Filtro SVG `filter` agrupado en contenedor `<g>` | `Suave`, `3D Elevada`, `Glow Neón` |
| **6. Sombra de Conectores** | Modal de Conector (`ConnectorModal`) | Filtro SVG perimetral en línea y badge | `Suave`, `Profunda`, `Glow Neón` |

### Cualidades Técnicas Destacadas:
* **Siluetas PNG/SVG Reales (Objeto #2):** El filtro `drop-shadow` respeta la transparencia perimetral de logos o imágenes sin proyectar un marco cuadrado artificial.
* **Técnica Isla 3D para Nubes (Objeto #4):** Proyecta una silueta duplicada subyacente opaca con desenfoque gaussiano, evitando que la sombra se diluya al usar rellenos translúcidos.
* **Resplandor Neón en Aristas (Objeto #5):** Renderizado en un solo pase de GPU para todo el grupo de ramas, iluminando cada rama con su propio tono cromático.

---

### 🌟 Caso Práctico Real 4: Iluminación Editorial con Elevación 3D y Glow Neón

1. **Dar Relieve 3D a la Idea Central:**
   - Selecciona `🚀 Lanzamiento SaaS Q4`. En ToolPanel > pestaña **Estilos**, activa el interruptor **"Sombra de Caja"** y selecciona el preset **`3D Elevada`**. La tarjeta parece flotar sobre el mapa.
2. **Resaltar el Título con Glow Neón:**
   - Ve a la pestaña **Contenido**. Activa el interruptor **"Sombra de Texto"** y elige **`Glow Neón`**. El texto emite un halo de alta visibilidad para pantallas de proyector.
3. **Encender las Ramas en la Oscuridad:**
   - Ve a la pestaña **Tema**. En la sección "Aristas / Conexiones", activa **"Sombra de Aristas"** y pulsa **`Glow Neón`**. Cada rama Bézier se ilumina con una línea de neón vibrante que guía la vista.

---

## 7. Nubes de Territorio, Tipos de Aristas y Conectores Libres Transversales

### Tipos de Aristas, Estilos de Línea y Conectores (7 Formas + 4 Perfiles + 6 Líneas + 3 Conectores)

Las ramas que unen padres e hijos pueden configurarse **de forma global** (ToolPanel > **Mapa** > *Aristas Globales*) o **por rama individual** (ToolPanel > **Estilos** > *Aristas y Propagación*, [NodeEdgeSection.tsx](../src/components/organisms/toolpanel/format/NodeEdgeSection.tsx)):

![Tipos de Aristas, Estilos de Línea y Conectores Libres](img/manual/manual-aristas-enlaces-tipos.svg)

1. **7 Formas de Conexión:**
   * **`bezier` (Curva Bézier):** curva orgánica suave clásica de mapas mentales.
   * **`linear` (Recta directa):** segmento diagonal limpio para esquemas compactos.
   * **`sharp` (Escuadra 90°):** codo ortogonal estricto.
   * **`horizontal` (Horizontal escalón):** tramo horizontal-vertical ideal para árboles de decisión.
   * **`bracket-bevel-45` (Corchete Bisel 45°):** bifurcación con chaflanes técnicos a 45° y bus común entre hermanos.
   * **`bracket-square` (Corchete Ortogonal 90°):** bus vertical recto a 90° estilo organigrama de ingeniería.
   * **`bracket` (Bisel Simple):** diagonal directa desde el origen común hacia cada hijo.
2. **4 Perfiles de Grosor (Ribbon):**
   * **`uniform` (Uniforme):** grosor constante de inicio a fin.
   * **`tapered` (Cónica):** más ancha en el padre y se estrecha hacia los hijos (estilo Tony Buzan).
   * **`spindle` (Huso):** ensanchamiento en el centro de la curva.
   * **`hourglass` (Reloj):** ancha en los extremos y estrecha en el medio.
3. **Color, Trazo y Sombra:**
   * Se combinan con los **6 estilos de línea** (*Sólido, Guiones, Puntos ●/■/◆, Doble, Zigzag y Ondulado*), modo **Multicolor**, **Randomizador** de paleta y **Sombra / Glow neón** por rama o global.

---

### Nubes Envolventes de Territorio (Clouds)

Las nubes permiten delimitar visualmente un nodo y toda su descendencia bajo un perímetro unificado, compartiendo las mismas **moléculas de estilo** que los nodos:

![Pestaña de Nubes de Agrupación](img/screenshots/screenshot-05-panel-nubes.png)

* **6 Formas Perimetrales (cuadrícula 3×2):**
  * **`Nube` (`cloud-scallop`):** envolvente **Caja rectangular** o **Ceñida a los nodos (Convex Hull)**, 3 estilos (**Clásica / Orgánica / Suave**), botón **`↺ Variar`** determinista, **Tamaño de arco** (`20–90 px`) y **Esponjosidad** (`10–55 %`).
  * **`Rectángulo`:** esquinas configurables (*Recta / Redonda / Bisel / Cóncava*), presets y asimetría independiente por esquina (`RectangleCornerControl`).
  * **`Burbuja`:** estilo de bocadillo (*Clásico / Cómic / Pensar*), orientación (*Auto / Abajo / Arriba / Izq / Der*), longitud, ancho y desplazamiento (`BubbleTailControl`).
  * **`Óvalo`:** presets, proporción y rotación (`OvalQualitiesControl`).
  * **`Hexágono`** y **`Estrella`**.
* **Relleno (5 modos compartidos):** *Sólido*, *Gradiente*, *Trama* (8 patrones con teselación matemática exacta: *Puntos, Líneas, Rayas, Cuadros, Isométrico ±30°, Rombos, Panal y Cruces* + Color del Fondo Base, Color del Trazo, Tamaño y Opacidad), *Imagen* y *Transparente* (`BackgroundModeSelector` + `PatternControls` + `SvgPatternDef`).
* **Borde y Sombra (paridad total con Nodos):** 6 estilos de línea (*Sólido, Guiones, Puntos ●/■/◆, Doble con Separación y colores interior/exterior independientes, Zigzag real y Ondulado real*), grosor `0–10 px` (`BorderStyleControls` + `pathOutlineUtils`) y sombra Isla 3D envolvente.

### Conectores Libres Transversales (Relaciones Cruzadas)

Permiten conectar dos ideas que pertenecen a distintas ramas o hemisferios del mapa mental:
1. **Creación:** Pulsa el botón **"🔗 Conector"** en la ToolBar o selecciónalo en el menú contextual. Haz clic en el nodo origen y luego en el nodo destino.
2. **Edición Interactiva:** Haz **doble clic sobre la curva del conector** para abrir el `ConnectorModal`:
   * Color de línea, grosor de trazo y estilo (`Sólido`, `Discontinuo`, `Punteado`).
   * Puntas de flecha: Unidireccional, bidireccional o sin flecha.
   * Etiqueta de relación central con fondo tipo píldora para proteger la legibilidad.
   * Sombra perimetral flotante.
3. **Deformación Bézier:** Arrastra el tirador circular central para combar la curva y esquivar otros nodos.
4. **Eliminación:** Haz clic sobre el conector (se enciende un halo azul brillante) y presiona <kbd>Supr</kbd> (<kbd>Delete</kbd>).

---

### 🌟 Caso Práctico Real 5: Nube de Territorio y Conector Transversal con Etiqueta

1. **Crear Territorio para Marketing:**
   - Selecciona `📣 Marketing & Growth`. Abre ToolPanel > pestaña **Nube**.
   - Activa la nube, selecciona el estilo **`cloud-scallop`**, color verde esmeralda con opacidad al **12%**. Toda la rama de marketing queda enmarcada en una suave isla conceptual.
2. **Conectar la Dependencia Técnica:**
   - Haz clic en **"🔗 Conector"** en la barra superior.
   - Haz clic en `Pasarela Stripe` (origen) y luego en `Webinar Demo` (destino).
   - Haz doble clic en la curva resultante: selecciona color rosa fucsia (`#f43f5e`), estilo discontinuo y escribe como etiqueta central: `🔗 Sincroniza Pagos Stripe`.
   - Arrastra el punto de control hacia arriba en el lienzo para que la curva pase arqueada por encima del nodo central con total claridad.

---

## 8. Los 9 Algoritmos de Distribución Espacial (Layout Engine) y Temas

El motor matemático en [layoutEngine.ts](../src/utils/layoutEngine.ts) calcula las coordenadas $(x, y)$ de cada tarjeta de forma determinista:

![Panel de Selección de Layout y Fondo](img/screenshots/screenshot-06-panel-tema-lienzo.png)

![Catálogo Visual de Layouts](img/diagramas/layouts.svg)

### Los 9 Algoritmos de Layout

1. **Estándar Bilateral:** Distribuye las ramas secundarias alternando entre izquierda y derecha del nodo raíz.
2. **Balanceado Horizontal:** Pesa la cantidad de descendientes de cada rama para equilibrar el centro de masa del mapa con precisión matemática.
3. **Árbol Derecho:** Todas las ramas nacen hacia la derecha (óptimo para hojas de ruta cronológicas, sprints o procesos paso a paso).
4. **Árbol Izquierdo:** Proyección hacia la izquierda para análisis retrospectivos o diagramas causa-raíz.
5. **Organigrama Descendente (Top-to-Bottom):** Árbol jerárquico de arriba hacia abajo para organigramas corporativos y estructuras de desglose de trabajo (WBS).
6. **Organigrama Ascendente (Bottom-to-Top):** Jerarquía de abajo hacia arriba para diagramas de metas y fundamentos.
7. **Árbol Genealógico Vertical:** Disposición con enlaces estilizados para linajes y taxonomías botánicas/zoológicas.
8. **Distribución Radial 360°:** Proyección angular polar $(\rho, \theta)$ que expande las ideas en círculo continuo alrededor de la idea central.
9. **Distribución Circular Cerrada:** Nodos distribuidos en órbitas concéntricas equidistantes.

### Los 8 Temas Cromáticos del Mapa

* **Clásico Azul:** Paleta corporativa sobria (tonos azul zafiro, pizarra y gris frío).
* **Bosque Orgánico:** Tonos verdes esmeralda, musgo y salvia para proyectos de ecología o crecimiento.
* **Modo Oscuro Profundo:** Fondo carbón con tarjetas neón de alto impacto visual.
* **Arcoíris Vibrante:** Ramas multicolores llamativas para lluvias de ideas y dinámicas de diseño.
* **Océano Pastel:** Cian suave, menta y lavanda para estudio y concentración prolongada.
* **Minimalista Monocromático:** Escala de grises pura para publicaciones académicas y libros impresos.
* **Atardecer Cálido:** Naranjas, corales y dorados estimulantes.
* **Púrpura Tecnológico:** Violetas, magentas y púrpuras modernos para productos de software.

---

## 9. Búsqueda Avanzada, Filtros de Metadatos y Efecto Spotlight

Presiona <kbd>Ctrl</kbd> + <kbd>F</kbd> para desplegar la barra de filtros avanzada:

![Barra de Filtros y Efecto Spotlight en la Interfaz Real](img/screenshots/screenshot-08-buscador-spotlight.png)

![Búsqueda Avanzada y Efecto Spotlight](img/manual/manual-spotlight-filtros.svg)

```
[🔍 Buscar por texto en nodos, notas, #tags... ] [Todas las Etiquetas ▼] [Cualquier Progreso ▼] [+ Metadatos] [✨ 2 coincidencias] [Limpiar filtros] [✕]
  └─ [+ Metadatos Expandido]: [📝 Con Notas] [🔗 Con Enlaces] [🖼️ Con Imágenes] [☁️ En Nube] [⭐ Con Iconos] [📅 Cualquier Fecha ▼] [🌳 Árbol Contextual]
```

### El Efecto Visual Spotlight

* **Aislamiento Visual Inmediato:** Cuando un filtro está activo, los nodos que coinciden se mantienen al **100% de opacidad y se enmarcan con un halo ámbar luminoso (`ring-2 ring-amber-400`)**.
* **Atenuación al 22% de Ramas No Relevantes:** Todos los nodos y ramas que no cumplen los criterios se **desvanecen al 22% de opacidad**, permitiendo enfocar la mirada de inmediato sin perder la noción de dónde están ubicados en el mapa mental.
* **Modo Árbol Contextual (`includeAncestors`):** Mantiene legibles al 85% de opacidad los nodos padres y ancestros directos hasta la raíz, para que las coincidencias no queden flotando huérfanas en el espacio.

---

### 🌟 Caso Práctico Real 6: Auditoría de Emergencia del Sprint con Filtro Spotlight

Pregunta del líder de proyecto: *"¿Qué tareas urgentes de desarrollo están a medio camino y tienen notas técnicas adjuntas?"*

1. **Abrir Filtros:** Pulsa <kbd>Ctrl</kbd> + <kbd>F</kbd>.
2. **Establecer Criterios:**
   - En el desplegable de etiquetas, selecciona **`#urgente`**.
   - En el desplegable de progreso, selecciona **`Progreso ≥ 50%`**.
   - Abre `+ Metadatos` y activa la píldora **`📝 Con Notas`**.
3. **El Resultado en el Lienzo:**
   - El contador muestra `✨ 1 coincidencia`.
   - El 98% del lienzo se atenúa al 22% de opacidad.
   - La tarjeta `Pasarela de Pagos Stripe` resplandece en el lienzo enmarcada en ámbar brillante, con el nodo padre `Producto & Backend` preservado para contextualizar el área.

---

## 10. Línea de Tiempo del Historial de Versiones (Undo / Redo)

Presiona <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> para abrir el modal cronológico [HistoryTimelineModal.tsx](../src/components/Modals/HistoryTimelineModal.tsx):

![Modal de la Línea de Tiempo del Historial](img/screenshots/screenshot-12-linea-tiempo-historial.png)

![Línea de Tiempo del Historial de Versiones](img/manual/manual-timeline-versiones.svg)

### Motor de Auditoría Semántica ([historyDiff.ts](../src/utils/historyDiff.ts))

* Registra hasta **40 estados completos e inmutables** del mapa mental.
* En cada paso, el motor calcula la mutación exacta y redacta una explicación en español:
  * *Nodo añadido*, *Texto modificado*, *Color/Tema cambiado*, *Rama reubicada*, *Sombra activada*, *Nube creada*, etc.
* **Viaje en el Tiempo No Destructivo:** Puedes saltar al Paso #5 para inspeccionar el mapa de hace 20 minutos. Las versiones posteriores no se pierden; pasan a la pila de rehacer (`Redo`), permitiéndote volver al presente en cualquier momento.
* **Bifurcación (Crear Copia):** Puedes hacer clic en **"📋 Guardar Copia como Nuevo Mapa"** para guardar cualquier versión pasada como un documento independiente en tu biblioteca.

---

### 🌟 Caso Práctico Real 7: Recuperar una Idea Eliminada sin Perder el Trabajo Reciente

1. **El Incidente:** Has eliminado sin querer la rama `Auditoría RGPD & SOC-2`. Tras ello, has continuado trabajando y añadiste colores y tareas en marketing.
2. **Abrir Historial:** Pulsa <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd>.
3. **Localizar el Paso:**
   - En el buscador escribe `RGPD` o navega con las flechas hacia abajo hasta el **Paso #6**.
   - En la tarjeta derecha de auditoría semántica se confirma: *"Paso #6: Rama 'Auditoría RGPD' presente (25 nodos vs 24 actuales)"*.
4. **Restaurar con Seguridad:**
   - Haz clic en **"↺ Restaurar a esta Versión"**. El lienzo restaura la rama completa al instante. Tus pasos posteriores se conservan en la pila de rehacer (<kbd>Ctrl</kbd> + <kbd>Y</kbd>).

---

## 11. Paleta de Comandos Universal (Ctrl + K / Cmd + K)

Inspirada en entornos de máxima productividad como VS Code y Raycast, la paleta [CommandPaletteModal.tsx](../src/components/Modals/CommandPaletteModal.tsx) permite operar el 100% de la aplicación sin tocar el ratón:

![Paleta de Comandos Universal](img/screenshots/screenshot-13-paleta-comandos.png)

* **Invocación:** Pulsa <kbd>Ctrl</kbd> + <kbd>K</kbd> (Windows/Linux) o <kbd>Cmd</kbd> + <kbd>K</kbd> (macOS), o pulsa el botón `⌘K` en la ToolBar.
* **Búsqueda Universal con Vuelo Cinemático:** Escribe el nombre de cualquier tarea o concepto. Al pulsar <kbd>Enter</kbd>, la cámara del lienzo **vuela suavemente hacia el nodo objetivo (`focusTarget`) y lo enfoca en pantalla**.
* **Sintaxis de Prefijos Especializados:**
  * `> texto`: Filtra exclusivamente **acciones, comandos de menú y herramientas**.
  * `@ texto`: Filtra exclusivamente **nodos e ideas del mapa mental**.
* **Pestañas de Filtrado Rápido:** *Todos, Acciones, Nodos, Temas, Diseño, Formas, Sombras, Vistas, Archivo*.

---

## 12. Modos de Presentación Cinematográficos (3 Modos)

Pulsa <kbd>F5</kbd> para transformar tu mapa mental en una experiencia expositiva cinematográfica. FreeMind Map Studio incluye **3 motores de presentación especializados** que comparten una **cabecera unificada** (estilo limpio del modo Clásica: badge `rounded-full`, contador `X / Y`, `Exportar`, `FullscreenButton` / <kbd>F11</kbd> y `Salir`) y se adaptan automáticamente al **tema de la interfaz (`claro / oscuro / sepia`)** mediante tokens `--sp-*`:

![Los 3 Modos de Presentación Cinematográficos](img/manual/manual-presentaciones-3-modos.svg)

### Modo 1: Presentación Dinámica (Vuelo Cinemático por el Lienzo)
La cámara viaja con suavidad matemática de marco en marco (`SlideFrame[]`) sobre el mapa real, con píldora flotante `Crear marco`, barra inferior filmstrip adaptable al tema UI y cajón de notas del orador:

![Presentación Dinámica](img/screenshots/screenshot-14-presentacion-dinamica.png)

### Modo 2: Presentación Clásica (Diapositivas en Cuadrícula 2×3)
Tarjetas estructuradas pantalla completa con tipografía de alto impacto, contraste WCAG automático (`contrast.ts`), 8 temas propios de presentación y radar minimapa interactivo:

![Presentación Clásica](img/screenshots/screenshot-15-presentacion-clasica.png)

### Modo 3: Presentación Elaborada (Espacial 3D Estilo Prezi)
Cosmos tridimensional donde las ideas flotan en tarjetas espaciales (`SpatialSlideCard[]`) con paneo angular, inclinación, zoom y profundidad. Su editor **`SlideDetailModal`** también sigue el tema de interfaz (`claro / oscuro / sepia`) e incluye miniatura de imagen adjunta:

![Presentación Elaborada 3D](img/screenshots/screenshot-16-presentacion-elaborada.png)

---

## 13. Exportación Profesional e Impresión Técnica

Pulsa en el Menú *"Archivo"* para acceder a la **Suite de Exportación Profesional** con 4 pilares fundamentales de salida:

![Modal Universal de Exportación](img/screenshots/screenshot-10-exportacion-formatos.png)

![Suite de Exportación Profesional](img/manual/manual-suite-exportacion.svg)

---

### 1. Motor de Impresión PDF Vectorial ([PdfExportModal.tsx](../src/components/Modals/PdfExportModal.tsx) / [pdfExporter.ts](../src/utils/pdfExporter.ts))

Genera documentos PDF de calidad vectorial sin pixelación:

![Modal de Exportación a PDF Vectorial](img/screenshots/screenshot-11-impresion-pdf-mural.png)

![Motor de Impresión en Mosaico](img/manual/manual-pdf-mural-mosaico.svg)

* **Formatos Físicos Soportados:** A4, A3, A2, Carta (Letter), Oficio (Legal), Tabloide y Póster Continuo.
* **Orientación:** Horizontal (*Landscape*), Vertical (*Portrait*) o Detección Automática.
* **Modos de Paginación:**
  * `Póster de 1 Hoja`: Escala el mapa completo para encajar exactamente en una página física.
  * `Descarga Directa 1 Hoja (.pdf)`: Generación binaria instantánea mediante `jsPDF` (`downloadDirectPdf`) sin pasar por el diálogo de impresión del sistema operativo.
  * `Mosaico Multipágina (2×1, 2×2, 3×2, 3×3)`: Para mapas grandes, divide el diagrama en una cuadrícula de páginas con **marcas de corte en escuadra (L) y franjas de solapamiento de 15 mm**, listas para recortar y ensamblar un mural gigante en la pared.
* **Acabados:** Opción de fondo blanco para ahorro de tóner, pie de imprenta técnico automático con fecha y autor, y descarga en formato `.svg` vectorial puro.

---

### 🌟 Caso Práctico Real 8: Impresión de un Mural Gigante de 1 Metro para la Sala de Juntas

1. **Abrir el Modal de Exportación:** Menú **Archivo** > **Exportar PDF Vectorial...** (o pulsa <kbd>Ctrl</kbd> + <kbd>K</kbd> y escribe `PDF`).
2. **Configuración de Mosaico:**
   - Papel: **A4**. Orientación: **Horizontal (Landscape)**.
   - Modo de Paginación: **Mosaico 2×2 (4 Hojas)**.
   - Activa el interruptor **"Fondo blanco para ahorro de tinta"**.
3. **Impresión y Ensamblado:**
   - Haz clic en **"🖨️ Imprimir PDF"**. Se generan 4 páginas A4.
   - Usa una regla y cúter para recortar los bordes guiándote por las marcas rojas en escuadra.
   - Monta la Hoja 2 sobre los 15 mm de solape de la Hoja 1 y fíjalas con cinta por el reverso para crear un póster de 84 × 60 cm de alta resolución.

---

### 2. Exportación de Imágenes en Alta Definición y Portapapeles ([ImageExportModal.tsx](../src/components/Modals/ImageExportModal.tsx) / [imageExporter.ts](../src/utils/imageExporter.ts))

Accede desde Menú **Archivo** > **Exportar Imagen HD (PNG / JPG)...**:

* **Formatos Gráficos:**
  * **PNG**: Con soporte de transparencia perimetral o fondo temático completo.
  * **JPEG**: Compresión optimizada con selector de calidad ajustable (10% a 100%).
  * **SVG Vectorial**: Archivo vectorial escalable sin pérdida de calidad a cualquier tamaño.
* **Escalado y Resolución:**
  * `1x (Web / Estándar)`: Peso ligero para documentación digital rápida.
  * `2x (Retina / 4K)`: Resolución nítida para monitores de alta densidad de píxeles.
  * `4x (Ultra HD / Editorial)`: Densidad extrema para cartelería, libros e impresión profesional.
* **📋 Copiado Directo al Portapapeles:** Botón integrado que copia la imagen directamente al portapapeles con la API `navigator.clipboard.write`. Permite pegar de inmediato (<kbd>Ctrl</kbd> + <kbd>V</kbd>) en Word, Google Docs, Figma, Notion, Slack o Teams sin guardar archivos temporales en el disco.

---

### 3. Diapositivas de Presentación y Video Cinemático ([PresentationExportModal.tsx](../src/components/Modals/PresentationExportModal.tsx))

Accede desde el botón **Exportar** dentro de cualquiera de los 3 modos (o Menú **Archivo** > **Exportar Diapositivas (ODF / PPTX / Video)...**):

Exporta **fielmente lo que editaste en el modo activo** mediante `buildExportDeck`:
- **Clásica:** jerarquía paginada en cuadrícula 2×3 enriquecida con **`#etiquetas`**, **progreso `%`** e **imágenes adjuntas** (`PNG/JPEG`), respetando banderas de ocultación.
- **Dinámica:** captura visual real de cada `SlideFrame` desde el motor vectorial del mapa (`dynamicFrameRenderer.ts`) en `1920×1080` (`16:9`) o `1600×1200` (`4:3`).
- **Elaborada 3D:** captura visual fiel de cada `SpatialSlideCard` (`spatialCardRenderer.ts`: fondos sólidos, gradientes, patrones SVG, bordes, radio, alineación, sub-ítems, `%`, `#tags` y notas).

Controles compartidos en los 3 modos:
- **Rango `Desde / Hasta`** (`sliceSlidesByRange`) para exportar solo un subconjunto en `.odp`, `.pptx` o `.webm`.
- **Selector de 3 temas** (`Tema del mapa` con contraste WCAG, `Oscuro` o `Claro`).
- **Duración única por diapositiva (`1–60 s`)** en Video, siempre visible con atajo **Aplicar a todas**, total estimado y **vista previa sincronizada en vivo** al hacer clic o editar cada fila.

* **LibreOffice Impress ODF (`.odp`)** ([presentationOdpExporter.ts](../src/utils/presentationOdpExporter.ts)):
  * Estándar abierto OASIS OpenDocument Presentation 1.3 con `<draw:rect>` y `<draw:frame>` desacoplados.
  * Incrustación real de imágenes en `Pictures/` declaradas en `META-INF/manifest.xml` (`xmlns:xlink`).
  * Notas del orador editables en `<presentation:notes>`.
* **Microsoft PowerPoint (`.pptx`)** ([presentationPptxExporter.ts](../src/utils/presentationPptxExporter.ts)):
  * Presentaciones nativas PPTX en **16:9 Widescreen** (13.333 × 7.5 pulgadas) o **4:3**.
  * Imágenes de marcos dinámicos, tarjetas espaciales e imágenes adjuntas de nodos con `slide.addImage` y notas con `slide.addNotes`.
* **Video Cinemático (`.webm` / `.mp4`)** ([presentationVideoRecorder.ts](../src/utils/presentationVideoRecorder.ts)):
  * Salida sin audio (`audio: false`) topada a **`1080p` (`1920×1080`) o `720p` (`1280×720`)** a 30 FPS con `createSafeMediaRecorder` (conservando el codec completo y banner de error visible si el navegador lo rechaza).
  * **Dinámica y Elaborada 3D:** vuelo continuo de cámara sin cortes (`easeInOutCubic` — paneo, zoom y rotación en 3D por el camino más corto), sin sombras fantasma de diapositivas vecinas y con cross-fade suave.

---

### 4. Exportación de Esquemas Jerárquicos ([outlineExporter.ts](../src/utils/outlineExporter.ts))

Accede desde Menú **Archivo** > **Exportar Esquema (Markdown / OPML)...**:

* **Markdown (`.md`)**: Estructura el mapa como documento Markdown editable. Permite elegir entre dos variantes:
  * *Niveles de Encabezado*: `# H1`, `## H2`, `### H3` para importar en Obsidian, Notion o blogs.
  * *Listas Anidadas con Viñetas*: `- Nivel 1`, `  - Nivel 2` para procesamiento de listas rápidas.
* **OPML 2.0 (`.opml`)**: Estándar XML de esquemas compatible con OmniOutliner, Workflowy, Dynalist, MindNode y lectores de fuentes RSS.

---

### 5. Exportación a HTML Autónomo Single-File ([htmlExporter.ts](../src/utils/htmlExporter.ts))

Genera un archivo `.html` independiente con scripts y estilos embebidos que funciona sin internet ni servidores, con visor interactivo, minimapa radar y botón "Imprimir / PDF".

### 6. Formato Nativo Freeplane / FreeMind XML ([freeplaneConverter.ts](../src/utils/freeplaneConverter.ts))

Exportación e importación bidireccional completa compatible con la suite de escritorio Freeplane 1.x.

### 7. Respaldo Integral JSON ([storage.ts](../src/utils/storage.ts))

Descarga y restaura el estado completo del mapa en formato JSON sin ninguna pérdida de configuración.

---

## 14. Gestión de Mapas y Galería de Plantillas Profesionales

### Gestor de Mapas Guardados ([SavedMapsModal.tsx](../src/components/Modals/SavedMapsModal.tsx))

* Permite almacenar docenas de mapas independientes en el almacenamiento local.
* Lista fecha de modificación, número de nodos y opciones para duplicar, renombrar o eliminar.

### Catálogo de Plantillas Especializadas ([TemplatesModal.tsx](../src/components/Modals/TemplatesModal.tsx))

Inicia proyectos al instante con más de 20 estructuras preconfiguradas seleccionables visualmente:

![Galería de Plantillas en la Aplicación Real](img/screenshots/screenshot-09-galeria-plantillas.png)

![Galería Visual de Plantillas](img/manual/manual-galeria-plantillas.svg)

* **Cronograma de Lanzamiento con Flechas Ágiles (Product Release Timeline):** Plantilla que utiliza la forma geométrica `arrow` (chevrons direccionales, colas con muesca `notch`, flechas bidireccionales de sincronización y bucles de feedback ágil).
* **Estrategia y Negocios:** Modelo Canvas, Matriz FODA/DAFO, Plan de Lanzamiento SaaS, Organigrama Empresarial, Matriz de Decisión.
* **Gestión de Proyectos & Producto:** AI Product Roadmap, OKRs Trimestrales, Sprint Planning Ágil, Customer Journey Map, Diagrama Ishikawa (Causa-Efecto).
* **Diseño y Arquitectura:** Design System Tokens, Arquitectura Microservicios.
* **Educación e Investigación:** Guía de Tesis, Síntesis de Libro, Temario de Examen.
* **Creatividad y Productividad:** Lluvia de Ideas (Brainstorming), Mapa de Empatía, Método de los 6 Sombreros para Pensar, Metas Personales.

---

## 15. Tabla Maestra Completa de Atajos de Teclado

### Edición y Estructura del Árbol

| Atajo | Acción |
|---|---|
| <kbd>Tab</kbd> o <kbd>Insert</kbd> | Crear nodo hijo (balanceo simétrico automático en nodo raíz) |
| <kbd>Enter</kbd> | Crear nodo hermano al mismo nivel |
| <kbd>F2</kbd> o Doble clic | Editar texto del nodo en línea |
| <kbd>Espacio</kbd> | Plegar o desplegar rama descendiente |
| <kbd>Supr</kbd> o <kbd>Delete</kbd> | Eliminar nodo seleccionado y su subárbol |
| <kbd>Ctrl</kbd> + <kbd>C</kbd> / <kbd>Cmd</kbd> + <kbd>C</kbd> | Copiar nodo o rama seleccionada |
| <kbd>Ctrl</kbd> + <kbd>X</kbd> / <kbd>Cmd</kbd> + <kbd>X</kbd> | Cortar nodo o rama seleccionada |
| <kbd>Ctrl</kbd> + <kbd>V</kbd> / <kbd>Cmd</kbd> + <kbd>V</kbd> | Pegar rama con nuevos identificadores |
| <kbd>Ctrl</kbd> + <kbd>B</kbd> / <kbd>Cmd</kbd> + <kbd>B</kbd> | Alternar texto en **Negrita** |
| <kbd>Ctrl</kbd> + <kbd>I</kbd> / <kbd>Cmd</kbd> + <kbd>I</kbd> | Alternar texto en *Cursiva* |

### Navegación y Vistas del Sistema

| Atajo | Acción |
|---|---|
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> | Navegar entre nodos adyacentes por la estructura del árbol |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> / <kbd>Cmd</kbd> + <kbd>K</kbd> | Abrir la **Paleta de Comandos Universal** |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> / <kbd>Cmd</kbd> + <kbd>F</kbd> | Abrir / Cerrar la **Barra de Filtros y Búsqueda (Spotlight)** |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> | Abrir la **Línea de Tiempo del Historial de Versiones** |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> / <kbd>Cmd</kbd> + <kbd>Z</kbd> | Deshacer último cambio (`Undo`) |
| <kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> | Rehacer último cambio (`Redo`) |
| <kbd>Alt</kbd> + <kbd>P</kbd> | Abrir / Cerrar el **ToolPanel** (Inspector lateral) |
| <kbd>Alt</kbd> + <kbd>O</kbd> | Abrir / Cerrar la **OutlineView** (Esquema jerárquico) |
| <kbd>F5</kbd> | Iniciar / Salir del modo de **Presentación** |
| <kbd>Escape</kbd> | Cerrar cualquier modal, cancelar edición o deseleccionar |
| Rueda del ratón | Zoom hacia adelante / atrás centrado en puntero |
| Arrastrar fondo | Paneo libre del mapa mental |

---

## 16. Preguntas Frecuentes, Resolución de Problemas y Diagnóstico

### ¿Dónde se guardan mis mapas mentales?
Se guardan de forma exclusiva en el almacenamiento local (`localStorage`) de tu navegador web. Si limpias el historial de navegación asegurándote de no borrar datos de sitios, tus mapas se conservan intactos. Para mayor seguridad, usa regularmente **Archivo > Exportar como JSON** para guardar copias de respaldo en tu disco duro.

### ¿Qué hago si el mapa mental tiene más de 300 nodos y la animación pierde fluidez?
1. Desactiva las sombras de contorno globales o ponlas en modo `Suave`.
2. Pliega con la barra espaciadora (<kbd>Espacio</kbd>) las ramas que no estés editando activamente.
3. El motor de FreeMind Map Studio continuará ejecutándose a 60 FPS sin ralentizaciones.

### ¿Cómo imprimo en hojas A4 normales un mapa muy extenso?
Usa la modalidad **Mosaico 2×2 o 3×2** en el modal de exportación a PDF. El sistema añade 15 mm de solapamiento y marcas de corte para que ensambles las hojas como un puzzle sin que falte ni una sola letra.

---
*Manual oficial y definitivo de FreeMind Map Studio — Desarrollado con React 19, TypeScript 5.8, Tailwind CSS v4, Zustand 5 y Vite.*
