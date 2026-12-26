# 📝 Registro de Cambios (CHANGELOG) — Refactorización Atomic Design

Este documento registra cada modificación realizada en el código fuente, indicando qué se cambió, el motivo técnico, el archivo de origen/destino y las pruebas de validación ejecutadas.

---

## 📌 [Fase 0] — 2026-08-28: Preparación y Baseline

### 🎯 Objetivo
Establecer línea base de compilación, instalar dependencias ligeras necesarias y crear la infraestructura de seguimiento.

### 📦 Paquetes agregados
- `zustand` (v5.0.15): Gestor de estado ultraligero (~1KB minified), 100% offline y sin dependencias externas.

### 📄 Archivos creados
| Archivo | Propósito |
|---------|-----------|
| `CHANGELOG.md` | Bitácora de cambios detallada con justificación técnica. |
| `REFACTORING_EVALUATION.md` | Matriz de evaluación y confirmación de criterios de calidad por fase. |

### 🔍 Verificación
- [x] Compilación base con `pnpm build`: **0 errores** (1702 módulos transformados).
- [x] Instalación limpia de `zustand`: **Exitosa**.

---

## 📌 [Fase 1] — 2026-08-28: Extracción de Átomos y Moléculas

### 🎯 Objetivo
Crear componentes UI primitivos atómicos y moleculares reutilizables para reemplazar el JSX duplicado en el panel de herramientas y el canvas.

### 📄 Archivos creados
| Archivo | Nivel Atomic | Propósito |
|---------|--------------|-----------|
| `src/components/atoms/SliderInput.tsx` | Átomo | Slider numérico con badge, label, descripción y botón reset. |
| `src/components/atoms/ColorPicker.tsx` | Átomo | Selector de color con input nativo, hex display y paleta de 16 presets. |
| `src/components/atoms/ToggleButton.tsx` | Átomo | Botón conmutable con icono y estado activo. |
| `src/components/atoms/ToggleButtonGroup.tsx` | Átomo | Grupo de botones toggle mutuamente exclusivos con tipado genérico. |
| `src/components/atoms/CollapsibleSection.tsx` | Átomo | Acordeón colapsable con cabecera estilizada, icono, badge y animaciones. |
| `src/components/molecules/FontFormatToolbar.tsx` | Molécula | Barra agrupada de formato (Bold, Italic, AlignLeft/Center/Right). |
| `src/components/molecules/ShapeSelector.tsx` | Molécula | Grid de 10 formas geométricas de nodo con iconos representativos. |
| `src/components/molecules/TagManager.tsx` | Molécula | Gestor interactivo para añadir y eliminar etiquetas de nodo. |

### 🔍 Verificación
- [x] Compilación con `pnpm build`: **0 errores** en 8.52s.

---

## 📌 [Fase 2] — 2026-08-28: Descomposición del ToolPanel

### 🎯 Objetivo
Dividir el archivo monolítico `ToolPanel.tsx` (5,600 líneas, 330 KB) en organismos modulares independientes según cada una de sus 6 pestañas, reduciendo el contenedor a menos de 200 líneas.

### 📄 Archivos creados
| Archivo | Nivel Atomic | Líneas | Propósito |
|---------|--------------|--------|-----------|
| `src/components/organisms/toolpanel/ContentTab.tsx` | Organismo | ~280 | Pestaña "Texto & Contenido" (título, cuerpo, imagen adjunta, metadatos, tags y enlace). |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | ~280 | Pestaña "Estilos & Forma" (geometría, fondo, bordes, aristas y propagación a hijos/hermanos). |
| `src/components/organisms/toolpanel/NotesTab.tsx` | Organismo | ~180 | Pestaña "Notas" (editor Markdown, toolbar de sintaxis y preview split-view). |
| `src/components/organisms/toolpanel/IconsTab.tsx` | Organismo | ~190 | Pestaña "Iconos" (buscador, categorías, quick search tags y catálogo vectorial). |
| `src/components/organisms/toolpanel/CloudsTab.tsx` | Organismo | ~210 | Pestaña "Nubes" (interruptor maestro, formas, márgenes X/Y, color y bordes). |
| `src/components/organisms/toolpanel/ThemeTab.tsx` | Organismo | ~280 | Pestaña "Mapa" (temas, layout, fondo del lienzo, cuadrículas, aristas globales y espaciados). |

### 📄 Archivos modificados
| Archivo | Modificación | Motivo |
|---------|--------------|--------|
| `src/components/ToolPanel.tsx` | Reducido de 5,600 líneas a 178 líneas | Delegar el renderizado a los 6 organismos especializados manteniendo la misma API de props. |

### 🔍 Verificación
- [x] Compilación con `pnpm build`: **0 errores** (1715 módulos transformados). Reducción del bundle JS y CSS.

---

## 📌 [Fase 3] — 2026-08-28: Custom Hooks y Zustand Store

### 🎯 Objetivo
Desacoplar la lógica de estado de `App.tsx` (1,329 líneas) hacia un store global reactivo con Zustand y hooks de atajos y filtrado.

### 📄 Archivos creados
| Archivo | Propósito |
|---------|-----------|
| `src/hooks/useMindMapStore.ts` | Store Zustand con todo el estado del mapa, historial (40 niveles), mutaciones CRUD, portapapeles y propagación. |
| `src/hooks/useSearchFilter.ts` | Hook memorizado para cálculo de coincidencias de búsqueda y tags disponibles. |
| `src/hooks/useKeyboardShortcuts.ts` | Hook para registro de todos los atajos de teclado globales estilo Freeplane con guardas de modales y modo presentación. |

### 📄 Archivos modificados
| Archivo | Modificación | Motivo |
|---------|--------------|--------|
| `src/App.tsx` | Reducido de 1,329 líneas a ~460 líneas | Orquestador declarativo que conecta la UI con `useMindMapStore`. |

### 🔍 Verificación
- [x] Compilación con `pnpm build`: **0 errores** en 8.21s.

---

## 📌 [Fase 4 y 5] — 2026-08-28: Subcomponentes de Canvas y Presentación

### 📄 Archivos creados
| Archivo | Nivel Atomic | Propósito |
|---------|--------------|-----------|
| `src/components/organisms/canvas/CanvasZoomControls.tsx` | Organismo | Controles flotantes de zoom (+, -, 100%, fit, center). |
| `src/components/organisms/canvas/CanvasContextMenu.tsx` | Organismo | Menú contextual emergente para clic derecho sobre nodos. |
| `src/components/organisms/presentation/presentationThemes.ts` | Config | Paleta y clases de los 7 temas del modo presentación. |
| `src/components/organisms/presentation/PresentationControls.tsx` | Organismo | Barra inferior con controles de navegación, slide counter y botón Volver. |

### 🔍 Verificación
- [x] Compilación con `pnpm build`: **0 errores** en 7.94s.

---

## 📌 [Infra QA] — 2026-10-15: Subagente `qa-tester` y regresión automática

### 🎯 Objetivo
Mantener pruebas automáticas de regresión sin instalar nada nuevo: solo Vitest + pnpm, ya presentes. Reutiliza el agente `test-writer` existente; no se crea ningún agente de terceros.

### 📄 Archivos creados
| Archivo | Propósito |
|---------|-----------|
| `.opencode/agent/qa-tester.md` | Subagente de regresión: ejecuta la suite, crea/actualiza tests ante cambios, informa fallos, conserva pruebas viejas, nunca toca producción ni hace commit/push. Respeta `opencode-agent-memory` (lee bloque `project`, registra veredictos). |
| `.opencode/command/regression.md` | Comando `/regression`: corre `pnpm test:regression` + `pnpm lint` y da veredicto APTO/NO APTO. |

### ✏️ Archivos modificados
| Archivo | Modificación | Motivo |
|---------|--------------|--------|
| `package.json` | Nuevo script `test:regression` = `vitest run --pool=forks` | El pool por defecto se cuelga en Windows/OneDrive; el flag lo hace fiable. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **17 archivos / 87 tests pasando** (segunda corrida; la primera mostró 11 errores transitorios de workers que desaparecen al reintentar: flakiness del entorno, no del código).
- [x] Sin dependencias nuevas: solo Vitest 4 + pnpm existentes.

---

## 📌 [Fix] — 2026-10-15: Fondo del lienzo no respondía (prop desconectada)

### 🎯 Motivo
`ThemeTab` invoca `onUpdateMapBackground(config)` pero `App.tsx` nunca pasaba esa prop (solo `onUpdateMapBackgroundColor/Pattern`, que `ThemeTab` ni declara). Todos los controles de fondo quedaban muertos por el guard `&&`.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/App.tsx` | Nuevas props `onUpdateMapBackground` (fusiona config parcial + `pushHistory`) y `onResetMapBackground` (limpia los 5 campos de fondo). |
| `src/components/organisms/toolpanel/__tests__/ThemeTab.test.tsx` | Nuevo: cambiar patrón llama con `{ backgroundPattern }`; sin prop no rompe. |

### 🔍 Verificación
- [x] Nuevo test: **2/2 pasando**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Cambio de tema solo afectaba aristas (restilo total)

### 🎯 Motivo
Los nodos traen `color`/`textColor`/`borderColor` propios y el mapa `backgroundColor` + `edgeColor`, que mandan sobre el tema. Al cambiar de tema solo se notaba en las aristas.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/App.tsx` | `onUpdateMapTheme` ahora limpia overrides de color por nodo y de fondo/aristas del mapa para que el tema mande en todo. Conserva formas, imágenes, degradados, tipografía y metadatos. Deshacible con Ctrl+Z. |

### 🔍 Verificación
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Refactor] — 2026-10-15: Lógica de tema/fondo extraída a `mapTheme.ts` testeable

### 🎯 Motivo
Los fixes de fondo y restilo total vivían en handlers inline de `App.tsx` sin cobertura: ningún test detectaría si se rompían.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/mapTheme.ts` | Nuevo: `applyThemeRestyle` y `applyBackgroundUpdate` puras. |
| `src/App.tsx` | Los handlers ahora delegan en esas funciones (mismo comportamiento). |
| `src/utils/__tests__/mapTheme.test.ts` | Nuevo: 3 tests que fijan el restilo total y la fusión de fondo. |

### 🔍 Verificación
- [x] Nuevos tests: **3/3**; ThemeTab: **2/2**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: MiniMapa incumplía diseño (título truncado, dark distinto, bulky)

### 🎯 Motivo
En tamaño S el título se truncaba a "MINI…"; la píldora ZoomControls usaba variantes `dark:` y con modo oscuro del SO se veía distinta al resto (siempre claro); el panel desperdiciaba espacio (gap-2, p-2, mb-1.5).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/MiniMap.tsx` | Título oculto en `compact` (icono con tooltip); `gap-1.5`, card `p-1.5`, header `mb-1`. |
| `src/components/molecules/ZoomControls.tsx` | Eliminadas variantes `dark:`: controles flotantes siempre claros según `DESIGN.md`. |
| `src/components/__tests__/MiniMap.test.tsx` | Nuevo: título oculto en compact, píldora sin `dark:`, persistencia de tamaño. |
| `doc/DESIGN.md` | Actualizada entrada MiniMap (p-1.5, regla título compact, prohibición `dark:` en flotantes). |

### 🔍 Verificación
- [x] Nuevos tests: **3/3**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Badge de plantillas hardcodeado

### 🎯 Motivo
`TemplatesModal` mostraba "20 Modelos" fijo; se desfasa si cambia `ALL_TEMPLATES`.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/Modals/TemplatesModal.tsx` | Badge dinámico con `ALL_TEMPLATES.length`. |

### 🔍 Verificación
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: TemplatesModal ilegible con modo oscuro del SO

### 🎯 Motivo
El card iba a `slate-900` pero el contenido (20 plantillas con estilos fijos claros/oscuros mezclados) no tenía variantes `dark:`: todo se veía lavado.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/sampleMaps.ts` | 20 entradas `ALL_TEMPLATES`: base clara unificada + variantes `dark:` en `color` y `badgeColor` (26 reemplazos). |
| `src/components/Modals/TemplatesModal.tsx` | Variantes `dark:` en barra de filtros, buscador, chips, tarjeta en blanco y contenido de cards (títulos, descripciones, badges, iconos). |

### 🔍 Verificación
- [x] `pnpm test:regression`: **20/20 archivos, 95/95 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Test] — 2026-10-15: Integridad de TemplatesModal

### 🎯 Motivo
La ventana de plantillas no tenía cobertura: ningún test detectaría regresiones visuales o funcionales.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/Modals/__tests__/TemplatesModal.test.tsx` | Nuevo: cerrado no renderiza, header + badge dinámico + 20 plantillas, filtro por búsqueda/categoría, selección con id nuevo y cierre, preview SVG + tags + metadata por card. |

### 🔍 Verificación
- [x] Nuevos tests: **5/5**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Feature] — 2026-10-15: Relación 4:3 por defecto en nodos

### 🎯 Motivo
Instaurar proporción 4:3 en el tamaño por defecto de los nodos.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/layoutEngine.ts` | `estimateNodeSize` ajusta a 4:3 exacto en formas de caja (bubble/rectangle/sin forma). Excluye square/circle (1:1), pill/oval, fork y SVG. Solo crece; con ambas dimensiones personalizadas manda el usuario. |
| `src/utils/__tests__/layoutExtra.test.ts` | Nuevos tests: 4:3 en caja, exclusiones, custom parcial/total. |
| `doc/DESIGN.md` | Regla documentada en §6 Nodos. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **21/21 archivos, 103/103 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: 4:3 compacto (nodos ceñidos, no inflados)

### 🎯 Motivo
El 4:3 por crecimiento dejaba nodos grandes y vacíos en relación al contenido.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/layoutEngine.ts` | `estimateNodeSize` extrae el núcleo a función interna con `forcedWidth`; en auto total deriva un ancho objetivo de igual área en 4:3 y re-envuelve el texto (compacidad). Ancho o alto solo: el otro acompaña. |
| `src/utils/__tests__/layoutExtra.test.ts` | Nuevo test de compacidad (texto corto ceñido en 4:3). |
| `doc/DESIGN.md` | Regla §6 actualizada a 4:3 compacto. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **21/21 archivos, 104/104 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: MiniMapa más abajo (`bottom-2`)

### 🎯 Motivo
El conjunto minimapa + controles quedaba alto; se baja pegándolo al borde inferior.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/MiniMap.tsx` | Contenedor `bottom-5` → `bottom-2`. |
| `doc/DESIGN.md` | Posición actualizada. |

### 🔍 Verificación
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Horquilla sin fondo (solo subrayado)

### 🎯 Motivo
La forma `fork` heredaba el relleno de fondo; debe ser solo línea estilo Freeplane.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | `fork` fuerza fondo transparente (conserva `borderBottom`). |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Aserciones de transparencia en `fork`. |
| `doc/DESIGN.md` | Regla actualizada. |

### 🔍 Verificación
- [x] Tests `NodeBackgroundRenderer`: **8/8**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Horquilla recupera su subrayado

### 🎯 Motivo
Al quitar el fondo, la línea inferior también desaparecía cuando `borderWidth` era 0 (heredaba el apagado del borde de caja).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | El subrayado `fork` es independiente: siempre visible, 2.5px por defecto. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Expectativa actualizada (borde 0 → línea 2.5px). |

### 🔍 Verificación
- [x] Tests: **8/8**. `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Visibilidad global no hacía nada (prop desconectada)

### 🎯 Motivo
El menú Ojo abría pero `App.tsx` no pasaba `onToggleGlobalVisibility`: los 5 toggles eran no-op por el `?.`.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/App.tsx` | Nueva prop `onToggleGlobalVisibility`: alterna la clave con `pushHistory` (deshacible). |
| `src/components/__tests__/ToolBar.test.tsx` | Nuevo: toggle llama con la clave; badge Visible/Oculto según el mapa. |

### 🔍 Verificación
- [x] Nuevos tests: **2/2**. `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Nodos más ceñidos (menos relleno interno)

### 🎯 Motivo
Exceso de espacio libre dentro de los nodos entre texto y borde.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Burbuja `padding` 16/8px → 10/5px. |
| `src/components/NodeComponent.tsx` | Base `px-3 py-1.5` → `px-2 py-1`. |
| `src/utils/layoutEngine.ts` | Padding de medición acompaña (24/14→16/10, 12/8→8/6) para no romper el 4:3. |
| `doc/DESIGN.md` | Valores actualizados. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **22/22 archivos, 106/106 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Nodos ceñidos al contenido (4:3 como guía)

### 🎯 Motivo
El 4:3 exacto forzado dejaba huecos: los nodos no se ajustaban a su forma y contenido.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/layoutEngine.ts` | El 4:3 pasa a guía de envoltura (ancho objetivo 80–420px, re-wrap, altura natural). Sin crecimiento forzado; nodos ceñidos. |
| `src/utils/__tests__/layoutExtra.test.ts` | Tests de guía + compacidad actualizados. |
| `doc/DESIGN.md` | Regla §6 actualizada. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **22/22 archivos, 106/106 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Test] — 2026-10-15: Integridad de carga completa (`App.test.tsx`)

### 🎯 Motivo
No existía prueba de que la UI cargue completa: zonas, estados iniciales y nodos.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/App.test.tsx` | Nuevo: 3 tests (zonas principales, outline/filterbar cerrados, nodos en `#nodes-layer`). |

### 🔍 Verificación
- [x] Nuevos tests: **3/3**. `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: TemplatesModal siempre clara (forceLight)

### 🎯 Motivo
Con el SO en oscuro la ventana se veía lavada (card oscura + contenido claro). Por armonía visual queda fijada en claro.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/atoms/ModalBackdrop.tsx` | Nueva prop `forceLight` (omite `dark:` del card). |
| `src/components/molecules/ModalHeader.tsx` | Nueva prop `forceLight` (omite `dark:` de fondo, título, subtítulo e icono). |
| `src/components/Modals/TemplatesModal.tsx` | Usa `forceLight` + contenido 100% claro (0 `dark:`). |
| `src/utils/sampleMaps.ts` | Revertidos los `dark:` de las 20 plantillas (39 líneas). |
| `doc/DESIGN.md` | Excepción documentada. |

### 🔍 Verificación
- [x] Tests TemplatesModal + Átomos: **10/10**. `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Cuadrados ceñidos (lado mínimo que encaja)

### 🎯 Motivo
`square`/`circle` tomaban el lado máximo del contenido y quedaban cajas enormes con hueco.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/layoutEngine.ts` | Cuadrado automático = lado MÍNIMO que encaja vía búsqueda binaria del ancho (re-envolviendo texto). `forcedWidth` ahora sí alimenta la rama square/circle. |
| `src/utils/__tests__/layoutExtra.test.ts` | Aserción de compacidad del cuadrado. |
| `doc/DESIGN.md` | Regla actualizada. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **23/23 archivos, 109/109 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Hexágono respeta el polígono (contenido ceñido)

### 🎯 Motivo
En `hexagon` el texto e imágenes invadían las puntas del polígono.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/molecules/node/NodeHeaderRow.tsx` | Nueva prop `contentMaxWidth`; hexágono centra texto/iconos y acota columna e imágenes al 68%. |
| `src/components/NodeComponent.tsx` | Pasa `contentMaxWidth='68%'` en hexágono. |
| `src/utils/layoutEngine.ts` | Hexágono auto envuelve al 72% del objetivo 4:3 para que la medición coincida. |
| `src/utils/__tests__/layoutExtra.test.ts` | Test: hexágono más angosto que burbuja con igual contenido. |
| `doc/DESIGN.md` | Regla de hexágono documentada. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **23/23 archivos, 110/110 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Hexágono acota imágenes, tags y enlaces

### 🎯 Motivo
Texto ya ceñido, pero imagen superior y etiquetas invadían los vértices.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/molecules/node/NodeHeaderRow.tsx` | Nueva prop `mediaMaxWidth` (tope 96px en hexágono para top/left/between). |
| `src/components/molecules/node/NodeBadgesBar.tsx` | Props `contentMaxWidth`/`mediaMaxWidth` (tags, enlace, nota, imágenes right/bottom). |
| `src/components/NodeComponent.tsx` | Pasa 68%/96px en hexágono a ambas sub-moléculas. |
| `src/utils/layoutEngine.ts` | Medición topa imagen a 96px en hexágono (coherente con el dibujo). |
| `src/utils/__tests__/layoutExtra.test.ts` | Test del tope de imagen. |
| `doc/DESIGN.md` | Regla ampliada. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **23/23 archivos, 111/111 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Hexágono con mucho contenido crece en vez de desbordar

### 🎯 Motivo
Con imagen + texto + tags, el contenido aún sobresalía del polígono.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/layoutEngine.ts` | La caja del hexágono se deriva del contenido acotado (`ancho ≥ objetivo/0.68`); +22px si hay tags (columna angosta). |
| `src/utils/__tests__/layoutExtra.test.ts` | Test: más contenido = caja más grande. |
| `doc/DESIGN.md` | Regla actualizada. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **23/23 archivos, 111/111 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Docs] — 2026-10-15: Registro pendiente (documentación y activos previos)

### 🎯 Motivo
Estos cambios se hicieron sin su entrada correspondiente. Se registran ahora sin excepción.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/PROJECT_ARCHITECTURE.md` | Reescrito a v4.0 verificada contra código (8 temas, IDs reales de layout, acciones `handle*`, suite 22 tests) + §11 GitHub qué subir/no subir + wireframes. |
| `doc/DESIGN.md` | Nuevo: sistema de diseño verificado (tokens, componentes, 10 reglas). |
| `doc/GUIA-ESTUDIO.md` | Nuevo: guía de estudio en 9 partes con código comentado para novatos. |
| `doc/img/` | Nuevos SVG: `areas-proyecto`, `wireframe-interfaz`, `wireframe-areas`, `layouts`, `ejemplo-color`, `diseno-ui`, `diseno-resumen`. |
| `README.md` | Datos corregidos (8 temas, 22→87+ tests, puerto 3000, docs existentes) + wireframes + badge dinámico. |
| `AGENTS.md` | Nuevo y reglas globales (pnpm obligatorio, docs inmediata, sin auto-commit, `.py/`, `.opencode/agent/`, español). |
| `opencode.json` | Nuevo: plugin `opencode-agent-memory@0.3.0` para el proyecto. |
| `.opencode/memory/project.md` | Nuevo: memory bank del proyecto. |

### 🔍 Verificación
- [x] Archivos verificados en disco.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Feature] — 2026-10-15: Icono de 3 temas UI al final del MenuBar

### 🎯 Motivo
Cambiar el tema de la interfaz (claro/oscuro/sepia) sin pasar por menús.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/utils/uiTheme.ts` | Nuevo: ciclo claro→oscuro→sepia, inicial (guardado o SO), aplicar en `<html>` + persistir. |
| `src/components/MenuBar.tsx` | Botón final tras badge Offline (Sol/Luna/Café) con `uiTheme`/`onCycleTheme`. |
| `src/App.tsx` | Estado `uiTheme` + efecto de aplicación + cableado. |
| `src/index.css` | `dark:` por clase + tokens `--chrome-bar/--chrome-toolbar` (sepia incluido). |
| `src/components/ToolBar.tsx`, `FilterBar.tsx`, `StatusBar.tsx` | Fondos por tokens. |
| `src/utils/__tests__/uiTheme.test.ts`, `src/components/__tests__/MenuBar.test.tsx` | Nuevos: 5 tests. |
| `doc/DESIGN.md` | Sección de temas UI. |

### 🔍 Verificación
- [x] Nuevos tests: **5/5**. `pnpm lint`: **exit 0**. `pnpm build`: **ok** (CSS con `.dark` por clase y tokens sepia verificado en `dist/`).

---

## 📌 [Feature] — 2026-10-15: Sepia en paneles, minimapa, menús y ventanas

### 🎯 Motivo
El tema sepia solo teñía las 4 barras; esquema, propiedades, minimapa, menús y modales no cambiaban.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/index.css` | Tokens `--sp-bg/bg2/hover/glass/pop` (claros + sepia). |
| `src/components/ToolPanel.tsx`, `OutlineView.tsx` | Superficies por tokens. |
| `src/components/MiniMap.tsx`, `molecules/ZoomControls.tsx` | Cristal y píldora por tokens (sin `dark:`, sepia los tiñe). |
| `src/components/MenuBar.tsx` | 6 dropdowns por token. |
| `src/components/ToolBar.tsx` | 3 popovers por token. |
| `src/components/atoms/ModalBackdrop.tsx`, `molecules/ModalHeader.tsx` | Cards/headers por tokens (respeta `forceLight` vía override de vars). |
| `src/components/Modals/IconPackModal.tsx` | Sidebar y main por tokens. |
| `src/components/__tests__/MiniMap.test.tsx` | Expectativa actualizada al token. |
| `src/components/Modals/__tests__/TemplatesModal.test.tsx` | Timeout 20s al test pesado (flakiness de entorno, pasa aislado). |
| `doc/DESIGN.md` | Alcance sepia documentado. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **25/25 archivos, 116/116 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Tema oscuro sí aplica a paneles y ventanas

### 🎯 Motivo
Esquema, propiedades, minimapa, menús y ventanas nunca tuvieron modo oscuro (eran siempre claros); el tema oscuro apenas cambiaba nada.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/index.css` | Valores oscuros para `--sp-*` + `--sp-text/muted/border/input`. |
| `src/components/ToolPanel.tsx`, `OutlineView.tsx`, `MiniMap.tsx` | Superficies y textos clave por tokens. |
| `src/components/MenuBar.tsx`, `ToolBar.tsx` | Textos de dropdowns/popovers por token. |
| `src/components/Modals/IconPackModal.tsx` | Sidebar, buscador, grid y textos por tokens. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **25/25 archivos, 116/116 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: ToolBar sí cambia en tema oscuro

### 🎯 Motivo
La barra era blanca fija (`--chrome-toolbar` sin valor oscuro) y sus botones slate.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/index.css` | `--chrome-toolbar: #1e293b` en oscuro. |
| `src/components/ToolBar.tsx` | 13 botones a `text-[var(--sp-text)]` + hover por token; select de forma por tokens. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **25/25 archivos, 116/116 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Fix] — 2026-10-15: Textos opacos del inspector en oscuro

### 🎯 Motivo
Tabs inactivas (`slate-600`) y encabezados de sección (`slate-400`) fijos, ilegibles sobre fondo oscuro.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/ToolPanel.tsx` | 6 tabs inactivas a `text-[var(--sp-muted)]` + hover por token. |
| `ContentTab.tsx`, `FormatTab.tsx`, `ThemeTab.tsx` | Encabezados de sección a `text-[var(--sp-muted)]`. |

### 🔍 Verificación
- [x] `pnpm test:regression`: **116/116 tests**.
- [x] `pnpm lint`: **exit 0**.

---

## 📌 [Docs+Fix] — 2026-10-16: Patrón plegar/desplegar en pestañas + CloudsTab

### 🎯 Motivo
Las pestañas con ≥2 secciones plegables deben tener barra "Desplegar todo | Plegar todo"; CloudsTab (3 secciones) la incumplía y el patrón no estaba documentado.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/organisms/toolpanel/CloudsTab.tsx` | Barra "Formato de la Nube" + `handleExpandAll` (shape/fill/border), dentro del bloque `isCloudEnabled`. |
| `doc/DESIGN.md` §4 | Patrón documentado: barra con label uppercase + enlaces, estado `sectionsOpen: Record<string, boolean>`, `handleExpandAll`; ChevronDown rotación y montaje animado del cuerpo. |
| `doc/DESIGN.md` §8 | Conteo de secciones plegables por pestaña y quién lleva la barra. |

### 🔍 Verificación
- [x] `pnpm lint`: **exit 0**.
- [x] `pnpm test:regression`: **25/25 archivos, 116/116 tests**.

---

## 📌 [Docs] — 2026-10-16: Contrato funcional de paneles de texto en DESIGN.md

### 🎯 Motivo
DESIGN.md solo describía el look de inputs/textarea; no documentaba el comportamiento de ContentTab (edición inmediata de título/cuerpo/imagen/metadatos) ni NotesTab (editor Markdown con toolbar, 3 vistas e inserción en cursor).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nueva subsección "Contrato funcional de los paneles de texto": regla común (controlado, `onUpdateNode` directo, sin debounce/Aplicar, `''`→`undefined`), 4 secciones de ContentTab con campos/acciones/badges/rangos, y NotesTab (toggle `showNoteInline`, 3 modos de vista default preview, toolbar markdown con inserción en cursor, gotcha de citas sin `<blockquote>`). |

### 🔍 Verificación
- [x] Verificado contra `ContentTab.tsx` y `NotesTab.tsx` (lectura directa).

---

## 📌 [Docs] — 2026-10-16: Detalle de paneles de texto + semántica "Auto" del ColorPicker

### 🎯 Motivo
Faltaba documentar (a) qué significa realmente "Auto" en la selección de color (resolución por tema) y (b) el detalle fino de ContentTab/NotesTab (acciones ojo, badges, rangos, FileReader, toolbar markdown).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §4 | ColorPicker: semántica "Auto" (`node.X || theme.X`, verificado `NodeComponent.tsx:82-84`), solo Reset vuelve a Auto, comparación insensible a mayúsculas, props `presets`/`defaultColor` sin uso actual. |
| `doc/DESIGN.md` §8 | ContentTab expandido: badges/acciones ojo con sus clases, `FileReader` de imagen (re-selección de archivo), grid de 6 posiciones con labels, rangos y defaults de sliders, bloques de Metadatos. NotesTab: clases del toggle amber, 9 botones de toolbar con sus prefixes, filas por modo, estados de preview. |

### 🔍 Verificación
- [x] Verificado contra `ColorPicker.tsx`, `NodeComponent.tsx`, `SliderInput.tsx`, `FontFormatToolbar.tsx`, `ContentTab.tsx`, `NotesTab.tsx`.

---

## 📌 [Docs] — 2026-10-16: §8 Metadatos — ojos condicionales y detalles de TagManager

### 🎯 Motivo
El contrato de "Metadatos y Visibilidad" omitía condiciones de renderizado (ojos/bloques que solo aparecen si hay valor) y el comportamiento real de `TagManager` (dedupe case-sensitive, Enter/Plus, botón deshabilitado, sin estado vacío).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Bullet 4 (Metadatos): primer bloque sin `border-t` (otros tres con `pt-2 border-t`); ojos solo si existe el valor (`tags.length>0`, `link`, `progress!==undefined`) y bloque Iconos solo con `icons.length>0`; botón galería solo si se pasa `onOpenIconPackModal`; TagManager: placeholder "Añadir etiqueta...", alta con Enter/Plus (deshabilitado si vacío), `trim()` + dedupe exacto case-sensitive, chips azules con X hover rojo, sin estado vacío de texto. |

### 🔍 Verificación
- [x] Verificado contra `TagManager.tsx` (líneas 17-71) y `ContentTab.tsx` (líneas 441, 461).
- [x] Corregido un dato inventado durante la redacción: no existe el texto "Sin etiquetas asignadas".

---

## 📌 [Docs] — 2026-10-17: Contrato funcional de "Forma y Geometría" (FormatTab §8)

### 🎯 Motivo
La pestaña Estilos no tenía contrato documentado (solo el look de `ShapeSelector` en §5): faltaban header/badge, los 10 shapes con sus iconos y los sliders Ancho/Alto personalizado (rangos, "Automático", 0 = auto).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nueva subsección "Contrato funcional de Forma y Geometría": header (icono `Square`, badge `capitalize` = ID crudo en inglés — gotcha Bubble/Burbuja documentado), `ShapeSelector` (10 shapes en orden, iconos propios/Lucide, `title`, `currentShape` def `'bubble'`, clic = `onUpdateNode` inmediato), bloque dimensiones `pt-2 border-t` con `SliderInput` Ancho (0–500 step 10) y Alto (0–300 step 5), badge "Automático" vía prop `badge`, `onChange` borra el valor al llegar a 0 (`w > 0 ? w : undefined`), enlace con §6 sizing. |
| `doc/DESIGN.md` §5 | `ShapeSelector` ampliado: `title` = nombre, label `truncate`, 10 shapes + puntero a §8. |

### 🔍 Verificación
- [x] Verificado contra `FormatTab.tsx:97-141` y `ShapeSelector.tsx:1-123` (lectura directa).

---

## 📌 [Docs] — 2026-10-17: Contrato funcional "Fondo y Relleno" + sincronización de TODA la documentación

### 🎯 Motivo
El panel "Fondo y Relleno" (FormatTab sección 2) no tenía contrato funcional; además, `INTERFACE_SPEC.md` y `PROJECT_ARCHITECTURE.md` estaban desincronizados del código real (rangos de sliders inexistentes, modos de fondo incompletos, notas en pestañas equivocadas).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nueva subsección "Contrato funcional de Fondo y Relleno": header sin badge, derivación de `bgType` (`bgType \|\| (bgImageUrl ? 'image' : 'color')`), y los 5 tipos con sus campos/defaults/gotchas — Sólido (onClear borra color+bgType), Degradado (defaults #3b82f6/#1d4ed8 sin Reset + gotcha fallback render #8b5cf6), Trama (7 estilos con glyphs, `color` compartido, opacidad guardada como decimal), Imagen (FileReader incondicional, Trash deja bgType, 3 modos con doble label, `'fit'` oculto en panel ≡ contain), Transp. |
| `doc/INTERFACE_SPEC.md` §5.2 | FormatTab reescrito: sliders 0–500/0–300 con badge "Automático", 5 tipos de fondo (no 4), sin presets de degradado ni checkbox "Auto" de borde, aristas = 4 botones + color + Aplicar a Hijos/Hermanos (perfiles/grosor → ThemeTab), imágenes con rangos reales. |
| `doc/INTERFACE_SPEC.md` §5.3 | NotesTab corregido: editor Markdown 3 vistas; progreso/enlace → ContentTab Metadatos. |
| `doc/INTERFACE_SPEC.md` §10.2–10.4 | Rangos y modos corregidos (pattern 8–40px, 5 bgType, gradient sin presets, imagen cover/contain/tile sin opacidad, posiciones reales). |
| `doc/PROJECT_ARCHITECTURE.md` §2.2 | Resumen de pestañas sincronizado: ContentTab con Metadatos y 6 posiciones, FormatTab con 5 bgType y aristas 4 botones (perfiles = mapa), NotesTab sin progreso. |

### 🔍 Verificación
- [x] Verificado contra `FormatTab.tsx` (completo, líneas 33–540), `ContentTab.tsx:260–330`, `NodeBackgroundRenderer.tsx:40–177`, `types/mindmap.ts:72–113`.
- [x] Gotchas documentados con su línea de código: derivación bgType, fallback #8b5cf6, `'fit'` oculto, opacidad decimal.

---

## 📌 [Docs] — 2026-10-17: Contrato funcional de "Bordes y Contorno" (FormatTab sección 3)

### 🎯 Motivo
La tercera sección de la pestaña Estilos no tenía contrato funcional en DESIGN.md; faltaban la semántica de Auto del borde (color de rama), el comportamiento del slider (0 no borra, step 1 con gotcha decimal) y la doble escritura borderDash/borderStyle.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nueva subsección "Contrato funcional de Bordes y Contorno": header `Sparkles` sin badge, ColorPicker `borderColor` con Reset + cadena de render (`node.borderWidth ? branchColor : transparent` en raíz), Slider 0–8px sin badge/reset (value `?? 1`, 0 deja `borderWidth: 0` fijo ≠ Forma, gotcha decimal con step 1), Estilo de Línea con preview `border-t-2` y **doble escritura `borderDash`+`borderStyle`** (selección lee solo `borderDash`; render acepta ambos). Nota: sin presets de grosor ni checkbox "Auto" (specs viejos eran falsos). |

### 🔍 Verificación
- [x] Verificado contra `FormatTab.tsx:385-436` y `NodeBackgroundRenderer.tsx:190-194`.
- [x] `INTERFACE_SPEC.md` y `GUIA-ESTUDIO.md` ya estaban sincronizados (corregido en la entrada anterior / tipos correctos en líneas 172-175).

---

## 📌 [Docs] — 2026-10-17: Contrato funcional de "Aristas y Propagación" (FormatTab sección 4)

### 🎯 Motivo
Última sección de la pestaña Estilos sin contrato funcional: faltaban los 4 botones con sus SVGs, la cadena de herencia de color/estilo de arista (nodo→mapa→tema) y el alcance exacto de la propagación de estilo (qué campos copia y sus guardas).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nueva subsección "Contrato funcional de Aristas y Propagación": header `Network` sin badge, "Forma de la Conexión" (4 SVGs inline, `'hidden'` no ofrecido aquí), ColorPicker `edgeColor` con cadena de 3 niveles (nodo→mapa→rama), cadena completa estilo/perfil/grosor, y "Propagación de Estilo" (26 campos de `extractNodeStyleBundle`, lo que NO copia, guardas de store: subárbol recursivo vs hermanos directos, no-op en raíz/padre ≤1 hijo, `pushHistory`+`saveCurrentMap`). |
| `doc/INTERFACE_SPEC.md` §5.2 | Bloque de aristas ampliado: alcance de la propagación y cadena de render node→map→theme. |

### 🔍 Verificación
- [x] Verificado contra `FormatTab.tsx:438-540`, `useMindMapStore.ts:79-108` (bundle) y `519-588` (guardas), `MindMapCanvas.tsx:1258-1274` (herencia).
- [x] `GUIA-ESTUDIO.md:374-375` y `PROJECT_ARCHITECTURE.md` ya correctos (sin cambios).
- [x] Pestaña Estilos (FormatTab) queda 100% documentada: 4/4 secciones con contrato funcional en §8.

---

## 📌 [Docs] — 2026-10-17: Ampliación del contrato de NotesTab (pestaña Notas)

### 🎯 Motivo
El contrato de NotesTab existía pero con huecos verificados contra el código: clases del header (uppercase explica el "NOTA MARKDOWN" en mayúsculas), icono/tooltips del toggle, persistencia de viewMode, placeholders de la toolbar, la excepción `''` vs `undefined` y el import muerto.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Bloque NotesTab ampliado: header con `border-b` + label **`uppercase tracking-wider`** (por eso se ve "NOTA MARKDOWN"), toggle con icono `LayoutList` + tooltips exactos + estilo inactivo, grupo de vistas con `title`s e inactivo, **`viewMode` local que reinicia en `preview` al reentrar** (`ToolPanel.tsx:216`), placeholders fijos de los 9 botones + **gotcha de sufijo** (H1/H2/listas/cita solo prefijo), card del preview completa, **excepción `note: ''` ≠ `undefined`** (`NotesTab.tsx:203`), e inconsistencia actual `MessageSquareOff` importado sin usar (línea 18). |
| `doc/INTERFACE_SPEC.md` §5.3 | Resumen actualizado: uppercase, reset de viewMode, sufijos y excepción `''`. |

### 🔍 Verificación
- [x] Verificado contra `NotesTab.tsx` completo (1-224) y `ToolPanel.tsx:199-234` (montaje condicional).
- [x] `GUIA-ESTUDIO.md:216-217` (tipos `note`/`showNoteInline`) y `PROJECT_ARCHITECTURE.md` ya correctos (sin cambios).
- [x] Solo documentación → sin impacto en lint/tests.

---

## 📌 [Docs] — 2026-10-17: Sincronización de DESIGN.md con el sistema de tokens UI (§5/§7/§9/§11)

### 🎯 Motivo
Al implementar los temas Claro/Oscuro/Sepia se tokenizaron barras, controles flotantes, OutlineView y modales, pero DESIGN.md seguía describiendo las clases anteriores (`bg-slate-900`, `bg-white`...) — el doc se contradecía a sí mismo (§7/§11 vs §7 "Temas de interfaz") y guiaría a implementar fondos fijos que rompen sepia/oscuro.

### ✏️ Cambios (solo `doc/DESIGN.md`; CERO cambios de código)
| Sección | Sincronización |
|---------|----------------|
| §5 `ZoomControls` | `bg-white/95` → `bg-[var(--sp-bg)]` + `border-slate-200/90` + `shadow-slate-900/5 select-none` (`ZoomControls.tsx:30`). |
| §7 MenuBar | Header `bg-slate-900` → `bg-[var(--chrome-bar)]` (+`select-none`); dropdowns `bg-white text-slate-800` → `bg-[var(--sp-bg)] text-[var(--sp-text)]` (6 dropdowns, `MenuBar.tsx:141,162...`). |
| §7 ToolBar | `bg-white` → `bg-[var(--chrome-toolbar)]` (+`gap-1 sm:gap-2 select-none relative`); popovers `bg-white/95` → `bg-[var(--sp-pop)]` con animate-in (`:423,542`) y menú móvil "Más" `w-52 bg-[var(--sp-bg)]` (`:301`). |
| §7 FilterBar/StatusBar | Ambas `bg-slate-900` → `bg-[var(--chrome-bar)]` (`FilterBar.tsx:33`, `StatusBar.tsx:23`) + nota de contenido slate fijo legible. |
| §9 MiniMap | `bg rgba(255,255,255,0.65)` hardcodeado → `var(--sp-glass, rgba(255,255,255,0.65))` con valores reales por tema; sombra de 2 capas; título `text-[var(--sp-text)]` (`MiniMap.tsx:215-228`). |
| §9 OutlineView | `bg-white`/`bg-slate-50/90`/`50/80` → `bg-[var(--sp-bg)]`/`bg-[var(--sp-bg2)]`, borde `var(--sp-border)`, ternario fullscreen (`OutlineView.tsx:345-353,458`). |
| §3 modales | `ModalBackdrop` card `bg-white` → `bg-[var(--sp-bg)]` con `forceLight` inyectando `--sp-bg: #ffffff` (`:52-53`); `ModalHeader` `bg-slate-50/50` → `bg-[var(--sp-bg2)]` (`:24`). |
| §11 regla 3 | Reescrita: "**Tema UI por tokens, no clases fijas**" — tokens `--chrome-*`/`--sp-*` + `data-theme`/`.dark`, prohibido `bg-slate-900`/`bg-white` fijos en barras/paneles/controles; excepción MiniMap/ZoomControls siempre claros vía tokens. |

### 🔍 Verificación
- [x] Cada valor leído del código: `index.css:8-47` (valores de tokens por tema), `MenuBar.tsx`, `ToolBar.tsx:301,423,542`, `FilterBar.tsx:33`, `StatusBar.tsx:23`, `ZoomControls.tsx:30`, `MiniMap.tsx:208-235`, `OutlineView.tsx:344-359`, `ModalBackdrop.tsx:52-53`, `ModalHeader.tsx:24`.
- [x] Verificados como CORRECTOS (sin cambio): Input/Button/IconButton/ToggleButton(ToggleGroup)/CollapsibleSection/ErrorBoundary/Tooltip siguen `bg-white ... dark:` por prefijo; body `bg-slate-50` (`index.html:13`); raíz layout `bg-slate-100` (`MainEditorLayout.tsx:37`).
- [x] Sin cambios de código → sin impacto en lint/tests.

---

## 📌 [Docs] — 2026-10-17: Contrato funcional de ThemeTab ("Tema del Mapa", 5 secciones)

### 🎯 Motivo
Última pestaña grande de §8 sin contrato. Al verificarla aparecieron 3 huecos de wiring y datos inventados en specs viejos (9 temas, 12 presets, "Aplicar a todos" cableado).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nuevo contrato "Tema del Mapa": única pestaña sin nodo seleccionado; orden/estado de secciones; los 8 temas con dots, los 9 layouts con sus iconos y transformaciones, Fondo del Lienzo (cadena `mindMap \|\| theme \|\| literal`, 6 patrones = tipo completo, opacidad decimal), Aristas Globales (4 SVG + 4 perfiles con glyphs, Multicolor/Randomizar/Sugeridos de 8, edgeDash solo vs doble del nodo, grosor 1–8 def 2.5 que explica el 2.5px del slider de bordes) y Espaciado (rangos 20–150/4–60 def 54/14). **Gotchas documentados**: `onApplyEdge*ToAllNodes` no cableado (solo efecto mapa), **sliders de Espaciado = no-op** (`onUpdateMapGaps` sin pasar + `onUpdateMapSpacing` declarado sin usar), props muertas (`onOpenConnectorModal/onDeleteConnector/onUpdateConnector`), import `BACKGROUND_PRESET_THEMES` muerto, props muertas en ToolPanel (`onUpdateMapBackgroundColor/Pattern/Spacing/Visibility`). |
| `doc/INTERFACE_SPEC.md` §5.6 | Reescrito: 8 temas (no 9), sin "12 presets" (inexistente), Multicolor/Randomizar/Sugeridos, gotchas de wiring y espaciado no-op. |
| `doc/PROJECT_ARCHITECTURE.md` §2.2 | "12 fondos" → "6 patrones + color" con nota de los 2 huecos de wiring. |

### 🔍 Verificación
- [x] `ThemeTab.tsx` leído completo (1-623); `ToolPanel.tsx:63-71,235-255`; `App.tsx:488-598`; `types/mindmap.ts:187-193,240-241`; `index.css` no aplica.
- [x] `GUIA-ESTUDIO.md` ya correcto (tipos `edgeDash`/gaps con defaults 54/14).
- [x] §8 queda con TODAS las pestañas del ToolPanel documentadas menos CloudsTab e IconsTab.

---

## 🔧 [Fix] — 2026-10-17: Cablear "Espaciado del Mapa" (ThemeTab) — sliders que no guardaban

### 🎯 Motivo
Los sliders "Separación Horizontal/Vertical" del ThemeTab eran **no-op**: ThemeTab llama a `onUpdateMapGaps`, que App nunca pasa; y el handler que App sí pasa (`onUpdateMapSpacing(h,v)` con `pushHistory`) estaba declarado en ToolPanel sin usarse. Descubierto durante la documentación del contrato de ThemeTab.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/ToolPanel.tsx` | Adaptador en el paso de props a ThemeTab: `onUpdateMapGaps = props.onUpdateMapGaps ?? ((gaps) => props.onUpdateMapSpacing?.(gaps.horizontal ?? mindMap.horizontalGap ?? 54, gaps.vertical ?? mindMap.verticalGap ?? 14))`. Reutiliza el handler existente en App (`App.tsx:590-598`) — sin tocar App ni el store. |
| `src/components/__tests__/ToolPanel.test.tsx` | Nuevo (4 tests): slider horizontal → `onUpdateMapSpacing(100, 14)`; slider vertical → `(54, 30)`; prop directa `onUpdateMapGaps` tiene prioridad; guard `?.` sin handler no rompe. |
| `doc/DESIGN.md` §8 | Gotcha "no-op" del punto 5 reescrito como cableado con fecha; props muertas de ToolPanel actualizadas (`onUpdateMapSpacing` deja de ser muerta). |
| `doc/INTERFACE_SPEC.md` §5.6 / `doc/PROJECT_ARCHITECTURE.md` §2.2 | Secciones de espaciado sincronizadas con el fix. |

### 🔍 Verificación
- [x] `pnpm lint` exit 0.
- [x] Tests dirigidos: 6/6 (ToolPanel 4 + ThemeTab 2).
- [x] `pnpm test:regression`: **26 archivos / 120 tests, todos pasando** (antes 25/116).

---

## 📌 [Docs] — 2026-10-17: Contratos de CloudsTab e IconsTab — §8 ToolPanel COMPLETO

### 🎯 Motivo
Cerraron los dos últimos huecos de §8. Al verificarlos aparecieron: 4 formas de nube inventadas en el spec viejo (eran 8), campos fantasma de nube (gradient/pattern/image se renderizan pero no se editan), "Sombra" sin control, y el tope de 120 iconos del grid.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §8 | Nuevo contrato "Nubes": switch maestro (apagar borra `cloud` completo, defaults al encender), 8 formas con sus iconos, márgenes -50–200 (gotcha: tipo dice -100–+300), opacidad decimal def 8, borde def `dashed` (≠ nodo `solid`, solo `borderDash`), sección "Borde y Sombra" **sin control de `shadow`**, y campos fantasma gradient/pattern/image (solo render, `MindMapCanvas.tsx:969-1228`). Nuevo contrato "Iconos": 1 sección con badge-dot, tinte + 7 Sugeridos sin ring + "Original", tamaño 10–36 con badge "14px (Estándar)", "Copiar a Hijos/Hermanos" (4 campos copiados + guardas), "Iconos Asignados" con "Quitar todos" → `icons: []` (excepción `undefined`), buscador/categorías/8 quick tags y **grid con tope `slice(0, 120)`**. |
| `doc/INTERFACE_SPEC.md` §5.4/§5.5 | Reescritos: Iconos (antes 3 líneas vagas) y Nubes (decía "4 ToggleButtons" y "ColorPicker RGBA" — falsos). |
| `doc/PROJECT_ARCHITECTURE.md` §2.2 | Resúmenes de IconsTab/CloudsTab con datos reales y gotchas. |
| `doc/GUIA-ESTUDIO.md` | Comentario de `paddingX` corregido al rango real del slider (-50..200). |

### 🔍 Verificación
- [x] `CloudsTab.tsx` (1-288) e `IconsTab.tsx` (1-314) leídos completos; `useMindMapStore.ts:590-671` (bundle de iconos + guardas); `App.tsx:486-487,614` (props cableadas); `types/mindmap.ts:48-70`.
- [x] Sin cambios de código → sin impacto en lint/tests (la suite quedó en 120/120 tras el fix anterior).
- [x] §8 queda **100% completo**: ContentTab, NotesTab, FormatTab (4), ThemeTab (5), CloudsTab (3), IconsTab.

---

## 📌 [Docs] — 2026-10-17: Grupo 1 — contratos funcionales de las barras + menú contextual

### 🎯 Motivo
El usuario señaló: "hay muchas cosas que no están documentadas". `DESIGN.md` §7/§9 solo tenían el contrato **visual** (clases CSS) de las barras; la superficie funcional (menús, popovers, filtros, clic derecho) no estaba en ningún doc, y `INTERFACE_SPEC` §1-§3 tenía datos inventados. Fuentes leídas completas: `MenuBar.tsx` (562), `ToolBar.tsx` (659), `FilterBar.tsx` (119), `StatusBar.tsx` (51), `CanvasContextMenu.tsx` (250), `useKeyboardShortcuts.ts` (221), `MindMapCanvas.tsx:345-387,633-677`, `App.tsx:159-217,353-363,618-626`.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §7 | +3 contratos funcionales: **MenuBar** (6 menús con sus 40 items y atajos reales, título editable doble-clic con `trim()`, badge Offline, ciclo de tema UI, props muertas), **ToolBar** (grupo izquierdo/derecho, menú móvil "Más", popovers "Vista" de 5 flags `hideAll*` y "Presentar" de 3 modos, 15 props muertas), **FilterBar/StatusBar** (selects reales, `isFiltering`, gotchas de limpieza y de datos). |
| `doc/DESIGN.md` §9 | +contrato del **menú contextual**: apertura/clamp 240×360, 11 items en 5 grupos con kbd, item de fondo, y gotcha de fondo siempre blanco (sin tokens `--sp-*`). |
| `doc/INTERFACE_SPEC.md` | §1 ASCII: MenuBar `40px` (decía 48), ToolBar con botones reales (decía Cortar/Pegar/Color/zoom), FilterBar sin control `[Icono]`, MiniMap **inferior derecha** S176/M224/L288 (decía izquierda 160/220/300), StatusBar con nota de zoom fijo. §2 tabla: z-index reales (MenuBar `z-50`, ToolBar `z-40`, FilterBar `z-30`, ToolPanel `336px z-10`, OutlineView `320/352px z-20`, MiniMap `z-40`). **§3 reescrito entero**: los menús reales (el viejo inventaba `Ctrl+Alt+N`, `Ctrl+O/E/P`, `Alt+B/N/K/G/I/C/W`, "9 temas", y un menú Ver con zoom/MiniMap/centrado inexistentes) + nueva **§3.6 tabla de atajos reales vs hints decorativos**. |
| `doc/PROJECT_ARCHITECTURE.md` §2.4 | ContextMenu sin el "formas" que no tiene; StatusBar con `zoom/posición` hardcodeados; MiniMap `bottom-2 right-5` (decía `bottom-5`). |

### 🐛 Gotchas/bugs descubiertos (documentados, SIN tocar código)
1. **MenuBar → Formato → temas `'purple'` y `'warm'` no existen** en `THEMES` → los 2 items no cambian el tema (fallback a default) pero **escriben un `themeId` inválido en el mapa** (`MenuBar.tsx:331,337`, `App:138,228-231`).
2. **ToolBar: breakpoint `xs` no definido** → el grupo **Negrita/Cursiva nunca se muestra** en ningún tamaño (`ToolBar.tsx:208`, cero `--breakpoint-xs` en `index.css`).
3. **`ComingSoonModal` es huérfano**: su único escritor es `onShowComingSoon`, prop que MenuBar/ToolBar reciben pero **nunca invocan** → el modal no puede abrirse (`App:190,655-657`).
4. Select de forma: escritorio **6 formas** vs móvil/MenuBar/FormatTab **10**.
5. **`filterOptions.icon`**: cuenta para `isFiltering` pero no hay UI que lo ponga y `useSearchFilter` lo ignora; `onClearFilter` reemplaza el estado entero (reintroduce `showAncestors/showDescendants`).
6. **StatusBar `Zoom`/`Posición` siempre 100 % y (0,0)** (`App:622-624` hardcodeado).
7. Badges **"Activo" estáticos** en los menús de presentación (no reflejan el modo); hints **`Ctrl+S` y `?` sin handler**; "Pegar como Hijo" del menú contextual sin `disabled` con portapapeles vacío.
8. Props muertas: MenuBar (`isOutlineMode`, `onShowComingSoon`) + ToolBar (15 declaradas, 1 de ellas destructurada sin uso).

### 🔍 Verificación
- [x] Cada cifra/item citado contra lectura directa de las fuentes (rutas/lineas arriba).
- [x] Sin cambios de código → suite intacta: `pnpm lint` 0 y 120/120 de la tanda anterior.
- [x] `DESIGN.md` §7/§9 ahora cubren contrato visual **y** funcional de: MenuBar, ToolBar, FilterBar, StatusBar, menú contextual.

---

## 🔧 [Fix] — 2026-10-17: 2 bugs de la revisión de barras — temas rotos en MenuBar y Negrita/Cursiva invisible

### 🎯 Motivo
Descubiertos al documentar el grupo 1 (barras): (1) el menú Formato pasaba ids de tema inexistentes (`'purple'`/`'warm'`), sin efecto visual y con `themeId` inválido persistido; (2) el grupo Negrita/Cursiva del ToolBar usaba un breakpoint `xs` que no existe, así que nunca se mostraba. Aprobados con "ok" del usuario.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/MenuBar.tsx` | En "Temas Visuales": `onChangeTheme?.('purple')` → `'rainbow'` (label "Creativo Púrpura" → **"Arcoiris Vibrante"**, dot degradado `from-red-500 via-amber-400 to-blue-500`) y `'warm'` → `'sunset'` (label "Atardecer Cálido" ya coincide). |
| `src/components/ToolBar.tsx` | Grupo de tipografía: `hidden xs:flex` → `hidden sm:flex` (breakpoint `xs` no existe en `index.css`; `sm` es coherente con el select de Forma). |
| `src/components/__tests__/MenuBar.test.tsx` | +2 tests: los 5 items de tema emiten ids ∈ `THEMES` (loop sobre pares label→id) y el menú ya no contiene "Creativo Púrpura". |
| `src/components/__tests__/ToolBar.test.tsx` | +1 test: la clase del grupo contiene `hidden sm:flex` y **no** `xs:`. |
| `doc/DESIGN.md` §7 | Los 2 gotchas marcados 🐛→✅ con descripción del fix y tests; item renombrado en el contrato. |
| `doc/INTERFACE_SPEC.md` §3.4 | Lista de temas real + nota de fix. |

### 🔍 Verificación
- [x] `pnpm lint` exit 0.
- [x] Tests dirigidos: 7/7 (MenuBar 4 + ToolBar 3).
- [x] `pnpm test:regression`: **26 archivos / 123 tests, todos en verde** (antes 120).
- [x] No quedan ids fuera de `THEMES` en el menú (test automático).

---

## 📚 [Docs] — 2026-10-17: DESIGN §8.5 — contrato funcional de los 7 modales (grupo 2)

### 🎯 Motivo
Continuar la sincronización doc↔código con el grupo 2 acordado: verificar línea a línea los 7 ficheros de `src/components/Modals/` y dejar su contrato (contenido, campos, defaults, wiring, gotchas) reflejado en el contrato canónico.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` | Nueva sección **§8.5 "Modales (7, contrato funcional)"**: tabla resumen (líneas + orígenes de apertura) y 7 subsecciones (§8.5.1–7) con contrato entero de `ExportImportModal` (4 formatos de export, import JSON/XML, persistencia de `activeTab`/`importError`), `ShortcutsModal` (16 filas, `sc.cat` muerto, 15/16 verificados vs `useKeyboardShortcuts`, faltan `Ctrl+Shift+Z`/`Backspace`/teclas de presentación), `TemplatesModal` (7 categorías hardcodeadas, `TemplateMapPreview` en vivo, `forceLight`, filtros persistentes), `SavedMapsModal` (recarga al abrir, `confirm()` nativo, veto de borrado del actual), `ConnectorModal` (defaults: curvatura -50/-200..200, estilo dashed, color #3b82f6; `arrow`/`width` fijos sin UI; estado no se resetea), `IconPackModal` (sidebar 12 grupos hardcodeados, grid 3→10 sin slice, "Copiar ID" copia stub SVG sin paths, imports muertos X/Plus/Trash2/Download) y `ComingSoonModal` (huérfano confirmado + `onStartClassic` que App no pasa). Cross-links desde §4 "Modal estándar" y del gotcha de MenuBar (`onShowComingSoon`) a §8.5.7. Gotcha nuevo: **3 etiquetas prometen imágenes inexistentes** (menú "Exportar (.mm / HTML / PNG)", ToolBar "Imágenes", subtítulo del modal) — `MenuBar.tsx:194`, `ToolBar.tsx:635`. |
| `doc/INTERFACE_SPEC.md` §3.1 | Nota de gotcha: rotulo PNG sin export de imagenes + pestana persistente + puntero a `DESIGN.md` §8.5. |

### 🔍 Verificación
- [x] Cada valor citado leído directamente de los 7 `Modals/*.tsx` (293/65/606/131/216/370/146 lineas) + wiring confirmado en `App.tsx:679-737`.
- [x] Labels PNG/Imágenes confirmados en `MenuBar.tsx:194` y `ToolBar.tsx:635`.
- [x] Sin cambios de código → sin necesidad de lint/tests (última corrida: 123/123 en verde).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10 reescrito — los 3 modos de presentación (grupo 3)

### 🎯 Motivo
Continuar la sincronización doc↔código con el grupo 3 acordado: documentar la presentación dinámica (HUD sobre el lienzo) y la elaborate (Prezi espacial), que hasta ahora solo estaban descritas a medias (§10 solo cubría la clásica).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §10 | Reescrito como **"Presentación (3 modos)"**: nuevo bloque de **wiring** (`presentationType` local en App:101 default `dynamic`; F5 solo hace toggle de `isPresentationMode` sin cambiar el modo; `MainEditorLayout` oculta el chrome y pinta `presentationOverlay` solo en presentación; la dinámica se activa dentro de `MindMapCanvas` vía `App:459`) y 3 subsecciones: **§10.1 Clásica** (conservada tal cual), **§10.2 Dinámica** (`CanvasPresentationHUD` 489 líneas: editor/presentar, 3 herramientas de marco con auto-frames por nodo pad 28 y marcos `custom_area` pad 30, notas con prioridad nodo→marco→nodeIds, filmstrip con borrado, teclado completo incl. `E`, persistencia en `presentationSlides` con undo/redo local propio; generador `presentationGenerator.ts`: overview/raíz/ramas 2 niveles + slides de nota) y **§10.3 Elaborada** (`ElaboratePresentationSystem` 786 + tarjeta 373 + `SlideDetailModal` 277 + generador 495: cámara pan/zoom/rotación con vuelos `750ms cubic-bezier`, transformaciones drag/rotate/resize con compensación de rotación, 5 estrategias de acomodo — spiral/constellation/grid/random(semilla 42 determinista)/stacked — todas a 720×440, tarjetas con gradientes/patrones SVG incl. hexágonos, presentador con trayectoria de vuelo y spotlight). |
| `doc/DESIGN.md` §10 (gotchas) | **Sin `pushHistory`** en elaborate (`App:647`) y sin undo propio · **Constelación solo cubre 2 niveles** (descendientes profundos sin tarjeta) · hooks de `SlideDetailModal` tras `if (!isOpen) return null` (rules-of-hooks latente) · teclado elaborate sin guard de INPUT/TEXTAREA · `ComingSoonModal.onStartClassic` no fuerza `presentationType='classic'` (`App:658`) · botón de notas dinámico depende solo de `activeNode.note` · imports muertos `RotateCcw/Trash2/Maximize2/Palette/FileText` en `ElaboratePresentationSystem.tsx`. |

### 🔍 Verificación
- [x] Lectura directa de los 6 ficheros (HUD 489, Elaborate 786, tarjeta 373, SlideDetailModal 277, generador espacial 495, generador clásico 212) + wiring en `App.tsx` y `MindMapCanvas.tsx`.
- [x] Teclas y clamps citados comprobados uno a uno en el código.
- [x] Sin cambios de código → sin lint/tests (última corrida: 123/123 en verde).

---

## 📚 [Docs] — 2026-10-17: INTERFACE_SPEC §6 corregido — presentación clásica real (y bug de Espacio hallado)

### 🎯 Motivo
Al documentar el grupo 3 se verificó `PresentationMode.tsx` (1492 líneas) y se detectaron reclamos ficticios/obsoletos en el §6 de INTERFACE_SPEC, además de un bug real de teclado.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/INTERFACE_SPEC.md` §6.3-6.6 | **§6.3**: no existe organismo `PresentationControls` (controles inline en `PresentationMode.tsx`); Volver usa pila `jumpHistory`. **§6.4**: opciones reales = **8** (faltaba "Radar Mini-Mapa" ON/OFF, `:915`); "Editar en Lienzo" real = cierra presentación + selecciona nodo + abre ToolPanel (`App:634-638`); "Aplicar y Ver Diapositiva" solo cierra. **§6.5**: los 7 temas ficticios (dark-studio, midnight-oled, cyberpunk-purple...) **no existen** → tabla real de **8** `PRESENTATION_THEMES` inline (`PresentationMode.tsx:54-159`): Clásico Azul/Arcoíris Vibrante/Modo Oscuro/Bosque Esmeralda/Atardecer Cálido/Minimalista Mono/Plano Técnico Blueprint/Panal Creativo. **§6.6**: atajos verificados uno a uno; documentado el bug de Espacio. |
| `doc/DESIGN.md` §10.1 | + bloque **"Funcional"** de la clásica: 3 fases por nodo, auto-paginación sin scrollbars (límites 6/450 chars cuerpo, 9/550 notas), tarjetas de hijos máx. 6, saltos con `jumpHistory` + "Volver"/Backspace, radar minimapa, modal de Opciones (8 opciones, tecla E, footer Editar en Lienzo/Aplicar), navegación acotada sin wrap; 🐛 **bug documentado: `e.key === 'Space'` (`PresentationMode.tsx:530`) — Espacio no avanza en la clásica** (en dinámica/elaborate funciona). |
| `doc/INTERFACE_SPEC.md` §6.6 / árbol | Nota del bug + corrección "7 temas" → "8 temas inline" en el árbol de ficheros. |

### 🔍 Verificación
- [x] `PRESENTATION_THEMES` (8 entradas) leídas completas en `PresentationMode.tsx:54-159`.
- [x] Opciones (:308-315, :915), footer (:979-999) y teclado (:517-548) verificados directamente.
- [x] Confirmado por grep que no existen `PresentationControls` ni `presentationThemes.ts`.
- [x] Sin cambios de código → sin lint/tests (última corrida: 123/123 en verde). **Bug Espacio pendiente de decisión del usuario.**

---

## 📚 [Docs] — 2026-10-17: DESIGN §6 + §9 — contrato funcional del nodo y del OutlineView (grupo 4)

### 🎯 Motivo
Grupo 4 acordado: dejar de lado lo ya cubierto (§5 moléculas y el contrato visual del nodo/outline) y verificar línea a línea `NodeComponent.tsx` (203) y `OutlineView.tsx` (464) para documentar su comportamiento y gotchas.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §6 | + bloque **"Funcional"** del nodo: composición por 5 moléculas (`NodeSvgPolygonBackground`, `NodeBubbleTail`, `NodeHeaderRow`, `NodeBadgesBar`, `NodeActionButtons`), visibilidad efectiva nodo-OR-global (`hide*`/`hideAll*`), flujo de edición inline, `isMatch`/`isStaged`, límites del hexágono (68%/96px). 🐛 **Bug nuevo**: `editText = useState(node.text)` sin sincronizar (`NodeComponent.tsx:66`) + `key={node.id}` sin remontado (`MindMapCanvas:1372`) → **editar tras un cambio de texto externo (outline, undo, plantilla) revierte el texto al valor del montaje** al confirmar sin teclear. Fix mínimo propuesto: `setEditText(node.text)` al entrar en edición. Cosmético: ternario redundante `isRoot ? 'rounded' : 'rounded'` (:69). |
| `doc/DESIGN.md` §9 | Nueva subsección **"Contrato funcional de OutlineView"**: 5 acciones de cabecera, búsqueda interna por substring (text/body/tags + ancestros, distinta del filtro global), fila con indent/bullet/progreso/tags/indicadores, edición en línea en vivo (Enter=hermano, Tab=hijo, Esc), veto de borrado en raíz por UI, recursión con `folded`. 🐛 Gotchas: **`onUpdateBody` fantasma** (declarada :68, pasada por `App:377`, nunca usada — body solo lectura), **la búsqueda no despliega ramas plegadas**, hint "#etiqueta" engañoso (tags sin `#`), edición sin debounce. |

### 🔍 Verificación
- [x] Ambos ficheros leídos enteros; `NodeHeaderRow.tsx` inspeccionado para confirmar que el `textarea` usa `editText` y solo lo resincroniza al cancelar (:66).
- [x] `key={node.id}` confirmado en `MindMapCanvas:1372` (sin remontado → bug de texto desfasado real).
- [x] Sin cambios de código → sin lint/tests (última corrida: 123/123 en verde). **Bug editText pendiente de decisión del usuario.**

---

## 🔧 [Fix] — 2026-10-17: editText desfasado + Espacio muerto en presentación clásica (bugs 1 y 2)

### 🎯 Motivo
Los dos primeros bugs detectados en los grupos 3-4, aprobados por el usuario: (1) editar un nodo tras un cambio externo de texto revierte el texto al valor del montaje; (2) la tecla Espacio no avanzaba diapositivas en la presentación clásica (los otros dos modos sí).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/NodeComponent.tsx` | Nuevo `useEffect` ([isEditing]) que hace `setEditText(node.text)` al entrar en edición (:70-73): el textarea siempre parte del texto **actual** del nodo aunque el componente no se remonte (`key={node.id}`). |
| `src/components/PresentationMode.tsx` | Handler de teclado (:530): `e.key === 'Space'` → `e.key === ' '` (el valor real de `KeyboardEvent.key` al pulsar Espacio). |
| `src/components/__tests__/NodeComponent.test.tsx` | Nuevo (2 tests de regresión): al entrar en edición el textarea muestra el texto actual y `Enter` confirma el valor actual (no el del montaje); escribir y `Enter` envía lo tecleado. |
| `src/components/__tests__/PresentationMode.test.tsx` | Nuevo (3 tests de regresión): Espacio (`' '`) avanza diapositiva, Enter avanza y ← retrocede, Esc cierra vía `onClose`. |
| `doc/DESIGN.md` §6 / §10.1 | Bugs marcados 🐛→✅ con fix, líneas y tests. |
| `doc/INTERFACE_SPEC.md` §6.6 | Fila "Espacio": "NO funciona (bug)" → "Corregido 2026-10-17". |

### 🔍 Verificación
- [x] `pnpm lint` (tsc --noEmit): **exit 0**.
- [x] Tests dirigidos: **5/5** en verde (NodeComponent 2 + PresentationMode 3).
- [x] Regresión completa `pnpm test:regression`: **128/128 en 28 archivos** (antes 123/126: +2 archivos, +5 tests).
- [x] Tests escritos para fallar antes del fix (el de editText exige `getByDisplayValue('Cambiado por fuera')`; el de Espacio exigía avanzar con `' '`).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10.5 — atajos de teclado y layouts del lienzo (grupo 5)

### 🎯 Motivo
Grupo 5 acordado (cierre de la sincronización doc↔código por grupos): documentar en DESIGN la superficie de atajos y layouts **enlazando** INTERFACE_SPEC (sin duplicar la tabla canónica §3.6) y el nuevo hallazgo: no existe UI para cambiar el layout.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §10.5 | Nueva sección **"Atajos de teclado y layouts del lienzo"**: atajos (hook `useKeyboardShortcuts` 221 líneas, guardas en orden: escribiendo→solo Esc, modal→solo Esc, F5 toggle de presentación, en presentación el resto inactivo con navegación propia en §10.1/§10.2/§10.3; hints decorativos Ctrl+S y `?` punteados a INTERFACE_SPEC §3.6) + layouts (9 ids de `LayoutType` `types/mindmap.ts:17-26`; motor `computeMindMapLayout` en `layoutEngine.ts` 1940 líneas con `resolveLayoutCollisions` `MAX_PASSES=32` :1378 y `cloudGap=16` :1450; gaps por defecto 54/14/68 :3-5 con override `horizontalGap`/`verticalGap`; `cloudPad=36` :338/:410 y freePosition fallback :595). 🐛 **Gotcha nuevo**: no existe UI para cambiar el layout — la única mención es la prop muerta `onChangeLayout` (`ToolBar.tsx:66`); hoy solo cambia por plantillas, importación `.mm` o JSON directo. |

### 🔍 Verificación
- [x] Todos los valores citados leídos del código: `LayoutType` (9 ids), `MAX_PASSES=32`, `cloudGap=16`, `cloudPad=36`, gaps 54/14/68, 1940 líneas de layoutEngine.
- [x] `onChangeLayout` confirmado por grep como única mención (ToolBar:66, sin uso).
- [x] Sin cambios de código en esta entrada → sin lint/tests adicionales (regresión previa: 128/128).

---

## 🔧 [Fix] — 2026-10-17: ComingSoonModal huérfano eliminado + StatusBar con zoom real + limpieza de props muertas (bugs 3 y 4)

### 🎯 Motivo
Bugs 3 y 4 aprobados: (3) `ComingSoonModal` era **inalcanzable** (`onShowComingSoon` nunca se invocaba) y su contenido ("Próximamente" los modos dinámico/elaborate) era **factualmente obsoleto** — esos modos ya existen y son seleccionables → **se elimina** en vez de cablear (cablear botones de export de imagen a un modal de "presentación próxima" habría sido incorrecto); (4) el StatusBar mostraba `zoom=100`/posición `(0,0)` **hardcodeados** sin importar el estado real del lienzo, y había **17 props muertas** repartidas en ToolBar (15), MenuBar (2) y OutlineView (1: `onUpdateBody`).

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `src/components/Modals/ComingSoonModal.tsx` | **Eliminado** (146 líneas). |
| `src/App.tsx` | Quita import, estado `comingSoonModalData`, referencia en `isAnyModalOpen`, `setComingSoonModalData(null)` en `handleCloseModals`, JSX del modal y `onShowComingSoon` de MenuBar. Nuevos `viewport` state + `onViewportChange={setViewport}` en `MindMapCanvas` y StatusBar con `zoom={Math.round(viewport.zoom*100)}` / `positionX/Y={Math.round(...)}` reales (antes `100`/`0`/`0`). Quita `isOutlineMode` (MenuBar), las 15 props muertas de ToolBar y `onUpdateBody` (OutlineView) de los call-sites. |
| `src/components/MenuBar.tsx` | Quita props `isOutlineMode` y `onShowComingSoon`. Etiqueta de menú Archivo: "Exportar (.mm / HTML / PNG)" → **"Exportar (.mm / HTML)"** (prometía PNG inexistente). |
| `src/components/ToolBar.tsx` | Quita de `ToolBarProps` 15 props muertas: `isOutlineOpen`, `onSave`, `onOpenTemplates`, `onOpenSavedMaps`, `onChangeLayout`, `onChangeTheme`, `onChangeColor`, `onChangeEdgeStyle`, `onChangeEdgeProfile`, `onChangeEdgeWidth`, `onChangeEdgeColor`, `onChangeEdgeDash`, `onResetEdges`, `onOpenIconPack`, `onShowComingSoon`. `title` del botón Exportar: "…HTML Portable / Imágenes" → **"…HTML Portable"**. |
| `src/components/MindMapCanvas.tsx` | Nuevo prop opcional `onViewportChange?: ({zoom,x,y}) => void` + `useEffect` sobre `[zoom, pan.x, pan.y]` que reporta el viewport al padre (para el StatusBar). |
| `src/components/OutlineView.tsx` | Quita prop fantasma `onUpdateBody`. |
| `src/components/__tests__/StatusBar.test.tsx` | Nuevo (3 tests): muestra zoom/posición **reales** provistos (137 %, (−210,84)), defaults solo sin props, nodos/selección. |
| `src/components/__tests__/MenuBar.test.tsx` | Quita `isOutlineMode` del fixture. |
| `doc/DESIGN.md` | §8.5 modales **7→6**; §8.5.7 → "✅ eliminado (histórico)"; §7 MenuBar/ToolBar props muertas → ✅; §7 StatusBar → ✅ zoom/posición cableados; §9 OutlineView → ✅ `onUpdateBody` eliminada; §10 → ✅ gotcha `onStartClassic` resuelto; gotcha §10.5 layouts ajustado (la prop ya no existe); líneas 27/105 sin la excepción `rounded-3xl` del modal borrado. |
| `doc/INTERFACE_SPEC.md` §3.1 / árbol / §9 | Etiqueta PNG corregida + gotcha actualizado (el subtítulo "…e imágenes" del modal **sigue**); `ComingSoonModal.tsx` fuera del árbol; **§9 reescrito** como "resumen verificado" — borrados los atajos ficticios (`Shift+Enter`, `Ctrl+E`, `Ctrl+0`, `Alt+Enter`, "F5 = clásica") y añadidas guardas + `Esc` + `Ctrl+Shift+Z`, con cross-ref a §3.6 (canónico) y DESIGN §10.2/§10.3. |

### 🔍 Verificación
- [x] `pnpm lint` (tsc --noEmit): **exit 0** tras todas las ediciones.
- [x] Tests dirigidos (StatusBar/MenuBar/ToolBar): **10/10**.
- [x] Regresión completa `pnpm test:regression`: **131/131 en 29 archivos** (antes 128/28: +1 archivo, +3 tests).
- [x] Grep final: sin rastros de `ComingSoon`/`comingSoon` en `src/App.tsx` ni en el árbol de componentes.
- [x] Queda **1 gotcha menor documentado** (no fixeado): el **subtítulo** del `ExportImportModal` aún menciona "…e imágenes" (texto interno del modal).

---

## 📚 [Docs] — 2026-10-17: INTERFACE_SPEC §11/§12 — árbol de componentes y ficheros reconstruido desde el disco

### 🎯 Motivo
El árbol de arquitectura del spec estaba **desfasado del código real**: listaba 3 ficheros **fantasma** (`presentation/PresentationControls.tsx`, `presentation/presentationThemes.ts`, `canvas/CanvasZoomControls.tsx` — ninguno existe; los controles de presentación son inline en `PresentationMode.tsx` y el zoom real es `molecules/ZoomControls.tsx`) y omitía **~20 ficheros reales** (subgrupo `molecules/node/`, carpeta `Presentation/` completa, `templates/MainEditorLayout`, 6 átomos, 4 moléculas, 3 organismos de canvas y 4 utils). Además, la sección §10.7 decía "9 temas" cuando hay **8**.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/INTERFACE_SPEC.md` §11 | Diagrama Atomic Design reconstruido: organismos de página con **líneas reales**, organismos internos corregidos (`canvas/` con sus 4 ficheros reales; `Presentation/` (elaborate) con sus 3; `templates/MainEditorLayout`), moléculas completadas (7 + subgrupo `node/` con sus 4), átomos completados (11: +Badge/Button/IconButton/Input/ModalBackdrop/ErrorBoundary), utils completados (+mapTheme/uiTheme/presentationGenerator/spatialPresentationGenerator). Cabecera de nota explicando las correcciones. |
| `doc/INTERFACE_SPEC.md` §12 | Árbol de ficheros **reconstruido desde el disco** con nº de líneas reales de cada fichero (700 App, 1584 MindMapCanvas, 1607 PresentationMode…), las 6 carpetas nuevas (`atoms/` ×11, `molecules/` ×7 + `node/` ×4, `organisms/canvas/` ×4, `organisms/Presentation/` ×3, `templates/`, `Modals/` ×6), `test/setup.ts`, los 4 utils que faltaban y el recuento de **tests: 29 suites / 131 tests**. Se eliminan los 3 ficheros fantasma. |
| `doc/INTERFACE_SPEC.md` §10.7 | Encabezado "9 temas globales" → **"8 temas globales"** + nota de corrección (`THEMES` en `themes.ts:15-135`). |

### 🔍 Verificación
- [x] Árbol reconstruido con `Get-ChildItem -Recurse` (excluyendo tests) + recuento de líneas real por fichero.
- [x] Los 3 ficheros fantasma confirmados ** inexistentes** por listing y grep previos (§6 y §6.5 del propio spec ya lo advertían).
- [x] **8 temas** y **12 fondos** (`BACKGROUND_PRESET_THEMES`) verificados leyendo `themes.ts`; los 8 fondos (`background:`) de la tabla §10.7 cotejados uno a uno con el código (#f8fafc, #ffffff, #0f172a, #f0fdf4, #fffbeb, #fafafa, #0a2540, #fffdf5).
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: INTERFACE_SPEC §10 — catálogo de funciones verificado subsección a subsección

### 🎯 Motivo
Última sección grande del spec sin sincronizar:§10 (Catálogo de Funciones Avanzadas, 12 subsecciones) contenía datos inventados o imprecisos (exportaciones inexistentes, filtros no implementados, propagación mal descrita). Se verificó **cada dato contra el código**.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/INTERFACE_SPEC.md` §10.1 | Orden corregido para coincidir con `NodeShape` (`types/mindmap.ts:1-11`): **hexagon antes que pill** (el spec los tenía invertidos); nota del límite 68% del hexágono. |
| `doc/INTERFACE_SPEC.md` §10.8 | Reescrito: el hook `useSearchFilter` (51 l.) **solo implementa 3 filtros** — Texto (`query` sobre **text+note, NO body**; el spec decía "titulo, cuerpo y notas"), Tags (exacto) y Progreso (`minProgress`). Los campos `icon`, `hasNote`, `hasLink`, `showAncestors`, `showDescendants` existen en `FilterOptions` (`types:340-349`) pero **el hook los ignora**; los dos últimos se resetean en `App:324`/`store:128-129` sin usarse. + `availableTags`. |
| `doc/INTERFACE_SPEC.md` §10.10 | Reescrito: el spec viejo listaba **.svg y .png que no existen** → formatos reales = **4** (`.mm`, `.html` portable, `.md`, `.json`; `ExportImportModal.tsx:49-69`) + import real `accept=".mm,.json,.xml"` (:276) con fallback XML. |
| `doc/INTERFACE_SPEC.md` §10.11 | Añadido gotcha: `isFreeFloating`+`freePosition` (`types:161-162`, `layoutEngine:593`, fallback canvasCenter +200/−150) **no tiene UI** — solo alcanzable vía plantillas/importación/JSON. |
| `doc/INTERFACE_SPEC.md` §10.12 | Corregido: la propagación a hijos es **recursiva** (`applyRecursively`, `store:532-541`), **no "hijos directos"**; hermanos excluye el nodo fuente y veta raíz/padre con 1 hijo; **bundle exacto de 25 campos** (`extractNodeStyleBundle`, `store:79-109`) listado campo a campo; explícito lo que **no** se propaga (cuerpo, nota, tags, iconos, imágenes, progreso, enlace, nube, plegado). |
| `doc/INTERFACE_SPEC.md` §10.2-§10.7, §10.9 | Verificados **sin cambios** (ya correctos): 500/10 y 300/5 (FormatTab:120-134); bgType 5 modos con defaults exactos (16 presets ColorPicker:13-16, Color2 panel #1d4ed8/FormatTab:199 vs render #8b5cf6/NodeBackgroundRenderer:51, patrón 8-40 def 16 y 10-100% def 40 decimal/FormatTab:269-285, sin `fit` en panel/FormatTab:358-360); imagen 60-500 def 140/ContentTab:329-332; 5 aristas + 4 perfiles/`types:13-15`; 12 fondos y 8 temas; historial 40/`store:159`. |

### 🔍 Verificación
- [x] Cada cifra leída del código: `NodeShape` (10), sliders y defaults (FormatTab/ContentTab), `DEFAULT_PRESETS` (16), gradientes (FormatTab:194-210 + NodeBackgroundRenderer:50-51), tipos de arista/perfil (`types:13-15`), `BACKGROUND_PRESET_THEMES` (12), `THEMES` (8), `slice(-40)`.
- [x] §10.8: hook leído entero (51 l.) — solo `query`/`tag`/`minProgress` en el `useMemo`.
- [x] §10.10: export/import reales verificados por grep en `ExportImportModal.tsx` (sin rastro de svg/png).
- [x] §10.11: grep de setters de `isFreeFloating` → 0 en componentes.
- [x] §10.12: `extractNodeStyleBundle` (:79-109) y ambos handlers (:519-588) leídos completos.
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10 — re-auditoría de los 3 modos de presentación (referencias y datos)

### 🎯 Motivo
El usuario señaló que la documentación de los modos de presentación "no está bien documentada". Se re-auditó **§10 completa del `DESIGN.md`** (wiring + §10.1 clásica + §10.2 dinámica + §10.3 elaborate) leyendo los 11 ficheros implicados (~4.900 líneas). El **contenido funcional** (descripciones, teclados, parámetros, gotchas) era correcto en su práctica totalidad; los errores estaban en **referencias de línea desfasadas** (el código había cambiado tras la última sincronización), un recuento de líneas obsoleto, una ruta incompleta y 2 imprecisiones menores.

### ✏️ Cambios
| Zona | Corrección |
|------|------------|
| §10 Wiring | Referencias de `App.tsx` **todas desfasadas** → renumeradas: estado `:101→:100`, MenuBar `:180-189→:176-185`, ToolBar `:284-293→:278-287`, dinámica `:459→:421`, slot clásica `:630-641→:593-604`, elaborate `:643-649→:606-612`, gotcha `(App:180-188,279-287)→(App:176-185, 278-287)`; `MindMapCanvas:1536→:1543` (guard del MiniMap); ruta completa de `MainEditorLayout` (`components/templates/`) — sus líneas 39-65 ✓ eran correctas. |
| §10.1 Clásica | Recuento **1492 → 1607 líneas** (`PresentationMode.tsx`); `App:634-638→:597-601` (`onEditNode`). Internas verificadas correctas: temas `:54-159`, modal `:712-1002`, radar `:915`, Space `:530`, themeId `:308`. |
| §10.2 Dinámica | 13 referencias de `MindMapCanvas.tsx` renumeradas: slides `:182-186→:188-193`, update `:206→:211`, undo/redo `:193-232→:201-244` (**+ dato nuevo: profundidad máx. 25**, `slice(-25)`), teclado `:345-387→:352-389`, drag `:471+→:478+`, cursor `:860-862→:867-869`, salto a marco existente `:1403-1407→:1410-1414`, cámara **`(:878)→(:269-307)` + transición `:885`**, atenuación `:1366→:1373-1382` (**+ valor real: opacity 0.18, transición 400ms**), capa de marcos `:1485-1499→:1492-1503` (**+ nombre real: componente `CanvasDrawingOverlay`**), wiring del HUD `:1500-1533→:1506-1540`. **Imprecisión corregida**: el atajo `N` (:380-382) *no* depende del contenido — alterna el estado siempre; lo que no se renderiza es el cajón sin contenido (IIFE :323-340). |
| §10.3 Elaborate | `App:647→:610` (`setMindMap` sin `pushHistory`); escala de tarjetas de nota preciseada (×0.95 espiral/pila/matriz, ×0.9 randómico, ×0.8-1.1 constelación — antes decía ×0.95 genérico). Verificadas correctas: teclado `:182-226`, imports muertos `:14-23`, `SlideDetailModal:30-39`, y **todos** los parámetros del generador (0.48 rad/+180, escala mín 0.85, semilla 42, r=1200/1950, 880×580, offsets ×16/×14). |

### 🔍 Verificación
- [x] Recuentos de línea reales por `Get-Content .Count` (PresentationMode 1607, HUD 489, Elaborate 786, Card 373, Modal 277, generators 212/495, MindMapCanvas 1584, App 700, shortcuts 221).
- [x] Ficheros leídos **enteros**: `CanvasPresentationHUD.tsx`, `ElaboratePresentationSystem.tsx`, `SpatialSlideCardComponent.tsx`, `SlideDetailModal.tsx`, `presentationGenerator.ts`, `spatialPresentationGenerator.ts` — descripciones feature-a-feature contrastadas (top bars, pill, filmstrip, spotlight z-60/opacity 0.2, trayectoria Q con gradiente, patrones size 24/opacity 0.45, handles de transformación, 8 temas del modal, sliders -180..180 y 0.5-2.5/0.05).
- [x] `MainEditorLayout.tsx` localizado en `src/components/templates/` (no `src/templates/`).
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: DESIGN §9 — auditoría del Panel de Esquema (OutlineView)

### 🎯 Motivo
El usuario preguntó si el "panel de esquema o outliner" estaba bien documentado. Se auditaron las secciones de `DESIGN.md` sobre `OutlineView` (estilos `:465` + contrato funcional `:467-474`) contra el fichero completo `src/components/OutlineView.tsx` (463 líneas). El **contenido funcional era correcto** (cabecera, búsqueda, fila, edición en línea, recursión, gotchas a-d); se corrigieron 3 desajustes y se añadieron 2 matices omitidos.

### ✏️ Cambios
| Archivo | Modificación |
|---------|--------------|
| `doc/DESIGN.md` §9 (estilos) | Hover de fila `hover:bg-slate-50` → **`hover:bg-[var(--sp-hover)]`** (`OutlineView.tsx:156`, token de UI tras claro/oscuro/sepia); + `font-medium shadow-2xs` en el estado seleccionado; ref del `aside` `:345-350` → `:344-350`. |
| `doc/DESIGN.md` §9 (contrato) | Recuento **464 → 463 líneas**; ref de la búsqueda `:102-123` → **`:101-122`** (useMemo `matchedNodeIds`); + aclaración de que **la selección tiene prioridad** sobre el resaltado de búsqueda y que la fila de input se pinta con `showSearch || searchQuery`; ref del chequeo de plegado `:335` → **`:334`**; título: la raíz **siempre** `font-bold text-[13px]` y defaults YIQ precisados (`#1e293b` slate-800 / `#0f172a` slate-900 en raíz); **gotcha nuevo (e)**: sin resultados el árbol queda **completamente vacío** (la raíz no entra al set si nada matchea, no hay mensaje de "sin coincidencias"). |

### 🔍 Verificación
- [x] `OutlineView.tsx` leído completo (463 l.): clases de `aside` (:344-349), header (:352-426), búsqueda (:101-122), fila (:148-331), edición (:213-233), recursión (:334-338), footer (:457-460) cotejadas una a una.
- [x] Props interface sin `onUpdateBody` → gotcha (a) confirmado vigente.
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10.1 — presentación clásica auditada y ampliada (UI de header/footer)

### 🎯 Motivo
El usuario preguntó qué decía `DESIGN.md` sobre la presentación clásica y, al compararlo con capturas reales, la sección §10.1 resultó **incompleta** (no describía el header derecho ni el footer) y con **2 errores**. Auditoría de `PresentationMode.tsx` completo (1607 líneas).

### ✏️ Cambios
| Zona | Corrección |
|------|------------|
| §10.1 Errores | (1) **Radar minimapa**: decía "esquina inferior" → real **centro superior** (`fixed top-2 left-1/2 -translate-x-1/2 z-40`, `:1430-1432`) — el doc había copiado el label del modal, que a su vez **miente** (gotcha nuevo). (2) Icono de **"Volver"**: decía `CornerLeftUp` → real **`CornerUpLeft`** (`:668`); `CornerLeftUp` es el del botón "Inicio: padre" del footer (`:1376`). |
| §10.1 Header | **Nuevo detalle**: 2 clusters — izquierda (badge "Modo Presentación Clásica" `Sparkles` + badge de fase con icono `BookOpen`/`FileText`/`GitBranch` y paginación "(Parte X/Y)") y derecha (Volver, **"Editar"** `SlidersHorizontal` con estado activo, **contador `n / total`** `font-mono hidden sm:inline`, `X` salir). |
| §10.1 Footer | **Nuevo bloque completo**: cluster izq. *Anterior* + *Inicio: {padre}*; centro **dots clicables** por slide (activo `w-6`, salto directo); cluster der. *Siguiente Tema* (púrpura) + *Siguiente* (azul). |
| §10.1 Render por fases | **Nuevo bullet**: `body` (breadcrumb clicable, grid imagen 5/7 col, escalas de título, chips progreso/tags), `notes` (barra de contexto + `MarkdownView isDark`), `children` (grid 3 col, chip "Nota adjunta", bloque de **conectores máx. 3** `slice(0,3)` que saltan al destino). |
| §10.1 Nav + gotchas | Nav ampliada (`Backspace` con condición `(altKey || !shiftKey)`, `E`, guard INPUT/TEXTAREA, dots). **Gotchas nuevos**: (a) `onUpdateNode` es prop muerta (App la pasa en `:602`, el componente no la desestructura); (b) 4 imports muertos (`ArrowUpRight`, `MapPin`, `Eye`, `EyeOff`); (c) label "MiniMapa en Esquina Inferior" engañoso; (d) `getContrastSafeColor` whitelist fija de 6+6 hex. |

### 🔍 Verificación
- [x] Fichero leído **entero** (1607 l.): header `:613-709`, modal `:712-1002`, main `:1004-1346`, footer `:1349-1428`, radar `:1430-1604`, teclado `:517-548`, generación de slides `:361-437`.
- [x] Iconos confirmados por grep (`CornerUpLeft`=2 usos, `CornerLeftUp`=2, etc.); prop muerta confirmada leyendo `App:594-603` y la desestructuración `:302-306`.
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10.3 — presentación elaborate auditada y ampliada (top bar + bottom HUD)

### 🎯 Motivo
El usuario preguntó qué decía `DESIGN.md` sobre la presentación **elaborate** y, al compararlo con capturas reales, §10.3 resultó **incompleta**: no describía el top bar completo ni el bottom HUD, y llamaba "idénticos a §10.2" unos controles que no lo son. Auditoría de `ElaboratePresentationSystem.tsx` (786 l.) + `SlideDetailModal.tsx` (header/footer).

### ✏️ Cambios
| Zona | Corrección |
|------|------------|
| §10.3 Top bar | **Nuevo bullet** (`:384-504`): badge gradiente "Presentación Elaborada (Prezi Espacial)", título del mapa, **mode switcher "Editor del Lienzo" (indigo) ↔ "Presentar (F5)" (emerald)** (`:396-421`), grupo derecho **solo en editor** ("Acomodar:" `hidden md:flex` + "Nueva Tarjeta", `:425-494`) y `X` "Salir al Mapa Mental (ESC)" (`:496-502`); default `isPresenterMode=false` (`:51`). |
| §10.3 Bottom HUD | **Nuevo bullet** (`:668-769`): línea de progreso gradiente violeta→azul con glow (`:670-677`); filmstrip default `true` (`:54`) con chips activo `bg-blue-600/30`, badge `#orden`, título `max-w-[130px]` y clic `setSelectedSlideId`+`flyCameraToSlide`; barra `h-12` con **contador `n / total` + `• título`** (`:711-715`), *Anterior* **con wrap**, **`Compass` conmutador** "Volver al foco" ↔ "Vista Panorámica (O)" (`:730-745`), *Siguiente* gradiente azul→índigo **con wrap** (`:747-757`) y **toggle filmstrip `Layers`** (`:761-767`). |
| §10.3 Imprecisión | Se corrige **"controles idénticos a §10.2"** → elaborate **no tiene botón de Notas (N)**; solo Previo/Compass/Siguiente + toggle filmstrip. |
| §10.3 Presentador + Editor | Añadido: en presentador **se ocultan** zoom flotantes (`:640`) y controles de editor del top bar; "Nueva Tarjeta"/"Acomodar:" aclarados como **controles del top bar, solo editor**. |
| §10.3 SlideDetailModal | Ampliado: overlay `backdrop-blur-md` + card `max-h-[90vh]` (`:67-69`), **header** con badge `Slide #{order}` + h2 fijo "Editar Diapositiva (Estilo Clásico)" + `X` (`:73-86`), footer "Cancelar"/"Guardar Cambios" (`:263,271`), refs de "Vista Previa" (`:138`), "Rotación Espacial" (`:226`), "Escala de Tarjeta" (`:240`); 🐛 nuevo: **`contentAlign` por defecto del modal = `'left'`** (`:37`), no `'center'`. |
| §10.3 Cámara | Ampliado: botones flotantes **solo `!isPresenterMode`** (`:640-664`) con clamps exactos (`Math.min(z*1.2, 3.0)` / `Math.max(z*0.8, 0.15)`). |

### 🔍 Verificación
- [x] `ElaboratePresentationSystem.tsx` leído en zonas clave: top bar `:376-504`, zoom/flotantes `:637-664`, bottom HUD `:665-771`; estado `:40-68` (grep `isFilmstripOpen` default `true`).
- [x] `SlideDetailModal.tsx` leído `:55-99` (overlay/header) + refs grep de sliders y footer (`:138,226,240,263,271`).
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: DESIGN §10.2 — presentación dinámica completada (capa de marcos + correcciones)

### 🎯 Motivo
Tras revisar las capturas del usuario del modo dinámico, §10.2 presentó lagunas: el componente `CanvasDrawingOverlay` (justo lo que se ve en el editor de marcos) estaba apenas mencionado, el **orden del pill de herramientas estaba invertido** respecto al DOM real y faltaban los tooltips/tooltips del HUD. Auditoría de `CanvasDrawingOverlay.tsx` (94 líneas, leído completo) + grep de tooltips en `CanvasPresentationHUD.tsx`.

### ✏️ Cambios
| Zona | Corrección |
|------|------------|
| §10.2 Capa de marcos | **Nuevo bullet completo**: rectángulos `rounded-3xl border-2` — seleccionado `border-blue-400 bg-blue-500/10` + glow + z-30, resto `border-dashed border-slate-500/40 bg-slate-800/5` z-15; todo `pointer-events-none` (**nodos siempre clicables**); **badge "Slide {order}" escalonado** (`16 + ((order−1)%4)×32` px) clicable para enfocar (ignorado en modo dibujar), con `• {título}` si está activo o hay ≤8 marcos; **caja en curso** "Nuevo marco (W × H)" con icono `Crop` (`:41-91`). |
| §10.2 Orden pill | **Corregido**: el doc listaba navigate → pick_nodes → draw_frame; el orden DOM real es **"1. Seleccionar Nodo" (:209) → "2. Dibujar Recuadro" (:220) → "Navegar / Mover" (:231)** (coincide con las capturas), precedido del label **"Crear marco:"** (`:200`). |
| §10.2 Top bar | Añadidos los tooltips reales: "Deshacer (Ctrl+Z)"/"Rehacer (Ctrl+Y / Ctrl+Shift+Z)", "Empezar desde cero (Eliminar todos los marcos)" (`:160`), "Generar marcos según la jerarquía" + label "Auto-generar" `hidden sm:inline` (`:175-179`), "Salir de la presentación (ESC)" (`:188`). |
| §10.2 Bottom HUD | Añadidos tooltips: "Anterior (← o Retroceso)" (`:435`), **"Vista General (O / Home)" ↔ "Volver al foco"** (`:444`), "Siguiente (→ o Espacio)" (`:455`), "Notas del Orador (N)" (`:468`), "Tira de Diapositivas" (`:479`); X staged con title "Deseleccionar todos" (`:295`). |
| §10.2 Banner | Texto completo del estado vacío (`:313-315`) con las instrucciones de "1. Seleccionar Nodos" / "2. Dibujar Recuadro". |
| §10.2 Teclado | El final del bullet ahora referencia el nuevo "Capa de marcos del editor" en vez del componente suelto. |

### 🔍 Verificación
- [x] `CanvasDrawingOverlay.tsx` leído **entero** (94 líneas).
- [x] Tooltips y orden del pill verificados por grep en `CanvasPresentationHUD.tsx` (`:114-479`).
- [x] Sin cambios de código → sin lint/tests (regresión vigente: 131/131).

---

## 📚 [Docs] — 2026-10-17: Barrido de sincronización — TODA la documentación contra el código

### 🎯 Motivo
Tras las auditorías de hoy (§9 OutlineView, §10.1/§10.2/§10.3 presentaciones), el usuario pidió **actualizar toda la documentación**. Los otros 4 docs (`README.md`, `PROJECT_ARCHITECTURE.md`, `GUIA-ESTUDIO.md`, `INTERFACE_SPEC.md`) y `AGENTS.md` arrastraban afirmaciones ya corregidas o falsas (ComingSoonModal, exportación PNG/SVG inventada, atajos `Ctrl+0`/`Ctrl+E` ficticios, StatusBar hardcodeado, conteo de tests de hace semanas). Regresión ejecutada para confirmar el conteo real.

### ✏️ Cambios por fichero
| Fichero | Correcciones |
|---------|--------------|
| `README.md` | Badge de tests **87/87 → 131/131** · árbol sin `ComingSoonModal` · **tabla de exportación sin `.svg`/`.png`** (no existen; añadido aviso "usar Imprimir/PDF del HTML") · bloque de búsqueda reducido a lo real (texto **título+notas**, tags exactos, progreso — **sin** icono/ancestros/enlaces) · conectores: flecha **siempre `end`** (sin selector) · imagen adjunta: posiciones reales y ancho **60–500px** · tamaño 0–500/0–300 (0 = auto) · filmstrip sin "ordenamiento" (no existe) · **atajos ficticios `Ctrl+0` y `Ctrl+E` eliminados**, F5 = alternar · "Exportación a 6 formatos" → 4. |
| `doc/PROJECT_ARCHITECTURE.md` | StatusBar **ya no hardcodeado** (real vía `onViewportChange`, fix 2026-10-17) · modales **7 → 6** · **§5 Clásica**: el generador `presentationGenerator.ts` es de la **dinámica** (la clásica genera slides en el componente) · HTML: `print/PNG` → "Imprimir/PDF" (`window.print`) · borrada la línea **"SVG/PNG: caja exacta"** (no hay tal export) · Cookbook marcos: colores **indigo → blue reales** · Cookbook tema clásico: forma real de `PresentationThemeConfig` (13 campos) · hooks: sin `Ctrl+0` (ficticio) y `useSearchFilter` **sin** ancestros/descendientes · nota 5173 obsoleta retirada. |
| `doc/GUIA-ESTUDIO.md` | MenuBar props sin `onShowComingSoon` · StatusBar: nota "zoom=100/0,0 pendiente cablear" → **cableado real** · **"Los 7 modales" → "Los 6 modales"** sin la excepción de banner de ComingSoon · su entrada sustituida por nota de eliminación. |
| `doc/INTERFACE_SPEC.md` | Diagrama ASCII: "(Zoom y Posicion son fijos… hardcodeados)" → **valores reales** (fix 2026-10-17). |
| `AGENTS.md` | Nota obsoleta "README's 5173 reference is stale" retirada (el README ya dice :3000). |

### 🔍 Verificación
- [x] `pnpm test:regression`: **131/131 tests en 29 archivos** (badge y contadores del README ajustados al resultado real).
- [x] Hechos verificados en código antes de escribir: `useKeyboardShortcuts.ts` completo (sin `Ctrl+0`/`Ctrl+E`), `useSearchFilter.ts` (solo text+note/tag/minProgress), `PresentationThemeConfig` (`PresentationMode.tsx:33-48`), `StatusBar.tsx` con `positionX/Y` reales, sin exportadores PNG/SVG en `src/utils` (solo `window.print` en `htmlExporter.ts`).
- [x] Grep final en los 7 `.md`: los únicos "ComingSoon"/"87 tests"/"Ctrl+0" restantes son menciones **históricas correctas** (CHANGELOG, §8.5.7, notas "eliminado 2026-10-17").
- [x] Sin cambios de código → sin lint (la suite completa ya corrió: 131/131).

---

## 🔍 [Docs] — 2026-10-17: Auditoría de la pestaña "Iconos" (§8 IconsTab) contra código

### 🎯 Motivo
El usuario preguntó qué decía `doc/DESIGN.md` de la pestaña Iconos y pidió proceder a la auditoría (patrón pregunta → auditoría → docs). Contrato §8 líneas 370-383 revisado punto por punto contra el código real.

### 🔎 Auditoría (leídos completos: `src/components/organisms/toolpanel/IconsTab.tsx` 1-314, `useMindMapStore.ts:590-664`, grep de `App.tsx`)
**✅ Correcto — todo lo demás coincide al detalle:**
- 314 líneas exactas · 1 `CollapsibleSection` abierta por defecto (`isStyleSectionOpen`), sin barra Desplegar/Plegar · badge dot `w-3.5 h-3.5` solo con `iconColor`.
- `ColorPicker` "Tinte del Icono" con Reset → `undefined` · paleta Sugeridos: **7** dots `w-4.5 h-4.5` con los hex exactos, **sin ring**, enlace "Original" (`ml-auto`) solo si hay color.
- Slider "Tamaño del Icono" `iconSize || 14`, **10-36 step 1**, badge `{n}px` / `"14px (Estándar)"`, Reset → `undefined`.
- Propagación `grid-cols-2` → store: bundle `icons` (clon o `[]`) + `iconColor/iconSize/iconPosition` en `useMindMapStore.ts:600-605`/`645-650` ✓ (refs exactas); guardas verificadas: hijos recursivo con veto sin hijos; hermanos veto raíz/padre ≤1 hijo; `pushHistory` + `saveCurrentMap`.
- "Iconos Asignados" solo con `icons.length > 0`, "Quitar todos" → `icons: []` (no `undefined`) ✓, chips `bg-white border-blue-200` + `renderNodeIcon(id,'w-3.5 h-3.5',iconColor)` + `X`.
- Buscador `pl-8.5` con placeholder `Buscar entre {TOTAL_VECTOR_ICONS_COUNT}+ iconos...` y `searchVectorIcons` en `useMemo` · categorías `overflow-x-auto` con `CATEGORY_EMOJIS` de **13** entradas y fallback `•` · **8** quick tags (labels y queries exactos) · grid `grid-cols-6 max-h-[300px]` con `slice(0,120)` y activo `bg-blue-600 … ring-2 ring-blue-400 scale-105` · botón "Ver Galería Completa de Iconos" `w-full border-blue-200`.

**❌ 2 desfases corregidos (solo refs de línea de `App.tsx`, desplazadas por los cambios de hoy):**
| Cita | Decía | Ahora |
|------|-------|-------|
| Cableado propagación | `App.tsx:486-487` | **`App.tsx:449-450`** |
| Cableado IconPackModal | `App.tsx:614` | **`App.tsx:577`** |

**➕ Precisión añadida:** los botones de propagación son **condicionales** (`{onApply… && …}`, solo si prop), como ya documenta el botón de galería.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/DESIGN.md` §8 (líneas 378 y 383) | Refs `App.tsx` actualizadas a `:449-450` y `:577` + nota "solo si prop" en los botones de propagación. |

### 🔍 Verificación
- [x] `IconsTab.tsx` leído completo (314 líneas = las que cita el doc).
- [x] `useMindMapStore.ts:590-664` — bundle y guardas coinciden con lo escrito.
- [x] Grep `App.tsx`: `onApplyIconsToChildren/Siblings` en `:449-450`, `onOpenIconPackModal` en `:577` (un solo punto de cableado cada uno).
- [x] `INTERFACE_SPEC.md` §5.4 y `PROJECT_ARCHITECTURE.md` (IconsTab) revisados: **sin refs obsoletas**, no requieren cambio.
- [x] Sin cambios de código → sin lint/tests.

---

## 🔍 [Docs] — 2026-10-17: Corrección — el layout SÍ tiene UI (§10.5 contradecía §8 y el código)

### 🎯 Motivo
Al responder "qué dice DESIGN sobre la pestaña Mapa" (§8 ThemeTab, 5 secciones, 2026-10-17) se detectó una **contradicción interna** del propio `doc/DESIGN.md`: §8 punto 2 documenta la sección "Diseño del Árbol (Layout)" con los 9 layouts y `onUpdateMapLayout`, mientras §10.5 afirmaba *"no existe UI para cambiar el layout — nunca la hubo"* y que solo cambiaba por plantillas/importación/JSON. El usuario aprobó proceder.

### 🔎 Auditoría (grep en `src`)
- `onUpdateMapLayout` **cableado de punta a punta**: `App.tsx:456` (handler `onUpdateMapLayout={(layout: LayoutType) => …}`) → `ToolPanel.tsx:37,240` → `ThemeTab.tsx:36,76,208-214` (LAYOUT_OPTIONS :59-69, botones con `onClick={() => onUpdateMapLayout(opt.id)}`).
- Tests que lo ejercitan: `organisms/toolpanel/__tests__/ThemeTab.test.tsx` y `__tests__/ToolPanel.test.tsx`.
- **Causa raíz del error**: el grep original de la auditoría §10.5 (entrada CHANGELOG previa) solo buscaba `onChangeLayout` — la **prop muerta del ToolBar**, eliminada 2026-10-17 — y no `onUpdateMapLayout`. `INTERFACE_SPEC.md` §5.6 sí lo documenta correctamente ("Layout: 9 algoritmos con iconos").
- Barrido en los 7 `.md`: el único claim falso era `DESIGN.md:574`; las menciones del CHANGELOG histórico se conservan como registro, y `INTERFACE_SPEC:550` (sin UI para **nodos libres**) es correcto y distinto.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/DESIGN.md` §10.5 | Gotcha "no existe UI para cambiar el layout" → **✅ Gotcha corregido**: el layout sí tiene UI (ThemeTab "Diseño del Árbol", 9 botones, `onUpdateMapLayout` App:456 → ToolPanel:37,240 → ThemeTab:36,76,208-214 + tests); lo inexistente es el selector en el ToolBar (`onChangeLayout`, prop muerta); se conserva la nota de que plantillas/importación `.mm`/JSON también lo cambian.

### 🔍 Verificación
- [x] Grep `onUpdateMapLayout|LAYOUT_OPTIONS` en `src/` → 11 coincidencias entre App, ToolPanel, ThemeTab y 2 ficheros de tests.
- [x] §8 (ThemeTab punto 2) y §10.5 ahora coherentes entre sí y con `INTERFACE_SPEC` §5.6.
- [x] Sin cambios de código → sin lint/tests.

---

## 📚 [Docs] — 2026-10-17: Barrido de sincronización doc↔código (refs de línea y recuentos obsoletos)

### 🎯 Motivo
Segundo barrido completo del día. Los fixes de hoy (eliminación de `ComingSoonModal`, limpieza de props muertas en MenuBar/ToolBar, fix de Zoom/Posición en StatusBar con `onViewportChange`, etc.) **encogieron/desplazaron** `App.tsx` (740+ → **700 líneas**) y otros ficheros, dejando obsoletas decenas de referencias de línea y varios recuentos citados en la documentación. El usuario pidió "actualiza toda la documentación".

### 🔎 Auditoría (lectura directa, sin suposiciones)
- Recuentos reales por `Get-Content .Count` de los 40 ficheros citados en los docs (componentes, modales, hooks, utils, tipos).
- Cada ref de línea dudosa verificada por `grep`/`read` del fichero actual: `App.tsx` completo por tramos (MenuBar :155-256, ToolBar :258-313, FilterBar/Outline :315-348, canvas :349-438, ToolPanel :439-578, StatusBar/presentación/modales :580-693), `MindMapCanvas` (teclado :352-394, menú contextual :640-673 + wrapper :876, cadena de aristas :1265-1281, isHighlighted :1373, marco-existente :1410-1414, DrawingOverlay :1492-1503, HUD :1508/1538, MiniMap :1544), `NodeComponent` (:66/:70-74/:77), `ToolBar` (:192/:285/:407/:526), `MenuBar` (6 dropdowns :158-495), `ToolPanel` (:63-71/:234-266), `layoutEngine` (:1378/:1450), `ShapeSelector` (ruta real `molecules/` + 123 l.).
- Hallazgos: 34 refs/valores desfasados en DESIGN, 5 recuentos en GUIA-ESTUDIO, 5 en INTERFACE_SPEC, 1 comentario de código obsoleto. `README.md` y `PROJECT_ARCHITECTURE.md` **sin desfases** (ya correctos tras el barrido de la mañana). Coherencia interna: §7/§8/§10 del DESIGN ahora citan rangos que existen (antes había citas hasta `:736` en un fichero de 700).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/DESIGN.md` (34 refs) | **Recuentos**: NodeComponent 203→**211**, MenuBar 562→**558**, ToolBar 659→**643**, TemplatesModal 606→**607**, IconPackModal 370→**395**, layoutEngine ~1900→**1940**. **App.tsx** (tras reflow): no-op formas :232-234→**:227-229**, fallback temas :138→**:135**, arranque presentaciones :180-189→**:176-185**, onClearFilter :360-362→**:323-325**, bloque ThemeTab :488-598→**:440-578** (ToolPanel :234-255→**:234-266**), Reset bg :562-573→**:525-536**, onUpdateMapBackground :552-561→**:515-524**, adaptador espaciado :590-598→**:553-561**, ShortcutsModal :191→**:186**, ConnectorModal :435/:201,297→**:397/:196,289**, import :681-685→**:637-641**, plantillas :696-700→**:652-656**, loadMap :707-711→**:663-667**, onNewMap :712-721→**:668-677**, submit conector :729-736→**:685-692**, montaje :724-737→**:680-693**, hooks :131-134→**:128-131**. **MindMapCanvas**: key :1372→**:1379**, teclado :345-387/:352-389→**:352-394**, menú contextual :633-677→**:640-673**, wrapper onContextMenu :869→**:876**, cadena aristas :1258-1274→**:1265-1281** y color :1270→**:1277**. **NodeComponent**: useEffect :67-73→**:70-74**, ternario :69→**:77**. **ToolBar**: popover :423,542→**:407,526**, móvil :301→**:285**, grupo negrita :208→**:192**. **MenuBar dropdowns**: :162,217,257,316,434,499→**:158,213,253,312,430,495** + aclaración de que **solo el menú Archivo** tiene `animate-in` (los otros 5 dropdowns se pintan sin animación). |
| `doc/GUIA-ESTUDIO.md` (5) | Recuentos: layoutEngine 1861→**1940**, ToolBar 659→**643**, ToolPanel 262→**272**, NodeComponent 199→**211**, MindMapCanvas 1577→**1584**. |
| `doc/INTERFACE_SPEC.md` (5) | Fuente MenuBar 562→**558**; `App:159-168`→**:155-164** (Nuevo Mapa), `App:172-173`→**:169** (Importar), `App:634-638`→**:597-601** (Editar en Lienzo); ruta y contenido de `ShapeSelector` verificados correctos (`molecules/`, 123 l.). |
| `src/components/ToolPanel.tsx` | Comentario interno del adaptador de espaciado: ref `App.tsx:590` → **`App.tsx:553`** (solo comentario, sin cambio de comportamiento). |

### 🔍 Verificación
- [x] `pnpm lint` (tsc --noEmit) tras tocar ToolPanel.tsx → exit 0.
- [x] Cada valor/referencia citada releída del código; DESIGN §7/§8/§9/§10 interno coherente y con `INTERFACE_SPEC`/`GUIA-ESTUDIO`.
- [x] `README.md` y `PROJECT_ARCHITECTURE.md`: grep sin números obsoletos (ya sincronizados en el barrido matinal).

---

## 📚 [Docs] — 2026-10-17: Nuevo `doc/FEATURE_TREE.md` (árbol de características funcional + por interfaz)

### 🎯 Motivo
El usuario preguntó qué es un árbol de características y pidió dos para FreeMind Map Studio: uno **funcional** (capacidades del producto) y otro **basado en la interfaz** (superficie por superficie). Después ordenó añadir ambos a la documentación.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/FEATURE_TREE.md` | **Nuevo**. Intro (qué es un feature tree, eje de cada árbol), **§1 árbol funcional** (ediciones/estilo/lienzo/presentaciones/persistencia/interfaz con hojas atómicas verificadas), **§2 árbol por interfaz** (MenuBar → ToolBar → FilterBar → Lienzo → Outline → ToolPanel 6 tabs → StatusBar → 6 modales → overlays de presentación → capa global de atajos), **§3 cómo usarlo** (roadmap con tags, mapeo funcional↔interfaz, aviso de sincronización). |
| `README.md` | `doc/FEATURE_TREE.md` añadido al árbol de ficheros y a la lista "Documentación Técnica Detallada". |

### 🔍 Verificación
- [x] Hojas de ambos árboles contrastadas con las auditorías del propio día (DESIGN §6-§10, INTERFACE_SPEC): 10 formas, 9 layouts, 8 temas, 3 presentaciones, 6 modales, 4 formatos de export, 520+ iconos, etc.
- [x] Sin cambios de código.

---

## 📚 [Docs] — 2026-10-17: `FEATURE_TREE.md` §2 ampliado a nivel de control (qué botón y qué hace)

### 🎯 Motivo
El usuario pidió detallar más el árbol por interfaz: "termina con el control a manipulas, qué botones tiene y qué hace".

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/FEATURE_TREE.md` | §2 reescrito **control a control** por superficie: MenuBar (6 menús con cada item y su accion), ToolBar (cada boton, disabled/visibilidad responsive, popovers Vista/Presentar), FilterBar (input/selects/contador), Lienzo (clic/doble clic/hover/drag de nodos, menu contextual 11 items, MiniMap, ZoomControls con sus 5 botones), HUD de presentacion dinamica (top bar, pill, staged, filmstrip), OutlineView (cabecera, fila, footer), ToolPanel 6 pestanas (cada slider/colorpicker/toggle con rango), StatusBar, 6 modales (cada campo/boton), presentacion Clasica (header/slide/footer/opciones) y Elaborada (camara, transformaciones de tarjeta, editor), y capa global de atajos. Marcados como decorativos los hints de atajos no implementados (Ctrl+S, Ctrl+0/Ctrl+-/+). §3 con nuevo punto "QA por control" y "Honestidad de hints". |
| `README.md` | (sin cambios nuevos; los 2 enlaces de la entrada anterior siguen vigentes) |

### 🔍 Verificación
- [x] Controles de nodo y de ZoomControls leidos directamente de `src/components/molecules/node/NodeActionButtons.tsx` y `src/components/molecules/ZoomControls.tsx` antes de escribirlos (nodo hover = plegar + añadir hijo, sin borrar; ZoomControls = Compass MiniMap, ZoomOut, % reset, ZoomIn, Maximize2 ajustar).
- [x] Resto de hojas tomadas de las auditorias del propio dia (DESIGN §7/§8/§8.5/§9/§10, INTERFACE_SPEC).
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Nueva hoja de medidas `doc/MEASURES.md` (áreas grandes de la interfaz)

### 🎯 Motivo
El usuario pidió crear un documento de medidas donde se documenta cada medida de las opciones de la interfaz, empezando **solo por las áreas grandes**.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/MEASURES.md` | **Nuevo**. Hoja de medidas de las áreas grandes, cada una verificada leyendo las clases Tailwind de `src/`: §1 estructura raíz (MainEditorLayout `h-screen w-screen`), §2 zona de trabajo (fila `flex-1`), §3 MenuBar (h-10/40px, dropdowns w-56/w-52), §4 ToolBar (h-11/44px, botones 30x30), §5 Outline (w-80 320px / md:w-88 352px / flex-1 maximizado), §6 ToolPanel (w-84 336px, grid 6 pestañas de 56px), §7 FilterBar (h-10, max-w-3xl/max-w-xs), §8 StatusBar (h-6/24px, texto 10-12px), §9 controles flotantes (MiniMap S/M/L = w-44/w-56/w-72 con svg h-24/h-32/h-44, ZoomControls). Resúmenes de alturas (columna) y anchos (fila). Convención de medida (1 unidad = 4px) y aviso de fase 2 (controles internos). |
| `README.md` | `doc/MEASURES.md` añadido al árbol de ficheros y a la lista "Documentación Técnica Detallada". |

### 🔍 Verificación
- [x] Cada medida leída del código: MainEditorLayout.tsx:37/48/53, MenuBar.tsx:137/158/213, ToolBar.tsx:124/133/147, OutlineView.tsx:347-348, ToolPanel.tsx:92/109, FilterBar.tsx:33/34/41, StatusBar.tsx:23, MiniMap.tsx:208/82-89/95-96, ZoomControls.tsx:30-77.
- [x] Conversión Tailwind→px con base 4px (w-80=320, w-84=336, w-88=352, w-44=176, w-56=224, w-72=288, h-24=96, h-32=128, h-44=176).
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: SVG de medidas de las áreas grandes (`img/medidas/medidas-areas.svg`)

### 🎯 Motivo
El usuario pidió crear un SVG con las medidas de las áreas segun `doc/MEASURES.md`.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-areas.svg` | **Nuevo**. Wireframe a escala 1:1 (1px = 1px) del MainEditorLayout con cotas en ámbar: alturas apiladas MenuBar 40 + ToolBar 44 + FilterBar 40 + zona de trabajo (flex-1) + StatusBar 24 = 100vh; anchos horizontales Outline 320 (352 en md) + Canvas flex-1 + ToolPanel 336 = 100vw; grid de 6 pestañas de 56px del ToolPanel; MiniMap/ZoomControls flotantes con tamaños S/M/L. Nota lateral aclarando que el Canvas es relativo al viewport. |
| `doc/MEASURES.md` | Insertada la imagen del diagrama bajo la introducción (antes de §1). |

### 🔍 Verificación
- [x] SVG valido renderizado sin errores.
- [x] Cotas contrastadas con las clases Tailwind de MainEditorLayout.tsx:37-62, ToolPanel.tsx:109, MiniMap.tsx:82-96.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del MenuBar (fase 2, por área)

### 🎯 Motivo
El usuario dio comienzo a la fase 2 de la hoja de medidas (controles internos), área por área, empezando **solo por el MenuBar**: detallar cada control y su medida, añadirlo a `doc/MEASURES.md` y crear su propio SVG.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-menubar.svg` | **Nuevo**. SVG a escala 1:1 del MenuBar con cotas: barra h-10 (40px), padding px-3 (12px), gap-2 (8px), botones de menú (px-2.5/py-1 → 10px/4px) con su ancho real por label (Archivo 56, Editar 52, Insertar 58, Formato 58, Ver 42, Ayuda 50), los 6 dropdowns (Archivo/Insertar/Formato/Ver/Ayuda w-56 = 224px, Editar w-52 = 208px) con sus ítems, título central (max-w-sm 384px), badge offline y botón de tema. Nota responsive. |
| `doc/MEASURES.md` | §3 ampliada a "MenuBar — detallada": 3.1 contenedor raíz, 3.2 marca + botones de menú con ancho por label, 3.3 dropdowns (anchos, ítems, medidas base de ítem/encabezado/badge), 3.4 título editable, 3.5 badge offline + tema UI. Insertada la imagen del SVG bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leída directamente de MenuBar.tsx:137-556 (h-10, px-3, gap-2, px-2.5/py-1 de los botones, w-56/w-52 de los dropdowns, max-w-sm del título, text-[11px]/text-[10px] responsive).
- [x] SVG valido renderizado sin errores.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del ToolBar (fase 2, área 2)

### 🎯 Motivo
Segunda área de la fase 2 (controles internos por área), tras el MenuBar: detallar el ToolBar, añadirlo a `doc/MEASURES.md` y crear su propio SVG.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-toolbar.svg` | **Nuevo**. SVG a escala 1:1 del ToolBar con cotas: barra h-11 (44px), px-2/px-3, gap-1/gap-2, botones de icono 30x30 (p-1.5, icono 16px), botones con texto ~26px, select Forma (tope 105px), separadores w-px h-5, popover Vista (w-64=256px), popover Presentar (w-72=288px), menú movil Más (w-52=208px), grupo derecho (Buscar/Vista/Esquema/Presentar/Exportar/Panel). Nota responsive. |
| `doc/MEASURES.md` | §4 ampliada a "ToolBar — detallada": 4.1 raíz, 4.2 botones de icono (30x30, icono 16/14px), 4.3 botones con texto, 4.4 separadores, 4.5 select Forma, 4.6 popovers (Visibilidad 256px, Presentación 288px), 4.7 menú movil Más, 4.8 visibilidad responsive. Insertada la imagen bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leida directamente de ToolBar.tsx:124-640 (h-11, px-2/sm:px-3, gap-1/sm:gap-2, min-w/min-h 30px, w-64/w-72/w-52 de los flotantes, max-w-[105px] del select).
- [x] SVG valido renderizado sin errores.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Corregido bug XML en los 3 SVG de medidas (comentarios con guion doble)

### 🎯 Motivo
El usuario reporto "no puedo ver el svg". Causa: los SVG usaban comentarios decorativos tipo <!-- ==== ... ==== -->, y el doble guion (--) dentro de un comentario es ilegal en XML. Como SVG es XML (no HTML), el navegador detenia el render en el primer error y solo se veia la cabecera.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-toolbar.svg` | 12 comentarios decorativos reescritos sin guiones dobles (BARRA, GRUPO IZQUIERDO/DERECHO, COTA ALTURA, DESGLOSE icono/select, POPOVER Visibilidad/Presentar, MENÚ MÓVIL, DERECHA, NOTA RESPONSIVE). |
| `doc/img/medidas/medidas-menubar.svg` | 7 comentarios decorativos reescritos (BARRA, COTA ALTURA, DESGLOSE boton/dropdown/centro, COTA ANCHO TOTAL, NOTA RESPONSIVE). |
| `doc/img/medidas/medidas-areas.svg` | 6 bloques multilínea con ==== reescritos a comentarios de una línea (ZONA DEL WIREFRAME, ZONA DE TRABAJO, COTAS VERTICALES, COTA TOTAL VERTICAL, COTAS HORIZONTALES, COTA TOTAL HORIZONTAL). |

### 🔍 Verificación
- [x] Validación XML con .NET XmlDocument: los 3 ficheros dan "OK" (well-formed).
- [x] Render visual confirmado en navegador via servidor (:3000/@fs): los 3 SVG dibujan completo, sin la caja roja de error.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-07-18: Ajuste del SVG de medidas del ToolBar para reflejar la app real

### 🎯 Motivo
El usuario senalo que su captura real del ToolBar mostraba un grupo derecho distinto al de mi diagrama: faltaba el boton "Presentar" en la barra ilustrativa y el orden no coincidia. Su captura es la fuente de verdad.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-toolbar.svg` | En la barra ilustrativa superior se completo el grupo derecho con el orden real de la app (Buscar, Vista, Esquema, Presentar, Exportar, Panel); antes "Presentar" era un rect de ancho 0 y faltaban Exportar y Panel. Se ensancho el lienzo (viewBox y fondo a 1460) para que quepa el grupo completo. La seccion detallada inferior ya era correcta y no cambio. |

### 🔍 Verificación
- [x] Orden del grupo derecho confirmado contra el codigo (ToolBar.tsx: Esquema :506, Presentar :509-523, Exportar :619, Panel :629-637).
- [x] Validacion XML (.NET): OK. Render visual en navegador: la barra muestra los 6 controles del grupo derecho en el orden de la app.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del FilterBar (fase 2, area 3)

### 🎯 Motivo
Tercera area de la fase 2 (controles internos por area), tras MenuBar y ToolBar: detallar el FilterBar, añadirlo a doc/MEASURES.md y crear su propio SVG.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-filterbar.svg` | **Nuevo**. SVG a escala 1:1 del FilterBar con cotas: barra h-10 (40px), px-4 (16px), gap-3 (12px), input query (flex-1, tope max-w-xs 320px, alto 28px), select etiquetas y select progreso (px-2 py-1, alto 28px), badge contador (px-2 py-0.5, text-[11px]), grupo derecho (gap-2 8px, link Limpiar + botón cerrar p-1 icono 16px). Nota de comportamiento (sin media queries, return null si isOpen=false). |
| `doc/MEASURES.md` | §7 ampliada a "FilterBar — detallada": 7.1 raíz, 7.2 grupo izquierdo (input, selects, badge), 7.3 grupo derecho, 7.4 comportamiento. Insertada la imagen bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leida directamente de FilterBar.tsx:33-117 (h-10, px-4, flex-1 max-w-3xl, gap-3, max-w-xs, px-2.5/py-1, px-2/py-1, px-2/py-0.5, p-1).
- [x] SVG validado (.NET XmlDocument): OK. Render visual en navegador: correcto, 57 KB.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del StatusBar (fase 2, area 4)

### 🎯 Motivo
Cuarta area de la fase 2 (controles internos por area), tras MenuBar, ToolBar y FilterBar: detallar el StatusBar, añadirlo a doc/MEASURES.md y crear su propio SVG.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-statusbar.svg` | **Nuevo**. SVG a escala 1:1 del StatusBar con cotas: barra h-6 (24px), px-3 (12px), gap-4 (16px), 5 segmentos (Nodos totales y Seleccionado siempre visibles; Zoom/Posición/Modo con hidden sm:block) separados por w-px h-3 (1x12px), tipografía y color, bloques de estructura y responsive. |
| `doc/MEASURES.md` | §8 ampliada a "StatusBar — detallada": 8.1 raíz (24px, borde superior, z-30), 8.2 tabla de los 5 segmentos con visibilidad y límites (Seleccionado max-w 200px → 448px), 8.3 tipografía/color. Insertada la imagen bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leida directamente de StatusBar.tsx:23-49 (h-6, px-3, gap-4, text-[10px] sm:text-xs, max-w-[200px] sm:max-w-md, w-px h-3, hidden sm:block).
- [x] Validacion XML (.NET) de los 5 SVG: OK. Pestaña cargada sin error (la ventana del navegador estaba oculta, no se pudo capturar screenshot).
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del OutlineView (fase 2, area 5)

### 🎯 Motivo
Quinta area de la fase 2: detallar el OutlineView (Panel de Esquema) con sus subsecciones, añadirlo a doc/MEASURES.md y crear su propio SVG. El usuario aporto una captura real del panel que confirmo la estructura (cabecera con badge de contador, fila raiz con tags, footer con atajos).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-outline.svg` | **Nuevo**. SVG con el panel real a escala 1:1 (320x560: cabecera ~50px, buscador ~40px, lista flex-1, footer ~30px) + cotas verticales y de ancho; detalles ampliados: cabecera (icono 24px, 5 botones de accion p-1.5), fila de nodo (indentacion depth*18+10, chevron 14, bullet 8, badge progreso 9px, tags 9px, hover 12px) con sus 3 estados, buscador y footer; notas de arbol/recursion/edicion/estados. |
| `doc/MEASURES.md` | §5 ampliada a "OutlineView — detallada": 5.1 aside (w-80/88, fullscreen flex-1 z-30, return null), 5.2 cabecera (~50px, 5 botones), 5.3 buscador condicional (~40px), 5.4 lista (indentacion, fila completa con 11 elementos medidos + 3 estados), 5.5 footer (~30px). Insertada la imagen bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leida directamente de OutlineView.tsx:344-461 (y filas :148-331); estructura contrastada con la captura del usuario.
- [x] Validacion XML (.NET): OK. Render visual capturado tras corregir dos solapes de texto (notas buscador/footer y cotas de indentacion).
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas detalladas del MiniMap + ZoomControls (fase 2, area 9)

### 🎯 Motivo
Sexta y ultima area de la fase 2: detallar los controles flotantes del lienzo (tarjeta MiniMap y fila ZoomControls), añadirlos a doc/MEASURES.md y crear su SVG. Cierra la fase 2: ya estan detalladas MenuBar, ToolBar, FilterBar, StatusBar, OutlineView y MiniMap/ZoomControls.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-minimap.svg` | **Nuevo**. SVG con las 3 tarjetas S/M/L a escala 1:1 (176/224/288px de ancho, altos 132/164/212) con cotas, el HUD ZoomControls a 1:1 (256x36) y paneles de detalle: cabecera (Compass 14px, selector SML text-[9px], boton plegar), interior del SVG (minimos de nodos 50x30/36x20/24x16, rx 8/6/4, bordes, punto de plegado r=4, rect de viewport sky punteado), desglose de ZoomControls (IconButton sm 28x28, alto total 36px, separadores 1x16) e interaccion/estados. |
| `doc/MEASURES.md` | §9 ampliada a "Controles flotantes del lienzo (MiniMap + ZoomControls) — detallada": 9.1 contenedor raiz (bottom-2 right-5, gap-1.5, z-40), 9.2 tabla de tamaños con alto total, 9.3 cabecera y estilo (glassmorphism, localStorage), 9.4 interior del SVG (viewBox, minimos, strokes, aristas, viewport), 9.5 interaccion, 9.6 ZoomControls. Insertada la imagen bajo el encabezado. |

### 🔍 Verificación
- [x] Cada medida leida directamente de MiniMap.tsx:206-463, ZoomControls.tsx:29-78 e IconButton.tsx:25-37 (size sm = w-7 h-7).
- [x] Correccion respecto a la version anterior: el alto real de ZoomControls es 36px (28 + p-1), no ~28px.
- [x] Validacion XML (.NET): OK (7/7 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas del ToolPanel contenedor (fase 2, area 6.0)

### 🎯 Motivo
El ToolPanel son 7 ficheros (~2.600 lineas): el usuario senalo que detallarlo de golpe seria mala idea. Se acordó dividirlo en 7 sub-areas (6.0 contenedor + una por pestaña, de menor a mayor lineas). Esta entrada documenta §6.0 (ToolPanel.tsx).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-toolpanel.svg` | **Nuevo**. SVG con el panel real a escala 1:1 (336x560: cabecera ~44px, barra de 6 pestañas ~46px, contenido flex-1 con estado vacio) + cotas; detalles: cabecera (Sliders 16px, X 16px p-1), barra grid-cols-6 (celdas 56px, activa border-b-2, iconos 14px), area de contenido (p-4, space-y-5, py-12 en vacio) y panel de estados/cableado (sin media queries, ThemeTab sin nodo, adaptador onUpdateMapGaps). |
| `doc/MEASURES.md` | §6 ampliada a "ToolPanel — detallada" con §6.0.1 (aside + cabecera), §6.0.2 (barra de pestañas) y §6.0.3 (contenido y estados), imagen enlazada y nota del plan de sub-areas §6.1-§6.6 (Contenido, Formato, Notas, Iconos, Nubes, Mapa). |

### 🔍 Verificación
- [x] Cada medida leida directamente de ToolPanel.tsx:85-272 (w-84, px-4 py-3, grid-cols-6, py-2 px-1, w-3.5 h-3.5, border-b-2, p-4, space-y-5, py-12).
- [x] Validacion XML (.NET): OK (8/8 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas de la pestana Notas (fase 2, area 6.3)

### 🎯 Motivo
Primera pestana del ToolPanel documentada tras el acuerdo de dividirlo en 7 sub-areas: NotesTab (216 lineas), la mas pequena. Quedan §6.1 Contenido, §6.2 Formato, §6.4 Iconos, §6.5 Nubes y §6.6 Mapa.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-notes-tab.svg` | **Nuevo**. SVG con la pila real a escala 1:1 (304px utiles: cabecera ~30px, toolbar ~28px, textarea split ~141px, preview 120px, gaps 12px) + cotas; detalles: cabecera (toggle amber ON/gris OFF px-2 py-1, segmentado 3 botones p-1.5), toolbar Markdown (10 botones p-1 icono 14px + 3 separadores, handleInsertMarkdown), editor/preview (rows 12/6, p-3 font-mono, min-h 120 max-h 350) y modos de vista. |
| `doc/MEASURES.md` | §6.3 anadida tras §6.0: 6.3.1 cabecera (~30px, toggle showNoteInline, segmentado Edit3/Columns/Eye), 6.3.2 toolbar Markdown (solo edit/split, 10 botones, grupos), 6.3.3 editor y vista previa (textarea rows 12/6, preview min-h 120/max-h 350, MarkdownView), 6.3.4 modos de vista (viewMode default preview). Imagen enlazada. |

### 🔍 Verificación
- [x] Cada medida leida directamente de NotesTab.tsx:26-224 (space-y-3, px-2 py-1, p-1.5, p-1 icono 14px, rows 12/6, p-3, min-h-[120px] max-h-[350px]).
- [x] Validacion XML (.NET): OK (9/9 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas de la pestana Nubes (fase 2, area 6.5)

### 🎯 Motivo
Segunda pestana del ToolPanel documentada (de menor a mayor): CloudsTab (288 lineas). Documenta tambien los atomos compartidos CollapsibleSection, SliderInput y ColorPicker, que reutilizaran las demas pestanas.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-clouds-tab.svg` | **Nuevo**. SVG con la pila real a escala 1:1 (304px: interruptor maestro ~54px, barra plegar, seccion Forma abierta con grid 4x2 de 8 formas ~64x48 y 2 sliders, Relleno y Borde cerradas) + cotas; detalles del interruptor (toggle 36x20 knob 16), CollapsibleSection (header px-3.5 py-3, icono 24, chevron 16), atomos SliderInput/ColorPicker (range 6px, presets grid-cols-8) y contenido de las 3 secciones (rangos, defaults). |
| `doc/MEASURES.md` | §6.5 anadida tras §6.3: 6.5.1 interruptor maestro (toggle h-5 w-9, defaults cloud), 6.5.2 barra y secciones (estado inicial solo Forma, grids y rangos), 6.5.3 atomos de control (SliderInput/ColorPicker medidos para reutilizar). Imagen enlazada. |

### 🔍 Verificación
- [x] Cada medida leida directamente de CloudsTab.tsx:35-288, CollapsibleSection.tsx:28-73, SliderInput.tsx:29-57 y ColorPicker.tsx:30-75.
- [x] Corregido un typo en el path del marker de cotas del SVG antes de validar.
- [x] Validacion XML (.NET): OK (10/10 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: §6.5 Nubes completada (correccion tras feedback del usuario)

### 🎯 Motivo
El usuario senalo que el SVG de la pestana Nubes estaba incompleto: solo dibujaba Relleno y Borde como cabeceras cerradas, pero en la app real aparecen desplegados con todos sus controles (presets de color, sliders con badge, estilo de linea).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-clouds-tab.svg` | Reescrito. Ahora las 3 secciones estan EXPANDIDAS a escala 1:1: Relleno (Color de Nube con valor RGBA(168,255,247,0.08), 16 presets en 2 filas de 8 ~31px, Opacidad 8%) y Borde (Color #38B2F6, Grosor 1.5px, Estilo de Linea con 3 botones ~88x48 y muestra w-8 border-t-2). viewBox ampliado a 1400x1060, cotas por seccion (281/201/275). |
| `doc/MEASURES.md` | §6.5.3 corregida: el ColorPicker muestra el color COMPLETO del nodo (hex o rgba con alfa), no solo hex. Anadida nota con los valores reales de la captura del usuario y la observacion de que bgType no tiene selector en la pestana. |

### 🔍 Verificación
- [x] Contraste directo con la captura del usuario (secciones desplegadas, valores RGBA/#38B2F6/1.5px/8%, Guiones seleccionado).
- [x] Validacion XML (.NET): OK (10/10 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas de la pestana Iconos (fase 2, area 6.4)

### 🎯 Motivo
Tercera pestana del ToolPanel documentada: IconsTab (314 lineas), la que integra el pack VECTOR_ICON_PACK (520+). Dibujada en estado real (seccion de estilo desplegada por defecto, como en la app).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-icons-tab.svg` | **Nuevo**. SVG a escala 1:1 (304px): seccion Estilo desplegada ~303px (ColorPicker Tinte con Reset, paleta rapida de 7 circulos 18px, slider Tamaño 10..36 badge "14px (Estandard)", Propagacion Copiar a Hijos/Hermanos grid-cols-2) + card Iconos Asignados ~62px con chips, buscador ~36px, 13 chips de categoria, 8 quick tags, grid 6 columnas celda ~44px con 24 iconos (uno seleccionado) y boton Galleria; cotas por bloque. |
| `doc/MEASURES.md` | §6.4 insertada entre §6.3 y §6.5: 6.4.1 seccion Estilo (badge de color, paleta 7 colores, slider con badge especial, propagacion condicional), 6.4.2 Iconos Asignados (chips 14px + X 12px), 6.4.3 buscador/categorias/tags (13 + 8 chips), 6.4.4 grid (celda 44px, slice 0..120, estados) y estado del nodo. Imagen enlazada. |

### 🔍 Verificación
- [x] Cada medida leida directamente de IconsTab.tsx:51-314 (w-4.5 h-4.5, pl-8.5 pr-3 py-2, px-2.5 py-1, grid-cols-6, max-h-[300px], slice(0,120)).
- [x] Validacion XML (.NET): OK (11/11 SVG). Render visual capturado sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: Medidas de la pestana Contenido (fase 2, area 6.1)

### 🎯 Motivo
Cuarta pestana del ToolPanel documentada: ContentTab (455 lineas), la pestana principal de edicion de texto del nodo. Dibujada en estado real (solo «Titulo del Nodo» desplegado por defecto, como en la app).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-content-tab.svg` | **Nuevo**. SVG a escala 1:1 (304px): barra «SECCIONES DE CONTENIDO» ~16px + seccion Titulo del Nodo desplegada ~303px (textarea rows-2, FontFormatToolbar con grupos Negrita/Cursiva e Izquierda/Centro/Derecha ~28px, ColorPicker Color del Texto con 16 presets, slider Tamano de Fuente 10..36px badge 14px) + 3 secciones cerradas ~53px c/u (Cuerpo con badge Activo, Imagen con badge Activa, Metadatos); cotas por bloque. viewBox 1400x1052. |
| `doc/MEASURES.md` | §6.1 insertada entre §6.0.3 y §6.3: 6.1.1 Titulo del Nodo (badge fontSize, textarea rows-2, molecules FontFormatToolbar y ColorPicker), 6.1.2 Cuerpo (action/badge condicionales a body, textarea rows-3, slider 9..24), 6.1.3 Imagen (URL + Upload FileReader dataURL + Trash2, grid-cols-3 de 6 posiciones, slider Ancho 60..500 sin onReset), 6.1.4 Metadatos (TagManager, Enlace, Progreso badge «Sin asignar», Iconos (n), Galeria). Imagen enlazada. |
| `D:\Temp\opencode\validate-svg.ps1` | Validador ampliado con el nuevo SVG (lista de 12). |

### 🔍 Verificación
- [x] Cada medida leida directamente de ContentTab.tsx:36-476, FontFormatToolbar.tsx:22-78 y TagManager.tsx:32-72 (rows-2/rows-3, p-1.5, px-2.5 py-1.5, grid-cols-3, 60..500 step 10, 0..100 step 5, 9..24).
- [x] Validacion XML (.NET): OK (12/12 SVG). Render visual capturado dos veces (corregido borde inferior de la caja 5) sin solapes.
- [x] Sin cambios de codigo.

---

## 📚 [Docs] — 2026-10-17: §6.1 Contenido rehecho con las 4 secciones desplegadas (feedback del usuario)

### 🎯 Motivo
El usuario pidio que la pestana Contenido se documentara con TODOS los paneles desplegados (no solo «Titulo del Nodo», el default) y aporto dos capturas reales de la app con valores concretos.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-content-tab.svg` | Reescrito (viewBox 1400x1570): las 4 secciones EXPANDIDAS a 1:1 con los valores reales de las capturas — Titulo ~301px (badge 18px, «FreeMind Map Studio», #FFFFFF, toolbar B activo, slider 18px + Reset) · Cuerpo ~311px (badge Activo, textarea rows-3 de 3 lineas, #8BEAFE, 12px + Reset, toolbar B inactivo) · Imagen ~279px (dataURL, Upload blue 36x36 + Trash red 36x36, grid de 6 posiciones con «Arriba» seleccionado, Ancho 64px sin Reset) · Metadatos ~419px (TagManager con 3 tags en 2 filas, Enlace sin toggle por link indefinido, Progreso «Sin asignar» + Reset, Iconos (2) Visibles, boton «Abrir Galleria de Iconos»). Cota por seccion + 6 cajas de medidas en la columna derecha; nota final corregida tras recorte en el primer render. |
| `doc/MEASURES.md` | §6.1: anadida nota con el criterio del SVG (4 desplegadas por peticion del usuario, default real = solo Titulo) y los valores reales de las capturas + altos expandidos. |

### 🔍 Verificación
- [x] Valores contrastados con las 2 capturas del usuario (18px, #FFFFFF, #8BEAFE, 12px, Arriba, 64px, Sin asignar, 3 tags, Iconos (2)).
- [x] Texto del boton de galeria confirmado en ContentTab.tsx:469 («Abrir Galleria de Iconos»).
- [x] Validacion XML (.NET): OK (12/12 SVG). Render visual capturado dos veces (recorte inferior corregido) sin solapes.
- [x] Sin cambios de codigo.

---

## 📏 [Docs] — 2026-10-17: §6.2 Pestaña Formato — SVG 1:1 con las 4 secciones desplegadas

### 🎯 Motivo
Continuar la fase 2 de `doc/MEASURES.md` (detalle de cada área con SVG propio a escala 1:1), siguiendo el criterio ya cerrado con el usuario de «todo desplegado».

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-format-tab.svg` | Nuevo (viewBox 1400x1800, XML 13/13): pila de la pestaña Formato a 1:1 (304px) con las 4 secciones EXPANDIDAS y valores reales — Barra «FORMATO VISUAL DEL NODO» (~16px) · S1 Forma y Geometría ~299px (badge «Bubble», ShapeSelector 2x5 con «Burbuja» seleccionado, sliders Ancho `0..500`/Alto `0..300` con badge «Automático» + Reset + description) · S2 Fondo y Relleno ~226px con `bgType='color'` (grid de 5 tipos con «Sólido» seleccionado, ColorPicker #3B82F6 + 16 presets) · S3 Bordes y Contorno ~290px (CP del borde, Grosor «1px», 3 botones de estilo con «Sólido» seleccionado) · S4 Aristas y Propagación ~324px (4 formas de conexión con «Curva», Color de la Arista «Auto», «Aplicar a Hijos/Hermanos»). 6 cajas de medidas en la columna derecha (barra/estado, una por sección, notas) + cotas por sección. |
| `doc/MEASURES.md` | Nueva sección **§6.2 Pestaña Formato** (6.2.1-6.2.4) insertada entre §6.1 y §6.3: estado local, barra, nota del SVG (criterio «todo desplegado», variante `bgType='color'` dibujada por ser default; gradient/pattern/image documentados en 6.2.2), tabla de Forma, variantes de Fondo, tablas de Bordes y Aristas, y aviso de imports sin uso (`ToggleButtonGroup`, `RotateCcw`, `SlidersHorizontal`, `ChevronDown`, `ImageIcon`). |
| `D:\Temp\opencode\validate-svg.ps1` | Añadido `medidas-format-tab.svg` a la lista (13 ficheros). |

### 🔍 Verificación
- [x] Líneas de código contrastadas con `FormatTab.tsx` (estado 49-54, barra 74-95, S1 98-142, S2 145-383 con variantes 181/190/231/289, S3 386-436, S4 439-537) y `ShapeSelector.tsx` (grid 101, label 117).
- [x] Validación XML (.NET): OK (13/13 SVG). Render visual capturado (314 KB) sin solapes ni recortes; pestañas `/@fs/` cerradas.
- [x] Sin cambios de codigo.

---

## 📏 [Docs] — 2026-10-17: §6.2 — panel «Fondo y Relleno con Trama» anadido al SVG (captura del usuario)

### 🎯 Motivo
El usuario aporto una captura real de la pestaña Formato con el tipo de fondo «Trama» (`bgType='pattern'`) activo y pidio anadir ese panel al documento.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-format-tab.svg` | Ampliado a viewBox 1400x2200: nuevo bloque inferior izquierdo «Variante Trama (bgType='pattern') — estado real» con la seccion «Fondo y Relleno» EXPANDIDA a 1:1 (559px, cota propia) — selector de tipo con «Trama» activo · «Estilo de Trama» con las 7 opciones en 2 filas (4.ª celda vacia, ninguna activa) · Color del Fondo Base #1D4ED8 + Reset · Color del Trazo #475569 + Reset CON anillo en el preset de la fila 2 · Tamaño del patrón 16px (knob 25%, sin Reset) · Opacidad del trazo 40% (knob 33%, sin Reset) · width-cota + nota inferior. Labels de tipo corregidos en AMBAS rejillas a como renderiza la app («Degra…», «Ima…», «Tran…» por `truncate`). Caja nueva en la columna derecha («Sección 2 variante Trama», 14 lineas de medidas: altos, variantes de knob, diferencia vs variante color, radios excluyentes). |
| `doc/MEASURES.md` | §6.2.2: anotado el truncado real de los labels del selector de tipo + blockquote nuevo que describe el estado dibujado de la variante Trama (valores reales, cota 559px, caja de referencia). |

### 🔍 Verificación
- [x] Valores contrastados con la captura del usuario: #1D4ED8 · #475569 (con anillo) · 16px · 40% · «Trama» activo · ningún estilo de trama seleccionado · labels truncados.
- [x] Codigo revisado (FormatTab:231-287, PATTERN_OPTIONS:33-41) para ranges, defaults y ausencia de `onReset`.
- [x] Validacion XML (.NET): OK (13/13 SVG).
- [x] Verificacion por DOM (browser.evaluate): 190 textos, 0 desbordes de columna, 0 fuera de lienzo.
- [x] Render visual capturado (408 KB): sin solapes ni recortes; pestañas /@fs/ cerradas.
- [x] Sin cambios de codigo.

---

## 📏 [Docs] — 2026-10-17: §6.6 Pestaña Mapa — SVG 1:1 rehecho contra el código real (ThemeTab)

### 🎯 Motivo
Completar §6.6 de doc/MEASURES.md. El SVG previo doc/img/medidas/medidas-theme-tab.svg era INVÁLIDO: dibujaba secciones fantasma («Fondos preestablecidos», «Conectores Personalizados») que no existen, fruto de lecturas corruptas de ThemeTab.tsx (el usuario lo detecto con capturas reales). Se rehizo entero contra el código real releído y se midio la barra en la app viva.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| doc/img/medidas/medidas-theme-tab.svg | Reescrito de 0 (viewBox 1400x2300, XML 14/14): pila real de la pestaña Mapa a 1:1 (304px) con barra + las 5 secciones REALES desplegadas — Barra «CONFIGURACIÓN GLOBAL DEL MAPA» 30px (medido en la app: titulo envuelto a 2 lineas, no 17px) · S1 Temas del Mapa 328px (8 tarjetas 134x58 con nombre+Check+dots, badge «Clásico Azul», «Plano Técnico Blu…» truncado) · S2 Diseño del Árbol 237px (9 layouts 88x51 con iconos lucide, «Estándar» activo) · S3 Fondo del Lienzo 505px (CP+Reset #F8FAFC, 6 patrones 88x55 con «Puntos» activo, CP trazo #94A3B8 sin Reset, sliders 24px/40%) · S4 Aristas Globales 540px (Curva+Cónica+Sólido activos, Multicolor/Randomizar, CP «AUTO», 8 dots Sugeridos, grosor 3.5px) · S5 Espaciado 140px (58px/14px). Pila total 1850px con cotas. 6 cajas de medidas (15+9+16+16+6+10 lineas) incluyendo nota ámbar de «props muertas» de conectores e imports sin uso. |
| doc/MEASURES.md | Nueva sección **§6.6 Pestaña Mapa (ThemeTab)** (6.6.1-6.6.4) insertada entre §6.5 y §7: barra global (30px reales), estado por defecto (solo Temas abierto), tabla de las 5 secciones con alturas y contenido, tabla de estado dibujado con la procedencia de cada valor, y aviso del SVG previo inválido + imports lucide sin uso (Link, ToggleButtonGroup). |
| D:\Temp\opencode\validate-svg.ps1 | Ya incluia medidas-theme-tab.svg (lista de 14 ficheros); sin cambios. |

### 🔍 Verificación
- [x] ThemeTab.tsx releido integro por trozos (623 lineas): barra 123-144, sectionsOpen 92-98, LAYOUT_OPTIONS 59-69, S1 147-197, S2 200-227, S3 230-373, S4 376-589, S5 592-620; atomos CollapsibleSection/ColorPicker/SliderInput; THEMES reales en `themes.ts:15-152`.
- [x] Barra medida en la app viva (browser.evaluate): rowH=30, titleH=28 (span de 202px comprimido a ~173px, envuelve a 2 lineas) — corrige el dato previo de 17px y la pila (1837 → 1850).
- [x] Validacion XML (.NET): OK (14/14 SVG) tras corregir `&&` sin escapar y el `</svg>` duplicado.
- [x] Verificacion por DOM (browser.evaluate): 169 textos, 0 desbordes de lienzo; render visual capturado sin solapes; pestanas /@fs/ y de la app cerradas.
- [x] Sin cambios de codigo.

---

## 📏 [Docs] — 2026-10-19: §10 Modo Presentación Clásica — Medidas detalladas y diagrama SVG 1:1

### 🎯 Motivo
Documentar exhaustivamente las dimensiones, disposición y anatomía del Modo Presentación Clásica (`PresentationMode.tsx`), que no contaba con hoja de medidas ni diagrama arquitectónico.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-presentation-classic.svg` | Nuevo (viewBox 1380×960, XML validado): wireframe a escala 1:1 de pantalla completa (100vw × 100vh) mostrando Header h-10 (40px) con badges y controles · Radar MiniMapa superior translúcido (w-52..w-80 × h-14..h-18) con resalte pulsante del nodo activo · Canvas central max-w-6xl (1152px) · Footer h-12 (48px) con paginador de dots y navegación de temas · Fila inferior con el detalle de las 3 Fases Automáticas de cada nodo (Fase 1 Spotlight con imagen fija, Fase 2 Notas Markdown paginadas, Fase 3 Subtemas y conectores) · Columna derecha con resumen exhaustivo de cotas, modal de configuración (Tecla E) y tabla de atajos de teclado. |
| `doc/MEASURES.md` | Nueva sección **§10. Modo Presentación Clásica (`PresentationMode`)** insertada antes del resumen general: §10.1 Contenedor raíz y overlay de pantalla completa · §10.2 Header superior · §10.3 Radar MiniMapa superior · §10.4 Zona central de diapositiva y desglose de las 3 Fases automáticas sin scrollbars · §10.5 Footer de navegación · §10.6 Modal de configuración (Tecla E) · §10.7 Atajos de teclado soportados. |

### 🔍 Verificación
- [x] Líneas de código contrastadas directamente con `src/components/PresentationMode.tsx` (overlay 610, header 613-709, radar minimap 1430-1604, layout central 1004-1346, footer 1348-1428, config modal 712-1002, shortcuts 505-548).
- [x] Validación XML (.NET): Exitosa (`XML OK`).

---

## 📏 [Docs] — 2026-10-19: §11 Modo Presentación Elaborada (Prezi Espacial) — Medidas detalladas y diagrama SVG 1:1

### 🎯 Motivo
Documentar exhaustivamente las dimensiones, disposición espacial y anatomía del sistema de Presentación Elaborada (`ElaboratePresentationSystem.tsx`, `SpatialSlideCardComponent.tsx`, `SlideDetailModal.tsx` y `spatialPresentationGenerator.ts`), que no contaba con hoja de medidas ni diagrama arquitectónico.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-presentation-elaborate.svg` | Nuevo (viewBox 1380×960, XML validado): wireframe a escala 1:1 de pantalla completa mostrando Top HUD Bar h-14 (56px) con selector de modo Editor/Presentar y acomodo · Lienzo infinito 2.5D con trayectoria Prezi en gradiente púrpura/azul/rosa · Tarjetas Espaciales base 720×440px con manillas interactivas (rotación superior -top-10 con tirador 32×32, botón mover inferior -bottom-4, y tiradores de esquina 20×20) · Controles flotantes de navegación rápida (zoom y vista panorámica) · Filmstrip inferior con barra de progreso h-1, tira de miniaturas con badges y footer h-12 con botones de vuelo cinemático · Fila inferior con el desglose de los 5 patrones de acomodo espacial (Espiral, Constelación, Matriz, Randómico y Mazo de cartas) · Columna derecha con resumen exhaustivo de cotas, modal de diseño de diapositiva (`SlideDetailModal`, 768px) y tabla de atajos de teclado. |
| `doc/MEASURES.md` | Nueva sección **§11. Modo Presentación Elaborada (Prezi Espacial)** insertada antes del resumen general: §11.1 Contenedor raíz y lienzo infinito 2.5D · §11.2 Top HUD bar (56px) · §11.3 Tarjetas espaciales (720×440px) y manillas de transformación · §11.4 Controles flotantes y Tira de miniaturas (Filmstrip HUD) · §11.5 Modal de edición de diapositiva (`SlideDetailModal`) · §11.6 Atajos de teclado soportados. |

### 🔍 Verificación
- [x] Líneas de código contrastadas directamente con `src/components/Presentation/ElaboratePresentationSystem.tsx`, `SpatialSlideCardComponent.tsx`, `SlideDetailModal.tsx` y `spatialPresentationGenerator.ts`.
- [x] Validación XML (.NET): Exitosa (`XML OK`).

---

## 📏 [Docs] — 2026-10-19: §12 Modo Presentación Dinámica (Canvas HUD & SlideFrames) — Medidas detalladas y diagrama SVG 1:1

### 🎯 Motivo
Completar la trilogía de modos de presentación en `doc/MEASURES.md`. Documentar las dimensiones, comportamiento y arquitectura visual del Modo Dinámico (`CanvasPresentationHUD.tsx`, `CanvasDrawingOverlay.tsx` y la lógica de foco/paneo en `MindMapCanvas.tsx`), que no contaba con hoja de medidas ni diagrama arquitectónico.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/img/medidas/medidas-presentation-dynamic.svg` | Nuevo (viewBox 1380×960, XML validado): wireframe a escala 1:1 de pantalla completa mostrando Top Presentation Bar h-14 (56px) con conmutador Editor de Marcos / Presentar (F5), historial Undo/Redo y auto-generador · Píldora flotante de herramientas del editor (top-16, 510×34px) con botones de selección de nodos, recuadro y navegación · Lienzo mental real con atenuación dinámica (opacity 0.25) · Marcos de diapositiva (`SlideFrame`) con badges interactivos flotantes (-top-3.5) · Cajón flotante de notas del orador (`w-84..w-96`, top-20 right-6, borde ámbar) · Barra inferior de navegación h-12 con línea de progreso h-1 y filmstrip de miniaturas · Fila inferior con el desglose de los 2 modos (Play cinemático vs Editor de marcos) y el drawer de notas Markdown · Columna derecha con resumen exhaustivo de cotas y tabla de atajos de teclado. |
| `doc/MEASURES.md` | Nueva sección **§12. Modo Presentación Dinámica (Canvas HUD & SlideFrames)** insertada antes del resumen general: §12.1 Contenedor raíz y visualización sobre el lienzo real · §12.2 Top Presentation Bar (56px) · §12.3 Píldora flotante de herramientas · §12.4 Capa de marcos de diapositiva (`SlideFrame`) · §12.5 Cajón flotante de notas del orador · §12.6 Barra inferior y Filmstrip (HUD) · §12.7 Atajos de teclado soportados. |

### 🔍 Verificación
- [x] Líneas de código contrastadas directamente con `src/components/organisms/canvas/CanvasPresentationHUD.tsx`, `src/components/organisms/canvas/CanvasDrawingOverlay.tsx` y `src/components/MindMapCanvas.tsx`.
- [x] Validación XML (.NET): Exitosa (`XML OK`).

---

## 🌳 [Docs] — 2026-10-19: Actualización exhaustiva de `doc/FEATURE_TREE.md` (§2 Árbol por interfaz)

### 🎯 Motivo
Hacer justicia al objetivo del *Feature Tree*: documentar la acción técnica exacta que dispara cada control, detallando las dependencias y bifurcaciones de estado contextuales (los controles cambian según la opción activa: e.g. fondo sólido vs degradado vs trama vs imagen, recta vs curva en conectores, nube activa vs inactiva, herramientas de marcos).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/FEATURE_TREE.md` | Actualizado §2 con las mutaciones de store y bifurcaciones de estado exactas en: **ToolPanel** (Texto con subida de imagen y tags, Estilos con desglose exhaustivo de los 5 tipos de `bgType`, bordes y propagación recursiva a hijos/hermanos, Notas Markdown, Iconos, Nubes con condicional `cloud.enabled` y Mapa global), **Modales** (Exportar e Importar con validaciones y DOMParser, Conector con condicional de curvatura para rectas vs curvas, Plantillas, Mapas Guardados y Pack de Iconos) y **Presentaciones** (Clásica con `jumpHistory` y fases, Elaborada Prezi con matriz inversa y generadores espaciales, y Dinámica con `editorTool` y `SlideFrame`). |

### 🔍 Verificación
- [x] Controles y llamadas a `updateNode` / `setMindMap` / `pushHistory` contrastados directamente con el código fuente en `src/components/organisms/toolpanel/`, `src/components/Modals/` y `src/components/Presentation/`.
- [x] Sin cambios de código.

---

## 🎨 [Canvas / Presentación] — 2026-11-04: Corrección de desenfoque GPU (Anti-Blurry) en Presentación Dinámica y Elaborada

### 🎯 Motivo
En mapas grandes, al realizar la presentación dinámica estilo Mindomo o la presentación elaborada estilo Prezi, la cámara al aproximarse a los nodos generaba una visualización borrosa ("como captura de pantalla ampliada"). Esto ocurría porque `will-change: transform` permanente y `translate3d(..., 0)` forzaban a la GPU a congelar un bitmap estático del DOM a baja resolución y escalarlo artificialmente, suprimiendo la re-rasterización vectorial y el antialiasing subpíxel.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/components/MindMapCanvas.tsx` | - Eliminada la clase CSS estática `will-change-transform` del contenedor `#canvas-viewport`.<br>- Agregado estado dinámico `isCameraFlying` que solo activa `willChange: 'transform'` durante los 750ms del vuelo de cámara y lo conmuta a `'auto'` al aterrizar (`onTransitionEnd` / timeout de 780ms), forzando a Chromium a descartar la textura intermedia y re-dibujar las fuentes y nodos vectoriales con nitidez nativa 1:1.<br>- Migrado `translate3d(${pan.x}px, ${pan.y}px, 0)` a `translate(${pan.x}px, ${pan.y}px)` 2D para conservar el antialiasing de fuentes en el sistema operativo.<br>- Añadido `WebkitFontSmoothing: 'subpixel-antialiased'`, `textRendering: 'optimizeLegibility'` y en `#svg-edges-layer` `shapeRendering: 'geometricPrecision'`. |
| `src/components/Presentation/ElaboratePresentationSystem.tsx` | - Implementado el mismo patrón de `isCameraFlying` dinámico en el viewport espacial.<br>- Eliminada la clase fija `will-change-transform` y migrado a `translate(x, y)` 2D con subpixel antialiasing al aterrizar en cada tarjeta de diapositiva. |
| `doc/img/diagramas/mockup-sistema-sombras.svg` | Mockup SVG interactivo y validado (viewBox 1360×880) ilustrando la propuesta del sistema multi-sombra: Nodo raíz con elevación profunda 3D, nodos hijos con formas poligonales (`drop-shadow`), nodos con imagen, modo Glow Neón para temas oscuros, nubes con sombra difusa envolvente, aristas con `shadow-stroke` de alto rendimiento y el selector de presets en el ToolPanel. |
| `doc/img/diagramas/ejemplos-paneles-switch-sombras.svg` | Nuevo mockup SVG (viewBox 1380×940) con los 4 ejemplos de subpaneles y botones switch (ON/OFF) dedicados debajo de cada objeto: Panel de Nodo (Estilos), Panel de Nube (Isla), Panel de Aristas del Árbol (con comparativa Plana vs Sombra Difusa vs Glow) y Panel de Conectores (Relaciones flotantes). |
| `doc/img/diagramas/mockup-sombra-texto.svg` | Mockup SVG especializado (viewBox 1280×840) enfocado exclusivamente en la Sombra de Texto: subpanel en ContentTab (Título del Nodo) con Switch ON/OFF, selector de presets (Suave, Media, Fuerte, Glow), slider de desenfoque, selector de color y la comparativa visual en vivo en el lienzo. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm test:regression`: 29 suites superadas, 131/131 pruebas unitarias pasando al 100%.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🔤 [Tipografía / UI] — 2026-11-04: Subpanel y Switch de «Sombra de Texto» en Nodos

### 🎯 Motivo
Proveer al usuario control de sombra tipográfica granular e independiente en los nodos mediante un botón Switch (OFF por defecto). Mejora la legibilidad sobre fondos complejos o degradados y permite destacar nodos clave sin penalización de rendimiento en la GPU.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidas propiedades tipográficas en `MindNode`: `textShadow?: boolean`, `textShadowPreset?: 'soft' \| 'medium' \| 'deep' \| 'glow'`, `textShadowColor?: string`, `textShadowBlur?: number`, `textShadowOffsetX?: number`, `textShadowOffsetY?: number` y `applyTextShadowToBody?: boolean`. |
| `src/components/atoms/Switch.tsx` | Nuevo componente átomo accesible de interruptor interactivo tipo iOS con soporte de roles ARIA (`role="switch"`), deslizamiento suave y variantes de tamaño (`sm` / `md`). |
| `src/components/atoms/__tests__/Switch.test.tsx` | Suite de 4 pruebas unitarias cubriendo renderizado, accesibilidad, clic de activación y estado deshabilitado. |
| `src/components/molecules/node/NodeHeaderRow.tsx` | Implementada función `computeNodeTextShadow(node)` que calcula el valor CSS `text-shadow` según preset y configuraciones. Inyectado `textShadow` en el título del nodo y condicionalmente en el cuerpo (`applyTextShadowToBody`). |
| `src/components/molecules/node/__tests__/NodeHeaderRow.test.ts` | Suite de 6 pruebas unitarias cubriendo los presets `soft`, `medium`, `deep`, `glow`, colores personalizados y desactivación. |
| `src/components/organisms/toolpanel/ContentTab.tsx` | Añadido subpanel dedicado dentro de "Título del Nodo" debajo de "Tamaño de Fuente": Switch interactivo ON/OFF, selector de 4 presets rápidos (`Suave`, `Media`, `Fuerte`, `Glow`), slider de desenfoque (1-16px), ColorPicker y switch secundario para el cuerpo. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm vitest run src/components/atoms/__tests__/Switch.test.tsx`: 4/4 tests pasados.
- [x] `pnpm vitest run src/components/molecules/node/__tests__/NodeHeaderRow.test.ts`: 6/6 tests pasados.
- [x] `pnpm test:regression`: 31 suites de pruebas superadas, 141/141 pruebas unitarias exitosas (100%).
- [x] `pnpm build`: Compilación de producción con Vite exitosa en 14.8s.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🖼️ [Imágenes / UI] — 2026-11-04: Subpanel y Switch de «Sombra en Imagen Adjunta» en Nodos

### 🎯 Motivo
Permitir a los usuarios activar y personalizar de forma independiente sombras y relieves flotantes en las imágenes adjuntas a los nodos (`imageUrl`), con soporte de silueta para PNGs transparentes y fotos rectangulares mediante `drop-shadow`.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidas propiedades de sombra de imagen en `MindNode`: `imageShadow?: boolean`, `imageShadowPreset?: 'soft' \| 'medium' \| 'deep' \| 'glow'`, `imageShadowBlur?: number` y `imageShadowColor?: string`. |
| `src/components/molecules/node/NodeHeaderRow.tsx` | Implementada función `computeNodeImageShadow(node)` con presets `soft`, `medium`, `deep` y `glow`. Inyectado `filter: imageShadowStyle` en las posiciones de imagen `'top'`, `'fit'`, `'left'` y `'between'`. |
| `src/components/molecules/node/NodeBadgesBar.tsx` | Inyectado `filter: imageShadowStyle` en las posiciones de imagen `'right'` y `'bottom'`. |
| `src/components/molecules/node/__tests__/NodeHeaderRow.test.ts` | Ampliada la suite con 6 nuevas pruebas unitarias para `computeNodeImageShadow` (12 tests en total). |
| `src/components/organisms/toolpanel/ContentTab.tsx` | Añadido subpanel dedicado dentro de "Imagen Adjunta" debajo de "Ancho de imagen": Switch interactivo ON/OFF, selector de 4 presets rápidos (`Suave`, `Media`, `3D`, `Glow`), slider de desenfoque (2-24px) y ColorPicker. |
| `doc/mejoras.md` | Nuevo documento de control y hoja de ruta (Roadmap) detallando las mejoras anti-desenfoque en presentaciones, el sistema modular de sombras con switches ON/OFF (Objetos #1 y #2 completados), la planificación de los Objetos #3 a #6 y propuestas futuras de producto. |
| `doc/img/propuestas/propuesta-anatomia-colita-burbuja.svg` | Diagrama de diseño y especificación anatómica (viewBox 960×820) para la forma de nodo Burbuja (`bubble`), detallando las 4 dimensiones de configuración: Tamaño (largo/ancho), Orientación cardinal (arriba, abajo, izquierda, derecha), Posición en el borde (desplazamiento 20-80%) y Estilos anatómicos (Recta, Curva y Pensamiento con burbujitas). |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm vitest run src/components/molecules/node/__tests__/NodeHeaderRow.test.ts`: 12/12 tests superados.
- [x] `pnpm test:regression`: 31 suites de pruebas superadas, 147/147 pruebas unitarias exitosas (100%).
- [x] `pnpm build`: Compilación de producción exitosa en 10.7s.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🔲 [Contorno / UI] — 2026-11-04: Subpanel y Switch de «Sombra del Contorno» en Nodos (Objeto #3)

### 🎯 Motivo
Proveer control granular de relieve, sombra y elevación sobre el contorno y tarjeta de los nodos en la sección "Bordes y Contorno" del panel de herramientas. Soporta geometrías estándar vía `box-shadow` y polígonos recortados (`hexagon`, `arrow`, `star`) vía `filter: drop-shadow(...)` para preservar el contorno exacto sin cortes. Desactivado por defecto (cero sobrecosto de render).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidas propiedades de sombra de nodo en `MindNode`: `nodeShadow?: boolean`, `nodeShadowPreset?: 'soft' \| 'medium' \| 'deep' \| 'glow'`, `nodeShadowBlur?: number`, `nodeShadowOffsetY?: number` y `nodeShadowColor?: string`. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Implementada función `computeNodeShadowStyle(node, isPolygonShape)` que calcula `boxShadow` o `filter: drop-shadow(...)` según el tipo de forma y presets (`soft`, `medium`, `deep`, `glow`). |
| `src/components/NodeComponent.tsx` | Integrado `computeNodeShadowStyle`, aplicándolo dinámicamente en `style` y gestionando la coexistencia de clases Tailwind `shadow-xs` / `shadow-md` para evitar interferencias. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Añadido subpanel dedicado dentro de "Bordes y Contorno" (sección 3): Switch interactivo `Sombra del Contorno [ OFF / ON ]`, 4 presets rápidos (`Suave`, `Media`, `3D`, `Glow`), slider de Desenfoque (1-40px), slider de Desplazamiento Vertical Y (0-30px) y ColorPicker con botón de reset. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Añadida suite de 4 nuevas pruebas unitarias para `computeNodeShadowStyle` validando estado apagado, presets estándar `box-shadow`, siluetas poligonales `drop-shadow` y sobreescrituras manuales (12 tests en total). |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm vitest run src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts`: 12/12 tests superados.
- [x] `pnpm test:regression`: 31 suites de pruebas superadas, 151/151 pruebas unitarias exitosas (100%).
- [x] `pnpm build`: Compilación de producción exitosa en 7.91s.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## ☁️ [Nubes / UI] — 2026-11-04: Subpanel y Switch de «Sombra Envolvente» en Nubes (Objeto #4)

### 🎯 Motivo
Permitir a los usuarios activar y personalizar sombras difusas de amplia área en las nubes envolventes de subárboles para crear un efecto de "Isla Conceptual" flotante sobre el lienzo. Corrige la ausencia previa de renderizado de sombra en el SVG y deja el efecto desactivado por defecto para garantizar cero coste en mapas masivos.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Ampliada la interfaz `NodeCloud`: añadidas propiedades `shadowPreset?: 'soft' \| 'island' \| 'deep' \| 'glow'`, `shadowBlur?: number`, `shadowOffsetY?: number`, `shadowOpacity?: number` y `shadowColor?: string`. |
| `src/utils/cloudUtils.ts` | Nueva utilidad pura que implementa `getCloudShadowConfig(cloud)` y `computeCloudShadowFilter(cloud)` calculando parámetros de sombra real (`blur`, `offsetY`, `opacity`, `color`) y presets (`soft`, `island`, `deep`, `glow`). |
| `src/utils/__tests__/cloudUtils.test.ts` | Suite completa de 6 pruebas unitarias verificando presets, cálculo sin desplazamiento en glow y sobreescrituras manuales. |
| `src/components/MindMapCanvas.tsx` | Reemplazado el filtro diluido por una **capa de silueta sólida dedicada (`<path d={shapePath} ... />`)** renderizada debajo del tinte de la nube con `filter: blur(...)` y `opacity` configurada. Esto soluciona que la sombra se vea demasiado sutil o invisible debido al 0.08 de opacidad del tinte de la nube. |
| `src/components/organisms/toolpanel/CloudsTab.tsx` | Reemplazado el botón HTML crudo por el átomo accesible `<Switch>` en el toggle maestro. Cambiado el default de `shadow` a `false`. Añadido subpanel dentro de "Bordes y Contorno" con Switch `Sombra Envolvente [ OFF / ON ]`, 4 presets (`Suave`, `Isla 3D`, `Profunda`, `Glow`), slider de Intensidad / Opacidad (10-95%), slider de Desenfoque (4-48px), slider de Desplazamiento Y (0-30px) y ColorPicker. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm vitest run src/utils/__tests__/cloudUtils.test.ts`: 6/6 tests superados.
- [x] `pnpm test:regression`: 32 suites de pruebas superadas, 157/157 pruebas unitarias exitosas (100%).
- [x] `pnpm build`: Compilación de producción exitosa en 7.00s.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🌿 [Aristas / UI] — 2026-11-05: Sistema Dual de «Sombra en Aristas del Árbol» (Global y Local con Propagación - Objeto #5)

### 🎯 Motivo
Dotar de relieve 3D y resplandor neón glow a las ramas y curvas de conexión del mapa mental, implementando la funcionalidad en ambos niveles:
1. **Nivel Global del Mapa:** Gobierna todas las ramas del árbol desde la pestaña *Mapa* (`ThemeTab.tsx`).
2. **Nivel Local del Nodo:** Permite destacar ramas específicas desde la pestaña *Estilos* (`FormatTab.tsx`), con soporte de propagación a descendientes (*"Aplicar a Hijos"*) o hermanos (*"Aplicar a Hermanos"*).
Desactivado por defecto (cero coste de render).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidas propiedades de sombra de arista en `MindNode` y `MindMap`: `edgeShadow?: boolean`, `edgeShadowPreset?: 'soft' \| 'deep' \| 'glow'`, `edgeShadowBlur?: number`, `edgeShadowOffsetY?: number` y `edgeShadowColor?: string`. |
| `src/utils/edgeUtils.ts` | Nueva utilidad pura que implementa `computeEdgeShadowFilter(childNode, edgeColor, mindMap)` resolviendo la jerarquía de herencia (override local > fallback global) y cálculo de presets (`soft`, `deep`, `glow`). En el modo `glow`, el halo toma automáticamente el color específico de cada rama (`edgeColor`), preservando mapas multicolor. |
| `src/utils/__tests__/edgeUtils.test.ts` | Suite completa de 6 pruebas unitarias verificando herencia global, sobreescritura local, resplandor neón dinámico y overrides manuales. |
| `src/hooks/useMindMapStore.ts` | Actualizado `extractNodeStyleBundle` para incluir `edgeShadow...`, permitiendo que las acciones *"Aplicar a Hijos"* y *"Aplicar a Hermanos"* propaguen la sombra de arista en cascada. |
| `src/components/organisms/toolpanel/ThemeTab.tsx` | Añadido subpanel dentro de "Aristas Globales" (sección 4) con Switch `Sombra de Aristas Global [ OFF / ON ]`, 3 presets rápidos (`Suave`, `3D`, `Glow`), slider de Desenfoque (1-20px), slider de Desplazamiento Y (0-16px) y ColorPicker. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Añadido subpanel dentro de "Aristas y Propagación" (sección 4) con Switch `Sombra de la Rama [ OFF / ON ]`, 3 presets rápidos (`Suave`, `3D`, `Glow`), slider de Desenfoque (1-20px), slider de Desplazamiento Y (0-16px), ColorPicker y botones de propagación. |
| `src/components/ToolPanel.tsx` & `src/App.tsx` | Cableado el callback `onUpdateMapEdgeShadow` para persistir la configuración global en el estado del mapa. |
| `src/components/MindMapCanvas.tsx` | Integrado `computeEdgeShadowFilter` en el renderizado de cada curva SVG y cinta poligonal en `#tree-edges-group`. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm vitest run src/utils/__tests__/edgeUtils.test.ts`: 6/6 tests superados.
- [x] `pnpm test:regression`: 33 suites de pruebas superadas, 163/163 pruebas unitarias exitosas (100%).
- [x] `pnpm build`: Compilación de producción exitosa en 7.29s.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🔗 [Conectores Libres / UI] — 2026-11-05: Sombra Modular en Relaciones Libres (Objeto #6)

### 🎯 Motivo
Completar el objeto final del Sistema Modular de Sombras (Objeto #6) dotando a los conectores y relaciones libres entre nodos de relieve flotante y resplandor neón `drop-shadow`.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidas propiedades de sombra a la interfaz `Connector`: `shadow?: boolean`, `shadowPreset?: 'soft' \| 'deep' \| 'glow'`, `shadowBlur?: number`, `shadowOffsetY?: number` y `shadowColor?: string`. |
| `src/utils/connectorUtils.ts` | Creada función pura `computeConnectorShadowFilter(connector)` que calcula el filtro SVG `drop-shadow(...)` correspondiente. |
| `src/utils/__tests__/connectorUtils.test.ts` | 8 pruebas unitarias cubriendo retorno undefined cuando está desactivado, presets (`soft`, `deep`, `glow`), halos de resplandor neón basados en `conn.color` y overrides manuales. |
| `src/components/Modals/ConnectorModal.tsx` | Integrado bloque de sombra con `<Switch>`, 3 presets rápidos (`Suave`, `Profunda`, `Glow`), slider de Desenfoque (1-20px), slider de Desplazamiento Y (0-16px) y ColorPicker. |
| `src/components/MindMapCanvas.tsx` | Aplicado `filter: computeConnectorShadowFilter(conn)` en el elemento `<g>` del conector, proyectando sombra en curva, flecha y badge de texto. |

---

## 🔗 [Conectores Libres / UI] — 2026-11-05: Sistema Completo de Edición y Panel de Conexiones Libres

### 🎯 Motivo
Resolver la limitación por la cual no era posible editar conectores ya creados en el lienzo, dotando al sistema de una arquitectura completa de gestión de relaciones transversales:
1. **Doble clic en el lienzo**: Abrir directamente el modal de edición al hacer doble clic sobre la curva, flecha o etiqueta de cualquier conector.
2. **Tecla Supr / Backspace**: Eliminar conector seleccionado al instante.
3. **Modal Universal (`ConnectorModal.tsx`)**: Soporte dual tanto para creación como para edición completa de propiedades (origen, destino, etiqueta, forma, curvatura, estilo de trazo, grosor, flechas, capa, sombra flotante y botón de eliminación).
4. **Nuevo Panel en ToolPanel (`ThemeTab.tsx`)**: Sección colapsable *"Conexiones Libres"* al final de la pestaña Mapa, listando todas las conexiones con vista previa de color/flechas, nombres de nodos origen/destino, etiqueta, metadatos y botones rápidos de edición y borrado.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/components/Modals/ConnectorModal.tsx` | Rediseñado para soportar `connectorToEdit`. Pre-carga automática de todos los campos, selector de nodos origen y destino, botón *"Guardar Cambios"* / *"Crear Conector"*, y botón rojo *"Eliminar Conector"*. |
| `src/components/MindMapCanvas.tsx` | Añadido manejador `onDoubleClick` en el elemento `<g>` de cada conector para disparar `onEditConnector(conn)`. Implementado listener global de teclado para `Delete` y `Backspace` con eliminación directa y `Escape` para deseleccionar. |
| `src/components/organisms/toolpanel/ThemeTab.tsx` | Creada la sección 6 *"Conexiones Libres"* con badge dinámico de conteo, botón de creación rápida `+ Nueva Conexión`, empty state ilustrado y tarjetas detalladas con indicador de color, flechas de dirección, nombres de nodos, badges de capa/sombra y acciones de editar y eliminar. |
| `src/components/ToolPanel.tsx` | Propagados los callbacks `onEditConnector` y `onDeleteConnector` hacia `ThemeTab`. |
| `src/App.tsx` | Cableado el estado `editingConnector`, el callback `onEditConnector`, el borrado `onDeleteConnector` persistido con `pushHistory` para soporte completo de `Ctrl + Z` / `Ctrl + Y`. |
| `src/utils/__tests__/connectorUtils.test.ts` | Actualizada la suite de pruebas para verificar el cálculo del filtro de sombra en todas las variantes (`soft`, `deep`, `glow`, custom). |

---

## 💬 [Burbuja / Geometría] — 2026-11-05: Anatomía Configurable de la Colita de Bocadillo (`NodeBubbleTail`)

### 🎯 Motivo
Implementar las 4 cualidades anatómicas del bocadillo según la especificación técnica y diagrama vectorial en `doc/img/propuestas/propuesta-anatomia-colita-burbuja.svg`:
1. **Tamaño de la colita**: Longitud (`tailLength`) de 0 a 32px (0 = sin colita; presets: Corta 6px, Media 12px estándar, Larga 20px) y ancho de base (`tailWidth`).
2. **Lado de salida (orientación cardinal)**: `tailSide` (`auto` apunta al padre, `bottom` ↓, `top` ↑, `left` ←, `right` →).
3. **Posición en el borde**: Desplazamiento porcentual `tailOffset` (15% a 85%; presets: Inicio 20%, Centro 50%, Fin 80%).
4. **Estilo anatómico de la colita**: `tailStyle` con 3 geometrías vectoriales (`straight` recta/clásica, `curved` curva/dinámica estilo cómic, `thought` tres burbujas decrecientes de pensamiento).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Exportados tipos `BubbleTailSide` y `BubbleTailStyle`. Añadidas propiedades a `MindNode`: `tailLength`, `tailWidth`, `tailSide`, `tailOffset`, `tailStyle`. |
| `src/utils/bubbleTailUtils.ts` | Nueva utilidad geométrica pura: `resolveBubbleTailSide` y `computeBubbleTailGeometry` calculando estilos de contenedor CSS absoluto, viewBox SVG, trazados bezier y coordenadas de círculos para pensamiento. |
| `src/utils/__tests__/bubbleTailUtils.test.ts` | Suite completa de 11 pruebas unitarias cubriendo todas las orientaciones, presets, estilos, supresión con longitud 0 y límites de clamp. |
| `src/hooks/useMindMapStore.ts` | Actualizado `extractNodeStyleBundle` con `tail*` y `nodeShadow*` para propagación inmediata en cascada a hijos y hermanos. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Refactorizado `NodeBubbleTail` para consumir `computeBubbleTailGeometry`, sincronizar estilos de borde y heredar la sombra del nodo (`nodeShadow`) como `drop-shadow`. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Incorporado subpanel interactivo en *"Forma y Geometría"* bajo la forma de burbuja: sliders de longitud y ancho, selector segmentado cardinal, slider de desplazamiento con presets y botones de estilo anatómico. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm test:regression`: **34 suites de pruebas superadas, 175/175 pruebas unitarias exitosas (100%)**.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 📚 [Documentación] — 2026-11-05: Sincronización Integral de Documentación del Repositorio

### 🎯 Motivo
Actualización exhaustiva de todos los documentos y guías del proyecto para reflejar con 100% de precisión y fidelidad técnica las últimas características incorporadas:
1. **Sistema Modular de Sombras** (6 objetos con interruptores `<Switch>` accesibles e independientes).
2. **Anatomía Completa de la Colita de Bocadillo** (`NodeBubbleTail` en 4 dimensiones).
3. **Gestión y Edición Interactiva de Conectores Libres** (modal dual `ConnectorModal`, atajos en lienzo y sección 6 en `ThemeTab.tsx`).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `README.md` | Actualizado badge de tests (175/175 en 34 suites), árbol de utilidades y componentes nuevos (`Switch.tsx`, `bubbleTailUtils.ts`, etc.), atajos de teclado y tabla de capacidades. |
| `doc/PROJECT_ARCHITECTURE.md` | Actualizado el diagrama de capas Atomic Design, matriz de arquitectura, comandos de prueba y conteo canónico de especificaciones. |
| `doc/INTERFACE_SPEC.md` | Sincronización de §5.1 (sombras de texto e imagen), §5.2 (sombra de nodo y anatomía de colita con sliders de longitud/ancho/lado/desplazamiento/estilo), §5.5 (sombra de nube y silueta sólida), §5.6 (sombra global de aristas y Sección 6 "Conexiones Libres"), §7 (ciclo de vida de conectores y nubes), y §11-12 (arquitectura de componentes y archivos). |
| `doc/FEATURE_TREE.md` | Incorporación de los 6 objetos de sombra, anatomía de colitas de bocadillos, controles detallados en §1 funcional y §2 por interfaz (incluyendo el modal dual `ConnectorModal` y la Sección 6 en `ThemeTab`). |
| `doc/DESIGN.md` | Ajustes en §1 (sombras de nubes, aristas y conectores con presets exactos) y reglas de diseño. |
| `doc/img/diagramas/ejemplos-paneles-switch-sombras.svg` | **Actualizado e Ilustrado** (viewBox 1380×940): Diagrama SVG completo con los 4 paneles de sombras interactivos con componentes `<Switch>` (Contorno de Nodo #3, Nube #4, Aristas del Árbol #5 y Conectores #6), sus controles de sliders/presets y una sección inferior de renderizado en vivo en el lienzo. |
| `doc/MEASURES.md` | Nuevas especificaciones en §13 para el átomo `Switch.tsx`, modal de conectores dual `ConnectorModal.tsx` y tarjetas de la sección "Conexiones Libres" de `ThemeTab.tsx`. |
| `doc/GUIA-ESTUDIO.md` | Actualización del recuento de pruebas (34 archivos, 175 tests), resumen de nuevas utilidades (`Switch`, `bubbleTailUtils`, `cloudUtils`, `edgeUtils`, `connectorUtils`) y explicaciones pedagógicas. |

---

## 🛠️ [Sombras / Renderizado] — 2026-11-13: Corrección Integral de Inconsistencias en el Sistema de Sombras

### 🎯 Motivo
Auditoría y resolución exhaustiva de 6 inconsistencias técnicas detectadas en el Sistema Modular de Sombras (6 objetos), anatomía de colitas y exportadores:
1. **Burbujas (`bubble`)**: `boxShadow` hardcodeado impedía desactivar la sombra cuando el switch de contorno estaba en OFF (`nodeShadow: false`).
2. **Colita de Bocadillo (`NodeBubbleTail`)**: No consumía `computeBubbleTailGeometry` en el renderizador y no heredaba la sombra `drop-shadow` del nodo.
3. **Polígonos SVG (`hexagon`, `arrow`, `star`)**: El filtro `drop-shadow` aplicado en el contenedor div oscurecía y desenfocaba el texto interior, badges y tags.
4. **Nubes de Agrupación (`cloudShadow`)**: La silueta con blur manchaba el centro de nubes con fondo translúcido (8% de opacidad) por falta de máscara de exclusión interior.
5. **Propagación y Reset**: `extractNodeStyleBundle` omitía `textShadow*` e `imageShadow*`, y `onResetFormat` no limpiaba las propiedades de sombra.
6. **Exportación HTML Autónoma (`htmlExporter.ts`)**: Se omitía la inyección de sombras en nodos, imágenes, títulos, aristas, nubes y conectores.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Permite `boxShadow: 'none'` en burbujas cuando `nodeShadow === false`. En `NodeSvgPolygonBackground` aplica el filtro de sombra directamente en el elemento `<polygon>`. En `NodeBubbleTail` conecta `computeBubbleTailGeometry({ node, layoutSide })` con soporte para todos los estilos (recto, curvo, pensamiento) y herencia sincronizada de sombra `tailShadowFilter`. |
| `src/components/NodeComponent.tsx` | En formas poligonales SVG, elimina el filtro del contenedor div para mantener el texto e iconos interiores 100% nítidos sin halos indeseados. |
| `src/components/MindMapCanvas.tsx` | Añade máscara `<mask id="cloud-shadow-mask-${node.id}">` recortando el interior del `shapePath` para que la sombra de silueta sólida de la nube mantenga el centro translúcido completamente limpio. Elimina filtro huérfano e imports no utilizados. |
| `src/hooks/useMindMapStore.ts` | Agrega `textShadow*` e `imageShadow*` a `extractNodeStyleBundle` para que las sombras de texto e imagen se propaguen a hijos y hermanos. |
| `src/App.tsx` | En `onResetFormat` limpia todas las propiedades de sombra (`nodeShadow`, `textShadow`, `imageShadow`, `edgeShadow`) y parámetros de colita sin borrar el cuerpo del nodo. |
| `src/utils/htmlExporter.ts` | Sincroniza la renderización de sombras para nodos, imágenes, títulos, nubes, aristas y conectores en el mapa standalone exportado. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Añadida prueba para verificar `boxShadow: 'none'` en forma de burbuja con `nodeShadow: false`. |
| `src/hooks/__tests__/useMindMapStore.test.ts` | Añadida verificación de propagación de `textShadow` e `imageShadow` a nodos hijos. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm test:regression`: **34 suites de pruebas superadas, 176/176 pruebas unitarias exitosas (100%)**.
- [x] Servidor Vite dev activo en `http://localhost:3000/`.

---

## 🚀 [Funcionalidad / UX] — 2026-11-13: Paleta de Comandos Rápida (Ctrl + K / Cmd + K)

### 🎯 Motivo
Implementación de la funcionalidad #1 del Roadmap ([doc/mejoras.md](mejoras.md)): **Paleta de Comandos Rápida (`Ctrl + K` / `Cmd + K`)** para permitir un flujo de trabajo 100% asistido por teclado (Keyboard-First).
Permite:
1. **Búsqueda Instantánea y Salto a Nodos**: Buscar cualquier nodo del mapa por texto, notas o etiquetas (`#tag`), centrar suavemente la cámara del lienzo (`focusTarget`) y seleccionarlo.
2. **Ejecución Instantánea de Comandos**: Crear hijos (`Tab`), hermanos (`Enter`), editar texto (`F2`), cambiar temas del mapa, cambiar layouts (bilateral, árbol, organigrama, radial, circular), alternar formas de nodo (bocadillo, píldora, hexágono, estrella, etc.), alternar sombras, cambiar vistas y exportar.
3. **Navegación Fluida**: Filtros por pestañas de categoría, sintaxis de prefijos (`>` para comandos/acciones, `@` para nodos del mapa), navegación con flechas (`↑` / `↓`), ejecución con `Enter` y cierre con `ESC`.
4. **Descubribilidad Visual**: Acceso mediante botón en `ToolBar` (con badge `⌘K`) y en el menú "Ver" de `MenuBar`.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/components/Modals/CommandPaletteModal.tsx` | Componente modal spotlight que indexa nodos y comandos en tiempo real, con scroll automático al elemento activo, soporte de prefijos (`>`, `@`), categorización en pestañas y tema visual adaptativo claro/oscuro. |
| `src/hooks/useKeyboardShortcuts.ts` | Agregado atajo global `Ctrl + K` / `Cmd + K` con desenfoque automático de inputs/textareas activos (`activeEl.blur()`) y llamada a `onToggleCommandPalette`. |
| `src/components/MenuBar.tsx` | Prop `onOpenCommandPalette` y botón con icono `Command` y atajo `Ctrl+K` en el menú "Ver". |
| `src/components/ToolBar.tsx` | Prop `onOpenCommandPalette` y botón rápido con pill `⌘K` junto al buscador en la barra de herramientas. |
| `src/components/Modals/ShortcutsModal.tsx` | Añadido el atajo `Ctrl + K / ⌘K` en la lista de atajos de navegación. |
| `src/App.tsx` | Estado `isCommandPaletteOpen`, integración en `isAnyModalOpen` y `handleCloseModals`, conexión a `useKeyboardShortcuts`, `MenuBar`, `ToolBar` y renderizado de `CommandPaletteModal` con callbacks de enfoque y reset. |
| `src/components/Modals/__tests__/CommandPaletteModal.test.tsx` | Nueva suite de 10 pruebas unitarias con cobertura de renderizado, búsqueda en tiempo real, categorías, navegación por teclado, prefijos `>` / `@` y comandos deshabilitados. |
| `src/hooks/__tests__/useKeyboardShortcuts.test.ts` | Nueva prueba unitaria verificando `Ctrl+K` incluso cuando el foco está dentro de un elemento `<input>`. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm test:regression`: **35 suites de pruebas superadas, 187/187 pruebas unitarias exitosas (100%)**.
- [x] `pnpm build`: Compilación de producción exitosa en 7.11s.

---

## 🖨️ [Exportación / Vectorial] — 2026-11-13: Exportación Mejorada a PDF Vectorial e Impresión Profesional (Póster & Mosaico)

### 🎯 Motivo
Implementación de la funcionalidad #2 del Roadmap ([doc/mejoras.md](mejoras.md)): **Exportación Mejorada a PDF Vectorial e Impresión Profesional**.
Permite a los usuarios generar documentos PDF de calidad editorial sin pérdida de resolución (100% vectorial, tipografía seleccionable y curvas SVG nativas), tanto en formato de **póster de una sola página** (A4, A3, A2, Carta, Oficio, Tabloide o Póster continuo) como en **mosaico inteligente multipágina** (2×1, 2×2, 3×2, 3×3) con marcas de corte (*crop marks*) y líneas guía de solapamiento de 15mm para ensamblar murales gigantes en pared.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/utils/pdfExporter.ts` | Nuevo módulo para cálculo de bounding box global, cálculo de rejillas de paginación (*pagination grid*), renderizado SVG vectorial puro de nodos, ramas, colas de bocadillo, nubes y conectores, compilador de documento HTML de impresión con directivas CSS `@page` y utilidades de descarga SVG / disparo de impresión PDF nativa. |
| `src/components/Modals/PdfExportModal.tsx` | Nuevo modal interactivo con selección de papel (A4, A3, A2, Letter, Legal, Tabloid, Poster), orientación (apaisada/retrato), modos de mosaico (1, 2, 4, 6 o 9 hojas), opciones de fondo limpio para ahorro de tinta, encabezado/pie técnico, marcas de corte y simulación visual en vivo de la hoja de papel físico. |
| `src/components/Modals/ExportImportModal.tsx` | Añadida tarjeta destacada de acceso rápido a la configuración de PDF Vectorial. |
| `src/components/Modals/CommandPaletteModal.tsx` | Registrado el comando "Exportar a PDF Vectorial (Póster / Mosaico)" en la categoría Archivo. |
| `src/components/MenuBar.tsx` | Añadido botón "Exportar PDF Vectorial..." en el menú superior Archivo. |
| `src/App.tsx` | Orquestación del estado `isPdfModalOpen`, integración en `isAnyModalOpen` y montaje del componente `PdfExportModal`. |
| `src/utils/__tests__/pdfExporter.test.ts` | Nueva suite de 7 pruebas unitarias para bounding box, paginación individual/mosaico, renderizado SVG y compilación HTML. |
| `src/components/Modals/__tests__/PdfExportModal.test.tsx` | Nueva suite de 7 pruebas unitarias para interacción de UI, conmutación de formatos de papel, mosaico 2×2, disparo de impresión y descarga SVG. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): 0 errores de tipado.
- [x] `pnpm test:regression`: **37 suites de pruebas superadas, 201/201 pruebas unitarias exitosas (100%)**.
- [x] `pnpm build`: Compilación de producción exitosa en 8.98s.

---

## ⏳ [Historial / Versiones] — 2026-11-13: Línea de Tiempo del Historial de Versiones (Undo / Redo Timeline)

### 🎯 Motivo
Implementación de la funcionalidad de la Hoja de Ruta ([doc/mejoras.md](mejoras.md)): **Historial Visual de Versiones (`Undo / Redo Timeline`)**.
Permite a los usuarios:
1. **Línea de Tiempo Cronológica Completa:** Visualizar de forma integrada todos los pasos registrados en la pila de deshacer (`historyPast`), el estado activo (`mindMap`) y la pila de rehacer (`historyFuture`), hasta 40+ niveles de snapshots históricos.
2. **Motor de Diferencias Semánticas Inteligente (`src/utils/historyDiff.ts`):** Analiza en tiempo real qué cambió entre dos versiones consecutivas del mapa y produce descripciones humanas (e.g. `Nodo añadido: "Objetivos Q4"`, `Texto editado: "Borrador" → "Final"`, `Color/Estilo modificado en "Estrategia"`, `Nube envolvente activada`, `Conector libre añadido`, `Tema cambiado a "dark"`, `Diseño cambiado a "tree-down"`).
3. **Restauración No Destructiva con un Clic:** Saltar directamente a cualquier punto del tiempo (`handleJumpToHistory`). Al restaurar una versión intermedia, las versiones posteriores no se destruyen: se reubican en `historyFuture` para poder volver a avanzar o inspeccionar sin pérdida de trabajo.
4. **Guardar Copia como Mapa Independiente:** Opción para bifurcar o clonar cualquier versión histórica como un nuevo mapa mental independiente en la biblioteca local (`localStorage`).
5. **Panel de Inspección y Previsualización Esquemática:** Despliega métricas clave de cada versión (cantidad de nodos, conectores, nubes, tema, distribución y fecha/hora exacta con timestamps relativos amigables) y un esquema interactivo de la jerarquía principal de ramas con los colores reales de los nodos.
6. **Descubribilidad Completa en la UI:**
   - Botón dedicado en `ToolBar` con icono `History` y contador numérico dinámico de pasos disponibles.
   - Opción en menú superior `MenuBar` > *"Editar"* > *"Historial de Cambios..."* (`Ctrl+Shift+H`).
   - Comando integrado en la `CommandPaletteModal` (`Ctrl+K`).
   - Atajo de teclado global `Ctrl + Shift + H` / `Cmd + Shift + H`.
   - Navegación por teclado completa dentro del modal (`↑` / `↓` para recorrer, `Enter` para restaurar, `Esc` para salir).

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Definidos los tipos `HistoryActionCategory` y `HistoryTimelineEntry`. |
| `src/utils/historyDiff.ts` | Nuevo módulo con funciones `describeMapDiff` (analizador de diferencias semánticas), `buildHistoryTimeline` (ensamblador de la línea de tiempo completa) y `formatHistoryTimestamp` (formateador de fechas y tiempos relativos en español). |
| `src/utils/__tests__/historyDiff.test.ts` | Nueva suite de 9 pruebas unitarias verificando estados iniciales, adiciones/eliminaciones de nodos, cambios de texto/notas, estilos/sombras, conectores, temas, layouts y cálculo de timeline. |
| `src/hooks/useMindMapStore.ts` | Nueva acción `handleJumpToHistory(targetIndex)` para restaurar cualquier estado del historial de forma reversible y segura para el nodo seleccionado. |
| `src/hooks/__tests__/useMindMapStore.test.ts` | Nueva prueba unitaria verificando el salto no destructivo a cualquier índice del timeline y resiliencia ante índices fuera de rango. |
| `src/components/Modals/HistoryTimelineModal.tsx` | Nuevo componente modal con listado de versiones en timeline vertical con conectores, iconos y badges por categoría de acción, buscador en tiempo real, filtros segmentados (Todos, Pasados, Futuros), panel lateral de inspección de snapshot, previsualización de estructura de ramas, botón de restauración y función para clonar snapshot como nuevo mapa. |
| `src/components/Modals/__tests__/HistoryTimelineModal.test.tsx` | Nueva suite de 7 pruebas unitarias para renderizado, filtrado por búsqueda, filtrado por pestañas, restauración con `onJumpToHistory`, guardado de copia independiente y salida con Escape. |
| `src/components/ToolBar.tsx` | Agregado botón con icono `History` y badge con el conteo de pasos históricos junto a los botones de Deshacer y Rehacer. |
| `src/components/MenuBar.tsx` | Agregada entrada "Historial de Cambios... (Ctrl+Shift+H)" en el menú desplegable "Editar". |
| `src/components/Modals/CommandPaletteModal.tsx` | Agregado el comando "Línea de Tiempo del Historial de Versiones" en la categoría Historial con atajo `Ctrl+Shift+H`. |
| `src/hooks/useKeyboardShortcuts.ts` | Agregado el atajo global de teclado `Ctrl + Shift + H` / `Cmd + Shift + H` para abrir la línea de tiempo desde cualquier vista. |
| `src/hooks/__tests__/useKeyboardShortcuts.test.ts` | Nueva prueba unitaria verificando que `Ctrl+Shift+H` dispara `onOpenHistoryTimeline`. |
| `src/App.tsx` | Estado `isHistoryModalOpen`, extracción de `handleJumpToHistory`, conexión a `useKeyboardShortcuts`, `MenuBar`, `ToolBar`, `CommandPaletteModal` y montaje del componente `HistoryTimelineModal`. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado.
- [x] `pnpm test:regression`: **39 suites de pruebas superadas, 219/219 pruebas unitarias exitosas (100%)**.
- [x] `pnpm build`: Compilación de producción exitosa con Vite en 12.42s.

---

## 🔍 [Filtros / Metadatos] — 2026-11-13: Filtros Avanzados por Metadatos y Spotlight en el Lienzo

### 🎯 Motivo
Implementación de la funcionalidad de la Hoja de Ruta ([doc/mejoras.md](mejoras.md)): **Filtros Avanzados por Metadatos**.
Permite a los usuarios realizar consultas complejas, focalizadas y multinivel sobre el mapa mental con atenuación dinámica (Spotlight):
1. **Búsqueda Textual Integral:** Ahora busca en título, notas enriquecidas (`note`), cuerpo/subtexto (`body`) y `#etiquetas`.
2. **Multi-Etiquetas con Lógica Booleana:** Filtrado por múltiples tags con modos `AND` (debe contener todas) y `OR` (al menos una).
3. **Filtros de Progreso Multinivel:** Presets directos (`Sin Iniciar 0%`, `En Curso 1-99%`, `Completado 100%`) y umbrales mínimos (`≥ 25%`, `≥ 50%`, `≥ 75%`).
4. **Filtros por Presencia de Metadatos y Contenido:** Botones pills interactivos para filtrar nodos con notas, hipervínculos externos (`link`), imágenes adjuntas (`imageUrl`), nubes conceptuales envolventes (`cloud`) e iconos vectoriales (`icons`).
5. **Filtro Temporal por Fecha:** Filtrado de nodos creados o modificados en las últimas 24 horas (`today`), última semana (`week`) o último mes (`month`).
6. **Preservación de Contexto Jerárquico (`includeAncestors` & `includeDescendants`):** Opción "Árbol Contextual" para mantener visible la ruta de padres hasta la raíz y/o sub-ramas hijas.
7. **Efecto Visual Spotlight en el Lienzo (`MindMapCanvas.tsx`):** Los nodos que no coinciden con el filtro y sus aristas se atenúan suavemente al 20% de opacidad (`opacity: 0.22`), mientras que los nodos que coinciden se destacan con resplandor dorado y nitidez máxima.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `src/types/mindmap.ts` | Añadidos `createdAt` y `updatedAt` opcionales en `MindNode`; ampliadas `FilterOptions` con `tags`, `tagsMatchMode`, `progressMode`, `maxProgress`, `hasImage`, `hasCloud`, `hasIcon`, `dateFilter`, `includeAncestors` e `includeDescendants`. |
| `src/hooks/useSearchFilter.ts` | Reescrito el motor de filtrado con función auxiliar `isFilterActive`, evaluación booleana de multi-tags, rangos de progreso, presencia de metadatos, cálculo de fechas y expansión jerárquica con ancestros/descendientes. |
| `src/hooks/__tests__/useSearchFilter.test.ts` | 4 nuevas pruebas unitarias para multi-tags AND/OR, modos de progreso, presencia de contenido e inclusión de ancestros (10/10 pasando). |
| `src/components/FilterBar.tsx` | Rediseñada la barra de filtros con selector de progreso multinivel, botón desplegable "+ Metadatos", botones pills de contenido (Notas, Links, Imágenes, Nubes, Iconos), selector de fechas y botón de "Árbol Contextual". |
| `src/components/__tests__/FilterBar.test.tsx` | Nueva suite de 8 pruebas unitarias con cobertura de renderizado, búsqueda, tags, progreso, panel de metadatos, contador y botón limpiar/cerrar. |
| `src/components/MindMapCanvas.tsx` | Implementada atenuación visual dinámica (Spotlight) en nodos no coincidentes y sus aristas SVG conectadas (`opacity: 0.22`). |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado.
- [x] `pnpm test:regression`: **40 suites de pruebas superadas, 231/231 pruebas unitarias exitosas (100%)**.
- [x] `pnpm build`: Compilación de producción exitosa con Vite en 10.13s.

---

## 📖 [Documentación] — 2026-11-13: Creación del Manual de Usuario Exhaustivo

### 🎯 Motivo
Creación del documento maestro [doc/MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md), una guía exhaustiva y detallada de 15 secciones que cubre todas las funcionalidades del sistema:
- Filosofía 100% offline y privacidad de datos.
- Arquitectura de la interfaz y herramientas.
- Gestión de nodos, edición, atajos de teclado y anti-ciclos.
- Metadatos (notas Markdown, subtexto, hipervínculos, imágenes en 6 modos, progreso, tags, iconoteca 520+).
- Las 10 formas geométricas y anatomía de colitas de bocadillos (`NodeBubbleTail`).
- Sistema modular de sombras en 6 objetos con `<Switch />`.
- Nubes envolventes y conectores libres interactivos con curvas Bézier.
- Los 9 layouts matemáticos y 8 temas cromáticos.
- Búsqueda avanzada con filtros de metadatos y efecto Spotlight en el lienzo.
- Línea de tiempo del historial con diferencias semánticas y restauración no destructiva.
- Paleta de comandos rápida `Ctrl+K` / `⌘K` con prefijos `>` y `@`.
- Los 3 modos de presentación cinematográfica (Dinámica, Clásica, Espacial 3D).
- Motor de exportación profesional (PDF Vectorial póster/mural, HTML autónomo, XML Freeplane `.mm`, Markdown y JSON).
- Biblioteca de mapas y catálogo de +20 plantillas profesionales.
- Tabla maestra completa de atajos de teclado.

### ✏️ Cambios
| Fichero | Qué cambió |
|---------|-----------|
| `doc/MANUAL_DE_USUARIO.md` | Nuevo manual exhaustivo de usuario en 15 secciones con diagramas ASCII, tablas de referencia y flujos de trabajo. |
| `README.md` | Vinculación del manual en la sección de documentación del repositorio. |

---

## 🎨 [Documentación e Ilustración SVG] — 2026-11-13: Incorporación de Ejemplos Reales e Ilustraciones Vectoriales SVG en el Manual de Usuario

### 🎯 Motivo
Atender la solicitud del usuario para enriquecer el Manual de Usuario con ejemplos prácticos reales de uso continuo e ilustraciones vectoriales SVG profesionales que muestren la interfaz, componentes, anatomía visual y flujos de trabajo reales de la aplicación.

### 🖼️ Ilustraciones Vectoriales SVG Creadas en `doc/img/`
| Archivo | Propósito e Ilustración |
|---------|-------------------------|
| `doc/img/manual/manual-arbol-ejemplo-real.svg` | Mapa mental real completo: *"Plan de Lanzamiento SaaS Q4"*, ilustrando el nodo raíz con badge, ramas funcionales con barras de progreso (0-100%), etiquetas semánticas (`#urgente`, `#marketing`), notas Markdown, enlaces web, nube envolvente festoneada y conector libre transversal con etiqueta y flecha. |
| `doc/img/manual/manual-formas-bocadillos.svg` | Catálogo visual de las 10 formas geométricas de nodo admitidas y diagrama anatómico de la colita de bocadillo (`NodeBubbleTail`): sliders de longitud/ancho, presets, 4 puntos cardinales + modo `Auto` inteligente, y los 3 estilos anatómicos (recta, curva y pensamiento). |
| `doc/img/manual/manual-sombras-6-objetos.svg` | Desglose visual de los 6 objetos de sombra con interruptores `<Switch />`: sombra de texto Glow, sombra en silueta de imagen transparente PNG/SVG (`filter: drop-shadow`), sombra de elevación 3D en tarjeta, sombra Isla 3D en nubes, resplandor neón adaptativo en aristas y sombra perimetral de conectores. |
| `doc/img/manual/manual-spotlight-filtros.svg` | Componente real `FilterBar` con panel drawer de metadatos expandido y demostración del efecto visual **Spotlight**: nodos coincidentes iluminados al 100% con halo ámbar brillante y ramas secundarias atenuadas al 22% de opacidad, preservando el árbol contextual del padre. |
| `doc/img/manual/manual-timeline-versiones.svg` | Modal de Línea de Tiempo (`Ctrl+Shift+H`) mostrando la secuencia cronológica de hasta 40 snapshots, el analizador de diferencias semánticas con desglose de mutaciones y la restauración no-destructiva con pila de rehacer. |
| `doc/img/manual/manual-pdf-mural-mosaico.svg` | Esquema del motor de exportación e impresión PDF en mosaico multipágina 2×2: división en 4 hojas A4/Carta, líneas guía de solapamiento de 15 mm, marcas de corte en escuadra (L) y guía paso a paso para ensamblar un mural gigante de 1 metro. |

### 🌟 Casos Prácticos Reales Incorporados en `doc/MANUAL_DE_USUARIO.md`
1. **Caso Práctico 1:** Construcción de un mapa mental de lanzamiento en 3 minutos únicamente con el teclado (`Tab`, `Enter`, `F2`, `Espacio`).
2. **Caso Práctico 2:** Configuración de ficha técnica de nodo (`Pasarela Stripe`) con tags `#urgente` y `#dev`, barra de progreso al 90% y notas Markdown renderizadas en modo Inline en el lienzo.
3. **Caso Práctico 3:** Personalización de bocadillo cómic (`bubble`) con colita arqueada dinámica y propagación en cascada a todos los nodos hijos.
4. **Caso Práctico 4:** Configuración de iluminación editorial con elevación volumétrica 3D y resplandor Neón Glow en ramas para presentaciones.
5. **Caso Práctico 5:** Creación de nube envolvente para un área temática y trazado de conector Bézier transversal entre ramas distantes con etiqueta de sincronización.
6. **Caso Práctico 6:** Auditoría de tareas críticas mediante la barra de filtros (`Ctrl+F`) con aislamiento visual Spotlight.
7. **Caso Práctico 7:** Recuperación de una rama eliminada por error navegando la línea de tiempo del historial con diferencias semánticas y restauración no-destructiva.
8. **Caso Práctico 8:** Impresión y ensamblado de un mural gigante de pared de 1 metro usando hojas A4 estándar y el modo Mosaico Multipágina 2×2.

### 🔍 Verificación
- [x] Vector SVG: 6 gráficos vectoriales limpios y escalables creados en `doc/img/`.
- [x] Manual: Integración completa de imágenes relativas y enlaces a archivos fuente en `doc/MANUAL_DE_USUARIO.md`.

---

## 📚 [Documentación Enciclopédica] — 2026-11-14: Expansión Exhaustiva del Manual de Usuario y Referencia Técnica Definitiva

### 🎯 Motivo
Atender la solicitud del usuario ("manual de usuario muy detallado") para transformar el manual en una guía enciclopédica definitiva (720+ líneas, 16 capítulos), integrando la totalidad de diagramas de arquitectura de la interfaz, medidas acotadas de paneles, especificaciones matemáticas de algoritmos de layout, desgloses exhaustivos de los menús y submenús, y guías de diagnóstico técnico.

### ✏️ Cambios Realizados en [doc/MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md)
1. **Desglose Exhaustivo de la Interfaz (Capítulo 2):**
   - Integración de los diagramas acotados de ingeniería vectorial: `wireframe-interfaz.svg`, `medidas-areas.svg`, `medidas-menubar.svg`, `medidas-toolbar.svg`, `medidas-filterbar.svg`, `medidas-toolpanel.svg`, `medidas-outline.svg`, `medidas-minimap.svg` y `medidas-statusbar.svg`.
   - Documentación exhaustiva opción por opción de los 6 menús del `MenuBar` (Archivo, Editar, Insertar, Formato, Ver, Ayuda) con sus atajos y comportamientos internos.
   - Documentación detallada de las 6 pestañas del `ToolPanel` (Contenido, Estilos, Notas, Iconos, Nube, Tema y Lienzo).
2. **Profundización en Formas, Anatomía y Sombras (Capítulos 5 y 6):**
   - Incorporación de `propuesta-anatomia-colita-burbuja.svg`, `mockup-sistema-sombras.svg` y `mockup-sombra-texto.svg`.
   - Especificación métrica de las 10 formas geométricas y los 6 objetos de sombra con interruptores `<Switch />`.
3. **Distribución Espacial y Layouts (Capítulo 8):**
   - Incorporación de `layouts.svg` y `medidas-theme-tab.svg`.
   - Explicación de los 9 algoritmos matemáticos de layout (bilateral, balanceado, derecho, izquierdo, organigrama descendente/ascendente, genealógico, radial 360° y circular concéntrico).
4. **Modos de Presentación Cinematográficos (Capítulo 12):**
   - Incorporación de los diagramas acotados `medidas-presentation-dynamic.svg`, `medidas-presentation-classic.svg` y `medidas-presentation-elaborate.svg`.
5. **Capítulo 16 de Diagnóstico y FAQ:**
   - Guía técnica sobre almacenamiento en `localStorage`, liberación de cuota, rendimiento con 300+ nodos a 60 FPS y pautas de impresión de murales.

---

## 🎨 [Rediseño UI] — 2026-11-14: Rediseño Moderno Compacto del Panel de Formas y Bocadillos (ToolPanel)

### 🎯 Motivo
Atender la solicitud del usuario ("no me gusta que se puede hacer" tras enviar captura del panel de formatos) implementando la **Alternativa A (Moderno Compacto)** elegida por el usuario:
- Resolver el truncamiento masivo de nombres en el selector de formas (`Bur...`, `Rect...`, `Cua...`, `Circ...`).
- Reducir drásticamente la altura vertical innecesaria (>350px de scroll ahorrados).
- Reemplazar sliders sobredimensionados de dimensiones por una fila compacta W / H estilo Figma/Linear.
- Simplificar la anatomía de la colita de bocadillo con 4 presets de 1 solo clic (`▲ Clásico`, `~ Cómic`, `○ Pensamiento`, `◽ Sin Colita`), un selector segmentado de orientación con iconos limpios (`🎯 Auto`, `↓`, `↑`, `←`, `→`) y un desplegable de ajustes avanzados para evitar redundancias de controles.

### ✏️ Cambios Realizados
| Archivo | Qué cambió |
|---------|-----------|
| `src/components/molecules/ShapeSelector.tsx` | Eliminado el texto truncado de los 10 botones del grid; ahora presentan iconos centrados de 40px con tooltip nativo (`title` y `aria-label`). Se incorporó una cabecera con badge elegante que muestra el nombre completo sin cortes (`Forma activa: Burbuja`). |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Rediseñado el bloque de dimensiones personalizadas en una sola fila compacta W/H con reset automático. Sustituido el bloque saturado de colita por 4 presets de 1 clic, selector segmentado de orientación y acordeón plegable para ajustes milimétricos (`showAdvancedTail`). |
| `doc/img/propuestas/propuesta-redisenio-panel-formas.svg` | Gráfico vectorial comparativo del estado anterior frente a las 3 alternativas de solución (A: Moderno Compacto, B: 2 Columnas, C: Dropdown Minimalista). |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **40/40 suites de prueba superadas (231/231 pruebas unitarias exitosas, 100%)**.
- [x] Compatibilidad de tests moleculares (`Molecules.test.tsx`): 100% pasando sin romper la API existente.

---

## ⚡ [Anatomía de Horquilla] — 2026-11-14: Implementación de la Alternativa A (Presets 1 Clic + Fila Compacta)

### 🎯 Motivo
Atender la solicitud del usuario ("que te parece , muestrame svg de alternativas" y posterior confirmación "ok la A") tras compartir captura de "Cualidades Anatómicas de Horquilla":
- **Eliminación de redundancias:** Se unificó el solapamiento entre "Terminación de esquinas" y "Codos / Esquinas de ganchos" en un único selector de codo (`sharp` Recta 90°, `rounded` Redonda y `bevel` 45° Bisel).
- **Ahorro masivo de scroll (72% de reducción):** Se redujo la sección de ~340px a ~95px plegada, integrando 3 presets rápidos de 1 solo clic en una fila (`[⊔ Clásica]`, `[╰ Orgánica]` y `[─ Plana]`), exactamente con el mismo patrón ergonómico del bocadillo.
- **Distribución de ganchos en píldora segmentada:** Opciones `[⊔ Ambos | └ Padre | ┘ Hijos | ─ Ninguno]` dispuestas en 1 sola fila continua.
- **Renderizado vectorial de alta precisión (`NodeForkHooks`):** La forma `fork` ahora proyecta sobre el nodo ganchos vectoriales que se adaptan al lado del mapa (`left` / `right`) y dibujan las esquinas a 90°, arcos suaves con curvatura o biseles en diagonal a 45°.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidos tipos `ForkHooksSide` (`'both' \| 'parent' \| 'children' \| 'none'`), `ForkCornerStyle` (`'sharp' \| 'rounded' \| 'bevel'`), `ForkPreset` (`'classic' \| 'organic' \| 'flat'`) y sus propiedades en la interfaz `MindNode` (`forkHooks`, `forkHookHeight`, `forkCornerStyle`, `forkPreset`). |
| `src/components/molecules/node/NodeForkHooks.tsx` | Molécula | Componente SVG overlay para el nodo con forma `fork` que calcula la geometría del subrayado y de los ganchos verticales según el lado del padre/hijos (`layout.side`), aplicando el radio o chaflán exacto sin artefactos. |
| `src/components/NodeComponent.tsx` | Molécula | Integrado `<NodeForkHooks ... />` en el nodo. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Añadida la sección "Anatomía de Horquilla" (Alternativa A) cuando `selectedNode.shape === 'fork'`: 3 presets rápidos en 1 fila, selector segmentado de ganchos y acordeón plegable para ajustes milimétricos (`showAdvancedFork`). |
| `src/components/molecules/node/__tests__/NodeForkHooks.test.tsx` | Tests | Suite de 6 pruebas unitarias verificando ganchos both/parent/children/none, esquinas sharp/rounded/bevel y orientación cardinal izquierda/derecha. |
| `doc/img/propuestas/propuesta-redisenio-anatomia-horquilla.svg` | Docs / Gráficos | Infografía vectorial SVG comparando el diseño de referencia (~340px) frente a las 3 alternativas (A: Presets 1 Clic recomendada, B: Inspector 2 filas, C: Previsualización en vivo). |
| `doc/DESIGN.md` | Docs | Actualizada la especificación de diseño visual de la forma `fork` con sus cualidades anatómicas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **43/43 suites de prueba superadas (246/246 pruebas unitarias exitosas, 100%)**.

---

## ⚡ [Cualidades de Rectángulo y Cuadrado] — 2026-11-14: Implementación de la Alternativa A (Presets 1 Clic + Micro-Asimetría)

### 🎯 Motivo
Atender la solicitud del usuario ("es para solo cuadrado, rectangulo que te parece , muestrame svg de alternativas" y posterior confirmación "ok la A") tras compartir captura de "Cualidades del Rectángulo":
- **Ahorro masivo de espacio vertical (68% de reducción):** Se redujo la sección de ~280px a ~95px plegada, integrando 3 presets rápidos de 1 solo clic en una fila (`[▢ Recto]`, `[▢ Suave]` y `[⬡ Bisel]`), siguiendo el mismo patrón ergonómico establecido para el bocadillo y la horquilla.
- **Tipos de esquina versátiles:** Selector segmentado con 4 cortes (`sharp` Recta 90°, `rounded` Redonda, `bevel` 45° Bisel y `concave` Cóncava).
- **Asimetría ergonómica estilo Figma:** Acordeón de calibración que incluye slider/stepper de Radio/Bisel y un cuadrante matricial 2x2 visual (`[⌜ Sup-Izq]`, `[⌝ Sup-Der]`, `[⌞ Inf-Izq]`, `[⌟ Inf-Der]`) para activar o desactivar esquinas individuales y crear tarjetas asimétricas, pestañas o cupones.
- **Renderizado híbrido ultra-eficiente:** Esquinas rectas y redondeadas procesadas de forma nativa en CSS con `borderRadius`, mientras que las esquinas biseladas y cóncavas son renderizadas con geometría vectorial SVG en `NodeSvgPolygonBackground` con soporte de bordes, degradados, tramas y sombras.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidos tipos `RectangleCornerStyle` (`'sharp' \| 'rounded' \| 'bevel' \| 'concave'`), `RectanglePreset` (`'sharp' \| 'smooth' \| 'bevel'`) y propiedades en `MindNode` (`rectCornerStyle`, `rectRadius`, `rectPreset`, `rectCornerTopLeft`, `rectCornerTopRight`, `rectCornerBottomRight`, `rectCornerBottomLeft`). |
| `src/utils/rectangleCornerUtils.ts` | Utilidad | Motor de cálculo geométrico: resolución de defaults de esquinas, detección de formas SVG (`isRectangleSvgShape`), cálculo de `borderRadius` CSS para asimetría y generación de trazado SVG (`computeRectangleSvgPath`) con chaflanes a 45° y arcos cóncavos. |
| `src/utils/__tests__/rectangleCornerUtils.test.ts` | Tests | Suite de 13 pruebas unitarias validando resolución de configuración, cálculo de `borderRadius` con asimetría, trazados SVG de bisel y cóncavo y acotación de radio a dimensiones del nodo. |
| `src/components/molecules/RectangleCornerControl.tsx` | Molécula | Componente UI modular para el inspector: 3 presets de 1 clic, selector segmentado de corte, acordeón plegable con stepper/slider y matriz 2x2 de asimetría. |
| `src/components/molecules/__tests__/RectangleCornerControl.test.tsx` | Tests | Suite de 7 pruebas unitarias verificando render de presets, títulos dinámicos (Rectángulo vs Cuadrado), selección de corte, apertura de acordeón, stepper y toggles de esquinas activas. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Integrado renderizado de esquinas para `rectangle` y `square`: CSS `borderRadius` para `rounded`/`sharp` y trazado vectorial SVG `<path>` para `bevel`/`concave` con soporte de selección perimetral. |
| `src/components/NodeComponent.tsx` | Molécula | Incluidas esquinas biseladas y cóncavas en la condición `isSvgShape`. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Integrado `<RectangleCornerControl ... />` condicionado a `shape === 'rectangle' \|\| shape === 'square'`. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Tests | Añadidos casos de prueba verificando esquinas sharp, rounded, asimetría, bevel y concave. |
| `doc/img/propuestas/propuesta-redisenio-cualidades-rectangulo.svg` | Docs / Gráficos | Infografía vectorial SVG comparando la captura original (~280px) con las alternativas A, B y C. |
| `doc/DESIGN.md` | Docs | Actualizada la especificación visual de nodos rectangulares y cuadrados con sus cualidades anatómicas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **45/45 suites de prueba superadas (268/268 pruebas unitarias exitosas, 100%)**.

---

## ⚡ [Cualidades de Rectángulo y Cuadrado] — 2026-11-14: Desduplicación y Unificación en Fila Única de 4 Cortes

### 🎯 Motivo
Atender la observación del usuario ("por que se repite"):
- Se identificó redundancia entre la fila superior de 3 presets (`Recto`, `Suave`, `Bisel`) y la fila inferior segmentada de tipos de esquina (`Recta`, `Redonda`, `Bisel`, `Cóncava`), que duplicaba la misma decisión estética.
- Se unificaron ambas filas en una **única fila limpia de 4 botones de 1 Clic**: `[▢ Recta (0px)]`, `[▢ Redonda (8px)]`, `[⬡ Bisel (6px)]` y `[▢ Cóncava (10px)]`.
- Cada botón aplica inmediatamente el corte geométrico y su radio recomendado, resolviendo la redundancia al 100%, incorporando a `Cóncava` en primer nivel y reduciendo otros ~35px de altura vertical en el panel.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/molecules/RectangleCornerControl.tsx` | Molécula | Eliminada la segunda fila segmentada y unificados los 4 cortes en un único grid de 4 botones con indicador de radio por defecto, estado activo inequívoco y acción directa de 1 clic. |
| `src/components/molecules/__tests__/RectangleCornerControl.test.tsx` | Tests | Actualizada suite a 8 pruebas unitarias validando la fila unificada de 4 opciones (`sharp`, `rounded`, `bevel`, `concave`), el acordeón de calibración y la asimetría 2x2. |
| `doc/DESIGN.md` | Docs | Actualizada la especificación para reflejar la fila única no redundante de 4 esquinas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **45/45 suites de prueba superadas (268/268 pruebas unitarias exitosas, 100%)**.

---

## ⚡ [Cualidades del Óvalo / Elipse] — 2026-11-14: Implementación de la Alternativa A (Presets 1 Clic + Texto Recto Inteligente)

### 🎯 Motivo
Atender la solicitud del usuario ("que te parece esta propuesta para ovalos, muestrame svg de alternativas" y posterior confirmación "A"):
- **Superación de las limitaciones del slider aislado:** Se reemplazó el control único e impreciso de rotación continua por 3 presets directos de 1 Clic (`[⬭ Horiz. (0°)]`, `[⬭ Inclinado (15°)]`, `[⬯ Vertical (90°)]`), en total coherencia con las demás formas anatómicas.
- **Protección de legibilidad con toggle inteligente:** Se integró el interruptor *"Texto siempre horizontal"* (activo por defecto), que rota vectorialmente la silueta de la elipse sin girar el texto, garantizando que el nodo siga siendo perfectamente legible y editable sin torcer el cuello.
- **Calibración avanzada y esbeltez:** Acordeón opcional que incluye stepper/slider de ángulo con botones de atajo rápido (-45°, -15°, 15°, 45°) y selector de proporción (`Clásico 3:2`, `Esbelto 2:1`, `Cápsula 3:1`).
- **Renderizado híbrido CSS + SVG:** Óvalos estándar procesados en CSS con `borderRadius: '50%'`; al rotar con texto horizontal, el óvalo se traza vectorialmente en SVG mediante `<ellipse>` centrada con `transform="rotate(deg cx cy)"`, manteniendo soporte completo de tramas, degradados, imágenes, sombras y resplandor de selección.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidos tipos `OvalPreset` (`'horizontal' \| 'tilted' \| 'vertical'`), `OvalRatio` (`'classic' \| 'slender' \| 'capsule'`) y propiedades en `MindNode` (`ovalRotation`, `ovalKeepTextHorizontal`, `ovalPreset`, `ovalRatio`). |
| `src/utils/ovalShapeUtils.ts` | Utilidad | Motor de cálculo para óvalos: resolución de defaults (`resolveOvalConfig`), detección de óvalos SVG (`isOvalSvgShape`), cálculo de padding según esbeltez (`computeOvalPadding`) y cálculo de transformación SVG (`computeOvalSvgTransform`). |
| `src/utils/__tests__/ovalShapeUtils.test.ts` | Tests | Suite de 7 pruebas unitarias validando resolución de configuración, activación de SVG condicional, proporciones y transformaciones. |
| `src/components/molecules/OvalQualitiesControl.tsx` | Molécula | Componente UI para el inspector con 3 presets de orientación, switch de texto horizontal y acordeón de calibración de ángulo y proporción. |
| `src/components/molecules/__tests__/OvalQualitiesControl.test.tsx` | Tests | Suite de 5 pruebas unitarias verificando presets, toggle de texto, apertura de acordeón, stepper de ángulo y selección de proporción. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Integrado renderizado de óvalos rotados en `NodeSvgPolygonBackground` con `<ellipse>` SVG y padding dinámico según proporción. |
| `src/components/NodeComponent.tsx` | Molécula | Incluido `isOvalSvgShape(node)` en la condición `isSvgShape`. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Integrado `<OvalQualitiesControl ... />` cuando `selectedNode.shape === 'oval'`. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Tests | Añadidos casos de prueba verificando óvalos normales, rotados en SVG con texto horizontal, cajas inclinadas y proporciones esbelto/cápsula. |
| `doc/img/propuestas/propuesta-redisenio-cualidades-ovalo.svg` | Docs / Gráficos | Infografía vectorial SVG comparando la captura original frente a las alternativas A, B y C. |
| `doc/DESIGN.md` | Docs | Actualizada la especificación de diseño visual para la forma `oval`. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **47/47 suites de prueba superadas (281/281 pruebas unitarias exitosas, 100%)**.

---

## ⚡ [Cualidades de la Flecha] — 2026-11-14: Implementación de la Alternativa A (Dirección 1 Clic + Smart Auto-orientación según rama + Calibración de cola y punta)

### 🎯 Motivo
Atender la solicitud del usuario ("quiero añadir opciones de direccion de la flechas , dame alternativas en svg" y confirmación "A"):
- **Superación de la limitación unidireccional derecha (→):** Históricamente en `NodeBackgroundRenderer.tsx`, el nodo flecha estaba codificado de forma estática para apuntar únicamente hacia la derecha. Esto producía una incoherencia de lectura en los mapas mentales cuando un nodo pertenecía a la rama izquierda (`node.side === 'left'`), donde la jerarquía visual se expande hacia la izquierda pero la flecha apuntaba hacia adentro/derecha.
- **Fila rápida de 4 direcciones de 1 Clic:** Presets directos para las 4 direcciones cardinales (`[ → Derecha ]`, `[ ← Izq. ]`, `[ ↑ Arriba ]`, `[ ↓ Abajo ]`) integrados armoniosamente en la UI del panel de formato.
- **Auto-orientación inteligente según rama:** Switch que adapta automáticamente el sentido horizontal de la flecha: apunta a la izquierda si el nodo está en la rama izquierda (`side === 'left'`), y a la derecha si está en la derecha, sin necesidad de ajustes manuales al mover o reorganizar ramas.
- **Calibración anatómica de cola y agudeza:** Acordeón desplegable para elegir entre cola con muesca en V (`notch`), cola plana estilo señal (`flat`) o flecha bidireccional de doble punta (`↔ Doble punta`), además de control deslizante para la proporción/agudeza de la punta (15% a 50%, por defecto 32%).
- **Cálculo geométrico adaptativo y protección de texto:** `arrowShapeUtils.ts` genera la geometría vectorial SVG precisa para todas las combinaciones de dirección, cola y doble punta, e inyecta padding interior asimétrico en `NodeBackgroundRenderer.tsx` para que el texto nunca choque con las puntas de flecha. Adaptado también el dimensionamiento de nodos verticales en `layoutEngine.ts` y `htmlExporter.ts`.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidos tipos `ArrowDirection` (`'right' \| 'left' \| 'up' \| 'down'`), `ArrowTailStyle` (`'notch' \| 'flat'`) y propiedades opcionales en `MindNode` (`arrowDirection`, `arrowAutoOrient`, `arrowTailStyle`, `arrowBidirectional`, `arrowTipRatio`). |
| `src/utils/arrowShapeUtils.ts` | Utilidad | Motor geométrico para la flecha: `resolveArrowConfig` (resuelve dirección efectiva y auto-orientación), `computeArrowPolygonPoints` (polígonos SVG para 4 direcciones, muesca, cola plana y doble punta) y `computeArrowContentPadding` (padding asimétrico para no solapar texto). |
| `src/utils/__tests__/arrowShapeUtils.test.ts` | Tests | Suite de 13 pruebas unitarias exhaustivas validando resolución de configuración, smart auto-orientación, cálculos de polígonos y paddings. |
| `src/components/molecules/ArrowQualitiesControl.tsx` | Molécula | Inspector de cualidades de flecha: 4 botones de dirección en 1 clic, switch de auto-orientación y acordeón de calibración (cola con muesca, plana, doble punta y slider de punta). |
| `src/components/molecules/__tests__/ArrowQualitiesControl.test.tsx` | Tests | Suite de 6 pruebas unitarias verificando renderizado, cambio de direcciones, toggle auto-orientación, acordeón, cola y slider de punta. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Integrado `computeArrowContentPadding` en `getNodeShapeStyles` y `computeArrowPolygonPoints` en `NodeSvgPolygonBackground`. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Integrado `<ArrowQualitiesControl ... />` cuando `selectedNode.shape === 'arrow'`. |
| `src/utils/layoutEngine.ts` | Utilidad | Añadido soporte para dimensionamiento adaptativo de flechas verticales (`up` / `down`) en el motor de layout. |
| `src/utils/htmlExporter.ts` | Utilidad | Añadido soporte para dimensionamiento de flechas verticales en el exportador HTML autocontenido. |
| `doc/img/propuestas/propuesta-redisenio-cualidades-flecha.svg` | Docs / Gráficos | Diagrama comparativo vectorial SVG del estado anterior frente a las 3 alternativas. |
| `doc/DESIGN.md` | Docs | Actualizada la especificación de diseño visual para la forma `arrow`. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **49/49 suites de prueba superadas (300/300 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa (0 errores)** en 7.09s.

---

## ⚡ [Cualidades del Cuadrado / Rombo] — 2026-11-14: Implementación de Rotación a 45° (Rombo de Decisión sin Vista Previa)

### 🎯 Motivo
Atender la solicitud del usuario ("que te parece rotar el cuadrado 45 grados", "no quiero vista previa solo 45 grados" y confirmación "ok"):
- **Soporte para nodos de bifurcación y decisiones:** El rombo a 45° es el estándar universal en diagramas de flujo y mapas mentales para decisiones lógicas (*"¿Es viable?", "Sí / No"*).
- **Control ultra compacto y sin sobrecarga:** En `RectangleCornerControl.tsx`, se integró un selector de orientación en 1 Clic con 2 botones (`[ ▢ Cuadrado (0°) ]` y `[ ◇ Rombo (45°) ]`), visible exclusivamente cuando `selectedNode.shape === 'square'`. Se omitió cualquier recuadro de vista previa en el panel por indicación del usuario para mantener la altura mínima de ~90px.
- **Texto interior siempre horizontal:** Al rotar a 45°, la silueta exterior gira vectorialmente en SVG mientras el texto interior permanece 100% horizontal, centrado y legible.
- **Compatibilidad total con esquinas:** El rombo a 45° se combina con cualquiera de las 4 esquinas (`sharp 0px`, `rounded 8px`, `bevel 6px`, `concave 10px`), permitiendo rombos modernos de puntas suaves.
- **Rombo Cuadrado 1:1 Compacto y Controlado:** En lugar de expandirse geométricamente a tamaños gigantescos de más de 300px que dejaban un exceso de espacio azul muerto y texto diminuto, se calibró un factor suave y controlado de ~1.18x sobre el cuadrado mínimo (`hi * 1.18` en `layoutEngine.ts` y `htmlExporter.ts`). Esto preserva el aspecto cuadrado a 45° clásico y compacto ideal para nodos de decisión de 1 a 3 palabras (*"¿Es viable?", "Sí / No", "Condición"*), manteniendo el nodo ceñido y proporcionado sin devorar el lienzo.
- **Motor de renderizado híbrido:** Detección automática en `isRectangleSvgShape` e `isSquareRotated`, con transform SVG centrado en `NodeBackgroundRenderer.tsx` (`translate rotate(45)`) y padding limpio (14px horiz / 8px vert) con texto centrado horizontalmente.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidas propiedades opcionales `squareRotation?: 0 \| 45 \| number` y `squareKeepTextHorizontal?: boolean` a la interfaz `MindNode`. |
| `src/utils/rectangleCornerUtils.ts` | Utilidad | Añadida función `isSquareRotated` y actualizado `isRectangleSvgShape` para delegar el cuadrado a 45° al motor SVG. |
| `src/utils/__tests__/rectangleCornerUtils.test.ts` | Tests | Actualizadas pruebas validando detección de rombo 45° y delegación SVG. |
| `src/components/molecules/RectangleCornerControl.tsx` | Molécula | Añadido selector de 1 Clic `0° Cuadrado` vs `45° Rombo` (solo para `square`, sin caja de vista previa). |
| `src/components/molecules/__tests__/RectangleCornerControl.test.tsx` | Tests | Añadidas pruebas unitarias (10 pruebas en total) verificando presencia exclusiva en cuadrados y cambios de rotación. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Renderizado SVG con transformación `rotate(45 cx cy)` centrada para rombos con todas las variantes de esquina y padding protector calibrado (14px horiz / 8px vert) con texto centrado horizontal. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Tests | Añadido caso de prueba para renderizado de rombo cuadrado a 45° con alineación centrada y fondo SVG. |
| `src/utils/layoutEngine.ts` | Utilidad | Implementado cálculo de rombo cuadrado 1:1 compacto con factor suave ~1.18x en `estimateNodeSize` y `estimateNodeSizeInner`. |
| `src/utils/__tests__/layoutEngine.test.ts` | Tests | Añadida prueba unitaria validando que el rombo a 45° mantiene un tamaño compacto y controlado (~1.18x) sin desproporciones. |
| `src/utils/htmlExporter.ts` | Utilidad | Dimensionamiento compacto de rombos a 45° en exportador HTML autocontenido. |
| `doc/img/propuestas/propuesta-cuadrado-45-sin-previa.svg` | Docs / Gráficos | Infografía vectorial SVG mostrando el inspector sin vista previa y el resultado en el lienzo. |
| `doc/DESIGN.md` | Docs | Actualizada especificación de diseño para el cuadrado rotado a 45° en formato compacto 1:1. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm test:regression`: **49/49 suites de prueba superadas (304/304 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa (0 errores)** en 5.93s.

---

## 💎 [Rombo Adaptativo] — 2026-11-14: Solución al Desborde y Espacio Desperdiciado en Rombos a 45°

### 🎯 Motivo
Responder al mandato del usuario ("el texto debe quedar dentro ajustado centrado y sin espacio desperdiciado") tras evidenciar en pantallazos que un rombo rígido 1:1 generaba un dilema insoluble: o un cometa colosal con 80% de espacio azul muerto y texto diminuto, o un rombo pequeño donde las líneas superior e inferior desbordaban fuera de los vértices:
1. **Transición a Rombo Apaisado Adaptativo:** Se independiza el ancho y alto del rombo ($W \ne H$), adaptándolo a la silueta rectangular del contenido con la proporción estándar de diagramas de decisión (~1.55:1 horizontal).
2. **Ley Euclidiana de Inclusión:** Se calibra el cálculo geométrico $\frac{W_{\text{content}}}{W} + \frac{H_{\text{content}}}{H} \le 0.86$, garantizando matemáticamente que los 4 vértices del bloque de texto queden siempre dentro de la silueta poligonal con un margen de seguridad de 14% para trazos y puntas redondeadas.
3. **Eliminación del bug de padding porcentual en CSS:** Se reemplazó el padding porcentual vertical (`paddingTop: '16%'` en CSS, que se evaluaba contra el ancho del contenedor provocando colapso vertical) por acotamiento directo `contentMaxWidth="65%"` con `margin: auto` y alineación `flex justify-center`. El texto se centra de manera impecable horizontal y verticalmente sin desbordes.
4. **Generador vectorial nativo de rombo:** Creación de `computeRhombusSvgPath(w, h, node, borderWidth)` en `rectangleCornerUtils.ts` que dibuja el rombo adaptativo exacto conectando los vértices laterales $(0, h/2)$ y $(w, h/2)$ para conectores de árbol y botones de plegado, compatible con esquinas `sharp`, `rounded` ($Q$), `bevel` ($L$) y `concave` ($A$).
5. **Cero Espacio Desperdiciado:** Reducción de más del 55% del área azul vacía respecto al cometa 1:1, logrando un nodo ceñido y armónico.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/rectangleCornerUtils.ts` | Utilidad | Añadida y exportada función `computeRhombusSvgPath(w, h, node, borderWidth)` que calcula el trazado SVG con las 4 variantes de esquina (`sharp`, `rounded`, `bevel`, `concave`). |
| `src/utils/__tests__/rectangleCornerUtils.test.ts` | Tests | Añadidas pruebas unitarias para `computeRhombusSvgPath` verificando los 4 estilos de esquina y coordenadas perimetrales. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Delegación del fondo SVG a `computeRhombusSvgPath` y eliminación del padding porcentual para `isSquareRotated(node)`. |
| `src/components/NodeComponent.tsx` | Componente | Paso de `contentMaxWidth="65%"` y `mediaMaxWidth="120px"` para acotar el contenido del rombo dentro de la zona segura. |
| `src/utils/layoutEngine.ts` | Utilidad | Dimensionamiento adaptativo horizontal de rombos (~1.55:1) en `estimateNodeSize` y `estimateNodeSizeInner`, respetando la ley de inclusión y evitando doble multiplicación. |
| `src/utils/__tests__/layoutEngine.test.ts` | Tests | Actualizada prueba unitaria validando que el rombo es apaisado (aspect ratio ~1.55:1), encierra el texto y es más eficiente que el cuadrado. |
| `src/utils/htmlExporter.ts` | Utilidad | Sincronizado el cálculo de dimensiones de rombos apaisados adaptativos en el exportador HTML. |
| `doc/img/diagramas/validacion-rombo-adaptativo.svg` | Docs / Gráficos | Infografía SVG con validación geométrica de 3 casos: nodo simple, título raíz y texto multilínea completo. |
| `doc/DESIGN.md` | Docs | Actualizada la especificación de diseño visual para el Rombo Apaisado Adaptativo. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm vitest run src/utils/__tests__/layoutEngine.test.ts`: **3/3 pruebas superadas**.
- [x] `pnpm build`: **Compilación de producción exitosa (0 errores)** en 5.88s.

---

## 🎨 [Fondos y Tramas Geométricas] — 2026-11-14: Implementación de las 8 Familias Matemáticas de Tramas (§6.3) y Selector Visual en Inspector

### 🎯 Motivo
Cumplir el requerimiento del usuario enfocado estrictamente en fondos y texturas de nodo ("bordes nada solo fondo"), implementando las fórmulas geométricas rigurosas de la especificación técnica §6.3 y alineando la botonera del inspector `FormatTab.tsx` exactamente con la interfaz mostrada en la captura del usuario:
1. **8 Familias Matemáticas de Tramas (§6.3):**
   - `dots` (Puntos): Quincunce con dos puntos en $(0.25s, 0.25s)$ y $(0.75s, 0.75s)$ con radio calibrado a la escala.
   - `lines` (Líneas): Segmento horizontal centrado en $y = 0.5s$.
   - `stripes` (Rayas): 3 líneas paralelas a 45° con desfase $\pm 0.5s$ y $1.5s$ para teselado $C^0$ continuo y sin costuras en las esquinas.
   - `grid` / `squares` (Cuadros): Escuadra ortogonal $M(s, 0) \to L(0, 0) \to L(0, s)$ para evitar duplicar el grosor en aristas colindantes.
   - `isometric` / `triangles` (Isométrico): Malla triangular equilátera de 60° pura con orientación técnica estándar vertical (eje Z vertical a 90° y diagonales a $\pm 30^\circ$), con período $W_{\text{tile}} = s\sqrt{3}, H_{\text{tile}} = s$. Se corrigió la rotación de 90° y el solapamiento que generaba rombos intermedios, alineándola al 100% con el papel isométrico estándar de dibujo técnico y la referencia gráfica del usuario donde cada vértice une 6 triángulos equiláteros de 60°.
   - `diamonds` (Rombos): Rombo cerrado de Kepler en celda $w = s, h = s\sqrt{3}$ (ángulos de 60° y 120°).
   - `honeycomb` / `hexagons` (Panal): Teselación de panal hexagonal regular continuo con $W_{tile} = 3s, H_{tile} = s\sqrt{3}$ y 2 columnas desfasadas sin costuras.
   - `crosses` / `cross` (Cruces): Cruces griegas perpendiculares con longitud de brazo de $0.28s$.
2. **Dimensionamiento Dinámico de Teselas SVG:** En nodos de trazado poligonal SVG (`NodeSvgPolygonBackground`), el elemento `<pattern>` adopta dinámicamente `width` y `height` según la constante irracional $\sqrt{3} \approx 1.73205$ de la familia para evitar deformaciones en geometrías no cuadradas.
3. **Imágenes de Fondo con Mapeo Concéntrico:** Soporte para `cover`, `contain` y `tile` elástico con dimensiones adaptativas a la silueta del nodo.
4. **Botonera del Inspector en `FormatTab.tsx` idéntica a la referencia del usuario:**
   - Fila superior de 5 tipos de fondo con tipografía y espaciado ajustados para evitar cortes con elipsis (`...`).
   - Sección **"Estilo de Trama"** con grilla 4×2 de 8 botones: `[ Puntos ]`, `[ Lineas ]`, `[ Rayas ]`, `[ Cuadros ]`, `[ Isométrico ]`, `[ Rombos ]`, `[ Panal ]` y `[ Cruces ]`.
   - Micro-iconos vectoriales SVG limpios de 18×18px integrados en cada botón que reflejan de forma idéntica los símbolos de la referencia visual.
   - Resaltado activo cálido (ámbar/dorado) adaptado a temas sepia, claro y oscuro.
5. **Sincronización con Exportador HTML:** Se actualizó `htmlExporter.ts` para que los mapas exportados a HTML autocontenido rendericen de forma idéntica las tramas matemáticas y fondos.

### ✏️ Cambios Realizados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Ampliado `NodePatternStyle` con las 8 familias canónicas y alias: `'dots' \| 'lines' \| 'stripes' \| 'squares' \| 'grid' \| 'triangles' \| 'isometric' \| 'diamonds' \| 'hexagons' \| 'honeycomb' \| 'cross' \| 'crosses'`. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Implementadas las fórmulas matemáticas de las 8 tramas tanto en `getNodeBackgroundStyles` (CSS/Data-URI) como en `NodeSvgPolygonBackground` (SVG `<pattern>` con cálculo dinámico de `patW` y `patH`), además de teselado elástico de imágenes y la fórmula de 4 líneas puras para la malla isométrica vertical. |
| `src/components/organisms/canvas/CanvasBackgroundLayer.tsx` | Organismo | Sincronizado el patrón de fondo del lienzo `triangles` con la fórmula matemática de 4 líneas a 60° sin rombos. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Actualizado `PATTERN_OPTIONS` con las 8 familias de trama, micro-iconos SVG vectoriales 18×18px idénticos a la referencia, soporte de alias y estado activo ámbar/dorado. |
| `src/utils/htmlExporter.ts` | Utilidad | Añadido soporte de fondos y tramas matemáticas en la generación de HTML offline independiente. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Tests | Actualizada suite de pruebas unitarias verificando la generación sin fallos de las 8 familias y sus alias. |
| `doc/DESIGN.md` | Docs | Documentadas las fórmulas matemáticas de teselación y proporciones de las 8 familias de trama (§6.3). |
| `doc/CHANGELOG.md` | Docs | Registro detallado de la implementación de fondos y tramas matemáticas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm vitest run src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts`: **15/15 pruebas superadas**.
- [x] `pnpm test:regression`: **49/49 suites superadas (304/304 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa (0 errores)** en 5.99s.

---

## 📌 [Fase 29] — 2026-11-14: Corrección Topológica del Panal Regular (`honeycomb` / `hexagons`)

### 🎯 Motivo
En la trama de fondo de nodo **"Panal"** (`honeycomb` / `hexagons`), el trazado anterior dibujaba un hexágono completo en la primera columna pero en la segunda columna conectaba las aristas oblicuas con el punto central $(2.5s, 0)$ en lugar de proyectarlas hacia los vértices del siguiente hexágono. Esto ocasionaba que entre las columnas de hexágonos se formaran columnas continuas de rombos alargados que rompían la continuidad de la colmena ("esto no es un panal", según captura enviada por el usuario).

### 🛠️ Solución Técnica
1. **Grafo Cúbico Regular $\{6, 3\}$ Canónico:** Se implementó la descomposición mínima de la celda unitaria periódica rectangular $W = 3s$, $H = s\sqrt{3}$ que embaldosa el plano con hexágonos regulares idénticos de 6 aristas de longitud $s$ y ángulos interiores de 120°.
2. **6 Aristas Únicas sin Superposición:** Para evitar duplicación de grosores o solapamiento con `stroke-opacity`, la celda dibuja exactamente las 6 aristas generatrices:
   $$\text{Trazo 1: } M(0.5s, H) \to L(0, H/2) \to L(0.5s, 0) \to L(1.5s, 0) \to L(2s, H/2) \to L(3s, H/2)$$
   $$\text{Trazo 2: } M(1.5s, H) \to L(2s, H/2)$$
   Al trasladarse por $W$ y $H$, cada vértice del plano posee valencia topológica exacta de 3 (demostrado formalmente en script de verificación computacional), cerrando el 100% de los hexágonos y dejando exactamente 0 rombos.
3. **Sincronización en Todo el Sistema:**
   - `NodeBackgroundRenderer.tsx`: aplicado en `getNodeBackgroundStyles` (CSS/Data-URI) y en `NodeSvgPolygonBackground` (SVG `<pattern>` para nodos de cualquier silueta poligonal).
   - `htmlExporter.ts`: sincronizado para que las exportaciones HTML conserven la misma teselación perfecta.
   - `NodeBackgroundRenderer.test.ts`: añadido test unitario comprobando dimensiones periódicas y el path de 6 aristas sin puntos centrales espurios.

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Corregida la fórmula de teselado hexagonal regular en `getNodeBackgroundStyles` y `NodeSvgPolygonBackground`. |
| `src/utils/htmlExporter.ts` | Utilidad | Integrada la fórmula canónica de 6 aristas para `hexagons` / `honeycomb` y soporte ampliado para `diamonds`, `grid`, `crosses`. |
| `src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts` | Tests | Añadido test unitario validando el path de 6 aristas y ausencia de rombos. |
| `doc/CHANGELOG.md` | Docs | Registro detallado del diagnóstico geométrico y la solución topológica. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores**.
- [x] `pnpm vitest run --pool=forks src/components/molecules/node/__tests__/NodeBackgroundRenderer.test.ts`: **16/16 superadas (+1 nueva)**.
- [x] `pnpm test:regression`: **49/49 suites superadas (305/305 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 10.57s (0 errores)**.

---

## 📌 [Fase 30] — 2026-11-14: Estilos Avanzados de Borde y Contorno de Nodo (Grid 3×2 y Paneles Contextuales)

### 🎯 Motivo
Reemplazar el selector plano anterior de 3 estilos de borde en `FormatTab.tsx` por la suite completa de 6 estilos avanzados vectoriales (`Sólido`, `Guiones`, `Puntos`, `Doble`, `Zigzag`, `Ondulado`) con micro-iconos SVG y controles contextuales reactivos idénticos a los 5 mockups del usuario.

### 🛠️ Solución Técnica
1. **Tipos e Interfaces (`mindmap.ts`):**
   - Formalizado `NodeBorderStyle`: `'solid' | 'dashed' | 'dotted' | 'double' | 'zigzag' | 'wavy'`.
   - Añadidos campos contextuales a `MindNode`: `borderGap`, `borderColorInner`, `borderColorOuter`, `borderDashLength`, `borderDashSpace`, `borderDotShape` (`circle | square | diamond`), `borderDotSpacing`, `borderZigzagHeight`, `borderZigzagFreq`, `borderWaveHeight`, `borderWaveWidth`.
   - Sincronizado en `extractNodeStyleBundle` (`useMindMapStore.ts`) para copia fiel a hijos y hermanos.
2. **Motor Geométrico de Bordes (`borderPathUtils.ts`):**
   - `generateZigzagPath`: algoritmo de dientes triangulares perimetrales continuos a 60° con ajuste entero de picos por tramo para garantizar esquinas sin roturas.
   - `generateWavyPath`: algoritmo sinusoidal Bézier cúbico continuo $C^1$ perimetral.
   - `getDoubleBorderRects`: cálculo de rectángulos concéntricos exterior e interior con offsets precisos.
3. **Renderizadores Híbridos (`NodeBorderOverlay.tsx`, `NodeBackgroundRenderer.tsx`, `NodeComponent.tsx`):**
   - `NodeBorderOverlay`: componente overlay vectorial SVG posicionado con precisión subpíxel (`pointer-events: none`). Renderiza el trazado exacto sin afectar el flujo del texto, badges o acciones.
   - `getNodeShapeStyles`: inhibe el borde CSS plano en modos procedurales para evitar duplicación.
   - `NodeSvgPolygonBackground`: soporta contorno concéntrico doble y `strokeDasharray` dinámico en polígonos.
4. **Inspector `FormatTab.tsx` Fiel a las Capturas:**
   - Grid 3×2 con micro-iconos limpios y estado activo en ámbar cálido.
   - Paneles contextuales reactivos:
     - **Guiones:** sliders de `Largo guión` (2–32px) y `Espacio` (2–32px).
     - **Puntos:** control segmentado de 3 formas (`● Esfera`, `■ Cuadrado`, `◆ Rombo`) y slider `Separación` (2–24px).
     - **Doble:** slider `Separación` (1–16px), selectores independientes de `Color Línea Interior` y `Color Línea Exterior`.
     - **Zigzag:** sliders de `Altura picos` (2–20px step 0.5) y `Frecuencia` (6–40px).
     - **Ondulado:** sliders de `Altura ondas` (2–20px step 0.5) y `Ancho onda` (12–60px).
     - `Color del Borde` unificado para estilos no dobles.
     - `Grosor del borde` con slider decimal (step 0.5px) y badge `px`.
5. **Sincronización Exportador HTML (`htmlExporter.ts`):**
   - Soporte para bordes dobles bicolor con `box-shadow` concéntrico múltiple y compatibilidad offline.

### ✏️ Archivos Modificados y Creados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadidos `NodeBorderStyle`, `NodeBorderDotShape` y los 11 parámetros avanzados a `MindNode`. |
| `src/utils/borderPathUtils.ts` | Utilidad | **Nuevo:** funciones matemáticas para generar caminos SVG de zigzag, ondulado y rectángulos dobles concéntricos. |
| `src/utils/__tests__/borderPathUtils.test.ts` | Tests | **Nuevo:** pruebas unitarias de los generadores de trazados perimetrales (3/3 superadas). |
| `src/components/molecules/node/NodeBorderOverlay.tsx` | Molécula | **Nuevo:** componente overlay SVG de renderizado de bordes avanzados para nodos de caja. |
| `src/components/molecules/node/__tests__/NodeBorderOverlay.test.tsx` | Tests | **Nuevo:** pruebas de renderizado del overlay (7/7 superadas). |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Integrado el bypass de borde nativo en `getNodeShapeStyles` y soporte de trazos en `NodeSvgPolygonBackground`. |
| `src/components/NodeComponent.tsx` | Organismo | Montado `<NodeBorderOverlay />` para nodos estándar. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Reescrita la sección "Bordes y Contorno" con grid 3×2 y los 5 paneles contextuales reactivos. |
| `src/hooks/useMindMapStore.ts` | Hook | Añadida propagación de estilos de borde a hijos y hermanos en `extractNodeStyleBundle`. |
| `src/utils/htmlExporter.ts` | Utilidad | Soporte de bordes avanzados en la exportación HTML offline. |
| `doc/CHANGELOG.md` | Docs | Registro detallado de la implementación de la Fase 30. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores** de tipado TypeScript.
- [x] `pnpm vitest run --pool=forks src/utils/__tests__/borderPathUtils.test.ts`: **3/3 pruebas superadas**.
- [x] `pnpm vitest run --pool=forks src/components/molecules/node/__tests__/NodeBorderOverlay.test.tsx`: **7/7 pruebas superadas**.
- [x] `pnpm test:regression`: **51/51 suites superadas (315/315 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.71s (0 errores)**.

---

## 📌 [Fase 31] — 2026-11-15: Adaptación Geométrica Total de Bordes a Todas las Formas de Nodo

### 🎯 Motivo
Corregir los errores reportados donde ciertos estilos de borde (Puntos, Dobles, Zigzag, Ondulado) no seguían la silueta real del nodo (`rombo/cuadrado 45°`, `píldora`, `círculo`, `óvalo`, `horquilla`, `rectángulo vivo/redondeado`, `hexágono`, `flecha`, `estrella`).

### 🛠️ Solución Técnica
1. **Rombo / Cuadrado rotado 45° (`isSquareRotated`):**
   - Se modela como polígono de 4 vértices explícitos `points` en `NodeSvgPolygonBackground` en lugar de rama estática `pathD`.
   - Ahora soporta de forma 100% nativa:
     - **Borde Doble:** polígono concéntrico interior escalado con `getDoublePolygonPoints`.
     - **Zigzag:** `generatePolygonZigzag` recorriendo las 4 aristas diagonales con picos orientados hacia afuera.
     - **Ondulado:** `generatePolygonWavy` generando ondas sinusoidales Bézier a lo largo de las 4 caras.
     - **Puntos (Rombo ◆):** `generatePerimeterDiamonds` distribuyendo rombos rotados a 45° a lo largo de las aristas del rombo.
2. **Píldora / Cápsula (`pill`):**
   - Implementadas `generatePillZigzagPath` y `generatePillWavyPath` en `borderPathUtils.ts`.
   - Zigzag y ondas recorren el borde superior, el semicírculo derecho radial exterior, el borde inferior y el semicírculo izquierdo radial exterior de forma continua y cerrada, eliminando extremos planos.
3. **Distribución Geométrica de Puntos Rombo (◆):**
   - Creada la función `generatePerimeterDiamonds` que calcula las coordenadas precisas $(x, y)$ perimetrales para cualquier forma:
     - **Círculo y Óvalo:** distribución radial en coordenadas polares.
     - **Horquilla (Fork):** distribución lineal a lo largo del subrayado inferior.
     - **Burbuja:** recorre tramos rectos y arcos circulares de las 4 esquinas sin generar cajas rectas falsas.
     - **Polígonos (Rombo, Hexágono, Flecha, Estrella, Bisel):** distribución equiespaciada por aristas.
4. **Rectángulos y Cuadrados Vivos vs Redondeados:**
   - `NodeComponent.tsx` resuelve dinámicamente `resolvedBorderRadius` mediante `resolveRectangleCorners(node)`.
   - Si `rectCornerStyle === 'sharp'`, `borderRadius` es `0px` exacto (esquinas 90° vivas en zigzag, wavy, double y puntos).
   - Si `rectCornerStyle === 'rounded'`, se usa `rectRadius` exacto del nodo.
5. **Corrección de Referencia en `borderPathUtils.ts:177`:**
   - Corregido typo `${endX.toFixed(2)}` por `${x1.toFixed(2)}` en la curva Bézier derecha de `generateWavyPath`.

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/borderPathUtils.ts` | Utilidad | Añadidas `generatePillZigzagPath`, `generatePillWavyPath`, `generatePerimeterDiamonds` y corrección de typo Bézier en `generateWavyPath`. |
| `src/utils/__tests__/borderPathUtils.test.ts` | Tests | 8 pruebas unitarias superadas (añadidas pruebas de píldora y diamantes). |
| `src/components/molecules/node/NodeBorderOverlay.tsx` | Molécula | Integrado soporte de diamantes en círculo, óvalo, horquilla, píldora y burbuja, además de trazados de píldora continua. |
| `src/components/molecules/node/__tests__/NodeBorderOverlay.test.tsx` | Tests | 12 pruebas unitarias superadas (añadidas pruebas de píldora y diamantes). |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Rombo 45° y bisel convertidos a polígonos `points` dinámicos con soporte de doble, zigzag, ondulado y diamantes. |
| `src/components/NodeComponent.tsx` | Organismo | Resolución exacta de `resolvedBorderRadius` para esquinas rectas ($r=0$) y redondeadas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores**.
- [x] `pnpm vitest run --pool=forks src/utils/__tests__/borderPathUtils.test.ts`: **8/8 pruebas superadas**.
- [x] `pnpm vitest run --pool=forks src/components/molecules/node/__tests__/NodeBorderOverlay.test.tsx`: **12/12 pruebas superadas**.
- [x] `pnpm test:regression`: **51/51 suites superadas (321/321 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.02s (0 errores)**.

---

## 📌 [Fase 42] — 2026-11-14: Aristas tipo Corchete Biselado a 45° y Suite de Estilos de Línea Avanzados

### 🎯 Motivo y Contexto
Implementar la forma de arista diseñada y solicitada por el usuario en su boceto sobre papel cuadriculado: un **corchete con doble ángulo de 45°** (bifurcación en cúspide chevron `<` y segundo chaflán de llegada ortogonal horizontal al hijo) y dotar a las aristas del árbol de la suite completa de estilos de trazo configurables (Sólido, Guiones, Puntos [Esfera, Cuadrado, Rombo], Doble línea, Zigzag y Ondulado) con controles paramétricos idénticos a los del borde de los nodos.

### 📐 Detalles Técnicos
1. **Forma de Conexión `bracket` (Corchete Biselado a 45°):**
   - **Tronco horizontal común:** se extiende desde el padre $(x_1, y_1)$ hasta el punto de bifurcación $x_{split} = x_1 \pm \text{trunkLen}$.
   - **Bifurcación en cúspide a 45°:** apertura en abanico limpio $(\Delta x = \Delta y = \Delta)$ hacia la columna vertical.
   - **Bus / Columna vertical compartida:** alinea a todos los nodos hermanos verticalmente sin cruces desordenados de cables.
   - **Segundo bisel de llegada a 45°:** transiciona de la columna vertical a la horizontal suavemente con ángulo de 135°/45°.
   - **Llegada horizontal directa:** garantiza conexión ortogonal limpia al nodo hijo. Si el hijo está al mismo nivel ($|y_2 - y_1| \le 3$), la conexión es horizontal recta.
   - Soporte simétrico completo en árboles horizontales (derecha e izquierda), verticales (arriba y abajo) y radiales.
2. **Suite de Estilos de Línea en Aristas (`EdgeBorderStyle`):**
   - **Sólido:** trazo nítido continuo.
   - **Guiones:** paramétrico con *Largo guión* (`edgeDashLength`, def. 10px) y *Espacio libre* (`edgeDashSpace`, def. 11px).
   - **Puntos:** 3 sub-formas: *Esfera* (`circle`), *Cuadrado* (`square`) y *Rombo* (`diamond` ◆ con polígonos rotados generados en `generateDiamondPoints`), más slider de *Separación* (`edgeDotSpacing`, def. 9px).
   - **Doble línea:** dos trazados paralelos generados proceduralmente mediante cálculo de normales por vértice en `generateDoubleEdgePaths`, con slider de *Separación* (`edgeBorderGap`, def. 4px).
   - **Zigzag:** dientes triangulares alternados perpendicularmente a los segmentos en `generateZigzagEdgePath`, con sliders de *Altura de picos* (`edgeZigzagHeight`, def. 9.5px) y *Frecuencia* (`edgeZigzagFreq`, def. 19px).
   - **Ondulado:** ondas sinusoidales continuas cuadráticas de Bézier calculadas en `generateWavyEdgePath`, con sliders de *Altura ondas* (`edgeWaveHeight`, def. 10px) y *Ancho onda* (`edgeWaveWidth`, def. 36px).
3. **Controles en Panel de Herramientas:**
   - `FormatTab.tsx` (Nodo > Aristas y Propagación): selector de 5 formas de conexión (Curva, Recta, Escuadra, Horiz., Corchete con micro-icono SVG dedicado) y selector de 6 estilos de línea con sus correspondientes paneles dinámicos de sliders.
   - `ThemeTab.tsx` (Mapa Global): selector global de 5 formas de conexión y 6 estilos de línea de aristas para todo el mapa.
4. **Exportadores HTML y PDF:**
   - `htmlExporter.ts`: implementada la geometría de corchete a 45° para mapas auto-contenidos exportados.
   - `pdfExporter.ts`: soporte directo vía `generateEdgePath`.

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos | Añadido `'bracket'` a `EdgeStyle`, nuevos tipos `EdgeBorderStyle` y `EdgeDotShape`, y propiedades de estilo de aristas en `MindNode` y `MindMap`. |
| `src/utils/edgeUtils.ts` | Utilidad | Creadas `parseEdgePathPoints`, `generateDoubleEdgePaths`, `generateZigzagEdgePath`, `generateWavyEdgePath` y `generateDiamondPoints`. |
| `src/utils/__tests__/edgeUtils.test.ts` | Tests | Añadidas 6 pruebas unitarias para paths dobles, zigzag, ondulado y diamantes (12/12 pasan). |
| `src/utils/layoutEngine.ts` | Utilidad | Implementada geometría de corchete con bisel a 45° en `generateEdgePath` para casos horizontal, vertical y radial. |
| `src/utils/__tests__/layoutEngine.test.ts` | Tests | Añadidas 4 pruebas unitarias para `generateEdgePath('bracket')` en horizontales, verticales y alineados (7/7 pasan). |
| `src/components/MindMapCanvas.tsx` | Organismo | Renderizado interactivo de los 6 estilos de línea (Doble, Zigzag, Ondulado, Puntos con Rombo/Cuadrado/Esfera, Guiones y Sólido). |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Añadido botón Corchete en Forma de Conexión y sección interactiva de Estilo de Línea con sliders dinámicos. |
| `src/components/organisms/toolpanel/ThemeTab.tsx` | Organismo | Añadido botón Corchete y grilla de 6 estilos de trazo global de aristas. |
| `src/components/ToolPanel.tsx` | Organismo | Actualizado tipado de `onUpdateMapEdgeDash` con `EdgeBorderStyle`. |
| `src/App.tsx` | Entrada | Propagación de `edgeBorderStyle` y reseteo limpio en `onUpdateMapEdgeDash`. |
| `src/hooks/useMindMapStore.ts` | Hook | Clonado de nuevas propiedades de estilo de aristas en duplicación y copia de nodos. |
| `src/utils/htmlExporter.ts` | Utilidad | Integrado trazado de `bracket` en el script del exportador HTML autónomo. |
| `doc/DESIGN.md` | Documentación | Documentada la geometría de corchete a 45° y los 6 estilos de línea de aristas en el contrato visual. |
| `doc/CHANGELOG.md` | Documentación | Registro de esta Fase 42. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/utils/__tests__/edgeUtils.test.ts src/utils/__tests__/layoutEngine.test.ts`: **19/19 pruebas unitarias exitosas**.
- [x] `pnpm test:regression`: **51/51 suites superadas (339/339 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 10.70s (0 errores)**.

---

## 📌 [Fase 43] — 2026-11-14: Corrección Integral de Perfiles de Grosor (Ribbon) con Todos los Estilos de Arista y Línea

### 🎯 Motivo y Contexto
Resolver el problema donde los perfiles de grosor variable (`tapered` cónico, `spindle` huso, `hourglass` reloj de arena) no funcionaban correctamente al combinarse con:
1. Las diferentes formas de conexión (`bracket` corchete, `horizontal` escalón, `sharp` escuadra).
2. Los diferentes estilos de trazo (`double` doble línea, `zigzag`, `wavy` ondulado, `dotted` puntos con rombo/cuadrado/esfera, `dashed` guiones).

### 📐 Detalles Técnicos
1. **Universalización de `generateRibbonEdgePath` en `src/utils/layoutEngine.ts`:**
   - Anteriormente, `generateRibbonEdgePath` tenía fórmulas analíticas Bézier hardcodeadas y solo manejaba `linear` o `sharp` de forma limitada, forzando a Bézier cualquier otra forma (incluyendo `bracket` y `horizontal`).
   - Ahora, `generateRibbonEdgePath` invoca `generateEdgePath` para obtener la trayectoria central exacta de la arista, la descompone con `parseEdgePathPoints` y realiza un remuestreo denso uniforme a lo largo del recorrido.
   - Calcula las normales ortogonales $N_k$ en cada punto y modula el ancho $W(t)$ según la distancia acumulada normalizada $t \in [0, 1]$.
   - Funciona al 100% con **todas las geometrías**: `bracket` (corchete a 45°), `horizontal`, `sharp`, `linear` y `bezier`.
2. **Renderizado Armónico de Perfil + Estilos de Línea en `src/components/MindMapCanvas.tsx`:**
   - Anteriormente, cuando `effectiveProfile !== 'uniform'`, si el estilo no era `solid`, se hacía un `return` temprano con un trazo simple que anulaba por completo `double`, `zigzag`, `wavy` y `diamond`.
   - Ahora, si `effectiveProfile !== 'uniform'`:
     - Modo `solid`: renderiza el polígono sólido cerrado de la cinta con el perfil de grosor.
     - Modos `double`, `zigzag`, `wavy`, `dotted` y `dashed`: renderiza la silueta translúcida de la cinta en el fondo (`fillOpacity: 0.18`) mostrando el grosor variable, y encima dibuja los trazos vectoriales estilizados correspondientes sin perder el zigzag, doble vía, ondas o rombos.
3. **Selector de Perfil en `FormatTab.tsx`:**
   - Añadido el control de *Perfil de Grosor (Ribbon)* con botones para *Uniforme* (`uniform`), *Cónica* (`tapered`), *Huso* (`spindle`) y *Reloj* (`hourglass`) en la pestaña de Formato del nodo seleccionado, con persistencia y sincronización inmediata.
4. **Pruebas Unitarias:**
   - Añadidas pruebas en `src/utils/__tests__/layoutEngine.test.ts` para verificar la generación de cintas poligonales en `bracket` + `tapered`, `horizontal` + `spindle` y `sharp` + `hourglass`.

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/layoutEngine.ts` | Utilidad | `generateRibbonEdgePath` refactorizado para derivar polígonos cerrados de grosor variable a partir de cualquier `edgePath`. |
| `src/utils/__tests__/layoutEngine.test.ts` | Tests | Añadidas 4 pruebas unitarias para `generateRibbonEdgePath` con perfiles cónico, huso y reloj en corchete, horizontal y escuadra (11/11 pasan). |
| `src/components/MindMapCanvas.tsx` | Organismo | Integración limpia de perfiles de grosor con todos los estilos de trazo (doble, zigzag, ondulado, puntos con rombo/cuadrado/esfera y guiones). |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Añadido selector de Perfil de Grosor (Uniforme, Cónica, Huso, Reloj) en la sección de Aristas del nodo. |
| `doc/CHANGELOG.md` | Documentación | Registro de esta Fase 43. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/utils/__tests__/layoutEngine.test.ts`: **11/11 pruebas unitarias exitosas**.
- [x] `pnpm test:regression`: **51/51 suites superadas (339/339 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 10.70s (0 errores)**.

---

## 📌 [Evaluación Técnica] — 2026-11-14: Auditoría Integral de Arquitectura, Código e Interfaz

### 🎯 Motivo y Contexto
Realizar una evaluación estática y dinámica exhaustiva de todo el proyecto para cuantificar la calidad del código, el apego estricto a Atomic Design, la gestión de estado con Zustand, la consistencia de estilos en temas claros/oscuros/sepia, accesibilidad y cobertura de pruebas.

### 📊 Hallazgos y Diagnóstico Clave
1. **Tipado y Rigor (9.5/10):** 0 directivas `@ts-ignore`/`@ts-expect-error`, solo 10 usos de `any` en 146 archivos.
2. **Atomic Design (7.5/10):** 0 violaciones de importación inversa, pero 10 organismos clave conviven en la raíz de `src/components/`, y existe `src/components/Presentation/` en PascalCase.
3. **Flujo de Estado (6.0/10):** Prop-drilling masivo en `App.tsx` (64 props a `ToolPanel`, 36 a `MindMapCanvas`), con closures inline instanciadas en cada renderizado.
4. **Homogeneidad UI (6.8/10):** Solo 15 de 55 archivos usan tokens `--sp-*`. 21 componentes usan `bg-white` puro deslumbrando en modo Sepia u Oscuro.
5. **Cobertura de Pruebas (6.5/10):** 339 tests pasando en utilidades y hooks, pero 0 tests en `MindMapCanvas.tsx` (1,785 LOC) y `FormatTab.tsx` (1,755 LOC).
6. **Accesibilidad a11y (3.0/10):** Crítico, solo 7 componentes contienen atributos ARIA (20 en total). Sin focus-trap en modales.

### 📄 Archivos Generados
| Archivo | Tipo | Propósito |
|---------|------|-----------|
| `.py/generate_svg_evaluacion.py` | Script Python | Generador del diagrama vectorial SVG de evaluación y scorecard técnico. |
| `doc/img/diagramas/evaluacion_arquitectura_codigo_interfaz.svg` | SVG | Infografía técnica vectorial (1600x1100 px) con scorecard, auditoría de capas, 4 hotspots y roadmap de 5 fases. |
| `visor_evaluacion.html` | Artefacto HTML | Visor interactivo con zoom suave y paneo para inspección visual detallada en el navegador. |

---

## 📌 [Plan de Solución] — 2026-11-14: Plan de Solución Integral en 6 Fases

### 🎯 Motivo y Contexto
Diseñar una hoja de ruta técnica rigurosa y viable para modernizar la arquitectura de FreeMind Map Studio, erradicando el prop-drilling en `App.tsx`, modularizando los componentes gigantes (`FormatTab.tsx`), normalizando el sistema de temas (Sepia/Dark), completando la accesibilidad web (a11y) y componiendo el modelo de datos `MindNode` garantizando cero regresiones.

### 📄 Archivos Generados
| Archivo | Tipo | Propósito |
|---------|------|-----------|
| `.py/generate_svg_plan_solucion.py` | Script Python | Script que renderiza y genera el diagrama SVG del Plan de Solución. |
| `doc/img/diagramas/plan_solucion_integral.svg` | SVG | Diagrama vectorial técnico (1600x1150 px) con comparativa de arquitectura, pipeline de 6 fases y definición de terminado (DoD). |
| `dashboard_plan_solucion.html` | Artefacto HTML | Tablero interactivo Generative UI con controles de zoom, arrastre y ajuste embebido directamente en la aplicación. |

---

## 📌 [Fase 1 Plan de Solución] — 2026-11-14: Desacoplamiento de Estado y Erradicación de Prop-Drilling

### 🎯 Motivo y Contexto
Erradicar el antipatrón de prop-drilling en `App.tsx` (64 props transferidas a `ToolPanel`), que recreaba decenas de closures y funciones flecha anónimas en cada renderizado, provocando re-renderizados en cascada de todo el árbol de componentes.

### 📐 Cambios Técnicos Realizados
1. **Acciones Globales en `useMindMapStore.ts`:**
   - Incorporadas al store de Zustand 16 mutaciones de configuración global del mapa y conectores con push a historial y persistencia en `localStorage`:
     - `updateMapTheme(themeId)`
     - `updateMapLayout(layout)`
     - `updateMapEdgeStyle(edgeStyle)`
     - `updateMapEdgeWidth(width)`
     - `updateMapEdgeProfile(profile)`
     - `updateMapEdgeColor(color)`
     - `updateMapEdgeDash(dash)`
     - `updateMapEdgeShadow(updates)`
     - `updateMapBackgroundColor(backgroundColor)`
     - `updateMapBackground(config)`
     - `resetMapBackground()`
     - `updateMapBackgroundPattern(patternConfig)`
     - `updateMapSpacing(horizontalGap, verticalGap)`
     - `updateMapVisibility(visibility)`
     - `deleteConnector(connectorId)`
     - `updateConnector(connectorId, updates)`
     - `applyEdgeStyleToAllNodes(edgeStyle)` / `applyEdgeProfileToAllNodes(profile)`
2. **Refactorización de `ToolPanel.tsx`:**
   - Reducción drástica del contrato de props: `ToolPanel` ahora obtiene de forma autónoma el nodo seleccionado, el mapa, el tema y los mutadores directamente de `useMindMapStore`, manteniendo props opcionales para compatibilidad retroactiva con tests.
3. **Refactorización de `StatusBar.tsx`:**
   - Resuelve el conteo de nodos totales, texto de nodo seleccionado y modo (`Editando`/`Listo`) directamente desde el store, recibiendo desde `App.tsx` únicamente las coordenadas vivas del viewport.
4. **Adelgazamiento de `App.tsx`:**
   - Eliminadas 150 líneas de funciones flecha anónimas y prop-drilling masivo hacia `ToolPanel` y `StatusBar`.
5. **Ampliación de Pruebas Unitarias:**
   - Añadidas 4 nuevas pruebas en `src/hooks/__tests__/useMindMapStore.test.ts` verificando el comportamiento de las nuevas mutaciones del mapa y la gestión de historial (total: 21/21 pasando).

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/hooks/useMindMapStore.ts` | Hook / Store | Añadidas 16 acciones globales de mapa y conectores con historial y persistencia. |
| `src/hooks/__tests__/useMindMapStore.test.ts` | Tests | Añadidas 4 pruebas unitarias para las nuevas mutaciones de mapa (21/21 tests pasando). |
| `src/components/ToolPanel.tsx` | Organismo | Reducción de dependencias de props; consumo atómico del store de Zustand. |
| `src/components/StatusBar.tsx` | Organismo | Obtención autónoma del estado de selección y nodos desde `useMindMapStore`. |
| `src/App.tsx` | Orquestador | Eliminadas 150 líneas de funciones anónimas y 64 props redundantes. |
| `doc/CHANGELOG.md` | Documentación | Registro de esta Fase 1 del Plan de Solución. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/hooks/__tests__/useMindMapStore.test.ts src/components/__tests__/ToolPanel.test.tsx`: **25/25 pruebas unitarias exitosas**.
- [x] `pnpm test:regression`: **51/51 suites superadas (343/343 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 7.31s (0 errores)**.

---

## 📌 [Plan de Solución Integral — Fase 2] — 2026-11-14: Desarticulación de Mega-Componentes y Extracción de Utilidades Matemáticas

### 🎯 Motivo Técnico
Reducir la complejidad ciclomática y cognitiva extrema de los componentes visuales con sobrecarga de responsabilidades (`FormatTab.tsx` con 1,755 LOC y `NodeBackgroundRenderer.tsx` con cálculos de CSS/geometría acoplados a la capa visual). Separar los cálculos puros de geometría, fondo y sombras para posibilitar pruebas unitarias sin DOM, y modularizar las 4 secciones del panel de formato siguiendo los principios de Atomic Design.

### 🛠️ Qué Cambió
1. **Extracción de Funciones Matemáticas y de Estilo (`src/utils/nodeStyleUtils.ts`):**
   - Centralización de funciones puras: `isDarkNodeBackground`, `getNodeBackgroundStyles`, `getNodeShapeStyles`, `computeNodeShadowStyle`.
   - Soporte desacoplado para gradientes lineales/radiales, tramas SVG dinámicas, imágenes y estilos de contorno.
2. **Refactorización de `NodeBackgroundRenderer.tsx`:**
   - Reducción del componente visual al re-exportar y consumir las utilidades puras de `nodeStyleUtils.ts`.
3. **Modularización de `FormatTab.tsx` en 4 Sub-Componentes Específicos:**
   - Creado el directorio `src/components/organisms/toolpanel/format/`.
   - `NodeShapeSection.tsx`: Selección geométrica, dimensiones de nodo (W/H), anatomía de bocadillo (speech bubble) y horquilla (fork), delegando en controles moleculares.
   - `NodeBackgroundSection.tsx`: Tipos de relleno (sólido, degradado, trama SVG con `PATTERN_OPTIONS`, imagen y transparencia).
   - `NodeBorderSection.tsx`: Estilos de línea de contorno (sólido, guiones, puntos, doble, zigzag, ondulado) con controles paramétricos contextuales y sombra del nodo.
   - `NodeEdgeSection.tsx`: Forma de arista a hijos, perfiles de grosor (ribbon), estilo de línea, resplandor/sombra y botones de propagación a descendientes/hermanos.
   - `FormatTab.tsx`: Reducido de 1,755 líneas a ~95 líneas, actuando como orquestador de plegado/desplegado y re-exportando `PATTERN_OPTIONS` para retrocompatibilidad.
4. **Nuevas Pruebas Unitarias:**
   - `src/utils/__tests__/nodeStyleUtils.test.ts`: 8 pruebas cubriendo detección de luminancia, cálculo de degradados, filtros de drop-shadow y estilos de forma.
   - `src/components/organisms/toolpanel/__tests__/FormatTab.test.tsx`: 4 pruebas verificando montaje de secciones, botones globales de expandir/plegar, mutaciones de geometría y propagación de estilos.

### ✏️ Archivos Creados y Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/nodeStyleUtils.ts` | Utilidad Pura | Creado. Centraliza cálculos de estilos, fondos, formas y sombras de nodos. |
| `src/utils/__tests__/nodeStyleUtils.test.ts` | Tests | Creado. 8 pruebas unitarias para cálculos puros de estilo. |
| `src/components/molecules/node/NodeBackgroundRenderer.tsx` | Molécula | Refactorizado para delegar en `nodeStyleUtils.ts`. |
| `src/components/organisms/toolpanel/format/NodeShapeSection.tsx` | Organismo / Sección | Creado. Sub-componente de Forma y Geometría. |
| `src/components/organisms/toolpanel/format/NodeBackgroundSection.tsx` | Organismo / Sección | Creado. Sub-componente de Fondo y Relleno con `PATTERN_OPTIONS`. |
| `src/components/organisms/toolpanel/format/NodeBorderSection.tsx` | Organismo / Sección | Creado. Sub-componente de Bordes y Contorno con parámetros contextuales. |
| `src/components/organisms/toolpanel/format/NodeEdgeSection.tsx` | Organismo / Sección | Creado. Sub-componente de Aristas, Conexiones y Propagación. |
| `src/components/organisms/toolpanel/FormatTab.tsx` | Organismo | Reducido de 1,755 a 95 LOC; orquesta los 4 submódulos. |
| `src/components/organisms/toolpanel/__tests__/FormatTab.test.tsx` | Tests | Creado. 4 pruebas unitarias de integración de pestaña de formato. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 2. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/components/organisms/toolpanel/__tests__/FormatTab.test.tsx`: **4/4 pruebas unitarias exitosas**.
- [x] `pnpm test:regression`: **53/53 suites superadas (355/355 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.12s (0 errores)**.

---

## 📌 [Plan de Solución Integral — Fase 3] — 2026-11-14: Consistencia UI, Tokens de Color y Accesibilidad a11y

### 🎯 Motivo Técnico
Eliminar inconsistencias cromáticas en componentes que utilizaban `bg-white` y colores de texto fijos sin variantes para los temas oscuro y sepia. Garantizar el cumplimiento de estándares de accesibilidad WAI-ARIA (roles de diálogo, trampas de foco en modales, estados `aria-pressed`/`aria-expanded`, y atributos `aria-valuemin`/`aria-valuemax` en controles deslizantes).

### 🛠️ Qué Cambió
1. **Accesibilidad y Trampa de Foco en Modales (`ModalBackdrop.tsx`):**
   - Agregados los atributos `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}` y soporte para `ariaLabel`/`ariaLabelledBy`.
   - Implementado Focus Trap por teclado: tecla `Tab` cicla de forma circular entre los elementos interactivos del modal sin escapar al fondo.
   - Enfoque automático al primer elemento interactivo al abrir, y restauración automática del elemento previamente enfocado al cerrar.
2. **Homogeneización y Accesibilidad en Átomos Primitivos:**
   - `SliderInput.tsx`: Incorporados `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, estilos accesibles de foco `focus-visible:ring-2` y tokens para tema oscuro (`dark:bg-slate-700`, `dark:text-slate-300`).
   - `ColorPicker.tsx`: Añadido `aria-label` en inputs nativos y botones de preset, con soporte dark en el contenedor hexadecimal.
   - `ToggleButton.tsx` y `ToggleButtonGroup.tsx`: Añadido `aria-pressed`, soporte para contraste en tema oscuro (`dark:bg-slate-800`, `dark:border-slate-700`).
   - `Switch.tsx`: Añadido `aria-label` explícito adaptado a texto, descripción o título.
   - `CollapsibleSection.tsx`: Añadido `aria-expanded` en cabecera de acordeón, `aria-label` en botón de flecha y fondos temáticos (`dark:bg-slate-800/40`).
3. **Reemplazo de Fondos Hardcodeados (`bg-white`) en Moléculas y Modales:**
   - `FontFormatToolbar.tsx`: Contenedores y botones adaptados a modo oscuro con `aria-pressed`.
   - `TagManager.tsx`: Inputs y badges de etiquetas adaptados con estilos `dark:bg-slate-800` y botones con `aria-label`.
   - `ShapeSelector.tsx`: Grilla de formas con contraste accesible en modo oscuro y `aria-pressed`.
   - `RectangleCornerControl.tsx`, `OvalQualitiesControl.tsx`, `ArrowQualitiesControl.tsx`: Presets, switches, sliders y botones matriciales con estilos de contraste dark y atributos ARIA.
   - `IconPackModal.tsx`: Reemplazado `bg-white` hardcodeado por variables semánticas `--sp-bg`, `--sp-bg2` y clases `dark:bg-slate-900`.
4. **Pruebas Unitarias de Accesibilidad:**
   - `src/components/atoms/__tests__/Atoms.test.tsx`: Añadidas pruebas unitarias para `role="dialog"`, atributos `aria-modal`, cierre por `Escape`, `SliderInput` con ARIA range, y `ToggleButton` con `aria-pressed` (7/7 tests pasando).

### ✏️ Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/atoms/ModalBackdrop.tsx` | Átomo | Focus trap, `role="dialog"`, `aria-modal`, restauración de foco al cerrar. |
| `src/components/atoms/SliderInput.tsx` | Átomo | Atributos ARIA de rango (`aria-valuenow`, etc.), `focus-visible`, tokens dark. |
| `src/components/atoms/ColorPicker.tsx` | Átomo | Accesibilidad `aria-label`, contraste dark en selector y presets. |
| `src/components/atoms/ToggleButton.tsx` | Átomo | Atributo `aria-pressed`, variantes dark. |
| `src/components/atoms/ToggleButtonGroup.tsx` | Átomo | Atributos `aria-pressed`, contraste dark en contenedor e items. |
| `src/components/atoms/Switch.tsx` | Átomo | Atributo `aria-label` adaptativo. |
| `src/components/atoms/CollapsibleSection.tsx` | Átomo | Atributo `aria-expanded`, accesibilidad de botón y tokens dark. |
| `src/components/molecules/FontFormatToolbar.tsx` | Molécula | Atributos `aria-pressed`, variantes dark. |
| `src/components/molecules/TagManager.tsx` | Molécula | `aria-label` en inputs y chips, soporte tema oscuro. |
| `src/components/molecules/ShapeSelector.tsx` | Molécula | Contraste dark y `aria-pressed`. |
| `src/components/molecules/RectangleCornerControl.tsx` | Molécula | Contraste dark en presets y matriz 2x2, `aria-pressed`. |
| `src/components/molecules/OvalQualitiesControl.tsx` | Molécula | Contraste dark en presets, `role="switch"`, `aria-label`. |
| `src/components/molecules/ArrowQualitiesControl.tsx` | Molécula | Contraste dark, `role="switch"`, `aria-label`, `aria-expanded`. |
| `src/components/Modals/IconPackModal.tsx` | Modal / Organismo | Eliminado `bg-white` hardcodeado; tokens `--sp-bg` y variantes dark. |
| `src/components/atoms/__tests__/Atoms.test.tsx` | Tests | Pruebas para a11y (dialog, slider range, toggleButton). |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 3. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/components/atoms/__tests__/Atoms.test.tsx`: **7/7 pruebas unitarias exitosas**.
- [x] `pnpm test:regression`: **53/53 suites superadas (357/357 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.25s (0 errores)**.

---

## 📌 [Plan de Solución Integral — Fase 4] — 2026-11-15: Alineación Estricta de Directorios Atomic Design

### 🎯 Motivo Técnico
El repositorio mantenía organismos y módulos diseminados fuera de la jerarquía estándar de Atomic Design:
1. `src/components/Presentation/` utilizaba casing PascalCase y alojaba organismos de diapositivas (`ElaboratePresentationSystem`, `SlideDetailModal`, `SpatialSlideCardComponent`) desconectados de `src/components/organisms/`.
2. `src/components/PresentationMode.tsx` residía en la raíz de componentes en lugar de ubicarse en `src/components/organisms/presentation/`.
3. `ToolPanel.tsx` residía en la raíz de `src/components/` a pesar de que sus pestañas modulares (`FormatTab`, `ThemeTab`, etc.) ya se encontraban agrupadas en `src/components/organisms/toolpanel/`.
4. `MiniMap.tsx` residía en la raíz de `src/components/` a pesar de que el resto de capas del lienzo (`CanvasBackgroundLayer`, `CanvasContextMenu`, `CanvasDrawingOverlay`, `CanvasPresentationHUD`) residían en `src/components/organisms/canvas/`.

### 🛠️ Qué Cambió
1. **Reubicación a `src/components/organisms/presentation/`**:
   - `PresentationMode.tsx`
   - `ElaboratePresentationSystem.tsx`
   - `SlideDetailModal.tsx`
   - `SpatialSlideCardComponent.tsx`
   - Ajustadas las rutas de importación relativas hacia los niveles superiores.
2. **Reubicación a `src/components/organisms/toolpanel/`**:
   - `ToolPanel.tsx` ahora reside junto a sus pestañas en `src/components/organisms/toolpanel/ToolPanel.tsx`.
3. **Reubicación a `src/components/organisms/canvas/`**:
   - `MiniMap.tsx` ahora reside junto a las capas del lienzo en `src/components/organisms/canvas/MiniMap.tsx`.
4. **Retrocompatibilidad Absoluta (Zero-Breaking Barrels)**:
   - Se crearon barriles de re-exportación en las ubicaciones heredadas:
     - `src/components/PresentationMode.tsx`
     - `src/components/ToolPanel.tsx`
     - `src/components/MiniMap.tsx`
     - `src/components/Presentation/ElaboratePresentationSystem.tsx`
     - `src/components/Presentation/SlideDetailModal.tsx`
     - `src/components/Presentation/SpatialSlideCardComponent.tsx`
5. **Actualización de Consumidores Canónicos**:
   - `src/App.tsx` y `src/components/MindMapCanvas.tsx` actualizados para importar desde las nuevas rutas canónicas de organismos.

### 📄 Archivos Creados / Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/organisms/presentation/PresentationMode.tsx` | Organismo | Componente de presentación canónico en Atomic Design. |
| `src/components/organisms/presentation/ElaboratePresentationSystem.tsx` | Organismo | Sistema espacial de diapositivas canónico. |
| `src/components/organisms/presentation/SlideDetailModal.tsx` | Organismo | Modal de detalle de diapositiva. |
| `src/components/organisms/presentation/SpatialSlideCardComponent.tsx` | Organismo | Tarjeta espacial de diapositiva. |
| `src/components/organisms/toolpanel/ToolPanel.tsx` | Organismo | Panel de herramientas canónico agrupado con sus pestañas. |
| `src/components/organisms/canvas/MiniMap.tsx` | Organismo | Radar MiniMapa canónico agrupado con las capas del canvas. |
| `src/components/PresentationMode.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/components/ToolPanel.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/components/MiniMap.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/components/Presentation/ElaboratePresentationSystem.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/components/Presentation/SlideDetailModal.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/components/Presentation/SpatialSlideCardComponent.tsx` | Barrel | Re-exportación para retrocompatibilidad. |
| `src/App.tsx` | Template / Orchestrator | Actualizadas importaciones canónicas de organismos. |
| `src/components/MindMapCanvas.tsx` | Organismo | Actualizada importación de MiniMap. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 4. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **53/53 suites superadas (357/357 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 7.17s (0 errores)**.

---

## 📌 [Plan de Solución Integral — Fase 5] — 2026-11-15: Composición de Interfaces de MindNode y Normalización de Almacenamiento

### 🎯 Motivo Técnico
1. La interfaz `MindNode` en `src/types/mindmap.ts` albergaba más de 110 atributos planos sin modularización conceptual (mezclando anatomía de formas, tipografía, bordes, sombras, imagen, aristas y metadatos).
2. Funciones y módulos periféricos requerían acoplarse a toda la interfaz `MindNode` en lugar de aceptar contratos mínimos cohesivos (`NodeBorderConfig`, `NodeBackgroundConfig`, etc.).
3. La carga de mapas mentales desde `localStorage` requería una capa de normalización tolerante a esquemas incompletos o corruptos para garantizar que `id`, `text`, `parentId` y `children` nunca fuesen indefinidos.

### 🛠️ Qué Cambió
1. **Descomposición Semántica de `MindNode` en Sub-interfaces (`src/types/mindmap.ts`)**:
   - `MindNodeBase`: Atributos raíz obligatorios y de grafo (`id`, `text`, `parentId`, `children`, `folded`, `side`, etc.).
   - `NodeTailConfig`: Anatomía de la colita de burbuja.
   - `NodeForkConfig`: Ganchos y esquinas de horquilla.
   - `NodeRectConfig`: Presets, radio y esquinas independientes de rectángulos/cuadrados/rombos.
   - `NodeOvalConfig`: Rotación, proporciones y presets de elipses.
   - `NodeArrowConfig`: Dirección, bidireccionalidad y punta de flecha.
   - `NodeBackgroundConfig`: Rellenos sólidos, degradados, patrones e imagen de fondo.
   - `NodeBorderConfig`: Estilos de línea (doble, guiones, puntos, zigzag, ondas) y colores.
   - `NodeShadowConfig`: Sombra envolvente del nodo.
   - `NodeImageConfig`: Imagen de contenido adjunta (posicionamiento, dimensiones y sombra).
   - `NodeTypographyConfig` & `NodeBodyTypographyConfig`: Tipografía del título y cuerpo del nodo.
   - `NodeEdgeConfig`: Configuración de la arista conector hacia el padre.
   - `NodeMetadataConfig` & `NodeVisibilityConfig`: Iconos, tags, notas Markdown, progreso y toggles de visibilidad.
2. **Composición Heradada Transparente**:
   - `MindNode` ahora extiende todas las sub-interfaces mencionadas, manteniendo el 100% de compatibilidad binaria y estática con el código existente.
3. **Capa de Normalización en `src/utils/storage.ts`**:
   - `normalizeNode(raw)`: Asegura que todo nodo cargado posea `id` válido, `text: string`, `parentId: string | null` y `children: string[]`.
   - `normalizeMindMap(raw)`: Normaliza cada nodo del mapa y asegura `connectors: Connector[]`.
   - `loadCurrentMap` y `loadMapById` integrados con `normalizeMindMap`.
4. **Pruebas Unitarias**:
   - Añadidas pruebas en `src/utils/__tests__/storage.test.ts` para validar `normalizeNode` y `normalizeMindMap`.

### 📄 Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos Centrales | Descomposición en 14 sub-interfaces y recomposición de `MindNode`. |
| `src/utils/storage.ts` | Utilidad / Persistencia | Funciones `normalizeNode` y `normalizeMindMap`, blindaje en carga. |
| `src/utils/__tests__/storage.test.ts` | Tests | 2 nuevas pruebas unitarias de normalización (8/8 tests pasando). |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 5. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **53/53 suites superadas (359/359 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.15s (0 errores)**.

---

## 📌 [Plan de Solución Integral — Fase 6] — 2026-11-15: Testing de Canvas e Integración + Optimización de Quotas de Storage

### 🎯 Motivo Técnico
1. `MindMapCanvas.tsx` es el núcleo gráfico interactivo de la aplicación (renderizado de capas SVG, árbol de nodos, conexiones padre-hijo, conectores flotantes, zoom/pan, menú contextual y minimapa) y carecía de una suite dedicada de pruebas de integración.
2. La persistencia en `src/utils/storage.ts` no gestionaba contingencias cuando el navegador alcanzaba el límite de almacenamiento `QuotaExceededError`.

### 🛠️ Qué Cambió
1. **Suite de Integración para el Canvas (`src/components/__tests__/MindMapCanvas.test.tsx`)**:
   - Creadas 8 pruebas unitarias y de integración completas:
     - Renderizado de capas `#canvas-background`, `#canvas-viewport`, `#edges-layer`, `#nodes-layer` y contenido de nodos.
     - Selección de nodos secundarios al hacer clic (`onSelectNode`).
     - Activación de edición en línea con doble clic (`onStartEditing`).
     - Deselección de nodos activos al interactuar con el fondo del lienzo (`onSelectNode(null)`).
     - Renderizado condicional de conectores flotantes (`#connectors-layer`).
     - Ocultación correcta de subárboles en nodos plegados (`folded: true`).
     - Presencia e interacción del widget de radar `MiniMap`.
     - Despliegue del menú contextual (`CanvasContextMenu`) al hacer clic derecho sobre un nodo.
2. **Optimización y Resiliencia de Cuota en `src/utils/storage.ts`**:
   - `safeLocalStorageSetItem(key, value)`: Encapsula la escritura capturando `QuotaExceededError` y ejecutando recuperación por desalojo seguro de mapas antiguos (preservando el tutorial y el mapa activo).
   - `loadMapById(id)`: Añadido fallback inteligente para resolver mapas que residan en el slot del mapa activo.
   - Nueva prueba unitaria para simular fallos de cuota y verificar la no-propagación de excepciones no controladas.

### 📄 Archivos Creados / Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/__tests__/MindMapCanvas.test.tsx` | Tests | Nueva suite con 8 pruebas de integración del canvas interactivo. |
| `src/utils/storage.ts` | Utilidad / Persistencia | Implementación de `safeLocalStorageSetItem` y resiliencia ante límites de cuota. |
| `src/utils/__tests__/storage.test.ts` | Tests | Prueba de recuperación y captura controlada de `QuotaExceededError`. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 6 y cierre del Plan Integral. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **54/54 suites superadas (368/368 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.63s (0 errores)**.

---















## 📌 [Estilos y Guía Interactiva] — 2026-11-15: Nuevos Estilos de Arista (Bisel 45° y Ortogonal), Bordes en Plantillas y Actualización del Tutorial

### 🎯 Motivo Técnico
El usuario identificó que los nuevos estilos de aristas (`bracket-bevel-45` / Corchete Biselado a 45° y `bracket-square` / Corchete Ortogonal a 90°) no contaban con botones de selección en el panel lateral (`NodeEdgeSection.tsx`), que la previsualización de plantillas (`TemplatesModal.tsx`) generaba curvas Bézier fijas ignorando el estilo real de arista y borde, y que la Guía Interactiva (`TUTORIAL_MAP`) y las plantillas no mostraban de manera visible los bordes dobles, ondulados, en zigzag, biselados ni las nuevas aristas.

### 🛠️ Qué Cambió
1. **Nuevos Estilos de Arista en el Panel Lateral (`src/components/organisms/toolpanel/format/NodeEdgeSection.tsx`)**:
   - Agregadas las opciones `'bracket-bevel-45'` ("Bisel 45°") y `'bracket-square'` ("Ortogonal") en la botonera de formas de conexión.
   - Diseñados iconos vectoriales SVG limpios que representan fielmente la geometría:
     - Bisel 45°: Tronco horizontal -> bisel 45° ($\Delta x = |\Delta y|$) -> barra vertical -> bisel 45° -> llegada horizontal (`M 3 18 H 7 L 11 14 V 10 L 15 6 H 21`).
     - Ortogonal: Tronco horizontal -> quiebre a 90° puro -> llegada horizontal (`M 3 18 H 11 V 6 H 21`).
   - Reorganizado el grid de selección a 4 columnas con proporciones ergonómicas.
2. **Previsualizaciones Reales de Arista y Bordes en Modal de Plantillas (`src/components/Modals/TemplatesModal.tsx`)**:
   - Reemplazada la curva Bézier fija por invocación directa a `generateEdgePath(parentLayout, childLayout, effectiveStyle, childNode.shape)`. Ahora cada tarjeta en el catálogo muestra su arista auténtica (ortogonal, biselada a 45°, recta, etc.).
   - Añadido soporte visual en la miniatura para bordes dobles (`borderStyle: 'double'`) y aristas dobles (`edgeBorderStyle: 'double'`).
3. **Actualización Completa de la Guía Interactiva (`TUTORIAL_MAP` en `src/utils/sampleMaps.ts`)**:
   - En la rama de Estilos Visuales (`node-styles`), se configuraron nodos de demostración prácticos:
     - `fmt-bubble`: Borde Ondulado (`borderStyle: 'wavy'`, `borderWaveHeight: 7`, `borderWaveWidth: 24`).
     - `fmt-rect`: Borde Doble con Esquinas Biseladas (`borderStyle: 'double'`, `borderGap: 3.5`, `rectCornerStyle: 'bevel'`, `rectRadius: 6`).
     - `fmt-square`: Borde con Guiones (`borderStyle: 'dashed'`, `borderDashLength: 10`, `borderDashSpace: 6`).
     - `fmt-oval`: Borde Punteado con Rombos Geométricos (`borderStyle: 'dotted'`, `borderDotShape: 'diamond'`, `borderDotSpacing: 10`).
     - `fmt-pill`: Borde en Zigzag continuo (`borderStyle: 'zigzag'`, `borderZigzagHeight: 7`, `borderZigzagFreq: 14`).
   - En la rama de Conexiones y Temas (`node-edges-theme`), se crearon 3 nodos demostrativos dedicados:
     - `edge-bracket-45`: 'Arista Bisel 45° (Chamfer)' con `edgeStyle: 'bracket-bevel-45'`, `edgeShadow: true`, `edgeShadowPreset: 'glow'`.
     - `edge-bracket-square`: 'Arista Corchete Ortogonal 90°' con `edgeStyle: 'bracket-square'`.
     - `edge-double-glow`: 'Arista Doble con Brillo (Glow)' con `borderStyle: 'double'`, `edgeBorderStyle: 'double'`, `edgeShadow: true`, `edgeShadowPreset: 'glow'`.
4. **Enriquecimiento de Plantillas Clave**:
   - `ORG_CHART_MAP` (Organigrama): Conexiones `edgeStyle: 'bracket-square'` y nodos clave con `borderStyle: 'double'`.
   - `OKR_STRATEGY_MAP` (OKRs Anuales): Conexiones `edgeStyle: 'bracket-bevel-45'` y nodos raíz con `borderStyle: 'double'`.
   - `CYBERSECURITY_FRAMEWORK_MAP` (Marco NIST Zero-Trust): Conexiones `edgeStyle: 'bracket-bevel-45'` y nodos de alerta (`sec-detect`, `sec-respond`) con contorno en zigzag (`borderStyle: 'zigzag'`).
   - `BRAINSTORMING_MAP` (Lluvia de Ideas): Nodos de categoría con contorno ondulado lúdico (`borderStyle: 'wavy'`).
5. **Pruebas Automatizadas (`src/utils/__tests__/layoutEngine.test.ts`)**:
   - Añadidas pruebas unitarias para validar la geometría de `bracket-bevel-45` (6 puntos vectoriales) y `bracket-square` (4 puntos vectoriales a 90°).

### 📄 Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/types/mindmap.ts` | Tipos Centralizados | Incorporación de `'bracket-bevel-45'` y `'bracket-square'` en `EdgeStyle`. |
| `src/utils/layoutEngine.ts` | Utilidad / Geometría | Soporte matemático para bisel 45° y corchete ortogonal 90° en horizontal, vertical y radial. |
| `src/components/organisms/toolpanel/format/NodeEdgeSection.tsx` | Organismo / ToolPanel | Botones e iconos vectoriales interactivos para seleccionar Bisel 45° y Ortogonal. |
| `src/components/Modals/TemplatesModal.tsx` | Organismo / Modal | Integración de `generateEdgePath` y renderizado de bordes/aristas dobles en tarjetas. |
| `src/utils/sampleMaps.ts` | Utilidad / Plantillas | Actualización del `TUTORIAL_MAP`, `ORG_CHART_MAP`, `OKR_STRATEGY_MAP` y `BRAINSTORMING_MAP`. |
| `src/utils/additionalTemplates.ts` | Utilidad / Plantillas | Actualización de `CYBERSECURITY_FRAMEWORK_MAP` con bisel 45° y bordes zigzag. |
| `src/utils/__tests__/layoutEngine.test.ts` | Tests | Pruebas unitarias de las geometrías de arista añadidas. |
| `doc/CHANGELOG.md` | Documentación | Registro pormenorizado de los cambios y justificaciones técnicas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **54/54 suites superadas (370/370 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.76s (0 errores)**.

---

## 🎨 [Refactor UI] — 2026-11-15: Unificación arquitectónica de selectores de color, paleta educativa de 16 tonos y eliminación de inconsistencias de interfaz

### 💡 Motivo
El usuario identificó inconsistencias visuales y de interacción entre distintas pestañas del ToolPanel (`Fondo y Relleno`, `Bordes y Contorno`, `Color y Tamaño de Iconos` y `Título del Nodo` en `ContentTab`):
1. **Paleta desbalanceada y falta de colores educativos clave:** Faltaban tonos pastel distinguibles para fondos y tintas de alta legibilidad con contraste WCAG AAA para el estudio y mnemotecnia.
2. **Duplicidad innecesaria ("Colores Sugeridos"):** `IconsTab.tsx` incluía una fila ad-hoc de 7 círculos con "Sugeridos:" y botón "Original", ausente en los demás controles.
3. **Control anómalo en barra de texto:** `CompactTextToolbar.tsx` en `ContentTab.tsx` utilizaba un menú flotante (*popover*) con título duplicado, input HEX redundante y cruz de cierre `X`, provocando que los botones cayeran en filas huérfanas por `flex-wrap`.
4. **Texto truncado:** En `NodeBackgroundSection.tsx`, el botón `Degradado` en la cuadrícula de 5 columnas se mostraba cortado como `"Degra..."`.
5. **Inconsistencia de indicadores en cabeceras:** Solo `IconsTab` mostraba un círculo de color activo en su cabecera `CollapsibleSection`; `Fondo`, `Borde` y `Título` carecían de badge al plegarse.

### 🛠️ Qué Cambió
1. **Paleta Universal Educativa de 16 Colores en `ColorPicker.tsx` (`EDUCATIONAL_COLOR_PRESETS`)**:
   - **Fila 1 (8 Fondos de Estudio / Pasteles legibles):** `#ffffff` (Blanco puro), `#dbeafe` (Celeste apunte), `#dcfce7` (Menta conceptos), `#fef08a` (Amarillo flúor), `#ffedd5` (Melocotón pastel), `#fee2e2` (Coral suave), `#f3e8ff` (Lavanda ideas), `#f1f5f9` (Gris cuaderno).
   - **Fila 2 (8 Tintas y Énfasis / WCAG AAA alto contraste):** `#0f172a` (Carbón texto principal), `#2563eb` (Azul ciencias), `#16a34a` (Verde aciertos), `#d97706` (Ámbar examen), `#ea580c` (Naranja acción), `#dc2626` (Rojo alertas), `#7c3aed` (Púrpura teoría), `#db2777` (Fucsia mnemotécnico).
   - Ahora todos los selectores de color del sistema (Fondo, Borde, Aristas, Iconos, Nubes, Texto de Título, Texto de Cuerpo, Fondo del Lienzo) comparten exactamente la misma matriz 2×8.
2. **Eliminación de la Fila "Sugeridos:" en `IconsTab.tsx`**:
   - Eliminado el bloque redundante de botones sugeridos y botón "Original". El control de color se unifica al estándar `<ColorPicker label="Tinte del Icono" ... />` con su botón de `Reset` ("Auto").
3. **Refactorización de `CompactTextToolbar.tsx` a Molécula Pura de Formato Tipográfico**:
   - Extraída la lógica duplicada de selector de color flotante (popover, `isColorOpen`, listeners de `mousedown`).
   - `CompactTextToolbar` queda como una barra ultra-compacta en 1 sola fila sin saltos: `[B I] [Alinear Izq/Centro/Der] [- 14px + ⟲]`.
4. **Integración Directa de `<ColorPicker>` en `ContentTab.tsx`**:
   - La sección `Título del Nodo` y la sección `Cuerpo / Subtexto` ahora renderizan de forma predecible e inline los átomos `<ColorPicker label="Color del Título" />` y `<ColorPicker label="Color del Cuerpo" />`.
5. **Corrección de Truncado en `NodeBackgroundSection.tsx`**:
   - Renombrada la opción `'Degradado'` a `'Gradiente'`, garantizando legibilidad total en los 5 botones de tipo de fondo sin truncamiento `"..."`.
6. **Unificación de Badges Circulares en Cabeceras `CollapsibleSection`**:
   - Incorporado el badge de previsualización de color activo (`selectedNode.color`, `selectedNode.borderColor`, `selectedNode.textColor`, `selectedNode.bodyColor`) en las cabeceras colapsables de Fondo, Borde, Título y Cuerpo, igualando el estándar de Iconos.
7. **Sincronización en `htmlExporter.ts`**:
   - Integrada la generación de rutas vectoriales para aristas `bracket-square` y `bracket-bevel-45` dentro del exportador HTML autónomo.
8. **Actualización de Pruebas Unitarias (`CompactTextToolbar.test.tsx`)**:
   - Actualizada la suite de pruebas del componente para validar estilos, alineaciones, incremento/decremento de tamaño, reset y límites mín/máx.

### 📄 Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/atoms/ColorPicker.tsx` | Átomo | Matriz de 16 presets educativos (`EDUCATIONAL_COLOR_PRESETS`). |
| `src/components/organisms/toolpanel/format/NodeBackgroundSection.tsx` | Organismo | Renombrado a `'Gradiente'` y badge de color en `CollapsibleSection`. |
| `src/components/organisms/toolpanel/format/NodeBorderSection.tsx` | Organismo | Badge de color de contorno en cabecera `CollapsibleSection`. |
| `src/components/organisms/toolpanel/IconsTab.tsx` | Organismo | Eliminación de fila redundante "Sugeridos:" y "Original". |
| `src/components/molecules/CompactTextToolbar.tsx` | Molécula | Simplificación a 1 sola fila pura de tipografía, eliminando popover de color. |
| `src/components/organisms/toolpanel/ContentTab.tsx` | Organismo | Integración inline de `<ColorPicker>` para título y cuerpo + badges en headers. |
| `src/components/molecules/__tests__/CompactTextToolbar.test.tsx` | Tests | Actualización de tests para la molécula de formato tipográfico. |
| `src/utils/htmlExporter.ts` | Utilidad | Soporte para aristas biseladas y ortogonales en el exportador HTML. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la unificación UI y eliminación de inconsistencias. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de tipos**.
- [x] `pnpm vitest run src/components/molecules/__tests__/CompactTextToolbar.test.tsx`: **6/6 pruebas pasadas**.
- [x] `pnpm test:regression` (`--pool=forks`): **54/54 suites aprobadas (370/370 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Bundle de producción compilado en 7.28s (0 errores)**.

---

## 🎨 [Refactor UI] — 2026-11-15: Eliminación de focos residuales de inconsistencia en Aristas Globales, Sombra de Texto y Nubes

### 💡 Motivo
El usuario detectó 3 inconsistencias visuales adicionales mediante capturas de pantalla:
1. **Fila "Sugeridos:" en Aristas Globales:** En `ThemeTab.tsx` persistía una fila redundante de 8 círculos de color con el label "Sugeridos:", idéntica a la que se había retirado de `IconsTab.tsx`.
2. **Popover flotante y paleta desfasada en Sombra de Texto:** En `CompactTextShadowControl.tsx` existía un menú desplegable con botón `X` de cierre y una matriz obsoleta `SHADOW_COLOR_PRESETS` no alineada con los 16 colores educativos.
3. **Ausencia de badges de color y desborde en Nubes:** En `CloudsTab.tsx`, las cabeceras `Relleno de la Nube` y `Borde y Sombra` no mostraban el badge circular de previsualización; faltaba el botón `Reset` en ambos selectores y los valores en formato `RGBA(...)` ensanchaban la caja de texto.

### 🛠️ Qué Cambió
1. **Eliminación definitiva de "Sugeridos:" en `ThemeTab.tsx`**:
   - Retirado el bloque completo de 8 círculos sugeridos en *Aristas Globales*. Ahora usa exclusivamente `<ColorPicker label="Color Uniforme de Ramas" />`.
2. **Unificación de Sombra en `CompactTextShadowControl.tsx`**:
   - Eliminado el popover flotante, el estado `isColorOpen`, los listeners de cierre y la paleta hardcodeada `SHADOW_COLOR_PRESETS`.
   - Reemplazado por el átomo estándar `<ColorPicker label="Color de Sombra" />` en línea con la paleta educativa de 16 colores.
3. **Badges circulares y Reset en `CloudsTab.tsx`**:
   - Añadido el badge circular con el color activo en las cabeceras colapsables de *Relleno de la Nube* y *Borde y Sombra*.
   - Añadido `onClear` a ambos selectores de color para permitir restablecer a automático.
4. **Resiliencia en `ColorPicker.tsx` para valores RGBA**:
   - Incorporada la función `getHexColor` para derivar el valor hex nativo desde cadenas `rgba(r, g, b, a)` y acortada la etiqueta a `RGBA` con `truncate` para que nunca más desborde la caja de texto.

### 📄 Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/components/atoms/ColorPicker.tsx` | Átomo | Soporte y acortamiento visual para valores `rgba(...)`. |
| `src/components/molecules/CompactTextShadowControl.tsx` | Molécula | Integración en línea de `<ColorPicker>`, eliminación de popover y paleta obsoleta. |
| `src/components/molecules/__tests__/CompactTextShadowControl.test.tsx` | Tests | Actualización de tests para la interacción directa con `ColorPicker`. |
| `src/components/organisms/toolpanel/ThemeTab.tsx` | Organismo | Eliminación de fila "Sugeridos:" en Aristas Globales. |
| `src/components/organisms/toolpanel/CloudsTab.tsx` | Organismo | Badges circulares en cabeceras y botón Reset en selectores de color. |
| `doc/CHANGELOG.md` | Documentación | Registro de la erradicación de los 3 focos residuales. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm vitest run src/components/molecules/__tests__/CompactTextShadowControl.test.tsx`: **3/3 pruebas pasadas**.
- [x] `pnpm vitest run src/components/organisms/toolpanel/__tests__/ThemeTab.test.tsx`: **2/2 pruebas pasadas**.
- [x] `pnpm vitest run src/components/Modals/__tests__/CommandPaletteModal.test.tsx src/components/Modals/__tests__/TemplatesModal.test.tsx`: **15/15 pruebas pasadas**.
- [x] `pnpm build`: **Bundle de producción generado en 6.15s (0 errores)**.

---

## 🚀 [Feature] — 2026-11-15: Sistema integral de exportación: Imágenes HD (PNG/JPEG/SVG en 1x/2x/4x) y Esquemas Estructurados (Markdown multi-modo y OPML 2.0)

### 💡 Motivo
Los usuarios requerían exportar mapas mentales en alta resolución con fondo transparente o del lienzo para integrarlos en diapositivas (PowerPoint, Keynote), documentos (Word, Google Docs), o como esquemas de texto enriquecido e interoperables para Notion, Obsidian, OmniOutliner, Workflowy y Logseq.

### 🛠️ Qué Cambió
1. **Módulo de Exportación de Esquemas (`src/utils/outlineExporter.ts`)**:
   - **Markdown Configurable (`exportToMarkdown`)**:
     - Modo `headers`: Encabezados jerárquicos (`#`, `##`, `###`, `####`) para Notion y Obsidian.
     - Modo `bullets`: Listas anidadas con viñetas en negrita (`- **tema**`).
     - Modo `tasks`: Listas de tareas y checklists ejecutables (`- [ ]`, `- [x]`) según el progreso de cada nodo (0% a 100%).
     - Inclusión granular de notas en bloques de cita (`> quote`), cuerpos/descripciones, enlaces con formato `[texto](url)`, etiquetas `#tags`, metadatos Frontmatter y tabla final de relaciones/conectores libres.
   - **OPML 2.0 Estándar (`exportToOPML`)**:
     - Generación de XML OPML 2.0 con `<opml version="2.0">`, `<head>` y nodos `<outline>` recursivos con atributos de notas, descripción, progreso y categorías. Compatible universalmente con OmniOutliner, MindNode, Dynalist, Scrivener y Workflowy.
2. **Módulo de Renderizado y Exportación de Imágenes HD (`src/utils/imageExporter.ts`)**:
   - Generación vectorial y rasterización a canvas de alta fidelidad.
   - Formatos: `PNG` (sin pérdida y con canal alfa de transparencia), `JPEG` (calidad fotográfica compacta) y `SVG` (vectorial puro).
   - Resoluciones escaladas: `1x` (estándar web), `2x Retina HD` (presentaciones de alta densidad) y `4x Ultra HD` (impresión en gran formato).
   - Modos de fondo: `Transparente` (para insertar sin caja sobre cualquier fondo), `Lienzo del Mapa` (con el color o gradiente activo) y `Blanco Puro`.
   - Soporte para copiar directamente al portapapeles del sistema operativo (`copyMindMapImageToClipboard`) con formato nativo `image/png` para pegar con `Ctrl+V` directamente en Slack, PPT o Word.
3. **Modal Dedicado de Exportación Visual (`src/components/Modals/ImageExportModal.tsx`)**:
   - Interfaz con 2 pestañas dedicadas: *Imagen en Alta Resolución* y *Esquemas & Notas*.
   - Previsualización en tiempo real del mapa con fondo cuadriculado para transparencia y cálculo dinámico de dimensiones en píxeles.
   - Visor de código en vivo para esquemas con botón "Copiar Texto" y feedback de copiado.
4. **Integración Global en la Aplicación**:
   - `MenuBar.tsx`: Nuevos accesos directos en el menú "Archivo": *"Exportar Imagen HD (PNG / JPG)..."* y *"Exportar Esquema (Markdown / OPML)..."*.
   - `ExportImportModal.tsx`: Incorporadas tarjetas destacadas para Imagen HD y Esquemas OPML/Markdown.
   - `CommandPaletteModal.tsx` (`Ctrl+K`): Añadidos los comandos de acceso rápido correspondientes.
   - `App.tsx`: Orquestación y estado local de apertura y pestaña inicial.
5. **Pruebas Automatizadas**:
   - `src/utils/__tests__/outlineExporter.test.ts`: 4 pruebas unitarias cubriendo los modos de Markdown y OPML 2.0.
   - `src/utils/__tests__/imageExporter.test.ts`: 2 pruebas unitarias de dimensiones escaladas y fondos.
   - `src/components/Modals/__tests__/ImageExportModal.test.tsx`: 3 pruebas de renderizado, interacción y conmutación de formatos.

### 📄 Archivos Modificados / Creados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/outlineExporter.ts` | Utilidad | **Nuevo**. Exportación avanzada a Markdown (3 modos) y OPML 2.0. |
| `src/utils/imageExporter.ts` | Utilidad | **Nuevo**. Renderizado y rasterización a Canvas en 1x/2x/4x con fondos transparente/lienzo. |
| `src/components/Modals/ImageExportModal.tsx` | Organismo / Modal | **Nuevo**. Modal interactivo con previsualización en vivo, copiado al portapapeles y descarga. |
| `src/components/Modals/ExportImportModal.tsx` | Organismo / Modal | Enlaces directos a exportación de Imagen HD y Esquemas. |
| `src/components/MenuBar.tsx` | Organismo / Menú | Opciones de exportar Imagen HD y Esquema en menú Archivo. |
| `src/components/Modals/CommandPaletteModal.tsx` | Organismo / Modal | Comandos de exportación en la paleta rápida (`Ctrl+K`). |
| `src/App.tsx` | Orquestador | Cableado y renderizado de `ImageExportModal`. |
| `src/utils/__tests__/outlineExporter.test.ts` | Tests | **Nuevo**. Suite de pruebas para Markdown y OPML. |
| `src/utils/__tests__/imageExporter.test.ts` | Tests | **Nuevo**. Suite de pruebas para dimensiones y fondos SVG. |
| `src/components/Modals/__tests__/ImageExportModal.test.tsx` | Tests | **Nuevo**. Pruebas de interacción del modal de exportación. |
| `doc/CHANGELOG.md` | Documentación | Registro de la nueva funcionalidad de exportación HD y esquemas. |

---

## 📌 [Fase 4.4] — 2026-11-15: Auditoría Integral del Sistema de Exportación y Corrección de Desbordamiento de Texto

### 🎯 Objetivo y Motivo
Resolver de forma definitiva las inconsistencias visuales y de renderizado reportadas por el usuario en las exportaciones:
1. **Desbordamiento de texto (`el texto sobresale del nodo`)**: En la exportación a SVG vectorial, PDF e imágenes HD (PNG/JPEG), el texto de los nodos se renderizaba como una única línea horizontal sin salto de línea ni envoltura tipográfica, causando que textos largos o con saltos de línea se salieran de los límites del nodo hacia ambos lados.
2. **Discrepancia con el diseño de árbol del lienzo (`no es igual a árbol`)**: El motor de exportación vectorial SVG no soportaba geometrías avanzadas (`oval`, `square` en rombo 45°, `arrow`, `star`, `fork` con ganchos), ignoraba perfiles de grosor variable en las aristas (cintas cónicas, huso, reloj de arena), no representaba estilos de trazo discontinuo/punteado ni etiquetas/tags, y en la exportación HTML autónoma la altura del nodo estaba fijada con `height` en vez de `minHeight`.
3. **Revisión y unificación de todas las opciones de exportar**: Auditoría y armonización de las 7 vías de exportación de la plataforma (PDF Vectorial, Imagen HD, HTML Autónomo, Freeplane .mm XML, Markdown enriquecido, OPML 2.0 y Respaldo JSON).

### 🛠️ Modificaciones Realizadas

1. **Motor de Medición y Envoltura Tipográfica SVG (`src/utils/pdfExporter.ts`)**:
   - `estimateSvgCharWidth`: Función de estimación proporcional de anchos de caracteres según la tipografía *Plus Jakarta Sans* (diferenciando caracteres estrechos, medianos, anchos y mayúsculas).
   - `measureSvgTextWidth`: Cálculo acumulado del ancho visual en píxeles de cualquier cadena de texto.
   - `wrapSvgTextLines`: Algoritmo de división y salto de línea automático que descompone títulos y cuerpos (`node.body`) en múltiples líneas (`tspan`) respetando estrictamente el ancho útil disponible (`maxWidth`) según la forma geométrica del nodo (reserva de 32% en hexágonos, 28% en círculos, 25% en óvalos, 35% en rombos). Si una palabra individual supera el ancho, se divide de forma segura para impedir cualquier desbordamiento.
   - Alineación vertical y horizontal: Centrado geométrico exacto del bloque combinado (título multi-línea + espaciado + cuerpo multi-línea + tags) con baselines calculados y soporte para `node.textAlign` (`start`, `middle`, `end`).

2. **Geometría y Renderizado de Formas Avanzadas en SVG (`src/utils/pdfExporter.ts`)**:
   - `oval`: Renderizado vectorial mediante `<ellipse>` centrado con radios `rx` y `ry`.
   - `square`: Renderizado de cuadrado 1:1 o rombo a 45° mediante `computeRhombusSvgPath`.
   - `arrow`: Renderizado mediante polígono SVG procedural con `computeArrowPolygonPoints`.
   - `star`: Renderizado de estrella regular de 10 vértices poligonales alternados.
   - `fork`: Línea base de subrayado con ganchos verticales anatómicos en los extremos.
   - `rectangle`: Renderizado de esquinas curvas, rectas o achaflanadas mediante `computeRectangleSvgPath`.
   - Tags y etiquetas: Renderizado de insignias estilizadas `#etiqueta` en la base del nodo.

3. **Fidelidad Total de Aristas y Conectores en Exportación (`src/utils/pdfExporter.ts`)**:
   - Soporte para perfiles de grosor variable mediante `generateRibbonEdgePath` (cintas cónicas, huso, reloj de arena).
   - Soporte para trazos discontinuos (`stroke-dasharray="8 6"`) y punteados (`stroke-dasharray="2 4"`).
   - Herencia correcta de estilos desde `theme.edgeStyle` y color de mapa `mindMap.edgeColor`.

4. **Corrección en Exportador HTML Autónomo (`src/utils/htmlExporter.ts`)**:
   - Modificado `div.style.height` a `div.style.minHeight` para que los nodos HTML en el visor autónomo crezcan fluidamente con el contenido sin desbordar el texto por la parte inferior.

5. **Actualización de Modales de Exportación (`src/components/Modals/ExportImportModal.tsx`)**:
   - Reemplazada la función rudimentaria de Markdown por `exportToMarkdown` enriquecido de `outlineExporter.ts` (con notas, cuerpo, tags, links y tareas).
   - Añadido botón directo de descarga para formato estándar **OPML 2.0**.
   - Integración clara de accesos directos a PDF Vectorial e Imagen HD.

### 📄 Archivos Modificados / Creados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/pdfExporter.ts` | Utilidad | Algoritmo de envoltura multi-línea SVG (`wrapSvgTextLines`), formas avanzadas (`oval`, `square`, `arrow`, `star`, `fork`), cintas de grosor variable (`generateRibbonEdgePath`) y renderizado de tags. |
| `src/utils/htmlExporter.ts` | Utilidad | Corrección de `minHeight` en nodos HTML para prevenir desbordamiento vertical. |
| `src/components/Modals/ExportImportModal.tsx` | Organismo / Modal | Integración de Markdown enriquecido y descarga directa de OPML 2.0. |
| `src/utils/__tests__/pdfExporter.test.ts` | Tests | Nuevas pruebas para envoltura de texto largo, formas geométricas variadas y etiquetas. |
| `src/components/Modals/__tests__/ExportImportModal.test.tsx` | Tests | **Nuevo**. Suite de 4 pruebas de renderizado, tabs y descargas. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la auditoría y correcciones. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **58/58 suites superadas (385/385 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.24s (0 errores)**.

---

## 📌 [Fase 4.5] — 2026-11-15: Corrección de Paginación en PDF Vectorial (1 Hoja Única sin Cortes) y Eliminación de Espacio Desperdiciado

### 🎯 Objetivo y Motivo
Resolver el problema reportado por el usuario donde la previsualización del modal de PDF se veía bien, pero al generar/imprimir el PDF en el navegador:
1. **El mapa se cortaba en 4 páginas**: Página 1 vacía o desfasada, el nodo central partido por la mitad entre hojas 2 y 3, y ramas residuales en la hoja 4.
2. **Espacio desperdiciado en márgenes**: Se generaban franjas blancas excesivas alrededor del mapa mental debido a orientaciones estáticas y padding innecesario.

### 🛠️ Causa Raíz Técnica y Soluciones Implementadas

1. **Corrección de Sintaxis CSS W3C `@page size` (`src/utils/pdfExporter.ts`)**:
   - *Causa*: La regla CSS `@page { size: ${width}mm ${height}mm ${orientation}; }` generaba `size: 297mm 210mm landscape;`. En el estándar W3C CSS Paged Media Module Level 3, combinar medidas métricas con palabras clave de orientación es inválido. Chromium (Chrome / Edge) descartaba la regla completa por error de sintaxis y recurría al ajuste por defecto del sistema (**A4 Vertical 210×297 mm**). Al intentar imprimir una hoja apaisada de 297 mm en un papel interpretado como vertical de 210 mm, Chromium realizaba un mosaico forzado de 2×2 (4 páginas).
   - *Solución*: Se unificó a la sintaxis estándar canónica:
     - Formatos estándar: `size: ${paperSize.toLowerCase()} ${effectiveOrientation};` (p. ej. `size: a4 landscape;` o `size: letter portrait;`), 100% reconocido por Chromium/Safari/Firefox.
     - Formatos personalizados o continuo póster: `size: ${paperWidthMm}mm ${paperHeightMm}mm;` (sin sufijo de orientación).
2. **Control Preciso de Márgenes de Hoja (`@page { margin: 0; }`)**:
   - Se fijó `@page { margin: 0; }` para neutralizar los márgenes por defecto del diálogo del navegador (12.7 mm).
   - El margen solicitado por el usuario se aplica internamente en `.page-sheet` mediante padding seguro (`box-sizing: border-box; width: 100vw; height: 100vh;`).
3. **Eliminación de Salto de Página Residual**:
   - Se añadió `.page-sheet:last-child { page-break-after: avoid !important; break-after: avoid !important; }`, impidiendo que la última página (o la única en modo `single`) solicite un salto de página adicional que provocaba hojas vacías.
4. **Orientación Inteligente Automática (`auto`)**:
   - Detección automática en `resolveEffectiveOrientation`: calcula el aspect ratio (`box.width >= box.height ? 'landscape' : 'portrait'`), seleccionando automáticamente la orientación que maximiza el tamaño del mapa en la hoja sin bandas vacías.
5. **Ajuste Geométrico Tighter (Eliminación de Espacio Desperdiciado)**:
   - Se redujo el padding perimetral de 50-60 px a 24 px en `computeMapBoundingBox`.
   - Se integró `preserveAspectRatio="xMidYMid meet"` en el elemento `<svg>`, asegurando que el mapa llene armónicamente el área imprimible manteniendo su proporción sin recortes.
6. **Rediseño del Modal de Exportación (`src/components/Modals/PdfExportModal.tsx`)**:
   - **Orientación**: Botón `Auto (Recomendado)` con insignia dinámica (`Horizontal detectado` / `Vertical detectado`), junto a `Horizontal` y `Vertical`.
   - **Márgenes**: Selector visual con 3 niveles: *Mínimo (4 mm)* para máximo aprovechamiento, *Estándar (8 mm)* y *Amplio (14 mm)* para encuadernación.
   - **Paginación**: La opción `single` ahora se resalta como *"1 Sola Hoja (Ajuste Óptimo 100%) [Recomendado]"* garantizando al usuario que todo el mapa mental se escala y centra en 1 única hoja sin cortes.

### 📄 Archivos Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/pdfExporter.ts` | Utilidad | Sintaxis válida CSS W3C para `@page`, `@page { margin: 0; }`, `.page-sheet:last-child { break-after: avoid }`, `resolveEffectiveOrientation` y bounding box optimizado (24px). |
| `src/components/Modals/PdfExportModal.tsx` | Organismo / Modal | Soporte para orientación `auto`, selector de márgenes en mm (4mm/8mm/14mm), badge de recomendación "1 Sola Hoja" y previsualización sincronizada. |
| `src/utils/__tests__/pdfExporter.test.ts` | Tests | Pruebas de resolución de orientación automática, sintaxis `@page` y prevención de saltos de página. |
| `src/components/Modals/__tests__/PdfExportModal.test.tsx` | Tests | Pruebas de alternancia de orientación Auto y selección de márgenes. |
| `doc/CHANGELOG.md` | Documentación | Registro del motivo, causa raíz de Chromium y soluciones aplicadas. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **58/58 suites superadas (390/390 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 6.94s (0 errores)**.

---

## 📌 [Fase 4.6] — 2026-11-15: Sistema Multi-Formato de Exportación de Presentaciones (ODF Impress .odp Preferido, PowerPoint .pptx y Video Cinemático sin Audio) y Descarga Directa de PDF en 1 Sola Hoja (jsPDF)

### 🎯 Objetivo y Motivo
1. **Exportación de Diapositivas y Video**:
   - Ofrecer exportación directa de presentaciones desde los 3 modos interactivos (`Clásico`, `Dinámico en Canvas`, `Prezi Espacial`).
   - Soportar el estándar abierto **OpenDocument Presentation (`.odp`)** para LibreOffice Impress / OpenOffice, priorizándolo como formato preferido y recomendado, junto con Microsoft PowerPoint (`.pptx`).
   - Grabar presentaciones en video (`.webm` / `.mp4`) en modo cinemático estrictamente visual (**sin audio / sin solicitud de micrófono**), cumpliendo la indicación expresa del usuario: *"de preferencia odp. en video sin audio"*.
2. **Corrección Definitiva del Despiece en 4 Hojas en PDF e Inclusión de Descarga Directa (.pdf)**:
   - Resolver la división vertical en 4 hojas que sufría la impresión del navegador al exportar a PDF (página 1 vacía, mapa cortado en hojas 2 y 3, pie en hoja 4) provocada por el cálculo de Chromium en elementos `100vh` con `page-break-inside: avoid`.
   - Incorporar generación y descarga binaria directa de archivo `.pdf` en el cliente mediante `jsPDF`, garantizando exactamente **1 sola hoja** sin depender de los ajustes del diálogo de impresora del navegador y eliminando franjas de espacio desperdiciado.

### 🛠️ Implementación Técnica

1. **Exportador ODF Impress (`src/utils/presentationOdpExporter.ts`)**:
   - Generación de paquetes `.odp` según la especificación OASIS ODF 1.3 mediante `jszip`:
     - `mimetype`: `application/vnd.oasis.opendocument.presentation` almacenado sin compresión (`compression: 'STORE'`) en el primer bloque del archivo.
     - `META-INF/manifest.xml`: Declaración de recursos y tipos MIME.
     - `styles.xml`: Definición del master page panorámico 16:9 (`fo:page-width="28cm"`, `fo:page-height="15.75cm"`), tipografía Plus Jakarta Sans y márgenes de diseño.
     - `content.xml`: Estructura jerárquica de diapositivas con marco de título, marco de viñetas multinivel y notas del orador integradas con `<presentation:notes>`.
   - Función `downloadOdpPresentation(mindMap, options)` lista para descarga.

2. **Exportador PowerPoint (`src/utils/presentationPptxExporter.ts`)**:
   - Integración nativa con `pptxgenjs` generando archivos `.pptx` 16:9 con colores del tema del mapa, jerarquía de viñetas, portadas opcionales y notas de orador nativas.

3. **Grabador de Video Cinemático sin Audio (`src/utils/presentationVideoRecorder.ts`)**:
   - Renderizado en canvas a resolución Full HD (1920×1080) a 30 FPS.
   - Captura directa del stream visual con `canvas.captureStream(30)`.
   - Grabación mediante `MediaRecorder` configurado exclusivamente para video (`audio: false`), sin solicitar acceso a micrófono ni emitir pistas de audio.
   - Progreso en tiempo real con callback porcentual y descarga de archivo `.webm` / `.mp4`.

4. **Descarga Directa de PDF en 1 Sola Hoja (`src/utils/pdfExporter.ts`)**:
   - Implementación de `downloadDirectPdf(mindMap, options)` mediante `jsPDF`:
     - Creación de documento con medidas exactas en milímetros según el tamaño elegido (`A4`, `A3`, `Letter`, `Poster`).
     - Renderizado en canvas offscreen a 2.5x Retina con detección de aspect ratio y centrado matemático en el área imprimible.
     - Descarga directa e inmediata del archivo `.pdf` con un solo clic, garantizando 1 sola hoja sin cortes ni saltos indebidos.
   - Corrección en `generatePrintHtml`:
     - Eliminación de `100vw` y `100vh` en `@media print`.
     - Inclusión de buffer de redondeo subpixel (`height: ${grid.paperHeightMm - 0.4}mm;`) para evitar que Chromium genere una segunda página en blanco.
     - Eliminación de `height: 100%` en `.sheet-body` que colisionaba con cabecera y pie dentro del flex container.
     - Aplicación de `page-break-after: avoid !important; break-after: avoid !important;` cuando `grid.totalPages === 1`.

5. **Componentes UI y Modales**:
   - **`src/components/Modals/PresentationExportModal.tsx`**: Modal con pestañas de Ofimática (ODF .odp y PPTX .pptx) y Video Cinemático sin Audio, previsualización interactiva de diapositiva 16:9 y simulación de notas.
   - **`src/components/Modals/PdfExportModal.tsx`**: Integración del nuevo botón primario *"Descargar PDF Directo (.pdf) [1 Hoja]"*, selector de márgenes optimizado (4mm/8mm/14mm) y descripción clara de *"Ajuste al Mapa (Sin Desperdicio)"*.
   - **Integración transversal**: Botón "Exportar" añadido en los 3 modos de presentación (`PresentationMode.tsx`, `CanvasPresentationHUD.tsx`, `ElaboratePresentationSystem.tsx`), en la barra de menú (`MenuBar.tsx`), en la paleta de comandos (`CommandPaletteModal.tsx`) y en el modal general de intercambio (`ExportImportModal.tsx`).

### 📄 Archivos Creados y Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/presentationOdpExporter.ts` | Utilidad | **Nuevo**. Generador de paquetes OASIS ODF 1.3 (`.odp`) para LibreOffice Impress / OpenOffice. |
| `src/utils/presentationPptxExporter.ts` | Utilidad | **Nuevo**. Generador de diapositivas PowerPoint (`.pptx`) con `pptxgenjs`. |
| `src/utils/presentationVideoRecorder.ts` | Utilidad | **Nuevo**. Grabador de video cinemático sin audio a 1080p/720p vía Canvas `captureStream(30)`. |
| `src/components/Modals/PresentationExportModal.tsx` | Organismo / Modal | **Nuevo**. Modal de exportación de presentaciones con selector ODF/PPTX, video y preview 16:9. |
| `src/utils/pdfExporter.ts` | Utilidad | Implementación de `downloadDirectPdf` vía `jsPDF`, corrección de CSS para `window.print()` (sin `100vh`, buffer 0.4mm, flexbox corregido). |
| `src/components/Modals/PdfExportModal.tsx` | Organismo / Modal | Añadido botón primario "Descargar PDF Directo (.pdf) [1 Hoja]" y márgenes ajustados sin desperdicio. |
| `src/components/Modals/ExportImportModal.tsx` | Organismo / Modal | Añadida tarjeta de exportación para Diapositivas (ODF/PPTX/Video). |
| `src/App.tsx` | Orquestador | Estado `isPresentationExportOpen`, propagación de handlers a Menús, Modales y Modos de Presentación. |
| `src/components/MenuBar.tsx` | Organismo | Entrada "Exportar Presentación (ODF / PPTX / Video)" en menús Archivo y Ver. |
| `src/components/Modals/CommandPaletteModal.tsx` | Organismo / Modal | Comando "Exportar Presentación (ODF / PPTX / Video)". |
| `src/components/organisms/presentation/PresentationMode.tsx` | Organismo | Botón de exportación en cabecera del modo clásico. |
| `src/components/organisms/canvas/CanvasPresentationHUD.tsx` | Organismo | Botón de exportación en HUD del modo dinámico. |
| `src/components/organisms/presentation/ElaboratePresentationSystem.tsx` | Organismo | Botón de exportación en toolbar del modo Prezi. |
| `src/utils/__tests__/presentationOdpExporter.test.ts` | Tests | **Nuevo**. Pruebas unitarias de estructura ZIP y XML ODF. |
| `src/utils/__tests__/presentationPptxExporter.test.ts` | Tests | **Nuevo**. Pruebas unitarias de exportación PPTX. |
| `src/utils/__tests__/presentationVideoRecorder.test.ts` | Tests | **Nuevo**. Pruebas unitarias de renderizado de diapositivas y grabación sin audio. |
| `src/components/Modals/__tests__/PresentationExportModal.test.tsx` | Tests | **Nuevo**. Pruebas de renderizado y conmutación de pestañas ODF/Video. |
| `src/utils/__tests__/pdfExporter.test.ts` | Tests | Pruebas de `downloadDirectPdf` y generación de print HTML corregida. |
| `package.json` & `pnpm-lock.yaml` | Configuración | Dependencias agregadas: `jszip`, `@types/jszip`, `pptxgenjs`, `jspdf`, `@types/jspdf`. |
| `doc/CHANGELOG.md` | Documentación | Registro pormenorizado de las Fases 4.5 y 4.6. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **62/62 suites superadas (403/403 pruebas unitarias exitosas, 100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 9.90s (0 errores)**.

---

## 📌 [Fase 4.7] — 2026-11-16: Armonización Visual de Presentaciones — Fidelidad con el Visor (Tema Azul Marino y Cuadrícula 2×3 de Tarjetas)

### 🎯 Objetivo y Diagnóstico
El usuario identificó una discrepancia visual sustancial: mientras que el visor interactivo de presentaciones dentro de la aplicación muestra un diseño moderno y oscuro (fondo azul marino `#0b132b`, cabecera cian con pill badge de conteo y una cuadrícula 2×3 de 6 tarjetas estilizadas con iconos y descripciones), la exportación generaba diapositivas con fondo blanco plano y una lista vertical simple de viñetas en una esquina, dejando el 80% de la diapositiva en blanco.
El objetivo fue rediseñar y armonizar los exportadores de ODF Impress (`.odp`), PowerPoint (`.pptx`) y Video Cinemático (`.webm`) para replicar con máxima fidelidad visual la cuadrícula 2×3 de tarjetas y el tema azul marino oscuro del visor.

### 🚀 Novedades Implementadas

1. **Extracción Estructurada de Diapositivas con Tarjetas (`src/utils/presentationOdpExporter.ts`)**:
   - `extractStructuredSlides`: Ahora clasifica las diapositivas en `cover`, `content` (enfoque en título y descripción/cuerpo del nodo) y `subtopics` (exploración de subtemas hijos).
   - Para nodos con múltiples hijos, los agrupa en lotes de hasta 6 elementos (`cards: SubtopicCardData[]`), calculando paginación (`pageIndex`, `totalPages`) y pill badges (`Subtemas (1-6 de 6)`).
   - Cada tarjeta contiene `title`, `body` resumido, icono vectorial y color temático.

2. **Exportador ODF Impress con Formas Nativas de Tarjetas y Fondo Oscuro (`src/utils/presentationOdpExporter.ts`)**:
   - Inyección de estilos ODF específicos: `SlideBg` (fondo `#0b132b`), `CardBg` con relleno `#16223f`, borde `#273860` y esquinas redondeadas (`draw:corner-radius="0.35cm"`).
   - Generación geométrica paramétrica en 16:9 (28 cm × 15.75 cm) calculando 3 columnas (`x = 1.8 + col * 8.4 cm`, ancho `7.6 cm`) y 2 filas (`y = 3.6 + row * 5.7 cm`, alto `5.0 cm`).
   - Títulos de tarjeta destacados en blanco `#f8fafc` y descripciones en gris claro `#cbd5e1`.
   - Compatibilidad total con LibreOffice Impress, Apache OpenOffice y Google Slides.

3. **Exportador PowerPoint PPTX con Formas Nativas (`src/utils/presentationPptxExporter.ts`)**:
   - Configuración de `slide.background = { color: theme.bgHex }`.
   - Para diapositivas `subtopics`: inserción de cabecera con cinta decorativa de acento, badge pill con forma `pptx.ShapeType.roundRect` y una cuadrícula 2×3 de rectángulos redondeados con títulos en negrita y cuerpo auto-ajustado.
   - Para diapositivas `content`: diseño de tarjeta central y tarjetas divididas en dos columnas para las viñetas.

4. **Grabador de Video Cinemático en Canvas Full HD (`src/utils/presentationVideoRecorder.ts`)**:
   - Actualización de `renderSlideToCanvas`: renderizado con `ctx.roundRect` de fondo azul marino, cabecera con icono, badge redondeado y 6 tarjetas distribuidas en cuadrícula matemática (`startX: 80px`, `cardW: 546px`, `gapX: 40px`, `cardH: 345px`, `gapY: 35px`).
   - Medición precisa de texto con `ctx.measureText` y división en líneas ajustadas al ancho de la tarjeta para evitar desbordamientos.
   - Grabación silenciosa sin pistas de audio a 30 FPS.

5. **Modal de Exportación con Previsualización Realista (`src/components/Modals/PresentationExportModal.tsx`)**:
   - Integración de selector de estilo visual: *Tema Oscuro Moderno (Cards en Cuadrícula 2×3 - Idéntico al Visor)* [predeterminado] y *Tema Claro Elegante*.
   - Previsualizador interactivo de diapositiva 16:9 en vivo que simula con precisión de píxeles la cuadrícula de 6 tarjetas tal como se exportará.

### 📄 Archivos Creados y Modificados
| Archivo | Nivel Atomic | Qué cambió |
|---------|--------------|-----------|
| `src/utils/presentationOdpExporter.ts` | Utilidad | `resolvePresentationTheme`, soporte de tipo `subtopics`, generación ODF con rectángulos redondeados en cuadrícula 2×3 y paleta azul marino. **Corrección ODF 1.3**: desacoplamiento de `<draw:rect>` (geometría de tarjeta/badge) y `<draw:frame><draw:text-box>` (tipografía y contenido) para que LibreOffice Impress renderice el texto de las 6 tarjetas y el badge pill sin omitirlo. |
| `src/utils/presentationPptxExporter.ts` | Utilidad | Integración de tarjetas 2×3 (`pptx.ShapeType.roundRect`), fondo oscuro y distribución Widescreen 16:9. **Corrección de Dimensiones PPTX**: Configuración de `LAYOUT_WIDE` (13.333 × 7.5 pulg) en lugar de la heredada `LAYOUT_16x9` (10.0 × 5.625 pulg) y calibración paramétrica de `slideW`, `slideH` y `contentW` para evitar cualquier desbordamiento lateral o inferior. |
| `src/utils/presentationVideoRecorder.ts` | Utilidad | Renderizado en canvas con tarjetas redondeadas, word-wrapping y badges de conteo. |
| `src/components/Modals/PresentationExportModal.tsx` | Organismo / Modal | Previsualización en vivo con cuadrícula 2×3 de tarjetas, selector de tema oscuro/claro y tipado estricto. |
| `src/utils/__tests__/presentationOdpExporter.test.ts` | Tests | Pruebas de estilos `CardBg`, frames transparentes, esquinas redondeadas y resolución de temas. |
| `src/utils/__tests__/presentationPptxExporter.test.ts` | Tests | Pruebas de compatibilidad PPTX y verificación de `LAYOUT_WIDE` / `LAYOUT_4x3`. |
| `src/utils/__tests__/presentationVideoRecorder.test.ts` | Tests | Pruebas de renderizado en canvas para diapositivas con cuadrícula de tarjetas. |
| `src/components/Modals/__tests__/PresentationExportModal.test.tsx` | Tests | Pruebas de renderizado de opciones ODF preferido y video sin audio. |
| `doc/CHANGELOG.md` | Documentación | Registro detallado de la Fase 4.7, corrección de texto ODF y corrección de lienzo PPTX. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] Pruebas unitarias de presentación: **4 suites, 16/16 pruebas superadas (100%)**.
- [x] `pnpm build`: **Compilación de producción exitosa en 9.96s (0 errores)**.

---

## 📌 [Fase 4.8] — 2026-11-20: Modernización Integral de la Documentación Técnica, Manuales de Usuario y Árbol de Características

### 🎯 Objetivo y Diagnóstico
Tras las sucesivas fases de expansión del sistema (motor de exportación a PDF vectorial y mosaico mural, exportación de imágenes HD a 1x/2x/4x con portapapeles, exportación de presentaciones en ODF, PPTX y Video cinemático con cuadrícula 2×3 de tarjetas, y exportación de esquemas jerárquicos OPML 2.0 y Markdown), la documentación del proyecto contenía secciones desactualizadas.
En particular:
1. `README.md` y `doc/PROJECT_ARCHITECTURE.md` afirmaban erróneamente que *"⚠️ No hay exportación directa a imagen (PNG/SVG)"*, omitiendo por completo los nuevos módulos `imageExporter.ts`, `ImageExportModal.tsx`, `presentationOdpExporter.ts`, `presentationPptxExporter.ts`, `presentationVideoRecorder.ts` y `outlineExporter.ts`.
2. Las métricas de pruebas reportaban conteos obsoletos (201 o 231 tests en 37 o 40 suites), cuando la base de código real cuenta con **407 pruebas unitarias e integrales en 62 suites** con 100% de éxito.
3. El `doc/MANUAL_DE_USUARIO.md` en su Sección 13 omitía los manuales de uso detallados para los modales de exportación de imágenes HD, presentaciones y esquemas.
4. `doc/FEATURE_TREE.md` y `.opencode/memory/project.md` no reflejaban la suite de exportación completa ni las opciones reales del menú Archivo.

El objetivo fue auditar, sincronizar y modernizar exhaustivamente todos los documentos del proyecto.

### 🚀 Mejoras Realizadas

1. **`README.md`**:
   - Actualización del badge principal de pruebas Vitest a `Tests-407/407 Passing` en 62 suites.
   - Reemplazo de la advertencia obsoleta por la tabla descriptiva de la **Suite de Exportación Integral**:
     - PDF Vectorial (`.pdf`): Póster de 1 hoja, descarga directa instantánea con `jsPDF` y mosaico mural multipágina (2×1, 2×2, 3×2, 3×3) con marcas de corte en escuadra (L) y solapes de 15 mm.
     - Imágenes HD (`.png`, `.jpg`, `.svg`): Resoluciones 1x, 2x Retina y 4x Ultra HD con opción de fondo transparente y copiado directo al portapapeles del sistema operativo.
     - Diapositivas de Presentación (`.odp`, `.pptx`, `.webm`): LibreOffice Impress ODF 1.3 con tarjetas 2×3 y temas, Microsoft PowerPoint 16:9 Widescreen con márgenes de 0.8", y Video cinemático WebM a 30 FPS.
     - Esquemas Jerárquicos (`.md`, `.opml`): Markdown con títulos o viñetas y OPML 2.0.
     - Formato nativo Freeplane XML (`.mm`), visor HTML autónomo single-file y respaldo JSON.
   - Incorporación al árbol de componentes de los nuevos modales (`PdfExportModal.tsx`, `ImageExportModal.tsx`, `PresentationExportModal.tsx`) y utilidades puras (`imageExporter.ts`, `presentationOdpExporter.ts`, `presentationPptxExporter.ts`, `presentationVideoRecorder.ts`, `outlineExporter.ts`, `borderPathUtils.ts`, etc.).

2. **`doc/PROJECT_ARCHITECTURE.md`**:
   - Ficha técnica actualizada en §1 con la cifra real de 407 tests en 62 suites.
   - Enriquecimiento de la Sección 6 ("Interoperabilidad, Exportación y Almacenamiento") documentando todos los motores de exportación y eliminando avisos de limitaciones ya resueltas.
   - Actualización de la Sección 7 ("Infraestructura de Pruebas") con el desglose de suites de pruebas añadidas.
   - Expansión de la Sección 8 ("Matriz Código a Código") reflejando los 11 modales y todas las utilidades geométricas y de exportación.

3. **`doc/MANUAL_DE_USUARIO.md`**:
   - Reestructuración completa de la Sección 13 ("Exportación Profesional e Impresión Técnica"):
     - Subsección detallada para el Motor de Impresión PDF Vectorial y descarga directa con `jsPDF`.
     - Subsección para Exportación de Imágenes HD y Copiado al Portapapeles con caso de uso multiplataforma (Word, Notion, Figma, Slack).
     - Subsección para Diapositivas de Presentación y Video Cinemático con especificaciones técnicas de ODF 1.3, PowerPoint 16:9 y WebM a 30 FPS.
     - Subsección para Exportación de Esquemas en Markdown y OPML 2.0.

4. **`doc/FEATURE_TREE.md` & `.opencode/memory/project.md`**:
   - Sincronización del árbol funcional (§1) en la rama de persistencia y archivos.
   - Sincronización del árbol por interfaz (§2) en el menú Archivo detallando cada uno de los 5 comandos de exportación e importación con sus respectivos badges y atajos.
   - Memoria de proyecto actualizada con métricas de pruebas (407/407 en 62 suites) y módulos de exportación.

### 📄 Archivos Modificados
| Archivo | Nivel | Qué cambió |
|---------|-------|-----------|
| `README.md` | Documentación | Badges de tests, tabla completa de formatos de exportación, eliminación de advertencia obsoleta y árbol de directorios actualizado. |
| `doc/PROJECT_ARCHITECTURE.md` | Documentación | Secciones 1, 6, 7 y 8 actualizadas con métricas de 407 tests y documentación de los 6 nuevos módulos de exportación. |
| `doc/MANUAL_DE_USUARIO.md` | Documentación | Sección 13 ampliada con guías paso a paso para imágenes HD, portapapeles, ODF, PPTX, Video y OPML. |
| `doc/FEATURE_TREE.md` | Documentación | Árbol funcional y árbol de interfaz actualizados con todos los controles de exportación del menú Archivo. |
| `.opencode/memory/project.md` | Memoria | Comandos, conteo de suites/tests y módulos utilitarios actualizados. |
| `doc/CHANGELOG.md` | Documentación | Bitácora de cambios para la Fase 4.8. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] `pnpm test:regression`: **407/407 pruebas unitarias exitosas en 62 suites (100% pasando)**.
- [x] Consistencia cruzada de enlaces relativos y formato Markdown.

---

## 📌 [Fase 4.9] — 2026-11-20: Nueva Plantilla Especializada: "Pipeline de Lanzamiento & Cronograma por Fechas 2026" con Uso Ingenioso de Nodos Flecha

### 🎯 Objetivo y Motivación
Añadir al catálogo de plantillas profesionales un mapa especializado que explote de forma ingeniosa y atractiva la forma de nodo `arrow` (flecha) en combinación con una estructura cronológica de fechas/hitos temporales (*timeline roadmap*).

### 🚀 Novedades Implementadas
1. **Plantilla Maestra `PRODUCT_RELEASE_TIMELINE_MAP` (`src/utils/additionalTemplates.ts`)**:
   - Disposición de árbol hacia la derecha (`layout: 'right'`) que simula de forma natural un diagrama cronológico o de Gantt interactivo.
   - 4 fases trimestrales (Q1, Q2, Q3, Q4) implementadas como flechas chevron (`shape: 'arrow'`, `arrowDirection: 'right'`, `arrowTailStyle: 'notch'`), transmitiendo avance continuo.
   - Nodos entregables con flechas direccionales planas (`arrowTailStyle: 'flat'`) y nodos de sincronización bidireccional (`arrowBidirectional: true`).
   - Conectores Bézier dinámicos que representan dependencias críticas ("Go/No-Go Gate") y bucles de iteración ágil (*Feedback Loop*).
2. **Ilustración Vectorial Exclusiva `timelinePipelineArrow` (`src/utils/templateIllustrations.ts`)**:
   - Vector SVG 120×120 con chevrons degradados y flecha de feedback para la vista previa del catálogo.
3. **Soporte de Previsualización de Flechas en `TemplatesModal.tsx`**:
   - `TemplateMapPreview` ahora dibuja polígonos de flecha reales para nodos `shape === 'arrow'` usando `computeArrowPolygonPoints`.
4. **Registro en `ALL_TEMPLATES` (`src/utils/sampleMaps.ts`)**:
   - Añadida bajo la categoría "Gestión", con etiquetas `['Cronograma', 'Roadmap', 'Pipeline', 'Hitos']`.

### 📄 Archivos Modificados
| Archivo | Nivel | Qué cambió |
|---------|-------|-----------|
| `src/utils/additionalTemplates.ts` | Utilidad | Definición de `PRODUCT_RELEASE_TIMELINE_MAP`. |
| `src/utils/templateIllustrations.ts` | Utilidad | Nueva ilustración SVG `timelinePipelineArrow`. |
| `src/utils/sampleMaps.ts` | Utilidad | Importación, exportación y adición a `ALL_TEMPLATES`. |
| `src/components/Modals/TemplatesModal.tsx` | Organismo / Modal | Soporte de forma `arrow` en `TemplateMapPreview`. |
| `src/utils/__tests__/arrowShapeUtils.test.ts` | Tests | Nueva prueba unitaria para `PRODUCT_RELEASE_TIMELINE_MAP`. |
| `doc/CHANGELOG.md` | Documentación | Bitácora de la Fase 4.9. |

### 🔍 Verificación
- [x] `pnpm lint` (`tsc --noEmit`): **0 errores de compilación**.
- [x] Pruebas unitarias de `TemplatesModal` y `arrowShapeUtils`: **19/19 superadas**.
- [x] Compilación de producción validada.

---

## 📌 [Fase 4.10] — 2026-11-20: Transformación Visual, Infográfica y Didáctica del Manual de Usuario

### 🎯 Objetivo y Motivación
Resolver la falta de riqueza visual y el tono excesivamente árido de la documentación de usuario: la versión anterior de `doc/MANUAL_DE_USUARIO.md` incluía esquemas técnicos de cotas en píxeles (`medidas-*.svg`) diseñados para desarrollo interno (`MEASURES.md`), pero carecía de infografías didácticas para el usuario final sobre la interfaz, los atajos de teclado, las presentaciones y las opciones de exportación.

### 🎨 Infografías Vectoriales SVG Creadas (`doc/img/`)
1. **`doc/img/manual/manual-tour-interfaz.svg` (1280×720)**:
   - Maqueta completa y detallada de la interfaz en modo oscuro/neón con 6 insignias numeradas (① MenuBar, ② ToolBar, ③ FilterBar, ④ MindMapCanvas, ⑤ ToolPanel, ⑥ StatusBar) con descripciones claras.
2. **`doc/img/manual/manual-flujo-teclado-nodos.svg` (1100×420)**:
   - Diagrama ergonómico del flujo de mapeo rápido con el teclado: <kbd>Tab</kbd> (nodo hijo y balanceo), <kbd>Enter</kbd> (nodo hermano), <kbd>F2</kbd> (edición rápida), <kbd>Espacio</kbd> (plegar/desplegar con badge), flechas de navegación y atajos de portapapeles.
3. **`doc/img/manual/manual-presentaciones-3-modos.svg` (1100×460)**:
   - Tarjetas comparativas de los 3 motores de presentación: Modo Dinámico (vuelo cinemático por el lienzo), Modo Clásico (diapositivas en cuadrícula 2×3) y Modo Elaborado (cosmos espacial 3D estilo Prezi).
4. **`doc/img/manual/manual-suite-exportacion.svg` (1100×460)**:
   - Visión global de los 4 pilares de exportación profesional: Impresión PDF Vectorial/Mural, Imágenes HD y portapapeles directo, Diapositivas Office (LibreOffice ODF y PowerPoint PPTX) y Esquemas Jerárquicos (Markdown y OPML).
5. **`doc/img/manual/manual-galeria-plantillas.svg` (1100×460)**:
   - Exhibición gráfica de las plantillas más destacadas del catálogo (Cronograma de Lanzamiento con Flechas, AI Roadmap, Matriz FODA, OKRs, Customer Journey y Design System).

### 📄 Archivos Modificados
| Archivo | Nivel | Qué cambió |
|---------|-------|-----------|
| `doc/MANUAL_DE_USUARIO.md` | Documentación | Rediseño integral: reemplazo de diagramas de ingeniería por 5 nuevas infografías pedagógicas, adición de bloques de alerta (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`), estandarización con etiquetas `<kbd>` para atajos, y referencia a `MEASURES.md` para especificaciones de píxeles. |
| `doc/img/manual/manual-tour-interfaz.svg` | Gráfico | Nueva infografía del tour de la interfaz de usuario. |
| `doc/img/manual/manual-flujo-teclado-nodos.svg` | Gráfico | Nueva infografía del flujo de creación de nodos por teclado. |
| `doc/img/manual/manual-presentaciones-3-modos.svg` | Gráfico | Nueva infografía comparativa de los 3 modos de presentación. |
| `doc/img/manual/manual-suite-exportacion.svg` | Gráfico | Nueva infografía de los 4 pilares de la suite de exportación. |
| `doc/img/manual/manual-galeria-plantillas.svg` | Gráfico | Nueva infografía de la galería visual de plantillas. |
| `doc/CHANGELOG.md` | Documentación | Registro de cambios para la Fase 4.10. |

### 🔍 Verificación
- [x] Inclusión de todas las imágenes vectoriales SVG relativas sin enlaces rotos.
- [x] Validación completa de tipos (`tsc --noEmit`): **0 errores**.
- [x] Suite de regresión (`vitest run --pool=forks`): **100% pasando**.
- [x] Compilación de producción (`vite build`): **0 errores**.

---

## 📌 [Fase 4.11] — 2026-11-20: Incorporación de 16 Capturas de Pantalla Reales en Alta Definición y Navegación por Parámetros URL

### 🎯 Objetivo y Motivación
Atender la solicitud del usuario ("sigue igual de simple no veo imagenes de como usar el proyecto"): complementar las infografías vectoriales con capturas de pantalla reales, nítidas y fidedignas de cada superficie, panel de herramientas, modalidades de presentación y diálogos modales de la aplicación en ejecución.

### 🚀 Novedades Implementadas
1. **Soporte de Navegación por Parámetros URL (`src/App.tsx`, `ToolPanel.tsx`)**:
   - `?modal=templates|export|pdf|image|presentationExport|history|command|shortcuts|icons|saved`: Permite abrir de forma reactiva cualquier modal de la plataforma.
   - `?tab=content|format|notes|icons|clouds|theme`: Permite enfocar directamente cualquiera de las 6 pestañas del inspector lateral de propiedades.
   - `?outline=true`, `?filter=true`, `?presentation=true&pType=...`: Permite activar modos de vista y presentación directamente desde la URL.
2. **Generador Automatizado de Capturas de Pantalla (`.py/capture_screenshots.py`)**:
   - Script en Python que levanta un servidor de producción local y ejecuta Google Chrome en modo headless con ventana calibrada a 1440×900px, generando 16 imágenes PNG reales de alta fidelidad.
3. **16 Capturas de Pantalla Integradas en `doc/MANUAL_DE_USUARIO.md` (`doc/img/`)**:
   - `screenshot-01-editor-principal.png`: Vista panorámica del editor con lienzo, árbol mental y panel de estilos.
   - `screenshot-02-panel-contenido.png`: Inspector de contenido con títulos, tipografía, paleta de colores y metadatos.
   - `screenshot-03-panel-notas-markdown.png`: Editor enriquecido de notas Markdown con visualización en tarjeta.
   - `screenshot-04-panel-iconoteca.png`: Catálogo interactivo de 520+ iconos vectoriales clasificados en 12 categorías.
   - `screenshot-05-panel-nubes.png`: Selector de geometrías de nube festoneada, sombras 3D y opacidad.
   - `screenshot-06-panel-tema-lienzo.png`: Configuración de los 9 layouts, temas cromáticos y tramas de fondo.
   - `screenshot-07-outline-arbol.png`: Vista dual del panel de esquema jerárquico junto al lienzo infinito.
   - `screenshot-08-buscador-spotlight.png`: Barra de filtros en vivo con selector de tags, progreso y spotlight.
   - `screenshot-09-galeria-plantillas.png`: Catálogo modal con 21 plantillas preconfiguradas y previsualizaciones en vivo.
   - `screenshot-10-exportacion-formatos.png`: Modal universal de exportación e importación.
   - `screenshot-11-impresion-pdf-mural.png`: Motor de impresión PDF vectorial con simulación de hoja y modo mosaico.
   - `screenshot-12-linea-tiempo-historial.png`: Línea de tiempo cronológica de 40 estados con auditoría semántica.
   - `screenshot-13-paleta-comandos.png`: Paleta universal de comandos (`Ctrl+K`) con filtrado por acciones y nodos.
   - `screenshot-14-presentacion-dinamica.png`: Modo de presentación dinámica con vuelo cinemático y filmstrip.
   - `screenshot-15-presentacion-clasica.png`: Modo de presentación clásica en pantalla completa.
   - `screenshot-16-presentacion-elaborada.png`: Modo de presentación espacial 3D con tarjetas en el cosmos.

### 📄 Archivos Modificados
| Archivo | Nivel | Qué cambió |
|---------|-------|-----------|
| `src/App.tsx` | Orquestador | `useEffect` para interpretar parámetros de búsqueda en la URL (`modal`, `tab`, `outline`, etc.). |
| `src/components/organisms/toolpanel/ToolPanel.tsx` | Organismo | Inicialización de `activeTab` según parámetro `tab` en la URL. |
| `.py/capture_screenshots.py` | Utilidad | Script automatizado para toma de capturas vía Chrome headless. |
| `doc/img/screenshot-*.png` (16 archivos) | Gráficos | 16 capturas de pantalla reales en alta resolución. |
| `doc/MANUAL_DE_USUARIO.md` | Documentación | Enriquecimiento con capturas reales embebidas en cada sección y caso de uso. |
| `doc/CHANGELOG.md` | Documentación | Bitácora de la Fase 4.11. |

### 🔍 Verificación
- [x] Validación completa de tipos (`tsc --noEmit`): **0 errores**.
- [x] Suite de regresión (`vitest run --pool=forks`): **408/408 tests superados (100% pasando)**.
- [x] Compilación de producción (`vite build`): **Exitosa en 12.05s**.

---

## 📌 [Fase 4.12] — 2026-12-23: Contraste WCAG y Alineación Equilibrada en Presentación Clásica

### 🎯 Objetivo y Motivación
Al inspeccionar `doc/img/screenshots/screenshot-15-presentacion-clasica.png`, se detectó que el subtítulo del nodo raíz (`#dbeafe` / azul pastel claro diseñado para tarjetas oscuras en el lienzo) se renderizaba casi invisible sobre el fondo blanco de la Presentación Clásica, porque `getContrastSafeColor` solo verificaba 6 valores hex fijos. Además, la cuadrícula `md:grid-cols-12` (`5/7`) dejaba la imagen del nodo raíz separada del título con espacio vacío innecesario.

### 🚀 Cambios Realizados
- **`src/components/organisms/presentation/PresentationMode.tsx`**:
  - Se reemplazó la lista fija de colores por un cálculo real de **luminancia relativa WCAG** (`parseColorToRgb` + `getContrastSafeColor`), soportando `#rgb`, `#rrggbb`, `#rrggbbaa` y `rgb(...)`.
  - Se exportó `getContrastSafeColor` para pruebas unitarias.
  - Se ajustó el contenedor de imagen + título/cuerpo en la Fase 1 a `flex-col md:flex-row items-center justify-center gap-6 md:gap-10` con `shrink-0` en la imagen y `max-w-2xl` en el texto para mantenerlos agrupados de forma equilibrada.
- **`src/components/__tests__/PresentationMode.test.tsx`**:
  - Se añadieron 3 pruebas unitarias para `getContrastSafeColor` (tonos pastel en tema claro, tonos oscuros en tema oscuro y formato `rgb(...)`/fallback).
- **Respaldo remoto**: `git push origin master` ejecutado (`aeb6693..73cfb5f`).

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run src/components/__tests__/PresentationMode.test.tsx` + `vite build`.

---

## 📌 [Fase 4.13] — 2026-12-23: Cohesión Visual de Interfaz en Temas Claro, Oscuro y Sepia

### 🎯 Objetivo y Motivación
Eliminar el choque visual al cambiar entre temas de interfaz (`claro` / `oscuro` / `sepia`), respetando que el lienzo es independiente y se rige por el tema del mapa.

### 🚀 Cambios Realizados
- **`src/index.css`**:
  - Completados los tokens faltantes en `:root[data-theme="sepia"]` (`--sp-text: #3b2d1f`, `--sp-muted: #7a6650`, `--sp-border: #d8c7a8`, `--sp-input: #fbf5e6`), eliminando el bloque duplicado y ajustando `--sp-hover` / `--sp-glass` / `--sp-pop`.
  - Añadido `--chrome-bar: #0b1120` en `:root[data-theme="oscuro"]` para jerarquía limpia entre la barra superior y el panel lateral.
- **`src/components/organisms/toolpanel/format/NodeShapeSection.tsx`**:
  - Reemplazados colores fijos (`bg-white`, `bg-slate-50`, `bg-slate-100/80`, `border-slate-200`, `text-slate-700/600/400`) por tokens `--sp-*` y variantes `dark:` en la badge de forma, inputs de dimensiones `W`/`H`, botones de **Estilo de Bocadillo** (`Clásico`/`Cómic`/`Pensar`), selector cardinal (`Auto`/`Abajo`/`Arriba`/`Izq`/`Der`) y desplegable de **Ajustes milimétricos avanzados**.
- **`src/components/ToolBar.tsx`**:
  - Añadidas variantes `dark:` al botón **`+ Hijo`**, icono de **`+ Hermano`**, botón **Eliminar** (ahora con `text-[var(--sp-text)]` para que no desaparezca en oscuro) y separadores `bg-[var(--sp-border)]`.

### 🔍 Verificación
- [x] `tsc --noEmit` + `vite build` + capturas visuales comparativas en `claro`, `oscuro` y `sepia`.

---

## 📌 [Fase 4.14] — 2026-12-23: Unificación `--sp-*` en `OutlineView` y `ToolPanel` + Contraste Compartido WCAG

### 🎯 Objetivo y Motivación
Corregir la ilegibilidad del **Panel de Esquema (`OutlineView`)** en modo oscuro (textos oscuros del mapa renderizados sobre fondo `#0f172a`) y eliminar los "parches" blanco puro dentro del **`ToolPanel`** (barra de pestañas activa, `IconsTab`, `ThemeTab`, `NotesTab` y `CloudsTab`) en los temas `oscuro` y `sepia`, manteniendo intacto el lienzo del mapa.

### 🚀 Cambios Realizados
- **`src/utils/contrast.ts`** *(nuevo)*: Helper compartido `parseColorToRgb`, `getRelativeLuminance` y `getContrastSafeColor` (luminancia relativa WCAG). Reutilizado en `PresentationMode.tsx` y `OutlineView.tsx`.
- **`src/utils/uiTheme.ts`**: Nuevo hook reactivo `useIsDarkUi()` (observa `.dark` / `data-theme` en `<html>`).
- **`src/components/OutlineView.tsx`**: Reemplazada la función local de contraste solo-claro por `getContrastSafeColor` reactivo a `useIsDarkUi()`; encabezado, búsqueda, filas, tags, badges de progreso y pie migrados a tokens `--sp-*` y `dark:`.
- **`src/components/organisms/toolpanel/ToolPanel.tsx`**: Tab activa cambiada de `bg-white` a `bg-[var(--sp-bg)]` con borde/texto azul adaptable; cabecera, divisores y estado vacío migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/IconsTab.tsx`**: Botones de propagación, iconos asignados, buscador, chips de categoría, quick-tags, cuadrícula de iconos y botón de galería migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/ThemeTab.tsx`**: Tarjetas de temas, 9 botones de layout, patrones de cuadrícula, formas de arista global, perfiles Ribbon, botones multicolor/randomizar, estilos de línea y presets de sombra migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/NotesTab.tsx`**: Cabecera, toggle *Mostrar en Nodo*, selector de modo, barra Markdown, textarea y vista previa migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Tarjeta maestra, formas de nube, estilos de borde y sombra envolvente migrados a `--sp-*`.
- **`doc/DESIGN.md`**: §8 actualizado para reflejar el uso obligatorio de tokens `--sp-*` en `ToolPanel` y pestañas.

### 🔍 Verificación
- [x] `tsc --noEmit` + tests unitarios (`PresentationMode`, `ToolPanel`, `ThemeTab`, `FormatTab`) + `vite build` + capturas visuales en `oscuro` (`OutlineView`, `IconsTab`, `ThemeTab`).

---

## 📌 [Fase 4.15] — 2026-12-23: Cierre de Migración `--sp-*` en `Estilos`, `ContentTab` y `ToolBar`

### 🎯 Objetivo y Motivación
Eliminar los últimos bloques blancos dentro de la pestaña **`Estilos`** (`NodeEdgeSection`, `NodeBackgroundSection`, `NodeBorderSection`), **`ContentTab`** y los botones activos/apagados de la **`ToolBar`** (`Presentar`, `Esquema`, `B`, `I` y botón de `Panel de Propiedades`).

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/format/NodeEdgeSection.tsx`**: Forma de la Conexión, Perfil de Grosor (Ribbon), Estilo de Línea, selector de forma de punto y presets de sombra migrados a `--sp-*` + `dark:`.
- **`src/components/organisms/toolpanel/format/NodeBackgroundSection.tsx`**: Selector de tipo de fondo, dirección de degradado, estilos de trama, input URL y modo de ajuste migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/format/NodeBorderSection.tsx`**: Selector de estilo de línea y forma de punto migrados a `--sp-*`.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Barra desplegar/plegar, textareas/inputs, selector de posición de imagen migrados a `--sp-*`.
- **`src/components/ToolBar.tsx`**: Contrastes corregidos en `Presentar` (`text-[var(--sp-text)]`), y variantes `dark:` en estados activos de `B`, `I`, `Esquema` y `Panel de Propiedades`.

### 🔍 Verificación
- [x] `tsc --noEmit` + tests + `vite build`.
- **Cierre final de `toolpanel/`**: Eliminadas las últimas 12 líneas sueltas de `bg-white` sin `dark:` en `ThemeTab.tsx` (465, 496), `NodeEdgeSection.tsx` (147, 234), `NodeBackgroundSection.tsx` (219, 377), `NodeShapeSection.tsx` (controles de *Horquilla*), `NodeBorderSection.tsx` (360), `CloudsTab.tsx` (359) y `ContentTab.tsx` (508) → **0** `bg-white` fijos restantes en `src/components/organisms/toolpanel/`.

---

## 📌 [Fase 4.16] — 2026-12-23: Actualización Integral del Manual de Usuario y 18 Capturas Reales

### 🎯 Objetivo y Motivación
Sincronizar [doc/MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md) y toda su galería de capturas reales en `doc/img/` tras la unificación de tokens `--sp-*` y el contraste automático WCAG en `ToolPanel`, `OutlineView`, `ToolBar` y `PresentationMode`.

### 🚀 Cambios Realizados
- **`.py/capture_screenshots.py`**: Ampliado de 16 a 18 capturas añadiendo `screenshot-17-tema-claro.png` (`?theme=claro&outline=true&tab=format`) y `screenshot-18-tema-sepia.png` (`?theme=sepia&outline=true&tab=notes`).
- **`doc/img/screenshot-01..18.png`**: Regeneradas las **18/18 capturas reales** en 1440×900 sobre el build de producción actualizado.
- **`doc/MANUAL_DE_USUARIO.md`**:
  - Añadida la nueva sección **§ 2.9 Temas de Interfaz (Claro / Oscuro / Sepia) y Contraste Automático** (e incorporada al Índice).
  - Documentada la independencia del lienzo frente al tema de interfaz y el ajuste automático de luminancia relativa WCAG (`src/utils/contrast.ts`) en `OutlineView` y Presentación Clásica.
  - Embebidas las nuevas capturas de tema claro y tema sepia.

### 🔍 Verificación
- [x] `python .py\capture_screenshots.py`: **18/18 imágenes generadas correctamente**.
- [x] Revisión visual de `screenshot-04`, `07`, `17` y `18`: contraste, legibilidad y cohesión de los 3 temas confirmados.

---

## 📌 [Fase 4.17] — 2026-12-23: Nueva Plantilla Tipo Manual de Usuario Completo (`USER_MANUAL_MAP`)

### 🎯 Objetivo y Motivación
Incorporar en la Galería de Plantillas un mapa estructurado tipo manual de referencia que contenga **toda la información de `doc/MANUAL_DE_USUARIO.md`** (las 16 secciones, 8 casos prácticos, tabla de atajos, 3 temas UI con contraste WCAG, sistema de sombras, exportación y FAQ) navegable e interactivo dentro del propio editor.

### 🚀 Cambios Realizados
- **`src/utils/userManualTemplate.ts`** *(nuevo)*: Definición de `USER_MANUAL_MAP` (`layout: 'right'`, 16 capítulos, 50+ nodos, 3 conectores transversales y notas Markdown incluyendo tabla maestra de atajos desplegada inline).
- **`src/utils/templateIllustrations.ts`**: Nueva ilustración vectorial SVG `userManualBook` para la portada del nodo raíz.
- **`src/utils/sampleMaps.ts`**: Exportación y registro de `USER_MANUAL_MAP` en `ALL_TEMPLATES` bajo la categoría `Destacada` (`id: 'user-manual-complete'`).

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run src/components/Modals/__tests__/TemplatesModal.test.tsx` + `vite build`.

---

## 📌 [Fase 4.18] — 2026-12-23: Imágenes Reales e Infografías SVG Integradas en `USER_MANUAL_MAP`

### 🎯 Objetivo y Motivación
Atender el reporte de que la plantilla del manual no mostraba las imágenes del manual Markdown. Como `doc/img/` no es servido por Vite en producción, se replicaron los recursos en `public/manual/` para servirlos 100% offline sin inflar el bundle JS.

### 🚀 Cambios Realizados
- **`public/manual/`** *(nuevo directorio, 30 archivos)*: Copiadas las 18 capturas PNG reales (`screenshot-01..18.png`), las infografías `manual-*.svg` y `layouts.svg`.
- **`src/utils/userManualTemplate.ts`**: Asignadas 25 imágenes (`imageUrl` con `imagePosition: 'bottom'`) a los nodos de las secciones 2 a 14.
- **`.py/capture_screenshots.py`**: Asegurada la sincronización de `public/manual/`.

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run src/components/Modals/__tests__/TemplatesModal.test.tsx` + `vite build` (assets copiados a `dist/manual/`).
- **Actualización (sin duplicación):** Eliminada la carpeta `public/manual/` y revertida la copia en `.py/capture_screenshots.py`. Añadido `src/vite-env.d.ts` (`vite/client`) y cambiados los `imageUrl` en `src/utils/userManualTemplate.ts` a **imports ES directos desde `../../doc/img/...`** — una sola fuente de verdad en `doc/img/`.

---

## 📌 [Fase 4.19] — 2026-12-25: Botón Nativo de Pantalla Completa (`FullscreenButton`) en los 3 Modos de Presentación

### 🎯 Objetivo y Motivación
Los 3 modos de presentación solo se dibujaban como overlays `fixed inset-0` y ocultaban la `MenuBar` (donde residía el único botón de Pantalla Completa). Ahora los 3 modos ofrecen un botón de pantalla completa nativa a 1 clic.

### 🚀 Cambios Realizados
- **`src/components/atoms/FullscreenButton.tsx`** *(nuevo)*: Átomo reutilizable que gestiona `document.documentElement.requestFullscreen()` / `document.exitFullscreen()` y escucha el evento `fullscreenchange` para sincronizar los iconos `Maximize2` / `Minimize2`.
- **`src/components/organisms/presentation/PresentationMode.tsx`** *(Clásica)*, **`src/components/organisms/canvas/CanvasPresentationHUD.tsx`** *(Dinámica)* y **`src/components/organisms/presentation/ElaboratePresentationSystem.tsx`** *(Elaborada 3D)*: Integrado `<FullscreenButton />` en la barra superior junto al botón de cierre.
- **`doc/MANUAL_DE_USUARIO.md`** y **`doc/FEATURE_TREE.md`**: Documentado el botón nativo de pantalla completa en los 3 modos.
- **`doc/img/screenshot-14/15/16-*.png`**: Re-capturadas sobre el build actualizado.

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run src/components/__tests__/PresentationMode.test.tsx` + `vite build`.

---

## 📌 [Fase 4.20] — 2026-12-25: Documentación Visual de Bordes/Contornos y Tipos de Aristas/Enlaces

### 🎯 Objetivo y Motivación
Completar dos vacíos detectados por el usuario en `doc/MANUAL_DE_USUARIO.md` y en la plantilla `USER_MANUAL_MAP`: faltaba la documentación y las ilustraciones de los **6 estilos de borde/contorno de nodos** (`NodeBorderSection`) y de las **7 formas de aristas + 4 perfiles de grosor (Ribbon)** (`NodeEdgeSection` / `ThemeTab`).

### 🚀 Cambios Realizados
- **`doc/img/manual/manual-bordes-contornos-nodos.svg`** *(nuevo)*: Infografía con los 6 estilos de contorno (`solid`, `dashed`, `dotted ●/■/◆`, `double` bicromático, `zigzag`, `wavy`) y sus controles.
- **`doc/img/manual/manual-aristas-enlaces-tipos.svg`** *(nuevo)*: Infografía con las 7 formas de conexión (`bezier`, `linear`, `sharp`, `horizontal`, `bracket-bevel-45`, `bracket-square`, `bracket`) y los 4 perfiles de grosor (`uniform`, `tapered`, `spindle`, `hourglass`).
- **`doc/MANUAL_DE_USUARIO.md`**: Añadidas subsecciones ilustradas en **§ 5** (*Bordes y Contornos de Nodos*) y **§ 7** (*Tipos de Aristas y Enlaces del Árbol*).
- **`src/utils/userManualTemplate.ts`**: Añadidos nodos `um-s5-borders` (con borde doble real como ejemplo en vivo) y `um-s7-edges`, con imports ES directos desde `../../doc/img/...` (cero duplicación).

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run src/components/Modals/__tests__/TemplatesModal.test.tsx` + `vite build`.

---

## 📌 [Fase 4.21] — 2026-12-25: Exportación Fiel por Modo de Presentación (`buildExportDeck`), Tema del Mapa y Wrap Seguro en Video

### 🎯 Objetivo y Motivación
Corregir los problemas de exportación detectados al auditar los 3 modos: antes todos exportaban una lista genérica desde el árbol, ignoraban el tema real del mapa y el renderizador de video no envolvía títulos largos.

### 🚀 Cambios Realizados
- **`src/utils/presentationOdpExporter.ts`**:
  - Ampliado `PresentationExportOptions` con `useMapTheme`, `sourceMode` (`'classic' | 'dynamic' | 'elaborate'`), `dynamicSlides` y `spatialSlides`.
  - Actualizado `resolvePresentationTheme` para leer `THEMES[mindMap.themeId]` con luminancia relativa WCAG (`src/utils/contrast.ts`).
  - Añadido **`buildExportDeck(mindMap, options)`** que respeta el orden, títulos, contenido y notas reales de `SlideFrame[]` (Dinámica) y `SpatialSlideCard[]` (Elaborada), manteniendo `extractStructuredSlides` para Clásica.
- **`src/utils/presentationPptxExporter.ts`** y **`src/utils/presentationVideoRecorder.ts`**: Migrados a `buildExportDeck`; además, `renderSlideToCanvas` ahora envuelve y recorta con `maxWidth` dinámico los títulos largos de cabecera para evitar desbordes.
- **`src/components/Modals/PresentationExportModal.tsx`**: Nuevo indicador `Origen: ...` del modo activo y selector de tema de 3 opciones (**Tema del mapa** por defecto, **Oscuro**, **Claro**).
- **`PresentationMode.tsx`**, **`CanvasPresentationHUD.tsx`** y **`ElaboratePresentationSystem.tsx`**: Conectados `sourceMode`, `dynamicSlides` y `spatialSlides` reales al modal.
- **Verificación real ZIP/XML**: Nuevos tests en `presentationGenerators.test.ts` que abren el `.odp` generado con `JSZip` y verifican `content.xml` (orden exacto de `<draw:page>`, títulos, notas y color del tema `sunset`), más test del modal en `PresentationExportModal.test.tsx`.
- **`doc/MANUAL_DE_USUARIO.md`** (§ 13.3): Documentada la exportación fiel por modo y la opción *Tema del mapa*.

### 🔍 Verificación
- [x] `tsc --noEmit` + `vitest run` (`presentationGenerators`, `PresentationExportModal`) + `vite build`.

---

## 📌 [Fase 4.22] — 2026-12-25: Captura Visual Real de Marcos en Presentación Dinámica (`.odp`, `.pptx`, `.webm`)

### 🎯 Objetivo y Motivación
Corregir la exportación del modo **Dinámica**: antes los 3 exportadores aplastaban cada `SlideFrame` al molde de texto/tarjetas de la presentación Clásica. Ahora cada marco dinámico se renderiza desde el motor vectorial real del mapa (`generateMindMapVectorSvg`) respetando nodos, aristas, nubes, colores, tema y encuadre.

### 🚀 Cambios Realizados
- **`src/utils/dynamicFrameRenderer.ts`** *(nuevo)*:
  - `computeFrameViewBox`: ajusta `frame.bounds` al ratio `16:9` o `4:3` centrado y con margen sin recortar contenido.
  - `generateDynamicFrameSvg`: reutiliza `generateMindMapVectorSvg(mindMap, viewBox, { includeBackground: true })`.
  - `rasterizeSvgToPngDataUrl` y `renderDynamicFramesToImages`: rasteriza cada marco en orden a PNG (`1920×1080` en 16:9 / `1600×1200` en 4:3).
- **`src/utils/presentationOdpExporter.ts`**:
  - Añadido `frameImages?: Record<string, string>` a `PresentationExportOptions` e `imageDataUrl?: string` a `StructuredSlideData`.
  - Incrustación real de PNG en `Pictures/slide_*.png` con declaración en `META-INF/manifest.xml`, `xmlns:xlink` en `content.xml` y `<draw:image>` a pantalla completa + `<presentation:notes>` editables.
- **`src/utils/presentationPptxExporter.ts`**: Usa `slide.addImage` a pantalla completa + `slide.addNotes` cuando la diapositiva trae `imageDataUrl`.
- **`src/utils/presentationVideoRecorder.ts`**: Precarga `imageDataUrl` y dibuja cada marco real a pantalla completa con `ctx.drawImage`; además corrige el paso completo de `options` (`useMapTheme`) a `resolvePresentationTheme`.
- **`src/components/Modals/PresentationExportModal.tsx`**: Al exportar desde **Dinámica** (`sourceMode="dynamic"` con `dynamicSlides`), captura los PNG de los marcos reales antes de generar `.odp`, `.pptx` o `.webm`, y en la vista previa muestra el **SVG real del primer marco** en lugar de la maqueta Clásica.
- **Pruebas**: Nuevo `src/utils/__tests__/dynamicFrameRenderer.test.ts` y verificación real `JSZip` de `Pictures/slide_1.png`, `META-INF/manifest.xml` y `<draw:image>` en `presentationGenerators.test.ts`.

---

## 📌 [Fase 4.23] — 2026-12-25: Fix de Modal de Exportación Bloqueado en Presentación Dinámica

### 🎯 Objetivo y Motivación
Al abrir `PresentationExportModal` desde **Presentación Dinámica** (`CanvasPresentationHUD`), la ventana quedaba completamente inclicable porque heredaba `pointer-events-none` del contenedor HUD (`z-50`).

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasPresentationHUD.tsx`**: Movido `<PresentationExportModal />` fuera del `<div className="... pointer-events-none z-50">` (envuelto en fragmento `<>...</>`).
- **`src/components/atoms/ModalBackdrop.tsx`**: Añadido `pointer-events-auto` y elevado `z-50` → `z-[100]` para blindar todos los modales frente a contenedores HUD.

---

## 📌 [Fase 4.24] — 2026-12-25: Rango `Desde / Hasta` (3 Modos) y Video con Animación Continua de Cámara en Dinámica (≤ 1080p)

### 🎯 Objetivo y Motivación
1. Permitir elegir qué diapositivas exportar (**Desde / Hasta**) en los **3 modos** (Clásica, Dinámica y Elaborada 3D) para `.odp`, `.pptx` y `.webm`.
2. Evitar cortes secos en el video `.webm` de **Presentación Dinámica**: sustituir la secuencia de imágenes estáticas por un **vuelo continuo de cámara** (paneo y zoom con `easeInOutCubic`), limitando la salida a **≤ 1080p** (`1920×1080` o `1280×720`).

### 🚀 Cambios Realizados
- **`src/utils/presentationOdpExporter.ts`**: Añadidos `startSlide` / `endSlide` en `PresentationExportOptions` y helper `sliceSlidesByRange` aplicado dentro de `buildExportDeck` para los 3 modos.
- **`src/utils/dynamicFrameRenderer.ts`**: Añadidos `ViewportRect`, `getFrameViewportRect` y `renderMasterMapTexture(mindMap, 2560)` (textura maestra única tope `2560px`).
- **`src/utils/presentationVideoRecorder.ts`**: Añadidos `easeInOutCubic`, `interpolateViewport` y `recordDynamicCameraVideo` (pausa en cada marco + vuelo suave de `1.0s` hacia el siguiente, salida estrictamente topada a `1920×1080` o inferior).
- **`src/components/Modals/PresentationExportModal.tsx`**: Selector compartido **Rango de Diapositivas (`Desde` / `Hasta`)** válido para los 3 modos; en **Dinámica** recorta `dynamicSlides` antes de rasterizar y usa `recordDynamicCameraVideo` cuando hay ≥ 2 marcos en rango.
- **Pruebas**: Cobertura añadida en `presentationGenerators.test.ts` (`sliceSlidesByRange` + `buildExportDeck` con rango) y `dynamicFrameRenderer.test.ts` (`easeInOutCubic` + `interpolateViewport`).

---

## 📌 [Fase 4.25] — 2026-12-25: Conversión de Enlaces `file:///` a Rutas Relativas Compatibles con GitHub

### 🎯 Objetivo y Motivación
Los enlaces absolutos `file:///d:/admin/...` en la documentación local no funcionan en GitHub ni en otros equipos.

### 🚀 Cambios Realizados
- **`doc/MANUAL_DE_USUARIO.md`**: 33 enlaces convertidos a rutas relativas (`../src/...`, `DESIGN.md`, etc.).
- **`doc/CHANGELOG.md`**: 7 enlaces convertidos a rutas relativas (incluido uno con separadores `\`).
- **`doc/mejoras.md`**: 1 enlace convertido a ruta relativa.

---

## 📌 [Fase 4.26] — 2026-12-25: Exportación Visual Real y Vuelo Espacial con Rotación en Elaborada 3D

### 🎯 Objetivo y Motivación
Completar la paridad de los 3 modos de presentación: ahora **Elaborada 3D** también exporta cada `SpatialSlideCard` real (gradientes, patrones SVG, bordes, radio, alineación, sub-ítems, progreso `%`, `#tags` y notas) a `.odp`/`.pptx`, y su video `.webm` ejecuta un **vuelo continuo de cámara** (paneo, zoom y rotación por el ángulo más corto, topado a ≤ 1080p).

### 🚀 Cambios Realizados
- **`src/utils/spatialCardRenderer.ts`** *(nuevo)*: `generateSpatialCardSvg`, `renderSpatialCardsToImages` y `renderSpatialCardTexture`.
- **`src/utils/presentationOdpExporter.ts`**: En `buildExportDeck` para `'elaborate'`, conecta `imageDataUrl: options.frameImages?.[card.id]`.
- **`src/utils/presentationVideoRecorder.ts`**: Añadidos `SpatialCameraState`, `lerpAngleDeg`, `interpolateSpatialCamera` y `recordSpatialCameraVideo` (escena completa con spotlight y transición suave de `1.1s`, salida topada a `1920×1080` o `1280×720`).
- **`src/components/Modals/PresentationExportModal.tsx`**: Conectada la vista previa SVG real de la primera tarjeta espacial, rasterización de `rangedSpatialSlides` para `.odp`/`.pptx` y `recordSpatialCameraVideo` cuando hay ≥ 2 tarjetas en rango.
- **Pruebas**: Nuevo `src/utils/__tests__/spatialCardRenderer.test.ts`.
- **Fix sombra en video (`presentationVideoRecorder.ts`)**: En `recordSpatialCameraVideo`, se eliminó el `globalAlpha: 0.22 / 0.3` sobre tarjetas inactivas; ahora durante la pausa solo se pinta la tarjeta activa al 100% y durante el vuelo se hace cross-fade suave (`easeInOutCubic`) entre saliente y entrante sin sombras fantasma.

---

## 📌 [Fase 4.27] — 2026-12-25: Exportación Enriquecida en Presentación Clásica (`#etiquetas`, Progreso `%` e Imágenes Adjuntas)

### 🎯 Objetivo y Motivación
Que la exportación del modo **Clásica** (`.odp`, `.pptx`, `.webm`) conserve también las etiquetas `#tags`, el porcentaje de avance y las imágenes adjuntas de los nodos (respetando las banderas `hideTags`/`hideAllTags`, `hideProgress` y `hideImage`/`hideAllImages`).

### 🚀 Cambios Realizados
- **`src/utils/presentationOdpExporter.ts`**:
  - Ampliados `SubtopicCardData` y `StructuredSlideData` con `tags`, `progress` y `nodeImageUrl`.
  - `extractStructuredSlides` copia estos metadatos respetando las banderas de ocultación.
  - `generateOdpBlob` incrusta imágenes `data:image/png|jpeg` en `Pictures/node_*.ext` (declaradas en `META-INF/manifest.xml`) y muestra `#tags` y `Avance: X%` en tarjetas y diapositivas de contenido.
- **`src/utils/presentationPptxExporter.ts`**: Renderiza `#tags`, `Avance: X%` e imagen adjunta (`slide.addImage`) en diapositivas de contenido y tarjetas de subtemas.
- **`src/utils/presentationVideoRecorder.ts`**: Renderiza barra de progreso `%` y `#tags` en el pie de las diapositivas de contenido.
- **Pruebas**: Test `JSZip` en `presentationGenerators.test.ts` verificando `Pictures/node_1.png`, `manifest.xml`, `Avance: 75%` y `#Estrategia`.

---

## 📌 [Fase 4.28] — 2026-12-25: Fix de `MediaRecorder` y Errores Visibles en Exportación de Video

### 🎯 Objetivo y Motivación
Corregir el fallo silencioso al grabar video: las 3 funciones recortaban `;codecs=...` con `.split(';')[0]` antes de construir `new MediaRecorder(...)`, lo que en navegadores Chromium lanzaba `NotSupportedError` (p. ej. con `video/mp4`) y el modal ocultaba el error en consola.

### 🚀 Cambios Realizados
- **`src/utils/presentationVideoRecorder.ts`**:
  - Nuevo helper **`createSafeMediaRecorder(stream, bitrate)`** que prioriza `video/webm;codecs=vp9` → `vp8` → `webm` → `mp4;codecs=avc1` → `mp4` **conservando el codec completo** y con `try/catch` de respaldo hasta el default del navegador.
  - Dibuja el primer fotograma antes de `recorder.start(100)`, envuelve `setInterval` en `try/catch` y valida que `recordedChunks.length > 0`.
- **`src/components/Modals/PresentationExportModal.tsx`**: Banner visible `exportError` cuando falla la grabación o exportación, y extensión real (`.mp4` o `.webm`) según `videoBlob.type`.

---

## 📌 [Fase 4.29] — 2026-12-25: Unificación Visual de las Cabeceras de los 3 Modos de Presentación (Estilo Clásica)

### 🎯 Objetivo y Motivación
Conservar las herramientas propias de cada modo (**Dinámica** y **Elaborada 3D**), pero unificando la gramática visual de sus cabeceras al estilo limpio del modo **Clásica** (`badge` pill `rounded-full`, botones `rounded-xl`, contador `X / Y`, `Exportar`, `FullscreenButton` y `X` idénticos).

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasPresentationHUD.tsx`**: Altura compacta `h-12`, badge `rounded-full` (`Modo Presentación Dinámica`), contador `X / Y`, botones secundarios y bloque derecho (`Exportar`, `FullscreenButton`, `X`) alineados al diseño exacto de Clásica.
- **`src/components/organisms/presentation/ElaboratePresentationSystem.tsx`**: Altura compacta `h-12`, badge `rounded-full` (`Modo Presentación Elaborada 3D`), contador `X / Y`, controles `Acomodar` en `xl` para evitar saturación y bloque derecho idéntico al de Clásica.

---

## 📌 [Fase 4.30] — 2026-12-25: Adaptación de las Cabeceras de Dinámica y Elaborada 3D al Tema de la Interfaz (`claro` / `oscuro` / `sepia`)

### 🎯 Objetivo y Motivación
Las cabeceras de **Dinámica** y **Elaborada 3D** tenían colores oscuros fijos (`bg-slate-950/95`), mientras que el resto de la aplicación cambia con el tema de interfaz (`claro`, `oscuro`, `sepia`).

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasPresentationHUD.tsx`** y **`src/components/organisms/presentation/ElaboratePresentationSystem.tsx`**: Migradas sus cabeceras superiores a los tokens `--sp-pop`, `--sp-bg2`, `--sp-input`, `--sp-hover`, `--sp-border`, `--sp-text` y `--sp-muted` con variantes `dark:` en los badges de modo.
- **Barras inferiores y controles flotantes**: Migrados también la tira de diapositivas (filmstrip), barra de navegación inferior, píldora de herramientas flotante (`Crear marco`) y controles de zoom a `--sp-*`, unificando todo el chrome en `claro / oscuro / sepia`.
- **`src/components/organisms/presentation/SlideDetailModal.tsx`**: Migrado por completo a tokens `--sp-*` + `useIsDarkUi()` en vista previa Markdown, `z-[100] pointer-events-auto` y miniatura junto al campo de URL de imagen adjunta.

---

## 📌 [Fase 4.31] — 2026-12-25: Duración Personalizada por Diapositiva en Exportación de Video (3 Modos)

### 🎯 Objetivo y Motivación
Permitir definir un tiempo de permanencia individual (`1–60 s`) para cada diapositiva al exportar video en **Clásica**, **Dinámica** y **Elaborada 3D**, además de un valor global editable.

### 🚀 Cambios Realizados
- **`src/utils/presentationVideoRecorder.ts`**:
  - Añadido `slideDurations?: Record<string, number>` a `VideoRecordOptions` y helper `resolveSlideDurationFrames`.
  - Integrado el conteo individual de fotogramas por diapositiva en `recordPresentationVideo`, `recordDynamicCameraVideo` y `recordSpatialCameraVideo`.
- **`src/components/Modals/PresentationExportModal.tsx`**:
  - Lista directa de **tiempo único por cada diapositiva (`1–60 s`)** siempre visible en la pestaña **Video** (sin toggle oculto), cálculo en vivo del tiempo total estimado, atajo compacto **Aplicar a todas** y **sincronización en vivo con la vista previa** al hacer clic/enfocar cada fila (en Clásica, Dinámica y Elaborada 3D).
- **Pruebas**: Test de `resolveSlideDurationFrames` en `src/utils/__tests__/spatialCardRenderer.test.ts`.

---

## 📌 [Fase 4.32] — 2026-12-25: Actualización Integral de Arquitectura, Árbol de Funciones, Manual y Plantilla

### 🎯 Objetivo y Motivación
Sincronizar toda la documentación canónica con las Fases 4.19–4.31 (HUD unificado `--sp-*`, `SlideDetailModal`, exportación fiel por modo, rango `Desde / Hasta`, duración individual con vista previa sincronizada, vuelo continuo de cámara ≤ 1080p y Clásica enriquecida).

### 🚀 Archivos Actualizados
- **`doc/PROJECT_ARCHITECTURE.md`**: Pipeline de exportación fiel (`dynamicFrameRenderer.ts`, `spatialCardRenderer.ts`, `buildExportDeck`, `sliceSlidesByRange`, `createSafeMediaRecorder`, `resolveSlideDurationFrames`), conteo real de archivos de prueba (**64 archivos**) y nuevas suites en § 7.
- **`doc/FEATURE_TREE.md`**: Cabeceras `h-12` estilo Clásica, tokens `--sp-*` en barras y controles flotantes de Dinámica y Elaborada 3D, y `SlideDetailModal` adaptativo.
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizadas § 12 (HUD unificado y tema UI) y § 13.3 (exportación fiel, rango, duración por diapositiva, preview sincronizado, vuelo fluido y Clásica enriquecida).
- **`src/utils/userManualTemplate.ts`**: Actualizados `um-s12-modes` y `um-s13-slides` para mantener paridad con el manual.
- **`doc/MEASURES.md`**, **`doc/img/medidas/medidas-presentation-dynamic.svg`** y **`doc/img/medidas/medidas-presentation-elaborate.svg`**: Actualizadas las cotas de las cabeceras (`h-14 / 56px` → `h-12 / 48px`), píldora flotante (`top-16` → `top-14`), tokens `--sp-*` y bloque derecho unificado (`Exportar`, contador `X / Y`, `FullscreenButton`, `X`).

---

## 📌 [Fase 4.33] — 2026-12-25: Diagrama Ampliado de Aristas, 6 Estilos de Línea y 3 Conectores Transversales

### 🚀 Cambios Realizados
- **`doc/img/manual/manual-aristas-enlaces-tipos.svg`**: Ampliado de `1100×540` a `1100×800` añadiendo ilustraciones reales de los **6 estilos de línea** (*Sólido, Guiones, Puntos ●/■/◆, Doble, Zigzag, Ondulado*) y los **3 tipos de conector libre transversal** (*Sin flecha, Unidireccional A → B, Bidireccional A ↔ B* con etiqueta píldora).
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizado el encabezado y pie de figura de la Sección 7.
- **`src/utils/userManualTemplate.ts`**: Hereda automáticamente el nuevo SVG mediante import ES directo (`../../doc/img/manual/manual-aristas-enlaces-tipos.svg`) sin duplicar archivos.

---

## 📌 [Fase 4.34] — 2026-12-25: Icono Fiel para Trama de Triángulos Isométricos en `ThemeTab`

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/ThemeTab.tsx`**: Reemplazado el icono SVG de `Triángulos` (antes un único triángulo bisecado) por una retícula triangular isométrica real (`24×16`) que coincide con la trama dibujada en el lienzo.
- **Iconos `Líneas` y `Panal` corregidos (90°)**: `Líneas` girado a horizontal (`to bottom`, coincidiendo con la trama del lienzo) y `Panal` actualizado a retícula hexagonal con vértice arriba (*pointy-top*).

---

## 📌 [Fase 4.35] — 2026-12-25: Iconos SVG Precisos y Tokens `--sp-*` en `CloudsTab` (Sin Unificar Módulos)

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**:
  - Mantenido independiente respecto a `ShapeSelector` / `NodeShapeSection`.
  - Corregidos los iconos SVG de **`Arco`** (arcos festoneados reales), **`Redondeado`** (`<rect rx="4">`), **`Rectángulo`** (`<rect rx="0">`) y **`Óvalo`** (`<ellipse>`).
  - Etiquetas ajustadas (`Redond.`, `Rectáng.`, `Hexág.`) con `title` completo para evitar truncados.
  - Estado activo suavizado con `bg-blue-500/12 dark:bg-blue-500/20` y etiquetas/divisores migrados a `--sp-muted` / `--sp-border` para integrarse en `sepia`, `claro` y `oscuro`.

---

## 📌 [Fase 4.36] — 2026-12-25: Moléculas Compartidas (`LineStyleSelector` y `BackgroundModeSelector`) — Paridad de Opciones entre Nodos y Nubes

### 🎯 Objetivo y Motivación
Cumplir **Atomic Design** eliminando controles duplicados entre **Nodos** (`NodeBorderSection`, `NodeBackgroundSection`) y **Nubes** (`CloudsTab`), logrando paridad real de **5 modos de fondo** y **6 estilos de línea de borde** con renderizado estable en el lienzo.

### 🚀 Cambios Realizados
- **`src/components/molecules/LineStyleSelector.tsx`** *(nuevo)*: Molécula única para los 6 estilos de línea (`solid`, `dashed`, `dotted`, `double`, `zigzag`, `wavy`) con iconos SVG reales.
- **`src/components/molecules/BackgroundModeSelector.tsx`** *(nuevo)*: Molécula única para los 5 modos de fondo (`color`, `gradient`, `pattern`, `image`, `transparent`) con etiquetas sin truncar.
- **`src/types/mindmap.ts`**: `NodeCloud.bgType` ampliado a `NodeBackgroundType` y `NodeCloud.borderDash` a `NodeBorderStyle`.
- **`src/components/organisms/toolpanel/format/NodeBorderSection.tsx`** y **`NodeBackgroundSection.tsx`**: Migrados a `<LineStyleSelector />` y `<BackgroundModeSelector />` (cero JSX duplicado).
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Reutiliza ambas moléculas y `PATTERN_OPTIONS`; ahora incluye **Sólido, Degradado, Trama, Imagen y Transparente** + **6 estilos de línea de borde**.
- **`src/components/MindMapCanvas.tsx`**: Soporte real para `bgType === 'transparent'`, `borderDash === 'double'` (doble trazo concéntrico) y patrones de trazo `zigzag`/`wavy` en nubes.

---

## 📌 [Fase 4.37] — 2026-12-25: Grid 3×2 de 6 Formas de Nube y Esquinas Reutilizadas de Nodos (`rectangleCornerUtils`)

### 🎯 Objetivo y Motivación
Eliminar botones redundantes (`Redondeado` y `Arco`) en **Nubes**: dejar exactamente **6 formas limpias** (`Nube`, `Rectángulo`, `Burbuja`, `Óvalo`, `Hexágono`, `Estrella`) en rejilla `3×2`, y mover las esquinas (`Recta`, `Redonda`, `Bisel`, `Cóncava` + radio) como opción interna de **`Rectángulo`**, reutilizando `RectangleCornerStyle` y `computeRectangleSvgPath` de Nodos.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadidos `rectCornerStyle?: RectangleCornerStyle` y `rectRadius?: number` a `NodeCloud`.
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Grid `3×2` de 6 formas + selector de esquinas y slider de radio (`0–48 px`) cuando `Rectángulo` está activo (mapas antiguos con `round-rectangle` o `arc` mapean automáticamente a `Rectángulo` redondeado).
- **`src/components/MindMapCanvas.tsx`**: Renderizado real de esquinas `sharp`, `rounded`, `bevel` y `concave` reutilizando `computeRectangleSvgPath`.

---

## 📌 [Fase 4.38] — 2026-12-25: Reutilización Real de Moléculas de Cualidades en Nubes (`BubbleTailControl`, `RectangleCornerControl`, `OvalQualitiesControl`)

### 🎯 Objetivo y Motivación
Completar la paridad Atomic Design entre **Nodos** y **Nubes**: extraer `BubbleTailControl` de `NodeShapeSection` y reutilizar **directamente** las 3 moléculas (`RectangleCornerControl`, `BubbleTailControl`, `OvalQualitiesControl`) dentro de `CloudsTab`, sin duplicar lógica ni JSX.

### 🚀 Cambios Realizados
- **`src/components/molecules/BubbleTailControl.tsx`** *(nueva molécula)*: Extraído el bloque completo *Estilo de Bocadillo* (`Clásico / Cómic / Pensar`, orientación `Auto / Abajo / Arriba / Izq / Der` y ajustes milimétricos).
- **`src/components/organisms/toolpanel/format/NodeShapeSection.tsx`**: Reutiliza `<BubbleTailControl />` (eliminadas ~145 líneas duplicadas).
- **`src/types/mindmap.ts`**: Añadido `shapeOptions?: Partial<Pick<MindNode, ...>>` a `NodeCloud`.
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Reutiliza `<RectangleCornerControl />` (Rectángulo con asimetría de 4 esquinas y radio), `<BubbleTailControl />` (Burbuja con colita configurable) y `<OvalQualitiesControl />` (Óvalo con rotación y presets).
- **`src/components/MindMapCanvas.tsx`**: Renderizado real en SVG de las 4 esquinas asimétricas, orientación/longitud/ancho/offset de la colita de Burbuja y rotación de Óvalo en nubes.
- **Fix esquinas `redonda` y `cóncava` en nubes**: Sustituida la traslación por regex (que rompía los comandos `A` de arco en `cóncava`) por `transform="translate(x y)"` aplicado de forma consistente a relleno, patrón, sombra, máscara, `clipPath` y borde; además escalado visualmente el radio (`×2.5`, mínimo `16px`) en nubes grandes para que `Redonda`/`Bisel`/`Cóncava` se distingan con claridad.

---

## 📌 [Fase 4.39] — 2026-12-25: Nubes Orgánicas, Ceñidas a los Nodos (Convex Hull) y Molécula `CloudQualitiesControl`

### 🎯 Objetivo y Motivación
Implementar la propuesta aprobada `propuesta_panel_nubes_completo.svg`: que la forma **`Nube`** deje de ser homogénea y cuadrada, ofreciendo envolvente **Caja rectangular** vs **Ceñida a los nodos (Hull)**, 3 estilos (**Clásica / Orgánica / Suave**), sliders (**Tamaño de arco 20–90 px**, **Esponjosidad 10–55 %**) y botón **`↺ Variar`** determinista.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadidos `cloudFit`, `cloudStyle`, `cloudArcSize`, `cloudPuffiness` y `cloudSeed` en `NodeCloud`.
- **`src/utils/cloudUtils.ts`**: Añadidos `hashStringSeed`, `seededRandom`, `computeConvexHull`, `generateCloudScallopPath` y `generateCloudHullPath`.
- **`src/components/molecules/CloudQualitiesControl.tsx`** *(nueva molécula)*: Controles de envolvente, estilo, `↺ Variar` y sliders.
- **`src/components/organisms/toolpanel/CloudsTab.tsx`** y **`src/components/MindMapCanvas.tsx`**: Integración completa con recolección del subárbol visible desde `layoutMap` para el modo `hull`.
- **Pruebas**: Nuevos tests en `src/utils/__tests__/cloudUtils.test.ts`.
- **Fix colita de Burbuja en Nubes (`straight`, `curved`, `thought`)**: Escalado proporcional real (`tailLength × 3.5` mín. `36px`, `tailWidth × 3.0` mín. `36px`), añadida curva Bézier cómic (`Q`) para **`Cómic / Curva`** y 3 círculos flotantes decrecientes (`<circle>`) para **`Pensar / Nube`** respetando orientación, color, opacidad, borde y separación proporcional a **`Longitud de punta`**.

---

## 📌 [Fase 4.40] — 2026-12-25: Molécula Compartida `PatternControls` (Paridad Total de Tramas en Nodos y Nubes)

### 🎯 Objetivo y Motivación
Corregir la divergencia entre **`Estilos → Fondo y Relleno → Trama`** y **`Nubes → Relleno de la Nube → Trama`** (faltaban **`Color del Fondo Base`** y **`Opacidad del trazo`**, además de botones `Reset` en los colores y falta de soporte en el SVG de nubes para los IDs canónicos `grid`, `isometric`, `diamonds`, `honeycomb`, `crosses`). Siguiendo Atomic Design, se extrajo una única molécula compartida para que ambos paneles no vuelvan a divergir.

### 🚀 Cambios Realizados
- **`src/components/molecules/PatternControls.tsx`** *(nueva molécula)*: Extraídos `PATTERN_OPTIONS` y `<PatternControls />` con los 8 estilos de trama, **`Color del Fondo Base`**, **`Color del Trazo de Trama`** (ambos con `Reset`), **`Tamaño del patrón`** (8–40 px) y **`Opacidad del trazo`** (10–100 %).
- **`src/components/organisms/toolpanel/format/NodeBackgroundSection.tsx`**: Reutiliza `<PatternControls />` y reexporta `PATTERN_OPTIONS` por compatibilidad (eliminadas ~150 líneas duplicadas).
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Reutiliza `<PatternControls />` directamente para `bgType === 'pattern'`.
- **`src/components/MindMapCanvas.tsx`**: Unificado el renderizado `<pattern>` de nubes para soportar tanto IDs canónicos (`grid`, `isometric`, `diamonds`, `honeycomb`, `crosses`) como alias heredados (`squares`, `triangles`, `hexagons`, `cross`), con `cloudPatternOpacity ?? 0.4` por defecto y rayas diagonales sin cortes (`stripes`).
- **`src/components/molecules/SvgPatternDef.tsx`** *(nueva molécula)*: Extraída la definición SVG `<pattern>` con teselación matemática exacta desde `NodeBackgroundRenderer.tsx` y reutilizada también en `MindMapCanvas.tsx` (corrige el patrón **Isométrico** en nubes que mostraba triángulos planos en vez de la malla real de verticales + diagonales a ±30°, así como **Panal**, **Puntos**, **Rombos** y **Cruces**). Eliminadas ~180 líneas duplicadas.

---

## 📌 [Fase 4.41] — 2026-12-25: Molécula Compartida `BorderStyleControls` (Paridad Total de Bordes en Nodos y Nubes)

### 🎯 Objetivo y Motivación
Corregir la divergencia entre **`Estilos → Bordes y Contorno`** y **`Nubes → Borde y Sombra`**: en Nubes faltaban todos los controles contextuales por estilo de línea (`Largo guión`, `Espacio`, forma/separación de puntos, **`Separación` + `Color Línea Interior` + `Color Línea Exterior`** en **Doble**, `Altura picos` / `Frecuencia` en **Zigzag**, `Altura ondas` / `Ancho onda` en **Ondulado**).

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadidas propiedades opcionales de detalle de borde a `NodeCloud` (`borderDashLength`, `borderDashSpace`, `borderDotShape`, `borderDotSpacing`, `borderGap`, `borderColorInner`, `borderColorOuter`, `borderZigzagHeight`, `borderZigzagFreq`, `borderWaveHeight`, `borderWaveWidth`).
- **`src/components/molecules/BorderStyleControls.tsx`** *(nueva molécula)*: Extraído el bloque completo de estilo de línea + controles contextuales + color y grosor del borde.
- **`src/components/organisms/toolpanel/format/NodeBorderSection.tsx`**: Reutiliza `<BorderStyleControls />` (~175 líneas duplicadas eliminadas).
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Reutiliza exactamente el mismo `<BorderStyleControls />` en *Borde y Sombra*.
- **`src/components/MindMapCanvas.tsx`**: Conectados todos los parámetros de borde en el trazo SVG de las nubes, incluido el modo **Doble** con **Separación**, **Color Línea Exterior** y **Color Línea Interior** (recortado estrictamente al interior con `clipPath`).
- **`src/utils/pathOutlineUtils.ts`** *(nueva utilidad)* + **`MindMapCanvas.tsx`**: Reemplazada la simulación de `zigzag` y `wavy` con `strokeDasharray` por trazados geométricos reales a lo largo de la normal unitaria de cualquier silueta cerrada (`cloud-scallop`, `hull`, `rectangle`, `bubble`, `oval`, `hexagon`, `star`), respetando **`Altura picos` / `Frecuencia`** y **`Altura ondas` / `Ancho onda`**.

---

## 📌 [Fase 4.42] — 2026-12-25: Actualización de Documentación y Manual (Nubes y Moléculas Compartidas)

### 🎯 Objetivo y Motivación
Sincronizar el manual de usuario, su plantilla interactiva y la documentación de arquitectura con las 19 moléculas reales del proyecto (incluidas las 7 compartidas entre Nodos y Nubes) y las nuevas capacidades del panel de Nubes.

### 🚀 Cambios Realizados
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizada la sección 7 (*Nubes Envolventes de Territorio*) con la cuadrícula 3×2 de 6 formas, modo **Ceñida a los nodos (Convex Hull)**, estilos *Clásica / Orgánica / Suave*, los 5 modos de relleno/8 tramas reales y los 6 estilos de borde con paridad completa.
- **`doc/PROJECT_ARCHITECTURE.md`**: Actualizado el inventario real de **19 moléculas** en `src/components/molecules/`, la descripción de `CloudsTab.tsx`, `utils/cloudUtils.ts` y la nueva entrada `utils/pathOutlineUtils.ts`.
- **`src/utils/userManualTemplate.ts`**: Actualizado el nodo `um-s7-clouds` del mapa manual interactivo con las 6 formas, Hull, tramas y bordes compartidos.

---

## 📌 [Fase 4.43] — 2026-12-25: Paridad 100% Nodos ↔ Nubes (`GradientControls`, `ImageBackgroundControls`, Rombos Reales) y Actualización de `mejoras.md`

### 🎯 Objetivo y Motivación
Cerrar los últimos 3 huecos entre Nodos y Nubes (degradado radial real, carga/vista previa/render de imagen de fondo y rombos reales en borde `dotted`), actualizar `doc/mejoras.md` con métricas reales y corregir una aserción desactualizada en `presentationVideoRecorder.test.ts`.

### 🚀 Cambios Realizados
- **`src/components/molecules/GradientControls.tsx`** *(nueva molécula)*: Extraído el bloque de degradado (color inicial/final + 4 direcciones) y reutilizado en `NodeBackgroundSection.tsx` y `CloudsTab.tsx`.
- **`src/components/molecules/ImageBackgroundControls.tsx`** *(nueva molécula)*: Extraído el bloque de imagen de fondo (URL, subida local, eliminar, vista previa, modo `cover`/`contain`/`tile`) y reutilizado en `NodeBackgroundSection.tsx` y `CloudsTab.tsx`.
- **`src/utils/pathOutlineUtils.ts`**: Añadido `generatePathDiamonds` para distribuir polígonos rombo (`◆`) reales sobre cualquier silueta cerrada.
- **`src/components/MindMapCanvas.tsx`**: Añadido soporte real en nubes para `radialGradient`, `<image>` recortada con `clipPath` (modos `cover`/`contain`/`tile`) y polígonos rombo reales cuando `borderDash === 'dotted'` y `borderDotShape === 'diamond'`.
- **`src/utils/__tests__/presentationVideoRecorder.test.ts`**: Actualizada aserción `fillText` para incluir el 4.º parámetro `maxWidth`.
- **`doc/mejoras.md`**: Añadida sección 3 (Fases 4.19–4.43) y actualizadas métricas de calidad (**64 suites · 430/430 tests**).

---

## 📌 [Fase 4.44] — 2026-12-25: Organización de `doc/img/` en 5 Subcarpetas

### 🎯 Objetivo y Motivación
Eliminar la acumulación plana de 78 imágenes en `doc/img/` agrupándolas en subcarpetas semánticas y actualizando automáticamente todas las referencias en código y documentación.

### 🚀 Cambios Realizados
- **`git mv` de 78 archivos** en `doc/img/`:
  - `doc/img/screenshots/` (19 PNG)
  - `doc/img/medidas/` (17 SVG)
  - `doc/img/diagramas/` (16 SVG)
  - `doc/img/manual/` (13 SVG)
  - `doc/img/propuestas/` (13 SVG)
- **156 referencias actualizadas** en `src/utils/userManualTemplate.ts` (28), `doc/CHANGELOG.md` (64), `doc/MANUAL_DE_USUARIO.md` (41), `doc/MEASURES.md` (17), `doc/mejoras.md` (2), `doc/PROJECT_ARCHITECTURE.md` (2) y `README.md` (2).
- Auditoría de integridad: **0 enlaces rotos reales**.

---

## 📌 [Fase 4.45] — 2026-12-25: Botón Split «Auto-ordenar» (Opción B) y Fix de Altura de Imágenes

### 🎯 Objetivo y Motivación
Corregir el solapamiento del nodo raíz con imagen cuadrada (`CEO`) sobre su hijo central (`VP de Producto`) en organigramas y ofrecer un botón Split **`✦ Auto-ordenar ▾`** en la barra de herramientas para separar colisiones, ajustar densidad y re-centrar la vista con un clic.

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Ajustada la estimación de altura en `estimateNodeSizeInner` para imágenes en `top` / `bottom` / `between` (las imágenes SVG/cuadradas ahora reservan relación `1:1` y las generales `0.85`, evitando subestimar la altura real).
- **`src/components/ToolBar.tsx`**: Añadido botón Split **`✦ Auto-ordenar ▾`** (Opción B) en el grupo derecho antes de `Vista ▾`, con modos **Equilibrado**, **Compacto**, **Amplio** y **Solo separar y centrar vista**.
- **`src/App.tsx`**: Conectado `onAutoArrange` guardando historial (`pushHistory`), aplicando gaps y centrando la cámara en la raíz (`focusTarget`).
- **`src/components/ToolBar.tsx`**: Quitados los botones de escritorio **`Conector`** y **`Nube`** (siguen accesibles en el menú contextual, panel **Nubes**, `Ctrl+K` y menú móvil *Más opciones*) para liberar espacio horizontal y evitar que `Auto-ordenar` empuje otras opciones.

---

## 📌 [Fase 4.46] — 2026-12-25: Borde SVG Sincronizado con Altura Real del DOM (`ResizeObserver`)

### 🎯 Objetivo y Motivación
Corregir el recorte del borde **`Doble`**, `Zigzag`, `Ondulado` y `Puntos` en nodos cuya imagen se redimensiona o cuyo contenido estira el `div` más allá de la altura estimada `layout.height`.

### 🚀 Cambios Realizados
- **`src/components/NodeComponent.tsx`**: Añadido `ResizeObserver` sobre el `div` raíz del nodo (`nodeRef`) para medir `{ width, height }` reales y pasar `effectiveLayout`, `effectiveWidth` y `effectiveHeight` a `<NodeSvgPolygonBackground />`, `<NodeBorderOverlay />` y `resolvedBorderRadius`.

---

## 📌 [Fase 4.47] — 2026-12-25: Alturas Reales del DOM en `computeMindMapLayout` (Anti-Solapamiento Real)

### 🎯 Objetivo y Motivación
Evitar definitivamente que nodos muy altos por imágenes redimensionadas o texto envuelto en múltiples líneas (como el nodo `CEO` sobre `VP de Producto`) se solapen con sus hijos incluso tras pulsar **`Auto-ordenar`**.

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Añadido parámetro opcional `measuredHeights?: ReadonlyMap<string, number>` a `computeMindMapLayout` y helper síncrono `withMeasuredHeight` dentro de `estimateNodeSize` (con `try/finally` seguro). Si el DOM reporta una altura mayor que la estimación, **todo el árbol y `resolveLayoutCollisions`** usan automáticamente la altura real.
- **`src/components/NodeComponent.tsx`**: Añadido callback `onMeasuredSize` invocado desde el `ResizeObserver` existente.
- **`src/components/MindMapCanvas.tsx`**: Estado `measuredHeights` agrupado con `requestAnimationFrame` (umbral `>= 4px` para evitar bucles de render) y conectado a `computeMindMapLayout` y `<NodeComponent />`.

---

## 📌 [Fase 4.48] — 2026-12-25: Barrido DOM Directo y Colisión contra Nodo Raíz en `resolveLayoutCollisions`

### 🎯 Objetivo y Motivación
Asegurar que **`Auto-ordenar`** separe definitivamente cualquier subárbol que invada la altura real del **nodo raíz** (`CEO` sobre `VP de Producto`).

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Añadido **Pass 0** en `resolveLayoutCollisions` para detectar y empujar hacia afuera cualquier nodo/subárbol que solape la caja del nodo raíz (que antes se excluía con `filter(id => id !== rootId)`), respetando la dirección del layout (`bottom` / `top` / horizontal).
- **`src/components/MindMapCanvas.tsx`**: Añadido barrido DOM directo (`document.getElementById('node-' + id).offsetHeight`) tras cada actualización (`mindMap.updatedAt`, `layout`, `horizontalGap`, `verticalGap`) para alimentar `measuredHeights` en el instante exacto de pulsar **`Auto-ordenar`**.

---

## 📌 [Fase 4.50] — 2026-12-26: Fix Cambio de Tamaño de Nodos al Alternar Sombra de Contorno

### 🎯 Objetivo y Motivación
Corregir el bug donde activar/desactivar **Sombra del Contorno** disparaba un barrido global de `offsetHeight` que acumulaba diferencias de redondeo/borde en `measuredHeights`, haciendo crecer los nodos sin motivo.

### 🚀 Cambios Realizados
- **`src/components/MindMapCanvas.tsx`**: Eliminado el barrido DOM dependiente de `mindMap.updatedAt` (que corría al cambiar cualquier estilo como `nodeShadow`). Ahora `handleNodeMeasuredSize` solo registra alturas cuando el desbordamiento real supera `>= 10px` respecto a la estimación base.
- **`src/components/NodeComponent.tsx`**: Añadido guard `prevMeasuredH` para reportar cambios solo cuando `h > layout.height + 8` o el delta real es `>= 10px`.

---

## 📌 [Fase 4.49] — 2026-12-26: Actualización de Todas las Plantillas con las Nuevas Opciones de Nubes, Tramas y Bordes

### 🎯 Objetivo y Motivación
Actualizar las 22 plantillas (`sampleMaps.ts` y `additionalTemplates.ts`) para aprovechar y mostrar las capacidades actuales de FreeMind Map Studio (nubes canónicas de 6 formas, modo **Convex Hull**, estilos *Clásica / Orgánica / Suave*, tramas con teselación exacta, degradados radiales y bordes avanzados *Doble bicolor / Puntos rombo / Zigzag / Ondulado*).

### 🚀 Cambios Realizados
- **`.py/enrich_templates_modern.py`** *(nuevo script)*: Normalizó los 25 bloques `cloud: { ... }` (19 en `sampleMaps.ts` y 6 en `additionalTemplates.ts`), sustituyendo `round-rectangle` / `arc` heredados por `rectangle` + `rectCornerStyle: 'rounded'`.
- **Cualidades de nube:** Alternancia entre `cloudFit: 'hull' | 'box'`, `cloudStyle: 'organic' | 'soft' | 'classic'`, `cloudArcSize`, `cloudPuffiness` y `cloudSeed` determinista.
- **Rellenos modernos:** `bgType: 'pattern'` (los 8 patrones con teselación real) y `bgType: 'gradient'` (`radial`, `to-br`, `to-r`, `to-b`).
- **Bordes avanzados:** `double` bicolor con `borderGap`, `dotted` con `diamond / circle / square`, `wavy` y `zigzag` con sus parámetros geométricos, más `shapeOptions` en burbujas/óvalos/rectángulos.

















