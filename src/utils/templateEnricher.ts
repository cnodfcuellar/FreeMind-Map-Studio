import type {
  AutoNumberingMode,
  MindMap,
  MindNode,
  NamedNodeStyle,
  NodeAttribute,
  NodeChildLayout,
  SummaryNodeGroup,
} from '../types/mindmap';

interface TemplateProfile {
  styles: Array<{ id: string; name: string; color: string; textColor?: string; borderColor?: string; bold?: boolean }>;
  numbering?: AutoNumberingMode;
  branchLayout?: NodeChildLayout;
  rootAttr: Omit<NodeAttribute, 'id'>[];
  childAttrKey: string;
  childAttrType: NodeAttribute['type'];
  childAttrValues: string[];
  formula?: { label: string; fn: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX'; attrKey: string; values: number[] };
  latex?: string;
  floatingNote: { title: string; body: string };
  summaryLabel?: string;
  tasks?: Array<{ offsetDays: number; done?: boolean }>;
}

const getOffsetIsoDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const TEMPLATE_PROFILES: Record<string, TemplateProfile> = {
  tutorial: {
    styles: [
      { id: 'st-tut-key', name: 'Clave', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-tut-kpi', name: 'Fórmula fx', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
      { id: 'st-tut-warn', name: 'Atención', color: '#fef3c7', textColor: '#92400e', borderColor: '#d97706' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Versión', value: 'v3.5', type: 'text' },
      { key: 'Modo', value: '100% Offline', type: 'text' },
    ],
    childAttrKey: 'Puntos',
    childAttrType: 'number',
    childAttrValues: ['10', '20', '30', '40'],
    formula: { label: 'Puntaje guía', fn: 'SUM', attrKey: 'Puntos', values: [25, 35, 40] },
    latex: 'Ecuación de ejemplo: $E = mc^2$',
    floatingNote: { title: 'Post-it v3.5', body: 'Arrástrame libremente o usa Clic derecho → Enlace → Bloquear con Contraseña.' },
    summaryLabel: 'Resumen del recorrido',
    tasks: [{ offsetDays: -1 }, { offsetDays: 0 }, { offsetDays: 4 }, { offsetDays: -3, done: true }],
  },
  'okr-strategy': {
    styles: [
      { id: 'st-okr-obj', name: 'Objetivo', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706', bold: true },
      { id: 'st-okr-kr', name: 'KR Medible', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
      { id: 'st-okr-risk', name: 'En Riesgo', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626', bold: true },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'tree-down', align: 'center' },
    rootAttr: [
      { key: 'Ciclo', value: '2026', type: 'text' },
      { key: 'Owner', value: 'Dirección', type: 'text' },
    ],
    childAttrKey: 'Avance',
    childAttrType: 'number',
    childAttrValues: ['65', '80', '45', '90'],
    formula: { label: 'Promedio OKRs', fn: 'AVG', attrKey: 'Avance', values: [70, 85, 55] },
    floatingNote: { title: 'Cadencia trimestral', body: 'Revisión de KRs cada viernes. Usa Filtros → Con Fecha para priorizar.' },
    tasks: [{ offsetDays: -2 }, { offsetDays: 0 }, { offsetDays: 7 }, { offsetDays: -5, done: true }],
  },
  'cloud-arch': {
    styles: [
      { id: 'st-cld-api', name: 'Gateway', color: '#0c4a6e', textColor: '#e0f2fe', borderColor: '#38bdf8', bold: true },
      { id: 'st-cld-svc', name: 'Microservicio', color: '#1e293b', textColor: '#f8fafc', borderColor: '#64748b' },
      { id: 'st-cld-sec', name: 'Crítico', color: '#450a0a', textColor: '#fecaca', borderColor: '#ef4444', bold: true },
    ],
    rootAttr: [
      { key: 'SLA', value: '99.95%', type: 'text' },
      { key: 'Región', value: 'Multi-AZ', type: 'text' },
    ],
    childAttrKey: 'Latencia_ms',
    childAttrType: 'number',
    childAttrValues: ['12', '28', '45', '18'],
    latex: 'Disponibilidad serie: $A_{total} = A_1 \\times A_2$',
    floatingNote: { title: 'Rama sensible', body: 'Protege credenciales con Clic derecho → Enlace → Bloquear con Contraseña.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 5 }, { offsetDays: -1, done: true }],
  },
  brainstorming: {
    styles: [
      { id: 'st-br-hot', name: 'Top Idea', color: '#fce7f3', textColor: '#831843', borderColor: '#ec4899', bold: true },
      { id: 'st-br-exp', name: 'Experimento', color: '#e0e7ff', textColor: '#312e81', borderColor: '#6366f1' },
      { id: 'st-br-park', name: 'Parking Lot', color: '#f1f5f9', textColor: '#334155', borderColor: '#94a3b8' },
    ],
    branchLayout: { flow: 'down', align: 'center', columns: 2 },
    rootAttr: [
      { key: 'Sesión', value: 'Ideación', type: 'text' },
      { key: 'Votos', value: '3/persona', type: 'text' },
    ],
    childAttrKey: 'Impacto',
    childAttrType: 'number',
    childAttrValues: ['8', '6', '9', '5'],
    floatingNote: { title: 'Ideas sueltas', body: 'Usa Ctrl+Clic en el fondo para capturar post-its rápidos.' },
    summaryLabel: 'Shortlist ganadora',
    tasks: [{ offsetDays: 2 }, { offsetDays: 6 }],
  },
  'org-chart': {
    styles: [
      { id: 'st-org-dir', name: 'Dirección', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#1d4ed8', bold: true },
      { id: 'st-org-lead', name: 'Liderazgo', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
      { id: 'st-org-vac', name: 'Vacante', color: '#fef3c7', textColor: '#92400e', borderColor: '#f59e0b' },
    ],
    numbering: 'roman',
    branchLayout: { flow: 'tree-down', align: 'center' },
    rootAttr: [
      { key: 'Plantilla', value: '48', type: 'number' },
      { key: 'Modelo', value: 'Híbrido', type: 'text' },
    ],
    childAttrKey: 'Miembros',
    childAttrType: 'number',
    childAttrValues: ['12', '9', '14', '8'],
    floatingNote: { title: 'Reorganización', body: 'Cambia el diseño por rama en Estilos → Disposición de Hijos.' },
    tasks: [{ offsetDays: 3 }, { offsetDays: 12 }],
  },
  'agile-sprint': {
    styles: [
      { id: 'st-agi-todo', name: 'Por Hacer', color: '#e2e8f0', textColor: '#1e293b', borderColor: '#64748b' },
      { id: 'st-agi-wip', name: 'En Progreso', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-agi-done', name: 'Completado', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Sprint', value: 'S-14', type: 'text' },
      { key: 'Capacidad', value: '40 SP', type: 'text' },
    ],
    childAttrKey: 'SP',
    childAttrType: 'number',
    childAttrValues: ['3', '5', '8', '5'],
    formula: { label: 'Story Points', fn: 'SUM', attrKey: 'SP', values: [3, 5, 8] },
    floatingNote: { title: 'Daily Standup', body: 'Filtra con Tareas del Mapa en Propiedades → Texto.' },
    summaryLabel: 'Incremento del Sprint',
    tasks: [{ offsetDays: -1 }, { offsetDays: 0 }, { offsetDays: 3 }, { offsetDays: -4, done: true }],
  },
  'study-exam': {
    styles: [
      { id: 'st-stu-def', name: 'Definición', color: '#ede9fe', textColor: '#4c1d95', borderColor: '#7c3aed', bold: true },
      { id: 'st-stu-ex', name: 'Fórmula', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb' },
      { id: 'st-stu-rep', name: 'Repasar', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 1 },
    rootAttr: [
      { key: 'Asignatura', value: 'Neurociencia', type: 'text' },
      { key: 'Créditos', value: '6', type: 'number' },
    ],
    childAttrKey: 'Peso',
    childAttrType: 'number',
    childAttrValues: ['25', '25', '30', '20'],
    latex: 'Potencial de Nernst: $E = \\frac{RT}{zF}\\ln\\frac{[X]_o}{[X]_i}$',
    floatingNote: { title: 'Modo repaso', body: 'Pulsa ▸ Detalle oculto para autoevaluarte antes de desplegar.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 2 }, { offsetDays: -1, done: true }],
  },
  'marketing-funnel': {
    styles: [
      { id: 'st-mkt-tofu', name: 'TOFU', color: '#e0f2fe', textColor: '#0c4a6e', borderColor: '#0284c7' },
      { id: 'st-mkt-mofu', name: 'MOFU', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706' },
      { id: 'st-mkt-bofu', name: 'BOFU', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
    ],
    branchLayout: { flow: 'down', align: 'center', columns: 2 },
    rootAttr: [
      { key: 'Canal', value: 'Omnicanal', type: 'text' },
      { key: 'Objetivo', value: 'Leads Q2', type: 'text' },
    ],
    childAttrKey: 'Leads',
    childAttrType: 'number',
    childAttrValues: ['1200', '450', '140', '60'],
    formula: { label: 'Volumen embudo', fn: 'SUM', attrKey: 'Leads', values: [1200, 450, 140] },
    latex: 'Conversión: $CR = \\frac{\\text{Clientes}}{\\text{Leads}} \\times 100\\%$',
    floatingNote: { title: 'Métrica norte', body: 'Cambia un atributo Leads y la suma se recalcula sola.' },
    tasks: [{ offsetDays: 1 }, { offsetDays: 5 }],
  },
  'decision-tree': {
    styles: [
      { id: 'st-dec-opt', name: 'Opción', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb' },
      { id: 'st-dec-go', name: 'Recomendada', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
      { id: 'st-dec-no', name: 'Descartada', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626' },
    ],
    branchLayout: { flow: 'tree-down', align: 'center' },
    rootAttr: [
      { key: 'Método', value: 'Causa Raíz', type: 'text' },
      { key: 'Estado', value: 'En análisis', type: 'text' },
    ],
    childAttrKey: 'Prob',
    childAttrType: 'number',
    childAttrValues: ['60', '25', '15'],
    latex: 'Valor esperado: $EV = \\sum p_i \\cdot v_i$',
    floatingNote: { title: 'Regla de decisión', body: 'Usa enlaces internos #id para conectar causas y mitigaciones.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 4 }],
  },
  'product-gtm': {
    styles: [
      { id: 'st-gtm-pre', name: 'Pre-lanzamiento', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706' },
      { id: 'st-gtm-go', name: 'Día D', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-gtm-post', name: 'Retención', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Lanzamiento', value: 'Q2 2026', type: 'text' },
      { key: 'Mercado', value: 'LATAM / ES', type: 'text' },
    ],
    childAttrKey: 'Presupuesto',
    childAttrType: 'number',
    childAttrValues: ['2500', '4000', '1800', '1200'],
    floatingNote: { title: 'Checklist Go-Live', body: 'Abre el panel Tareas en Texto para vigilar los hitos vencidos.' },
    tasks: [{ offsetDays: -1 }, { offsetDays: 0 }, { offsetDays: 8 }],
  },
  'ai-roadmap': {
    styles: [
      { id: 'st-ai-rag', name: 'RAG / Agente', color: '#e0e7ff', textColor: '#312e81', borderColor: '#6366f1', bold: true },
      { id: 'st-ai-eval', name: 'Evaluación', color: '#cffafe', textColor: '#155e75', borderColor: '#06b6d4' },
      { id: 'st-ai-sec', name: 'Guardrail', color: '#fee2e2', textColor: '#991b1b', borderColor: '#ef4444' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Horizonte', value: '2026', type: 'text' },
      { key: 'Enfoque', value: 'Agentes', type: 'text' },
    ],
    childAttrKey: 'Semanas',
    childAttrType: 'number',
    childAttrValues: ['4', '6', '3', '5'],
    latex: 'Similitud coseno: $\\cos(\\theta) = \\frac{A \\cdot B}{\\|A\\|\\|B\\|}$',
    floatingNote: { title: 'Evaluación continua', body: 'Usa Vista Dividida para comparar roadmap vs riesgos.' },
    tasks: [{ offsetDays: 1 }, { offsetDays: 9 }],
  },
  'swot-matrix': {
    styles: [
      { id: 'st-sw-pos', name: 'Fortaleza / Oport.', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
      { id: 'st-sw-neg', name: 'Debilidad / Amenaza', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626', bold: true },
      { id: 'st-sw-act', name: 'Acción', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb' },
    ],
    branchLayout: { flow: 'both', align: 'center' },
    rootAttr: [
      { key: 'Marco', value: 'FODA / DAFO', type: 'text' },
      { key: 'Revisión', value: 'Semestral', type: 'text' },
    ],
    childAttrKey: 'Score',
    childAttrType: 'number',
    childAttrValues: ['8', '6', '9', '7'],
    floatingNote: { title: 'Cruce estratégico', body: 'Convierte Fortalezas + Oportunidades en OKRs con un enlace interno.' },
    summaryLabel: 'Prioridad estratégica',
    tasks: [{ offsetDays: 3 }, { offsetDays: 10 }],
  },
  'cybersecurity-framework': {
    styles: [
      { id: 'st-sec-id', name: 'Control', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb' },
      { id: 'st-sec-crit', name: 'Crítico', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626', bold: true },
      { id: 'st-sec-ok', name: 'Auditado', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Estándar', value: 'NIST CSF', type: 'text' },
      { key: 'Modelo', value: 'Zero-Trust', type: 'text' },
    ],
    childAttrKey: 'Nivel',
    childAttrType: 'number',
    childAttrValues: ['4', '3', '5', '4'],
    latex: 'Riesgo: $R = P \\times I$',
    floatingNote: { title: 'Cifrado local AES-GCM', body: 'Prueba bloquear esta rama desde clic derecho → Enlace → Bloquear.' },
    tasks: [{ offsetDays: -2 }, { offsetDays: 0 }, { offsetDays: 14 }],
  },
  'customer-journey': {
    styles: [
      { id: 'st-cj-joy', name: 'Momento Wow', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
      { id: 'st-cj-pain', name: 'Fricción', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626', bold: true },
      { id: 'st-cj-touch', name: 'Touchpoint', color: '#e0f2fe', textColor: '#0c4a6e', borderColor: '#0284c7' },
    ],
    branchLayout: { flow: 'down', align: 'center', columns: 2 },
    rootAttr: [
      { key: 'Persona', value: 'Usuario B2B', type: 'text' },
      { key: 'NPS Meta', value: '62', type: 'number' },
    ],
    childAttrKey: 'Satisfacción',
    childAttrType: 'number',
    childAttrValues: ['7', '5', '9', '8'],
    floatingNote: { title: 'Puntos de dolor', body: 'Usa FilterBar con Reglas AND para aislar fricciones.' },
    summaryLabel: 'Oportunidad UX clave',
    tasks: [{ offsetDays: 2 }, { offsetDays: 6 }],
  },
  'startup-pitch': {
    styles: [
      { id: 'st-pt-hook', name: 'Slide Clave', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706', bold: true },
      { id: 'st-pt-num', name: 'Métrica', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
      { id: 'st-pt-ask', name: 'Ask', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 1 },
    rootAttr: [
      { key: 'Ronda', value: 'Seed', type: 'text' },
      { key: 'Duración', value: '10 min', type: 'text' },
    ],
    childAttrKey: 'MilesUSD',
    childAttrType: 'number',
    childAttrValues: ['120', '250', '180'],
    formula: { label: 'Asignación ronda', fn: 'SUM', attrKey: 'MilesUSD', values: [120, 250, 180] },
    floatingNote: { title: 'Presentación', body: 'Pulsa F5 para presentar en modo Clásico, Dinámico o Prezi 3D.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 7 }],
  },
  'fullstack-roadmap': {
    styles: [
      { id: 'st-fs-core', name: 'Core', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-fs-opt', name: 'Opcional', color: '#f1f5f9', textColor: '#334155', borderColor: '#94a3b8' },
      { id: 'st-fs-done', name: 'Dominado', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    numbering: 'letters',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Año', value: '2026', type: 'text' },
      { key: 'Track', value: 'Fullstack', type: 'text' },
    ],
    childAttrKey: 'Horas',
    childAttrType: 'number',
    childAttrValues: ['40', '60', '35', '45'],
    floatingNote: { title: 'Plan personal', body: 'Marca los temas dominados en Propiedades → Texto.' },
    tasks: [{ offsetDays: 4 }, { offsetDays: 15 }, { offsetDays: -2, done: true }],
  },
  'financial-budget': {
    styles: [
      { id: 'st-fin-ing', name: 'Ingreso', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a', bold: true },
      { id: 'st-fin-gas', name: 'Gasto', color: '#fee2e2', textColor: '#991b1b', borderColor: '#dc2626' },
      { id: 'st-fin-kpi', name: 'Total fx', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 1 },
    rootAttr: [
      { key: 'Moneda', value: 'USD', type: 'text' },
      { key: 'Ejercicio', value: '2026', type: 'text' },
    ],
    childAttrKey: 'Monto',
    childAttrType: 'number',
    childAttrValues: ['12000', '8500', '4200', '3100'],
    formula: { label: 'Total categoría', fn: 'SUM', attrKey: 'Monto', values: [12000, 8500, 4200] },
    latex: 'ROI: $ROI = \\frac{\\text{Ganancia} - \\text{Inversión}}{\\text{Inversión}}$',
    floatingNote: { title: 'Cálculo vivo', body: 'Edita los atributos Monto de los hijos para recalcular el total.' },
    tasks: [{ offsetDays: -1 }, { offsetDays: 5 }],
  },
  'design-system': {
    styles: [
      { id: 'st-ds-tok', name: 'Token', color: '#e0e7ff', textColor: '#312e81', borderColor: '#6366f1' },
      { id: 'st-ds-comp', name: 'Componente', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-ds-a11y', name: 'Accesibilidad', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Sistema', value: 'Atomic Design', type: 'text' },
      { key: 'Contraste', value: 'WCAG AA', type: 'text' },
    ],
    childAttrKey: 'Componentes',
    childAttrType: 'number',
    childAttrValues: ['18', '24', '12', '8'],
    latex: 'Escala modular: $s_n = s_0 \\cdot 1.25^n$',
    floatingNote: { title: 'Temas UI', body: 'Alterna Claro / Oscuro / Sepia para probar tokens --sp-*.' },
    summaryLabel: 'Librería core lista',
    tasks: [{ offsetDays: 2 }, { offsetDays: 9 }],
  },
  'content-creator': {
    styles: [
      { id: 'st-cc-idea', name: 'Idea', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706' },
      { id: 'st-cc-prod', name: 'Producción', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-cc-pub', name: 'Publicado', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
    ],
    branchLayout: { flow: 'down', align: 'center', columns: 2 },
    rootAttr: [
      { key: 'Cadencia', value: '3 / semana', type: 'text' },
      { key: 'Formatos', value: 'Video + Post', type: 'text' },
    ],
    childAttrKey: 'Piezas',
    childAttrType: 'number',
    childAttrValues: ['4', '6', '8', '5'],
    formula: { label: 'Total piezas', fn: 'SUM', attrKey: 'Piezas', values: [4, 6, 8] },
    floatingNote: { title: 'Calendario editorial', body: 'Asigna fechas límite y controla publicaciones desde Tareas del Mapa.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 3 }, { offsetDays: -2, done: true }],
  },
  'health-wellness': {
    styles: [
      { id: 'st-hw-hab', name: 'Hábito', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
      { id: 'st-hw-meta', name: 'Meta', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-hw-al', name: 'Alerta', color: '#fef3c7', textColor: '#92400e', borderColor: '#d97706' },
    ],
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Frecuencia', value: 'Diaria', type: 'text' },
      { key: 'Enfoque', value: 'Integral', type: 'text' },
    ],
    childAttrKey: 'Minutos',
    childAttrType: 'number',
    childAttrValues: ['45', '20', '15', '30'],
    latex: 'IMC: $IMC = \\frac{\\text{peso}}{\\text{altura}^2}$',
    floatingNote: { title: 'Seguimiento semanal', body: 'Revisa tus metas en el subpanel Tareas del Mapa.' },
    tasks: [{ offsetDays: 0 }, { offsetDays: 1 }, { offsetDays: -1, done: true }],
  },
  'release-timeline': {
    styles: [
      { id: 'st-rt-ms', name: 'Hito', color: '#cffafe', textColor: '#155e75', borderColor: '#06b6d4', bold: true },
      { id: 'st-rt-dev', name: 'Entrega', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb' },
      { id: 'st-rt-qa', name: 'QA Gate', color: '#fef3c7', textColor: '#78350f', borderColor: '#d97706' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Año', value: '2026', type: 'text' },
      { key: 'Releases', value: '4 trimestres', type: 'text' },
    ],
    childAttrKey: 'Días',
    childAttrType: 'number',
    childAttrValues: ['14', '21', '10', '12'],
    formula: { label: 'Duración total', fn: 'SUM', attrKey: 'Días', values: [14, 21, 10] },
    floatingNote: { title: 'Ruta crítica', body: 'Usa Buscar y Reemplazar (Ctrl+H) para actualizar fechas en lote.' },
    tasks: [{ offsetDays: -1 }, { offsetDays: 0 }, { offsetDays: 11 }],
  },
  'user-manual-complete': {
    styles: [
      { id: 'st-um-tip', name: 'Tip Rápido', color: '#dcfce7', textColor: '#14532d', borderColor: '#16a34a' },
      { id: 'st-um-key', name: 'Atajo', color: '#dbeafe', textColor: '#1e3a8a', borderColor: '#2563eb', bold: true },
      { id: 'st-um-adv', name: 'Avanzado', color: '#ede9fe', textColor: '#4c1d95', borderColor: '#7c3aed' },
    ],
    numbering: 'decimal',
    branchLayout: { flow: 'right', align: 'start', columns: 2 },
    rootAttr: [
      { key: 'Versión', value: 'v3.5', type: 'text' },
      { key: 'Capítulos', value: '16', type: 'number' },
    ],
    childAttrKey: 'Sección',
    childAttrType: 'text',
    childAttrValues: ['Guía', 'Ref.', 'Práctica', 'Tip'],
    floatingNote: { title: 'Atajos editables', body: 'Abre ? o Menú → Atajos de Teclado para elegir FreeMind o Freeplane Classic.' },
    summaryLabel: 'Índice maestro',
    tasks: [{ offsetDays: 5 }, { offsetDays: -3, done: true }],
  },
};

const buildNamedStyles = (profile: TemplateProfile): NamedNodeStyle[] =>
  profile.styles.map((s) => ({
    id: s.id,
    name: s.name,
    style: {
      color: s.color,
      textColor: s.textColor,
      borderColor: s.borderColor,
      bold: s.bold,
    },
  }));

const appendUniqueAttr = (existing: NodeAttribute[] | undefined, attr: NodeAttribute): NodeAttribute[] => {
  const list = existing ? [...existing] : [];
  if (list.some((a) => a.key.toLowerCase() === attr.key.toLowerCase())) return list;
  list.push(attr);
  return list;
};

/**
 * Enriquece de forma pura y determinista una plantilla con capacidades reales v3.1–v3.5
 * sin mutar el objeto base ni alterar los IDs originales del mapa.
 */
export function enrichTemplateMap(templateId: string, baseMap: MindMap): MindMap {
  const profile = TEMPLATE_PROFILES[templateId];
  if (!profile) return baseMap;

  const nodes: Record<string, MindNode> = {};
  for (const [id, n] of Object.entries(baseMap.nodes)) {
    nodes[id] = {
      ...n,
      children: [...(n.children || [])],
      ...(n.attributes ? { attributes: n.attributes.map((a) => ({ ...a })) } : {}),
    };
  }

  const root = nodes[baseMap.rootId];
  if (!root) return baseMap;

  const customStyles = buildNamedStyles(profile);
  const rootChildren = (root.children || []).filter((cid) => Boolean(nodes[cid]));
  const isPolar = baseMap.layout === 'radial' || baseMap.layout === 'circular';

  // 1. Atributos en raíz
  let rootAttrs = root.attributes ? [...root.attributes] : [];
  profile.rootAttr.forEach((a, idx) => {
    rootAttrs = appendUniqueAttr(rootAttrs, { id: `tpl-${templateId}-ra-${idx}`, ...a });
  });
  root.attributes = rootAttrs;

  // 2. Numeración automática opcional en raíz
  if (profile.numbering && !root.autoNumbering) {
    root.autoNumbering = profile.numbering;
  }

  // 3. Estilos por nivel coherentes
  const levelStyles: MindMap['levelStyles'] = {
    0: { bold: true },
    1: { borderColor: profile.styles[0]?.borderColor },
  };

  // 4. Primera rama: alwaysUnfolded + enlace interno a segunda rama
  if (rootChildren.length >= 1) {
    const firstBranch = nodes[rootChildren[0]];
    firstBranch.alwaysUnfolded = true;
    firstBranch.styleId = customStyles[0]?.id;
    if (rootChildren.length >= 2 && !firstBranch.link) {
      firstBranch.link = `#${rootChildren[1]}`;
    }
  }

  // 5. Atributos contextuales en ramas principales
  rootChildren.forEach((cid, idx) => {
    const child = nodes[cid];
    const val = profile.childAttrValues[idx % profile.childAttrValues.length];
    child.attributes = appendUniqueAttr(child.attributes, {
      id: `tpl-${templateId}-ca-${idx}`,
      key: profile.childAttrKey,
      value: val,
      type: profile.childAttrType,
    });
  });

  // 6. Buscar primera rama con >= 2 hijos para layout híbrido, fórmula y/o nodo resumen
  const richParentId = rootChildren.find(
    (cid) => (nodes[cid].children || []).filter((gc) => Boolean(nodes[gc])).length >= 2
  );
  const richParent = richParentId ? nodes[richParentId] : root;
  const richChildrenIds = (richParent.children || []).filter((cid) => Boolean(nodes[cid]));

  if (!isPolar && profile.branchLayout && richParentId && !richParent.childLayout) {
    richParent.childLayout = profile.branchLayout;
  }

  // 7. Fórmula calculada segura en body (alimentada por atributos numéricos reales de sus hijos)
  if (profile.formula && richChildrenIds.length >= 2) {
    const f = profile.formula;
    richChildrenIds.slice(0, f.values.length).forEach((cid, idx) => {
      const target = nodes[cid];
      target.attributes = appendUniqueAttr(target.attributes, {
        id: `tpl-${templateId}-fa-${idx}`,
        key: f.attrKey,
        value: String(f.values[idx]),
        type: 'number',
      });
    });
    const formulaLine = `${f.label}: =${f.fn}(attr:${f.attrKey})`;
    richParent.body = formulaLine;
    richParent.styleId = customStyles[1]?.id || richParent.styleId;
  }

  // 8. Ecuación LaTeX (KaTeX offline) en un nodo con cuerpo distinto al que lleva fórmula fx
  if (profile.latex) {
    const latexTargetId =
      rootChildren.find((cid) => cid !== richParentId) ||
      richChildrenIds[0] ||
      rootChildren[0];
    if (latexTargetId) {
      const target = nodes[latexTargetId];
      if (!target.body || !target.body.includes('$')) {
        target.body = target.body ? `${target.body}\n${profile.latex}` : profile.latex;
      }
    }
  }

  // 9. Detalle colapsable en un nodo con cuerpo largo (sin ocultar fórmula fx)
  const collapsibleCandidate = Object.values(nodes).find(
    (n) =>
      n.id !== baseMap.rootId &&
      n.id !== richParentId &&
      Boolean(n.body && n.body.length >= 30 && !n.body.includes('=') && !n.body.includes('$'))
  );
  if (collapsibleCandidate) {
    collapsibleCandidate.bodyCollapsed = true;
  }

  // 10. Fechas límite y tareas realistas
  if (profile.tasks && profile.tasks.length > 0) {
    const candidateIds = [
      ...richChildrenIds,
      ...rootChildren.filter((cid) => !richChildrenIds.includes(cid)),
    ];
    profile.tasks.forEach((task, idx) => {
      const targetId = candidateIds[idx];
      if (!targetId || !nodes[targetId]) return;
      nodes[targetId].dueDate = getOffsetIsoDate(task.offsetDays);
      if (task.done) {
        nodes[targetId].taskCompleted = true;
        nodes[targetId].progress = 100;
      }
    });
  }

  // 11. Nodo Resumen con llave SVG (solo en mapas con rama de >= 2 hijos y sin resúmenes previos)
  let summaries: SummaryNodeGroup[] | undefined = baseMap.summaries
    ? baseMap.summaries.map((s) => ({ ...s, childIds: [...s.childIds] }))
    : undefined;
  if (profile.summaryLabel && richParentId && richChildrenIds.length >= 2 && (!summaries || summaries.length === 0)) {
    const summaryNodeId = `tpl-${templateId}-summary`;
    if (!nodes[summaryNodeId]) {
      nodes[summaryNodeId] = {
        id: summaryNodeId,
        text: profile.summaryLabel,
        parentId: richParentId,
        children: [],
        side: richParent.side || 'right',
        isSummaryNode: true,
        color: profile.styles[1]?.color || '#e0e7ff',
        borderColor: profile.styles[1]?.borderColor || '#6366f1',
        textColor: profile.styles[1]?.textColor || '#1e3a8a',
        bold: true,
      };
      summaries = [
        ...(summaries || []),
        {
          id: `tpl-${templateId}-sumgrp`,
          parentId: richParentId,
          childIds: richChildrenIds.slice(0, 2),
          summaryNodeId,
          braceStyle: 'curly',
          color: profile.styles[1]?.borderColor || '#6366f1',
        },
      ];
    }
  }

  // 12. Nodo flotante libre (Post-it) contextual
  const floatId = `tpl-${templateId}-float`;
  if (!nodes[floatId]) {
    nodes[floatId] = {
      id: floatId,
      text: profile.floatingNote.title,
      body: profile.floatingNote.body,
      parentId: null,
      children: [],
      isFreeFloating: true,
      freePosition: { x: -420, y: 260 },
      color: '#fef3c7',
      borderColor: '#f59e0b',
      textColor: '#78350f',
      shape: 'rectangle',
      bold: true,
    };
  }

  return {
    ...baseMap,
    nodes,
    customStyles,
    levelStyles,
    levelStylesEnabled: true,
    ...(summaries ? { summaries } : {}),
  };
}
