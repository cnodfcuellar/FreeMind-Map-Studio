export type VectorCollection = 'all' | 'tematicas' | 'bocetos' | 'personajes' | 'marcas' | 'videojuegos' | 'doodles';
export type VectorCategory =
  | 'todas'
  | 'negocios'
  | 'tecnologia'
  | 'educacion'
  | 'creatividad'
  | 'personas'
  | 'metas';

export interface VectorCollectionSource {
  name: string;
  repo?: string;
  url?: string;
  license: string;
}

export const VECTOR_COLLECTION_SOURCES: Record<Exclude<VectorCollection, 'all'>, VectorCollectionSource> = {
  tematicas: { name: 'FreeMind Map Studio (Interno)', license: 'MIT' },
  bocetos: { name: 'FreeMind Map Studio (Interno)', license: 'MIT' },
  personajes: { name: 'FreeMind Map Studio (Interno)', license: 'MIT' },
  marcas: { name: 'SVGL', repo: 'pheralb/svgl', url: 'https://github.com/pheralb/svgl', license: 'MIT' },
  videojuegos: {
    name: 'RPG Awesome',
    repo: 'nagoshiashumari/Rpg-Awesome',
    url: 'https://github.com/nagoshiashumari/Rpg-Awesome',
    license: 'BSD-2-Clause / CC BY 3.0',
  },
  doodles: {
    name: 'Mega Doodles Pack',
    repo: 'MariaLetta/mega-doodles-pack',
    url: 'https://github.com/MariaLetta/mega-doodles-pack',
    license: 'CC BY-SA 4.0',
  },
};

export interface VectorIllustration {
  id: string;
  title: string;
  collection: Exclude<VectorCollection, 'all'>;
  category: Exclude<VectorCategory, 'todas'>;
  tags: string[];
  supportsAccent?: boolean;
  source: VectorCollectionSource;
  getDataUri: (accentColor?: string) => string;
}

// 8 colores oficiales de énfasis (sincronizados con ColorPicker.tsx)
export const VECTOR_GALLERY_ACCENTS: { hex: string; name: string }[] = [
  { hex: '#2563eb', name: 'Azul' },
  { hex: '#16a34a', name: 'Verde' },
  { hex: '#d97706', name: 'Ámbar' },
  { hex: '#ea580c', name: 'Naranja' },
  { hex: '#dc2626', name: 'Rojo' },
  { hex: '#7c3aed', name: 'Violeta' },
  { hex: '#db2777', name: 'Magenta' },
  { hex: '#0f172a', name: 'Oscuro' },
];

export const VECTOR_CATEGORIES: { id: VectorCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'negocios', label: 'Negocios' },
  { id: 'tecnologia', label: 'Tecnología' },
  { id: 'educacion', label: 'Educación' },
  { id: 'creatividad', label: 'Creatividad' },
  { id: 'personas', label: 'Personas' },
  { id: 'metas', label: 'Metas' },
];

const DEFAULT_ACCENT = '#2563eb';

// Carga automática de todos los archivos .svg reales desde src/assets/gallery/
const RAW_SVGS = import.meta.glob<string>('../assets/gallery/**/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const toSvgDataUri = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim().replace(/\s+/g, ' '))}`;

interface GalleryMeta {
  id: string;
  file: string;
  title: string;
  collection: Exclude<VectorCollection, 'all'>;
  category: Exclude<VectorCategory, 'todas'>;
  tags: string[];
  supportsAccent?: boolean;
}

const buildItem = (meta: GalleryMeta): VectorIllustration => {
  const key = `../assets/gallery/${meta.collection}/${meta.file}`;
  const rawSvg = RAW_SVGS[key] || '';

  return {
    id: meta.id,
    title: meta.title,
    collection: meta.collection,
    category: meta.category,
    tags: meta.tags,
    supportsAccent: meta.supportsAccent,
    source: VECTOR_COLLECTION_SOURCES[meta.collection],
    getDataUri: (accentColor?: string) => {
      if (!meta.supportsAccent || !accentColor) {
        return toSvgDataUri(rawSvg);
      }
      const safeAccent = /^#[0-9a-fA-F]{3,8}$/.test(accentColor) ? accentColor : DEFAULT_ACCENT;
      return toSvgDataUri(rawSvg.replace(/#2563eb/gi, safeAccent));
    },
  };
};

const GALLERY_METADATA: GalleryMeta[] = [
  // 1. 34 Ilustraciones Temáticas (src/assets/gallery/tematicas/*.svg)
  { id: 'thm-brain-ai', file: 'brain-ai.svg', title: 'IA y Redes Neuronales', collection: 'tematicas', category: 'tecnologia', tags: ['ia', 'inteligencia', 'cerebro', 'red', 'neuronal'] },
  { id: 'thm-strategy-chess', file: 'strategy-chess.svg', title: 'Estrategia y Ajedrez', collection: 'tematicas', category: 'negocios', tags: ['estrategia', 'ajedrez', 'plan', 'tactica'] },
  { id: 'thm-cloud-infra', file: 'cloud-infra.svg', title: 'Infraestructura Cloud', collection: 'tematicas', category: 'tecnologia', tags: ['cloud', 'nube', 'servidor', 'infraestructura'] },
  { id: 'thm-rocket-launch', file: 'rocket-launch.svg', title: 'Lanzamiento Cohete', collection: 'tematicas', category: 'metas', tags: ['cohete', 'inicio', 'startup', 'lanzamiento'] },
  { id: 'thm-code-dev', file: 'code-dev.svg', title: 'Código y Desarrollo', collection: 'tematicas', category: 'tecnologia', tags: ['codigo', 'programacion', 'software', 'dev'] },
  { id: 'thm-marketing-target', file: 'marketing-target.svg', title: 'Diana de Marketing', collection: 'tematicas', category: 'metas', tags: ['marketing', 'diana', 'objetivo', 'conversion'] },
  { id: 'thm-finance-growth', file: 'finance-growth.svg', title: 'Crecimiento Financiero', collection: 'tematicas', category: 'negocios', tags: ['finanzas', 'crecimiento', 'dinero', 'metricas'] },
  { id: 'thm-design-palette', file: 'design-palette.svg', title: 'Diseño UI/UX', collection: 'tematicas', category: 'creatividad', tags: ['diseño', 'paleta', 'ui', 'ux', 'color'] },
  { id: 'thm-security-shield', file: 'security-shield.svg', title: 'Ciberseguridad', collection: 'tematicas', category: 'tecnologia', tags: ['seguridad', 'escudo', 'privacidad', 'proteccion'] },
  { id: 'thm-health-heart', file: 'health-heart.svg', title: 'Salud y Bienestar', collection: 'tematicas', category: 'personas', tags: ['salud', 'bienestar', 'corazon', 'vida'] },
  { id: 'thm-education-cap', file: 'education-cap.svg', title: 'Educación y Estudio', collection: 'tematicas', category: 'educacion', tags: ['educacion', 'graduacion', 'estudio', 'universidad'] },
  { id: 'thm-agile-kanban', file: 'agile-kanban.svg', title: 'Tablero Ágil Kanban', collection: 'tematicas', category: 'negocios', tags: ['kanban', 'agil', 'tareas', 'sprint'] },
  { id: 'thm-mobile-app', file: 'mobile-app.svg', title: 'App Móvil', collection: 'tematicas', category: 'tecnologia', tags: ['movil', 'celular', 'app', 'smartphone'] },
  { id: 'thm-global-network', file: 'global-network.svg', title: 'Red Global', collection: 'tematicas', category: 'negocios', tags: ['global', 'mundo', 'red', 'conexiones'] },
  { id: 'thm-idea-bulb', file: 'idea-bulb.svg', title: 'Bombilla de Ideas', collection: 'tematicas', category: 'creatividad', tags: ['idea', 'innovacion', 'bombilla', 'inspiracion'] },
  { id: 'thm-swot-matrix', file: 'swot-matrix.svg', title: 'Matriz DAFO / SWOT', collection: 'tematicas', category: 'negocios', tags: ['dafo', 'foda', 'swot', 'matriz', 'analisis'] },
  { id: 'thm-database-cluster', file: 'database-cluster.svg', title: 'Base de Datos', collection: 'tematicas', category: 'tecnologia', tags: ['datos', 'database', 'sql', 'bigdata'] },
  { id: 'thm-team-collab', file: 'team-collab.svg', title: 'Colaboración en Equipo', collection: 'tematicas', category: 'personas', tags: ['equipo', 'colaboracion', 'grupo', 'personas'] },
  { id: 'thm-workflow-gear', file: 'workflow-gear.svg', title: 'Flujos y Procesos', collection: 'tematicas', category: 'negocios', tags: ['flujo', 'proceso', 'engranaje', 'automatizacion'] },
  { id: 'thm-customer-journey', file: 'customer-journey.svg', title: 'Experiencia Cliente', collection: 'tematicas', category: 'personas', tags: ['cliente', 'journey', 'estrellas', 'calidad'] },
  { id: 'thm-ecommerce-cart', file: 'ecommerce-cart.svg', title: 'E-Commerce', collection: 'tematicas', category: 'negocios', tags: ['tienda', 'ventas', 'carrito', 'comercio'] },
  { id: 'thm-gamification-trophy', file: 'gamification-trophy.svg', title: 'Trofeo y Logros', collection: 'tematicas', category: 'metas', tags: ['trofeo', 'logro', 'premio', 'meta', 'exito'] },
  { id: 'thm-podcast-mic', file: 'podcast-mic.svg', title: 'Podcast y Audio', collection: 'tematicas', category: 'creatividad', tags: ['podcast', 'microfono', 'audio', 'charla'] },
  { id: 'thm-analytics-pie', file: 'analytics-pie.svg', title: 'Gráfico y Analítica', collection: 'tematicas', category: 'metas', tags: ['grafico', 'analitica', 'reporte', 'datos'] },
  { id: 'thm-ai-robot', file: 'ai-robot.svg', title: 'Asistente Robot IA', collection: 'tematicas', category: 'tecnologia', tags: ['robot', 'asistente', 'ia', 'bot'] },
  { id: 'thm-calendar-schedule', file: 'calendar-schedule.svg', title: 'Calendario y Agenda', collection: 'tematicas', category: 'metas', tags: ['calendario', 'fecha', 'agenda', 'planificacion'] },
  { id: 'thm-product-box', file: 'product-box.svg', title: 'Producto y Entrega', collection: 'tematicas', category: 'negocios', tags: ['producto', 'paquete', 'caja', 'entrega'] },
  { id: 'thm-pitch-deck', file: 'pitch-deck.svg', title: 'Presentación Pitch', collection: 'tematicas', category: 'educacion', tags: ['presentacion', 'pitch', 'diapositivas', 'exposicion'] },
  { id: 'thm-blockchain-crypto', file: 'blockchain-crypto.svg', title: 'Blockchain y Redes', collection: 'tematicas', category: 'tecnologia', tags: ['blockchain', 'cripto', 'nodos', 'cadena'] },
  { id: 'thm-sustainability-leaf', file: 'sustainability-leaf.svg', title: 'Sostenibilidad', collection: 'tematicas', category: 'creatividad', tags: ['ecologia', 'hoja', 'verde', 'sostenible'] },
  { id: 'thm-bug-fix', file: 'bug-fix.svg', title: 'Corrección de Errores', collection: 'tematicas', category: 'tecnologia', tags: ['bug', 'error', 'debug', 'qa'] },
  { id: 'thm-mind-map-hub', file: 'mind-map-hub.svg', title: 'Mapa Mental Central', collection: 'tematicas', category: 'educacion', tags: ['mapa', 'mental', 'nodos', 'ideas'] },
  { id: 'thm-timeline-pipeline', file: 'timeline-pipeline-arrow.svg', title: 'Cronograma con Flechas', collection: 'tematicas', category: 'metas', tags: ['cronograma', 'hitos', 'fechas', 'flechas'] },
  { id: 'thm-user-manual-book', file: 'user-manual-book.svg', title: 'Manual y Guía', collection: 'tematicas', category: 'educacion', tags: ['manual', 'libro', 'guia', 'lectura'] },

  // 2. 10 Escenas estilo Boceto (src/assets/gallery/bocetos/*.svg, acento #2563eb reemplazable en vivo)
  { id: 'ddl-brainstorm', file: 'lluvia-de-ideas.svg', title: 'Lluvia de Ideas', collection: 'bocetos', category: 'creatividad', tags: ['boceto', 'ideas', 'creatividad', 'bombilla', 'notas'], supportsAccent: true },
  { id: 'ddl-reading', file: 'leyendo-estudiando.svg', title: 'Leyendo y Estudiando', collection: 'bocetos', category: 'educacion', tags: ['boceto', 'leer', 'libro', 'estudio', 'aprender'], supportsAccent: true },
  { id: 'ddl-presentation', file: 'presentacion-en-vivo.svg', title: 'Presentación en Vivo', collection: 'bocetos', category: 'educacion', tags: ['boceto', 'presentar', 'pizarra', 'grafico', 'charla'], supportsAccent: true },
  { id: 'ddl-coffee', file: 'cafe-creativo.svg', title: 'Café Creativo', collection: 'bocetos', category: 'creatividad', tags: ['boceto', 'cafe', 'pausa', 'inspiracion', 'taza'], supportsAccent: true },
  { id: 'ddl-teamwork', file: 'trabajo-en-equipo.svg', title: 'Trabajo en Equipo', collection: 'bocetos', category: 'personas', tags: ['boceto', 'equipo', 'colaborar', 'grupo', 'personas'], supportsAccent: true },
  { id: 'ddl-goal', file: 'meta-alcanzada.svg', title: 'Meta Alcanzada', collection: 'bocetos', category: 'metas', tags: ['boceto', 'meta', 'cima', 'bandera', 'logro'], supportsAccent: true },
  { id: 'ddl-workspace', file: 'espacio-de-trabajo.svg', title: 'Espacio de Trabajo', collection: 'bocetos', category: 'tecnologia', tags: ['boceto', 'laptop', 'escritorio', 'trabajo', 'pc'], supportsAccent: true },
  { id: 'ddl-growth', file: 'crecimiento-organico.svg', title: 'Crecimiento Orgánico', collection: 'bocetos', category: 'negocios', tags: ['boceto', 'planta', 'crecer', 'evolucion', 'negocio'], supportsAccent: true },
  { id: 'ddl-rocket', file: 'cohete-boceto.svg', title: 'Cohete Boceto', collection: 'bocetos', category: 'metas', tags: ['boceto', 'cohete', 'despegue', 'rapido', 'inicio'], supportsAccent: true },
  { id: 'ddl-focus', file: 'enfoque-y-calma.svg', title: 'Enfoque y Calma', collection: 'bocetos', category: 'personas', tags: ['boceto', 'enfoque', 'calma', 'equilibrio', 'mindfulness'], supportsAccent: true },

  // 3. 6 Retratos estilo Personajes (src/assets/gallery/personajes/*.svg, acento #2563eb reemplazable en vivo)
  { id: 'pep-leader', file: 'lider-estratega.svg', title: 'Líder / Estratega', collection: 'personajes', category: 'personas', tags: ['persona', 'lider', 'estratega', 'jefe', 'organigrama'], supportsAccent: true },
  { id: 'pep-developer', file: 'desarrolladora-tech.svg', title: 'Desarrolladora Tech', collection: 'personajes', category: 'tecnologia', tags: ['persona', 'desarrolladora', 'ingeniera', 'tech', 'programadora'], supportsAccent: true },
  { id: 'pep-designer', file: 'disenador-creativo.svg', title: 'Diseñador Creativo', collection: 'personajes', category: 'creatividad', tags: ['persona', 'diseñador', 'creativo', 'arte', 'ux'], supportsAccent: true },
  { id: 'pep-mentor', file: 'docente-mentor.svg', title: 'Docente / Mentor', collection: 'personajes', category: 'educacion', tags: ['persona', 'docente', 'profesor', 'mentor', 'guia'], supportsAccent: true },
  { id: 'pep-student', file: 'estudiante.svg', title: 'Estudiante', collection: 'personajes', category: 'educacion', tags: ['persona', 'estudiante', 'alumno', 'aprendiz', 'joven'], supportsAccent: true },
  { id: 'pep-customer', file: 'cliente-usuario.svg', title: 'Cliente / Usuario', collection: 'personajes', category: 'negocios', tags: ['persona', 'cliente', 'usuario', 'empatia', 'avatar'], supportsAccent: true },

  // 4. 48 Logos oficiales de marcas (SVGL, licencia MIT — src/assets/gallery/marcas/*.svg)
  { id: 'brd-openai', file: 'openai.svg', title: 'OpenAI', collection: 'marcas', category: 'tecnologia', tags: ['ia', 'chatgpt', 'openai', 'ai'] },
  { id: 'brd-claude', file: 'claude.svg', title: 'Claude AI', collection: 'marcas', category: 'tecnologia', tags: ['ia', 'claude', 'anthropic', 'ai'] },
  { id: 'brd-gemini', file: 'gemini.svg', title: 'Gemini', collection: 'marcas', category: 'tecnologia', tags: ['ia', 'gemini', 'google', 'ai'] },
  { id: 'brd-figma', file: 'figma.svg', title: 'Figma', collection: 'marcas', category: 'creatividad', tags: ['diseño', 'ui', 'ux', 'figma'] },
  { id: 'brd-notion', file: 'notion.svg', title: 'Notion', collection: 'marcas', category: 'educacion', tags: ['notas', 'wiki', 'notion', 'productividad'] },
  { id: 'brd-slack', file: 'slack.svg', title: 'Slack', collection: 'marcas', category: 'negocios', tags: ['chat', 'equipo', 'slack'] },
  { id: 'brd-canva', file: 'canva.svg', title: 'Canva', collection: 'marcas', category: 'creatividad', tags: ['diseño', 'canva', 'plantillas'] },
  { id: 'brd-linear', file: 'linear.svg', title: 'Linear', collection: 'marcas', category: 'negocios', tags: ['proyectos', 'tareas', 'linear'] },
  { id: 'brd-obsidian', file: 'obsidian.svg', title: 'Obsidian', collection: 'marcas', category: 'educacion', tags: ['notas', 'markdown', 'obsidian'] },
  { id: 'brd-trello', file: 'trello.svg', title: 'Trello', collection: 'marcas', category: 'negocios', tags: ['kanban', 'tablero', 'trello'] },
  { id: 'brd-zoom', file: 'zoom.svg', title: 'Zoom', collection: 'marcas', category: 'personas', tags: ['reunion', 'video', 'zoom'] },
  { id: 'brd-google', file: 'google.svg', title: 'Google', collection: 'marcas', category: 'negocios', tags: ['google', 'buscador', 'web'] },
  { id: 'brd-youtube', file: 'youtube.svg', title: 'YouTube', collection: 'marcas', category: 'creatividad', tags: ['video', 'youtube', 'streaming'] },
  { id: 'brd-whatsapp', file: 'whatsapp.svg', title: 'WhatsApp', collection: 'marcas', category: 'personas', tags: ['chat', 'mensajes', 'whatsapp'] },
  { id: 'brd-instagram', file: 'instagram.svg', title: 'Instagram', collection: 'marcas', category: 'creatividad', tags: ['red', 'social', 'instagram'] },
  { id: 'brd-linkedin', file: 'linkedin.svg', title: 'LinkedIn', collection: 'marcas', category: 'negocios', tags: ['empleo', 'red', 'linkedin'] },
  { id: 'brd-x', file: 'x.svg', title: 'X / Twitter', collection: 'marcas', category: 'personas', tags: ['red', 'social', 'x', 'twitter'] },
  { id: 'brd-discord', file: 'discord.svg', title: 'Discord', collection: 'marcas', category: 'personas', tags: ['comunidad', 'chat', 'discord'] },
  { id: 'brd-telegram', file: 'telegram.svg', title: 'Telegram', collection: 'marcas', category: 'personas', tags: ['mensajes', 'chat', 'telegram'] },
  { id: 'brd-tiktok', file: 'tiktok.svg', title: 'TikTok', collection: 'marcas', category: 'creatividad', tags: ['video', 'red', 'tiktok'] },
  { id: 'brd-spotify', file: 'spotify.svg', title: 'Spotify', collection: 'marcas', category: 'creatividad', tags: ['musica', 'audio', 'podcast', 'spotify'] },
  { id: 'brd-chrome', file: 'chrome.svg', title: 'Google Chrome', collection: 'marcas', category: 'tecnologia', tags: ['navegador', 'web', 'chrome'] },
  { id: 'brd-github', file: 'github.svg', title: 'GitHub', collection: 'marcas', category: 'tecnologia', tags: ['git', 'codigo', 'repo', 'github'] },
  { id: 'brd-git', file: 'git.svg', title: 'Git', collection: 'marcas', category: 'tecnologia', tags: ['git', 'control', 'versiones'] },
  { id: 'brd-vscode', file: 'vscode.svg', title: 'VS Code', collection: 'marcas', category: 'tecnologia', tags: ['editor', 'codigo', 'vscode'] },
  { id: 'brd-javascript', file: 'javascript.svg', title: 'JavaScript', collection: 'marcas', category: 'tecnologia', tags: ['js', 'javascript', 'codigo', 'web'] },
  { id: 'brd-typescript', file: 'typescript.svg', title: 'TypeScript', collection: 'marcas', category: 'tecnologia', tags: ['ts', 'typescript', 'codigo', 'web'] },
  { id: 'brd-python', file: 'python.svg', title: 'Python', collection: 'marcas', category: 'tecnologia', tags: ['python', 'ia', 'datos', 'codigo'] },
  { id: 'brd-react', file: 'react.svg', title: 'React', collection: 'marcas', category: 'tecnologia', tags: ['react', 'frontend', 'ui', 'web'] },
  { id: 'brd-vite', file: 'vite.svg', title: 'Vite', collection: 'marcas', category: 'tecnologia', tags: ['vite', 'build', 'frontend'] },
  { id: 'brd-tailwindcss', file: 'tailwindcss.svg', title: 'Tailwind CSS', collection: 'marcas', category: 'creatividad', tags: ['css', 'tailwind', 'estilos'] },
  { id: 'brd-nodejs', file: 'nodejs.svg', title: 'Node.js', collection: 'marcas', category: 'tecnologia', tags: ['node', 'backend', 'javascript'] },
  { id: 'brd-docker', file: 'docker.svg', title: 'Docker', collection: 'marcas', category: 'tecnologia', tags: ['docker', 'contenedores', 'devops'] },
  { id: 'brd-postgresql', file: 'postgresql.svg', title: 'PostgreSQL', collection: 'marcas', category: 'tecnologia', tags: ['sql', 'base', 'datos', 'postgres'] },
  { id: 'brd-mongodb', file: 'mongodb.svg', title: 'MongoDB', collection: 'marcas', category: 'tecnologia', tags: ['nosql', 'base', 'datos', 'mongo'] },
  { id: 'brd-supabase', file: 'supabase.svg', title: 'Supabase', collection: 'marcas', category: 'tecnologia', tags: ['backend', 'base', 'datos', 'supabase'] },
  { id: 'brd-firebase', file: 'firebase.svg', title: 'Firebase', collection: 'marcas', category: 'tecnologia', tags: ['cloud', 'google', 'firebase'] },
  { id: 'brd-vercel', file: 'vercel.svg', title: 'Vercel', collection: 'marcas', category: 'tecnologia', tags: ['hosting', 'deploy', 'vercel'] },
  { id: 'brd-cloudflare', file: 'cloudflare.svg', title: 'Cloudflare', collection: 'marcas', category: 'tecnologia', tags: ['cdn', 'seguridad', 'cloudflare'] },
  { id: 'brd-linux', file: 'linux.svg', title: 'Linux', collection: 'marcas', category: 'tecnologia', tags: ['so', 'servidor', 'linux'] },
  { id: 'brd-android', file: 'android.svg', title: 'Android', collection: 'marcas', category: 'tecnologia', tags: ['movil', 'app', 'android'] },
  { id: 'brd-apple', file: 'apple.svg', title: 'Apple', collection: 'marcas', category: 'negocios', tags: ['apple', 'mac', 'ios'] },
  { id: 'brd-stripe', file: 'stripe.svg', title: 'Stripe', collection: 'marcas', category: 'negocios', tags: ['pagos', 'checkout', 'stripe'] },
  { id: 'brd-paypal', file: 'paypal.svg', title: 'PayPal', collection: 'marcas', category: 'negocios', tags: ['pagos', 'dinero', 'paypal'] },
  { id: 'brd-shopify', file: 'shopify.svg', title: 'Shopify', collection: 'marcas', category: 'negocios', tags: ['ecommerce', 'tienda', 'shopify'] },
  { id: 'brd-wordpress', file: 'wordpress.svg', title: 'WordPress', collection: 'marcas', category: 'negocios', tags: ['cms', 'blog', 'web', 'wordpress'] },
  { id: 'brd-aws', file: 'aws.svg', title: 'AWS', collection: 'marcas', category: 'tecnologia', tags: ['cloud', 'amazon', 'aws'] },
  { id: 'brd-meta', file: 'meta.svg', title: 'Meta', collection: 'marcas', category: 'negocios', tags: ['meta', 'facebook', 'redes'] },

  // 5. 48 Gráficos vectoriales RPG Awesome (src/assets/gallery/videojuegos/*.svg, acento #2563eb reemplazable)
  { id: 'rpg-broadsword', file: 'broadsword.svg', title: 'Espada', collection: 'videojuegos', category: 'metas', tags: ['espada', 'arma', 'rpg', 'combate'], supportsAccent: true },
  { id: 'rpg-crossed-swords', file: 'crossed-swords.svg', title: 'Espadas Cruzadas', collection: 'videojuegos', category: 'metas', tags: ['duelo', 'batalla', 'pvp', 'rpg'], supportsAccent: true },
  { id: 'rpg-shield', file: 'shield.svg', title: 'Escudo', collection: 'videojuegos', category: 'tecnologia', tags: ['escudo', 'defensa', 'seguridad', 'rpg'], supportsAccent: true },
  { id: 'rpg-dragon', file: 'dragon.svg', title: 'Dragón', collection: 'videojuegos', category: 'creatividad', tags: ['dragon', 'jefe', 'fantasia', 'rpg'], supportsAccent: true },
  { id: 'rpg-potion', file: 'potion.svg', title: 'Poción', collection: 'videojuegos', category: 'personas', tags: ['pocion', 'vida', 'magia', 'rpg'], supportsAccent: true },
  { id: 'rpg-crown', file: 'crown.svg', title: 'Corona', collection: 'videojuegos', category: 'metas', tags: ['corona', 'rey', 'campeon', 'rpg'], supportsAccent: true },
  { id: 'rpg-castle-emblem', file: 'castle-emblem.svg', title: 'Castillo', collection: 'videojuegos', category: 'negocios', tags: ['castillo', 'reino', 'base', 'rpg'], supportsAccent: true },
  { id: 'rpg-tower', file: 'tower.svg', title: 'Torre', collection: 'videojuegos', category: 'negocios', tags: ['torre', 'defensa', 'nivel', 'rpg'], supportsAccent: true },
  { id: 'rpg-gold-bar', file: 'gold-bar.svg', title: 'Lingotes de Oro', collection: 'videojuegos', category: 'metas', tags: ['tesoro', 'oro', 'recompensa', 'rpg'], supportsAccent: true },
  { id: 'rpg-gem', file: 'gem.svg', title: 'Gema', collection: 'videojuegos', category: 'metas', tags: ['gema', 'diamante', 'premio', 'rpg'], supportsAccent: true },
  { id: 'rpg-crystal-ball', file: 'crystal-ball.svg', title: 'Bola de Cristal', collection: 'videojuegos', category: 'creatividad', tags: ['cristal', 'magia', 'vision', 'rpg'], supportsAccent: true },
  { id: 'rpg-skull', file: 'skull.svg', title: 'Calavera', collection: 'videojuegos', category: 'personas', tags: ['calavera', 'jefe', 'peligro', 'rpg'], supportsAccent: true },
  { id: 'rpg-helmet', file: 'helmet.svg', title: 'Casco', collection: 'videojuegos', category: 'personas', tags: ['casco', 'guerrero', 'armadura', 'rpg'], supportsAccent: true },
  { id: 'rpg-axe', file: 'axe.svg', title: 'Hacha', collection: 'videojuegos', category: 'metas', tags: ['hacha', 'arma', 'guerrero', 'rpg'], supportsAccent: true },
  { id: 'rpg-archer', file: 'archer.svg', title: 'Arquería', collection: 'videojuegos', category: 'metas', tags: ['arco', 'flecha', 'diana', 'rpg'], supportsAccent: true },
  { id: 'rpg-crystal-wand', file: 'crystal-wand.svg', title: 'Varita Mágica', collection: 'videojuegos', category: 'creatividad', tags: ['varita', 'magia', 'hechizo', 'rpg'], supportsAccent: true },
  { id: 'rpg-scroll-unfurled', file: 'scroll-unfurled.svg', title: 'Pergamino', collection: 'videojuegos', category: 'educacion', tags: ['pergamino', 'mision', 'mapa', 'rpg'], supportsAccent: true },
  { id: 'rpg-book', file: 'book.svg', title: 'Libro de Hechizos', collection: 'videojuegos', category: 'educacion', tags: ['libro', 'grimorio', 'saber', 'rpg'], supportsAccent: true },
  { id: 'rpg-fire', file: 'fire.svg', title: 'Fuego', collection: 'videojuegos', category: 'creatividad', tags: ['fuego', 'llama', 'elemento', 'rpg'], supportsAccent: true },
  { id: 'rpg-lightning-bolt', file: 'lightning-bolt.svg', title: 'Rayo', collection: 'videojuegos', category: 'tecnologia', tags: ['rayo', 'energia', 'poder', 'rpg'], supportsAccent: true },
  { id: 'rpg-snowflake', file: 'snowflake.svg', title: 'Hielo', collection: 'videojuegos', category: 'tecnologia', tags: ['hielo', 'escarcha', 'elemento', 'rpg'], supportsAccent: true },
  { id: 'rpg-poison-cloud', file: 'poison-cloud.svg', title: 'Veneno', collection: 'videojuegos', category: 'tecnologia', tags: ['veneno', 'pocion', 'alquimia', 'rpg'], supportsAccent: true },
  { id: 'rpg-hearts', file: 'hearts.svg', title: 'Corazón de Vida', collection: 'videojuegos', category: 'personas', tags: ['corazon', 'vida', 'hp', 'rpg'], supportsAccent: true },
  { id: 'rpg-player-king', file: 'player-king.svg', title: 'Héroe', collection: 'videojuegos', category: 'personas', tags: ['heroe', 'jugador', 'personaje', 'rpg'], supportsAccent: true },
  { id: 'rpg-trophy', file: 'trophy.svg', title: 'Trofeo', collection: 'videojuegos', category: 'metas', tags: ['trofeo', 'victoria', 'logro', 'rpg'], supportsAccent: true },
  { id: 'rpg-perspective-dice-random', file: 'perspective-dice-random.svg', title: 'Dado RPG', collection: 'videojuegos', category: 'creatividad', tags: ['dado', 'azar', 'rol', 'd20', 'rpg'], supportsAccent: true },
  { id: 'rpg-compass', file: 'compass.svg', title: 'Brújula', collection: 'videojuegos', category: 'educacion', tags: ['brujula', 'exploracion', 'aventura', 'rpg'], supportsAccent: true },
  { id: 'rpg-key', file: 'key.svg', title: 'Llave', collection: 'videojuegos', category: 'negocios', tags: ['llave', 'acceso', 'secreto', 'rpg'], supportsAccent: true },
  { id: 'rpg-locked-fortress', file: 'locked-fortress.svg', title: 'Candado', collection: 'videojuegos', category: 'tecnologia', tags: ['candado', 'bloqueado', 'seguridad', 'rpg'], supportsAccent: true },
  { id: 'rpg-bomb-explosion', file: 'bomb-explosion.svg', title: 'Bomba', collection: 'videojuegos', category: 'metas', tags: ['bomba', 'explosion', 'accion', 'rpg'], supportsAccent: true },
  { id: 'rpg-cog', file: 'cog.svg', title: 'Engranaje', collection: 'videojuegos', category: 'tecnologia', tags: ['engranaje', 'mecanica', 'ajuste', 'rpg'], supportsAccent: true },
  { id: 'rpg-robot-arm', file: 'robot-arm.svg', title: 'Brazo Robótico', collection: 'videojuegos', category: 'tecnologia', tags: ['robot', 'scifi', 'futuro', 'rpg'], supportsAccent: true },
  { id: 'rpg-falling', file: 'falling.svg', title: 'Caída / Impacto', collection: 'videojuegos', category: 'metas', tags: ['caida', 'impacto', 'accion', 'rpg'], supportsAccent: true },
  { id: 'rpg-monster-skull', file: 'monster-skull.svg', title: 'Monstruo', collection: 'videojuegos', category: 'creatividad', tags: ['monstruo', 'criatura', 'jefe', 'rpg'], supportsAccent: true },
  { id: 'rpg-wolf-head', file: 'wolf-head.svg', title: 'Lobo', collection: 'videojuegos', category: 'personas', tags: ['lobo', 'animal', 'clan', 'rpg'], supportsAccent: true },
  { id: 'rpg-raven', file: 'raven.svg', title: 'Cuervo', collection: 'videojuegos', category: 'educacion', tags: ['cuervo', 'sabiduria', 'ave', 'rpg'], supportsAccent: true },
  { id: 'rpg-feather-wing', file: 'feather-wing.svg', title: 'Pluma / Ala', collection: 'videojuegos', category: 'creatividad', tags: ['pluma', 'ala', 'vuelo', 'rpg'], supportsAccent: true },
  { id: 'rpg-two-hearts', file: 'two-hearts.svg', title: 'Doble Corazón', collection: 'videojuegos', category: 'metas', tags: ['corazones', 'vida', 'bonus', 'rpg'], supportsAccent: true },
  { id: 'rpg-ringing-bell', file: 'ringing-bell.svg', title: 'Campana / Alerta', collection: 'videojuegos', category: 'negocios', tags: ['campana', 'alerta', 'aviso', 'rpg'], supportsAccent: true },
  { id: 'rpg-castle-flag', file: 'castle-flag.svg', title: 'Estandarte', collection: 'videojuegos', category: 'negocios', tags: ['bandera', 'estandarte', 'gremio', 'rpg'], supportsAccent: true },
  { id: 'rpg-target-arrows', file: 'target-arrows.svg', title: 'Objetivo', collection: 'videojuegos', category: 'metas', tags: ['objetivo', 'mira', 'punteria', 'rpg'], supportsAccent: true },
  { id: 'rpg-hourglass', file: 'hourglass.svg', title: 'Reloj de Arena', collection: 'videojuegos', category: 'negocios', tags: ['reloj', 'tiempo', 'turno', 'rpg'], supportsAccent: true },
  { id: 'rpg-moon-sun', file: 'moon-sun.svg', title: 'Luna y Sol', collection: 'videojuegos', category: 'creatividad', tags: ['luna', 'sol', 'ciclo', 'rpg'], supportsAccent: true },
  { id: 'rpg-sun', file: 'sun.svg', title: 'Sol', collection: 'videojuegos', category: 'creatividad', tags: ['sol', 'luz', 'energia', 'rpg'], supportsAccent: true },
  { id: 'rpg-pine-tree', file: 'pine-tree.svg', title: 'Árbol del Bosque', collection: 'videojuegos', category: 'educacion', tags: ['arbol', 'bosque', 'mapa', 'rpg'], supportsAccent: true },
  { id: 'rpg-trail', file: 'trail.svg', title: 'Sendero', collection: 'videojuegos', category: 'metas', tags: ['sendero', 'camino', 'aventura', 'rpg'], supportsAccent: true },
  { id: 'rpg-anchor', file: 'anchor.svg', title: 'Ancla / Barco', collection: 'videojuegos', category: 'negocios', tags: ['ancla', 'barco', 'viaje', 'rpg'], supportsAccent: true },
  { id: 'rpg-aura', file: 'aura.svg', title: 'Aura / Energía', collection: 'videojuegos', category: 'tecnologia', tags: ['aura', 'energia', 'magia', 'rpg'], supportsAccent: true },
];

// 6. 151 Doodles dibujados a mano (MariaLetta/mega-doodles-pack, CC BY-SA 4.0)
const DOODLE_ITEMS: VectorIllustration[] = Object.keys(RAW_SVGS)
  .filter((key) => key.startsWith('../assets/gallery/doodles/') && key.endsWith('.svg'))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((key) => {
    const file = key.slice(key.lastIndexOf('/') + 1);
    const stem = file.replace(/\.svg$/i, '');
    const numMatch = stem.match(/(\d+)$/);
    const num = numMatch ? numMatch[1] : stem;
    const rawSvg = RAW_SVGS[key] || '';

    return {
      id: `ddl-${stem}`,
      title: `Doodle #${num}`,
      collection: 'doodles',
      category: 'creatividad',
      tags: ['doodle', 'dibujo', 'mano', 'ilustracion', 'sticker', 'creatividad', 'mega-doodles', num],
      supportsAccent: false,
      source: VECTOR_COLLECTION_SOURCES.doodles,
      getDataUri: () => toSvgDataUri(rawSvg),
    };
  });

export const VECTOR_GALLERY: VectorIllustration[] = [
  ...GALLERY_METADATA.map(buildItem),
  ...DOODLE_ITEMS,
];
