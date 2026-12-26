<div align="center">

# 🧠 FreeMind Map Studio

**Editor de Mapas Mentales · 100% Offline · Directo en el Navegador**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-5-433D37?style=for-the-badge)](https://zustand-demo.pmnd.rs/)
[![Vitest](https://img.shields.io/badge/Tests-407%2F407%20Passing-22c55e?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev)
[![Motion](https://img.shields.io/badge/Motion-12-ea580c?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev)
[![Antigravity IDE](https://img.shields.io/badge/Antigravity%20IDE-2.0-4285F4?style=for-the-badge&logo=google&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

> Crea, organiza y presenta mapas mentales complejos con la velocidad del teclado,  
> sin instalar nada y sin conexión a internet.

</div>

---

## ✨ ¿Qué es FreeMind Map Studio?

FreeMind Map Studio es una **aplicación web de mapas mentales de nivel profesional** que corre completamente en el navegador. Sin servidores, sin cuentas, sin límites. Toda la información se guarda localmente en tu navegador con `localStorage`.

Inspirado en [Freeplane](https://www.freeplane.org/) y [Mindomo](https://www.mindomo.com/), combina una arquitectura moderna basada en **Atomic Design**, potencia de edición con atajos de teclado y **3 modos de presentación cinematográficos**.

---

## 🗺️ Diagrama de la Aplicación

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║                        FREEMIND MAP STUDIO — ARQUITECTURA                        ║
╠══════════════════════════════════════════════════════════════════════════════════╣
║  ┌─────────────────────────────────────────────────────────────────────────┐    ║
║  │  MENUBAR  [Archivo][Editar][Insertar][Formato][Ver][Ayuda]   [Título]   │    ║
║  ├─────────────────────────────────────────────────────────────────────────┤    ║
║  │  TOOLBAR  [+Hijo][+Herm][✂][📋] | [Forma][Nube][🔗] | [↺↻] | [Zoom]   │    ║
║  ├─────────────────────────────────────────────────────────────────────────┤    ║
║  │  FILTERBAR (Ctrl+F)  [🔍 Buscar...] [Tags] [Progreso] [✕ Limpiar]      │    ║
║  ╠══════════════════════════════════════════╦══════════════════════════════╣    ║
║  ║                                          ║  TOOLPANEL (Inspector)       ║    ║
║  ║      LIENZO INFINITO (MindMapCanvas)     ║  ┌──────────────────────┐   ║    ║
║  ║                                          ║  │ 📝 Contenido         │   ║    ║
║  ║    ╭──────────────────────╮              ║  │ 🎨 Formato           │   ║    ║
║  ║    │      NODO RAÍZ       │              ║  │ 📋 Notas             │   ║    ║
║  ║    │  (texto + imagen)    │              ║  │ 😀 Iconos            │   ║    ║
║  ║    ╰──────┬───────────────╯              ║  │ ☁️ Nubes             │   ║    ║
║  ║           │                             ║  │ 🎭 Tema              │   ║    ║
║  ║    ┌──────┴──────┐                      ║  └──────────────────────┘   ║    ║
║  ║    │             │                      ║                             ║    ║
║  ║  ╭───╮         ╭───╮                    ║  ┌──────────────────────┐   ║    ║
║  ║  │ A │         │ B │                    ║  │ ⚙️ Config del Mapa   │   ║    ║
║  ║  ╰───╯         ╰───╯                    ║  │   Tema / Layout      │   ║    ║
║  ║                                          ║  │   Fondo del lienzo   │   ║    ║
║  ║  [MINIMAP RADAR ▢]                       ║  └──────────────────────┘   ║    ║
║  ╚══════════════════════════════════════════╩══════════════════════════════╣    ║
║  │  STATUSBAR  Nodos: 28 | Selec.: "Raíz" | Zoom: 100% | Modo: Listo     │    ║
║  └─────────────────────────────────────────────────────────────────────────┘    ║
╚══════════════════════════════════════════════════════════════════════════════════╝
```

> El diagrama anterior resume la disposición. Estas son las zonas exactas del `MainEditorLayout` (cada slot con su título):
>
> ![Áreas de la interfaz](doc/img/diagramas/wireframe-areas.svg)
>
> Y así se ve el editor con contenido real — barras, nodos, minimapa e inspector con la sección de color:
>
> ![Wireframe detallado de la interfaz](doc/img/diagramas/wireframe-interfaz.svg)

---

## 🚀 Características Principales

### 🧩 Editor de Nodos Modular

| Propiedad | Opciones |
|-----------|---------|
| **Formas** | `bubble` `fork` `rectangle` `square` `oval` `circle` `pill` `hexagon` `arrow` `star` |
| **Colita de Burbuja** | 4 cualidades anatómicas: Longitud (0-32px), Ancho base (6-30px), Lado cardinal (auto/abajo/arriba/izq/der), Desplazamiento (15-85%), Estilo (recta/curva/pensamiento) |
| **Fondo** | Color sólido · Transparente · Degradado (4 dir.) · Trama SVG (7 patrones) · Imagen de fondo |
| **Tipografía** | Fuente · Tamaño · Negrita · Cursiva · Color · Alineación (para título y cuerpo por separado) |
| **Imagen adjunta** | Posición: arriba · entre · abajo · izquierda · derecha · ajustar · Ancho 60–500px |
| **Bordes** | Grosor 0–8px · Sólido / Discontinuo / Punteado · Color personalizado o automático |
| **Sombras Modulares** | 6 objetos independientes con interruptores `Switch`: Texto, Imagen adjunta, Contorno del nodo, Nube envolvente, Aristas del árbol y Conectores |
| **Tamaño** | Ancho 0–500px · Alto 0–300px · 0 = modo automático |
| **Metadatos** | Progreso 0–100% · Iconos vectoriales · Tags · URL · Nota Markdown enriquecida |

### 🗂️ Gestión del Árbol y Productividad

```
Operaciones sobre el árbol
├── Crear hijo (Tab / Insert)
├── Crear hermano (Enter)
├── Eliminar nodo + subtree (Supr / Backspace)
├── Plegar / Desplegar rama (Espacio)
├── Copiar subtree completo (Ctrl+C)
├── Cortar subtree (Ctrl+X)
├── Pegar como hijo (Ctrl+V)  ← clona con nuevos IDs
├── Drag & Drop para re-parentar (con protección anti-ciclos)
├── Aplicar estilo a hijos / hermanos
└── Historial Undo/Redo (Ctrl+Z/Y) ← 40 estados inmutables
```

### 🎨 Temas y Algoritmos de Layout

**8 Temas Visuales:**
```
  🔵 Clásico Azul     🌈 Arcoíris Vibrante   🌑 Modo Oscuro
  🌲 Bosque Esmeralda  🌅 Atardecer Cálido    ⬜ Minimalista Mono
  📐 Plano Técnico Blueprint  🍯 Panal Creativo
```

**9 Algoritmos de Layout Geométrico:**
```
  Standard (bifurcado)    Balanced-horizontal    Left (solo izquierda)
  Right (solo derecha)    Top (solo arriba)      Bottom (solo abajo)
  Tree-down (árbol)       Radial ●               Circular ○
```

**12 Fondos de Lienzo Interactivos:**
```
  Lienzo Puro     Cuaderno de Puntos    Papel Milimetrado
  Blueprint Téc.  Panal Hexagonal       Malla Triangular
  Rayas Cuaderno  Pizarra Oscura        Cyber Panal
  Malla Neón      Grafito con Rayas     Brisa de Menta
```

---

## 🎬 3 Modos de Presentación Profesionales

FreeMind Map Studio cuenta con tres sistemas de presentación complementarios:

### 1. 🎞️ Modo Presentación Clásica (`PresentationMode.tsx`)
Convierte el mapa mental en una secuencia de diapositivas automáticas sin scrollbars:
- **Fase 1 — Tema Principal:** Título, cuerpo e imagen principal auto-paginados.
- **Fase 2 — Notas del Presentador:** Markdown formateado (~9 líneas por slide con paginación limpia).
- **Fase 3 — Subtemas e Hijos:** Grid de tarjetas interactivas (máximo 6 por diapositiva) con salto directo y tecla `Backspace` para volver.
- **8 Temas Visuales:** los mismos del mapa (Clásico Azul, Arcoíris, Oscuro, Bosque, Atardecer, Minimalista, Blueprint, Panal).

### 2. ✨ Modo Presentación Dinámica (Lienzo Cinematográfico Prezi-Style)
Presentación continua con vuelo de cámara suave sobre el lienzo infinito:
- **Creación Automática con 1 Clic (`1. Seleccionar Nodo`):** Al hacer clic sobre cualquier nodo, se crea al instante un marco perimetral con encuadre de cámara inmediato y se agrega a la tira inferior.
- **Dibujo de Recuadros (`2. Dibujar Recuadro`):** Arrastra libremente un recuadro con indicador de dimensiones en tiempo real (`X × Y`) para agrupar múltiples nodos o regiones.
- **Empezar de Cero:** Limpia el lienzo a 0 diapositivas para diseñar una presentación 100% personalizada.
- **Tira Inferior (Filmstrip):** Navegación visual por chips con el orden de cada marco; en el editor, eliminar un marco con el icono al pasar el cursor.
- **Cero Bloqueo de Puntero:** Capas desacopladas con `pointer-events-none` en los marcos para permitir interacción libre con los nodos.

### 3. 🪐 Modo Presentación Espacial 3D (`ElaboratePresentationSystem.tsx`)
Experiencia tridimensional inmersiva:
- Vista isométrica/espacial con tarjetas 3D flotantes renderizadas con Motion.
- Rotación cinemática de cámara y manipulación en vivo de tarjetas (arrastre, rotación, escala) con compensación angular continua.
- Modal de detalle para inspección profunda de nodos y notas.

---

## 🔗 Conectores Cruzados y Relaciones Libres

- **Gestión Completa de Conectores:** Enlaza libremente cualquier par de nodos independientemente de la jerarquía del árbol.
- **Edición en Vivo:** Haz **doble clic** sobre cualquier conector en el lienzo para abrir `ConnectorModal` en modo edición con todos sus datos precargados.
- **Acceso Directo por Teclado:** Selecciona un conector con un clic y presiona `Supr` o `Backspace` para eliminarlo al instante.
- **Panel Dedicado en Pestaña Mapa:** Al final de la pestaña *Mapa* (`ThemeTab.tsx`), una sección colapsable lista todas las conexiones activas con visualización de color, flechas ($\rightarrow$, $\leftrightarrow$), nombres de origen y destino, etiquetas y botones de edición y borrado rápido.
- **Personalización Total:** Geometrías (`curved`, `bezier`, `straight`, `step`), curvatura ajustable con tirador interactivo, capas (`above`/`below`), estilo de trazo (`solid`, `dashed`, `dotted`), selector de flechas (`end`, `both`, `start`, `none`), color, opacidad y **Sombra Flotante** (presets Suave, Profunda, Glow).

---

## 🎛️ Sistema Modular de Sombras (6 Objetos Independientes)

Cada objeto visual posee su propio interruptor `<Switch>` desacoplado (desactivado por defecto para 0 costo de GPU):
1. **Texto del Nodo (`textShadow`):** Presets Suave, Media, Fuerte y Glow neón en `ContentTab.tsx`.
2. **Imagen Adjunta (`imageShadow`):** Sombra envolvente con `filter: drop-shadow(...)` contorneando siluetas transparentes PNG.
3. **Contorno del Nodo (`nodeShadow`):** Doble motor inteligente (`box-shadow` en formas estándar y `filter: drop-shadow` en polígonos SVG como hexágonos y estrellas).
4. **Nubes Envolventes (`cloudShadow`):** Efecto "Isla Conceptual" flotante proyectado con una capa de silueta sólida `<path>` debajo del tinte translúcido.
5. **Aristas del Árbol (`edgeShadow`):** Sistema dual con control Global en el mapa (`ThemeTab.tsx`) y Local en el nodo (`FormatTab.tsx`), con resplandor neón multicolor y propagación a hijos/hermanos.
6. **Conectores Libres (`Connector.shadow`):** Sombra flotante y resplandor neón en curvas, flechas y badges de relación.

---

## 💬 Anatomía de la Colita de Bocadillo (`NodeBubbleTail`)

Evolución de la forma `bubble` a un sistema anatómico vectorial totalmente configurable:
- **Tamaño:** Longitud (`tailLength`) de 0 a 32px (0 = sin colita / tarjeta redondeada limpia; presets: Corta 6px, Media 12px, Larga 20px) y ancho de base (`tailWidth`).
- **Orientación Cardinal:** Selector de salida: `Auto (Padre)`, `↓ Abajo`, `↑ Arriba`, `← Izq`, `→ Der`.
- **Desplazamiento en el Borde:** Posición porcentual (`15%` a `85%`) con presets Inicio (20%), Centro (50%), Fin (80%).
- **Estilo Anatómico:** `▲ Recta` (diálogo clásico), `~ Curva` (dinámica estilo cómic) y `○ Nube` (3 burbujas decrecientes de pensamiento).
- **Sinergia con Sombras:** Hereda idéntico filtro de sombra del nodo si `nodeShadow` está activo.

---

## ☁️ Nubes de Agrupación Visual

- Agrupación visual sobre cualquier nodo y todos sus descendientes con 8 formas geométricas (`cloud-scallop`, `arc`, `rectangle`, `round-rectangle`, `star`, `bubble`, `hexagon`, `oval`).
- Rellenos sólidos, degradados, tramas y colores translúcidos con opacidad configurable.
- Sombra envolvente de alta definición con slider de opacidad dedicado.

## 🔍 Búsqueda y Filtrado Avanzado con Spotlight

Filtros reactivos en tiempo real (`Ctrl+F`):
- Búsqueda textual integral (**título, cuerpo/subtexto, notas Markdown y #etiquetas**).
- Filtrado por etiquetas exactas o multi-tag con lógica booleana (`AND` / `OR`).
- Progreso multinivel: `Sin Iniciar (0%)`, `En Curso (1-99%)`, `Completado (100%)` o umbrales (`≥ 25%`, `≥ 50%`, `≥ 75%`).
- Filtros de contenido: nodos con notas (`📝`), enlaces (`🔗`), imágenes (`🖼️`), nubes (`☁️`) o iconos (`⭐`).
- Filtros por fecha: creados o editados hoy, en los últimos 7 días o en el último mes.
- Modo **Árbol Contextual**: mantiene visible la ruta de ramas padre hasta la raíz.
- **Efecto Spotlight en el lienzo**: atenuación automática al 20% de opacidad para nodos y aristas no coincidentes.

## 📤 Exportar e Importar

FreeMind Map Studio cuenta con una suite integral de exportación multipropósito que cubre desde entregables editoriales e imágenes en alta resolución hasta presentaciones de oficina, esquemas jerárquicos y compatibilidad con software de escritorio:

| Formato / Módulo | Descripción y Capacidades |
|------------------|---------------------------|
| **PDF Vectorial (`.pdf`)** | Documentos de calidad imprenta sin rasterización vía `jsPDF`. Soporta **descarga directa de 1 hoja** autoajustada o **mosaico multipágina (2×1, 2×2, 3×2, 3×3)** con marcas de corte en escuadra (L) y franjas de solapamiento de 15 mm para murales gigantes en A4, A3, Carta u Oficio. |
| **Imágenes HD (`.png`, `.jpg`, `.svg`)** | Renderizado de alta fidelidad en resoluciones **1x (Web), 2x (Retina) y 4x (Ultra HD)**. Incluye opción de fondo transparente o temático y botón para **copiar directamente al portapapeles** del sistema operativo. |
| **Diapositivas (`.odp`, `.pptx`, `.webm`)** | Conversor automático de mapas a presentaciones de diapositivas con diseño de **tarjetas 2×3**:<br>• **LibreOffice Impress ODF (`.odp`)**: Estándar OASIS ODF 1.3 con soporte de temas y tipografía desacoplada.<br>• **PowerPoint (`.pptx`)**: Formato nativo en pantalla panorámica 16:9 Widescreen (13.333" × 7.5") con márgenes simétricos de 0.8".<br>• **Video cinemático (`.webm`)**: Grabación fluida a 30 FPS en 1080p o 720p sin audio para demos y video-tours. |
| **Esquemas (`.md`, `.opml`)** | Exportación de estructura jerárquica a **Markdown** (encabezados `#` o listas `-`) y **OPML 2.0** para integración con herramientas de outliner (OmniOutliner, Workflowy, MindNode). |
| **Freeplane XML (`.mm`)** | Compatibilidad bidireccional total con Freeplane 1.x / FreeMind (nodos, colores, notas, enlaces, iconos, conectores y nubes). |
| **HTML Autónomo (`.html`)** | Página web interactiva single-file portable — **sin dependencias externas ni conexión a internet** (incluye visor completo, minimapa, búsqueda y botón "Imprimir / PDF"). |
| **Respaldo JSON (`.json`)** | Copia de seguridad integral del estado interno del mapa para restauración exacta. |

---

## 🏗️ Estructura del Proyecto (Atomic Design + Zustand)

El proyecto implementa estrictamente **Atomic Design**, separando componentes por nivel de complejidad y responsabilidad única:

```
freemind-map-studio/
│
├── 📄 index.html                      # Punto de entrada HTML
├── 📦 package.json                    # React 19, TypeScript 5.8, Vite 6, Tailwind 4, Zustand 5
├── ⚙️ vite.config.ts                  # Configuración de Vite y Vitest
├── 🔷 tsconfig.json                   # TypeScript estricto sin errores
│
├── 📂 src/
│   ├── 🎯 App.tsx                     # Orquestador — consume store y envuelve en ErrorBoundary
│   ├── 🎨 index.css                   # Estilos globales + Tailwind v4
│   ├── ⚛️ main.tsx                    # ReactDOM.createRoot
│   │
│   ├── 📂 types/
│   │   └── 🔷 mindmap.ts              # Tipos TypeScript centralizados (MindMap, MindNode, SlideFrame...)
│   │
│   ├── 📂 hooks/                      # LÓGICA DE NEGOCIO Y ESTADO GLOBAL
│   │   ├── 🧠 useMindMapStore.ts      # Store Zustand — CRUD, historial inmutable, portapapeles, persistencia
│   │   ├── 🔍 useSearchFilter.ts      # Filtro reactivo en tiempo real
│   │   └── ⌨️ useKeyboardShortcuts.ts # Atajos globales de teclado desacoplados
│   │
│   ├── 📂 components/
│   │   │
│   │   │  ── TEMPLATES (Estructura de Pantalla) ──
│   │   ├── 📂 templates/
│   │   │   ├── MainEditorLayout.tsx   # Template del editor: MenuBar, ToolBar, Canvas, Paneles, Modales
│   │   │   └── 📂 __tests__/          # Pruebas de integración del template
│   │   │
│   │   │  ── ÁTOMOS (Componentes Primitivos Reutilizables) ──
│   │   ├── 📂 atoms/
│   │   │   ├── Badge.tsx              # Insignia para tags, conteos y estados
│   │   │   ├── Button.tsx             # Botón configurable (primary, secondary, danger, etc.)
│   │   │   ├── IconButton.tsx         # Botón compacto para iconos con tooltip
│   │   │   ├── Input.tsx              # Input de texto accesible y estilizado
│   │   │   ├── ModalBackdrop.tsx      # Fondo translúcido común para todos los modales
│   │   │   ├── ErrorBoundary.tsx      # Captura de errores en cascada para evitar pantallas blancas
│   │   │   ├── CollapsibleSection.tsx # Acordeón colapsable
│   │   │   ├── ColorPicker.tsx        # Selector de color con paletas y entrada hexadecimal
│   │   │   ├── SliderInput.tsx        # Control deslizante numérico sincronizado
│   │   │   ├── Switch.tsx             # Interruptor iOS-style ON/OFF con etiqueta y accesibilidad
│   │   │   ├── ToggleButton.tsx       # Botón conmutable con icono
│   │   │   ├── ToggleButtonGroup.tsx  # Grupo de botones de opción única
│   │   │   └── 📂 __tests__/          # Pruebas unitarias de átomos
│   │   │
│   │   │  ── MOLÉCULAS (Combinaciones Funcionales de Átomos) ──
│   │   ├── 📂 molecules/
│   │   │   ├── ModalHeader.tsx        # Encabezado estandarizado para modales con icono y cierre
│   │   │   ├── SearchInput.tsx        # Campo de búsqueda con icono y botón de limpieza
│   │   │   ├── HistoryControls.tsx    # Controles de Deshacer / Rehacer con atajos visibles
│   │   │   ├── ZoomControls.tsx       # Controles unificados de zoom (+, -, 100%, encuadrar)
│   │   │   ├── FontFormatToolbar.tsx  # Barra de tipografía (negrita, cursiva, fuente, tamaño, color)
│   │   │   ├── ShapeSelector.tsx      # Selector visual de las 10 formas de nodo
│   │   │   ├── TagManager.tsx         # Gestor de etiquetas con chips interactivos
│   │   │   └── 📂 node/               # Sub-moléculas especializadas de NodeComponent
│   │   │       ├── NodeBackgroundRenderer.tsx # Formas SVG (hexágonos, estrellas, colas de burbuja)
│   │   │       ├── NodeHeaderRow.tsx          # Fila de título, cuerpo editable e iconos
│   │   │       ├── NodeBadgesBar.tsx          # Badges de tags, notas, links y progreso
│   │   │       └── NodeActionButtons.tsx      # Botones de agregar hijo (+) y plegar rama
│   │   │
│   │   │  ── ORGANISMOS (Secciones Complejas de la Interfaz) ──
│   │   ├── 📂 organisms/
│   │   │   ├── 📂 canvas/
│   │   │   │   ├── CanvasBackgroundLayer.tsx  # Renderizado de los 12 fondos de lienzo
│   │   │   │   ├── CanvasDrawingOverlay.tsx   # Marcos de diapositivas y dibujo de áreas
│   │   │   │   ├── CanvasPresentationHUD.tsx  # Barra flotante de control de presentaciones dinámicas
│   │   │   │   └── CanvasContextMenu.tsx      # Menú contextual al hacer clic derecho
│   │   │   ├── 📂 toolpanel/                  # Pestañas del Inspector
│   │   │   │   ├── ContentTab.tsx             # Edición de título, cuerpo y tipografía
│   │   │   │   ├── FormatTab.tsx              # Formas, bordes, fondos, imágenes y aristas
│   │   │   │   ├── NotesTab.tsx               # Editor Markdown, hipervínculos y barra de progreso
│   │   │   │   ├── IconsTab.tsx               # Selector de iconos temáticos
│   │   │   │   ├── CloudsTab.tsx              # Configuración de nubes de agrupación
│   │   │   │   └── ThemeTab.tsx               # Selección global de temas, layouts y fondos
│   │   │   └── 📂 presentation/
│   │   │       ├── ElaboratePresentationSystem.tsx # Presentación espacial 3D
│   │   │       ├── SpatialSlideCardComponent.tsx   # Tarjetas 3D flotantes con transformaciones
│   │   │       └── SlideDetailModal.tsx            # Modal de detalle de diapositiva
│   │   │
│   │   │  ── COMPONENTES PRINCIPALES ──
│   │   ├── MenuBar.tsx                # Barra superior de menús desplegables
│   │   ├── ToolBar.tsx                # Barra de herramientas rápidas
│   │   ├── FilterBar.tsx              # Barra colapsable de filtrado y búsqueda
│   │   ├── MindMapCanvas.tsx          # Lienzo infinito orquestador de capas
│   │   ├── NodeComponent.tsx          # Renderizador de nodo modularizado
│   │   ├── ToolPanel.tsx              # Contenedor del inspector de 6 pestañas
│   │   ├── PresentationMode.tsx       # Modo presentación clásica
│   │   ├── OutlineView.tsx            # Vista en árbol jerárquico tipo esquema
│   │   ├── MiniMap.tsx                # Minimapa radar flotante con ZoomControls integrados
│   │   └── StatusBar.tsx              # Barra de estado inferior con métricas en tiempo real
│   │
│   ├── 📂 Modals/                     # MODALES ESTANDARIZADOS (con ModalBackdrop + ModalHeader)
│   │   ├── CommandPaletteModal.tsx    # Paleta de comandos spotlight (Ctrl+K) y buscador universal de nodos
│   │   ├── HistoryTimelineModal.tsx   # Línea de tiempo interactiva del historial (40 niveles de undo/redo)
│   │   ├── PdfExportModal.tsx         # Exportación a PDF vectorial profesional (póster, mosaico mural y 1 hoja)
│   │   ├── ImageExportModal.tsx       # Exportación de imágenes HD (PNG/JPG/SVG) y esquemas (Markdown/OPML)
│   │   ├── PresentationExportModal.tsx # Exportación de diapositivas (ODF, PPTX panorámico y Video WebM)
│   │   ├── ExportImportModal.tsx      # Exportación a formatos base e importación .mm/.json
│   │   ├── ShortcutsModal.tsx         # Guía de atajos de teclado
│   │   ├── TemplatesModal.tsx         # Galería con +20 plantillas profesionales
│   │   ├── SavedMapsModal.tsx         # Gestor de mapas guardados en localStorage
│   │   ├── ConnectorModal.tsx         # Asistente de conectores cruzados
│   │   └── IconPackModal.tsx          # Catálogo de iconos vectoriales
│   │
│   └── 📂 utils/                      # UTILIDADES PURAS Y ALGORITMOS
│       ├── layoutEngine.ts            # Motor matemático de layout (9 algoritmos)
│       ├── historyDiff.ts             # Analizador semántico de diferencias del historial y formateador
│       ├── pdfExporter.ts             # Motor de renderizado vectorial SVG/PDF con directivas @page y jsPDF
│       ├── imageExporter.ts           # Motor de exportación a PNG/JPG/SVG en 1x/2x/4x y portapapeles
│       ├── presentationOdpExporter.ts # Generador ODF 1.3 (.odp) con tarjetas 2×3 para LibreOffice Impress
│       ├── presentationPptxExporter.ts# Generador PowerPoint (.pptx) en relación 16:9 con tarjetas 2×3
│       ├── presentationVideoRecorder.ts# Grabador cinemático de canvas a video WebM a 30 FPS
│       ├── outlineExporter.ts         # Generador de esquemas jerárquicos OPML 2.0 y Markdown
│       ├── themes.ts                  # Definición de 8 temas y 12 fondos de lienzo
│       ├── markdownRenderer.tsx       # Parser Markdown propio sin dependencias
│       ├── connectorUtils.ts          # Cálculo geométrico de curvas Bézier y filtros de sombra
│       ├── bubbleTailUtils.ts         # Motor geométrico de colita de burbuja (4 dimensiones)
│       ├── cloudUtils.ts              # Motor de silueta y sombras para nubes envolventes
│       ├── edgeUtils.ts               # Motor de sombras de aristas (dual global/local y neón)
│       ├── borderPathUtils.ts         # Geometría SVG avanzada y trazados perimetrales
│       ├── freeplaneConverter.ts      # Importador y exportador nativo de XML .mm
│       ├── htmlExporter.ts            # Generador de archivo HTML autónomo portable
│       ├── storage.ts                 # Adaptador de almacenamiento en localStorage
│       ├── sampleMaps.ts              # Mapa tutorial de bienvenida y mapas base
│       ├── additionalTemplates.ts     # Catálogo temático de plantillas
│       ├── templateIllustrations.ts   # Ilustraciones vectoriales de vista previa
│       ├── iconMap.tsx                # Mapeo de identificadores a iconos
│       ├── vectorIconPack.tsx         # Paquete de iconos vectoriales premium (520+)
│       └── 📂 __tests__/              # 62 suites de pruebas unitarias y de integración (407 tests)
│
├── 📂 doc/                            # DOCUMENTACIÓN
│   ├── MANUAL_DE_USUARIO.md           # Manual de usuario completo paso a paso (todas las funciones y atajos)
│   ├── PROJECT_ARCHITECTURE.md        # Arquitectura v4.0 verificada contra código + cookbook + guía GitHub
│   ├── DESIGN.md                      # Sistema de diseño verificado (tokens, componentes, reglas)
│   ├── INTERFACE_SPEC.md              # Especificación de interfaz
│   ├── FEATURE_TREE.md                # Árbol de características (funcional + por interfaz)
│   ├── MEASURES.md                    # Hoja de medidas de la interfaz (áreas grandes)
│   ├── CHANGELOG.md                   # Historial de cambios
│   └── 📂 img/                        # Diagramas SVG (áreas, wireframe, layouts) y capturas
```

---

## ⌨️ Atajos de Teclado Principales

### Edición del Mapa

| Atajo | Acción |
|-------|--------|
| `Tab` / `Insert` | Crear nodo **hijo** |
| `Enter` | Crear nodo **hermano** |
| `F2` / Doble clic | Editar texto inline |
| `Espacio` | Plegar / Desplegar rama |
| `Supr` / `Backspace` | Eliminar nodo + sub-árbol |
| `↑` `↓` `←` `→` | Navegar entre nodos adyacentes |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | Copiar / Cortar / Pegar sub-árbol |
| `Ctrl+Z` / `Ctrl+Y` | Deshacer / Rehacer (40 niveles inmutables) |
| `Doble clic en conector` | Abrir editor modal de conector |
| `Supr / Backspace en conector` | Eliminar conector libre seleccionado |
| `Escape` | Seleccionar nodo raíz / Cerrar modales |

### Vistas y Navegación

| Atajo | Acción |
|-------|--------|
| `Ctrl+K` / `⌘K` | Abrir **paleta de comandos rápida** y buscador de nodos |
| `Ctrl+F` | Abrir / Cerrar barra de búsqueda y filtrado |
| `Alt+O` | Abrir / Cerrar vista de Esquema (`OutlineView`) |
| `Alt+P` | Abrir / Cerrar panel de propiedades (`ToolPanel`) |
| `F5` | Alternar modo presentación (reabre el último modo usado) |

### Modos de Presentación

| Tecla | Acción |
|-------|--------|
| `→` / `Espacio` | Siguiente diapositiva |
| `←` | Diapositiva anterior |
| `Backspace` | Volver al origen del salto entre tarjetas |
| `E` | Alternar entre modo reproducción y edición de marcos |
| `Esc` | Salir del modo presentación |

---

## 🏃 Inicio Rápido y Comandos

### Requisitos

- **Node.js** 18+ o **Bun**
- **pnpm** (recomendado), **npm** o **yarn**

### Instalación y Desarrollo

```bash
# 1. Clonar el repositorio
git clone https://github.com/cnodfcuellar/FreeMind-Map-Studio.git
cd FreeMind-Map-Studio

# 2. Instalar dependencias
pnpm install

# 3. Iniciar servidor de desarrollo con Vite
pnpm dev
```

La aplicación estará disponible en **http://localhost:3000** (puerto fijado en `package.json`).

### Verificación y Pruebas Automatizadas

```bash
# Comprobación de tipos estricta con TypeScript
pnpm lint          # ejecuta tsc --noEmit

# Suite de pruebas unitarias con Vitest (131 tests / 29 archivos)
pnpm test          # ejecuta vitest run (en Windows, si se cuelga: pnpm vitest run --pool=forks)

# Compilación optimizada para producción
pnpm build

# Vista previa local del empaquetado de producción
pnpm preview
```

---

## 💾 Privacidad y Persistencia de Datos

Todos los datos se guardan estrictamente en el `localStorage` de tu navegador:

```
localStorage
├── freemind_current_map_v1         ← Mapa activo en edición (auto-guardado continuo)
├── freemind_saved_maps_index_v1    ← Índice de mapas guardados en la galería local
└── freemind_map_{id}               ← Contenido JSON íntegro de cada mapa individual
```

- **Sin servidores intermedios:** Tu información nunca sale de tu equipo.
- **Sin cuentas requeridas:** Acceso inmediato sin necesidad de registro ni telemetría.
- **100% Portable:** El archivo `.html` exportado incluye el visor interactivo completo y puede abrirse en cualquier dispositivo sin conexión.

---

## 📚 Documentación Técnica Detallada

- [`doc/PROJECT_ARCHITECTURE.md`](doc/PROJECT_ARCHITECTURE.md): arquitectura v4.0 verificada contra el código, cookbook de extensión y guía de qué subir a GitHub.
- [`doc/DESIGN.md`](doc/DESIGN.md): sistema de diseño verificado (tokens, componentes, reglas para futuras implementaciones).
- [`doc/INTERFACE_SPEC.md`](doc/INTERFACE_SPEC.md): especificación de la interfaz.
- [`doc/FEATURE_TREE.md`](doc/FEATURE_TREE.md): árbol de características del producto (uno funcional y otro por superficie de interfaz).
- [`doc/MEASURES.md`](doc/MEASURES.md): hoja de medidas de la interfaz (áreas grandes: barras, paneles, lienzo, controles flotantes).
- [`doc/CHANGELOG.md`](doc/CHANGELOG.md): historial de cambios.

---

## 🤝 Contribuir

Las contribuciones son bienvenidas:

1. Haz un Fork del repositorio.
2. Crea una rama para tu funcionalidad (`git checkout -b feature/nueva-mejora`).
3. Confirma tus cambios (`git commit -m 'feat: agrega nueva mejora'`).
4. Sube la rama (`git push origin feature/nueva-mejora`).
5. Abre un **Pull Request**.

---

<div align="center">

**FreeMind Map Studio** — Diseñado con ❤️ para la productividad y el pensamiento visual.

*100% Offline. Sin suscripciones. Potencia creativa total.*

</div>
