export type NodeShape =
  | 'bubble'
  | 'fork'
  | 'rectangle'
  | 'square'
  | 'oval'
  | 'circle'
  | 'hexagon'
  | 'pill'
  | 'arrow'
  | 'star';

export type BubbleTailSide = 'auto' | 'bottom' | 'top' | 'left' | 'right';
export type BubbleTailStyle = 'straight' | 'curved' | 'thought';

export type ForkHooksSide = 'both' | 'parent' | 'children' | 'none';
export type ForkCornerStyle = 'sharp' | 'rounded' | 'bevel';
export type ForkPreset = 'classic' | 'organic' | 'flat';

export type RectangleCornerStyle = 'sharp' | 'rounded' | 'bevel' | 'concave';
export type RectanglePreset = 'sharp' | 'smooth' | 'bevel';

export type OvalPreset = 'horizontal' | 'tilted' | 'vertical';
export type OvalRatio = 'classic' | 'slender' | 'capsule';

export type ArrowDirection = 'right' | 'left' | 'up' | 'down';
export type ArrowTailStyle = 'notch' | 'flat';

export type EdgeStyle =
  | 'bezier'
  | 'linear'
  | 'sharp'
  | 'horizontal'
  | 'bracket'
  | 'bracket-bevel-45'
  | 'bracket-square'
  | 'hidden';

export type EdgeBorderStyle = 'solid' | 'dashed' | 'dotted' | 'double' | 'zigzag' | 'wavy';
export type EdgeDotShape = 'circle' | 'square' | 'diamond';

export type EdgeProfile = 'uniform' | 'tapered' | 'spindle' | 'hourglass';

export type LayoutType =
  | 'standard'
  | 'balanced-horizontal'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'tree-down'
  | 'radial'
  | 'circular';

export type NodeSide = 'left' | 'right' | 'root' | 'bottom' | 'top' | 'radial' | 'circular' | 'tree-down';

export type CloudShape =
  | 'arc'
  | 'rectangle'
  | 'round-rectangle'
  | 'star'
  | 'cloud-scallop'
  | 'bubble'
  | 'hexagon'
  | 'oval';

export interface NodeCloud {
  enabled: boolean;
  color: string;
  shape: CloudShape;
  opacity?: number; // 0 to 1
  
  // Background types (Solid, Gradient, Pattern, Image, Transparent)
  bgType?: NodeBackgroundType;
  gradientColor1?: string;
  gradientColor2?: string;
  gradientDirection?: NodeGradientDirection;
  cloudPattern?: NodePatternStyle;
  cloudPatternColor?: string;
  cloudPatternSize?: number;
  cloudPatternOpacity?: number;

  // Background image
  bgImageUrl?: string;
  bgImageMode?: NodeBgImageMode;
  bgImageOpacity?: number;

  // Dimension adjustments (ancho y alto extra de la nube)
  paddingX?: number; // margen horizontal extra (-100 a +300 px)
  paddingY?: number; // margen vertical extra (-100 a +300 px)

  // Scalloped cloud qualities (box vs hull fit + classic/organic/soft style)
  cloudFit?: 'box' | 'hull';
  cloudStyle?: 'classic' | 'organic' | 'soft';
  cloudArcSize?: number; // 20 to 90 px
  cloudPuffiness?: number; // 0.10 to 0.55
  cloudSeed?: number; // deterministic variation seed for organic mode

  // Shared rectangle corner options (same as MindNode)
  rectCornerStyle?: RectangleCornerStyle;
  rectRadius?: number;

  // Shared node shape quality overrides (reused by RectangleCornerControl, BubbleTailControl, OvalQualitiesControl)
  shapeOptions?: Partial<
    Pick<
      MindNode,
      | 'rectCornerStyle'
      | 'rectRadius'
      | 'rectPreset'
      | 'rectCornerTopLeft'
      | 'rectCornerTopRight'
      | 'rectCornerBottomRight'
      | 'rectCornerBottomLeft'
      | 'tailStyle'
      | 'tailSide'
      | 'tailLength'
      | 'tailWidth'
      | 'tailOffset'
      | 'ovalPreset'
      | 'ovalRatio'
      | 'ovalRotation'
      | 'ovalKeepTextHorizontal'
    >
  >;

  // Border & Stroke Options (same full parity as MindNode)
  borderColor?: string;
  borderWidth?: number;
  borderDash?: NodeBorderStyle;
  borderDashLength?: number;
  borderDashSpace?: number;
  borderDotShape?: 'circle' | 'square' | 'diamond';
  borderDotSpacing?: number;
  borderGap?: number;
  borderColorInner?: string;
  borderColorOuter?: string;
  borderZigzagHeight?: number;
  borderZigzagFreq?: number;
  borderWaveHeight?: number;
  borderWaveWidth?: number;

  // Cloud Shadow (Sombra envolvente de isla conceptual)
  shadow?: boolean;
  shadowPreset?: 'soft' | 'island' | 'deep' | 'glow';
  shadowBlur?: number;
  shadowOffsetY?: number;
  shadowOpacity?: number;
  shadowColor?: string;
}

export type NodeBackgroundType = 'color' | 'transparent' | 'gradient' | 'pattern' | 'image';
export type NodeGradientDirection = 'to-r' | 'to-b' | 'to-br' | 'radial';
export type NodePatternStyle =
  | 'dots'
  | 'lines'
  | 'stripes'
  | 'squares'
  | 'grid'
  | 'triangles'
  | 'isometric'
  | 'diamonds'
  | 'hexagons'
  | 'honeycomb'
  | 'cross'
  | 'crosses';
export type NodeBgImageMode = 'fit' | 'cover' | 'contain' | 'tile';

export type NodeBorderStyle = 'solid' | 'dashed' | 'dotted' | 'double' | 'zigzag' | 'wavy';
export type NodeBorderDotShape = 'circle' | 'square' | 'diamond';

// --- MindNode Sub-Configurations (Fase 5: Composición Modular) ---

export type NodeChildLayoutFlow =
  | 'right'
  | 'left'
  | 'both'
  | 'both-vertical'
  | 'down'
  | 'up'
  | 'tree-down'
  | 'tree-up';

export interface NodeChildLayout {
  flow: NodeChildLayoutFlow;
  align?: 'start' | 'center' | 'end';
  columns?: 1 | 2;
}

export type SummaryBraceStyle = 'curly' | 'bracket' | 'line';

export interface SummaryNodeGroup {
  id: string;
  parentId: string;
  childIds: string[];
  summaryNodeId: string;
  braceStyle?: SummaryBraceStyle;
  color?: string;
}

export type AutoNumberingMode = 'none' | 'decimal' | 'roman' | 'letters';

export interface MindNodeBase {
  id: string;
  text: string;
  parentId: string | null;
  children: string[];
  folded?: boolean;
  alwaysUnfolded?: boolean;
  side?: NodeSide;
  createdAt?: number;
  updatedAt?: number;
  shape?: NodeShape;
  customWidth?: number;
  customHeight?: number;
  isFreeFloating?: boolean;
  freePosition?: { x: number; y: number };
  childLayout?: NodeChildLayout;
  autoNumbering?: AutoNumberingMode;
  isSummaryNode?: boolean;
  cloud?: NodeCloud;
  dueDate?: string; // v3.4 #14: ISO YYYY-MM-DD
  taskCompleted?: boolean; // v3.4 #14
  encryptedBranch?: EncryptedBranchPayload; // v3.5 #15: AES-GCM 256-bit local
}

export interface EncryptedBranchPayload {
  alg: 'AES-GCM';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface MapTabItem {
  id: string;
  mapId: string;
  title: string;
  map: MindMap;
}

export type NodeJoinSeparator = '\n' | ' ' | ', ';
export type SortChildrenCriterion = 'alpha' | 'progress' | 'date';
export type SortDirection = 'asc' | 'desc';

export interface NodeTailConfig {
  tailLength?: number;
  tailWidth?: number;
  tailSide?: BubbleTailSide;
  tailOffset?: number;
  tailStyle?: BubbleTailStyle;
}

export interface NodeForkConfig {
  forkHooks?: ForkHooksSide;
  forkHookHeight?: number;
  forkCornerStyle?: ForkCornerStyle;
  forkPreset?: ForkPreset;
}

export interface NodeRectConfig {
  rectCornerStyle?: RectangleCornerStyle;
  rectRadius?: number;
  rectPreset?: RectanglePreset;
  rectCornerTopLeft?: boolean;
  rectCornerTopRight?: boolean;
  rectCornerBottomRight?: boolean;
  rectCornerBottomLeft?: boolean;
  squareRotation?: 0 | 45 | number; // 0 (cuadrado estándar) o 45 (rombo de decisión)
  squareKeepTextHorizontal?: boolean;
}

export interface NodeOvalConfig {
  ovalRotation?: number;
  ovalKeepTextHorizontal?: boolean;
  ovalPreset?: OvalPreset;
  ovalRatio?: OvalRatio;
}

export interface NodeArrowConfig {
  arrowDirection?: ArrowDirection;
  arrowAutoOrient?: boolean;
  arrowTailStyle?: ArrowTailStyle;
  arrowBidirectional?: boolean;
  arrowTipRatio?: number; // proporción de la punta (0.15 a 0.50, default ~0.32)
}

export interface NodeBackgroundConfig {
  color?: string; // background fill or accent
  bgType?: NodeBackgroundType;
  gradientColor1?: string;
  gradientColor2?: string;
  gradientDirection?: NodeGradientDirection;
  nodePattern?: NodePatternStyle;
  nodePatternColor?: string;
  nodePatternSize?: number;
  nodePatternOpacity?: number;
  bgImageUrl?: string;
  bgImageMode?: NodeBgImageMode;
  bgImageOpacity?: number;
}

export interface NodeBorderConfig {
  borderColor?: string;
  borderWidth?: number;
  borderDash?: NodeBorderStyle;
  borderStyle?: NodeBorderStyle;
  borderGap?: number; // Separación para modo doble (px, def: 4)
  borderColorInner?: string; // Color línea interior para modo doble
  borderColorOuter?: string; // Color línea exterior para modo doble
  borderDashLength?: number; // Largo de guión para guiones (px, def: 10)
  borderDashSpace?: number; // Espacio entre guiones (px, def: 11)
  borderDotShape?: NodeBorderDotShape; // Forma del punto: 'circle' | 'square' | 'diamond'
  borderDotSpacing?: number; // Separación entre puntos (px, def: 9)
  borderZigzagHeight?: number; // Altura de picos para zigzag (px, def: 9.5)
  borderZigzagFreq?: number; // Frecuencia de picos para zigzag (px, def: 19)
  borderWaveHeight?: number; // Altura de ondas para ondulado (px, def: 10)
  borderWaveWidth?: number; // Ancho de onda para ondulado (px, def: 36)
}

export interface NodeShadowConfig {
  nodeShadow?: boolean;
  nodeShadowPreset?: 'soft' | 'medium' | 'deep' | 'glow';
  nodeShadowBlur?: number;
  nodeShadowOffsetY?: number;
  nodeShadowColor?: string;
}

export type NodeImageCompassPosition =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right';

export type NodeImageLayoutMode = 'grouped' | 'per-slot';

export type NodeImageGroupPreset =
  | 'row'
  | 'column'
  | 'grid-2x2'
  | 'hero'
  | 'bento'
  | 'stack'
  | 'collage'
  | 'fan'
  | 'arc'
  | 'sides'
  | 'cross'
  | 'stickers';

export interface NodeImageItem {
  id: string;
  url: string;
  position?: NodeImageCompassPosition;
  width?: number;
  rotation?: number;
}

export interface NodeImageConfig {
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
  imagePosition?: NodeImageCompassPosition | 'between' | 'background' | 'fit';
  images?: NodeImageItem[];
  imageLayoutMode?: NodeImageLayoutMode;
  imageGroupPreset?: NodeImageGroupPreset;
  imageShadow?: boolean;
  imageShadowPreset?: 'soft' | 'medium' | 'deep' | 'glow';
  imageShadowBlur?: number;
  imageShadowColor?: string;
}

export interface NodeTypographyConfig {
  textColor?: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  textShadow?: boolean;
  textShadowPreset?: 'soft' | 'medium' | 'deep' | 'glow';
  textShadowColor?: string;
  textShadowBlur?: number;
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
  applyTextShadowToBody?: boolean;
}

export interface NodeBodyTypographyConfig {
  body?: string;
  bodyFontSize?: number;
  bodyBold?: boolean;
  bodyItalic?: boolean;
  bodyColor?: string;
  bodyFontFamily?: string;
  bodyAlign?: 'left' | 'center' | 'right';
}

export interface NodeEdgeConfig {
  edgeColor?: string;
  edgeSecondaryColor?: string; // Color de la segunda línea en modo doble
  edgeStyle?: EdgeStyle;
  edgeWidth?: number;
  edgeDash?: EdgeBorderStyle | 'solid' | 'dashed' | 'dotted';
  edgeBorderStyle?: EdgeBorderStyle;
  edgeBorderGap?: number; // Separación para modo doble (px, def: 4)
  edgeDashLength?: number; // Largo de guión para guiones (px, def: 10)
  edgeDashSpace?: number; // Espacio entre guiones (px, def: 11)
  edgeDotShape?: EdgeDotShape; // Forma del punto: 'circle' | 'square' | 'diamond'
  edgeDotSpacing?: number; // Separación entre puntos (px, def: 9)
  edgeZigzagHeight?: number; // Altura de picos para zigzag (px, def: 9.5)
  edgeZigzagFreq?: number; // Frecuencia de picos para zigzag (px, def: 19)
  edgeWaveHeight?: number; // Altura de ondas para ondulado (px, def: 10)
  edgeWaveWidth?: number; // Ancho de onda para ondulado (px, def: 36)
  edgeProfile?: EdgeProfile;
  edgeShadow?: boolean;
  edgeShadowPreset?: 'soft' | 'deep' | 'glow';
  edgeShadowBlur?: number;
  edgeShadowOffsetY?: number;
  edgeShadowColor?: string;
}

export type NodeAttributeType = 'text' | 'number' | 'date' | 'link';

export interface NodeAttribute {
  id: string;
  key: string;
  value: string;
  type?: NodeAttributeType;
}

export interface NamedNodeStyle {
  id: string;
  name: string;
  style: Partial<MindNode>;
  isSystem?: boolean;
}

export interface NodeMetadataConfig {
  icons?: string[];
  iconPosition?: 'left' | 'top';
  iconColor?: string;
  iconSize?: number;
  tags?: string[];
  progress?: number; // 0 to 100
  progressPosition?: 'left' | 'top';
  link?: string; // URL, mailto:, #nodeId, map:<id>#<nodeId>
  note?: string; // Rich Markdown note
  showNoteInline?: boolean; // When true, displays the note inline below the body instead of only in tooltips
  details?: string; // Additional details
  attributes?: NodeAttribute[]; // v3.3 #10: pares clave = valor estructurados
  styleId?: string; // v3.3 #06b: referencia a NamedNodeStyle
}

export interface NodeVisibilityConfig {
  hideBody?: boolean;
  hideImage?: boolean;
  hideTags?: boolean;
  hideIcons?: boolean;
  hideLink?: boolean;
  hideProgress?: boolean;
  hideAttributes?: boolean; // v3.3 #10
  bodyCollapsed?: boolean; // v3.3 #17: pliega detalle (body) individualmente
  minimized?: boolean; // v3.3 #17: modo compacto con tooltip completo
}

/**
 * MindNode compuesto mediante herencia de sub-configuraciones modulares.
 * Ofrece 100% retrocompatibilidad con accesos directos y permite tipado atómico por cualidad visual.
 */
export interface MindNode
  extends MindNodeBase,
    NodeTailConfig,
    NodeForkConfig,
    NodeRectConfig,
    NodeOvalConfig,
    NodeArrowConfig,
    NodeBackgroundConfig,
    NodeBorderConfig,
    NodeShadowConfig,
    NodeImageConfig,
    NodeTypographyConfig,
    NodeBodyTypographyConfig,
    NodeEdgeConfig,
    NodeMetadataConfig,
    NodeVisibilityConfig {}

export interface Connector {
  id: string;
  fromId: string;
  toId: string;
  fromNodeId?: string;
  toNodeId?: string;
  label?: string;

  color?: string;
  style?: 'solid' | 'dashed' | 'dotted';
  arrow?: 'start' | 'end' | 'both' | 'none';
  curvature?: number;
  shape?: 'curved' | 'bezier' | 'straight' | 'step';
  width?: number;
  controlPoint?: { x: number; y: number };
  layer?: 'above' | 'below';
  opacity?: number;

  // Connector Shadow
  shadow?: boolean;
  shadowPreset?: 'soft' | 'deep' | 'glow';
  shadowBlur?: number;
  shadowOffsetY?: number;
  shadowColor?: string;
}

export type BackgroundPatternStyle =
  | 'none'
  | 'dots'
  | 'lines'
  | 'squares'
  | 'triangles'
  | 'hexagons';

export interface MapBackgroundConfig {
  color?: string;
  pattern?: BackgroundPatternStyle;
  patternColor?: string;
  patternSize?: number;
  patternOpacity?: number;
}

export interface MindMapTheme {
  id: string;
  name: string;
  background: string;
  backgroundPattern?: BackgroundPatternStyle;
  backgroundPatternColor?: string;
  backgroundPatternSize?: number;
  backgroundPatternOpacity?: number;
  rootBg: string;
  rootText: string;
  nodeBg: string;
  nodeText: string;
  nodeBorder: string;
  branchColors: string[];
  edgeStyle: EdgeStyle;
  fontFamily: string;
}

export interface MindMap {
  id: string;
  title: string;
  rootId: string;
  nodes: Record<string, MindNode>;
  connectors: Connector[];
  layout: LayoutType;
  themeId: string;
  // Custom Background Properties (override theme background if set)
  backgroundColor?: string;
  backgroundPattern?: BackgroundPatternStyle;
  backgroundPatternColor?: string;
  backgroundPatternSize?: number;
  backgroundPatternOpacity?: number;
  edgeStyle?: EdgeStyle;
  edgeWidth?: number;
  edgeColor?: string;
  edgeSecondaryColor?: string;
  edgeDash?: EdgeBorderStyle | 'solid' | 'dashed' | 'dotted';
  edgeBorderStyle?: EdgeBorderStyle;
  edgeBorderGap?: number;
  edgeDashLength?: number;
  edgeDashSpace?: number;
  edgeDotShape?: EdgeDotShape;
  edgeDotSpacing?: number;
  edgeZigzagHeight?: number;
  edgeZigzagFreq?: number;
  edgeWaveHeight?: number;
  edgeWaveWidth?: number;
  edgeProfile?: EdgeProfile;
  edgeShadow?: boolean;
  edgeShadowPreset?: 'soft' | 'deep' | 'glow';
  edgeShadowBlur?: number;
  edgeShadowOffsetY?: number;
  edgeShadowColor?: string;
  horizontalGap?: number;
  verticalGap?: number;

  // Global Map Visibility Toggles (Modo Enfoque / Densidad Visual)
  hideAllBodies?: boolean;
  hideAllImages?: boolean;
  hideAllTags?: boolean;
  hideAllIcons?: boolean;
  hideAllLinks?: boolean;
  hideAllAttributes?: boolean; // v3.3 #10
  showAllNotesInline?: boolean;

  // v3.2: Nodos resumen (llave) y numeración automática jerárquica
  summaries?: SummaryNodeGroup[];
  autoNumbering?: AutoNumberingMode;

  // v3.3 #06b: Estilos nombrados reutilizables y estilos automáticos por nivel
  customStyles?: NamedNodeStyle[];
  levelStylesEnabled?: boolean;
  levelStyles?: Record<number, Partial<MindNode>>;

  // Presentation Mode (Mindomo-style Custom Frames & Storyboard)
  presentationSlides?: SlideFrame[];

  // Elaborate Spatial Presentation Mode (Prezi-style Free Board & Rotation)
  elaborateSlides?: SpatialSlideCard[];

  createdAt: number;
  updatedAt: number;
}

export interface SpatialSlideCard {
  id: string;
  order: number;
  title: string;
  isNoteSlide?: boolean;
  spatial: {
    x: number;
    y: number;
    width: number;
    height: number;
    scale: number;
    rotation: number; // in degrees
  };
  content: {
    nodeId?: string;
    titleText: string;
    bodyText?: string;
    notesMarkdown?: string;
    imageUrl?: string;
    imageSize?: 'small' | 'medium' | 'large';
    icons?: string[];
    tags?: string[];
    progress?: number;
    subItems?: { id: string; text: string; color?: string }[];
  };
  style?: {
    themeId?: string;
    backgroundColor?: string;
    textColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    contentAlign?: 'center' | 'left';
    bgType?: NodeBackgroundType;
    gradientColor1?: string;
    gradientColor2?: string;
    gradientDirection?: NodeGradientDirection;
    pattern?: NodePatternStyle;
    patternColor?: string;
    patternSize?: number;
    patternOpacity?: number;
  };
}

export interface SlideFrame {
  id: string;
  order: number;
  title: string;
  type: 'node' | 'branch' | 'custom_area' | 'overview' | 'note';
  nodeId?: string;
  nodeIds?: string[]; // Specific set of user-selected nodes for this slide
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  showNotes?: boolean;
  color?: string; // Color identifier for frame badge
  transitionDurationMs?: number;
}

export interface CalculatedNodeLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  side: NodeSide;
  depth: number;
  branchIndex: number;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export type ProgressFilterMode = 'all' | 'unstarted' | 'in_progress' | 'completed' | 'custom';
export type TagsMatchMode = 'AND' | 'OR';
export type DateFilterMode = 'all' | 'today' | 'week' | 'month';
export type DueFilterStatus = 'all' | 'overdue' | 'today' | 'upcoming'; // v3.4 #14
export type FilterRuleField = 'text' | 'body' | 'note' | 'tag' | 'attribute' | 'progress' | 'dueDate'; // v3.4 #13
export type FilterRuleOperator = 'contains' | 'equals' | 'gt' | 'lt' | 'exists'; // v3.4 #13

export interface FilterRule {
  id: string;
  field: FilterRuleField;
  operator: FilterRuleOperator;
  value: string;
}

export interface SavedFilterPreset {
  id: string;
  name: string;
  options: FilterOptions;
}

export interface FilterOptions {
  query: string;
  tag?: string;
  tags?: string[];
  tagsMatchMode?: TagsMatchMode;
  icon?: string;
  progressMode?: ProgressFilterMode;
  minProgress?: number;
  maxProgress?: number;
  hasNote?: boolean;
  hasLink?: boolean;
  hasImage?: boolean;
  hasCloud?: boolean;
  hasIcon?: boolean;
  hasAttributes?: boolean; // v3.3 #10
  hasDueDate?: boolean; // v3.4 #14
  dueStatus?: DueFilterStatus; // v3.4 #14
  dateFilter?: DateFilterMode;
  hideNonMatching?: boolean; // v3.4 #13: ocultar ramas en lugar de atenuar
  ruleMode?: 'AND' | 'OR'; // v3.4 #13: reglas compuestas
  customRules?: FilterRule[]; // v3.4 #13
  showAncestors: boolean;
  showDescendants: boolean;
  includeAncestors?: boolean;
  includeDescendants?: boolean;
}

export interface HistoryState {
  past: MindMap[];
  present: MindMap;
  future: MindMap[];
}

export type HistoryActionCategory =
  | 'initial'
  | 'node-add'
  | 'node-delete'
  | 'node-text'
  | 'node-style'
  | 'node-move'
  | 'connector'
  | 'cloud'
  | 'theme'
  | 'layout'
  | 'bulk'
  | 'other';

export interface HistoryTimelineEntry {
  index: number;
  isCurrent: boolean;
  isPast: boolean;
  isFuture: boolean;
  map: MindMap;
  title: string;
  summary: string;
  details: string;
  category: HistoryActionCategory;
  timestamp: number;
  nodeCount: number;
  connectorCount: number;
  cloudCount: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  nodeId: string | null;
}
