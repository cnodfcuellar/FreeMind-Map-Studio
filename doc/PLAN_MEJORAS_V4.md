# Plan Maestro de Mejoras v4 — FreeMind Map Studio

**Fecha:** 2026-12-31  
**Base de partida:** Commit `2644aa6` (Release `v3.5` + Fases `5.5.1–5.5.4` · `83/83` suites / `547` tests en verde · `0` errores TypeScript) · [PLAN_MEJORAS_V3.md](PLAN_MEJORAS_V3.md) (100% completado) · [FEATURE_TREE.md](FEATURE_TREE.md).

> [!IMPORTANT]
> **Meta de la v4:** Consolidar FreeMind Map Studio como una **aplicación de escritorio offline de alto rendimiento**, capaz de instalarse sin servidor local, abrir y guardar archivos `.mm` / `.json` directamente en disco y mover **500–1,000+ nodos a 60 FPS**.

---

## Visualizaciones del Plan

### Roadmap General (`v3.6 → v4.0`)
![Mapa de Ruta v3.6 → v4.0](img/plan-v4/01-roadmap-v4-general.svg)

### Arquitectura Técnica y Matriz de Decisiones
![Arquitectura Técnica v4 y Matriz](img/plan-v4/02-arquitectura-v4-bloques.svg)

---

## 1. Principios v4 y Diagrama de Dependencias

### Principios irrenunciables
1. **100% Offline (Zero-Cloud):** Cero dependencias de servidores externos o CDNs.
2. **Retrocompatibilidad total (`localStorage` intacto):** Las mejoras de archivos locales y rendimiento nunca rompen mapas existentes en `localStorage`, `.json` o `.mm`.
3. **Exportación fiel garantizada:** El *viewport culling* y el *LOD* de la `v4.0` solo aplican al lienzo interactivo; PDF, PNG, JPEG, SVG y HTML exportan siempre el **100% de los nodos** con calidad completa.
4. **Atomic Design + calidad verificada:** Cada release cierra con `tsc --noEmit` en `0` errores, `pnpm test:regression` en verde, `pnpm build` limpio y actualización inmediata de `doc/CHANGELOG.md` y `doc/FEATURE_TREE.md`.

### Dependencias entre fases

```mermaid
flowchart LR
  V35["Base v3.5 (2644aa6)"] --> V36["v3.6 Pulido y Modularización"]
  V36 --> V37["v3.7 PWA Instalable Offline"]
  V37 --> V38["v3.8 Archivos Locales (.mm/.json)"]
  V38 --> V40["v4.0 Motor 60 FPS (1,000+ nodos)"]
```

---

## 2. Release `v3.6` — Pulido, Modularización y Cierre `v3.5` (`P0 · Inmediata`)

**Objetivo:** Dejar el código base limpio, sin archivos huérfanos, con módulos acotados y el bundle de producción auditado antes de introducir capacidades de sistema operativo.

| ID | Tarea | Archivos exactos | Criterio de aceptación |
| --- | --- | --- | --- |
| **4.0.1** | **Eliminar archivo huérfano `TasksModal.tsx`:** confirmado sin referencias tras mover `Tareas del Mapa` a `ContentTab.tsx` (Fase `5.4.3`). | `src/components/Modals/TasksModal.tsx` (eliminar) | Cero referencias y `tsc --noEmit` en `0` errores. |
| **4.0.2** | **Sincronizar cabecera de `FEATURE_TREE.md`:** actualizar línea 3 de `v3.2` a `v3.5` y comprobar coherencia con los últimos cambios (`5.5.1–5.5.4`). | `doc/FEATURE_TREE.md` | Cabecera y secciones 100% alineadas con `src/`. |
| **4.0.3** | **Extraer `TopBarMainMenu.tsx`:** mover el Mega-Menú en 2 columnas fuera de `UnifiedTopBar.tsx` (~1,100 → ~780 líneas) manteniendo el diseño y las props intactas. | `src/components/molecules/TopBarMainMenu.tsx`, `src/components/UnifiedTopBar.tsx` | `UnifiedTopBar.test.tsx` (`8/8`) y comportamiento idéntico. |
| **4.0.4** | **Auditar `pnpm build` y peso de chunks:** medir tamaño de `entry`, `jspdf`, `pptxgenjs`, `katex` (lazy) y las 18 fuentes `.woff2`. | `vite.config.ts` (solo si requiere `manualChunks`) | Reporte exacto de chunks sin errores ni warnings críticos. |
| **4.0.5** | **Gate de cierre `v3.5.0`:** pasada completa de regresión + smoke preview de `dist/`. | Todo el proyecto | `83/83` suites en verde + `pnpm build` limpio. |

- **Esfuerzo estimado:** `S` (1 sesión) · **Dependencias nuevas:** `0` · **Riesgo:** Bajo.

---

## 3. Release `v3.7` — PWA Instalable 100% Offline (`P1 · Alta`)

**Objetivo:** Permitir instalar FreeMind Map Studio en Windows, macOS o Linux como aplicación de escritorio con icono propio y arranque instantáneo sin conexión.

| ID | Tarea | Archivos exactos | Criterio de aceptación |
| --- | --- | --- | --- |
| **4.1.1** | **Web App Manifest e iconos:** declarar nombre, `display: "standalone"`, `theme_color`, `background_color` e iconos `192×192`, `512×512` y `maskable`. | `public/manifest.webmanifest`, `public/icons/*`, `index.html` | Válido en DevTools → Application → Manifest. |
| **4.1.2** | **Service Worker offline real:** estrategia *Cache-First* para `index.html`, `assets/js`, `assets/css`, chunk lazy de KaTeX, 18 fuentes `.woff2` y los 297 SVGs/369 iconos. | `public/sw.js` (o `vite-plugin-pwa` según decisión) | La app carga completamente en modo avión tras la primera visita. |
| **4.1.3** | **Integración UX (`src/utils/pwa.ts`):** registrar SW solo en producción (desactivado en dev para no romper HMR), capturar `beforeinstallprompt` y mostrar botón **`Instalar App`** en `TopBarMainMenu.tsx` únicamente cuando el navegador lo permita. | `src/utils/pwa.ts`, `src/main.tsx`, `src/components/molecules/TopBarMainMenu.tsx` | Sin mensajes molestos si ya está instalada o no es compatible. |
| **4.1.4** | **Ciclo de actualización seguro:** detectar SW en estado `waiting`, mostrar toast discreto *«Nueva versión disponible»* con botón **`Recargar`** y limpiar cachés antiguas en `activate`. | `src/App.tsx`, `src/utils/pwa.ts` | Actualizar no borra mapas de `localStorage` ni pierde cambios abiertos. |
| **4.1.5** | **Pruebas unitarias de PWA:** cubrir detección de soporte, ciclo `beforeinstallprompt` y activación segura. | `src/utils/__tests__/pwa.test.ts` | Suite nueva en verde. |

- **Esfuerzo estimado:** `S–M` (1–2 sesiones) · **Dependencias nuevas:** `0` (SW manual) o `vite-plugin-pwa` · **Riesgo:** Bajo.

---

## 4. Release `v3.8` — Guardado Directo en Archivos Locales (`P1 · Alta`)

**Objetivo:** Pasar de un flujo de *«importar/descargar copias»* a un flujo profesional tipo app nativa: **abrir un `.mm` o `.json` del disco y sobrescribirlo con `Ctrl+S`**.

| ID | Tarea | Archivos exactos | Criterio de aceptación |
| --- | --- | --- | --- |
| **4.2.1** | **Puente puro `localFileBridge.ts`:** envolver `showOpenFilePicker`, `showSaveFilePicker`, lectura/escritura UTF-8 y `isFileSystemAccessSupported()`. | `src/utils/localFileBridge.ts` | API limpia y testeable con mocks en jsdom. |
| **4.2.2** | **Vínculo archivo ↔ pestaña:** añadir metadata en memoria por pestaña (`fileHandle?`, `fileName?`, `fileFormat?`, `isDirty`). Los handles no se serializan en `localStorage`. | `src/hooks/useMindMapStore.ts`, `src/components/organisms/WorkspaceTabsBar.tsx` | La pestaña muestra nombre de archivo e indicador `●` si hay cambios sin guardar. |
| **4.2.3** | **`Ctrl+S` directo a disco + *Guardar como…*:** si la pestaña tiene `fileHandle`, sobrescribe en silencio y actualiza `isDirty = false`; si no, ofrece *Guardar como…* y siempre mantiene `localStorage` como respaldo automático. | `src/App.tsx`, `src/components/molecules/TopBarMainMenu.tsx` | Cero descargas duplicadas en Chromium al pulsar `Ctrl+S`. |
| **4.2.4** | **Fallback automático Firefox / Safari:** si `File System Access API` no existe, delegar transparentemente a `<input type="file">` + descarga Blob. | `src/utils/localFileBridge.ts` | Sin excepciones ni botones rotos fuera de Chromium. |
| **4.2.5** | **Protección ante cierre accidental:** advertencia al cerrar una pestaña con `isDirty === true` (y en `beforeunload` si hay archivo vinculado sin guardar). | `src/App.tsx`, `src/components/organisms/WorkspaceTabsBar.tsx` | Evita pérdida accidental de cambios. |
| **4.2.6** | **Pruebas unitarias:** round-trip `.mm` y `.json`, mock de handle, fallback sin API y flags `isDirty`. | `src/utils/__tests__/localFileBridge.test.ts` | Suite nueva en verde. |

- **Esfuerzo estimado:** `M` (2 sesiones) · **Dependencias nuevas:** `0` (API nativa) · **Riesgo:** Medio (diferencias entre navegadores).

---

## 5. Release `v4.0` — Motor de Rendimiento 60 FPS para Mapas Gigantes (`P2 · Estratégica`)

**Objetivo:** Garantizar fluidez en pan, zoom, selección y edición inline con mapas de **500 a 1,000+ nodos** sin sacrificar calidad visual ni exportaciones.

| ID | Tarea | Archivos exactos | Criterio de aceptación |
| --- | --- | --- | --- |
| **4.3.1** | **Generador y benchmark base:** utilidad determinista para crear mapas de 500 y 1,000 nodos (con tags, notas, estilos y fórmulas) y test de línea base de `computeMindMapLayout`. | `src/utils/__tests__/performanceBenchmark.test.ts` | Métricas reproducibles antes y después de optimizar. |
| **4.3.2** | **Caché de layout estructural:** memoizar resultados de `layoutEngine.ts` + `hybridLayout.ts` para no recalcular posiciones en pan, zoom, hover ni cambios de selección. | `src/components/MindMapCanvas.tsx`, `src/utils/layoutEngine.ts` | Pan/zoom no disparan `computeMindMapLayout`. |
| **4.3.3** | **Spatial Viewport Culling (AABB):** filtrar nodos y aristas visibles según el rectángulo del viewport actual + margen seguro de `240 px`. Desactivado en modo exportación. | `src/components/MindMapCanvas.tsx`, `src/utils/viewportCulling.ts` | En mapa de 1,000 nodos a `zoom = 1.0`, se montan `~60–120` nodos en DOM. |
| **4.3.4** | **LOD automático en vista panorámica (`zoom < 0.45x`):** simplificar sombras pesadas, KaTeX inline, imágenes y badges secundarios cuando los nodos se ven pequeños. | `src/components/molecules/node/*` | Zoom-out panorámico fluido sin caídas de FPS. |
| **4.3.5** | **`React.memo` granular por nodo:** estabilizar callbacks/props para que editar o seleccionar 1 nodo no re-renderice el resto del árbol. | `src/components/MindMapCanvas.tsx`, `src/components/molecules/MindNodeComponent.tsx` | Re-render acotado al nodo afectado (+ padre/hijos solo si aplica). |

- **Esfuerzo estimado:** `M–L` (2–3 sesiones) · **Dependencias nuevas:** `0` · **Riesgo:** Medio (cuidar que aristas largas, nubes y exportaciones nunca desaparezcan).

---

## 6. Decisiones Abiertas para Analizar Contigo

Antes de iniciar la implementación, confirma estas 4 decisiones (o dime cualquier ajuste o idea extra que quieras sumar al mapa de ruta):

1. **PWA (`v3.7`):** ¿prefieres un **Service Worker propio** (`0` dependencias nuevas, control total) o instalar **`vite-plugin-pwa`** (precache automático generado con Workbox)?
2. **Formato por defecto al guardar en disco (`v3.8`):** ¿**`.json`** (preserva el 100% de estilos, sombras, presentaciones, cifrado y tareas) o **`.mm`** (compatible con Freeplane de escritorio)?
3. **Umbral LOD (`v4.0`):** ¿activamos el modo simplificado automáticamente en **`zoom < 0.45x`** o prefieres además un selector en `Vista` (`Auto | Siempre completo | Rendimiento`)?
4. **Prioridad y orden:** ¿empezamos en orden (`v3.6 → v3.7 → v3.8 → v4.0`) o quieres saltar primero a otra fase (o agregar alguna mejora nueva que tengas en mente)?
