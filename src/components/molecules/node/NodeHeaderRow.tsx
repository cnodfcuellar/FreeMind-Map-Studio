import React, { useRef, useEffect } from 'react';
import type { MindNode, MindMapTheme } from '../../../types/mindmap';
import { renderNodeIcon } from '../../../utils/iconMap';
import { GripVertical, Pin, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import { NodeImagesBlock } from './NodeImagesBlock';
import { getImagesForSlot } from '../../../utils/nodeImages';
import { MathText } from '../../atoms/MathText';
import type { FormulaResult } from '../../../utils/formulaEngine';

export interface NodeHeaderRowProps {
  node: MindNode;
  theme: MindMapTheme;
  isRoot: boolean;
  isHovered: boolean;
  isEditing: boolean;
  editText: string;
  setEditText: (val: string) => void;
  onTextChange: (id: string, newText: string) => void;
  onFinishEditing: () => void;
  onSplitAtCursor?: (id: string, cursorPos: number, currentText: string) => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
  isImageHidden: boolean;
  isIconsHidden: boolean;
  isProgressHidden: boolean;
  isBodyHidden: boolean;
  textColor: string;
  effectiveFontFamily?: string;
  children?: React.ReactNode;
  /** Ancho máximo del contenido (ej. '68%' en hexágono para respetar el polígono). */
  contentMaxWidth?: string;
  /** Tope en px para imágenes de contenido (ej. '96px' en hexágono). */
  mediaMaxWidth?: string;
  /** Prefijo numérico jerárquico renderizado sin mutar node.text (v3.2). */
  numberPrefix?: string;
  /** v3.3 #17: Alternar colapso individual del detalle (body). */
  onToggleBodyCollapsed?: (id: string) => void;
  /** v3.3 #09: Navegación a enlace interno (#id / node:id / map:id#nodeId). */
  onNavigateInternalLink?: (href: string) => void;
  /** v3.4 #12: Resultado de fórmula segura si node.text contiene fórmula (=...). */
  formulaResult?: FormulaResult;
  /** v3.4 #12: Resultado de fórmula segura si node.body contiene fórmula (=...). */
  bodyFormulaResult?: FormulaResult;
  /** v3.5 #15: Abrir diálogo de contraseña para desbloquear rama cifrada. */
  onOpenPasswordModal?: (id: string) => void;
}

/**
 * Computes CSS text-shadow string based on node settings and presets
 */
export const computeNodeTextShadow = (node: MindNode): string | undefined => {
  if (!node.textShadow) return undefined;

  const preset = node.textShadowPreset || 'soft';
  const blur = node.textShadowBlur ?? (preset === 'glow' ? 8 : preset === 'deep' ? 6 : preset === 'medium' ? 4 : 3);
  const color =
    node.textShadowColor ||
    (preset === 'glow'
      ? '#38bdf8'
      : preset === 'deep'
      ? 'rgba(0,0,0,0.85)'
      : preset === 'medium'
      ? 'rgba(0,0,0,0.75)'
      : 'rgba(0,0,0,0.65)');
  const offX = node.textShadowOffsetX ?? 0;
  const offY = node.textShadowOffsetY ?? (preset === 'glow' ? 0 : preset === 'deep' ? 2 : 1);

  if (preset === 'glow') {
    return `0 0 ${blur}px ${color}, 0 0 ${Math.max(2, Math.round(blur / 2))}px rgba(255,255,255,0.85)`;
  }

  return `${offX}px ${offY}px ${blur}px ${color}`;
};

/**
 * Computes CSS filter drop-shadow string for attached images
 */
export const computeNodeImageShadow = (node: MindNode): string | undefined => {
  if (!node.imageShadow) return undefined;

  const preset = node.imageShadowPreset || 'soft';
  const blur = node.imageShadowBlur ?? (preset === 'glow' ? 12 : preset === 'deep' ? 14 : preset === 'medium' ? 8 : 4);
  const color =
    node.imageShadowColor ||
    (preset === 'glow'
      ? '#38bdf8'
      : preset === 'deep'
      ? 'rgba(0,0,0,0.55)'
      : preset === 'medium'
      ? 'rgba(0,0,0,0.38)'
      : 'rgba(0,0,0,0.25)');
  const offY = preset === 'glow' ? 0 : preset === 'deep' ? 6 : preset === 'medium' ? 3 : 2;

  return `drop-shadow(0px ${offY}px ${blur}px ${color})`;
};

export const NodeHeaderRow: React.FC<NodeHeaderRowProps> = ({
  node,
  theme,
  isRoot,
  isHovered,
  isEditing,
  editText,
  setEditText,
  onTextChange,
  onFinishEditing,
  onSplitAtCursor,
  onDragStart,
  isImageHidden,
  isIconsHidden,
  isProgressHidden,
  isBodyHidden,
  textColor,
  effectiveFontFamily,
  children,
  contentMaxWidth,
  mediaMaxWidth,
  numberPrefix,
  onToggleBodyCollapsed,
  onNavigateInternalLink,
  formulaResult,
  bodyFormulaResult,
  onOpenPasswordModal,
}) => {
  const renderRichText = (text: string) => (
    <MathText text={text} onNavigateInternalLink={onNavigateInternalLink} />
  );
  const renderFormulaDisplay = (res: FormulaResult, rawSource: string) => (
    <span
      title={`Fórmula: ${rawSource}`}
      className="inline-flex items-center gap-1.5 flex-wrap"
    >
      {res.prefix && <span>{res.prefix}</span>}
      <span className="font-bold tabular-nums">
        {res.ok ? res.formatted : res.error}
      </span>
      <span
        className={`text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
          res.ok
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
        }`}
      >
        fx
      </span>
    </span>
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.altKey && e.key.toLowerCase() === 's' && onSplitAtCursor) {
      e.preventDefault();
      const cursorPos = e.currentTarget.selectionStart ?? editText.length;
      onSplitAtCursor(node.id, cursorPos, editText);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onTextChange(node.id, editText);
      onFinishEditing();
    } else if (e.key === 'Escape') {
      setEditText(node.text);
      onFinishEditing();
    }
  };

  const handleBlur = () => {
    onTextChange(node.id, editText);
    onFinishEditing();
  };

  // Formas con contenido centrado (el hexágono además se ciñe al polígono)
  const centeredShape =
    node.shape === 'circle' ||
    node.shape === 'square' ||
    node.shape === 'star' ||
    node.shape === 'hexagon';
  const contentStyle: React.CSSProperties | undefined = contentMaxWidth
    ? { maxWidth: contentMaxWidth, marginLeft: 'auto', marginRight: 'auto' }
    : undefined;
  // Las imágenes se acotan más (vértices estrechos) con tope fijo en px
  // para que la medición del motor coincida con lo dibujado.
  const mediaStyle: React.CSSProperties | undefined = mediaMaxWidth
    ? { maxWidth: mediaMaxWidth, marginLeft: 'auto', marginRight: 'auto' }
    : contentStyle;

  const textShadowStyle = computeNodeTextShadow(node);
  const hasSideImages =
    !isImageHidden &&
    (getImagesForSlot(node, 'left').items.length > 0 ||
      getImagesForSlot(node, 'right').items.length > 0);

  return (
    <>
      {/* Top Image(s) if position is top, fit or default */}
      <NodeImagesBlock node={node} slot="top" isImageHidden={isImageHidden} mediaStyle={mediaStyle} />

      {/* Top Icons & Status / Progress Row (Placed OVER / ABOVE the Title) */}
      {((!isIconsHidden && node.icons && node.icons.length > 0 && node.iconPosition !== 'left') ||
        (!isProgressHidden && node.progress !== undefined && node.progressPosition !== 'left')) && (
        <div
          className={`flex items-center gap-1.5 mb-1 relative z-10 w-full ${
            node.textAlign === 'center' || centeredShape
              ? 'justify-center'
              : node.textAlign === 'right'
              ? 'justify-end'
              : 'justify-start'
          }`}
        >
          {/* Icons */}
          {!isIconsHidden && node.icons && node.icons.length > 0 && node.iconPosition !== 'left' && (
            <div className="flex items-center gap-1 shrink-0">
              {node.icons.map((ic, idx) => (
                <span key={idx} className="inline-flex items-center shrink-0">
                  {renderNodeIcon(ic, 'w-3.5 h-3.5', node.iconColor, node.iconSize)}
                </span>
              ))}
            </div>
          )}

          {/* Progress / Status indicator */}
          {!isProgressHidden && node.progress !== undefined && node.progressPosition !== 'left' && (
            <div
              title={`Progreso: ${node.progress}%`}
              className="shrink-0 flex items-center justify-center px-1.5 py-0.5 rounded-full border border-slate-300/80 bg-slate-100/90 text-[9.5px] font-bold text-slate-700 shadow-2xs"
            >
              {node.progress === 100 ? '✓ 100%' : `${node.progress}%`}
            </div>
          )}
        </div>
      )}

      {/* Node Content Container (Side elements + Title/Body) */}
      <div className={`flex ${hasSideImages ? 'items-center' : 'items-start'} gap-1.5 w-full relative z-10`}>
        {/* Drag handle on hover (non-root) */}
        {!isRoot && isHovered && (
          <div
            title="Arrastrar para mover o reordenar rama"
            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 -ml-1.5 mt-0.5 shrink-0"
            onMouseDown={(e) => {
              e.stopPropagation();
              onDragStart(node.id, e);
            }}
          >
            <GripVertical className="w-3.5 h-3.5" />
          </div>
        )}

        {/* Side Icons (only when iconPosition is explicitly 'left') */}
        {!isIconsHidden && node.icons && node.icons.length > 0 && node.iconPosition === 'left' && (
          <div className="flex items-center gap-1 shrink-0 mt-0.5">
            {node.icons.map((ic, idx) => (
              <span key={idx} className="inline-flex items-center shrink-0">
                {renderNodeIcon(ic, 'w-3.5 h-3.5', node.iconColor, node.iconSize)}
              </span>
            ))}
          </div>
        )}

        {/* Side Progress (only when progressPosition is explicitly 'left') */}
        {!isProgressHidden && node.progress !== undefined && node.progressPosition === 'left' && (
          <div
            title={`Progreso: ${node.progress}%`}
            className="shrink-0 flex items-center justify-center w-4.5 h-4.5 rounded-full border border-slate-300 bg-slate-100 text-[9px] font-bold text-slate-700 mt-0.5"
          >
            {node.progress === 100 ? '✓' : `${node.progress}%`}
          </div>
        )}

        {/* Left Attached Content Image(s) */}
        <NodeImagesBlock node={node} slot="left" isImageHidden={isImageHidden} mediaStyle={mediaStyle} />

        {/* Main Text Content (Title & Body) */}
        <div className="flex-1 min-w-0 flex flex-col justify-center overflow-hidden z-10" style={contentStyle}>
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              rows={Math.max(1, editText.split('\n').length)}
              className="w-full bg-white text-slate-900 text-sm rounded px-1.5 py-0.5 border border-blue-500 outline-none resize-none overflow-hidden font-medium"
              style={{
                fontSize: `${node.fontSize || (isRoot ? 16 : 14)}px`,
                fontWeight: node.bold ? 700 : 500,
                fontStyle: node.italic ? 'italic' : 'normal',
                textAlign: node.textAlign || (centeredShape ? 'center' : 'left'),
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
              }}
            />
          ) : (
            <>
              {/* Title */}
              <div
                className="leading-snug break-words whitespace-pre-wrap select-text w-full"
                style={{
                  color: textColor,
                  fontSize: `${node.fontSize || (isRoot ? 16 : 14)}px`,
                  fontWeight: node.bold ? 700 : (isRoot ? 600 : 500),
                  fontStyle: node.italic ? 'italic' : 'normal',
                  textAlign: node.textAlign || (node.shape === 'circle' || node.shape === 'square' || node.shape === 'star' ? 'center' : 'left'),
                  fontFamily: effectiveFontFamily,
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  hyphens: 'auto',
                  textShadow: textShadowStyle,
                }}
              >
                {node.alwaysUnfolded && (
                  <span
                    title="Siempre desplegado"
                    aria-label="Siempre desplegado"
                    className="inline-flex items-center mr-1 align-middle text-emerald-500"
                  >
                    <Pin className="w-3 h-3" />
                  </span>
                )}
                {numberPrefix && (
                  <span
                    className="mr-1.5 font-semibold tabular-nums opacity-70"
                    data-number-prefix={numberPrefix}
                  >
                    {numberPrefix}
                  </span>
                )}
                {node.encryptedBranch && (
                  <button
                    type="button"
                    title="Rama cifrada (AES-GCM) — clic para desbloquear"
                    aria-label="Desbloquear rama cifrada"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPasswordModal?.(node.id);
                    }}
                    className="inline-flex items-center gap-0.5 mr-1.5 px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 text-[9.5px] font-bold align-middle cursor-pointer hover:bg-amber-500/30"
                  >
                    <Lock className="w-2.5 h-2.5" />
                    <span>Cifrada</span>
                  </button>
                )}
                {node.minimized ? (
                  <span className="inline-flex items-center gap-1 max-w-[160px]">
                    <span className="truncate">
                      {formulaResult?.isFormula
                        ? `${formulaResult.prefix || ''}${
                            formulaResult.ok ? formulaResult.formatted : formulaResult.error
                          }`
                        : node.text || 'Nuevo Nodo'}
                    </span>
                    <span className="text-[10px] opacity-60 shrink-0">•••</span>
                  </span>
                ) : formulaResult?.isFormula ? (
                  renderFormulaDisplay(formulaResult, node.text)
                ) : (
                  renderRichText(node.text || 'Nuevo Nodo')
                )}
              </div>

              {/* Between Image(s) (between title and body) */}
              {!node.minimized && (
                <NodeImagesBlock node={node} slot="between" isImageHidden={isImageHidden} mediaStyle={mediaStyle} />
              )}

              {/* Body (Cuerpo del nodo) + triángulo colapsable v3.3 #17 */}
              {!isBodyHidden && !node.minimized && node.body && node.body.trim().length > 0 && (
                <div className="mt-1 pt-0.5 border-t border-black/5 dark:border-white/5 w-full">
                  {onToggleBodyCollapsed && (
                    <button
                      type="button"
                      aria-label={node.bodyCollapsed ? 'Desplegar detalle' : 'Colapsar detalle'}
                      title={node.bodyCollapsed ? 'Desplegar detalle' : 'Colapsar detalle'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBodyCollapsed(node.id);
                      }}
                      className="inline-flex items-center gap-0.5 text-[9.5px] opacity-60 hover:opacity-100 cursor-pointer mb-0.5"
                    >
                      {node.bodyCollapsed ? (
                        <ChevronRight className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                      <span>{node.bodyCollapsed ? 'Detalle oculto' : 'Detalle'}</span>
                    </button>
                  )}
                  {!node.bodyCollapsed && (
                    <div
                      className="leading-relaxed break-words whitespace-pre-wrap select-text w-full"
                      style={{
                        color: node.bodyColor || (isRoot ? 'rgba(255,255,255,0.88)' : (theme.nodeText ? `${theme.nodeText}cc` : '#475569')),
                        fontSize: `${node.bodyFontSize || (isRoot ? 13 : 12)}px`,
                        fontWeight: node.bodyBold ? 700 : 400,
                        fontStyle: node.bodyItalic ? 'italic' : 'normal',
                        textAlign: node.bodyAlign || (centeredShape ? 'center' : 'left'),
                        fontFamily: node.bodyFontFamily || effectiveFontFamily,
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                        hyphens: 'auto',
                        textShadow: node.applyTextShadowToBody ? textShadowStyle : undefined,
                      }}
                    >
                      {bodyFormulaResult?.isFormula
                        ? renderFormulaDisplay(bodyFormulaResult, node.body)
                        : renderRichText(node.body)}
                    </div>
                  )}
                </div>
              )}

              {/* Slot for inline notes if needed */}
              {children}
            </>
          )}
        </div>

        {/* Right Attached Content Image(s) — dentro de la fila flex horizontal junto al texto */}
        <NodeImagesBlock node={node} slot="right" isImageHidden={isImageHidden} mediaStyle={mediaStyle} />
      </div>
    </>
  );
};
