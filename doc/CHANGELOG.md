# 📝 Registro de Cambios (CHANGELOG) — FreeMind Map Studio

Este documento registra cada modificación en orden **más reciente primero**.

> 📚 **Historial anterior (Fases 0–4.30):** [archive/CHANGELOG_2026_Fases_0_4.30.md](archive/CHANGELOG_2026_Fases_0_4.30.md)

---

## 📌 [Fase 5.5.4] — 2026-12-31: Mega-Menú en 2 Columnas en `UnifiedTopBar`

### 🎯 Objetivo y Motivación
Eliminar la saturación vertical y el scroll del desplegable `☰ Menú` (~21 opciones apiladas en una sola columna) aplicando la **Alternativa B (Mega-Menú en 2 Columnas)** elegida por el usuario.

### 🚀 Cambios Realizados
- **`src/components/UnifiedTopBar.tsx`:** rediseñado el popover `openPopover === 'menu'` de `w-72` a `w-[540px]` responsive (`grid-cols-1 sm:grid-cols-2`, cabecera de marca + pill `100% Offline` a todo el ancho):
  - **Columna Izquierda:** `Archivo` (`Nuevo Mapa`, `Nueva Pestaña`, `Plantillas de Ejemplo`, `Mis Mapas Guardados`, `Guardar Ahora`, `Importar Freeplane (.mm)`) + `Ver y Paneles` (`Panel de Esquema`, `Panel de Propiedades`, `Buscar y Filtrar`, `Vista Dividida`, `Pantalla Completa`).
  - **Columna Derecha:** `Insertar y Formato` (`Conector de Relación`, `Nube de Rama`, `Pack Iconos Vectoriales`, `Galería de Imágenes Vectoriales`, `Catálogo de Tipografías`, acordeón `Temas del Mapa (8)` en `grid-cols-2`, `Restablecer Formato del Nodo`) + `Ramas y Ayuda` (cuadrícula 2×2 `Desplegar todo` / `Plegar todo` / `+1 Nivel` / `−1 Nivel` + `Atajos de Teclado`).
- **`src/components/__tests__/UnifiedTopBar.test.tsx`:** verificadas las 4 cabeceras de sección y los 4 botones compactos de plegado.
- **`doc/FEATURE_TREE.md`:** actualizada la entrada `[☰ Menú ▾]` enumerando literalmente las 2 columnas y cada opción/control sin resúmenes.

---

## 📌 [Fase 5.5.3] — 2026-12-31: Botón `Vaciar guardados` con advertencia en `SavedMapsModal`

### 🎯 Objetivo y Motivación
Permitir limpiar rápidamente todos los mapas locales almacenados en `localStorage` (protegiendo el mapa abierto actualmente) mediante una advertencia explícita de confirmación.

### 🚀 Cambios Realizados
- **`src/utils/storage.ts`:** añadida `clearSavedMaps(keepMapId?: string): number` que elimina los slots `freemind_map_*` y actualiza `freemind_saved_maps_index_v1`.
- **`src/components/Modals/SavedMapsModal.tsx`:** añadido botón **`Vaciar guardados`** (deshabilitado cuando no hay otros mapas) y banner inline `role="alertdialog"` con advertencia de acción irreversible, botones **`Cancelar`** y **`Sí, vaciar (N)`**.
- **`src/utils/__tests__/storage.test.ts`:** test unitario cubriendo `clearSavedMaps('map-b')` y `clearSavedMaps()`.
- **`doc/FEATURE_TREE.md`:** actualizado `12. SavedMapsModal` con `Vaciar guardados` y la confirmación.

---

## 📌 [Fase 5.5.2] — 2026-12-31: Las 22 plantillas enriquecidas con capacidades `v3.1–v3.5`

### 🎯 Objetivo y Motivación
Hacer que cada una de las 22 plantillas de la galería (incluyendo el mapa tutorial inicial) muestre en la práctica las nuevas capacidades del editor (`v3.1–v3.5`) sin alterar sus IDs ni romper compatibilidad.

### 🚀 Cambios Realizados
- **`src/utils/templateEnricher.ts`:** nuevo enriquecedor puro y determinista por dominio (`enrichTemplateMap`) con perfiles para las **22 plantillas**:
  - `customStyles` (3 estilos nombrados por plantilla) y `levelStyles`.
  - `autoNumbering` (`decimal`/`roman`/`letters`) en plantillas estructuradas.
  - `childLayout` híbrido en mapas no polares (`radial`/`circular` intactos).
  - `attributes` (`clave = valor`), enlaces internos (`#id`), `alwaysUnfolded` y `bodyCollapsed`.
  - Fórmulas seguras `fx` (`=SUM(attr:...)` / `=AVG(attr:...)`) verificadas en 8 plantillas cuantitativas y ecuaciones LaTeX (`$...$`) en plantillas científicas/técnicas/financieras.
  - Fechas límite realistas (`dueDate` + `taskCompleted`) para el subpanel `Tareas del Mapa`, nodo flotante post-it (`isFreeFloating`) y `summaries` con llave `{` (`curly`).
- **`src/utils/sampleMaps.ts`:** aplicado `enrichTemplateMap` a todas las entradas de `ALL_TEMPLATES`.
- **`src/utils/__tests__/templateEnricher.test.ts`:** validación automática de las 22 plantillas (integridad, estilos, atributos, tareas, enlaces internos, evaluación `ok: true` de todas las fórmulas, LaTeX y `computeMindMapLayout`).
- **`doc/FEATURE_TREE.md`:** anotado el enriquecimiento `v3.1–v3.5` en la entrada `TemplatesModal`.

---

## 📌 [Fase 5.5.1] — 2026-12-31: Regresión completa 100% verde (`83/83`) y sincronización de docs `v3.3–v3.5`

### 🎯 Objetivo y Motivación
Corregir los 4 tests que fallaban en la pasada completa `vitest run --pool=forks` (incluyendo un bug real de closure obsoleto en secuencias rápidas de teclado) y actualizar `README.md`, `doc/PROJECT_ARCHITECTURE.md` y los capítulos impactados de `doc/manual/`.

### 🚀 Cambios Realizados
- **`src/hooks/useKeyboardShortcuts.ts`:** `addChild`, `addSibling`, `deleteNode` y `toggleFold` ahora leen `useMindMapStore.getState()` en vivo para evitar closures obsoletos en secuencias rápidas (`Tab → Enter → Supr`).
- **`src/components/__tests__/UnifiedTopBar.test.tsx`:** actualizado conteo de toggles `Visible` de `4` a `5` tras incorporar `Atributos (clave=valor)` en `v3.3`.
- **`src/components/__tests__/MindMapCanvas.test.tsx`:** actualizadas las consultas del menú contextual al diseño `B + C + Buscador` (`getByRole('button', { name: ... })`).
- **Docs actualizados:** `README.md`, `doc/PROJECT_ARCHITECTURE.md` y `doc/manual/` (`01`, `03`, `06`, `09`) con las novedades `v3.3–v3.5`.

---

## 📌 [Fase 5.5 — Release `v3.5`] — 2026-12-30: Cifrado local AES-GCM, Pestañas/Split View y Editor de Atajos

### 🎯 Objetivo y Motivación
Completar el **Release `v3.5`** (último bloque de `doc/PLAN_MEJORAS_V3.md`) cerrando las brechas `#15`, `#16` y `#18` frente a Freeplane 1.7 con 100% compatibilidad offline y cero librerías externas de criptografía.

### 🚀 Cambios Realizados
- **`#15` Protección con contraseña local (`Web Crypto API · AES-GCM 256-bit`):**
  - `src/utils/cryptoUtils.ts` + `src/types/mindmap.ts`: `EncryptedBranchPayload` (`PBKDF2` SHA-256 `100,000` iteraciones, `salt` 16 bytes, `AES-GCM` 256-bit, `iv` 12 bytes), `extractBranchSecret` y `restoreBranchSecret`.
  - `src/hooks/useMindMapStore.ts` + `src/components/Modals/PasswordModal.tsx`: acciones `lockBranchWithPassword` y `unlockBranchWithPassword`, modal con confirmación y advertencia explícita de recuperación imposible si se olvida la contraseña (nunca se guarda en `localStorage`).
  - `NodeHeaderRow.tsx` + `CanvasContextMenu.tsx`: badge interactivo **`Cifrada`** 🔒 para desbloquear y acción **`Bloquear con Contraseña` / `Desbloquear Rama`** en la pestaña `Enlace`.
- **`#16` Pestañas múltiples y Vista Dividida (`Split view`):**
  - `src/hooks/useMindMapStore.ts`: `openTabs`, `activeTabId`, `isSplitView`, `splitRatio`, `secondaryTabId`, `openMapInNewTab`, `switchTab`, `closeTab`, `toggleSplitView`, `setSplitRatio` y `setSecondaryTabId` (sincronizando ediciones del mapa activo).
  - `src/components/organisms/WorkspaceTabsBar.tsx` + `MainEditorLayout.tsx` + `UnifiedTopBar.tsx` + `SavedMapsModal.tsx` + `App.tsx`: barra compacta de pestañas (visible cuando hay `≥ 2` pestañas o `Split view`), botón **`Nueva Pestaña`**, botón **`Abrir en nueva pestaña`** en `SavedMapsModal`, toggle **`Vista Dividida`** y divisor arrastrable entre el mapa activo y un segundo `MindMapCanvas` seleccionable.
- **`#18` Editor de Atajos Personalizables:**
  - `src/utils/shortcutsRegistry.ts`: única fuente de verdad (`20` atajos configurables, persistencia `freemind_custom_shortcuts_v1`, presets `FreeMind Studio` y `Freeplane Classic`, detección de conflictos y evento `freemind-shortcuts-changed`).
  - `src/hooks/useKeyboardShortcuts.ts` + `src/components/Modals/ShortcutsModal.tsx`: escucha dinámica de atajos personalizados, captura interactiva de teclas, aviso de conflicto con intercambio en 1 clic y botón **`Restablecer por defecto`**.
- **Pruebas:** creados `cryptoUtils.test.ts`, `shortcutsRegistry.test.ts` y `workspaceTabs.test.ts`.
- **Docs:** actualizados `doc/PLAN_MEJORAS_V3.md`, `doc/COMPARATIVA_FREEPLANE.md` y `doc/FEATURE_TREE.md` (cero resúmenes).

---

## 📌 [Fase 5.4.3] — 2026-12-30: `Tareas del Mapa` movido a subpanel en la pestaña `Texto`

### 🎯 Objetivo y Motivación
Liberar espacio horizontal en `UnifiedTopBar` agrupando el seguimiento de tareas directamente junto a los metadatos y la fecha límite del nodo dentro del Panel de Propiedades.

### 🚀 Cambios Realizados
- **`src/components/UnifiedTopBar.tsx` + `src/App.tsx`:** eliminado el botón **`Tareas`** de la barra superior y retirada la instancia aparte de `TasksModal` (dejando `rightPanelOverlay` solo para `ConnectorModal` y `FindReplaceModal`).
- **`src/components/organisms/toolpanel/ContentTab.tsx` + `ToolPanel.tsx`:** añadida la sección plegable **`6. Tareas del Mapa`** (badge rojo de vencidas o `hechas/total`, barra de progreso global, 5 chips de filtro `Todas`/`Vencidas`/`Hoy`/`Próximas`/`Hechas`, checkbox completar, `<input type="date">` inline y botón `Ir al nodo`).
- **`doc/FEATURE_TREE.md`:** movida la entrada de `Tareas del Mapa` a `ContentTab.tsx` (sección 6) y actualizado el conteo de Modales a `14`.

---

## 📌 [Fase 5.4.2] — 2026-12-30: Fórmulas con etiqueta y en `Cuerpo / Subtexto`

### 🎯 Objetivo y Motivación
Permitir conservar un título descriptivo junto con el cálculo automático sin perder soporte para fórmulas puras ni interferir con ecuaciones LaTeX (`$E = mc^2$`).

### 🚀 Cambios Realizados
- **`src/utils/formulaEngine.ts`:** añadidos `splitLabeledFormula`, `prefix` y `evaluateFormulaText` para soportar `=SUM(hijos)`, `Presupuesto: =SUM(hijos)` y fórmulas en `node.body` (incluyendo lectura numérica desde `body` en nodos hijos). Excluye cadenas con `$` y URLs (`http://`/`https://`).
- **`src/components/MindMapCanvas.tsx` + `NodeComponent.tsx` + `NodeHeaderRow.tsx`:** cableado y renderizado de `bodyFormulaResult` y `prefix` con badge `fx` y tooltip de fórmula original.
- **`src/utils/__tests__/formulaEngine.test.ts`:** añadido test para etiqueta + fórmula en título, fórmula en cuerpo y no-colisión con LaTeX/URLs.

---

## 📌 [Fase 5.4.1] — 2026-12-30: `FindReplaceModal` y `TasksModal` acoplados como paneles laterales derechos

### 🎯 Objetivo y Motivación
Dejar el mapa 100% visible e interactivo al usar `Buscar y Reemplazar` y `Tareas del Mapa`, respetando los tamaños (`w-84`), cabecera y orden `z-index` de `ToolPanel`/`ConnectorModal`, y pre-rellenar `Buscar` con la consulta activa de `FilterBar`.

### 🚀 Cambios Realizados
- **`src/components/Modals/FindReplaceModal.tsx`:** eliminado `<ModalBackdrop>` y convertido en panel lateral derecho (`absolute inset-y-0 right-0 z-20 w-84 h-full`) con cabecera compacta, cierre con `Escape`, inputs apilados, pie fijo y pre-relleno automático (`initialQuery={filterOptions.query}`).
- **`src/components/Modals/TasksModal.tsx`:** convertido al mismo panel lateral derecho (`w-84`, `z-20`, cierre con `Escape`), y `Ir al nodo` mantiene el panel abierto para saltar entre tareas viendo el mapa en vivo.
- **`src/App.tsx`:** movidos ambos componentes a `rightPanelOverlay` con exclusión mutua respecto a `ConnectorModal`.
- **`doc/FEATURE_TREE.md`:** actualizadas entradas 14 y 15 reflejando el slot `rightPanelOverlay`, pre-relleno desde `FilterBar` y salto en vivo.

---

## 📌 [Fase 5.4 — Release `v3.4`] — 2026-12-30: Buscar/Reemplazar, Filtros Compuestos, LaTeX, Fórmulas Seguras y Tareas

### 🎯 Objetivo y Motivación
Completar la **Release `v3.4`** de `doc/PLAN_MEJORAS_V3.md` cerrando las brechas `#13`, `#11b`, `#12` y `#14` (productividad de búsqueda, matemáticas offline, cálculos automáticos y gestión de fechas límite).

### 🚀 Cambios Realizados
- **`#13` Buscar y Reemplazar (`Ctrl+H`) + Filtros compuestos (`AND`/`OR`) + Modo Ocultar:**
  - `src/utils/findReplace.ts` + `src/components/Modals/FindReplaceModal.tsx` + `src/hooks/useKeyboardShortcuts.ts`: reemplazo seguro con regex escapado, flags `Mayús/Minús` y `Palabra completa`, alcances `Títulos`/`Cuerpo`/`Notas`, vista previa con salto al nodo, `[Reemplazar]` individual y `[Reemplazar todo (N)]` en 1 solo snapshot de Deshacer (`replaceInMap`).
  - `src/components/FilterBar.tsx` + `src/hooks/useSearchFilter.ts`: toggle `[Atenuar | Ocultar]` (`hideNonMatching`), podado temporal en `MindMapCanvas.tsx` recalculando el layout limpio, constructor de reglas compuestas `AND`/`OR` (`Título`/`Cuerpo`/`Nota`/`Etiqueta`/`Atributo`/`Progreso`/`Fecha límite` × `contiene`/`=`/`>`/`<`/`existe`) y presets guardables en `localStorage` (`freemind_saved_filters_v1`).
- **`#11b` Fórmulas matemáticas LaTeX (`KaTeX` 100% offline con carga diferida):**
  - Instalados `katex` y `@types/katex` vía `pnpm`.
  - `src/utils/latexRenderer.ts` + `src/components/atoms/MathText.tsx` + `src/utils/markdownRenderer.tsx` + `NodeHeaderRow.tsx`: parseo seguro de `$...$` y `$$...$$` (respetando `\$` y evitando falsos positivos con precios), chunk diferido vía `import('katex')` + `katex.min.css`, y aviso visual ámbar ante sintaxis inválida sin romper el nodo.
- **`#12` Fórmulas calculadas seguras (`=SUM`, `=AVG`, `=COUNT`, `=MIN`, `=MAX`):**
  - `src/utils/formulaEngine.ts` + `MindMapCanvas.tsx` + `NodeHeaderRow.tsx`: parser aritmético seguro sin `eval`/`new Function` soportando `children`/`hijos`, `attr:<Clave>`, referencias `#nodeId`, precedencia `+ - * / ()`, detección de ciclos (`#CICLO!`), división por cero (`#DIV/0!`) y badge `fx` en lienzo con fórmula original en tooltip.
- **`#14` Fechas límite y Gestor de Tareas:**
  - `src/types/mindmap.ts` + `src/utils/tasksUtils.ts`: campos `dueDate` (`YYYY-MM-DD`) y `taskCompleted`, clasificación `overdue`/`today`/`upcoming`/`done`.
  - `ContentTab.tsx` + `NodeBadgesBar.tsx` + `TasksModal.tsx` + `UnifiedTopBar.tsx`: selector de fecha límite y casilla `Completada` sincronizada con `progress`, badges de estado en lienzo, filtro `Con Fecha` + selector `Vencimiento` en `FilterBar`, botón **`Tareas`** (con badge contador de vencidas) en `UnifiedTopBar` y modal consolidado `TasksModal` con barra de progreso global, pestañas, edición inline de fecha y salto al nodo.
- **Pruebas:** creados `formulaEngine.test.ts`, `findReplace.test.ts`, `tasksUtils.test.ts` y `latexRenderer.test.ts`.
- **Docs:** actualizados `doc/PLAN_MEJORAS_V3.md`, `doc/COMPARATIVA_FREEPLANE.md` y `doc/FEATURE_TREE.md` (cero resúmenes).

---

## 📌 [Fase 5.3.3] — 2026-12-30: Fix de salto de línea en `CompactTextShadowControl`

### 🎯 Objetivo y Motivación
Evitar que el selector `[ Off | Suave | Media | Glow ]` saltara a una segunda línea al activar una sombra por aparecer el badge redundante `ON` junto al título `Sombra`.

### 🚀 Cambios Realizados
- **`src/components/molecules/CompactTextShadowControl.tsx`:** eliminado el badge `ON` y quitado `flex-wrap` de la fila superior para mantener el control fijo en una sola línea sin layout shift.

---

## 📌 [Fase 5.3.2] — 2026-12-30: `ConnectorModal` acoplado como panel lateral derecho

### 🎯 Objetivo y Motivación
Evitar que el modal centrado de creación/edición de conectores cubriera el mapa con fondo oscuro y corregir el desborde de la etiqueta `"Discontinuo"` en su botón de estilo de trazo.

### 🚀 Cambios Realizados
- **`src/components/templates/MainEditorLayout.tsx` + `src/App.tsx`:** nuevo slot `rightPanelOverlay` dentro del área central de trabajo (entre `UnifiedTopBar`/`FilterBar` y `StatusBar`) donde se renderiza `ConnectorModal` respetando los límites y el orden `z-index` de la interfaz general.
- **`src/components/Modals/ConnectorModal.tsx`:**
  - Eliminado `<ModalBackdrop>` y convertido en `<aside role="dialog">` acoplado exactamente sobre `ToolPanel` (`absolute inset-y-0 right-0 z-20 w-84 max-w-full h-full`), dejando el mapa visible e interactivo sin tapar `UnifiedTopBar`, `FilterBar` ni `StatusBar`.
  - Cabecera compacta idéntica a `ToolPanel.tsx` (`px-3.5 py-2.5`, icono `Link` `w-4 h-4`, título `Crear Conector` / `Editar Conector` y botón `×`), más subfranja compacta `«Origen» ➔ «Destino»` en modo edición.
  - Cierre con tecla `Escape`.
  - Redistribuido el formulario al ancho lateral: `Estilo de Trazo` (`Sólido`, **`Guiones`**, `Puntos`) y `Capa de Profundidad` (`Frente`, `Detrás`) en filas completas sin desborde, `Grosor de Línea` y `Color del Conector` apilados verticalmente, y pie fijo inferior con botón icono compacto 🗑 (`title="Eliminar conector"`, alineado en una sola línea sin competir con `Guardar Cambios`), `Cancelar` y `Guardar Cambios` / `Crear Conector` (`whitespace-nowrap`).
- **`doc/FEATURE_TREE.md`:** actualizado `ConnectorModal` reflejando el slot `rightPanelOverlay` (`w-84`, `z-20`, entre TopBar/FilterBar y StatusBar), cabecera compacta, cierre con `Esc` y la etiqueta `Guiones`.

---

## 📌 [Fase 5.3.1] — 2026-12-30: Rediseño del Menú Contextual (B + C + Buscador)

### 🎯 Objetivo y Motivación
Descongestionar `CanvasContextMenu.tsx` (que había crecido hasta ~27 filas verticales) manteniendo el 100% de sus acciones y eliminando flyouts laterales, siguiendo el diseño aprobado en `propuesta_menu_contextual_b_c_buscador.svg`.

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasContextMenu.tsx`:**
  - **Tokens de tema UI (`--sp-*`):** soporte nativo para temas Claro, Oscuro y Sepia.
  - **Buscador instantáneo superior (`autofocus`):** filtrado en vivo insensible a mayúsculas y tildes en todas las categorías, ocultando iconos y pestañas al escribir; navegación por teclado (`↑`/`↓` entre acciones habilitadas, `Enter` para ejecutar y cerrar, `Esc` para limpiar búsqueda o cerrar el menú).
  - **Fila de 7 iconos rápidos (patrón B):** `Hijo (Tab)`, `Herm. (Enter)`, `Editar (F2)`, `Copiar (Ctrl+C)`, `Cortar (Ctrl+X, deshabilitado en raíz)`, `Pegar (Ctrl+V)` y `Elim. (Supr, deshabilitado en raíz)`.
  - **4 pestañas compactas sin flyouts (patrón C):** `Rama`, `Estilo`, `Enlace` y `Portap.` con auto-ajuste al viewport en `useLayoutEffect`.
  - **Fix en lienzo vacío (`nodeId: null`):** eliminadas las ramas condicionales inválidas (`Hacer Nodo Flotante` y `Restablecer Disposición de Rama`) que pasaban `nodeId = null`; ahora solo muestra `Agregar Rama Principal`, `Nuevo Nodo Flotante (Ctrl+Clic)`, `Crear Nodo Resumen {` (condicional) y `Modo Selección`.
- **`src/components/organisms/canvas/__tests__/CanvasContextMenu.test.tsx`:** 6 tests unitarios cubriendo iconos rápidos, bloqueo en raíz, cambio de pestañas, búsqueda sin tildes, teclado (`Enter`/`Esc`) y lienzo vacío.
- **`doc/FEATURE_TREE.md`:** actualizado literalmente el bloque del menú contextual (cero resúmenes).

---

## 📌 [Fase 5.3 — Release `v3.3`] — 2026-12-30: Estilos reutilizables, atributos, enlaces internos y detalles colapsables

### 🎯 Objetivo y Motivación
Completar la **Release `v3.3`** de `doc/PLAN_MEJORAS_V3.md` cerrando las brechas `#06b`, `#10`, `#09` y `#17` frente a Freeplane 1.7 sin romper compatibilidad con mapas existentes.

### 🚀 Cambios Realizados
- **`#06b` Estilos nombrados, por nivel y modo Básico/Avanzado:**
  - `src/types/mindmap.ts` + `src/hooks/useMindMapStore.ts`: `NamedNodeStyle`, `customStyles`, `levelStylesEnabled`, `levelStyles`, acciones `createNamedStyleFromNode`, `applyNamedStyle`, `deleteNamedStyle`, `saveLevelStyleFromNode`, `clearLevelStyle`, `clearAllLevelStyles`, `applyLevelStylesToMap` y `toggleLevelStyles`.
  - `src/components/organisms/toolpanel/ToolPanel.tsx` + `FormatTab.tsx`: conmutador `[Básico | Avanzado]` persistido en `freemind_inspector_mode_v1` (en `Básico` oculta `Nubes`, bordes avanzados, aristas locales y atributos) y nueva sección **`Estilos Nombrados y por Nivel`** (incluye botón `×` por nivel marcado para quitar el visto `✓` sin afectar a los demás y botón **`Limpiar`** junto a `Aplicar por Nivel al Mapa`, ambos reversibles con Undo/Redo).
- **`#10` Atributos estructurados (`clave = valor`):**
  - `src/types/mindmap.ts`, `ContentTab.tsx`: `NodeAttribute` (`text`/`number`/`date`/`link`), sección **`Atributos (Clave = Valor)`** con reordenamiento, tipo y visibilidad `hideAttributes`.
  - `NodeBadgesBar.tsx`, `UnifiedTopBar.tsx`, `FilterBar.tsx`, `useSearchFilter.ts`: tabla compacta en lienzo (enlaces clicables), toggle global `hideAllAttributes` en `[Vista ▾]`, pill **`Con Atributos`** y búsqueda por clave/valor.
  - `freeplaneConverter.ts` + `outlineExporter.ts`: round-trip XML `<attribute NAME VALUE TYPE/>` en `.mm` y tabla Markdown.
- **`#09` Enlaces internos (`#NodeID`, `node:<id>`, `map:<mapId>#<nodeId>`) y enlaces inline:**
  - Nuevo helper `src/utils/internalLinks.ts` (`parseInternalLink`, `isInternalLinkHref`, `parseInlineMarkdownLinks`).
  - `useMindMapStore.ts` + `MindMapCanvas.tsx` + `CanvasContextMenu.tsx`: `linkAnchorNodeId`, `Fijar Ancla de Enlace`, `Enlazar hacia Ancla`, despliegue automático de ancestros + vuelo de cámara (`navigateToInternalNode`) y salto entre mapas guardados (`navigateToMapLink` vía `loadMapById`).
  - `ContentTab.tsx` + `NodeHeaderRow.tsx` + `NodeBadgesBar.tsx`: selector rápido *"Enlazar a nodo interno..."* y enlaces Markdown inline `[texto](url|#id)` clicables en título y cuerpo.
- **`#17` Detalles colapsables por nodo y modo `Minimizar nodo`:**
  - `bodyCollapsed` (triángulo `▾`/`▸` individual sobre `body` + botón en `ContentTab`) y `minimized` (título truncado `•••` + tooltip flotante completo en hover, switch en `ContentTab` y opción en `CanvasContextMenu`).
- **Tests:** creado `src/utils/__tests__/v33Features.test.ts` (cubriendo `#06b`, `#10`, `#09` y `#17`).
- **Docs:** actualizados `doc/PLAN_MEJORAS_V3.md`, `doc/COMPARATIVA_FREEPLANE.md` y `doc/FEATURE_TREE.md` (cero resúmenes).

---

## 📌 [Fase 5.2.5] — 2026-12-30: Sección colapsable `Nodos Flotantes` en `OutlineView`

### 🎯 Objetivo y Motivación
Mostrar los nodos flotantes libres en el Panel de Esquema siguiendo el patrón más claro del sector (XMind / MindManager), aprobado en `propuesta_flotantes_en_esquema.svg`: agrupados al final del árbol principal, fuera de la numeración automática y con reincorporación en 1 clic.

### 🚀 Cambios Realizados
- **`src/components/OutlineView.tsx`:** añadida sección colapsable **`Nodos Flotantes`** (visible solo cuando existen flotantes) con divisor punteado ámbar, contador numérico, etiqueta `Sin numerar`, icono distintivo ámbar `StickyNote`, filtrado integrado con el buscador del esquema, exclusión de duplicados del árbol principal y botón hover **`Reincorporar al árbol`** (`CornerUpLeft`, prop `onReattachFreeNode`).
- **`src/App.tsx`:** cableado `onReattachFreeNode={(id) => handleToggleFreeFloating(id)}` desde `useMindMapStore` hacia `<OutlineView />`.
- **`src/components/__tests__/OutlineView.test.tsx`:** 3 tests unitarios cubriendo ocultamiento sin flotantes, exclusión de numeración, plegado/desplegado, búsqueda integrada, selección y `onReattachFreeNode`.
- **`doc/FEATURE_TREE.md` + `doc/manual/02-nodos-esquema-e-historial.md`:** documentada la nueva sección `Nodos Flotantes` en `OutlineView`.

---

## 📌 [Docs — Regla global de cero resúmenes en `FEATURE_TREE.md`] — 2026-12-30

### 🎯 Objetivo y Motivación
Fijar como regla permanente obligatoria para todos los agentes que `doc/FEATURE_TREE.md` nunca debe resumir opciones, controles, parámetros ni comandos.

### 🚀 Cambios Realizados
- **`AGENTS.md`:** añadida en `## Global rules (user-mandated)` la prohibición estricta de resumir en `doc/FEATURE_TREE.md` (sin *"etc."*, *"entre otros"*, *"parámetros contextuales"* ni conteos sin desglosar; cada opción debe listarse literalmente con sus etiquetas, rangos, pasos y valores por defecto).

---

## 📌 [Fase 5.2.4] — 2026-12-30: Segundo color en arista local `Doble` y `Grosor de la Arista`

### 🎯 Objetivo y Motivación
Alcanzar paridad entre `Estilos → Aristas y Propagación` (`NodeEdgeSection.tsx`) y `Mapa → Aristas Globales` (`ThemeTab.tsx`) para las propiedades `edgeSecondaryColor` y `edgeWidth`, que ya estaban soportadas en `MindNode`, `MindMapCanvas.tsx` y `extractNodeStyleBundle`.

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/format/NodeEdgeSection.tsx`:** añadido `<ColorPicker label="Color de la segunda línea" />` dentro del bloque `Estilo de Línea → Doble` (con `Reset`) y `<SliderInput label="Grosor de la Arista" />` (`1–8 px`, paso `0.5`, badge `Auto` y `Reset`) debajo de `Color de la Arista`.
- **`src/components/organisms/toolpanel/format/__tests__/NodeEdgeSection.test.tsx`:** añadidos 2 tests unitarios cubriendo visibilidad/edición/limpieza de `edgeSecondaryColor` y ajuste/reset de `edgeWidth`.
- **`doc/FEATURE_TREE.md` + `doc/manual/04-estilos-formas-tramas-y-sombras.md`:** documentados ambos controles en §4.5 y desglosados en `FEATURE_TREE.md` los 6 estilos de línea con sus rangos, pasos y valores por defecto exactos en los 4 bloques (§1 `Aristas`, `FormatTab → NodeEdgeSection`, `CloudsTab → BorderStyleControls` con grosor `0–10px` y `ThemeTab → Aristas Globales`), eliminando todo texto *"parámetros contextuales"* sin abrir.

---

## 📌 [Docs — Sincronización total y SVGs v3.2] — 2026-12-30

### 🎯 Objetivo y Motivación
Completar la alineación de toda la documentación principal, técnica y diagramas SVG del repositorio con las capacidades entregadas en `v3.0–v3.2` (Fases 5.0–5.2.3).

### 🚀 Cambios Realizados
- **`README.md`:** conteo real de `369` iconos, sección de **Layouts polares y mapas híbridos por rama**, novedades de `v3.1–v3.2` (split `[ + Hijo | ▾ ]`, Modo Selección, Unir/Dividir, Ordenar, `+1`/`−1`, Copiar/Pegar formato, Nodos Resumen, Numeración automática, Nodos Flotantes), `CHILD_NODES_LAYOUT` en tabla `.mm` y nuevos atajos.
- **`doc/FEATURE_TREE.md`:** auditoría completa de **cero resúmenes** contra `src/`: expandidas píldora central (`[ + Hijo | ▾ ]`, `+1`/`−1`, `Crosshair`), menú contextual + barra flotante multi-selección, `FormatTab` sección 5 y `ThemeTab` sección 2 (8 direcciones, 3 alineaciones, 2 densidades, herencia/reset y numeración), presets literales de Horquilla/Rectángulo/Cuadrado/Óvalo, **7 formas + 4 perfiles + 6 estilos de línea** en `NodeEdgeSection`, 9 botones exactos de `NotesTab`, 12 categorías + 8 quick tags + 16 colores de `ColorPicker` en `IconsTab` y las **7 categorías + 22 plantillas literales** de `TemplatesModal`.
- **`doc/COMPARATIVA_FREEPLANE.md`:** actualizadas como **✅ Implementadas** las brechas cerradas en `v3.1–v3.2` (`#01`, `#02`, `#03`, `#04`, `#05`, `#07`, `#08`, `#11`) y como **🟡 Parciales** `#06` (`#06a` listo) y `#19` (handlers conectados).
- **`doc/MANUAL_DE_USUARIO.md`:** alineados iconos (`369`), los 8 nombres reales de `THEMES`, `UnifiedTopBar`, `CanvasContextMenu`, `FormatTab`, layouts polares + motor híbrido (`CHILD_NODES_LAYOUT`) y tabla maestra de atajos.
- **`AGENTS.md`, `doc/PROJECT_ARCHITECTURE.md`, `doc/INTERFACE_SPEC.md`, `doc/GUIA-ESTUDIO.md`:** incorporados `hybridLayout.ts`, `nodeNumbering.ts`, `CanvasSummariesLayer.tsx`, `FormatTab` (5 secciones), `ThemeTab` unificado y conteo de `369` iconos.
- **`doc/img/manual/manual-tour-interfaz.svg`:** actualizada píldora central (`[ + Hijo | ▾ ]`, `+1`/`−1`, `⊕`), añadido ejemplo de `{ Nodo Resumen` y `✥ Nodo Flotante`.
- **`doc/img/diagramas/layouts.svg`:** rediseñado para mostrar las 8 direcciones del motor híbrido (`4×2`), los 2 modos polares (`Radial ●` vs `Circular ○`) y la tarjeta de modificadores (`Alineación`, `Densidad 1×/2×`, `↶ Heredar`, `Reset global` y `CHILD_NODES_LAYOUT`).

---

## 📌 [Docs — Sincronización `doc/manual/` v3.0–v3.2] — 2026-12-30

### 🎯 Objetivo y Motivación
Alinear los 8 archivos desactualizados de `doc/manual/` con todo lo implementado entre `v3.0` y `v3.2` (Fases 5.0–5.2.3), eliminando notas obsoletas sobre hallazgos ya resueltos y documentando las nuevas capacidades verificadas directamente en el código fuente.

### 🚀 Cambios Realizados
- **`doc/manual/01-interfaz-y-navegacion.md`:** botón split único `[ + Hijo | ▾ ]` (Hijo / Hermano / Nodo Flotante), controles `+1`/`−1`, botón cruz `Crosshair` (Modo Selección), capa `CanvasSummariesLayer`, barra flotante multi-selección (`top-3`), *marquee*, `Ctrl/Cmd+Clic` para nodo flotante y atajos reales (`Ctrl+S`, `F11`, `?`, `Ctrl+-/0/+`, `Ctrl+A`, `Alt+S`, `Alt+Shift+C/V`).
- **`doc/manual/02-nodos-esquema-e-historial.md`:** ampliada tabla de `CanvasContextMenu` (27 entradas + 4 en lienzo vacío), subsección de capacidades estructurales `v3.1–v3.2` (selección múltiple, unir/dividir, ordenar hijos, `+1`/`−1` y pin `alwaysUnfolded`, nodos resumen `{`/`[`/`|`, nodos flotantes y numeración jerárquica), prefijo numérico en `OutlineView` y tabla consolidada de atajos.
- **`doc/manual/04-estilos-formas-tramas-y-sombras.md`:** actualizada `FormatTab` a 5 secciones incorporando **`Disposición de Hijos y Numeración`** (`ChildLayoutSelector mode="branch"`, herencia y botón `↶ Heredar`) y Copiar/Pegar formato (`Alt+Shift+C/V`).
- **`doc/manual/05-notas-iconos-nubes-y-mapa.md`:** actualizado `ThemeTab` al selector unificado (`Radial ●`/`Circular ○` + `4×2` + Alineación + Densidad `1×/2×` + `Restablecer todo el árbol y ramas` + numeración automática) y ampliada §5.6 con el **motor híbrido de 2 pasadas (`hybridLayout.ts`)**, comparativa Radial vs Circular y posicionamiento de nodos resumen/flotantes.
- **`doc/manual/06-filtros-plantillas-y-guardado.md`:** migradas las 4 referencias heredadas (`warm*`/`emerald*` → `sunset`/`forest`) y actualizada la nota técnica de `themeId`.
- **`doc/manual/08-exportacion-e-importacion.md`:** margen PDF por defecto actualizado a `8 mm`, soporte real `onDragOver`/`onDrop` en importación y atributo XML `CHILD_NODES_LAYOUT` en `.mm`.
- **`doc/manual/09-referencia-rapida-y-atajos.md`:** tabla maestra de atajos y tabla de catálogos actualizadas (`hybridLayout`, `nodeNumbering`, `braceStyle`, `369` iconos).
- **`doc/manual/README.md`:** tabla de contenidos y estado sincronizados hasta `v3.2`.

---

## 📌 [Fase 5.2.3] — 2026-12-30: Botón split único `[ + Hijo | ▾ ]` para crear nodos

### 🎯 Objetivo y Motivación
Ahorrar espacio horizontal en la píldora central de `UnifiedTopBar` y hacer visible el acceso a **`Nodo Flotante (Post-it)`** (implementando `propuesta_boton_unico_nodos.svg`).

### 🚀 Cambios Realizados
- **`src/components/UnifiedTopBar.tsx` + `src/App.tsx`:** unificados `+ Hijo` y `+ Hermano` en un solo botón split azul **`[ + Hijo | ▾ ]`**. El clic directo crea un hijo; la flecha `▾` despliega **`Nodo Hijo (Tab)`**, **`Nodo Hermano (Enter)`** y **`Nodo Flotante (Post-it · Ctrl+Clic)`**.
- **`src/components/__tests__/UnifiedTopBar.test.tsx`:** actualizada la aserción de la barra compacta y añadido test del desplegable `Hijo / Hermano / Nodo Flotante`.

---

## 📌 [Fase 5.2.2] — 2026-12-30: Selector de Layouts unificado (Opción B: Dirección + Ajustes)

### 🎯 Objetivo y Motivación
Eliminar la saturación de 24 botones pequeños, los 4 iconos `⊞` idénticos en `Mapa → Diseño del Árbol (Layout)` y los posibles conflictos entre `mindMap.layout` y `root.childLayout` (implementando la **Opción B** aprobada en `propuesta_3_alternativas_layouts.svg`).

### 🚀 Cambios Realizados
- **`src/components/molecules/ChildLayoutSelector.tsx`:** rediseñado a **Dirección (8 botones `4×2` con iconos SVG direccionales)** + **Alineación del padre (`Inicio / Centro / Fin`)** + **Densidad (`Simple 1× / Doble 2×`)**, con `mode="global" | "branch"` y helper `layoutTypeToChildLayout`.
- **`src/hooks/useMindMapStore.ts`:** `updateMapLayout` limpia `root.childLayout = undefined` (evita bloquear `Radial`/`Circular` u otro layout global); nueva acción `updateGlobalChildLayout` que actualiza `root.childLayout` y sincroniza `mindMap.layout` en 1 snapshot.
- **`src/components/organisms/toolpanel/ThemeTab.tsx` + `ToolPanel.tsx`:** `Mapa → Diseño del Árbol` ahora muestra **`Radial ●` / `Circular ○`** + `<ChildLayoutSelector mode="global" />` (adiós a los 4 iconos `⊞` iguales).
- **`src/components/organisms/toolpanel/FormatTab.tsx`:** `ChildLayoutSelector` queda exclusivamente en `mode="branch"` (sin switch duplicado `Global / Rama`).
- **`src/hooks/useMindMapStore.ts` + `ThemeTab.tsx` + `ToolPanel.tsx`:** añadida acción `resetAllBranchLayouts()` y botón **`Restablecer todo el árbol y ramas (N)`** en `Mapa → Diseño del Árbol` para limpiar todos los `childLayout` (raíz y ramas) en 1 snapshot de undo/redo.
- **`src/utils/hybridLayout.ts`:** corregido reparto en `both` (`Ambos ↔`) y `both-vertical` (`Ambos ↕`): cuando todos los hijos comparten el mismo `side` (p. ej. todos `right`), ahora alterna 50/50 automáticamente entre ambos lados.

---

## 📌 [Fase 5.2.1] — 2026-12-30: `ChildLayoutSelector` ampliado a 24 presets (4 × 6)

### 🎯 Objetivo y Motivación
Completar la matriz de disposiciones de nodos hijos siguiendo la propuesta aprobada `propuesta_selector_layouts_completo.svg`, incorporando **`Árbol arriba ↑`**, **`Ambos en vertical`**, **`Doble fila arriba`**, **`2 columnas laterales`** y el conmutador **`Global (Raíz) / Solo esta rama`**.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`:** ampliado `NodeChildLayoutFlow` con `'both-vertical'` y `'tree-up'`.
- **`src/utils/hybridLayout.ts`:** implementados `flow: 'both-vertical'` (arriba + abajo), `flow: 'tree-up'` (sangría ascendente) y `columns: 2` en `right`/`left` (2 columnas laterales sin colisiones); `'balanced-horizontal'` ahora resuelve a `both-vertical`.
- **`src/utils/freeplaneConverter.ts`:** soporte bidireccional XML para `BOTH_VERTICAL_*`, `TREE_UP_*` y `RIGHT/LEFT_*_2` (`replace` global `-`/`_`).
- **`src/components/molecules/ChildLayoutSelector.tsx` + `FormatTab.tsx` + `ToolPanel.tsx`:** rediseñado a **24 presets en 4 filas etiquetadas × 6 columnas** con iconos SVG y switch **`Global (Raíz) | Solo esta rama`**.
- **`src/utils/__tests__/v32Structures.test.ts`:** añadido test de invariante de 0 colisiones y round-trip `.mm` para los nuevos flujos (`tree-up`, `both-vertical`, `up/right/left` con `columns: 2`).

---

## 📌 [Fase 5.2 — v3.2] — 2026-12-30: Motor de Layouts Híbridos y Estructuras Profesionales

### 🎯 Objetivo y Motivación
Ejecutar el tercer release de [PLAN_MEJORAS_V3.md](PLAN_MEJORAS_V3.md) incorporando las 4 capacidades estructurales de mayor impacto (`#11`, `#02`, `#07`, `#08`) con retrocompatibilidad total (`undefined` = comportamiento previo).

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`:** añadidos `NodeChildLayoutFlow`, `NodeChildLayout`, `SummaryBraceStyle`, `SummaryNodeGroup` y `AutoNumberingMode`; propiedades `childLayout`, `autoNumbering`, `isSummaryNode` en `MindNodeBase`, y `summaries`, `autoNumbering` en `MindMap`.
- **`#11` Layout por Rama y Global (mapas híbridos):**
  - Nuevo `src/utils/hybridLayout.ts` (`hasAnyChildLayoutOverride`, `computeHybridMindMapLayout`) con motor recursivo de 2 pasadas (`measureSubtree` bottom-up + `placeSubtree` top-down) para `right`, `left`, `both`, `down`, `up` (con `columns: 1 | 2`) y `tree-down` sin colisiones.
  - Integrado en `src/utils/layoutEngine.ts` (solo se activa cuando algún nodo define `childLayout` y el layout no es `radial`/`circular`).
  - Exportación/importación bidireccional del atributo XML **`CHILD_NODES_LAYOUT`** en `src/utils/freeplaneConverter.ts`.
  - Nueva molécula `src/components/molecules/ChildLayoutSelector.tsx` (grilla `5×2` con iconos SVG, badge `Hereda:` y botón `Reset`), integrada en `FormatTab.tsx` y `Restablecer Disposición de Rama` en `CanvasContextMenu.tsx`.
- **`#02` Nodos Resumen (`Summary node`):**
  - Nueva capa SVG `src/components/organisms/canvas/CanvasSummariesLayer.tsx` (`curly` `{`, `bracket` `[`, `line` `|`).
  - `layoutEngine.ts` excluye nodos resumen del árbol normal y los ubica fuera de la llave (`braceGap: 52px`).
  - Store: `handleCreateSummaryNode`, `handleDeleteSummaryNode` y limpieza automática de `mindMap.summaries` en `handleDeleteNode`.
  - UI: botón **`Resumen`** en la barra flotante superior (`top-3`), **`Crear Nodo Resumen {`** en menú contextual, badge `{` en `NodeComponent` y comando en `⌘K`.
- **`#07` Numeración automática jerárquica:**
  - Nueva utilidad pura `src/utils/nodeNumbering.ts` (`toRoman`, `toLetters`, `computeNodeNumberingMap`) que excluye nodos resumen/flotantes y no muta `node.text`.
  - Store: `updateMapAutoNumbering`; controles globales en `ThemeTab.tsx`, override por rama en `FormatTab.tsx`, renderizado tabular en `NodeHeaderRow.tsx` + `OutlineView.tsx` y comandos en `⌘K`.
- **`#08` Nodos flotantes libres (Post-it):**
  - Store: `handleAddFreeNode`, `handleMoveFreeNode` (sin spamear historial durante arrastre), `handleToggleFreeFloating` y limpieza automática de `isFreeFloating`/`freePosition` en `handleReparentNode`.
  - `layoutEngine.ts` posiciona nodos flotantes (y sus subramas) sin dejar huecos en el árbol padre.
  - UI: `Ctrl/Cmd+Clic` en fondo vacío, asa de arrastre azul `✥` en `NodeComponent`, opción **`Hacer Nodo Flotante` / `Reincorporar al Árbol`** y **`Nuevo Nodo Flotante`** en menú contextual + `⌘K`.
- **Tests:** nueva suite `src/utils/__tests__/v32Structures.test.ts` (`6/6`) verificando mapas híbridos sin solapamientos, `CHILD_NODES_LAYOUT` XML round-trip, nodos resumen, numeración (`decimal`/`roman`/`letters` + exclusiones) y nodos flotantes.
- **Docs sincronizados:** `doc/PLAN_MEJORAS_V3.md` (`v3.2` → `✅ Completado`) y `doc/FEATURE_TREE.md`.
- **Verificación:** `tsc --noEmit` (`0` errores), `vite build` (`2415` módulos, `0` errores, `14.41s`), **`72/72` suites (`503/503` tests) en verde** (`vitest run --pool=forks --maxWorkers=2`).

---

## 📌 [Fase 5.1.3] — 2026-12-30: Fusión y División completa de contenido (`Join` / `Split`)

### 🎯 Objetivo y Motivación
Evitar la pérdida de contenido secundario al **Unir** o **Dividir** nodos: antes solo se fusionaba/dividía el título (`text`).

### 🚀 Cambios Realizados
- **`src/hooks/useMindMapStore.ts` (`handleJoinNodes`):** ahora fusiona `text`, `body` (con `separator`), `note` (con `\n\n---\n\n`), `tags` e `icons` (sin duplicados), `images`/`imageUrl` (hasta `MAX_NODE_IMAGES = 4` sin URLs repetidas), `link` (conserva o hereda el primero) y `progress` (promedio redondeado).
- **`src/hooks/useMindMapStore.ts` (`handleSplitNode`):** en modo sin cursor soporta título multilínea (repartiendo `body`, `note` e `images` sin pérdida hacia el último hijo), `body` multilínea (crea un hijo por línea), `note` con bloques separados por `---`, separación por coma (`,`) en `text`/`body` (permite revertir `Unir ,`) y separación por múltiples imágenes (`>= 2`).
- **`src/components/organisms/canvas/CanvasContextMenu.tsx`:** muestra **siempre** **`Dividir en Hijos`** (con badge `Alt+S`); si el nodo aún no tiene líneas, comas, notas con `---` ni `≥2` imágenes queda deshabilitado con tooltip explicativo.
- **`src/hooks/__tests__/v31Productivity.test.ts`:** 4 nuevos tests verificando fusión completa, división multilínea con reparto de contenido/imágenes, división desde `body` multilínea y ida y vuelta `Unir (, )` → `Dividir`.

---

## 📌 [Fase 5.1.2] — 2026-12-30: Modo Selección (`Crosshair`) en barra superior y menú contextual

### 🎯 Objetivo y Motivación
Permitir activar la selección múltiple con un solo clic (sin depender de `Shift`/`Ctrl`) mediante un botón en forma de cruz en la barra central y una entrada en el menú contextual.

### 🚀 Cambios Realizados
- **`src/hooks/useMindMapStore.ts`:** nuevo estado `isSelectionMode` (`false` por defecto) y acción `setIsSelectionMode`.
- **`src/hooks/useKeyboardShortcuts.ts`:** `Escape` ahora también desactiva `isSelectionMode`.
- **`src/components/UnifiedTopBar.tsx` + `src/App.tsx`:** nuevo botón en forma de cruz (`Crosshair`) junto a `⌘K` y la lupa en la píldora central, resaltado en azul cuando está activo.
- **`src/components/organisms/canvas/CanvasContextMenu.tsx`:** nueva opción **`Modo Selección`** (con badge `Activo`) tanto en el menú de nodo como en el de fondo vacío.
- **`src/components/MindMapCanvas.tsx`:** cursor `cursor-crosshair`, arrastre de caja *marquee* sin `Shift`, clic simple para alternar selección de nodos y barra superior `top-3` con estado `Modo selección · Arrastra o haz clic en nodos` cuando hay `< 2` seleccionados.

---

## 📌 [Fase 5.1.1] — 2026-12-30: Rediseño visual de la barra flotante de selección múltiple

### 🎯 Objetivo y Motivación
Corregir el salto de línea en la barra flotante contextual (`left-1/2 -translate-x-1/2` sin `w-max`/`whitespace-nowrap`), eliminar etiquetas crudas como `(\n)` y unificar el estilo visual con los tokens `--sp-*` del editor.

### 🚀 Cambios Realizados
- **`src/components/MindMapCanvas.tsx`:** barra en píldora `rounded-full` posicionada en `top-3 left-1/2 -translate-x-1/2` (sin colisionar con el MiniMapa/zoom inferior derecho y alineada con los botones flotantes `Esquema`/`Propiedades`), con `w-max max-w-[calc(100%-24px)] overflow-x-auto whitespace-nowrap`, tokens `--sp-pop`/`--sp-text`/`--sp-border`/`--sp-bg2`/`--sp-hover`, todos los controles con `shrink-0 whitespace-nowrap`, grupo compacto **`Unir | ,`** (tooltip `"Unir en líneas nuevas"` / `"Unir separados por coma"`), botones redondeados **`Copiar estilo`**, **`Pegar estilo`**, **`Eliminar`** y cierre `×`.

---

## 📌 [Fase 5.1 — v3.1] — 2026-12-30: Productividad Estructural y Edición Masiva

### 🎯 Objetivo y Motivación
Ejecutar el segundo release de [PLAN_MEJORAS_V3.md](PLAN_MEJORAS_V3.md) incorporando los 5 bloques de productividad diaria (`#01`, `#04`, `#05`, `#03` y `#06a`) con total retrocompatibilidad y 1 solo snapshot de undo/redo por operación masiva.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`:** añadido `alwaysUnfolded?: boolean` en `MindNodeBase` y exportados `NodeJoinSeparator`, `SortChildrenCriterion` y `SortDirection`.
- **`src/hooks/useMindMapStore.ts`:**
  - **#01 Selección múltiple:** estado `selectedNodeIds: string[]` sincronizado con `selectedNodeId`; acciones `setSelectedNodeIds`, `toggleNodeSelection`, `selectRangeSiblings`, `selectAllNodes`, `updateNodesBatch`. `updateNode` enruta automáticamente propiedades no únicas a edición en lote en 1 snapshot (excluyendo `text`, `body`, `note`, `link`, `imageUrl`, `images`); `handleDeleteNode()` borra en lote los no-raíz seleccionados.
  - **#04 Unir y Dividir:** `handleJoinNodes` (separadores `\n`, `' '`, `', '`; reasigna hijos anti-ciclo/sin duplicados y remapea conectores evitando *self-loops*) y `handleSplitNode` (modo cursor → hermano o hijo si raíz; modo multilínea → hijos).
  - **#05 Ordenar hijos:** `handleSortChildren` por `alpha` (`localeCompare('es', { numeric: true, sensitivity: 'base' })`), `progress` (`undefined → -1`) y `date` (`updatedAt`/`createdAt`/ID timestamp), `asc`/`desc` y opción recursiva.
  - **#03 Plegado progresivo y `Siempre desplegado`:** `handleToggleAlwaysUnfolded` (protege contra plegado manual y `handleFoldAll`), `handleUnfoldOneLevel` (`+1` capa más superficial plegada) y `handleFoldOneLevel` (`−1` capa más profunda visible, omitiendo `alwaysUnfolded`).
  - **#06a Copiar y Pegar formato:** estado `styleClipboard` + `handleCopyFormat` / `handlePasteFormat` reutilizando `extractNodeStyleBundle` sobre 1 nodo o toda la selección múltiple.
- **Atajos y UI:**
  - `src/hooks/useKeyboardShortcuts.ts`: `Ctrl/Cmd+A`, `Alt+Shift+C` y `Alt+Shift+V` respetando guards de inputs, modales y presentación.
  - `src/components/molecules/node/NodeHeaderRow.tsx` y `src/components/NodeComponent.tsx`: `Alt+S` en el `<textarea>` para dividir en cursor, halo azul secundario para selección múltiple e icono pin verde (`Siempre desplegado`).
  - `src/components/MindMapCanvas.tsx`: selección por `Ctrl/Cmd+clic` y `Shift+clic`, caja *marquee* (`Shift` + arrastre en fondo vacío), barra flotante contextual con ≥2 nodos seleccionados (`Unir (\n)`, `Unir (, )`, `Copiar estilo`, `Pegar estilo`, `Eliminar`, `×`) y cableado al menú contextual.
  - `src/components/organisms/canvas/CanvasContextMenu.tsx`: opciones condicionales para copiar/pegar formato, unir seleccionados, dividir multilínea en hijos, ordenar hijos (`A→Z` / `Progreso`), desplegar `+1` / plegar `−1` y `Siempre Desplegado`.
  - `src/components/UnifiedTopBar.tsx`, `src/components/Modals/CommandPaletteModal.tsx` y `src/App.tsx`: botones compactos `+1` / `−1` y comandos `v3.1` registrados en la paleta `⌘K`.
- **Tests:** nueva suite `src/hooks/__tests__/v31Productivity.test.ts` (`11/11`) y 2 nuevos casos en `src/hooks/__tests__/useKeyboardShortcuts.test.ts` (`12/12`, incluyendo limpieza de `selectedNodeIds`/`styleClipboard` en `resetStore`).
- **Docs sincronizados:** `doc/PLAN_MEJORAS_V3.md` y `doc/FEATURE_TREE.md`.
- **Verificación:** `tsc --noEmit` (`0` errores), `vite build` (`2411` módulos, `0` errores, `1m 31s`), **`71/71` suites (`493/493` tests) en verde** (`vitest run --pool=forks --maxWorkers=2`).

---

## 📌 [Fase 5.0 — v3.0] — 2026-12-29: Pulido, Deuda Técnica y Cierre de Auditoría

### 🎯 Objetivo y Motivación
Completar el primer release de [PLAN_MEJORAS_V3.md](PLAN_MEJORAS_V3.md) cerrando los 6 hallazgos detectados durante la auditoría exhaustiva del manual (`doc/manual/`).

### 🚀 Cambios Realizados
- **3.0.1 Atajos conectados:** `Ctrl+S` (guardar), `F11` (pantalla completa) y `?` (`ShortcutsModal`) en `src/hooks/useKeyboardShortcuts.ts` + `src/App.tsx`; `Ctrl+-` / `Ctrl+0` / `Ctrl++` (zoom del lienzo) en `src/components/MindMapCanvas.tsx` (todos respetando guards de inputs y presentación).
- **3.0.2 Conteo real de iconos:** `src/components/UnifiedTopBar.tsx` reemplaza `500+` por `{TOTAL_VECTOR_ICONS_COUNT}` (`369`).
- **3.0.3 Plantillas válidas:** `src/utils/additionalTemplates.ts` migra `'warm'` → `'sunset'` (`map-customer-journey`, `map-content-creator`) y `'emerald'` → `'forest'` (`map-financial-budget`, `map-health-wellness`).
- **3.0.4 Presentación Clásica:** `PresentationMode.tsx` actualiza la etiqueta del interruptor a *«Radar MiniMapa Superior»*.
- **3.0.5 PDF e Importación:** `PdfExportModal.tsx` inicia con margen **`8 mm`** (`Estándar`) y corrige la descripción de las marcas de corte de `15 mm`; `ExportImportModal.tsx` implementa `onDragOver`/`onDragLeave`/`onDrop` reales con `processImportFile`.
- **3.0.6 Limpieza:** eliminada la unión `'docs'` sin usar en `PresentationExportModal.tsx`.
- **Tests:** nuevos casos en `useKeyboardShortcuts.test.ts`, `ExportImportModal.test.tsx`, `TemplatesModal.test.tsx` y `PdfExportModal.test.tsx`; actualizado `src/App.test.tsx` para verificar `UnifiedTopBar` (`Menú principal` + `BLANK_MAP.title`) en lugar de la antigua `MenuBar`.
- **Docs sincronizados:** `doc/FEATURE_TREE.md`, `doc/PLAN_MEJORAS_V3.md` y `doc/manual/README.md`.
- **Verificación:** `tsc --noEmit` (`0` errores), `vite build` (`2411` módulos, `0` errores), **`70/70` suites (`480/480` tests) en verde** (`vitest run --pool=forks`: 69/70 en la corrida completa + `src/App.test.tsx` `3/3` tras actualizarlo).

---

## 📌 [Fase 4.106] — 2026-12-29: Mock de `jsPDF.save` en `pdfExporter.test.ts` y Limpieza de PDF Temporal

### 🎯 Objetivo y Motivación
Evitar que la ejecución de tests (`vitest`) genere el archivo residual `Mapa_de_Prueba_Vectorial.pdf` en la raíz del proyecto.

### 🚀 Cambios Realizados
- **`src/utils/__tests__/pdfExporter.test.ts`**: Añadido `vi.mock('jspdf', ...)` extendiendo la clase real `actual.jsPDF` para interceptar `this.save` (verifica llamada con `'Mapa_de_Prueba_Vectorial.pdf'` sin escribir a disco).
- Eliminado `Mapa_de_Prueba_Vectorial.pdf` de la raíz del proyecto (`Test-Path` → `False` tras ejecutar la suite `13/13`).

---

## 📌 [Fase 4.105] — 2026-12-29: Plan Maestro de Mejoras v3 (`doc/PLAN_MEJORAS_V3.md`)

### 🎯 Objetivo y Motivación
Convertir el análisis comparativo frente a Freeplane 1.7 y los hallazgos de auditoría del manual en una hoja de ruta técnica ejecutable por fases (`v3.0` → `v3.5`).

### 🚀 Cambios Realizados
- **`doc/PLAN_MEJORAS_V3.md`**: Nuevo plan detallado en **6 releases** (`v3.0` pulido/deuda técnica, `v3.1` edición masiva y productividad, `v3.2` layouts híbridos y estructuras pro, `v3.3` estilos/atributos/enlaces internos, `v3.4` búsqueda/fórmulas/tareas, `v3.5` cifrado/pestañas/atajos) con diagrama Mermaid de dependencias, modelos TypeScript, archivos exactos, riesgos, matriz de priorización, enlaces a las 20 infografías SVG y protocolo de verificación.
- **`doc/mejoras.md`**: Añadida sección `4. Siguiente Etapa — Plan de Mejoras v3` enlazando `PLAN_MEJORAS_V3.md` y `COMPARATIVA_FREEPLANE.md`.

---

## 📌 [Fase 4.104] — 2026-12-29: Layout por Rama y Global (`#19`) en Comparativa Freeplane

### 🎯 Objetivo y Motivación
Incorporar el **Selector de Disposición de Nodos Hijos (`Child Nodes Layout`)** identificado por el usuario como brecha de **Prioridad Alta** (mapas híbridos: layout global + override por rama, dirección y alineación, herencia automática y `Restablecer`).

### 🚀 Cambios Realizados
- **`doc/img/comparativa-freeplane/19-layout-por-rama-hibrido.svg`**: Nueva infografía SVG (`960×540`, paleta azul `PRIORIDAD ALTA`) mostrando el selector por rama/global y un mapa híbrido real con 3 layouts conviviendo a la vez.
- **`doc/img/comparativa-freeplane/19b-layout-por-rama-diseno-detallado.svg`**: Copiada desde artifacts (`1200×820`) con el diseño técnico detallado del selector `ChildLayoutSelector`, el motor recursivo en 2 pasadas (`measureSubtree` + `placeSubtree`) y el resultado híbrido de 4 disposiciones sin colisiones.
- **`doc/COMPARATIVA_FREEPLANE.md`**: Añadido el ítem **#11** en **Prioridad Alta** (`11 ítems`, total **19 apartados / 20 SVGs**), enlazado `19b`, renumerada **Prioridad Media** (`12–19`), actualizada la matriz §2 y añadido en la Hoja de Ruta §5.

---

## 📌 [Fase 4.103] — 2026-12-29: Galería de 18 Infografías SVG para `doc/COMPARATIVA_FREEPLANE.md`

### 🎯 Objetivo y Motivación
Ilustrar visualmente cada uno de los **18 apartados del punto 4** (10 de Prioridad Alta y 8 de Prioridad Media) de [COMPARATIVA_FREEPLANE.md](COMPARATIVA_FREEPLANE.md) con infografías editoriales coherentes y verificadas como XML válido.

### 🚀 Cambios Realizados
- **`doc/img/comparativa-freeplane/`**: Creada carpeta con **18 archivos SVG (`960×540`)** (`01-seleccion-multiple.svg` a `18-atajos-personalizables.svg`) validados **`18/18 XML OK`**.
- **`doc/COMPARATIVA_FREEPLANE.md`**: Enlazada la infografía SVG correspondiente debajo de cada uno de los 18 apartados del punto 4.

---

## 📌 [Fase 4.102] — 2026-12-29: Documento Comparativo y Roadmap (`doc/COMPARATIVA_FREEPLANE.md`)

### 🎯 Objetivo y Motivación
Registrar el análisis comparativo completo entre **Freeplane 1.7** y **FreeMind Map Studio** como documento de referencia para priorizar futuras mejoras sin saturar la interfaz.

### 🚀 Cambios Realizados
- **`doc/COMPARATIVA_FREEPLANE.md`**: Nuevo documento con matriz comparativa de 10 dominios, fortalezas actuales de FreeMind Map Studio, brechas priorizadas (**10 Alta**, **8 Media**, **Baja / No aplica**) y **Top 5** recomendado de hoja de ruta.

---

## 📌 [Fase 4.101] — 2026-12-29: Manual Exhaustivo Completo — Tanda 3 Final (`08`, `09`, `README.md`)

### 🎯 Objetivo y Motivación
Cerrar el manual exhaustivo por capítulos en `doc/manual/` con **cero resúmenes** y verificación directa contra `src/` (**10 archivos**: índice maestro + 9 capítulos sumando **3,586 líneas** de contenido técnico).

### 🚀 Cambios Realizados
- **`doc/manual/08-exportacion-e-importacion.md`** (342 líneas, 16 archivos fuente): `ExportMenuItems`, `PdfExportModal` + `pdfExporter.ts` (7 papeles, 3 orientaciones, default real `6 mm`, 5 mosaicos, marcas `.cut-mark` y 3 salidas), `ImageExportModal` + `imageExporter.ts`/`outlineExporter.ts` (PNG/JPEG/SVG `1x`/`2x`/`4x`, 4 formatos de esquema, 5 checkboxes y matices OPML), `PresentationExportModal` (`.odp`, `.pptx`, `.mp4`/`.webm` `1080p`/`720p` 30 FPS, duración individual `1–60 s`, cámara continua automática en `dynamic`/`elaborate` con `≥ 2` slides) y `ExportImportModal` (`.mm`, `_portable.html`, `.md`, `.opml`, `.json` e importación).
- **`doc/manual/09-referencia-rapida-y-atajos.md`** (279 líneas): chuleta maestra consolidada con atajos por contexto (y comparativa con los 17 de `ShortcutsModal`), catálogos y límites reales (`369` iconos Lucide, `22` plantillas + `BLANK_MAP`, `297` SVGs, `18` fuentes, `64` pasos, `75` propiedades de estilo), tabla maestra de formatos E/S, las **5 claves `localStorage`** y rangos numéricos clave.
- **`doc/manual/README.md`**: índice maestro con conteo exacto de líneas por capítulo, guía rápida de búsqueda, hallazgos reales de auditoría y enlaces a la documentación complementaria.
- **`doc/MANUAL_DE_USUARIO.md`**: añadido bloque destacado al inicio enlazando al nuevo manual exhaustivo en `doc/manual/README.md`.

---

## 📌 [Fase 4.100] — 2026-12-28: Manual Exhaustivo — Tanda 2 (`04`, `05`, `06`)

### 🎯 Objetivo y Motivación
Completar la segunda tanda del manual por capítulos en `doc/manual/` con **cero resúmenes** y verificación directa contra `src/` (7 capítulos listos sumando **2,965 líneas** junto con `01–03` y `07`).

### 🚀 Cambios Realizados
- **`doc/manual/04-estilos-formas-tramas-y-sombras.md`** (446 líneas, 38 archivos fuente): `FormatTab` completo, las **10 formas** con todas sus cualidades/sliders/fórmulas, **5 modos de fondo** y **8 tramas SVG**, **6 estilos de borde** (incl. `Doble` con 2 colores), **7 aristas locales** (`hidden` solo global), **4 perfiles Ribbon**, comparativa local vs global, las **75 propiedades** de `extractNodeStyleBundle` y tabla consolidada de las **6 sombras independientes**.
- **`doc/manual/05-notas-iconos-nubes-y-mapa.md`** (472 líneas, 23 archivos fuente): `NotesTab` + sintaxis Markdown (`MarkdownView` vs `renderMarkdownToHTML`), `IconsTab` + `IconPackModal` con las **12 categorías y conteo real exacto (`369` iconos `lucide-icons/lucide · ISC`)**, `CloudsTab` + `CanvasCloudsLayer` (6 formas, `box`/`hull`, Sombra #4), las **6 secciones de `ThemeTab`**, **8 `THEMES`**, **12 `BACKGROUND_PRESET_THEMES`**, **9 layouts** (incl. `tree-down`), y `ConnectorModal` (Sombra #6).
- **`doc/manual/06-filtros-plantillas-y-guardado.md`** (331 líneas, 22 archivos fuente): `FilterBar` (2 filas literales) + `useSearchFilter.ts`, `TemplatesModal` (`forceLight`, `TemplateMapPreview`, 7 categorías) + tabla **22/22 plantillas reales** de `ALL_TEMPLATES` (`74` etiquetas únicas) y `BLANK_MAP`, `SavedMapsModal` y todas las claves/normalizaciones de `localStorage`.

---

## 📌 [Fase 4.99] — 2026-12-28: Manual Exhaustivo — Tanda 1 (`01`, `02`, `03`)

### 🎯 Objetivo y Motivación
Completar la primera tanda del manual por capítulos en `doc/manual/` con **cero resúmenes** y verificación directa contra `src/` (4 capítulos listos sumando **1,716 líneas** junto con `07-presentaciones.md`).

### 🚀 Cambios Realizados
- **`doc/manual/01-interfaz-y-navegacion.md`** (444 líneas): anatomía del workspace (`MainEditorLayout`), `UnifiedTopBar` completo (`Menú ▾`, píldora central, `Auto-ordenar`, `Vista`, `Presentar`, `Exportar` / `ExportMenuItems`), los 3 temas de interfaz (`claro`/`oscuro`/`sepia` y sus 11 tokens CSS), `MindMapCanvas`, `MiniMap` (`S`/`M`/`L` en `mindmap_minimap_size`), `ZoomControls`, `StatusBar` y atajos globales (`useKeyboardShortcuts.ts`).
- **`doc/manual/02-nodos-esquema-e-historial.md`** (484 líneas): ciclo de vida del nodo (`useMindMapStore`, clonación de IDs, anti-ciclos `isDescendant`, 64 pasos), `NodeComponent`, las 14 opciones de `CanvasContextMenu`, `OutlineView`, los **75 comandos estáticos** y 9 pestañas de `CommandPaletteModal` (prefijos `>` y `@`), y `HistoryTimelineModal` con las **12 categorías** de `historyDiff.ts`.
- **`doc/manual/03-texto-tipografias-e-imagenes.md`** (377 líneas): las 4 secciones de `ContentTab`, `CompactTextToolbar`, Sombra #1 (texto) y Sombra #2 (imagen), `FontFamilySelector`, `FontGalleryModal` (7 grupos con conteos exactos), tabla de las **18 fuentes offline**, hasta **4 imágenes por nodo**, los **12 presets** uno por uno, brújula 3×3 (`ImagePositionCompass`), `NodeImagesBlock` y `VectorGalleryModal` (7 colecciones verificadas en disco: **297 SVGs**, colores de acento, categorías y licencias/GitHub).

---

## 📌 [Fase 4.98] — 2026-12-28: Capítulo Piloto Exhaustivo `doc/manual/07-presentaciones.md`

### 🎯 Objetivo y Motivación
Iniciar el manual exhaustivo por capítulos (`doc/manual/`) con **cero resúmenes** y **auditoría directa contra el código fuente**, comenzando por el subsistema de presentaciones (`Clásica`, `Dinámica` y `Elaborada 3D`).

### 🚀 Cambios Realizados
- **`doc/manual/07-presentaciones.md`**: Nuevo capítulo completo que documenta sin abreviaciones ni omisiones:
  - Comparativa de los 3 modos, accesos y tabla consolidada de atajos de teclado.
  - **Modo Clásica (`PresentationMode`)**: reglas exactas de auto-paginación de 3 fases (`280/450 chars`, `550 chars`, máx. `6` subtemas + `3` conectores), barra superior, navegación no lineal (`jumpHistory` / `Backspace`), Radar MiniMapa (incl. su posición real `top-2` centro superior y doble halo), barra inferior y los **10 bloques** del modal `Opciones (E)` con los 8 temas, 4 tamaños de imagen con dimensiones px, 3 escalas de título y 3 sliders tipográficos (`18–68px`, `12–36px`, `11–32px`).
  - **Modo Dinámica (`CanvasPresentationHUD` + `CanvasDrawingOverlay`)**: barra superior con undo/redo propio, píldora de 3 herramientas (con padding `30px` y mín. `160×100`), estado vacío, badges escalonados de `SlideFrame`, cajón `Nota Detallada (N)` con orden de prioridad y HUD inferior con `Filmstrip`.
  - **Modo Elaborada 3D (`ElaboratePresentationSystem` + `SpatialSlideCardComponent` + `SlideDetailModal`)**: los **5 acomodos** (`Espiral`, `Constelación`, `Matriz`, `Randómico`, `En Pila`) con sus parámetros reales y tarjetas de nota automáticas (`#f59e0b`), cámara inversa, trayectoria SVG, spotlight, zoom `0.15×–3.0×`, fondos ricos, manillas interactivas (`0.40×–3.00×`), los **6 bloques** de `Configuración Global (Modo Prezi)` (incl. velocidades `450`/`750`/`1100ms`) y los **6 bloques** de `SlideDetailModal` (`-180°..+180°`, `0.50x–2.50x`).
  - Resumen de exportación directa y auditoría explícita de los 9 archivos fuente verificados.

---

## 📌 [Fase 4.97] — 2026-12-28: Reescritura Completa de `doc/FEATURE_TREE.md`

### 🎯 Objetivo y Motivación
`doc/FEATURE_TREE.md` seguía congelado en `2026-11-05` (mostraba `MenuBar` + `ToolBar` antiguas, 6 modales, 3 bordes, 1 imagen y omitía tramas, formas detalladas, sombras, fuentes y galería vectorial). Se reescribió contra el código real actual de `src/`.

### 🚀 Cambios Realizados
- **`doc/FEATURE_TREE.md`**: Sincronizado al 100% con **Fases 0–4.96**, detallando: `UnifiedTopBar` (incl. `Plegar todas / Desplegar todas` en la píldora central), `FilterBar` (2 filas completas con 7 filtros de progreso, 5 pills de metadatos, 4 rangos de fecha y `Árbol Contextual`), interacciones directas de `MindMapCanvas` / `MiniMap` (paneo, zoom al cursor, drag-and-drop anti-ciclos, tirador arrastrable de curvatura en conectores y tamaños `S/M/L` persistidos), `OutlineView` completo, menú contextual real, **18 fuentes offline** (`FontGalleryModal`), **297 SVGs** (`VectorGalleryModal` + licencias/GitHub), **hasta 4 imágenes por nodo** (**12 presets** + brújula 3×3), **520+ iconos (`lucide-icons/lucide · ISC`)**, **10 formas** con cualidades, **8 tramas SVG**, **6 estilos de borde/línea**, **7 aristas** + **4 perfiles** (`Uniforme`, `Cónica`, `Huso`, `Reloj`), **6 sombras**, **9 layouts** (incl. `Árbol ↓`), **8 temas**, **12 fondos**, **desglose exhaustivo de los 13 modales completos** (sin resúmenes: `FontGalleryModal`, `VectorGalleryModal`, `IconPackModal`, `CommandPaletteModal`, `HistoryTimelineModal`, `PdfExportModal`, `ImageExportModal`, `PresentationExportModal`, `ExportImportModal`, `ConnectorModal`, `TemplatesModal`, `SavedMapsModal`, `ShortcutsModal`), **64 pasos de historial**, **`.mp4`/`.webm`**, el desglose control-por-control ampliado de las **6 pestañas del `ToolPanel`** y el detalle completo de los **3 modos de presentación y sus modales de ajustes** (`Opciones (E)` en Clásica, controles/herramientas de Dinámica, `Configuración Global (Modo Prezi)` + `SlideDetailModal` en Elaborada 3D).

---

## 📌 [Fase 4.96] — 2026-12-27: Badges de Tecnologías en la Cabecera del `README.md`

### 🎯 Objetivo y Motivación
Mostrar de un vistazo el stack tecnológico del proyecto directamente debajo de los badges de producto en la portada del repositorio.

### 🚀 Cambios Realizados
- **`README.md`**: Añadida una segunda fila de insignias Shields.io (`flat-square` con logos oficiales) para **React 19**, **TypeScript 5.8**, **Vite 6**, **Tailwind CSS v4**, **Zustand 5**, **Vitest**, **pnpm** y **Google Antigravity**.

---

## 📌 [Fase 4.95] — 2026-12-27: Actualización de Documentación (`README.md`, Manual y Arquitectura)

### 🎯 Objetivo y Motivación
Sincronizar la documentación principal con las funciones incorporadas en las **Fases 4.76–4.94** (18 fuentes offline + `FontGalleryModal`, Galería Vectorial de 297 SVGs con atribución GitHub/licencia, hasta 4 imágenes por nodo con brújula 3×3 y 12 presets, iconos `lucide-icons/lucide · ISC`, e historial de 64 pasos / selector `.mp4`/`.webm`).

### 🚀 Cambios Realizados
- **`README.md`**: Actualizados los puntos destacados de tipografías offline (18), galería vectorial (297 SVGs), hasta 4 imágenes por nodo (12 presets + brújula 3×3), iconos `Lucide · ISC` y video `.mp4` / `.webm`.
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizada la sección *Pestaña Contenido*, reescrita la sección `4. Motor de Imágenes Adjuntas` (1–4 ranuras, 12 presets, brújula 3×3, galería de 297 SVGs y licencias), añadido origen `lucide-icons/lucide · ISC` en la sección `7` y añadida nueva sección `8. Catálogo de Tipografías Libres Offline (18 Fuentes)`.
- **`doc/PROJECT_ARCHITECTURE.md`**: Actualizados inspector, 13 modales, 20 moléculas (+ `NodeImagesBlock` en `molecules/node/`), historial `40` → `64`, exportador `.mp4`/`.webm` y nuevas filas en la matriz (`utils/fonts.ts`, `utils/vectorGallery.ts`, `utils/nodeImages.ts`).

---

## 📌 [Fase 4.94] — 2026-12-27: Reemplazo de `Escalera` por `Arco` (Puente Visual a `0°`)

### 🎯 Objetivo y Motivación
Reemplazar el preset `Escalera` (`stairs`) por **`Arco` (`arc` — Puente Visual)**, una curva horizontal compacta sin solapamientos ni rotaciones (`0°`) que aprovecha mejor el espacio del nodo.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**, **`NodeImagesBlock.tsx`**, **`layoutEngine.ts`**, **`ContentTab.tsx`** y **`nodeImages.test.ts`**: Sustituido `'stairs'` (`Escalera`) por `'arc'` (`Arco`) con desfase vertical suave (`3: [12, 0, 12]`, `4: [14, 0, 0, 14]`), `gap-1.5` y rotación `0°`.

---

## 📌 [Fase 4.93] — 2026-12-27: Fix de Ancho y Espaciado en Modo `Por ranura` (`per-slot`)

### 🎯 Objetivo y Motivación
Corregir la separación horizontal/vertical excesiva cuando había 2 o más imágenes en una misma casilla lateral (`Derecha` / `Izquierda`) en modo `per-slot`, causada por estimar con `node.imageWidth * 2` en vez del `item.width` individual de cada ranura.

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: En modo `per-slot`, `estimateSlotBox` suma el `item.width` real de cada imagen (fallback `56px` lateral / `72px` vertical) y ajusta la contribución vertical lateral (`Math.max(0, box.h - 40)`).
- **`src/components/molecules/node/NodeImagesBlock.tsx`**: En modo `per-slot`, el tamaño por defecto por imagen es `56px` (lateral) / `72px` (vertical) en lugar de `node.imageWidth`.
- **`src/components/molecules/node/NodeHeaderRow.tsx`**: Centra verticalmente (`items-center`) la fila horizontal cuando hay imágenes laterales en `left` o `right`.

---

## 📌 [Fase 4.92] — 2026-12-27: Fix de Posición `Derecha` (`→`) de Imágenes en el Nodo

### 🎯 Objetivo y Motivación
Al elegir la posición **`Derecha`** (o en los presets **`Lados`** y **`Cruz`**), la imagen derecha se renderizaba debajo del texto porque estaba ubicada en `NodeBadgesBar`, que es hermano inferior de `NodeHeaderRow` dentro del `flex-col` de `NodeComponent`.

### 🚀 Cambios Realizados
- **`src/components/molecules/node/NodeHeaderRow.tsx`**: Movido `<NodeImagesBlock slot="right" />` dentro de la fila horizontal (`flex items-start`) inmediatamente a la derecha del bloque de título/cuerpo.
- **`src/components/molecules/node/NodeBadgesBar.tsx`**: Eliminado el `<NodeImagesBlock slot="right" />` duplicado (conserva `slot="bottom"`).

---

## 📌 [Fase 4.91] — 2026-12-27: Ampliación a 12 Presets de Imágenes por Nodo (grilla 4×3)

### 🎯 Objetivo y Motivación
Completar la oferta de composiciones rápidas de **2–4 imágenes por nodo** pasando de **5 → 12 presets** organizados en una grilla `4×3`, cubriendo tanto formatos editoriales como distribuciones creativas.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Ampliado `NodeImageGroupPreset` a **12 presets**: `row`, `column`, `grid-2x2`, `hero`, `bento`, `stack`, `collage`, `fan`, `stairs`, `sides`, `cross`, `stickers`.
- **`src/utils/nodeImages.ts`**: `applyImagePreset` añade lógica de 1 clic para `sides` (mitad `left`, mitad `right`, `0°`), `cross` (`top`, `right`, `bottom`, `left`, `0°`) y todos los agrupados (`column`, `bento`, `stack`, `fan`, `stairs`) limpiando siempre cualquier `rotation` residual.
- **`src/components/molecules/node/NodeImagesBlock.tsx`**: Implementados los renderizadores para `column` (1×N vertical), `bento` (1 grande + apiladas), `stack` (badges circulares solapados), `fan` (abanico tipo baraja con ángulos y arco) y `stairs` (cascada diagonal escalonada).
- **`src/utils/layoutEngine.ts`**: Estimación de dimensiones para `column`, `bento`, `stack`, `fan` y `stairs`.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Selector actualizado a grilla **`4×3` (12 botones)** y limpieza automática de rotación al volver a `Agrupado (Presets)`.
- **`src/utils/__tests__/nodeImages.test.ts`**: Cobertura para los 7 nuevos presets y limpieza de `rotation`.

---

## 📌 [Fase 4.90] — 2026-12-27: Fix de Rotación Residual al Salir del Preset `Stickers`

### 🎯 Objetivo y Motivación
Después de aplicar el preset **`Stickers`** (que asigna rotaciones alternas `[-8°, 10°, 7°, -9°]`), al cambiar a `Fila`, `2×2`, `Hero` o `Collage` las imágenes conservaban su ángulo inclinado anterior.

### 🚀 Cambios Realizados
- **`src/utils/nodeImages.ts`**: `applyImagePreset` ahora elimina la propiedad `rotation` de cada imagen al cambiar a cualquier preset agrupado distinto de `'stickers'`.
- **`src/components/molecules/node/NodeImagesBlock.tsx`**: `renderItemImg` solo aplica `item.rotation` cuando `allowRotation = true` (modo `'per-slot'`), y `collage` usa siempre sus propias rotaciones `COLLAGE_ROTATIONS`, asegurando `0°` en `Fila`, `2×2`, `Hero` y vista de 1 imagen agrupada.
- **`src/utils/__tests__/nodeImages.test.ts`**: Añadida verificación de limpieza de `rotation` al volver desde `stickers` a `row` y `grid-2x2`.

---

## 📌 [Fase 4.89] — 2026-12-27: Hasta 4 Imágenes por Nodo + Brújula de 8 Posiciones (4 Lados + 4 Esquinas)

### 🎯 Objetivo y Motivación
Permitir combinar hasta **4 imágenes por nodo** (marcas, doodles, RPG, bocetos o fotos) tanto **agrupadas** con presets como **distribuidas por ranura** alrededor del nodo usando una **brújula 3×3 de 8 posiciones** (`↑ ↓ ← → ↖ ↗ ↙ ↘`), manteniendo 100% de retrocompatibilidad con `imageUrl`.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadidos `NodeImageCompassPosition`, `NodeImageLayoutMode`, `NodeImageGroupPreset`, `NodeImageItem` y campos `images`, `imageLayoutMode`, `imageGroupPreset` en `NodeImageConfig` (ampliando `imagePosition` con las 4 esquinas).
- **`src/utils/nodeImages.ts`** *(nuevo)*: Helpers puros (`getNodeImages`, `buildNodeImageUpdates`, `applyImagePreset`, `getImagesForSlot`, `getOccupiedCompassMap`, `isCompassPosition`, `isCornerPosition`) con tope de `4` imágenes.
- **`src/components/molecules/node/NodeImagesBlock.tsx`** *(nuevo)*: Componentes `NodeImagesBlock` (renderiza `row`, `grid-2x2`, `hero`, `collage` y `per-slot`) y `NodeCornerImages` (renderiza las 4 esquinas `↖ ↗ ↙ ↘` como stickers/bloques compactos sin recortarse).
- **`NodeHeaderRow.tsx`**, **`NodeBadgesBar.tsx`**, **`NodeComponent.tsx`**: Integrados `NodeImagesBlock` y `NodeCornerImages` reemplazando el renderizado duplicado de una sola imagen.
- **`src/utils/layoutEngine.ts`**: Medición exacta para 2–4 imágenes, modos `per-slot` y márgenes de esquina, conservando intacta la fórmula legacy para nodos de 1 imagen.
- **`src/components/molecules/ImagePositionCompass.tsx`** *(nuevo)*: Brújula interactiva 3×3 de 8 posiciones con badges `#1`–`#4` en las casillas ocupadas.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Sección **`Imagen Adjunta`** actualizada con tira de 4 ranuras (`1/4`–`4/4`), reordenado `←`/`→`, switch **`Agrupado (Presets)` / `Por ranura (8 pos.)`**, 5 presets (`Fila`, `2×2`, `Hero`, `Collage`, `Stickers`), brújula 3×3, y sliders de tamaño/rotación por ranura.
- **`VectorGalleryModal.tsx`**, **`ToolPanel.tsx`**, **`App.tsx`**: Barra contextual **`Nodo actual: X/4`** con toggle **`Añadir a #(X+1)` / `Reemplazar #(idx)`** al abrir la galería vectorial desde el panel.
- **`src/utils/__tests__/nodeImages.test.ts`** *(nuevo)*: 4 pruebas unitarias cubriendo retrocompatibilidad, tope de 4, presets y las 8 posiciones.

---

## 📌 [Fase 4.88] — 2026-12-27: Atribución de Origen (GitHub y Licencia) en Galería Vectorial, Fuentes e Iconos

### 🎯 Objetivo y Motivación
Asegurar trazabilidad legal y transparencia mostrando directamente en cada modal la **licencia** y el **repositorio oficial en GitHub** de cada recurso gráfico y tipográfico integrado.

### 🚀 Cambios Realizados
- **`src/utils/vectorGallery.ts`** y **`VectorGalleryModal.tsx`**: Añadido `VECTOR_COLLECTION_SOURCES` y `item.source` (`FreeMind Map Studio · MIT`, `pheralb/svgl · MIT`, `nagoshiashumari/Rpg-Awesome · BSD-2-Clause / CC BY 3.0`, `MariaLetta/mega-doodles-pack · CC BY-SA 4.0`). Se muestra en cada tarjeta y en una barra inferior de atribución con enlaces clicables a GitHub (tarjetas convertidas a `<div role="button">` para evitar `<a>` dentro de `<button>`).
- **`src/utils/fonts.ts`** y **`FontGalleryModal.tsx`**: Añadidos `sourceRepo` y `sourceUrl` de GitHub a las **18 fuentes**, habilitada la búsqueda por repositorio y mostrado enlace clicable en cada tarjeta (también con `<div role="button">`).
- **`src/utils/vectorIconPack.tsx`** y **`IconPackModal.tsx`**: Exportado `VECTOR_ICON_PACK_SOURCE` (`lucide-icons/lucide · ISC`), corregido el subtítulo del modal (`MIT` → `ISC`) y añadida píldora clicable al repo en el pie del modal.
- **Pruebas**: Actualizados `fonts.test.ts`, `vectorGallery.test.ts` y `FontGalleryModal.test.tsx` para validar los metadatos y enlaces de origen.

---

## 📌 [Fase 4.87] — 2026-12-27: Integración de 151 Doodles Vectoriales de `Mega Doodles Pack` (146 → 297)

### 🎯 Objetivo y Motivación
Incorporar únicamente los archivos vectoriales `.svg` de **MariaLetta/mega-doodles-pack** (`https://github.com/MariaLetta/mega-doodles-pack`, licencia **CC BY-SA 4.0**), evitando los `85.9 MB` de imágenes `.png` rasterizadas para mantener la galería ligera y 100% offline.

### 🚀 Cambios Realizados
- **`src/assets/gallery/doodles/`** *(nueva carpeta)*: Importados los **151 archivos `.svg`** desde `doodles/svg/` (**1.86 MB** / `1,945,112 bytes`, `0` fallos; ya venían minificados sin encabezados XML ni comentarios) junto con `LICENSE.txt` con la atribución oficial a Maria Letta (**CC BY-SA 4.0**).
- **`src/utils/vectorGallery.ts`**: Añadida la colección `'doodles'` y generados dinámicamente `DOODLE_ITEMS` ordenados numéricamente (`ddl-doodle-*`, categoría `'creatividad'`), llevando el total a **297 ilustraciones**.
- **`src/components/Modals/VectorGalleryModal.tsx`**: Añadida la pestaña **`Doodles`** (`151`), actualizado el subtítulo del modal y la etiqueta `'Doodle'` en cada tarjeta.
- **`src/utils/__tests__/vectorGallery.test.ts`**: Actualizadas las aserciones para `297` ilustraciones totales (`34 / 10 / 6 / 48 / 48 / 151`) y validación de SVG para los 297 elementos.

---

## 📌 [Fase 4.86] — 2026-12-27: Ventana de Catálogo de Tipografías (`FontGalleryModal`) y Accesos en Menú / Panel / `⌘K`

### 🎯 Objetivo y Motivación
Con **18 tipografías libres offline**, el desplegable lineal resultaba limitado para comparar estilos. Se añade un modal interactivo de galería de fuentes con vista previa editable en vivo, filtros por categoría y aplicación individual o a toda la rama.

### 🚀 Cambios Realizados
- **`src/components/Modals/FontGalleryModal.tsx`** *(nuevo)*: Modal reutilizando `ModalBackdrop` + `ModalHeader` con texto de vista previa editable (precargado del nodo), buscador, selector `Título`/`Cuerpo`, toggle negrita `B`, control de tamaño (`12–30px`), 7 pestañas de categoría (`Todas`, `Modernas / Adobe`, `Código / Consolas`, `Clásicas / Máquina`, `Cómic / Cursiva`, `Gótica`, `LED / Reloj LCD`), alcance `Solo nodo` / `Rama`, doble clic para aplicar y botón `Restablecer (Por defecto del tema)`.
- **`src/components/UnifiedTopBar.tsx`**: Añadido **`Catálogo de Tipografías`** con badge dinámico (`18`) en **`☰ Menú ▾ → Insertar y Formato`**.
- **`src/components/organisms/toolpanel/ToolPanel.tsx`** y **`ContentTab.tsx`**: Añadido botón **`Explorar Catálogo de Tipografías (18)`** debajo de `FontFamilySelector` en Título y Cuerpo (con fallback local para tests aislados).
- **`src/components/Modals/CommandPaletteModal.tsx`**: Añadido comando **`Catálogo de Tipografías`** (`action-font-gallery`).
- **`src/App.tsx`**: Estado `isFontGalleryOpen` / `fontGalleryTarget` (con soporte `?modal=fonts`), incluido en `isAnyModalOpen` y `handleCloseModals`, más `handleApplyFontFromGallery` con soporte recursivo para `Rama` en un solo paso de undo.
- **`src/components/Modals/__tests__/FontGalleryModal.test.tsx`** *(nuevo)*: 5 pruebas cubriendo conteo de 18 fuentes, filtros por categoría, búsqueda, alcance `Rama` y restablecimiento.

---

## 📌 [Fase 4.85] — 2026-12-27: Integración de 5 Nuevas Tipografías Libres Offline (13 → 18)

### 🎯 Objetivo y Motivación
Ampliar el catálogo de tipografías offline gratuitas (`SIL OFL 1.1`) con alternativas de consola, estilo gótico y reloj digital LCD de 14 segmentos tipo Casio sin inflar el bundle.

### 🚀 Cambios Realizados
- **`package.json` / `pnpm-lock.yaml`**: Instalados `dseg`, `@fontsource/inconsolata`, `@fontsource/ibm-plex-mono`, `@fontsource/unifrakturmaguntia` y `@fontsource/pirata-one`.
- **`src/utils/fonts.ts`**: Importados únicamente los subconjuntos `latin` (`400` y `700` cuando aplica) y añadidas las 5 entradas a `FONT_CATALOG` (total **18 fuentes**).
- **`src/index.css`**: Declarados únicamente los `@font-face` `Regular` (`400`) y `Bold` (`700`) en `.woff2` de `DSEG14 Classic` para evitar empaquetar las decenas de variantes no usadas de `dseg`.
- **`src/utils/__tests__/fonts.test.ts`**: Actualizadas aserciones para validar las **18** familias, IDs únicos, `family` no vacío y licencias libres.

---

## 📌 [Fase 4.84] — 2026-12-27: Acceso a la Galería de Imágenes Vectoriales en Menú Principal y Paleta `⌘K`

### 🎯 Objetivo y Motivación
La **Galería Vectorial** (`VectorGalleryModal`) solo podía abrirse desde el panel lateral (*Texto → Imagen Adjunta*). Ahora también está disponible desde **`☰ Menú ▾ → Insertar y Formato`** y desde la **Paleta de Comandos (`⌘K`)**, igual que `Pack Iconos Vectoriales`.

### 🚀 Cambios Realizados
- **`src/App.tsx`**: Elevado el estado `isVectorGalleryOpen` (incluido en `isAnyModalOpen` y `closeAllModals`), renderizado `VectorGalleryModal` a nivel raíz e inyectado `onOpenVectorGalleryModal` en `UnifiedTopBar`, `ToolPanel` y `CommandPaletteModal`.
- **`src/components/UnifiedTopBar.tsx`**: Añadido botón **`Galería de Imágenes Vectoriales`** con badge dinámico (`146`) en **`☰ Menú ▾ → Insertar y Formato`**.
- **`src/components/organisms/toolpanel/ToolPanel.tsx`** y **`ContentTab.tsx`**: Conectada la prop `onOpenVectorGalleryModal` con fallback local para tests aislados.
- **`src/components/Modals/CommandPaletteModal.tsx`**: Añadido el comando **`Galería de Imágenes Vectoriales`**.

---

## 📌 [Fase 4.83] — 2026-12-27: Integración de 48 Gráficos Vectoriales de RPG Awesome (63.3 KB)

### 🎯 Objetivo y Motivación
Añadir una colección ligera de videojuegos / RPG y fantasía desde **RPG Awesome** (`https://github.com/nagoshiashumari/Rpg-Awesome`) como archivos `.svg` reales tintables en vivo con los 8 colores de acento oficiales.

### 🚀 Cambios Realizados
- **`src/assets/gallery/videojuegos/`** *(nueva carpeta)*: Extraídos **48 archivos `.svg`** limpios desde `fonts/rpgawesome-webfont.svg` (**63.3 KB** en total; `0` faltantes) con corrección de coordenadas Y-up → Y-down y acento base `#2563eb`, más `LICENSE.txt`.
- **`src/utils/vectorGallery.ts`**: Añadida colección `'videojuegos'` con `supportsAccent: true` y búsqueda en español (total **146 ilustraciones**).
- **`src/components/Modals/VectorGalleryModal.tsx`**: Añadida pestaña **`Videojuegos (RPG)`**, selector de acento activo en esta pestaña y etiqueta `'RPG'` en cada tarjeta.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: El botón ahora muestra el conteo dinámico `Abrir Galería Vectorial (${VECTOR_GALLERY.length})`.
- **`src/utils/__tests__/vectorGallery.test.ts`**: Actualizadas aserciones para `146` ilustraciones totales (`34 / 10 / 6 / 48 / 48`) y `64` con acento dinámico.

---

## 📌 [Fase 4.82] — 2026-12-27: Fix de Recorte en `FontFamilySelector` mediante Portal `fixed`

### 🎯 Objetivo y Motivación
Corregir el recorte superior/inferior del desplegable de tipografías dentro de `CollapsibleSection` (`overflow-hidden`), que impedía ver y desplazarse cómodamente por las 13 fuentes.

### 🚀 Cambios Realizados
- **`src/components/molecules/FontFamilySelector.tsx`**: Renderizado del menú `role="listbox"` vía `createPortal(..., document.body)` con posicionamiento `fixed` calculado con `useLayoutEffect` (abre hacia abajo o arriba según espacio disponible en pantalla, `maxHeight` hasta `380px`, `zIndex: 9999`), actualización en `resize`/`scroll` y cierre por clic fuera comprobando tanto `triggerRef` como `menuRef`.

---

## 📌 [Fase 4.81] — 2026-12-27: Integración de 48 Logos de Marcas de SVGL (`MIT`, 107.3 KB)

### 🎯 Objetivo y Motivación
Ampliar la Galería Vectorial Interna con una colección ultraligera de logotipos oficiales a color de marcas tecnológicas, IA, redes, desarrollo y pagos desde **SVGL** (`https://github.com/pheralb/svgl`, licencia MIT).

### 🚀 Cambios Realizados
- **`src/assets/gallery/marcas/`** *(nueva carpeta)*: Descargados **48 logos `.svg` oficiales** (**107.3 KB** en total; `0` faltantes) junto con `LICENSE.txt` (atribución MIT de `pheralb/svgl`).
- **`src/utils/vectorGallery.ts`**: Añadida colección `'marcas'` con las 48 entradas etiquetadas en español (total **98 ilustraciones**).
- **`src/components/Modals/VectorGalleryModal.tsx`**: Añadida pestaña **`Marcas (SVGL)`**, etiqueta `'Marca'` en cada tarjeta y subtítulo con conteo dinámico.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Botón actualizado a **`Abrir Galería Vectorial (98)`**.
- **`src/utils/__tests__/vectorGallery.test.ts`**: Actualizadas aserciones para validar `34` temáticas, `10` bocetos, `6` personajes y `48` marcas (`>= 40`, IDs únicos y SVGs válidos).

---

## 📌 [Fase 4.80] — 2026-12-27: Separación de las 50 Ilustraciones SVG en `src/assets/gallery/`

### 🎯 Objetivo y Motivación
Almacenar las 50 ilustraciones de la galería como archivos `.svg` reales y organizados en su propia carpeta para poder abrirlas, editarlas o añadir nuevas fácilmente desde disco.

### 🚀 Cambios Realizados
- **`src/assets/gallery/`** *(nueva carpeta con 50 `.svg`)*:
  - `tematicas/`: **34** archivos `.svg` extraídos de `templateIllustrations.ts`.
  - `bocetos/`: **10** archivos `.svg` con acento base `#2563eb`.
  - `personajes/`: **6** archivos `.svg` con acento base `#2563eb`.
- **`src/utils/vectorGallery.ts`**: Refactorizado para cargar automáticamente los 50 archivos con `import.meta.glob('../assets/gallery/**/*.svg', { query: '?raw', import: 'default', eager: true })`, conservando el reemplazo dinámico de acento `#2563eb` en vivo y la compatibilidad total con `templateIllustrations.ts`.

---

## 📌 [Fase 4.79] — 2026-12-27: Galería Vectorial Interna 100% Offline (50 Ilustraciones SVG)

### 🎯 Objetivo y Motivación
Ofrecer ilustraciones vectoriales listas para insertar en nodos sin depender de internet ni de paquetes pesados (descartando Fluent Emoji de Microsoft), combinando el set temático propio con escenas estilo boceto y personajes con color de acento personalizable.

### 🚀 Cambios Realizados
- **`src/utils/vectorGallery.ts`** *(nuevo)*: Catálogo `VECTOR_GALLERY` con **50 ilustraciones SVG** (`data:image/svg+xml;utf8,`): **34 Temáticas** reutilizadas de `TEMPLATE_SVGS`, **10 Bocetos** y **6 Personajes** con soporte dinámico de color de acento (`VECTOR_GALLERY_ACCENTS`, los 8 tonos oficiales de énfasis).
- **`src/components/Modals/VectorGalleryModal.tsx`** *(nuevo)*: Modal con pestañas de colección (`Todas`, `Temáticas`, `Bocetos`, `Personajes`), buscador en español, filtros de categoría, selector de color de acento en vivo y rejilla adaptable a claro/oscuro/sepia (`--sp-*`).
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Añadido botón **`Abrir Galería Vectorial (50)`** en *Imagen Adjunta* conectado a `VectorGalleryModal`.
- **`src/utils/__tests__/vectorGallery.test.ts`** *(nuevo)*: Pruebas validando las 50 ilustraciones, IDs únicos, reparto `34/10/6`, SVGs válidos y aplicación real del color de acento.

---

## 📌 [Fase 4.78] — 2026-12-27: Selector Explícito de Formato de Video (`.mp4` / `.webm`) con Detección Real

### 🎯 Objetivo y Motivación
Al exportar presentaciones en video no era visible qué extensión se iba a generar ni se permitía elegir entre `.mp4` y `.webm` según el soporte del navegador.

### 🚀 Cambios Realizados
- **`src/utils/presentationVideoRecorder.ts`**: Exportados `VideoFormat` y `getSupportedVideoFormats()`, añadido `format?: VideoFormat` a `VideoRecordOptions` y actualizado `createSafeMediaRecorder` para priorizar `mp4` o `webm` en los 3 grabadores (`recordPresentationVideo`, `recordDynamicCameraVideo`, `recordSpatialCameraVideo`).
- **`src/components/Modals/PresentationExportModal.tsx`**: Añadido selector **Formato de Archivo de Video** (`.mp4 (H.264)` y `.webm (VP9)`) deshabilitando automáticamente el que no soporte el navegador; reflejada la extensión activa en el pie del modal y en el botón **`Grabar y Descargar Video (.mp4 / .webm)`**.
- **`src/utils/__tests__/presentationVideoRecorder.test.ts`**: Añadidas 2 pruebas para `getSupportedVideoFormats()` y prioridad `preferredFormat` en `createSafeMediaRecorder`.
- **`src/components/Modals/__tests__/PresentationExportModal.test.tsx`**: Actualizada aserción del botón de grabación para validar el selector `Formato de Archivo de Video` y la extensión dinámica (`.mp4` / `.webm`).

---

## 📌 [Fase 4.77] — 2026-12-27: Organización de `dist/assets/` por Subcarpetas y Fuentes Solo `latin`

### 🎯 Objetivo y Motivación
Ordenar la salida de producción en `dist/assets/` (antes plana) y reducir drásticamente los 133 archivos `.woff2` importando únicamente el subconjunto `latin` (100% compatible con español e inglés).

### 🚀 Cambios Realizados
- **`vite.config.ts`**: Añadida configuración `build.rollupOptions.output` para separar la salida en `assets/js/`, `assets/css/`, `assets/fonts/` y `assets/img/` (sin modificar el bloque `server`/`DISABLE_HMR`).
- **`src/utils/fonts.ts`**: Cambiados los imports de `@fontsource/*/<peso>.css` a `@fontsource/*/latin-<peso>.css`.

---

## 📌 [Fase 4.76] — 2026-12-27: Integración 100% Offline de 13 Tipografías Libres (`@fontsource`) y Selector con Vista Previa

### 🎯 Objetivo y Motivación
Eliminar la dependencia externa de Google Fonts en `index.html` para que la aplicación sea 100% offline y ofrecer un catálogo variado de fuentes libres y gratuitas (`SIL OFL 1.1` / `Apache 2.0`) incluyendo familias oficiales de Adobe, estilo Times New Roman, máquina de escribir, cómic, cursiva corrida, manuscrita y LED/digital.

### 🚀 Cambios Realizados
- **`package.json` / `pnpm-lock.yaml`**: Instalados 13 paquetes `@fontsource/*` (`plus-jakarta-sans`, `jetbrains-mono`, `source-sans-3`, `source-serif-4`, `source-code-pro`, `tinos`, `special-elite`, `comic-neue`, `bangers`, `dancing-script`, `caveat`, `orbitron`, `vt323`).
- **`index.html`**: Eliminados los enlaces externos a `fonts.googleapis.com` y `fonts.gstatic.com`.
- **`src/utils/fonts.ts`** *(nuevo)* y **`src/main.tsx`**: Importados localmente los pesos esenciales `.css`/`.woff2` y exportado `FONT_CATALOG` con nombre, familia CSS, categoría y licencia libre.
- **`src/components/molecules/FontFamilySelector.tsx`** *(nuevo)*: Selector desplegable compatible con claro/oscuro/sepia (`--sp-*`) con vista previa real en cada tipografía, etiqueta de categoría, cierre por clic externo/`Escape` y botón `Reset`.
- **`src/components/organisms/toolpanel/ContentTab.tsx`**: Integrados `FontFamilySelector` para **Tipografía del Título** (`fontFamily`) y **Tipografía del Cuerpo** (`bodyFontFamily`).
- **`src/utils/__tests__/fonts.test.ts`** *(nuevo)*: Pruebas unitarias validando cantidad, IDs únicos, presencia de las 13 familias y licencias libres.

---

## 📌 [Fase 4.75] — 2026-12-27: Aumento del Historial Undo/Redo a 64 Pasos

### 🎯 Objetivo y Motivación
Ampliar la profundidad de deshacer/rehacer y de la línea de tiempo de versiones de 40 (41 reales) a un tope exacto de **64 snapshots**.

### 🚀 Cambios Realizados
- **`src/hooks/useMindMapStore.ts`**: Exportada constante `MAX_HISTORY_STEPS = 64`; `pushHistory` usa `slice(-(MAX_HISTORY_STEPS - 1))` para un tope exacto de 64 estados.
- **`src/hooks/__tests__/useMindMapStore.test.ts`**: Actualizada prueba de tope (`70` llamadas → `historyPast.length === 64`).
- **UI y plantilla de manual:** actualizados `HistoryTimelineModal.tsx`, `CommandPaletteModal.tsx` y `userManualTemplate.ts` a **64 niveles / pasos**.
- **Documentación vigente:** actualizados `README.md`, `AGENTS.md`, `doc/MANUAL_DE_USUARIO.md`, `doc/PROJECT_ARCHITECTURE.md`, `doc/INTERFACE_SPEC.md` y `doc/GUIA-ESTUDIO.md`.

---

## 📌 [Fase 4.74] — 2026-12-27: Color Independiente para la Segunda Línea en Aristas Globales `Doble`

### 🎯 Objetivo y Motivación
Permitir configurar un segundo color independiente en aristas con estilo **`Doble`** (`double`), con selector contextual en la pestaña **Mapa** y respaldo automático al color principal.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadido `edgeSecondaryColor?: string` en `NodeEdgeConfig` (heredado por `MindNode`) y `MindMap`.
- **`src/hooks/useMindMapStore.ts`**: Añadido `edgeSecondaryColor` a `MapEdgeLineParamsUpdate` y a la propagación de estilo de nodos.
- **`src/components/MindMapCanvas.tsx`**: La segunda línea (`pathB`) de `effectiveDash === 'double'` usa `childNode.edgeSecondaryColor || mindMap.edgeSecondaryColor || color`.
- **`src/components/organisms/toolpanel/ThemeTab.tsx`**: Añadido `ColorPicker` **"Color de la segunda línea"** dentro del bloque contextual `double` (con `onClear` para volver al color principal).
- **`src/hooks/__tests__/useMindMapStore.test.ts`**: Ampliado el test de `updateMapEdgeLineParams` cubriendo asignación, limpieza de overrides y borrado con `undefined` de `edgeSecondaryColor`.

---

## 📌 [Fase 4.73] — 2026-12-27: Controles Contextuales de Estilo de Línea Global y `Corch. 90°` / `Oculta` en `ThemeTab`

### 🎯 Objetivo y Motivación
Exponer en la pestaña **Mapa** los controles de ajuste fino para los estilos de línea global (`Doble`, `Guiones`, `Puntos`, `Zigzag`, `Ondulado`) que el motor de renderizado ya soportaba, además de los botones de arista global faltantes (`Corch. 90°` y `Oculta`).

### 🚀 Cambios Realizados
- **`src/hooks/useMindMapStore.ts`**: Añadido tipo `MapEdgeLineParamsUpdate` y acción `updateMapEdgeLineParams` (guarda valores globales, registra historial y limpia únicamente los overrides equivalentes en nodos).
- **`src/components/organisms/toolpanel/ToolPanel.tsx`**: Cableada la prop `onUpdateMapEdgeLineParams` hacia `ThemeTab`.
- **`src/components/organisms/toolpanel/ThemeTab.tsx`**: Añadidos botones **`Corch. 90°`** (`bracket-square`) y **`Oculta`** (`hidden`) en rejilla `grid-cols-4`, y controles contextuales bajo **Estilo de Línea Global** según el trazo activo: `Separación entre líneas` (`double`), `Largo del guion`/`Espacio entre guiones` (`dashed`), `Forma del punto` + `Espaciado de puntos` (`dotted`), `Altura de picos`/`Frecuencia` (`zigzag`) y `Altura de onda`/`Ancho de onda` (`wavy`).
- **`src/hooks/__tests__/useMindMapStore.test.ts`**: Añadido test de `updateMapEdgeLineParams` validando limpieza selectiva de overrides y persistencia global.

---

## 📌 [Fase 4.72] — 2026-12-27: Soporte Completo de Aristas Globales en Layout `Árbol ↓` (`tree-down`)

### 🎯 Objetivo y Motivación
Corregir el modo `Árbol ↓` (`tree-down`), que forzaba un trazado ortogonal fijo e ignoraba la mayoría de los estilos globales de arista (`bezier`, `horizontal`, `bracket`).

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Actualizado el bloque `childLayout.side === 'tree-down'` de `generateEdgePath` para respetar todos los estilos (`bezier`, `linear`, `sharp`, `horizontal`, `bracket`/`bracket-bevel-45`, `bracket-square` y `hidden`) tanto en nivel `0 → 1` como en nivel `1 → 2+`.
- **`src/utils/htmlExporter.ts`**: Replicados exactamente los mismos estilos de arista para `tree-down` en la exportación HTML autónoma.
- **`src/utils/__tests__/layoutEngine.test.ts`**: Actualizado el test de `generateEdgePath` en `tree-down` para validar cada uno de los 6 estilos + `hidden` en nivel `0 → 1` y `1 → 2`.

---

## 📌 [Fase 4.71] — 2026-12-27: Implementación Real de Layout `Árbol ↓` (`tree-down`) Compacto

### 🎯 Objetivo y Motivación
Diferenciar el layout **`Árbol ↓` (`tree-down`)** de **`Abajo` (`bottom`)**, ya que ambos ejecutaban exactamente la misma función (`layoutVerticalBranch`) y se veían idénticos.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadido `'tree-down'` al tipo `NodeSide`.
- **`src/utils/layoutEngine.ts`**: Separado `tree-down` de `bottom` con `calculateCompactTreeMetrics`, `layoutCompactTreeDown` y `layoutCompactTreeDescendants` (`TREE_INDENT = 34`): nivel 1 repartido en fila horizontal bajo la raíz y niveles 2+ apilados en columnas verticales con sangría; `resolveLayoutCollisions` empuja en **Y** dentro de la misma columna (`branchIndex`) y en **X** entre columnas distintas; `generateEdgePath` traza bus horizontal ortogonal (`0 → 1`) y tronco vertical `├` / `└` (`1 → 2+`).
- **`src/utils/htmlExporter.ts`**: Replicada la distribución `tree-down`, resolución de colisiones, aristas ortogonales `├` / `└` y posición vertical del botón plegar en la exportación HTML autónoma.
- **`src/utils/__tests__/layoutEngine.test.ts`**: Añadidas 4 pruebas verificando menor ancho que `bottom`, estructura fila + columna con sangría, cero solapamientos y trazado exacto de `generateEdgePath`.

---

## 📌 [Fase 4.70] — 2026-12-27: Tabla Separada de Exportación de Presentaciones en `README.md`

### 🎯 Objetivo y Motivación
Separar claramente los formatos de exportación de **Mapas y Nodos** de los formatos de **Presentaciones (Diapositivas y Video)** en `README.md`.

### 🚀 Cambios Realizados
- **`README.md`**: Dividida la sección *Exporta, imprime y comparte* en dos subsecciones y tablas independientes: **Exportación de Mapas y Nodos** (PDF vectorial/mural, HTML interactivo, `.mm` XML, PNG/JPG/SVG, Markdown/OPML, JSON) y **Exportación de Presentaciones (Diapositivas y Video)** (**Video Cinemático HD `.webm`/`.mp4` sin audio**, **LibreOffice Impress ODF `.odp`**, **Microsoft PowerPoint `.pptx`**) con sus opciones reales y compatibilidad con los 3 modos (*Clásica*, *Dinámica*, *Elaborada 3D*). Añadido enlace directo desde la sección de presentaciones.

---

## 📌 [Fase 4.69] — 2026-12-27: Guía Clara de Exportación de Presentaciones y Video en `MANUAL_DE_USUARIO.md`

### 🎯 Objetivo y Motivación
La sección 13.3 del manual explicaba la exportación de presentaciones y videos con demasiada jerga técnica y poca guía paso a paso para el usuario final.

### 🚀 Cambios Realizados
- **`doc/MANUAL_DE_USUARIO.md`**: Reescrita y ampliada la **sección 13.3** con explicaciones claras orientadas al usuario (nombres reales de pestañas, opciones y botones de `PresentationExportModal`), tabla de qué se exporta según el modo activo (**Clásica**, **Dinámica**, **Elaborada 3D**), control compartido **`Rango de Diapositivas (Desde / Hasta)`**, subsección detallada de **Ofimática (`.odp` / `.pptx`)**, subsección completa de **Video Cinemático (`.webm` / `.mp4` sin audio a 30 FPS)** con vuelo de cámara continuo, duración individual `1–60 s`, vista previa sincronizada, resoluciones `1080p` / `720p`, consejo de compatibilidad, y el nuevo **Caso Práctico Real 9**.

---

## 📌 [Fase 4.68] — 2026-12-27: Reescritura de `README.md` Orientada al Usuario y al Producto

### 🎯 Objetivo y Motivación
Reemplazar el enfoque técnico/interno anterior por un `README.md` claro, directo e ilustrado que explique en lenguaje cotidiano **qué hace FreeMind Map Studio y qué puede lograr el usuario**, sin jerga de implementación ni diagramas técnicos de píxeles.

### 🚀 Cambios Realizados
- **`README.md`**: Reescritura completa centrada en beneficios, flujos reales y casos de uso: portada con 4 badges de producto (`100% Offline`, `Compatible Freeplane .mm`, `Sin cuentas`, `MIT`), sección *¿Qué puedes hacer?*, recorrido de las 3 zonas del editor, personalización visual, 9 formas de organizar ideas, control de mapas grandes, 3 estilos de presentación, tabla de exportación orientada a tareas (*"¿Qué necesitas hacer?" → Formato*), atajos colapsables (`<details>`), privacidad total, inicio rápido con `pnpm` al final y enlace al Manual de Usuario. Incluye las **18/18 capturas PNG reales** (`screenshot-01`..`screenshot-18.png`) en rejillas HTML equilibradas de 2 columnas (`width="50%"`, `valign="top"`) y **4 SVGs de producto** a ancho completo (`manual-tour-interfaz.svg`, `layouts.svg`, `manual-presentaciones-3-modos.svg`, `manual-suite-exportacion.svg`). Se destacó explícitamente la **exportación de presentaciones en video HD (`.webm` 1080p/720p a 30 FPS)** en el resumen inicial, la sección de presentaciones y la tabla de exportación.

---

## 📌 [Fase 4.67] — 2026-12-27: Actualización de Medidas (`MEASURES.md` + SVGs) y Eliminación de Legacy `MenuBar`/`ToolBar`

### 🎯 Objetivo y Motivación
Eliminar el código muerto tras consolidar la barra superior en `UnifiedTopBar` y poner al día la hoja técnica de medidas y sus gráficos vectoriales.

### 🚀 Cambios Realizados
- **Archivos legacy eliminados:** `src/components/MenuBar.tsx`, `src/components/ToolBar.tsx`, `src/components/__tests__/MenuBar.test.tsx`, `src/components/__tests__/ToolBar.test.tsx`, `doc/img/medidas/medidas-menubar.svg` y `doc/img/medidas/medidas-toolbar.svg`.
- **`doc/img/medidas/medidas-areas.svg`** y **`doc/img/medidas/medidas-unified-topbar.svg`** *(nuevo)*: Actualizadas cotas exactas (`h-12 = 48px`, `48+40+24 = 112px` totales de barras, `+36px` de área de trabajo) y nuevo esquema de las 3 zonas y 5 popovers de `UnifiedTopBar`.
- **`doc/MEASURES.md`**: Actualizada fecha (`2026-12-27`), reemplazadas §3 (`MenuBar`) y §4 (`ToolBar`) por `UnifiedTopBar` + pills flotantes `Esquema`/`Propiedades`.
- **`README.md`**, **`doc/PROJECT_ARCHITECTURE.md`** y **`doc/DESIGN.md`**: Eliminadas todas las menciones residuales a `MenuBar`/`ToolBar` legacy, retirado el diagrama ASCII de `README.md` e incorporadas las capturas reales actualizadas en las secciones principales de `README.md` (`screenshot-01`, `05`, `06`, `07`, `08`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`) junto con `medidas-areas.svg`.

---

## 📌 [Fase 4.66] — 2026-12-27: Actualización Completa de Documentación, Manuales, SVGs y 18 Capturas Reales

### 🎯 Objetivo y Motivación
Sincronizar toda la documentación escrita, los gráficos vectoriales del manual, el mapa guía interactivo y las 18 capturas reales de pantalla con la interfaz actual (Fases 4.53–4.65: `UnifiedTopBar`, menú `Exportar ▾` unificado, ajustes globales Prezi, colas de burbuja vectoriales, padding dinámico `arrow`/`pill`/`oval`, menú contextual con *Copiar/Cortar solo Nodo* y fix de sombra fantasma en nubes).

### 🚀 Cambios Realizados
- **`.py/capture_screenshots.py`**: Corregida la ruta de salida a `doc/img/screenshots/` y regeneradas **18/18 capturas reales** (`screenshot-01`..`screenshot-18.png`).
- **`doc/img/manual/`**: Actualizados `manual-tour-interfaz.svg` (`UnifiedTopBar` + píldora central + pills flotantes `Esquema`/`Propiedades`), `manual-suite-exportacion.svg` (menú unificado `Exportar ▾`) y `manual-presentaciones-3-modos.svg` (`Acomodar ▾`, Ajustes globales y tipografía compartida en Prezi).
- **`README.md`**, **`doc/MANUAL_DE_USUARIO.md`**, **`doc/PROJECT_ARCHITECTURE.md`** y **`doc/DESIGN.md`**: Actualizados diagramas, contratos de layout, árbol de archivos y descripciones de `UnifiedTopBar`, `ExportMenuItems`, `PresentationThemeGrid`, `PresentationTypographyControls`, `CanvasCloudsLayer` y `CanvasContextMenu`.
- **`src/utils/userManualTemplate.ts`**: Sincronizados los nodos `2.1`, `2.2`, `2.9` y presentaciones del manual interactivo integrado.

---

## 📌 [Fase 4.65] — 2026-12-27: Fix de Sombra Fantasma de Nubes en `(0, 0)` (junto al nodo raíz)

### 🎯 Objetivo y Motivación
Corregir la mancha gris/sombra residual que aparecía junto al nodo raíz en la plantilla de tutorial (`TUTORIAL_MAP`) y en cualquier nube biselada, cóncava o rotada con `shadow: true`.

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasCloudsLayer.tsx`**: Combinado `translate(0 offsetY)` directamente dentro del atributo SVG `transform` en vez de asignar `style.transform = translateY(...)`. En SVG2/CSS Transforms, `style.transform` sobrescribía por completo el `transform="translate(x y)"` de la forma y teletransportaba la sombra difuminada al origen `(0, 0)` del lienzo.
- **`src/components/organisms/canvas/__tests__/CanvasCloudsLayer.test.tsx`**: Añadido test de regresión verificando que la sombra conserva el desplazamiento `(x, y)` y no define `style.transform`.

---

## 📌 [Fase 4.64] — 2026-12-27: Auto-ajuste Exacto del Menú Contextual al Viewport

### 🎯 Objetivo y Motivación
Evitar que la opción **Eliminar Nodo** (u otras inferiores) quede recortada en el borde inferior tras añadir las nuevas acciones de portapapeles (**Copiar/Cortar solo Nodo** y **Pegar como Hermano**).

### 🚀 Cambios Realizados
- **`src/components/organisms/canvas/CanvasContextMenu.tsx`**: Añadido `useLayoutEffect` con `getBoundingClientRect()` para medir el alto y ancho real renderizado del menú y acotarlo dentro de `window.innerWidth × window.innerHeight` con margen de `12px`.
- **`src/components/MindMapCanvas.tsx`**: Actualizada la estimación inicial de `estimatedMenuHeight` de `360px` a `480px`.
- **`src/components/__tests__/MindMapCanvas.test.tsx`**: Añadido test de regresión verificando que al hacer clic derecho cerca del borde inferior (`clientY: 580` en `600px`) el menú sube automáticamente sin recortar **Eliminar Nodo**.

---

## 📌 [Fase 4.63] — 2026-12-27: Copiar/Cortar solo Nodo y Pegar como Hermano en Menú Contextual

### 🎯 Objetivo y Motivación
Permitir copiar o cortar únicamente un nodo individual (sin llevarse sus hijos) y pegar como hermano, diferenciando dinámicamente **Nodo** vs. **Rama** en el menú contextual.

### 🚀 Cambios Realizados
- **`src/hooks/useMindMapStore.ts`**:
  - Añadida `handleCopySingleNode` (copia el nodo con `children: []`).
  - Añadida `handleCutSingleNode` (corta el nodo guardándolo sin hijos y promueve sus hijos directos al padre en la misma posición, limpiando conectores huérfanos).
  - Añadida `handlePasteAsSibling` (pega el clon justo después del hermano seleccionado bajo el mismo padre; en raíz delega a `handlePasteNode`).
- **`src/components/organisms/canvas/CanvasContextMenu.tsx`**: Etiquetas dinámicas **Copiar Nodo / Copiar Rama**, **Cortar Nodo / Cortar Rama** (ocultas en raíz), y opciones **Copiar solo Nodo**, **Cortar solo Nodo** (cuando tiene hijos) y **Pegar como Hermano** (cuando no es raíz).
- **`src/App.tsx`** y **`src/components/MindMapCanvas.tsx`**: Cableados los 3 nuevos handlers al menú contextual.
- **`src/hooks/__tests__/useMindMapStore.test.ts`**: Añadidos 3 tests unitarios para `handleCopySingleNode`, `handleCutSingleNode` y `handlePasteAsSibling`.

---

## 📌 [Fase 4.62] — 2026-12-27: Barra Superior Unificada `UnifiedTopBar` (Alternativa 2)

### 🎯 Objetivo y Motivación
Fusionar `MenuBar` (40px) y `ToolBar` (44px) en una única barra superior (~48px), recuperando altura vertical de lienzo y eliminando duplicidades (`Esquema`, `Propiedades`, `B/I`, selector incompleto de formas y emoji `🧠` de marca).

### 🚀 Cambios Realizados
- **`src/components/UnifiedTopBar.tsx`** *(nuevo organismo)*:
  - **Zona izquierda:** logotipo SVG vectorial, menú unificado **`Menú ▾`** (con indicador `100% Offline`, **Archivo**, **Insertar y Formato** con los 8 temas generados dinámicamente desde `THEMES`, y **Ver y Ayuda**) y **título editable** inline del mapa.
  - **Píldora central oscura:** `Deshacer`, `Rehacer`, `Historial` (con contador), `+ Hijo`, `Hermano`, `Eliminar`, `Plegar/Desplegar`, `⌘K` y `Buscar`.
  - **Zona derecha:** `Auto-ordenar | ▾`, `Vista ▾` (5 toggles globales), `Presentar ▾` (3 modos sin badges redundantes), **`Exportar ▾`** (reutilizando `<ExportMenuItems />`) y cambio de **Tema UI** (`claro` / `oscuro` / `sepia`).
  - Sin botones de **Esquema** ni **Propiedades** en la barra superior (se mantienen como pills flotantes en el lienzo, atajos `Alt+O` / `Alt+P` y dentro de `Menú ▾`).
- **`src/App.tsx`**: Reemplazados `<MenuBar />` + `<ToolBar />` por `<UnifiedTopBar />` en `MainEditorLayout` *(conservando `MenuBar.tsx` y `ToolBar.tsx` intactos para no romper tests previos)*.
- **`src/components/__tests__/UnifiedTopBar.test.tsx`**: 6 tests unitarios cubriendo layout sin Esquema/Propiedades, `Menú ▾` + 8 temas, `Exportar ▾` unificado, `Vista ▾`, edición de título y tema UI.

---

## 📌 [Fase 4.61] — 2026-12-27: Menú Unificado «Exportar ▾» (Propuesta UX #1)

### 🎯 Objetivo y Motivación
Consolidar las 7 rutas de exportación dispersas entre `MenuBar › Archivo` (5 botones separados), `MenuBar › Ver` (1 duplicado de diapositivas) y `ToolBar` (botón limitado a `.mm/HTML`) en una única molécula reutilizable categorizada por propósito.

### 🚀 Cambios Realizados
- **`src/components/molecules/ExportMenuItems.tsx`** *(nueva molécula)*: Agrupa las 5 exportaciones en 3 categorías (**Visual / Impresión**, **Documento / Mapa**, **Presentación**) usando tokens `--sp-*`.
- **`src/components/ToolBar.tsx`**: Convierte el botón azul **`Exportar`** en un dropdown **`Exportar ▾`** con acceso a todos los exportadores mediante `<ExportMenuItems />`.
- **`src/App.tsx`**: Conecta `onOpenPdfModal`, `onOpenImageModal` y `onOpenPresentationExportModal` a `<ToolBar />`.
- **`src/components/MenuBar.tsx`**: Reemplaza los 5 botones separados de exportación en **`Archivo`** por un único desplegable inline **`Exportar…`** que reutiliza `<ExportMenuItems compact />`, y elimina el botón duplicado *Exportar Diapositivas* del menú **`Ver`**.
- **`src/components/__tests__/ToolBar.test.tsx`** y **`src/components/__tests__/MenuBar.test.tsx`**: Añadidos tests verificando las 5 opciones unificadas en `ToolBar`, el desplegable único en `Archivo` y la ausencia de la entrada duplicada en `Ver`.

---

## 📌 [Fase 4.60] — 2026-12-27: Padding Dinámico y Auto-dimensionamiento en Cápsula (`pill`) y Óvalo (`oval`)

### 🎯 Objetivo y Motivación
Evitar que el texto y los badges sobresalgan por las esquinas curvas o los extremos semicirculares en nodos con forma **`oval`** y **`pill`** (cápsula), especialmente en nodos altos o multilínea.

### 🚀 Cambios Realizados
- **`src/utils/ovalShapeUtils.ts`**:
  - `computeOvalPadding(node, width?, height?)` ahora garantiza una caja interior inscrita (`0.70W × 0.70H`, `padding = max(base, 15%)`) cuyas esquinas quedan estrictamente dentro de la elipse (`0.70² + 0.70² = 0.98 < 1`).
  - Añadida `computePillPadding(width?, height?)` para escalar el padding horizontal y vertical en función del radio `R = min(W, H) / 2` de las tapas semicirculares.
- **`src/components/NodeComponent.tsx`**: Aplica `computeOvalPadding` y `computePillPadding` dinámicos con `effectiveWidth` y `effectiveHeight` (junto con `computeArrowContentPadding`).
- **`src/utils/layoutEngine.ts`**: Reserva margen adicional automático para formas `pill` (`+max(36, 0.62*H)` de ancho, `+10` de alto) y `oval` (factores por proporción `classic`/`slender`/`capsule`), respetando siempre `customWidth`/`customHeight` cuando el usuario los define.
- **`src/utils/__tests__/ovalShapeUtils.test.ts`** y **`src/utils/__tests__/layoutEngine.test.ts`**: Tests unitarios de padding dinámico inscrito y expansión automática de `oval`/`pill`.

---

## 📌 [Fase 4.59] — 2026-12-27: Vectorización de Iconos en Controles de Burbuja, HUD e Historial

### 🎯 Objetivo y Motivación
Reemplazar emojis rasterizados de sistema (`🎯`, `👆`, `📍`) y flechas/símbolos tipográficos (`↓↑←→`, `▲`, `~`, `○`) por iconos SVG nítidos de `lucide-react` que escalen limpiamente y hereden el color activo del tema (`claro` / `oscuro` / `sepia`).

### 🚀 Cambios Realizados
- **`src/components/molecules/BubbleTailControl.tsx`**:
  - Presets de bocadillo vectorizados con `Triangle` (**Clásico**), `MessageCircle` (**Cómic**) y `Cloud` (**Pensar**).
  - Selector cardinal **Hacia dónde apunta** vectorizado con `Crosshair` (**Auto**), `ArrowDown` (**Abajo**), `ArrowUp` (**Arriba**), `ArrowLeft` (**Izq**) y `ArrowRight` (**Der**).
- **`src/components/organisms/canvas/CanvasPresentationHUD.tsx`**: Reemplazado emoji `👆` por `MousePointerClick`.
- **`src/components/Modals/HistoryTimelineModal.tsx`**: Reemplazado emoji `📍` por `MapPin`.
- **`src/components/molecules/__tests__/SharedStyleMolecules.test.tsx`**: Añadido test verificando iconos SVG sin emoji `🎯` y callbacks de `BubbleTailControl`.

---

## 📌 [Fase 4.58] — 2026-12-26: Fix de Re-centrado de Cámara al Editar y Colas de Burbuja Más Expresivas

### 🎯 Objetivo y Motivación
1. Evitar que la cámara salte de vuelta al nodo raíz cada vez que se edita cualquier estilo o texto de un nodo hijo tras haber enfocado la raíz (por ejemplo, luego de *Auto-ordenar*).
2. Dar presencia visual real a las opciones de cola de **Burbuja** (`Clásico`, `Cómic` y `Pensar`), que antes resultaban demasiado sutiles a escala normal.

### 🚀 Cambios Realizados
- **`src/components/MindMapCanvas.tsx`**: Añadida guardia `lastHandledFocusTimestampRef` en el `useEffect` de `focusTarget` para procesar cada solicitud de enfoque **una sola vez**, impidiendo que recalcular `layoutMap` por cambios en nodos hijos vuelva a recentrar la cámara.
- **`src/components/__tests__/MindMapCanvas.test.tsx`**: Añadido test de regresión verificando que tras un paneo manual, editar el color de `'node-1'` con el mismo `focusTarget.timestamp` no mueve la cámara, mientras que un nuevo `timestamp` sí la vuelve a enfocar.
- **`src/components/molecules/BubbleTailControl.tsx`**: Presets actualizados a tamaños visibles (**Clásico** `20×20`, **Cómic** `26×24`, **Pensar** `36×22`) y sliders ampliados (**Longitud de punta** `0–64px`, default `18px`; **Ancho de base** `8–54px`, default `18px`).
- **`src/utils/bubbleTailUtils.ts`**: Defaults actualizados a `18×18`, círculos de **Pensar** más grandes y espaciados (`r1 >= 4.5`, `r2 >= 3.2`, `r3 >= 2.2` en arco exterior) y curva **Cómic** más pronunciada en los 4 lados (`left`, `right`, `bottom`, `top`).
- **`src/utils/__tests__/bubbleTailUtils.test.ts`**: Actualizado test de valores por defecto (`18×18`) y verificados los radios mínimos de las burbujas de pensamiento.

---

## 📌 [Fase 4.57] — 2026-12-26: Padding Interior Dinámico en Forma Flecha

### 🎯 Objetivo y Motivación
Evitar que el texto, badges y barra de progreso en nodos con forma **`arrow`** sobresalgan sobre la muesca izquierda (V) o la punta derecha cuando el nodo es alto.

### 🚀 Cambios Realizados
- **`src/utils/arrowShapeUtils.ts`**: `computeArrowContentPadding(node, width?, height?)` ahora calcula `paddingLeft`/`paddingRight` (y `paddingTop`/`paddingBottom` en flechas verticales) a partir de las mismas fórmulas geométricas de `arrowTip` y `notch` que dibuja el polígono SVG, manteniendo el fallback fijo cuando no se pasan dimensiones.
- **`src/components/NodeComponent.tsx`**: Aplica `computeArrowContentPadding(node, effectiveWidth, effectiveHeight)` en el contenedor cuando `shape === 'arrow'`.
- **`src/utils/layoutEngine.ts`**: Amplía el margen horizontal automático de `arrow` a `Math.max(72, Math.round(height * 0.75))` para acomodar la muesca y la punta sin comprimir el texto.
- **`src/utils/__tests__/arrowShapeUtils.test.ts`**: Añadido test verificando padding dinámico para una flecha de `320×200`.

---

## 📌 [Fase 4.56] — 2026-12-26: Fix de Dimensiones Personalizadas (`W` / `H`) en Formas de Nodos

### 🎯 Objetivo y Motivación
Corregir el bug por el que escribir un ancho (`W`) o alto (`H`) menor al tamaño natural del contenido en *Forma y Geometría* no surtía efecto en rectángulos, burbujas, óvalos, cuadrados ni círculos.

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**:
  - `estimateNodeSize` ahora respeta `customHeight` manual sin dejar que `withMeasuredHeight` lo sobreescriba.
  - `estimateNodeSizeInner` aplica `Math.max(48, customWidth)` y `Math.max(28, customHeight)` en vez de `Math.max(width, customWidth)` / `Math.max(height, customHeight)`.
  - En `square` / `circle` no rotado, si hay medida manual (`customWidth` o `customHeight`), usa directamente `Math.max(customWidth || 0, customHeight || 0, 48)`.
- **`src/components/NodeComponent.tsx`**: Aplica `height: layout.height` (en vez de solo `minHeight`) y fija `effectiveHeight = layout.height` cuando el usuario define `customHeight`.
- **`src/utils/__tests__/layoutEngine.test.ts`**: Añadidos 2 tests de regresión para `customWidth` y `customHeight` en `rectangle`, `bubble`, `oval`, `square` y `circle`.

---

## 📌 [Fase 4.55] — 2026-12-26: Tamaños Globales de Título, Cuerpo y Notas en Presentaciones

### 🎯 Objetivo y Motivación
Permitir ajustar con precisión en píxeles el tamaño global del **título**, **cuerpo** y **notas** tanto en el modo **Clásico** como en el modo **Elaborado (Prezi)** usando una única molécula compartida.

### 🚀 Cambios Realizados
- **`src/components/molecules/PresentationTypographyControls.tsx`** *(nueva molécula)*: 3 `SliderInput` con botón `Reset` (**Título** `18–68 px`, **Cuerpo** `12–36 px`, **Notas** `11–32 px`).
- **`src/components/organisms/presentation/SpatialSlideCardComponent.tsx`** y **`ElaboratePresentationSystem.tsx`**: Añadidas props `titleFontSize`, `bodyFontSize`, `notesFontSize` e integrado `<PresentationTypographyControls />` en el modal **Ajustes**.
- **`src/components/organisms/presentation/PresentationMode.tsx`**: Integrado `<PresentationTypographyControls />` en Configuración Global y conectado `fontSize` directo en título, cuerpo y notas del presentador (`MarkdownView`).

---

## 📌 [Fase 4.54] — 2026-12-26: Menú de Configuración Global en Modo Prezi y Molécula `PresentationThemeGrid`

### 🎯 Objetivo y Motivación
Dotar al modo **Elaborado (Prezi)** de un panel de **Configuración Global (`Ajustes`)** equivalente al del modo **Clásico**, reutilizando una molécula compartida para el selector de los 8 temas.

### 🚀 Cambios Realizados
- **`src/components/molecules/PresentationThemeGrid.tsx`** *(nueva molécula)*: Selector visual de los 8 temas de presentación con tokens `--sp-*`. Reutilizado en `PresentationMode.tsx` y `ElaboratePresentationSystem.tsx`.
- **`src/components/organisms/presentation/SpatialSlideCardComponent.tsx`**: Añadidas props globales opcionales `titleScale`, `imageSize`, `showNotes` y `showTags`.
- **`src/components/organisms/presentation/ElaboratePresentationSystem.tsx`**: Añadido botón **`Ajustes`** y modal global con selector de **Tema** (aplicado a todas las tarjetas), **Tamaño de Imágenes**, switches (**Indicador de Notas**, **Etiquetas `#tags`**, **Línea de Trayectoria**), **Alineación del Contenido**, **Escala de Título** y **Velocidad de Vuelo de Cámara**.

---

## 📌 [Fase 4.53] — 2026-12-26: Menú Desplegable Compacto `Acomodar ▾` en Presentación Elaborada

### 🎯 Objetivo y Motivación
Liberar espacio horizontal en la cabecera de la Presentación Elaborada reemplazando los 5 botones en línea (`Espiral`, `Constelación`, `Matriz`, `Randómico`, `En Pila`) por un menú desplegable compacto visible en cualquier tamaño de pantalla.

### 🚀 Cambios Realizados
- **`src/components/organisms/presentation/ElaboratePresentationSystem.tsx`**: Sustituida la barra horizontal `Acomodar:` por un botón desplegable **`Acomodar ▾`** con iconos representativos (`Orbit`, `Sparkles`, `LayoutGrid`, `Shuffle`, `Layers`), popover con tokens `claro/oscuro/sepia` y cierre automático al hacer clic fuera.

---

## 📌 [Fase 4.52] — 2026-12-26: Refactorización Integral de Calidad, Limpieza, Tokens y Descomposición

### 🎯 Objetivo y Motivación
Aplicar las 3 prioridades detectadas en la auditoría completa del repositorio: seguridad de tipos/código muerto/dependencias, normalización de aliases heredados y tokens `--sp-*`, y descomposición modular con tests unitarios para las moléculas y utilidades compartidas.

### 🚀 Cambios Realizados
- **Etapa 1 — Tipos, código muerto, huérfanos y `package.json`:**
  - Centralizados `Point2D` y `ContextMenuState` en `src/types/mindmap.ts` (reexportados desde `borderPathUtils.ts`, `cloudUtils.ts`, `edgeUtils.ts` y `CanvasContextMenu.tsx`).
  - Erradicados los **13 `any`** en producción (`ConnectorModal`, `ExportImportModal`, `TemplatesModal`, `CompactTextShadowControl`, `ContentTab`, `freeplaneConverter`, `storage`, `vectorIconPack`).
  - Convertidos **102 imports** solo-de-tipo desde `types/mindmap` a `import type`.
  - Limpiados imports y variables sin usar en ~30 archivos (`tsc --noUnusedLocals`).
  - Eliminadas las 3 moléculas huérfanas (`FontFormatToolbar.tsx`, `HistoryControls.tsx`, `SearchInput.tsx`) y `bun.lock`.
  - Limpiado `package.json` (`name: "freemind-map-studio"`, `version: "4.52.0"`, removido `vite` duplicado, `canvas-confetti`, `@types/canvas-confetti` y `motion`; movidos `@types/jspdf` y `@types/jszip` a `devDependencies`).
- **Etapa 2 — Normalización canónica y tokens `--sp-*`:**
  - `src/utils/storage.ts`: `normalizeNode` ahora sincroniza `borderStyle`/`borderDash` y normaliza aliases legacy (`squares→grid`, `triangles→isometric`, `hexagons→honeycomb`, `cross→crosses`, `fit→contain`, `round-rectangle`/`arc→rectangle rounded`).
  - Migradas **145 líneas** con colores claros hardcodeados a tokens `--sp-*` en 8 archivos UI (`RectangleCornerControl`, `OvalQualitiesControl`, `ArrowQualitiesControl`, `PresentationExportModal`, `HistoryTimelineModal`, `PdfExportModal`, `ConnectorModal`, `ImageExportModal`).
- **Etapa 3 — Descomposición modular y pruebas:**
  - Creado `src/components/organisms/canvas/CanvasCloudsLayer.tsx` extrayendo el bloque `<g id="clouds-group">` de `MindMapCanvas.tsx` (que bajó de `2,017` a `1,456` líneas) y eliminando un renderizado duplicado de `<image>`.
  - Creados `src/utils/__tests__/pathOutlineUtils.test.ts` (4 tests) y `src/components/molecules/__tests__/SharedStyleMolecules.test.tsx` (6 tests).

---

## 📌 [Fase 4.51] — 2026-12-26: Archivo Histórico y Orden Inverso de `CHANGELOG.md`

### 🎯 Objetivo y Motivación
Reducir el tamaño y consumo de contexto de `doc/CHANGELOG.md` (389.7 KB / 3,299 líneas) preservando el 100% del historial y poniendo las fases más recientes arriba.

### 🚀 Cambios Realizados
- **Archivo creado:** `doc/archive/CHANGELOG_2026_Fases_0_4.30.md` (87 fases preservadas).
- **`doc/CHANGELOG.md`:** Conservadas las 20 fases más recientes en orden inverso (más reciente primero).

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

---

## 📌 [Fase 4.48] — 2026-12-25: Barrido DOM Directo y Colisión contra Nodo Raíz en `resolveLayoutCollisions`

### 🎯 Objetivo y Motivación
Asegurar que **`Auto-ordenar`** separe definitivamente cualquier subárbol que invada la altura real del **nodo raíz** (`CEO` sobre `VP de Producto`).

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Añadido **Pass 0** en `resolveLayoutCollisions` para detectar y empujar hacia afuera cualquier nodo/subárbol que solape la caja del nodo raíz (que antes se excluía con `filter(id => id !== rootId)`), respetando la dirección del layout (`bottom` / `top` / horizontal).
- **`src/components/MindMapCanvas.tsx`**: Añadido barrido DOM directo (`document.getElementById('node-' + id).offsetHeight`) tras cada actualización (`mindMap.updatedAt`, `layout`, `horizontalGap`, `verticalGap`) para alimentar `measuredHeights` en el instante exacto de pulsar **`Auto-ordenar`**.

---

---

## 📌 [Fase 4.47] — 2026-12-25: Alturas Reales del DOM en `computeMindMapLayout` (Anti-Solapamiento Real)

### 🎯 Objetivo y Motivación
Evitar definitivamente que nodos muy altos por imágenes redimensionadas o texto envuelto en múltiples líneas (como el nodo `CEO` sobre `VP de Producto`) se solapen con sus hijos incluso tras pulsar **`Auto-ordenar`**.

### 🚀 Cambios Realizados
- **`src/utils/layoutEngine.ts`**: Añadido parámetro opcional `measuredHeights?: ReadonlyMap<string, number>` a `computeMindMapLayout` y helper síncrono `withMeasuredHeight` dentro de `estimateNodeSize` (con `try/finally` seguro). Si el DOM reporta una altura mayor que la estimación, **todo el árbol y `resolveLayoutCollisions`** usan automáticamente la altura real.
- **`src/components/NodeComponent.tsx`**: Añadido callback `onMeasuredSize` invocado desde el `ResizeObserver` existente.
- **`src/components/MindMapCanvas.tsx`**: Estado `measuredHeights` agrupado con `requestAnimationFrame` (umbral `>= 4px` para evitar bucles de render) y conectado a `computeMindMapLayout` y `<NodeComponent />`.

---

---

## 📌 [Fase 4.46] — 2026-12-25: Borde SVG Sincronizado con Altura Real del DOM (`ResizeObserver`)

### 🎯 Objetivo y Motivación
Corregir el recorte del borde **`Doble`**, `Zigzag`, `Ondulado` y `Puntos` en nodos cuya imagen se redimensiona o cuyo contenido estira el `div` más allá de la altura estimada `layout.height`.

### 🚀 Cambios Realizados
- **`src/components/NodeComponent.tsx`**: Añadido `ResizeObserver` sobre el `div` raíz del nodo (`nodeRef`) para medir `{ width, height }` reales y pasar `effectiveLayout`, `effectiveWidth` y `effectiveHeight` a `<NodeSvgPolygonBackground />`, `<NodeBorderOverlay />` y `resolvedBorderRadius`.

---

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

---

## 📌 [Fase 4.42] — 2026-12-25: Actualización de Documentación y Manual (Nubes y Moléculas Compartidas)

### 🎯 Objetivo y Motivación
Sincronizar el manual de usuario, su plantilla interactiva y la documentación de arquitectura con las 19 moléculas reales del proyecto (incluidas las 7 compartidas entre Nodos y Nubes) y las nuevas capacidades del panel de Nubes.

### 🚀 Cambios Realizados
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizada la sección 7 (*Nubes Envolventes de Territorio*) con la cuadrícula 3×2 de 6 formas, modo **Ceñida a los nodos (Convex Hull)**, estilos *Clásica / Orgánica / Suave*, los 5 modos de relleno/8 tramas reales y los 6 estilos de borde con paridad completa.
- **`doc/PROJECT_ARCHITECTURE.md`**: Actualizado el inventario real de **19 moléculas** en `src/components/molecules/`, la descripción de `CloudsTab.tsx`, `utils/cloudUtils.ts` y la nueva entrada `utils/pathOutlineUtils.ts`.
- **`src/utils/userManualTemplate.ts`**: Actualizado el nodo `um-s7-clouds` del mapa manual interactivo con las 6 formas, Hull, tramas y bordes compartidos.

---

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

---

## 📌 [Fase 4.37] — 2026-12-25: Grid 3×2 de 6 Formas de Nube y Esquinas Reutilizadas de Nodos (`rectangleCornerUtils`)

### 🎯 Objetivo y Motivación
Eliminar botones redundantes (`Redondeado` y `Arco`) en **Nubes**: dejar exactamente **6 formas limpias** (`Nube`, `Rectángulo`, `Burbuja`, `Óvalo`, `Hexágono`, `Estrella`) en rejilla `3×2`, y mover las esquinas (`Recta`, `Redonda`, `Bisel`, `Cóncava` + radio) como opción interna de **`Rectángulo`**, reutilizando `RectangleCornerStyle` y `computeRectangleSvgPath` de Nodos.

### 🚀 Cambios Realizados
- **`src/types/mindmap.ts`**: Añadidos `rectCornerStyle?: RectangleCornerStyle` y `rectRadius?: number` a `NodeCloud`.
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**: Grid `3×2` de 6 formas + selector de esquinas y slider de radio (`0–48 px`) cuando `Rectángulo` está activo (mapas antiguos con `round-rectangle` o `arc` mapean automáticamente a `Rectángulo` redondeado).
- **`src/components/MindMapCanvas.tsx`**: Renderizado real de esquinas `sharp`, `rounded`, `bevel` y `concave` reutilizando `computeRectangleSvgPath`.

---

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

---

## 📌 [Fase 4.35] — 2026-12-25: Iconos SVG Precisos y Tokens `--sp-*` en `CloudsTab` (Sin Unificar Módulos)

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/CloudsTab.tsx`**:
  - Mantenido independiente respecto a `ShapeSelector` / `NodeShapeSection`.
  - Corregidos los iconos SVG de **`Arco`** (arcos festoneados reales), **`Redondeado`** (`<rect rx="4">`), **`Rectángulo`** (`<rect rx="0">`) y **`Óvalo`** (`<ellipse>`).
  - Etiquetas ajustadas (`Redond.`, `Rectáng.`, `Hexág.`) con `title` completo para evitar truncados.
  - Estado activo suavizado con `bg-blue-500/12 dark:bg-blue-500/20` y etiquetas/divisores migrados a `--sp-muted` / `--sp-border` para integrarse en `sepia`, `claro` y `oscuro`.

---

---

## 📌 [Fase 4.34] — 2026-12-25: Icono Fiel para Trama de Triángulos Isométricos en `ThemeTab`

### 🚀 Cambios Realizados
- **`src/components/organisms/toolpanel/ThemeTab.tsx`**: Reemplazado el icono SVG de `Triángulos` (antes un único triángulo bisecado) por una retícula triangular isométrica real (`24×16`) que coincide con la trama dibujada en el lienzo.
- **Iconos `Líneas` y `Panal` corregidos (90°)**: `Líneas` girado a horizontal (`to bottom`, coincidiendo con la trama del lienzo) y `Panal` actualizado a retícula hexagonal con vértice arriba (*pointy-top*).

---

---

## 📌 [Fase 4.33] — 2026-12-25: Diagrama Ampliado de Aristas, 6 Estilos de Línea y 3 Conectores Transversales

### 🚀 Cambios Realizados
- **`doc/img/manual/manual-aristas-enlaces-tipos.svg`**: Ampliado de `1100×540` a `1100×800` añadiendo ilustraciones reales de los **6 estilos de línea** (*Sólido, Guiones, Puntos ●/■/◆, Doble, Zigzag, Ondulado*) y los **3 tipos de conector libre transversal** (*Sin flecha, Unidireccional A → B, Bidireccional A ↔ B* con etiqueta píldora).
- **`doc/MANUAL_DE_USUARIO.md`**: Actualizado el encabezado y pie de figura de la Sección 7.
- **`src/utils/userManualTemplate.ts`**: Hereda automáticamente el nuevo SVG mediante import ES directo (`../../doc/img/manual/manual-aristas-enlaces-tipos.svg`) sin duplicar archivos.

---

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
