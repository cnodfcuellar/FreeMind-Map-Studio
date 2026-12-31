# 🌳 Árbol de Características — FreeMind Map Studio

> **Actualizado**: 2026-12-30 · **Estado**: verificado contra el código real de `src/` (**Fases 0–5.2 / v3.2**).
> Un *feature tree* es la descomposición jerárquica completa de todo lo que el producto ofrece: raíz = producto, primer nivel = módulos, hojas = capacidades atómicas y controles verificables.

Este documento recoge **2 árboles complementarios**:

| Árbol | Eje | Sirve para |
|---|---|---|
| **§1 Funcional** | Qué hace el producto (dominio y catálogo completo de opciones) | Requisitos, roadmap, alcance, onboarding |
| **§2 Por interfaz** | Cada superficie real y **cada control con qué botón y qué hace** | Wireframes, QA por control, pruebas de UI |

---

## 1. Árbol funcional (por capacidades y catálogo real)

```
FreeMind Map Studio (editor de mapas mentales 100% offline)
│
├── 🗂 Edición de nodos e historial
│   ├── CRUD: hijo (Tab/Insert), hermano (Enter), borrar nodo/rama (Supr, veto en raíz; borrado masivo si ≥2)
│   ├── Selección múltiple (v3.1): Ctrl/Cmd+clic, Shift+clic (rango de hermanos), Ctrl+A (todo),
│   │   caja marquee (Shift+arrastre o Modo Selección con botón cruz `Crosshair` y menú contextual) y barra flotante superior (`top-3`, 1 snapshot de undo)
│   ├── Unir y Dividir (v3.1): Unir nodos (\n, espacio o ", " preservando hijos y conectores anti-ciclo),
│   │   Dividir en cursor (Alt+S en edición inline) y Dividir multilínea en hijos
│   ├── Ordenar hijos (v3.1): alfabético español (numeric), progreso (0–100%) o fecha (asc/desc, opcional recursivo)
│   ├── Layouts híbridos por rama (v3.2): motor recursivo de 2 pasadas (`ChildLayoutSelector` Opción B, unificado entre `Mapa` global y `Estilos` por rama + `CHILD_NODES_LAYOUT` en `.mm`):
│   │   ├── 8 direcciones (4×2): Izquierda (left) · Derecha (right) · Ambos ↔ (both) · Ambos ↕ (both-vertical) ·
│   │   │   Arriba ↑ (up) · Abajo ↓ (down) · Árbol ↑ (tree-up) · Árbol ↓ (tree-down)
│   │   ├── 3 alineaciones del padre (ocultas en Árbol ↑/↓): Inicio (start) · Centro (center) · Fin (end)
│   │   ├── 2 densidades (filas / columnas; solo en left, right, up, down): Simple (1×) · Doble (2×)
│   │   └── Herencia y reset: Hereda / [↶ Heredar] (por rama) · [Restablecer todo el árbol y ramas (N)] (global)
│   ├── Nodos Resumen (v3.2): llave SVG (`{`, `[`, `|`) agrupando hermanos seleccionados en un nodo conclusión
│   ├── Numeración jerárquica automática (v3.2): Decimal (`1.2.3`), Romana (`I.II`) y Letras (`A.B`) global o por rama sin mutar `node.text` (Lienzo y Esquema)
│   ├── Nodos flotantes libres (v3.2): `Ctrl/Cmd+Clic` en fondo vacío, arrastre libre sin huecos en el árbol y reincorporación por drag-and-drop
│   ├── Reordenar: arrastrar y soltar para reparentar (guarda anti-ciclo isDescendant)
│   ├── Portapapeles inteligente (clonado con IDs nuevos):
│   │   ├── Copiar Rama (Ctrl+C) / Cortar Rama (Ctrl+X)
│   │   ├── Copiar solo Nodo / Cortar solo Nodo (sin hijos)
│   │   └── Pegar como Hijo (Ctrl+V) / Pegar como Hermano
│   ├── Portapapeles de formato (v3.1): Copiar formato (Alt+Shift+C) / Pegar formato (Alt+Shift+V) sobre 1 o N nodos
│   ├── Plegado: fold/unfold por nodo (Espacio), progresivo +1/−1 por nivel, Siempre desplegado (pin verde)
│   │   y Desplegar Todo / Plegar Todo (respetando alwaysUnfolded)
│   ├── Edición inline de texto (F2 / doble clic) con sincronización en OutlineView
│   └── Historial inmutable: 64 pasos (Ctrl+Z / Ctrl+Y) + línea de tiempo visual (Ctrl+Shift+H)
│
├── 📝 Contenido rico y recursos 100% offline (con origen GitHub y licencia)
│   ├── Cuerpo / Subtexto: tipografía, tamaño (9–24px), negrita, cursiva, alineación, color, visibilidad (hideBody)
│   ├── Notas Markdown (note): editor con 9 botones de toolbar (Negrita, Cursiva, H1, H2, Lista con viñetas, Lista numerada, Casilla, Código en línea, Cita), 3 vistas (Solo editor / Vista dividida / Solo vista previa) y modo Tooltip vs Inline (showNoteInline)
│   ├── Enlaces web (link): https://, mailto:, #node-id + badge clicable y toggle hideLink
│   ├── Etiquetas semánticas (#tags) + filtro acumulado AND/OR + toggle hideTags
│   ├── Progreso de tareas (0–100%, step 5) con indicador cromático y toggle hideProgress
│   │
│   ├── 🔤 18 Tipografías libres offline (subconjunto latin .woff2, SIL OFL 1.1 / Apache 2.0)
│   │   ├── Selector rápido FontFamilySelector (desplegable con portal fixed sin recorte)
│   │   ├── Ventana Catálogo de Tipografías (FontGalleryModal): vista previa editable, negrita, 12–30px,
│   │   │   Título/Cuerpo, alcance Solo nodo / Rama (1 paso de undo), buscador, 7 pestañas y enlace GitHub
│   │   ├── Modernas / Adobe (3): Plus Jakarta Sans · Source Sans 3 · Source Serif 4
│   │   ├── Código / Consolas (4): Source Code Pro · JetBrains Mono · Inconsolata · IBM Plex Mono
│   │   ├── Clásicas / Máquina (2): Tinos · Special Elite
│   │   ├── Cómic / Cursiva (4): Comic Neue · Bangers · Dancing Script · Caveat
│   │   ├── Gótica (2): UnifrakturMaguntia · Pirata One
│   │   └── LED / Reloj LCD (3): Orbitron · VT323 · DSEG14 Classic
│   │
│   ├── 🖼 Hasta 4 Imágenes por nodo (ranuras 1/4–4/4, retrocompatible con imageUrl)
│   │   ├── Fuentes: URL, archivo local (FileReader DataURL) o Galería Vectorial interna
│   │   ├── Gestión: reordenar (←/→), reemplazar, eliminar por ranura, visibilidad local/global (hideImage)
│   │   ├── Modos: Agrupado (Presets) vs Por ranura (8 pos. con tamaño 28–240px y rotación -45°..+45°)
│   │   ├── 12 Presets rápidos (grilla 4×3; todos salvo Stickers restablecen rotación a 0°):
│   │   │   ├── Agrupados (9): Fila · Columna · 2×2 · Hero · Bento · Pila (badges) · Collage (polaroids) ·
│   │   │   │                  Abanico (arco inclinado) · Arco (puente visual a 0°)
│   │   │   └── Por ranura (3): Lados (izq./der. 0°) · Cruz (↑→↓← 0°) · Stickers (4 esquinas inclinadas)
│   │   ├── Brújula 3×3 de 8 posiciones: ↖ Sup-Izq · ↑ Arriba · ↗ Sup-Der · ← Izq. · → Der. ·
│   │   │                                 ↙ Inf-Izq · ↓ Abajo · ↘ Inf-Der (badges #1–#4 en ocupadas)
│   │   └── Opciones legacy en modo Agrupado: Entre texto (between) · Ajustar (fit) · Fondo (background)
│   │
│   ├── 🎨 Galería Vectorial interna (297 SVGs 100% offline, VectorGalleryModal)
│   │   ├── Temáticas (34) · Bocetos (10) · Personajes (6) → FreeMind Map Studio (Interno · MIT)
│   │   ├── Marcas (48) → pheralb/svgl · MIT
│   │   ├── Videojuegos / RPG (48) → nagoshiashumari/Rpg-Awesome · BSD-2-Clause / CC BY 3.0
│   │   ├── Doodles (151) → MariaLetta/mega-doodles-pack · CC BY-SA 4.0
│   │   ├── Tinte de acento en vivo (8 colores oficiales en bocetos, personajes y RPG Awesome)
│   │   └── Barra contextual Nodo actual: X/4 (Añadir a #(X+1) / Reemplazar #(idx)) + enlaces GitHub/licencia
│   │
│   └── 😀 Iconoteca vectorial (369 iconos · lucide-icons/lucide · ISC)
│       ├── 12 categorías (Prioridad & Estados · Negocios & Finanzas · Tecnología & Código · Comunicación & Redes · Diseño & Multimedia · Educación & Ciencia · Navegación & Lugares · Documentos & Archivos · Naturaleza & Clima · Herramientas & Seguridad · Salud, Deportes & Vida · Símbolos & Emociones)
│       ├── 8 quick tags (Prioridad · Check · Alerta · Estrella · Usuario · Flecha · Dinero · Archivo) + buscador
│       ├── Tinte ColorPicker (16 presets: #ffffff, #dbeafe, #dcfce7, #fef08a, #ffedd5, #fee2e2, #f3e8ff, #f1f5f9, #0f172a, #2563eb, #16a34a, #d97706, #ea580c, #dc2626, #7c3aed, #db2777) + Reset + tamaño (10–36px)
│       └── Propagación a Hijos / Hermanos + enlace directo al repositorio oficial y licencia ISC
│
├── 🎨 Formas, fondos, tramas, bordes, aristas, nubes y sombras
│   │
│   ├── 10 Formas geométricas de nodo (con cualidades modulares)
│   │   ├── Burbuja (bubble): colita NodeBubbleTail (longitud 0–32px, ancho 6–30px, 5 lados, offset 15–85%, recta/curva/pensamiento)
│   │   ├── Horquilla (fork): presets (⊔ Clásica · ╰ Orgánica · ─ Plana), ganchos (Ambos · Padre · Hijos · Ninguno), altura (2–24px), esquina (Recta 90° · Redonda · 45° Bisel)
│   │   ├── Rectángulo (rectangle): 4 tipos de esquina (Recta · Redonda · Bisel · Cóncava), radio/bisel (0–32px), 4 esquinas individuales (topLeft · topRight · bottomRight · bottomLeft)
│   │   ├── Cuadrado (square): orientación (Cuadrado 0° · Rombo 45°) + mismas 4 esquinas y radio/bisel + texto horizontal
│   │   ├── Óvalo (oval): presets (Horiz. 0° · Inclinado 15° · Vertical 90°), proporción ovalRatio (Clásico 3:2 · Esbelto 2:1 · Cápsula 3:1), rotación (-180°..+180°) y texto horizontal
│   │   ├── Círculo (circle) · Cápsula (pill) · Hexágono (hexagon)
│   │   ├── Flecha (arrow): dirección, auto-orientar, bidireccional, estilo de cola y proporción de punta
│   │   └── Estrella (star)
│   │
│   ├── 5 Modos de fondo (compartidos entre Nodos y Nubes)
│   │   ├── 1. Sólido (color base + paleta de 16 presets + Auto)
│   │   ├── 2. Degradado (color 1, color 2 y 4 direcciones: Horizontal, Vertical, Diagonal, Radial)
│   │   ├── 3. Trama — 8 patrones vectoriales SVG reales (teselación SvgPatternDef):
│   │   │      Puntos · Líneas · Rayas · Cuadros · Isométrico (Triángulos) · Rombos · Panal (Hexágonos) · Cruces
│   │   │      (con color base, color de trazo, tamaño 8–40px y opacidad 10–100%)
│   │   ├── 4. Imagen de fondo (URL / DataURL local, modo cover/contain/tile/fit y opacidad)
│   │   └── 5. Transparente
│   │
│   ├── 6 Estilos de borde y línea (compartidos entre Nodos, Nubes y Aristas globales)
│   │   ├── Sólido (solid)
│   │   ├── Guiones (dashed): largo de guión + espacio
│   │   ├── Puntos (dotted): forma (Círculo / Cuadrado / Rombo) + separación
│   │   ├── Doble (double): separación + 2.º color independiente (borde interior/exterior y arista secundaria)
│   │   ├── Zigzag (zigzag): trazado perimetral real con altura y frecuencia
│   │   └── Ondulado (wavy): trazado perimetral real con altura y ancho de onda
│   │
│   ├── Aristas (ramas padre → hijo)
│   │   ├── 7 Formas: Curva (bezier) · Recta (linear) · Escuadra (sharp) · Horiz. (horizontal) ·
│   │   │             Corchete 45° (bracket) · Corch. 90° (bracket-square) · Oculta (hidden) — todas en Árbol ↓
│   │   ├── 4 Perfiles de grosor (Ribbon): Uniforme (═) · Cónica (◣) · Huso (◆) · Reloj (⧖)
│   │   ├── 6 Estilos de línea + Grosor de la Arista (1–8px, paso 0.5):
│   │   │   ├── Sólido (solid)
│   │   │   ├── Guiones (dashed): Largo de guión · Espacio
│   │   │   ├── Puntos (dotted): Forma (Esfera/Cuadrado/Rombo) · Separación
│   │   │   ├── Doble (double): Separación entre líneas · Color de la segunda línea (bicolor)
│   │   │   ├── Zigzag (zigzag): Altura picos · Frecuencia
│   │   │   └── Ondulado (wavy): Altura ondas · Ancho onda
│   │   └── Color: uniforme, por nodo, Multicolor por rama o Randomizar
│   │
│   ├── 6 Sombras independientes (Switch ON/OFF + presets + desenfoque + desplazamiento Y + color)
│   │   ├── #1 Texto: Suave · Media · Fuerte · Glow + sub-switch propagar al cuerpo
│   │   ├── #2 Imagen adjunta: Suave · Media · 3D · Glow (drop-shadow perimetral)
│   │   ├── #3 Contorno de nodo: Suave · Media · 3D · Glow (box-shadow + SVG drop-shadow)
│   │   ├── #4 Nube de territorio: Suave · Isla · Profunda · Glow + opacidad (silueta sólida subyacente)
│   │   ├── #5 Aristas (global y local): Suave · 3D · Glow
│   │   └── #6 Conectores libres: Suave · Profunda · Glow
│   │
│   ├── Nubes de territorio (sobre nodo + descendientes)
│   │   ├── 6 Formas: Nube (Caja/Hull, Clásica/Orgánica/Suave, ↺ Variar seed, arco y esponjosidad) ·
│   │   │             Rectángulo · Burbuja · Óvalo · Hexágono · Estrella
│   │   └── Márgenes (-50..200px), 5 modos de relleno (8 tramas), 6 estilos de borde y sombra #4
│   │
│   ├── Conectores libres transversales (relaciones cruzadas)
│   │   └── 4 formas (curved / bezier / straight / step), curvatura (-200..200), capa (above/below),
│   │       opacidad (10–100%), 3 estilos de línea, etiqueta, sombra #6, doble clic editar y Supr borrar
│   │
│   └── Propagación en lote: Aplicar Estilo a Hijos (DFS) / Hermanos · Copiar Iconos a Hijos / Hermanos
│
├── 🗺 Lienzo, búsqueda y organización
│   ├── Layouts polares y motor híbrido de 2 pasadas (layoutEngine.ts + hybridLayout.ts):
│   │   ├── Modos especiales polares:
│   │   │   ├── Radial ● (radial): reparto angular uniforme por hermanos, radio base ≥ 190 px, respiro 8% entre sectores
│   │   │   └── Circular ○ (circular): anillos concéntricos, radio base ≥ 280 px, paso fijo ≥ 220 px, reparto proporcional al peso de hojas
│   │   ├── 8 direcciones (ChildLayoutSelector 4×2):
│   │   │   Izquierda (left) · Derecha (right) · Ambos ↔ (both) · Ambos ↕ (both-vertical) ·
│   │   │   Arriba ↑ (up) · Abajo ↓ (down) · Árbol ↑ (tree-up) · Árbol ↓ (tree-down)
│   │   ├── 3 alineaciones del padre (ocultas en Árbol ↑/↓): Inicio (start) · Centro (center) · Fin (end)
│   │   ├── 2 densidades (filas / columnas; solo en left, right, up, down): Simple (1×) · Doble (2×)
│   │   └── Reset global [Restablecer todo el árbol y ramas (N)] y atributo XML CHILD_NODES_LAYOUT en .mm
│   ├── 8 Temas cromáticos del mapa:
│   │   Clásico Azul · Arcoíris Vibrante · Modo Oscuro · Bosque Esmeralda ·
│   │   Atardecer Cálido · Minimalista Mono · Plano Técnico Blueprint · Panal Creativo
│   ├── 12 Fondos predefinidos de lienzo + 6 patrones de cuadrícula configurables:
│   │   Liso · Puntos · Líneas · Cuadros · Triángulos · Panal (color, tamaño y opacidad)
│   ├── Espaciado horizontal/vertical ajustable + Auto-ordenar (Equilibrado, Compacto, Espacioso, Ajustar)
│   ├── MiniMap interactivo (tamaños S/M/L) + ZoomControls + centrado automático
│   ├── Vista de Esquema (OutlineView, Alt+O): búsqueda interna, fold, edición inline
│   ├── FilterBar + Spotlight (Ctrl+F): texto/notas/cuerpo, multi-tags AND/OR, progreso, metadatos, fecha
│   └── Paleta de Comandos universal (Ctrl+K / ⌘K): acciones, nodos, temas, layouts, formas y galerías
│
├── 🎬 Presentaciones (3 modos, todos con Pantalla Completa y Exportación fiel)
│   ├── Clásica (PresentationMode):
│   │   ├── Slides automáticas en 3 fases: Tema (título, cuerpo, imagen, tags, progreso) ·
│   │   │   Notas Markdown auto-paginadas (~550 caracteres) · Subtemas en cuadrícula 2×3 (hasta 6) + conectores cruzados
│   │   ├── Navegación: breadcrumb de ancestros, salto a subtemas/conectores con retorno (Backspace),
│   │   │   salto a siguiente tema hermano y Radar MiniMapa Superior
│   │   └── Modal de Ajustes (tecla E): 8 temas (PresentationThemeGrid), 4 tamaños de imagen (Pequeña/Mediana/Grande/Ocultar),
│   │       4 switches (Notas del Presentador, Sub-Nodos Hijos, Conexiones Cruzadas, MiniMapa),
│   │       alineación (Centro/Izquierda), escala de título (Compact/Normal/Grande),
│   │       3 sliders tipográficos (Título 18–68px, Cuerpo 12–36px, Notas 11–32px, cada uno con Reset) y [Editar en Lienzo]
│   ├── Dinámica (lienzo: CanvasPresentationHUD + CanvasDrawingOverlay):
│   │   ├── [Editor de Marcos] ↔ [Presentar (F5)], historial undo/redo propio (Ctrl+Z/Ctrl+Y), [Empezar de Cero] y [Auto-generar]
│   │   ├── 3 herramientas: 1. Seleccionar Nodo (multi-selección → [Crear Marco] y [× Deseleccionar]) ·
│   │   │   2. Dibujar Recuadro (W×H en vivo) · Navegar / Mover
│   │   └── SlideFrame interactivos, Filmstrip con borrado en hover, Cajón flotante de Notas del Orador Markdown (N) y vista panorámica (O/Home)
│   └── Elaborada 3D (ElaboratePresentationSystem + SlideDetailModal, estilo Prezi):
│       ├── [Editor Espacial] ↔ [Presentar (F5)], menú [Acomodar ▾] con 5 disposiciones
│       │   (Espiral · Constelación · Matriz · Randómico · En Pila) y [+ Nueva Tarjeta] (720×440)
│       ├── Tarjetas con spotlight, cámara inversa (translate + scale + rotate), trayectoria SVG degradada,
│       │   edición directa (rotación, mover, redimensionar, duplicar, borrar) y controles flotantes (ZoomIn/ZoomOut/O)
│       ├── Modal Configuración Global (Modo Prezi) ([Ajustes]): 8 temas globales, 4 tamaños de imagen
│       │   (Pequeña/Mediana/Grande/Ocultar), 3 switches (Indicador de Notas, Etiquetas #tags, Línea de Trayectoria de Vuelo),
│       │   alineación global (Centro/Izquierda), 3 sliders tipográficos (Título 18–68px, Cuerpo 12–36px, Notas 11–32px con Reset)
│       │   y 3 velocidades de vuelo de cámara (Rápida 0.45s · Normal 0.75s · Cinemática 1.1s)
│       └── SlideDetailModal (doble clic): título, cuerpo, notas Markdown con vista previa en vivo,
│           URL de imagen con miniatura, alineación individual (Izquierda/Centrado), tema visual individual (8 temas)
│           y sliders espaciales (Rotación -180°..+180°, Escala 0.50x–2.50x)
│
├── 💾 Persistencia, plantillas y exportación
│   ├── Guardado automático en localStorage (mapa actual + índice + mapas individuales)
│   ├── 22 plantillas profesionales + mapa en blanco (galería con búsqueda y categorías)
│   ├── Exportación de Mapas y Nodos:
│   │   ├── PDF Vectorial (1 hoja / póster jsPDF / mural multipágina 2×1..3×3 con guías de corte)
│   │   ├── Imágenes HD (PNG transparente, JPG, SVG vectorial, escalas 1x/2x/4x, portapapeles)
│   │   ├── Esquemas jerárquicos (Markdown títulos/viñetas y OPML 2.0)
│   │   ├── HTML interactivo autónomo (single-file con zoom, búsqueda y minimapa)
│   │   ├── Freeplane / FreeMind XML (.mm bidireccional)
│   │   └── Respaldo JSON completo
│   ├── Exportación de Presentaciones (Clásica, Dinámica y Elaborada 3D — PresentationExportModal):
│   │   ├── Comunes: rango Desde / Hasta, origen dinámico según el modo activo y vista previa en vivo
│   │   ├── Video Cinemático HD (sin audio): selector explícito .mp4 (H.264) / .webm (VP9), resolución 1080p / 720p a 30 FPS,
│   │   │   duración individual (1–60 s) por diapositiva + Aplicar a todas, vuelo continuo de cámara sin cortes
│   │   │   (paneo/zoom/rotación en Elaborada 3D; paneo/zoom en Dinámica) y progreso en tiempo real
│   │   ├── LibreOffice Impress ODF (.odp): relación 16:9 / 4:3, 3 estilos visuales (Tema del mapa, Oscuro, Claro),
│   │   │   portada opcional, imágenes incrustadas y notas del orador editables
│   │   └── Microsoft PowerPoint (.pptx): relación 16:9 / 4:3, 3 estilos visuales, portada opcional,
│   │       capturas fieles de marcos dinámicos / tarjetas 3D y notas del orador
│   └── Importación: .mm (Freeplane) y .json
│
└── 🖥 Interfaz y experiencia
    ├── Barra superior unificada (UnifiedTopBar) + 2 pills flotantes (Esquema / Propiedades)
    ├── 3 Temas de interfaz persistidos: Claro · Oscuro · Sepia (tokens CSS --sp-* / --chrome-*)
    ├── Inspector lateral (ToolPanel) de 6 pestañas: Texto · Estilos · Notas · Iconos · Nubes · Mapa
    └── 100% offline, sin backend, sin cuentas, sin rastreo
```

---

## 2. Árbol por interfaz (control a control real)

```
Interfaz actual de FreeMind Map Studio
│
├── 🔝 UnifiedTopBar (barra superior única)
│   ├── Izquierda: Logo + [☰ Menú ▾] (Mega-Menú responsive de 2 columnas, 540px en escritorio, cabecera "FreeMind Map Studio" + badge "100% Offline")
│   │   ├── Columna Izquierda:
│   │   │   ├── Archivo: Nuevo Mapa · Nueva Pestaña (condicional) · Plantillas de Ejemplo · Mis Mapas Guardados · Guardar Ahora [Ctrl+S] · Importar Freeplane (.mm)
│   │   │   └── Ver y Paneles: Panel de Esquema [Alt+O] · Panel de Propiedades [Alt+P] · Buscar y Filtrar [Ctrl+F] · Vista Dividida (condicional; badge "Activa" si está encendida) · Pantalla Completa [F11]
│   │   └── Columna Derecha:
│   │       ├── Insertar y Formato: Conector de Relación · Nube de Rama · Pack Iconos Vectoriales [369] · Galería de Imágenes Vectoriales [297] · Catálogo de Tipografías [18] · Temas del Mapa (8) (acordeón inline en grilla 2×4: Clásico Azul · Arcoíris Vibrante · Modo Oscuro · Bosque Esmeralda · Atardecer Cálido · Minimalista Mono · Plano Técnico Blueprint · Panal Creativo) · Restablecer Formato del Nodo
│   │       └── Ramas y Ayuda: cuadrícula compacta 2×2 de plegado (Desplegar todo [title="Desplegar Todo el Mapa"] · Plegar todo [title="Plegar Todas las Ramas"] · +1 Nivel [condicional; title="Desplegar +1 Nivel"] · −1 Nivel [condicional; title="Plegar −1 Nivel"]) · Atajos de Teclado [?]
│   ├── Título del mapa editable inline
│   ├── Píldora central: Deshacer · Rehacer · Historial (badge pasos) ·
│   │   ├── Botón split [ + Hijo | ▾ ] (clic directo crea hijo; desplegable):
│   │   │   └── Nodo Hijo [Tab] · Nodo Hermano [Enter] · Nodo Flotante (Post-it) [Ctrl+Clic]
│   │   └── Eliminar [Supr] · Plegar/Desplegar [Espacio] · +1 (desplegar 1 nivel) · −1 (plegar 1 nivel) · Buscar [Ctrl+F] · Paleta [⌘K] · Modo Selección (Crosshair)
│   └── Derecha:
│       ├── [Auto-ordenar ▾]: Equilibrado · Compacto · Espacioso · Ajustar vista
│       ├── [Vista ▾]: toggles de visibilidad global (Cuerpos · Imágenes · Etiquetas · Iconos · Enlaces · Atributos) + Esquema / Panel
│       ├── [Presentar ▾]: Clásica · Dinámica (Lienzo) · Elaborada 3D (Espacial)
│       ├── [Exportar ▾]: menú unificado (ExportMenuItems → PDF · Imagen HD · Esquema · Diapositivas/Video · .mm/HTML/JSON)
│       └── Botón tema UI: cicla Claro → Oscuro → Sepia (persiste en freemind_ui_theme_v1)
│
├── 🔍 FilterBar (Ctrl+F)
│   ├── Fila 1 (filtros principales):
│   │   ├── Input de búsqueda (texto, notas, #tags, atributos clave=valor...) con botón limpiar ×
│   │   ├── Selector de etiqueta (Todas las Etiquetas o cada #tag existente en el mapa)
│   │   ├── Selector de progreso (7 opciones): Cualquier Progreso · Sin Iniciar (0%) · En Curso (1% - 99%) ·
│   │   │   Completado (100%) · Progreso ≥ 25% · Progreso ≥ 50% · Progreso ≥ 75%
│   │   ├── Conmutador de modo de filtro (visible con filtro activo): [Atenuar] (22% opacidad) | [Ocultar] (oculta ramas no coincidentes y recalcula el layout)
│   │   ├── Botón [Reemplazar] (abre FindReplaceModal · Ctrl+H)
│   │   ├── Botón [+ Metadatos] / [Menos filtros] (despliega Fila 2)
│   │   └── Badge contador de coincidencias · [Limpiar filtros] · [× Cerrar (Esc)]
│   └── Fila 2 (metadatos avanzados, reglas compuestas AND/OR y presets guardables):
│       ├── 7 pills de presencia de contenido: Con Notas · Con Enlaces · Con Imágenes · En Nube · Con Iconos · Con Atributos · Con Fecha
│       ├── Selector Vencimiento (4 opciones): Vencimiento: Todos · Vencidas · Vencen Hoy · Próximas
│       ├── Selector de fecha de modificación (4 opciones): Cualquier Fecha · Modificados Hoy · Últimos 7 días · Último Mes
│       ├── Toggle [Árbol Contextual] (mantiene visible el camino de ancestros hasta la raíz)
│       ├── Reglas compuestas: conmutador [AND] | [OR] + botón [+ Regla] + filas con selector de campo (Título · Cuerpo · Nota · Etiqueta · Atributo · Progreso · Fecha límite), selector de operador (contiene · = · > · < · existe), input Valor (oculto en existe) y botón eliminar regla
│       └── Presets guardados (localStorage: freemind_saved_filters_v1): chips aplicables con botón [×] eliminar + input "Nombre preset..." + botón [Guardar]
│
├── 🖼 Lienzo (MindMapCanvas)
│   ├── Interacciones directas: paneo arrastrando el fondo · zoom con rueda centrado en el cursor ·
│   │   drag-and-drop de nodos para re-parenting con protección anti-ciclos (isDescendant)
│   ├── Nodos: clic selecciona · doble clic edita · hover muestra asa de arrastre, plegado (−/+) y botón +
│   ├── Menú contextual de nodo (clic derecho; rediseño híbrido B + C + Buscador en tokens --sp-* Claro/Oscuro/Sepia, ancho 296px, auto-ajuste al viewport):
│   │   ├── Buscador superior ("Buscar acción...", autofocus al abrir): filtro global insensible a mayúsculas y tildes sobre todas las acciones visibles (incluyendo las 4 acciones de categoría "Rápidas": Agregar Nodo Hijo [Tab] · Agregar Nodo Hermano [Enter] · Editar Texto [F2] · Eliminar Nodo [Supr]); al escribir oculta fila de iconos y pestañas, muestra contador de resultados + categoría y soporta navegación por teclado (↑ / ↓ entre habilitados · Enter ejecuta y cierra · Esc limpia búsqueda o cierra menú · botón [×] "Limpiar búsqueda")
│   │   ├── Fila de 7 iconos rápidos (visible cuando la búsqueda está vacía): [Hijo] ("Agregar Nodo Hijo (Tab)") · [Herm.] ("Agregar Nodo Hermano (Enter)") · [Editar] ("Editar Texto (F2)") · [Copiar] ("Copiar Rama/Nodo (Ctrl+C)") · [Cortar] ("Cortar Rama/Nodo (Ctrl+X)"; deshabilitado en raíz) · [Pegar] ("Pegar como Hijo (Ctrl+V)") · [Elim.] ("Eliminar Nodo (Supr)"; deshabilitado en raíz)
│   │   ├── Pestaña 1 — Rama (por defecto): Desplegar +1 Nivel (si tiene hijos) · Plegar −1 Nivel (si tiene hijos) · Siempre Desplegado (si tiene hijos; badge "Activo") · Ordenar Hijos (A→Z) (si tiene hijos) · Ordenar Hijos (Progreso) (si tiene hijos) · Unir Nodos Seleccionados (N) (si ≥2 seleccionados) · Dividir en Hijos [Alt+S] (deshabilitado si no es divisible) · Crear Nodo Resumen { (condicional) · Hacer Nodo Flotante / Reincorporar al Árbol (oculto en raíz) · Restablecer Disposición de Rama (si tiene childLayout)
│   │   ├── Pestaña 2 — Estilo: Alternar Nube de Rama · Copiar Formato [Alt+Shift+C] · Pegar Formato [Alt+Shift+V] (deshabilitado si no hay formato copiado) · Aplicar Estilo a Hijos · Aplicar Estilo a Hermanos (oculto en raíz)
│   │   ├── Pestaña 3 — Enlace: Crear Conector a otro nodo · Fijar Ancla de Enlace (badge "Anclada" si el nodo actual es el ancla) · Enlazar hacia Ancla (si existe ancla distinta al nodo actual) · Minimizar Nodo / Restaurar Nodo · Modo Selección (badge "Activo" si está encendido)
│   │   └── Pestaña 4 — Portap.: Copiar Rama / Copiar Nodo [Ctrl+C] · Copiar solo Nodo (si tiene hijos) · Cortar Rama / Cortar Nodo [Ctrl+X] (oculto en raíz) · Cortar solo Nodo (si tiene hijos y no es raíz) · Pegar como Hijo [Ctrl+V] · Pegar como Hermano (oculto en raíz)
│   ├── Menú contextual en lienzo vacío:
│   │   └── Agregar Rama Principal · Nuevo Nodo Flotante [Ctrl+Clic] · Crear Nodo Resumen { (condicional) · Modo Selección (badge "Activo" si está encendido)
│   ├── Barra flotante de selección múltiple (top-3, cuando Modo Selección o ≥2 nodos seleccionados):
│   │   └── N seleccionados · [Unir (\n) | , (", ")] · [Resumen {] (si hermanos válidos) ·
│   │       [Copiar estilo (Alt+Shift+C)] · [Pegar estilo (Alt+Shift+V)] · [Eliminar (Supr)] · [× Limpiar]
│   ├── Conectores libres: clic selecciona (glow) · tirador arrastrable de curvatura en vivo · doble clic edita · Supr elimina
│   ├── Pills flotantes (cuando los paneles están cerrados): [Esquema] (Alt+O) · [Propiedades] (Alt+P)
│   └── MiniMap (3 tamaños S / M / L persistidos en localStorage: mindmap_minimap_size; clic para saltar y
│       arrastre del rectángulo de viewport en vivo) + ZoomControls (- / % / + / Centrar / Mostrar-Ocultar radar)
│
├── 📋 OutlineView (panel izquierdo; Alt+O)
│   ├── Cabecera: contador total de nodos · buscador interno (filtra por título, cuerpo y #tags conservando
│   │   ancestros y resaltando coincidencias en ámbar) · [Desplegar todas] · [Plegar todas] · [Maximizar / Restaurar] · [Cerrar]
│   ├── Por fila de nodo: flecha plegar/desplegar rama · punto de color (o icono ámbar StickyNote en flotantes) ·
│   │   iconos vectoriales · prefijo de numeración jerárquica (omitido en flotantes) · badge de progreso % (verde en 100%) ·
│   │   edición inline con doble clic (Enter crea hermano · Tab crea hijo · Esc cancela) · indicador de nota · enlace clicable ·
│   │   acciones hover: [+ Agregar nodo hijo (Tab)] · [↩ Reincorporar al árbol] (solo flotantes) · [Eliminar nodo (Supr)] (oculto en raíz)
│   └── Sección colapsable Nodos Flotantes (v3.2 Fase 5.2.5; visible solo si existen nodos con isFreeFloating):
│       ├── Divisor punteado ámbar + cabecera colapsable: chevron desplegar/plegar · icono StickyNote · etiqueta "Nodos Flotantes" · badge contador · etiqueta "Sin numerar"
│       └── Lista recursiva de cada nodo flotante raíz y sus descendientes (integrada con el buscador interno y clic para enfocar en el lienzo)
│
├── 🧭 ToolPanel (panel derecho; Alt+P — "Panel de Propiedades", conmutador [Básico | Avanzado] persistido en freemind_inspector_mode_v1, botón ×, 6 pestañas en Avanzado / 5 en Básico sin Nubes, y "Desplegar todo | Plegar todo")
│   │
│   ├── 📝 Texto (ContentTab.tsx — 4 secciones plegables)
│   │   ├── 1. Título del Nodo
│   │   │   ├── [textarea] → texto principal en tiempo real
│   │   │   ├── CompactTextToolbar → Negrita (B), Cursiva (I), 3 alineaciones (Izq./Centro/Der.), Tamaño (10–36px)
│   │   │   ├── FontFamilySelector → desplegable con portal fixed (18 tipografías libres offline)
│   │   │   ├── [Explorar Catálogo de Tipografías (18)] → abre FontGalleryModal en modo Título
│   │   │   ├── ColorPicker → 16 presets (8 pasteles + 8 altos) + input nativo + Auto/Reset
│   │   │   └── CompactTextShadowControl (Sombra #1 Texto) → Switch ON/OFF, 4 presets (Suave/Media/Fuerte/Glow),
│   │   │       Slider Desenfoque (1–16px), ColorPicker y sub-switch propagar al cuerpo
│   │   ├── 2. Cuerpo / Subtexto
│   │   │   ├── [ojo hideBody] → muestra/oculta el cuerpo en el lienzo
│   │   │   ├── [textarea] → descripción adicional
│   │   │   ├── CompactTextToolbar → Negrita (B), Cursiva (I), 3 alineaciones, Tamaño (9–24px)
│   │   │   ├── FontFamilySelector (18 fuentes) + [Explorar Catálogo de Tipografías (18)] (modo Cuerpo)
│   │   │   └── ColorPicker → color del cuerpo + Reset
│   │   ├── 3. Imagen Adjunta (badge X/4 + ojo hideImage)
│   │   │   ├── Tira de 4 ranuras (1/4–4/4): miniatura, número, badge de posición, × quitar, + #N añadir
│   │   │   ├── Botones reordenar (← / →) cuando hay ≥ 2 imágenes
│   │   │   ├── Input URL ranura activa + botón Upload (archivo local DataURL) + Trash2 (eliminar ranura)
│   │   │   ├── [Abrir Galería Vectorial (297)] → abre VectorGalleryModal en modo Añadir/Reemplazar
│   │   │   ├── Switch de modo (≥ 2 imágenes): Agrupado (Presets) ↔ Por ranura (8 pos.)
│   │   │   ├── Grilla 4×3 de 12 presets rápidos:
│   │   │   │   Fila · Columna · 2×2 · Hero · Bento · Pila · Collage · Abanico · Arco · Lados · Cruz · Stickers
│   │   │   ├── ImagePositionCompass 3×3 (8 pos.: ↖ Sup-Izq, ↑ Arriba, ↗ Sup-Der, ← Izq., → Der., ↙ Inf-Izq,
│   │   │   │   ↓ Abajo, ↘ Inf-Der) con badges #1–#4 en casillas ocupadas
│   │   │   ├── Opciones legacy (modo Agrupado): Entre texto (between) · Ajustar (fit)
│   │   │   ├── Sliders: Ancho del bloque (60–500px, Agrupado) o Tamaño (28–240px) + Rotación (-45°..+45°, Por ranura)
│   │   │   └── Subpanel Sombra en Imagen (Sombra #2) → Switch ON/OFF, 4 presets (Suave/Media/3D/Glow),
│   │   │       Slider Desenfoque (2–24px) y ColorPicker
│   │   ├── 4. Metadatos
│   │   │   ├── TagManager → input + Enter/Plus, chips con × y ojo hideTags
│   │   │   ├── Input Enlace Web (https://..., #nodeId, map:id#nodeId) + ojo hideLink + selector rápido "Enlazar a nodo interno..."
│   │   │   ├── Switch Minimizar nodo (tooltip): trunca título a 160px con "•••" y muestra tooltip completo en hover
│   │   │   ├── Slider Progreso (0–100%, step 5, Reset) + ojo hideProgress
│   │   │   └── Conteo de Iconos activos + ojo hideIcons + [Abrir Galería de Iconos]
│   │   └── 5. Atributos (Clave = Valor) (v3.3 #10; oculto en modo Básico)
│   │       ├── Cabecera: ojo hideAttributes (mostrar/ocultar tabla en lienzo) + badge contador
│   │       ├── Por fila: input Clave · "=" · input Valor (texto/number/date según tipo) · selector Tipo (Texto · Número · Fecha · Enlace) · [↑ Subir] · [↓ Bajar] · [Eliminar]
│   │       └── Botón [+ Añadir atributo] (sincronizado con <attribute NAME VALUE TYPE/> en .mm, tabla Markdown y FilterBar)
│   │   └── 6. Tareas del Mapa (subpanel consolidado en ContentTab.tsx; badge rojo de vencidas o hechas/total):
│   │       ├── Barra de progreso global (completadas / total y porcentaje %)
│   │       ├── 5 chips de filtro con contador: Todas (N) · Vencidas (N) · Hoy (N) · Próximas (N) · Hechas (N)
│   │       └── Lista ordenada por urgencia: checkbox completar (sincronizado con progreso 100%/0%) · título · badge fecha límite · porcentaje · selector fecha <input type="date"> inline · botón [Ir al nodo]
│   │
│   ├── 🎨 Estilos (FormatTab.tsx — 5 secciones plegables)
│   │   ├── 1. Forma Geométrica
│   │   │   ├── ShapeSelector (grilla 2×5 · 10 formas):
│   │   │   │   Burbuja · Horquilla · Rectángulo · Cuadrado · Óvalo · Círculo · Cápsula · Hexágono · Flecha · Estrella
│   │   │   ├── Sliders: Ancho personalizado (0–500px, 0 = auto) · Alto personalizado (0–300px)
│   │   │   └── Controles anatómicos contextuales según la forma seleccionada:
│   │   │       ├── Burbuja (BubbleTailControl): Longitud (0–32px + Ninguna/Corta/Media/Larga), Ancho base (6–30px),
│   │   │       │   5 Lados (Auto/Abajo/Arriba/Izq./Der.), Desplazamiento (15–85% + Inicio/Centro/Fin),
│   │   │       │   3 Estilos (Recta/Curva/Nube de pensamiento)
│   │   │       ├── Horquilla (NodeForkHooks): presets (⊔ Clásica · ╰ Orgánica · ─ Plana), ganchos (Ambos · Padre · Hijos · Ninguno), altura (2–24px) y esquina (Recta 90° · Redonda · 45° Bisel)
│   │   │       ├── Rectángulo / Cuadrado (RectangleCornerControl): 4 esquinas (Recta · Redonda · Bisel · Cóncava), radio/bisel (0–32px), 4 esquinas individuales (+ en Cuadrado: Cuadrado 0° / Rombo 45° y texto horizontal)
│   │   │       ├── Óvalo (OvalQualitiesControl): presets (Horiz. 0° · Inclinado 15° · Vertical 90°), proporción (Clásico 3:2 · Esbelto 2:1 · Cápsula 3:1), rotación (-180°..+180°) y texto horizontal
│   │   │       └── Flecha (ArrowQualitiesControl): dirección, auto-orientar, bidireccional, cola y punta (0.15–0.50)
│   │   ├── 2. Fondo del Nodo (BackgroundModeSelector — 5 modos)
│   │   │   ├── Sólido: ColorPicker (16 presets + nativo + Reset)
│   │   │   ├── Degradado (GradientControls): Color 1, Color 2 y 4 direcciones (Horizontal/Vertical/Diagonal/Radial)
│   │   │   ├── Trama (PatternControls — 8 patrones SVG reales):
│   │   │   │   Puntos · Líneas · Rayas · Cuadros · Isométrico · Rombos · Panal · Cruces
│   │   │   │   + Color de Fondo, Color de Trazo, Tamaño (8–40px) y Opacidad (10–100%)
│   │   │   ├── Imagen (ImageBackgroundControls): URL / Upload DataURL, modo (cover/contain/tile/fit) y opacidad
│   │   │   └── Transparente
│   │   ├── 3. Borde, Contorno y Sombra
│   │   │   ├── BorderStyleControls (6 estilos de línea):
│   │   │   │   ├── Sólido (solid)
│   │   │   │   ├── Guiones (dashed): Largo guión (2–32px) + Espacio (2–32px)
│   │   │   │   ├── Puntos (dotted): forma (Círculo/Cuadrado/Rombo) + Separación (2–24px)
│   │   │   │   ├── Doble (double): Separación (1–16px) + Color Línea Interior + Color Línea Exterior
│   │   │   │   ├── Zigzag (zigzag): Altura picos (2–20px) + Frecuencia (6–40px)
│   │   │   │   └── Ondulado (wavy): Altura ondas (2–20px) + Ancho onda (12–60px)
│   │   │   ├── ColorPicker Color del Borde + Slider Grosor (0–8px)
│   │   │   └── Sombra de Contorno (Sombra #3) → Switch ON/OFF, 4 presets (Suave/Media/3D/Glow),
│   │   │       Slider Desenfoque (1–40px), Desplazamiento Y (0–30px) y ColorPicker (box-shadow + SVG drop-shadow)
│   │   ├── 4. Arista Local y Propagación (NodeEdgeSection)
│   │   │   ├── 7 formas de arista: Curva (bezier) · Recta (linear) · Escuadra (sharp) · Horiz. (horizontal) · Bisel 45° (bracket-bevel-45) · Ortogonal (bracket-square) · Bisel Simple (bracket)
│   │   │   ├── 4 perfiles de grosor (Ribbon): Uniforme (═) · Cónica (◣) · Huso (◆) · Reloj (⧖)
│   │   │   ├── 6 estilos de línea:
│   │   │   │   ├── Sólido (solid)
│   │   │   │   ├── Guiones (dashed): Largo guión (2–32px, paso 1, def 10px) · Espacio (2–32px, paso 1, def 11px)
│   │   │   │   ├── Puntos (dotted): Forma (● Esfera (circle) · ■ Cuadrado (square) · ◆ Rombo (diamond)) · Separación (4–32px, paso 1, def 9px)
│   │   │   │   ├── Doble (double): Separación entre líneas (2–16px, paso 1, def 4px) · Color de la segunda línea (ColorPicker + Reset)
│   │   │   │   ├── Zigzag (zigzag): Altura picos (2–20px, paso 0.5, def 9.5px) · Frecuencia (6–40px, paso 1, def 19px)
│   │   │   │   └── Ondulado (wavy): Altura ondas (2–20px, paso 0.5, def 10px) · Ancho onda (8–50px, paso 1, def 36px)
│   │   │   ├── Color de la Arista (ColorPicker + Reset)
│   │   │   ├── Grosor de la Arista (1–8px, paso 0.5, badge Auto + Reset)
│   │   │   ├── Sombra de Rama Local (Sombra #5) → Switch ON/OFF, 3 presets (Suave/3D/Glow),
│   │   │   │   Slider Desenfoque (1–20px), Desplazamiento Y (0–16px) y ColorPicker
│   │   │   └── Propagación en lote: [Aplicar Estilo a Hijos] (DFS) · [Aplicar Estilo a Hermanos]
│   │   ├── 5. Disposición de Hijos y Numeración (v3.2 #11 y #07 — ChildLayoutSelector mode="branch")
│   │   │   ├── Cabecera de herencia: badge [Hereda: <layout global>] o botón [↶ Heredar] (limpia childLayout de la rama)
│   │   │   ├── Dirección de esta rama (cuadrícula 4×2):
│   │   │   │   ├── Izquierda (left) · Derecha (right) · Ambos ↔ (both) · Ambos ↕ (both-vertical)
│   │   │   │   └── Arriba ↑ (up) · Abajo ↓ (down) · Árbol ↑ (tree-up) · Árbol ↓ (tree-down)
│   │   │   ├── Alineación del padre (oculta en Árbol ↑ / Árbol ↓): Inicio (start) · Centro (center) · Fin (end)
│   │   │   ├── Densidad (filas / columnas; solo en left, right, up, down): Simple (1×) · Doble (2×)
│   │   │   └── Numeración de esta rama (5 botones): Her. (heredar) · No (none) · 1.2 (decimal) · I.II (roman) · A.B (letters)
│   │   └── 6. Estilos Nombrados y por Nivel (v3.3 #06b)
│   │       ├── Crear estilo desde selección: input nombre + botón [Guardar] (usa extractNodeStyleBundle)
│   │       ├── Lista de estilos guardados: botón aplicar (1 clic sobre nodo o selección múltiple) + botón [×] eliminar
│   │       └── Estilos por nivel ("Capturar estilo para nivel:"): 4 botones capturar/actualizar [Raíz] · [N1] · [N2] · [N3+] (muestran visto ✓ si tienen plantilla guardada; el clic actualiza el estilo con el nodo actual y, cuando están marcados, muestran botón [×] interior a la derecha "Quitar estilo de Raíz / N1 / N2 / N3+" para quitar solo ese nivel con Undo/Redo) + fila de acciones con [Aplicar por Nivel al Mapa] (deshabilitado si no hay ningún nivel guardado) + [Limpiar] (deshabilitado si no hay ningún nivel guardado; borra todos los estilos por nivel con Undo/Redo)
│   │
│   ├── 📒 Notas (NotesTab.tsx)
│   │   ├── Toggle "Mostrar en Nodo" (showNoteInline: render Markdown inline vs tooltip)
│   │   ├── 3 modos de vista: Solo Editor · Vista Dividida · Solo Vista Previa
│   │   ├── Toolbar Markdown (9 botones): Negrita (**), Cursiva (*), H1 (#), H2 (##), Lista con viñetas (-), Lista numerada (1.), Casilla (- [ ]), Código en línea (`), Cita (>)
│   │   └── textarea sincronizado en vivo con MarkdownView
│   │
│   ├── 😊 Iconos (IconsTab.tsx)
│   │   ├── Tinte: ColorPicker (16 presets educativos + nativo + Reset) + Tamaño (10–36px)
│   │   ├── Propagación: [Copiar a Hijos] · [Copiar a Hermanos]
│   │   ├── Asignados: chips activos con × y botón [Quitar todos]
│   │   ├── Buscador sobre 369 iconos (lucide-icons/lucide · ISC) + 12 categorías (Prioridad & Estados · Negocios & Finanzas · Tecnología & Código · Comunicación & Redes · Diseño & Multimedia · Educación & Ciencia · Navegación & Lugares · Documentos & Archivos · Naturaleza & Clima · Herramientas & Seguridad · Salud, Deportes & Vida · Símbolos & Emociones)
│   │   ├── 8 quick tags: 🎯 Prioridad · ✓ Check · ⚠ Alerta · ★ Estrella · 👤 Usuario · ➔ Flecha · 💰 Dinero · 📁 Archivo
│   │   └── Grilla rápida (tope 120) + [Ver Galería Completa de Iconos] (IconPackModal)
│   │
│   ├── ☁️ Nubes (CloudsTab.tsx — Switch maestro + 3 secciones plegables)
│   │   ├── 1. Forma y Márgenes
│   │   │   ├── 6 formas con cualidades compartidas:
│   │   │   │   Nube (CloudQualitiesControl: Caja/Hull, Clásica/Orgánica/Suave, ↺ Variar, arco 20–90px, esponjosidad 10–55%) ·
│   │   │   │   Rectángulo (RectangleCornerControl) · Burbuja (BubbleTailControl) · Óvalo (OvalQualitiesControl) ·
│   │   │   │   Hexágono · Estrella
│   │   │   └── Sliders: Margen Horizontal Extra (-50..200px) · Margen Vertical Extra (-50..200px)
│   │   ├── 2. Relleno de la Nube
│   │   │   ├── BackgroundModeSelector (5 modos: Sólido, Degradado 4 dir., Trama 8 patrones SVG, Imagen, Transparente)
│   │   │   └── ColorPicker + Slider Opacidad de Fondo (0–100%)
│   │   └── 3. Borde y Sombra
│   │       ├── BorderStyleControls (6 estilos de línea + Color del Borde + Grosor 0–10px, paso 0.5, def 1.5px):
│   │       │   ├── Sólido (solid)
│   │       │   ├── Guiones (dashed): Largo guión (2–32px, paso 1, def 10px) · Espacio (2–32px, paso 1, def 11px)
│   │       │   ├── Puntos (dotted): Forma (Esfera · Cuadrado · Rombo) · Separación (2–24px, paso 1, def 9px)
│   │       │   ├── Doble (double): Separación (1–16px, paso 0.5, def 4px) · Color Línea Interior · Color Línea Exterior
│   │       │   ├── Zigzag (zigzag): Altura picos (2–20px, paso 0.5, def 9.5px) · Frecuencia (6–40px, paso 1, def 19px)
│   │       │   └── Ondulado (wavy): Altura ondas (2–20px, paso 0.5, def 10px) · Ancho onda (12–60px, paso 1, def 36px)
│   │       └── Sombra de Nube (Sombra #4) → Switch ON/OFF, 4 presets (Suave/Isla/Profunda/Glow),
│   │           Sliders Intensidad (10–95%), Desenfoque (4–48px), Desplazamiento Y (0–30px) y ColorPicker
│   │
│   └── 🗺 Mapa (ThemeTab.tsx — 6 secciones globales)
│       ├── 1. Temas del Mapa (8): Clásico Azul · Arcoíris Vibrante · Modo Oscuro · Bosque Esmeralda ·
│       │      Atardecer Cálido · Minimalista Mono · Plano Técnico Blueprint · Panal Creativo
│       ├── 2. Diseño del Árbol / Layout (ThemeTab v3.2):
│       │      ├── Modos especiales polares: Radial ● (radial) · Circular ○ (circular)
│       │      ├── Dirección del mapa (ChildLayoutSelector mode="global", cuadrícula 4×2):
│       │      │   ├── Izquierda (left) · Derecha (right) · Ambos ↔ (both) · Ambos ↕ (both-vertical)
│       │      │   └── Arriba ↑ (up) · Abajo ↓ (down) · Árbol ↑ (tree-up) · Árbol ↓ (tree-down)
│       │      ├── Alineación del padre (oculta en Árbol ↑ / Árbol ↓): Inicio (start) · Centro (center) · Fin (end)
│       │      ├── Densidad (filas / columnas; solo en left, right, up, down): Simple (1×) · Doble (2×)
│       │      ├── Botón [Restablecer todo el árbol y ramas (N)] (resetAllBranchLayouts; deshabilitado si N === 0)
│       │      └── Numeración Jerárquica Automática (4 botones): Ninguna (none) · 1.2.3 (decimal) · I.II (roman) · A.B (letters)
│       ├── 3. Fondo del Lienzo: ColorPicker base + 6 patrones de cuadrícula (Liso/Puntos/Líneas/Cuadros/Triángulos/Panal)
│       │      + ColorPicker trazo + Slider Tamaño (12–64px) + Slider Opacidad (5–100%)
│       ├── 4. Aristas Globales:
│       │      ├── 7 formas: Curva · Recta · Escuadra · Horiz. · Corchete · Corch. 90° · Oculta
│       │      ├── 4 perfiles (Ribbon): Uniforme (═) · Cónica (◣) · Huso (◆) · Reloj (⧖)
│       │      ├── 6 estilos de línea:
│       │      │   ├── Sólido (solid)
│       │      │   ├── Guiones (dashed): Largo del guion (4–32px, paso 1, def 10px) · Espacio entre guiones (2–24px, paso 1, def 8px)
│       │      │   ├── Puntos (dotted): Forma (Círculo · Cuadrado · Rombo) · Espaciado de puntos (4–24px, paso 1, def 9px)
│       │      │   ├── Doble (double): Separación entre líneas (2–14px, paso 0.5, def 4px) · Color de la segunda línea (ColorPicker + Reset)
│       │      │   ├── Zigzag (zigzag): Altura de picos (3–20px, paso 0.5, def 8px) · Frecuencia (ancho) (8–40px, paso 1, def 16px)
│       │      │   └── Ondulado (wavy): Altura de onda (3–20px, paso 0.5, def 8px) · Ancho de onda (10–50px, paso 1, def 24px)
│       │      ├── Slider Grosor (1–8px) + Multicolor / Randomizar / ColorPicker uniforme
│       │      └── Sombra Global de Aristas (Sombra #5) → Switch ON/OFF, 3 presets (Suave/3D/Glow), Blur, Y y Color
│       ├── 5. Espaciado del Árbol: Separación horizontal (20–150px) · Separación vertical (4–60px)
│       └── 6. Conexiones Libres: badge contador · [+ Nueva Conexión] · tarjetas (origen→destino, etiqueta,
│              estilo, capa, sombra ON/OFF, [Editar] / [Eliminar])
│
├── ⌨️ StatusBar (pie de pantalla)
│   └── Nodos totales · Seleccionado · Zoom % · Posición (X, Y) · Modo (Editando/Listo)
│
├── 🪟 Modales estandarizados (15, sobre ModalBackdrop + ModalHeader; ConnectorModal y FindReplaceModal en slot lateral rightPanelOverlay w-84 sin backdrop)
│   ├── 1. FontGalleryModal (Catálogo de Tipografías — 18 fuentes offline):
│   │   ├── Input de texto de vista previa en vivo ("Arquitectura 2026 — 14:30 · Ñandú" o texto del nodo) +
│   │   │   buscador por nombre / categoría / licencia / repositorio
│   │   ├── Selector de destino: Título · Cuerpo
│   │   ├── Controles de muestra: toggle Negrita (B) + tamaño de vista previa (12–30px, pasos de 2)
│   │   ├── 7 pestañas de grupo: Todas · Modernas / Adobe · Código / Consolas · Clásicas / Máquina ·
│   │   │   Cómic / Cursiva · Gótica · LED / Reloj LCD
│   │   └── Tarjetas con muestra real, categoría, origen GitHub y licencia (SIL OFL 1.1 / Apache 2.0),
│   │       selector de alcance (Solo este nodo / Toda la rama), [Restablecer] y [Aplicar]
│   ├── 2. VectorGalleryModal (Galería Vectorial Interna — 297 SVGs offline):
│   │   ├── Barra contextual de ranuras (si el nodo tiene ≥ 1 imagen): badge "Nodo actual: X/4" +
│   │   │   selector [Añadir a #N] (o "Lleno 4/4") / [Reemplazar #N]
│   │   ├── 7 pestañas de colección con contador: Todas · Temáticas · Bocetos · Personajes ·
│   │   │   Marcas (SVGL) · Videojuegos (RPG) · Doodles
│   │   ├── Buscador + selector de color de acento (en Todas / Bocetos / Personajes / Videojuegos) +
│   │   │   pills de categorías temáticas
│   │   └── Atribución visible por colección (repositorio GitHub + licencia: MIT, CC BY-SA 4.0, SIL OFL 1.1 / CC BY 4.0)
│   ├── 3. IconPackModal (Explorador de Iconos SVG Vectoriales — 369 Lucide ISC):
│   │   ├── Barra de estado del nodo seleccionado (nombre + conteo de iconos activos)
│   │   ├── Sidebar izquierdo con Todos los Iconos + 12 categorías con contador:
│   │   │   Prioridad y Estado · Negocios y Finanzas · Tecnología y Código · Comunicación · Diseño y Media ·
│   │   │   Educación y Ciencia · Navegación y Mapas · Documentos y Archivos · Naturaleza y Clima ·
│   │   │   Herramientas y Seguridad · Salud y Deportes · Emojis y Símbolos
│   │   ├── Buscador + 8 tags de búsqueda rápida: Prioridad · Check · Alerta · Estrella · Usuario · Flecha · Dinero · Archivo
│   │   └── Rejilla clicable para añadir/quitar iconos del nodo, vista previa ampliada, [Copiar SVG/ID]
│   │       y enlace al repositorio lucide-icons/lucide (ISC)
│   ├── 4. CommandPaletteModal (Ctrl+K / ⌘K):
│   │   ├── Buscador difuso con navegación por teclado (↑ / ↓ / Enter / Esc) y atajos visibles
│   │   ├── 9 pestañas de categoría: Todos · Acciones · Nodos · Temas · Diseño · Formas · Sombras · Vistas · Archivo
│   │   └── Ejecución directa de acciones, cambio de temas / layouts / formas / sombras / tema UI,
│   │       apertura de galerías / exportadores y salto con enfoque de cámara a cualquier nodo
│   ├── 5. HistoryTimelineModal (Ctrl+Shift+H — 64 pasos):
│   │   ├── Buscador por resumen / detalles / título + filtro de rama temporal (Todos · Pasado · Futuro)
│   │   ├── Línea de tiempo categorizada automáticamente (initial, node-add, node-delete, node-text, node-style,
│   │   │   node-move, cloud, connector, theme / layout / bulk) con diff semántico y marcas de tiempo
│   │   └── Navegación con ↑ / ↓ / Enter, panel de inspección, [Restaurar este estado] y [Guardar como nuevo mapa]
│   ├── 6. PdfExportModal (PDF Vectorial e Impresión Profesional):
│   │   ├── 7 tamaños de papel: A4 Estándar · A3 Mediano · A2 Grande · Carta (Letter) · Oficio (Legal) ·
│   │   │   Tabloide · Ajuste al Mapa (Póster)
│   │   ├── 3 orientaciones: Auto (detecta horizontal/vertical) · Horizontal (Apaisado) · Vertical (Retrato)
│   │   ├── 3 márgenes: Mínimo (4 mm) · Estándar (8 mm) · Amplio (14 mm)
│   │   ├── 5 modos de paginación: 1 Sola Hoja (100%) · Mosaico 2×1 · Mosaico 2×2 · Mosaico 3×2 · Mosaico 3×3
│   │   ├── 3 checkboxes: incluir fondo y trama · incluir título/autor/pie técnico ·
│   │   │   marcas de corte de 15 mm en esquinas (en mosaicos)
│   │   ├── Panel derecho: simulación SVG vectorial en hoja virtual con rejilla de páginas y dimensiones en mm
│   │   └── 3 salidas: [Descargar SVG Vectorial (.svg)] · [Imprimir / Guardar como PDF Vectorial] ·
│   │       [Descargar PDF Directo (.pdf)] (jsPDF)
│   ├── 7. ImageExportModal (Imagen HD y Esquemas):
│   │   ├── Pestaña Imagen: formato (PNG · JPG · SVG), escala (1x · 2x · 4x con dimensiones calculadas en px),
│   │   │   fondo (Transparente · Blanco · Tema del mapa), vista previa SVG, [Copiar al Portapapeles] y [Descargar]
│   │   └── Pestaña Esquema: 4 formatos (Markdown Títulos · Markdown Viñetas · Markdown Tareas · OPML 2.0),
│   │       5 switches de contenido (Notas · Cuerpo · Enlaces · Etiquetas · Conectores), vista previa de texto,
│   │       [Copiar] y [Descargar (.md / .opml)]
│   ├── 8. PresentationExportModal (Exportar Presentación Multi-Formato):
│   │   ├── Cabecera con origen dinámico (Clásica / Dinámica / Elaborada 3D) y rango de diapositivas Desde / Hasta
│   │   ├── Pestaña Diapositivas (.odp / .pptx):
│   │   │   ├── Selector formato: LibreOffice Impress ODF (.odp) · Microsoft PowerPoint (.pptx)
│   │   │   ├── 3 estilos visuales (Tema del mapa · Oscuro · Claro) + checkbox portada inicial
│   │   │   └── Relación de aspecto: 16:9 Panorámica (Estándar) · 4:3 Clásica
│   │   ├── Pestaña Video sin audio (.mp4 / .webm):
│   │   │   ├── Duración individual por diapositiva (1–60 s c/u) + input global y botón [Aplicar a todas]
│   │   │   ├── Selector explícito de archivo: .mp4 (H.264) / .webm (VP9) según soporte real del navegador
│   │   │   ├── Resolución: 1080p Full HD (1920×1080) · 720p HD (1280×720) a 30 FPS
│   │   │   └── Switch animación continua de cámara (sin cortes) + barra de progreso en vivo + [Grabar y Descargar Video (.ext)]
│   │   └── Panel derecho: vista previa en vivo (16:9 o 4:3) con conteo de diapositivas, resumen de formato y extensión dinámica
│   ├── 9. ExportImportModal (Exportar e Importar):
│   │   ├── Pestaña Exportar: Freeplane/FreeMind XML (.mm) · HTML Interactivo Portable (_portable.html) ·
│   │   │   Markdown enriquecido (.md) · OPML 2.0 (.opml) · Respaldo JSON (.json) + accesos directos a PDF, Imagen/Esquema y Presentaciones
│   │   └── Pestaña Importar: carga local de .mm (Freeplane/FreeMind) y .json con validación de estructura y reporte de errores
│   ├── 10. ConnectorModal (Crear / Editar Conector — panel lateral derecho en slot rightPanelOverlay de MainEditorLayout, w-84, z-20, entre UnifiedTopBar/FilterBar y StatusBar, cabecera compacta alineada con ToolPanel, sin backdrop para mantener el mapa visible e interactivo, cierre con Esc):
│   │   ├── Selectores Nodo Origen y Nodo Destino + input Etiqueta del Conector (Opcional)
│   │   ├── 3 formas de curvatura (Curva Bézier Natural · Línea Recta · En Ángulo / Escalonada) +
│   │   │   slider Curvatura Inicial (-150 a +150, en modo curva)
│   │   ├── 4 direcciones de flecha (Hacia el Destino ➔ · Bidireccional ◄➔ · Hacia el Origen ◄ · Sin Flechas)
│   │   ├── 3 estilos de trazo en fila completa (Sólido · Guiones · Puntos) + 2 capas de profundidad en fila completa (Frente · Detrás)
│   │   ├── Slider Grosor de Línea (1–8px) + ColorPicker del conector (apilados verticalmente)
│   │   ├── Sombra Flotante del Conector (Sombra #6): Switch ON/OFF, 3 presets (Suave · Profunda · Glow),
│   │   │   Slider Desenfoque (1–20px), Slider Desplazamiento Y (0–16px) y ColorPicker
│   │   └── Pie fijo inferior: [🗑 Eliminar conector] (solo icono sutil en edición) · [Cancelar] · [Crear Conector / Guardar Cambios]
│   ├── 11. TemplatesModal (Galería de Plantillas — siempre tema claro forceLight):
│   │   ├── Buscador + 7 categorías (Todas · Destacada · Estrategia · Tecnología · Gestión · Creatividad · Educación) + Mapa en Blanco
│   │   └── 22 plantillas (vista previa SVG vectorial en vivo):
│   │       ├── 1. Guía Interactiva & Tutorial Completo · 2. Planificación Estratégica & OKRs 2026 · 3. Arquitectura Cloud & Microservicios
│   │       ├── 4. Brainstorming Creativo & Innovación · 5. Organigrama y Estructura Corporativa · 6. Tablero Sprint Scrum & Backlog Ágil
│   │       ├── 7. Síntesis de Estudio & Preparación de Examen · 8. Embudo de Marketing & Growth Hacking · 9. Árbol de Decisión & Causa Raíz (RCA)
│   │       ├── 10. Plan de Lanzamiento & Go-To-Market (GTM) · 11. Roadmap de Producto IA Generativa & Agentes · 12. Matriz Estratégica FODA / DAFO Corporativa
│   │       ├── 13. Marco de Ciberseguridad NIST & Zero-Trust · 14. Mapa de Experiencia de Cliente (Customer Journey & UX) · 15. Estructura Maestra de Pitch Deck para Inversores
│   │       ├── 16. Ruta Desarrollador Fullstack & DevOps 2026 · 17. Plan Financiero Corporativo, Presupuesto & Cash Flow · 18. Sistema de Diseño UI/UX & Tokens de Componentes
│   │       └── 19. Sistema de Creación de Contenido Multimedia & Redes · 20. Plan Integral de Salud, Hábitos & Biohacking · 21. Pipeline de Lanzamiento & Cronograma por Fechas 2026 · 22. Manual de Usuario Completo (16 Secciones)
│   │       (TemplateMapPreview), metadatos, enriquecimiento automático v3.1–v3.5 por dominio (templateEnricher.ts: estilos nombrados/por nivel, atributos clave=valor, tareas/fechas límite, enlaces internos #id, nodos flotantes, numeración, layouts híbridos, nodos resumen {, fórmulas fx y ecuaciones LaTeX) y carga inmediata
│   ├── 12. SavedMapsModal (Mis Mapas Guardados en localStorage):
│   │   ├── Contador de mapas locales · botón [Vaciar guardados] (deshabilitado si no hay otros mapas; despliega advertencia inline role="alertdialog" de acción irreversible con [Cancelar] y [Sí, vaciar (N)], conservando solo el mapa actual) · botón [+ Crear Nuevo]
│   │   └── Lista con título, badge (Actual), fecha/hora de última modificación, conteo de nodos,
│   │       clic para abrir, botón [Abrir en nueva pestaña] (v3.5 #16) y [Eliminar] con confirmación (protegiendo el mapa activo)
│   ├── 13. ShortcutsModal (Editor de Atajos Personalizables — v3.5 #18; persistencia localStorage: freemind_custom_shortcuts_v1):
│   │   ├── Barra de perfiles: [FreeMind Studio] · [Freeplane Classic] (Insert, Ctrl+Shift+P, Ctrl+Shift+F, Ctrl+Alt+P) · [Restablecer por defecto]
│   │   ├── Detector de conflictos en vivo con aviso ámbar y botones [Cancelar] · [Intercambiar]
│   │   └── 20 atajos editables por captura de tecla ("Pulsa una tecla...", Esc cancela): Crear nuevo nodo hijo (Tab) · Crear nuevo nodo hermano (Enter) · Eliminar nodo seleccionado (Delete) · Plegar o desplegar rama (Space) · Deshacer última acción (Ctrl+Z) · Rehacer acción deshecha (Ctrl+Y) · Abrir línea de tiempo del historial (Ctrl+Shift+H) · Copiar nodo o rama (Ctrl+C) · Cortar nodo o rama (Ctrl+X) · Pegar como hijo (Ctrl+V) · Seleccionar todos los nodos (Ctrl+A) · Abrir paleta de comandos (Ctrl+K) · Mostrar u ocultar filtros (Ctrl+F) · Abrir Buscar y Reemplazar (Ctrl+H) · Mostrar u ocultar panel Esquema (Alt+O) · Mostrar u ocultar Propiedades (Alt+P) · Alternar modo Presentación (F5) · Guardar mapa localmente (Ctrl+S) · Alternar pantalla completa (F11) · Abrir ayuda de atajos (Shift+?)
│   ├── 14. FindReplaceModal (Buscar y Reemplazar — Ctrl+H; panel lateral derecho en slot rightPanelOverlay, w-84, z-20, sin backdrop, cierre con Esc, exclusión mutua con ConnectorModal):
│   │   ├── Inputs apilados: Buscar (hereda automáticamente la consulta activa de FilterBar) · Reemplazar por
│   │   ├── Flags: checkbox [Mayús/Minús] · checkbox [Palabra completa]
│   │   ├── Alcances ("Buscar en:"): [Títulos] · [Cuerpo] · [Notas]
│   │   ├── Lista previa de coincidencias: conteo total · ruta/fragmento clicable para saltar al nodo en vivo · botón [Reemplazar este]
│   │   └── Pie fijo inferior: [Cerrar] · [Reemplazar todo (N)] (1 solo snapshot de Deshacer Ctrl+Z)
│   └── 15. PasswordModal (Protección con Contraseña Local — v3.5 #15; Web Crypto API PBKDF2 SHA-256 100,000 iteraciones + AES-GCM 256-bit):
│       ├── Modo Bloquear Rama: aviso ámbar de recuperación imposible si se olvida · input Contraseña (mín. 4) · input Confirmar contraseña · [Cancelar] · [Cifrar y Bloquear]
│       └── Modo Desbloquear Rama: input Contraseña · error en línea si es incorrecta · [Cancelar] · [Desbloquear Rama] (accesible desde badge 🔒 Cifrada en el nodo y menú contextual → Enlace)
│
├── 🎬 Presentaciones (3 overlays a pantalla completa — todos con [Exportar] fiel)
│   ├── 1. PresentationMode (Clásica):
│   │   ├── Header: badge de fase (Tema / Notas / Subtemas), [Volver] (pila jumpHistory, Backspace), [Opciones (E)],
│   │   │   [Exportar], contador X / Y, [Pantalla Completa] y [Salir (Esc)]
│   │   ├── Radar MiniMapa flotante en esquina inferior con doble halo pulsante y pin rojo en el nodo activo
│   │   ├── Slide central (3 fases): breadcrumb de ancestros, imagen (4 tamaños), título adaptativo, cuerpo/notas
│   │   │   Markdown auto-paginadas y grid 2×3 de hasta 6 subtemas clicables + conectores cruzados
│   │   ├── Footer: [Anterior] · [Padre] · dots clicables · [Siguiente Tema] · [Siguiente]
│   │   └── Modal de Opciones (tecla E):
│   │       ├── Tema de la Presentación (PresentationThemeGrid — 8 temas): Clásico Azul · Arcoíris Vibrante ·
│   │       │   Modo Oscuro · Bosque Esmeralda · Atardecer Cálido · Minimalista Mono · Plano Técnico Blueprint · Panal Creativo
│   │       ├── Switch Diapositivas de Notas del Presentador (ON/OFF)
│   │       ├── Tamaño de Imágenes Adjuntas (4 botones): Pequeña · Mediana · Grande · Ocultar
│   │       ├── Switch Diapositivas de Sub-Nodos Hijos (ON/OFF)
│   │       ├── Switch Conexiones Cruzadas (ON/OFF)
│   │       ├── Switch Radar MiniMapa Superior (ON/OFF)
│   │       ├── Alineación del Contenido (Centro · Izquierda) + Escala de Título (Compact · Normal · Grande)
│   │       ├── Controles Tipográficos (PresentationTypographyControls):
│   │       │   ├── Slider Tamaño de Título (18–68px, paso 2, Reset 44px)
│   │       │   ├── Slider Tamaño de Cuerpo (12–36px, Reset 20px)
│   │       │   └── Slider Tamaño de Notas (11–32px, Reset 16px)
│   │       └── Pie de modal: [Editar en Lienzo] (salta al nodo en el mapa) · [Aplicar y Ver Diapositiva]
│   ├── 2. Dinámica (lienzo: CanvasPresentationHUD + CanvasDrawingOverlay):
│   │   ├── Barra superior: [Editor de Marcos] ↔ [Presentar (F5)], [Deshacer (Ctrl+Z)] / [Rehacer (Ctrl+Y)] propio,
│   │   │   [Empezar de Cero], [Auto-generar], [Exportar], contador X / Y, [Pantalla Completa] y [Salir (Esc)]
│   │   ├── Píldora flotante de herramientas (en Editor):
│   │   │   ├── [1. Seleccionar Nodo (Crear Marco)] (contador N seleccionados, [Crear Marco] con padding 30px, [× Deseleccionar])
│   │   │   ├── [2. Dibujar Recuadro] (W×H en vivo sobre el lienzo)
│   │   │   └── [Navegar / Mover] + banner de estado vacío (0 marcos)
│   │   ├── Capa de marcos SlideFrame interactivos con badge "Slide n" clicable y enfoque con zoom automático
│   │   ├── Cajón flotante Nota Detallada (tecla N, render Markdown del nodo o marco activo)
│   │   └── HUD inferior: barra de progreso, Filmstrip con borrado en hover (Editor), contador + título,
│   │       [Anterior (← / Retroceso)], [Vista General (O / Home)], [Siguiente (→ / Espacio)],
│   │       [Notas del Orador (N)] y toggle [Tira de Diapositivas]
│   └── 3. ElaboratePresentationSystem (Espacial 3D estilo Prezi):
│       ├── Barra superior: [Editor Espacial] ↔ [Presentar (F5)], menú [Acomodar ▾]
│       │   (Espiral · Constelación · Matriz · Randómico · En Pila), [+ Nueva Tarjeta] (720×440),
│       │   [Ajustes], [Exportar], contador X / Y, [Pantalla Completa] y [Salir (Esc)]
│       ├── Lienzo espacial infinito: cámara inversa (translate + scale + rotate), trayectoria SVG degradada,
│       │   tarjetas 720×440 con spotlight, edición directa (rotación superior, arrastre, redimensionar, duplicar, eliminar)
│       │   y controles flotantes (ZoomIn hasta 3.0× · ZoomOut hasta 0.15× · [Ver todo el tablero (O)])
│       ├── HUD inferior: barra de progreso, Filmstrip clicable, contador + título,
│       │   [Anterior (←)], [Vista Panorámica (O)], [Siguiente (→ / Espacio)] y toggle [Tira de Diapositivas]
│       ├── Modal Configuración Global (Modo Prezi) ([Ajustes]):
│       │   ├── Tema de la Presentación (PresentationThemeGrid — 8 temas aplicados globalmente a todas las tarjetas)
│       │   ├── Tamaño de Imágenes Adjuntas (4 botones): Pequeña · Mediana · Grande · Ocultar
│       │   ├── 3 Switches de visibilidad global: Indicador de Notas en Tarjetas · Etiquetas (#tags) · Línea de Trayectoria de Vuelo
│       │   ├── Alineación del Contenido global (Centro · Izquierda)
│       │   ├── Controles Tipográficos Globales (PresentationTypographyControls):
│       │   │   ├── Slider Tamaño de Título (18–68px, paso 2, Reset 28px)
│       │   │   ├── Slider Tamaño de Cuerpo (12–36px, Reset 15px)
│       │   │   └── Slider Tamaño de Notas (11–32px, Reset 14px)
│       │   └── Velocidad de Vuelo de Cámara (3 presets): Rápida (0.45s) · Normal (0.75s) · Cinemática (1.1s)
│       └── SlideDetailModal (doble clic / Editar Diapositiva):
│           ├── Título del Tema + Cuerpo / Explicación
│           ├── Notas del Orador (Markdown Enriquecido) con vista previa Markdown en vivo
│           ├── URL de Imagen Adjunta (con miniatura en vivo) + Alineación del Contenido individual (Izquierda · Centrado)
│           ├── Tema Visual de la Diapositiva individual (8 temas)
│           ├── Controles espaciales: Slider Rotación Espacial (-180° a +180°) · Slider Escala de Tarjeta (0.50x a 2.50x, paso 0.05)
│           └── Pie de modal: [Cancelar] · [Guardar Cambios]
│
└── ⌨️ Capa global de atajos (src/hooks/useKeyboardShortcuts.ts + MindMapCanvas.tsx)
      Tab/Insert hijo · Enter hermano · F2 editar · Espacio plegar · Supr borrar · ↑↓←→ navegar ·
      Ctrl+C/X/V copiar/cortar/pegar · Ctrl+A seleccionar todo · Alt+S dividir en cursor ·
      Alt+Shift+C/V copiar/pegar formato · Ctrl+Clic nodo flotante · Ctrl+Z/Y deshacer/rehacer (64) ·
      Ctrl+Shift+H historial · Ctrl+S guardar · Ctrl+K / ⌘K paleta · Ctrl+F buscar/filtrar ·
      Ctrl+-/0/+ zoom · Alt+O esquema · Alt+P panel · F5 presentación · F11 pantalla completa · ? atajos · Esc salir
```

---

## 3. Cómo usar estos árboles

- **Onboarding / producto:** §1 muestra de un vistazo el catálogo completo (10 formas, 8 tramas, 6 bordes, 7 aristas, 4 perfiles, 6 sombras, 2 modos polares + motor híbrido de 8 direcciones × 3 alineaciones × 2 densidades, 18 fuentes, 297 SVGs, 369 iconos, 12 presets de imagen, 3 presentaciones y suite de exportación).
- **QA por control:** §2 sirve como checklist manual control a control sobre la UI real.
- **Fuente canónica de detalles:** ver también [DESIGN.md](DESIGN.md), [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md), [MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md) y [CHANGELOG.md](CHANGELOG.md).

> ⚠️ Mantener sincronizado: cada vez que se añada o cambie una capacidad visible, actualizar este archivo junto con `doc/CHANGELOG.md`.
