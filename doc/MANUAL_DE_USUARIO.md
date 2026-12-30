# 📖 Manual de Usuario y Guía Visual Definitiva — FreeMind Map Studio

Bienvenido al **Manual de Usuario y Guía Visual Definitiva de FreeMind Map Studio**, la plataforma web avanzada de mapas conceptuales y diagramas mentales de nivel editorial diseñada para profesionales, investigadores, estudiantes, gerentes de producto y equipos ágiles.

Este manual ofrece una descripción didáctica, visual y completa de cada funcionalidad, menú, atajo, algoritmo matemático de layout, sistema de iluminación, motor de exportación e interacción en el lienzo, enriquecida con **capturas de pantalla reales de la aplicación**, **infografías vectoriales SVG** y **casos prácticos paso a paso**.

> [!NOTE]
> **Filosofía 100% Offline (Zero-Cloud):** FreeMind Map Studio opera con total soberanía de datos. No utiliza servidores remotos, bases de datos externas ni telemetría. Tu información reside exclusivamente en tu navegador bajo almacenamiento local seguro (`localStorage`).

> [!TIP]
> **¿Buscas la referencia técnica exhaustiva (control por control, cero resúmenes)?** Consulta el nuevo **[Manual Completo por Capítulos (`doc/manual/README.md`)](manual/README.md)** — **9 capítulos** (**3,586 líneas**) auditados directamente contra el código fuente en `src/`.

---

## 📑 Tabla de Contenidos

1. [Visión General, Filosofía Offline y Almacenamiento Local](#1-visión-general-filosofía-offline-y-almacenamiento-local)
2. [Estructura Ergonómica de la Interfaz y Áreas de Trabajo](#2-estructura-ergonómica-de-la-interfaz-y-áreas-de-trabajo)
   * [2.1 Barra Superior Unificada (UnifiedTopBar)](#21-barra-superior-unificada-unifiedtopbar)
   * [2.2 Menú Contextual Inteligente (Clic Derecho)](#22-menú-contextual-inteligente-clic-derecho)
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
│ ① UNIFIED TOPBAR  [Logo][Menú ▾][Título] | [↩↪ Hist +Hijo Herm 🗑 ⇕ ⌘K]│
│                   [Auto-ordenar ▾][Vista ▾][Presentar ▾][Exportar ▾][☀]│
├────────────────────────────────────────────────────────────────────────┤
│ ② FILTERBAR (Ctrl+F) [🔍 Buscar...] [#Tags] [Progreso] [+Metadatos]  │
├────────────────────────────────────────┬───────────────────────────────┤
│ [≡ Esquema]              [Propiedades] │ ⑤ TOOLPANEL (Inspector)      │
│                                        │ ┌───────────────────────────┐ │
│         ④ LIENZO INFINITO              │ │ 📝 Contenido              │ │
│         (MindMapCanvas)                │ │ 🎨 Estilos & Sombras      │ │
│                                        │ │ 📋 Notas Markdown         │ │
│           [NODO CENTRAL]               │ │ 😀 Iconoteca (369)        │ │
│           /            \               │ │ ☁️ Nube de Agrupación     │ │
│      [Rama A]        [Rama B]          │ │ 🎭 Temas & Fondo          │ │
│                                        │ └───────────────────────────┘ │
│                                        │                               │
│                  [MINIMAPA RADAR ▢]    │ [Propagar a Hijos/Hermanos]   │
├────────────────────────────────────────┴───────────────────────────────┤
│ ⑥ STATUSBAR  Nodos: 53 | Selec: "FreeMind" | Zoom: 100% | Listo        │
└────────────────────────────────────────────────────────────────────────┘
```

> [!NOTE]
> Las especificaciones técnicas de píxeles, cotas exactas y clases Tailwind de cada superficie se encuentran consolidadas en el documento de ingeniería [MEASURES.md](MEASURES.md).

---

### 2.1 Barra Superior Unificada (UnifiedTopBar)

Desde la **Fase 4.62**, [UnifiedTopBar.tsx](../src/components/UnifiedTopBar.tsx) fusiona el menú clásico y la barra de herramientas en **una sola franja de 48 px** (+40 px extra de lienzo vertical) organizada en 3 zonas:

1. **Zona izquierda:** Logotipo vectorial SVG, botón **`Menú ▾`** (que agrupa la insignia **100% Offline**, **Archivo** —Nuevo, Plantillas, Mis Mapas, Guardar `Ctrl+S`, Importar `.mm`—, **Insertar y Formato** —Conector, Nube, Iconos **369**, Galería Vectorial **297**, Tipografías **18**, los **8/8 Temas del Mapa** dinámicos y Restablecer Formato— y **Ver y Ayuda** —Esquema `Alt+O`, Propiedades `Alt+P`, Historial Visual `Ctrl+Shift+H`, Pantalla Completa `F11` y Atajos `?`—) y el **título editable** inline del mapa (doble clic).
2. **Píldora central oscura:** `Deshacer` (`Ctrl+Z`), `Rehacer` (`Ctrl+Y`), `Historial` con contador (`Ctrl+Shift+H`), **botón split único `[ + Hijo | ▾ ]`** (clic directo crea hijo `Tab`; `▾` despliega `Nodo Hijo`, `Nodo Hermano (Enter)` y **`Nodo Flotante (Post-it · Ctrl+Clic)`**), `Eliminar` (`Supr`), `Plegar/Desplegar` (`Espacio`), **`+1` / `−1`** (plegado progresivo por nivel), **`⌘K`** (Paleta de Comandos), `Buscar` (`Ctrl+F`) y botón cruz **`Modo Selección`** (`Crosshair`, selección por arrastre *marquee*).
3. **Zona derecha:** **`Auto-ordenar | ▾`** (anti-colisión: Equilibrado / Compacto / Amplio / Solo separar y centrar), **`Vista ▾`** (5 interruptores globales de modo enfoque), **`Presentar ▾`** (3 modos: Clásico, Elaborado Prezi con **`Acomodar ▾`** + **Ajustes Globales** y tipografía px, y Dinámico Mindomo), **`Exportar ▾`** (menú unificado con las 5 exportaciones en 3 categorías: *Visual/Impresión*, *Documento/Mapa* y *Presentación*) y selector de **Tema de Interfaz** (`Claro` / `Oscuro` / `Sepia`).

> [!TIP]
> Los botones de **Esquema** (`Alt+O`) y **Propiedades** (`Alt+P`) se mantienen como **pills flotantes** en las esquinas superiores del lienzo cuando están cerrados, y también dentro de **`Menú ▾`**.

---

### 2.2 Menú Contextual Inteligente (Clic Derecho)

Al hacer clic derecho sobre cualquier nodo, [CanvasContextMenu.tsx](../src/components/organisms/canvas/CanvasContextMenu.tsx) se auto-ajusta al viewport para nunca recortar opciones e incluye etiquetas dinámicas:

* **Estructura:** `Agregar Nodo Hijo` (`Tab`), `Agregar Nodo Hermano` (`Enter`) y `Editar Texto` (`F2`).
* **Portapapeles inteligente:**
  * En nodos **hoja**: `Copiar Nodo` (`Ctrl+C`) y `Cortar Nodo` (`Ctrl+X`).
  * En nodos **con hijos**: `Copiar Rama` (`Ctrl+C`), **`Copiar solo Nodo`** (sin hijos), `Cortar Rama` (`Ctrl+X`) y **`Cortar solo Nodo`** (promueve los hijos directos al padre).
  * En pegar: `Pegar como Hijo` (`Ctrl+V`) y **`Pegar como Hermano`** *(oculto en la raíz)*.
* **Enlaces y estilos:** `Crear Conector a otro nodo`, `Alternar Nube de Rama`, `Aplicar Estilo a Hijos`, `Aplicar Estilo a Hermanos`, **`Copiar Formato`** (`Alt+Shift+C`), **`Pegar Formato`** (`Alt+Shift+V`) y `Eliminar Nodo` (`Supr`).
* **Productividad estructural (`v3.1–v3.2`):** `Unir Nodos Seleccionados` (`≥ 2`), **`Dividir en Hijos`** (`Alt+S`), `Ordenar Hijos (A→Z / Progreso)`, `Desplegar +1 / Plegar −1 Nivel`, **`Siempre Desplegado`** (pin verde), **`Crear Nodo Resumen {`**, `Hacer Nodo Flotante / Reincorporar al Árbol`, `Restablecer Disposición de Rama` y **`Modo Selección`** (`Crosshair`).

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
Configura el texto del nodo, cuerpo/subtexto, alineación, color, **Catálogo de Tipografías (18 fuentes libres offline)**, **hasta 4 imágenes por nodo** (12 presets + brújula de 8 posiciones + **Galería Vectorial de 297 SVGs**) y metadatos:
![Pestaña de Contenido](img/screenshots/screenshot-02-panel-contenido.png)

#### 2. 🎨 Pestaña Estilos y Formas (5 Secciones)
Elige entre las 10 geometrías poligonales, modela la colita del bocadillo cómic, bordes, degradados, sombras y la sección **`Disposición de Hijos y Numeración`** (layout híbrido y numeración por rama):
![Pestaña de Estilos](img/screenshots/screenshot-01-editor-principal.png)

#### 3. 📋 Pestaña Notas Markdown
Editor de texto enriquecido con soporte de sintaxis Markdown completa, listas de tareas y visualización en tarjeta o tooltip:
![Pestaña de Notas Markdown](img/screenshots/screenshot-03-panel-notas-markdown.png)

#### 4. 😀 Pestaña Iconoteca Vectorial
Catálogo de **369 iconos vectoriales** clasificados en 12 categorías con selector de tinte individual:
![Pestaña de Iconoteca](img/screenshots/screenshot-04-panel-iconoteca.png)

#### 5. ☁️ Pestaña Nubes de Territorio
Envolventes para agrupar visualmente subárboles con 6 geometrías (incluyendo la festoneada tradicional de Freeplane), opacidad y sombras 3D:
![Pestaña de Nubes](img/screenshots/screenshot-05-panel-nubes.png)

#### 6. 🎭 Pestaña Tema y Distribución Espacial
Conmuta entre los **2 modos polares (`Radial ●`/`Circular ○`)**, el **selector unificado de layouts (`4×2` direcciones + Alineación + Densidad `1×/2×`)**, el reset global de ramas, la **Numeración Jerárquica Automática**, 8 temas cromáticos y 12 fondos de lienzo:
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

### 4. Motor de Imágenes Adjuntas (Hasta 4 Imágenes por Nodo) y Galería Vectorial (297 SVGs)
* **Hasta 4 ranuras por nodo (`1/4`–`4/4`):** añade imágenes por URL, archivo local o desde la **Galería Vectorial Interna (`VectorGalleryModal`)**, con controles para reordenar (`←` / `→`), reemplazar o eliminar cada ranura individualmente. Retrocompatible con mapas antiguos de una sola `imageUrl`.
* **Modos de distribución:**
  * *`Agrupado (Presets)`*: mueve todas las imágenes juntas como un solo bloque.
  * *`Por ranura (8 pos.)`*: cada ranura `#1`–`#4` elige su propia posición, tamaño (`28–240px`) y rotación (`-45°` a `+45°`).
* **12 Presets rápidos (`4×3`):** `Fila`, `Columna`, `2×2`, `Hero`, `Bento`, `Pila` (badges circulares solapados), `Collage` (polaroids inclinadas), `Abanico`, `Arco` (puente visual a `0°`), `Lados` (mitad izquierda/derecha), `Cruz` (`↑ → ↓ ←`) y `Stickers` (4 esquinas inclinadas). Al salir de `Stickers` hacia cualquier otro preset, la rotación se restablece automáticamente a `0°`.
* **Brújula 3×3 de 8 posiciones:** coloca el bloque o cada ranura en `↖ Sup-Izq`, `↑ Arriba`, `↗ Sup-Der`, `← Izquierda`, `→ Derecha`, `↙ Inf-Izq`, `↓ Abajo` o `↘ Inf-Der` (con badges `#1`–`#4` en las casillas ocupadas), además de las opciones legacy `Entre texto` y `Ajustar`.
* **Galería Vectorial Interna (297 SVGs 100% offline):** accesible desde el panel *Texto → Imagen Adjunta*, **`☰ Menú ▾ → Insertar y Formato`** y **`⌘K`**, mostrando barra contextual **`Nodo actual: X/4`** (*Añadir* / *Reemplazar*), **tinte de acento en vivo** (en bocetos, personajes y RPG Awesome) y **origen GitHub + licencia** en cada tarjeta y en el pie:
  * **Temáticas (34), Bocetos (10) y Personajes (6):** `FreeMind Map Studio (Interno)` · **MIT**.
  * **Marcas (48):** `pheralb/svgl` · **MIT**.
  * **Videojuegos / RPG (48):** `nagoshiashumari/Rpg-Awesome` · **BSD-2-Clause / CC BY 3.0**.
  * **Doodles (151):** `MariaLetta/mega-doodles-pack` · **CC BY-SA 4.0**.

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

### 7. Catálogo de Iconoteca Vectorial (369 Iconos · `Lucide`)
* Modal especializado [IconPackModal.tsx](../src/components/Modals/IconPackModal.tsx) con **369 glifos vectoriales** (`TOTAL_VECTOR_ICONS_COUNT`) clasificados en 12 categorías:
  * *Acciones, Negocios, Educación, Desarrollo, Emociones, Flechas, Estado, Clima, Multimedia, Seguridad, etc.*
* **Origen y licencia:** basado en **`lucide-icons/lucide`** bajo licencia **`ISC`** (enlace directo al repositorio oficial en el pie del explorador).
* Permite tintar individualmente cada icono y asignar múltiples iconos por nodo:

![Pestaña de Iconoteca](img/screenshots/screenshot-04-panel-iconoteca.png)

### 8. Catálogo de Tipografías Libres Offline (18 Fuentes)
* Ventana interactiva [FontGalleryModal.tsx](../src/components/Modals/FontGalleryModal.tsx) accesible desde **Panel lateral (*Texto → Explorar Catálogo de Tipografías*)**, **`☰ Menú ▾ → Insertar y Formato`** y la **Paleta de Comandos (`⌘K`)**.
* Incluye **vista previa editable en vivo** (precargada del nodo), toggle **negrita (`B`)**, control de tamaño (`12–30px`), selector **`Título` / `Cuerpo`**, alcance **`Solo nodo` / `Rama`** (en un solo paso de *undo*), buscador y 7 pestañas de categoría:
  * *Modernas / Adobe*: `Plus Jakarta Sans`, `Source Sans 3`, `Source Serif 4`.
  * *Código / Consolas*: `Source Code Pro`, `JetBrains Mono`, `Inconsolata`, `IBM Plex Mono`.
  * *Clásicas / Máquina*: `Tinos`, `Special Elite`.
  * *Cómic / Cursiva*: `Comic Neue`, `Bangers`, `Dancing Script`, `Caveat`.
  * *Gótica*: `UnifrakturMaguntia`, `Pirata One`.
  * *LED / Reloj LCD*: `Orbitron`, `VT323`, `DSEG14 Classic`.
* Todas son **100% offline** (subconjunto `latin` `.woff2`) y cada tarjeta muestra su **licencia (`SIL OFL 1.1` / `Apache 2.0`)** y enlace al **repositorio oficial en GitHub**.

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

## 8. Layouts Polares, Motor Híbrido por Rama (`CHILD_NODES_LAYOUT`) y Temas

El motor matemático en [layoutEngine.ts](../src/utils/layoutEngine.ts) y [hybridLayout.ts](../src/utils/hybridLayout.ts) calcula las coordenadas $(x, y)$ de cada tarjeta de forma determinista y permite **mezclar distintas estructuras dentro de un mismo mapa**:

![Panel de Selección de Layout y Fondo](img/screenshots/screenshot-06-panel-tema-lienzo.png)

![Catálogo Visual de Layouts](img/diagramas/layouts.svg)

### Modos Polares y Motor Híbrido de 2 Pasadas (`v3.2`)

* **Modos polares globales (`Mapa → Diseño del Árbol`):**
  * **`Radial ●` (`radial`):** distribución angular uniforme `360°` por hermanos, radio base compacto (`≥ 190 px`), respiro del `8%` entre sectores y radio dinámico por rama.
  * **`Circular ○` (`circular`):** anillos concéntricos regulares (`ringStep ≥ 220 px`, radio base `≥ 280 px`) con reparto angular **proporcional al peso de hojas**.
* **Selector unificado (`ChildLayoutSelector`, global y por rama):**
  * **Dirección (`4×2`):** *Izquierda*, *Derecha*, *Ambos ↔*, *Ambos ↕*, *Arriba ↑*, *Abajo ↓*, *Árbol ↑* y *Árbol ↓*.
  * **Alineación del padre:** *Inicio*, *Centro* o *Fin* (oculta en *Árbol ↑/↓*).
  * **Densidad:** *Simple (1×)* o *Doble (2×)* (disponible en *Izquierda*, *Derecha*, *Arriba ↑* y *Abajo ↓*).
  * **Herencia y reset:** cada rama hereda por defecto del padre/mapa global; el botón **`↶ Heredar`** limpia la rama y **`Restablecer todo el árbol y ramas (N)`** limpia todas en un solo paso.
  * **Compatibilidad Freeplane:** cada disposición se guarda y lee en `.mm` mediante el atributo XML `CHILD_NODES_LAYOUT`.
* **Numeración Jerárquica Automática (`nodeNumbering.ts`):** modos `1.2.3` (`decimal`), `I.II` (`roman`) y `A.B` (`letters`) globales o por rama, sin mutar `node.text` (excluye nodos resumen y flotantes).

### Los 8 Temas Cromáticos del Mapa (`src/utils/themes.ts`)

* **Clásico Azul (`default`):** Paleta corporativa sobria (tonos azul zafiro, pizarra y gris frío).
* **Arcoíris Vibrante (`rainbow`):** Ramas multicolores llamativas para lluvias de ideas y dinámicas de diseño.
* **Modo Oscuro (`dark`):** Fondo carbón con tarjetas de alto contraste.
* **Bosque Esmeralda (`forest`):** Tonos verdes esmeralda, musgo y salvia.
* **Atardecer Cálido (`sunset`):** Naranjas, corales y dorados estimulantes.
* **Minimalista Mono (`minimal`):** Escala de grises pura para publicaciones y estudio.
* **Plano Técnico Blueprint (`blueprint`):** Estética de plano arquitectónico azul técnico con retícula.
* **Panal Creativo (`honeycomb`):** Paleta cálida sobre fondo crema/miel con trama hexagonal.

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

* Registra hasta **64 estados completos e inmutables** del mapa mental.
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

### 3. Exportación de Presentaciones y Video Cinemático (`.odp`, `.pptx`, `.webm` / `.mp4`)

Convierte tus presentaciones en archivos listos para proyectar, editar en suites de oficina o compartir como **video HD silencioso**.

#### Cómo abrir la ventana de exportación
Tienes dos formas de acceder a **Exportar Presentación Multi-Formato**:
1. **Desde dentro de cualquier modo de presentación (recomendado):** pulsa el botón **Exportar** en la cabecera superior de la presentación **Clásica**, **Dinámica** o **Elaborada 3D**. Así exportas exactamente lo que diseñaste y ordenaste en ese modo.
2. **Desde la barra superior del editor:** abre el menú **`Exportar ▾`** y elige exportar diapositivas/video (por defecto toma tu mapa en modo **Clásico**).

#### Qué se exporta según el modo activo

| Modo activo | Qué incluye cada diapositiva o escena |
| :--- | :--- |
| **Clásica** | Diapositivas en cuadrícula 2×3 con títulos, descripciones, `#etiquetas`, porcentaje de progreso (`%`), imágenes adjuntas (`PNG`/`JPEG`) y notas del orador. |
| **Dinámica** | Captura visual fiel de cada **marco** (`1920×1080` en `16:9` o `1600×1200` en `4:3`) tal como lo encuadraste sobre el mapa real. |
| **Elaborada 3D** | Captura visual fiel de cada **tarjeta espacial** (fondo, degradado, trama, borde, radio, alineación, subtemas, `%`, `#etiquetas` y notas). |

#### Control común: Rango de Diapositivas (`Desde / Hasta`)
Si no necesitas exportar toda la presentación, usa **`Desde`** y **`Hasta`** en la parte superior izquierda para elegir únicamente las diapositivas, marcos o tarjetas que quieres incluir. Este filtro funciona igual en **`.odp`**, **`.pptx`** y **Video**.

---

#### Pestaña 1: Ofimática (`ODF .odp` y `PowerPoint .pptx`)

1. **Formato de Diapositivas:**
   - **LibreOffice / OpenOffice ODF (`.odp`) *(Preferido)*:** formato abierto compatible con LibreOffice Impress, OpenOffice y Google Presentaciones. Incrusta las imágenes dentro del archivo y conserva las notas del orador.
   - **Microsoft PowerPoint (`.pptx`):** presentación nativa compatible con Microsoft PowerPoint, Apple Keynote y suites web, con imágenes y notas editables en cada diapositiva.
2. **Estilo Visual de Diapositiva:** elige entre **`Tema del mapa`** (respeta los colores activos), **`Oscuro`** o **`Claro`**.
3. **Opciones adicionales:**
   - *Inyectar notas del orador en el panel de diapositiva* (para leer tu guion al proyectar).
   - *Generar diapositiva de portada inicial*.
4. **Proporción de Pantalla:** **`16:9 Panorámica (Estándar)`** o **`4:3 Clásica`**.
5. Pulsa **`Descargar LibreOffice ODF (.odp)`** o **`Descargar PowerPoint (.pptx)`**.

---

#### Pestaña 2: Video Cinemático (`.webm` / `.mp4` — Sin Audio)

Genera un video listo para demos, clases, documentación o redes sociales **directamente en tu navegador**, sin instalar editores externos ni subir tus mapas a ningún servidor.

- **Grabación visual pura (sin audio):** el video se renderiza cuadro a cuadro a **30 FPS** sin pistas de audio, por lo que **no activa el micrófono ni pide permisos adicionales**. Puedes añadir voz en off o música después en cualquier editor si lo deseas.
- **Cómo se anima el video según el modo:**
  - **En modo Clásica:** avanza de forma limpia diapositiva a diapositiva.
  - **En modo Dinámica (2 o más marcos):** realiza un **vuelo continuo de cámara sin cortes** (paneo y zoom suaves de ~1,0 s entre cada marco) recorriendo el mapa real.
  - **En modo Elaborada 3D (2 o más tarjetas):** realiza un **vuelo espacial 3D sin cortes** (paneo, zoom y rotación suaves de ~1,1 s entre tarjetas).
- **Estilo Visual de Video:** elige **`Tema mapa`**, **`Oscuro`** o **`Claro`** (en modo Clásico y vistas de tarjetas).
- **Duración por Diapositiva (`1–60 s`) y vista previa en vivo:**
  - En la lista de diapositivas puedes asignar una **duración distinta a cada una** (por ejemplo, `2 s` para una portada y `7 s` para una diapositiva con mucho contenido).
  - Al **hacer clic o editar cualquier fila**, la **Simulación de Diapositiva Generada** (a la derecha) se actualiza al instante para mostrarte exactamente qué diapositiva estás ajustando.
  - El contador **`Total ~Xs`** calcula la duración final estimada del video, incluyendo las transiciones de cámara en los modos Dinámica y Elaborada 3D.
  - ¿Quieres el mismo tiempo en todas? Escribe un número en **`Aplicar a todas:`** y pulsa **`Aplicar`**.
- **Resolución de Video:**
  - **`1080p Full HD (1920×1080)`:** máxima nitidez para pantallas grandes, YouTube o presentaciones ejecutivas.
  - **`720p HD (1280×720)`:** archivo más ligero y renderizado más rápido (recomendado para presentaciones largas o equipos con poca memoria).
- **Progreso, formato y descarga automática:**
  - Al pulsar **`Grabar y Descargar Video (Sin Audio)`**, aparece una barra de progreso (*`Grabando diapositiva X de Y...`*).
  - **Mantén la pestaña del navegador visible y activa** mientras dura la grabación para evitar pausas o saltos de fotograma.
  - Al llegar al `100%`, el archivo se descarga automáticamente como **`.webm`** (o **`.mp4`** si tu navegador admite ese códec nativamente). Si el navegador rechaza el códec o la grabación falla, aparecerá un aviso de error en rojo dentro del mismo modal.

> 💡 **Consejo práctico:** si necesitas compartir el video en apps que no abren `.webm` (como algunos celulares o WhatsApp antiguo), puedes convertirlo en segundos a `.mp4` con VLC, HandBrake o FFmpeg.

---

### 🌟 Caso Práctico Real 9: Grabar un Video Cinemático 1080p de tu Presentación

1. **Prepara tu recorrido:** abre el modo de presentación que prefieras (por ejemplo, **Dinámica** con 4 marcos o **Elaborada 3D** con 4 tarjetas) y comprueba el orden en la pantalla.
2. **Abre el exportador de video:** pulsa **Exportar** en la cabecera de la presentación y haz clic en la pestaña **`Video Cinemático (.mp4 / .webm)`**.
3. **Ajusta qué y cuánto dura cada escena:**
   - Si solo quieres grabar una parte, ajusta **`Desde`** y **`Hasta`**.
   - Haz clic en cada fila de la lista **Duración por Diapositiva** para verla en la vista previa derecha y ponle sus segundos (ej. portada `3 s`, contenido `6 s`, cierre `4 s`), o usa **`Aplicar a todas:`** → **`Aplicar`**.
   - Revisa el indicador **`Total ~Xs`**.
4. **Elige calidad y graba:** selecciona **`1080p Full HD (1920×1080)`** (o `720p HD` si prefieres un archivo más liviano) y pulsa **`Grabar y Descargar Video (Sin Audio)`**.
5. **Espera sin cerrar la pestaña:** cuando la barra de progreso llegue al `100%`, el video se descargará automáticamente con el título de tu mapa.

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
| <kbd>Ctrl</kbd> + <kbd>A</kbd> | Seleccionar todos los nodos del mapa |
| <kbd>Alt</kbd> + <kbd>S</kbd> | Dividir nodo en hijos (en cursor durante edición inline) |
| <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd> / <kbd>V</kbd> | Copiar y pegar formato/estilo de nodo |
| <kbd>Ctrl</kbd> + <kbd>Clic</kbd> (en fondo vacío) | Crear Nodo Flotante (post-it libre sin arista) |
| <kbd>Shift</kbd> + Arrastrar (o Modo Selección) | Recuadro de selección múltiple (*marquee*) |
| <kbd>Ctrl</kbd> + <kbd>B</kbd> / <kbd>Cmd</kbd> + <kbd>B</kbd> | Alternar texto en **Negrita** |
| <kbd>Ctrl</kbd> + <kbd>I</kbd> / <kbd>Cmd</kbd> + <kbd>I</kbd> | Alternar texto en *Cursiva* |

### Navegación y Vistas del Sistema

| Atajo | Acción |
|---|---|
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> | Navegar entre nodos adyacentes por la estructura del árbol |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Guardar mapa actual en `localStorage` |
| <kbd>Ctrl</kbd> + <kbd>K</kbd> / <kbd>Cmd</kbd> + <kbd>K</kbd> | Abrir la **Paleta de Comandos Universal** |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> / <kbd>Cmd</kbd> + <kbd>F</kbd> | Abrir / Cerrar la **Barra de Filtros y Búsqueda (Spotlight)** |
| <kbd>Ctrl</kbd> + <kbd>-</kbd> / <kbd>0</kbd> / <kbd>+</kbd> | Alejar, restablecer al `100%` o acercar zoom del lienzo |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> | Abrir la **Línea de Tiempo del Historial de Versiones** |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> / <kbd>Cmd</kbd> + <kbd>Z</kbd> | Deshacer último cambio (`Undo`) |
| <kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> | Rehacer último cambio (`Redo`) |
| <kbd>Alt</kbd> + <kbd>P</kbd> | Abrir / Cerrar el **ToolPanel** (Inspector lateral) |
| <kbd>Alt</kbd> + <kbd>O</kbd> | Abrir / Cerrar la **OutlineView** (Esquema jerárquico) |
| <kbd>F5</kbd> | Iniciar / Salir del modo de **Presentación** |
| <kbd>F11</kbd> / <kbd>?</kbd> | Pantalla completa / guía de atajos de teclado |
| <kbd>Escape</kbd> | Cerrar modal, cancelar edición, salir de Modo Selección o volver a la raíz |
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
