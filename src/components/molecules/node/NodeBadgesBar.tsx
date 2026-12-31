import React from 'react';
import type { MindNode } from '../../../types/mindmap';
import { MarkdownView } from '../../../utils/markdownRenderer';
import { FileText, ExternalLink, Link2, Calendar, CheckCircle2 } from 'lucide-react';
import { NodeImagesBlock } from './NodeImagesBlock';
import { isInternalLinkHref } from '../../../utils/internalLinks';
import { formatDueDateShort, getNodeDueStatus } from '../../../utils/tasksUtils';

export interface NodeBadgesBarProps {
  node: MindNode;
  isHovered: boolean;
  isEditing: boolean;
  isPresentationMode?: boolean;
  isImageHidden: boolean;
  isLinkHidden: boolean;
  isTagsHidden: boolean;
  isDarkNodeBackground: boolean;
  side?: string;
  onOpenNote: (id: string) => void;
  onNavigateInternalLink?: (href: string) => void;
  globalVisibility?: {
    showAllNotesInline?: boolean;
    hideAllAttributes?: boolean;
  };
  /** Acota tags/enlace/nota (ej. '68%' en hexágono). */
  contentMaxWidth?: string;
  /** Tope en px para imágenes (ej. '96px' en hexágono). */
  mediaMaxWidth?: string;
}

export const NodeBadgesBar: React.FC<NodeBadgesBarProps> = ({
  node,
  isHovered,
  isEditing,
  isPresentationMode,
  isImageHidden,
  isLinkHidden,
  isTagsHidden,
  isDarkNodeBackground,
  side,
  onOpenNote,
  onNavigateInternalLink,
  globalVisibility,
  contentMaxWidth,
  mediaMaxWidth,
}) => {
  const isInternalLink = isInternalLinkHref(node.link);
  const handleLinkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInternalLink && node.link && onNavigateInternalLink) {
      e.preventDefault();
      onNavigateInternalLink(node.link);
    }
  };
  const contentStyle: React.CSSProperties | undefined = contentMaxWidth
    ? { maxWidth: contentMaxWidth, marginLeft: 'auto', marginRight: 'auto' }
    : undefined;
  const mediaStyle: React.CSSProperties | undefined = mediaMaxWidth
    ? { maxWidth: mediaMaxWidth, marginLeft: 'auto', marginRight: 'auto' }
    : contentStyle;

  return (
    <>
      {/* Note indicator icon button */}
      {node.note && (
        <button
          type="button"
          title={
            node.showNoteInline || globalVisibility?.showAllNotesInline
              ? undefined
              : `Nota: ${node.note}`
          }
          onClick={(e) => {
            e.stopPropagation();
            onOpenNote(node.id);
          }}
          className={`shrink-0 p-0.5 transition-colors cursor-pointer ${
            node.showNoteInline || globalVisibility?.showAllNotesInline
              ? 'text-amber-600 dark:text-amber-300 bg-amber-100/60 dark:bg-amber-900/40 rounded'
              : 'text-amber-500 hover:text-amber-600 dark:text-amber-400'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Link indicator */}
      {!isLinkHidden && node.link && (
        <a
          href={node.link}
          target={isInternalLink ? undefined : '_blank'}
          rel={isInternalLink ? undefined : 'noopener noreferrer'}
          title={isInternalLink ? `Ir al nodo: ${node.link}` : `Abrir enlace: ${node.link}`}
          onClick={handleLinkClick}
          className="shrink-0 p-0.5 text-slate-400 hover:text-blue-600 transition-colors"
        >
          {isInternalLink ? <Link2 className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
        </a>
      )}

      {/* Inline Note (Notas visibles debajo del cuerpo sin tooltip con contraste automático) */}
      {(node.showNoteInline || globalVisibility?.showAllNotesInline) && node.note && node.note.trim().length > 0 && (
        <div
          style={contentStyle}
          className={`mt-2 pt-2 border-t rounded-lg p-2.5 text-xs select-text w-full shadow-2xs transition-all ${
            isDarkNodeBackground
              ? 'border-white/20 bg-black/35 text-slate-100 backdrop-blur-xs'
              : 'border-amber-500/20 bg-amber-50/70 text-slate-800'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
              isDarkNodeBackground ? 'text-amber-300' : 'text-amber-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Nota</span>
          </div>
          <MarkdownView content={node.note} isDark={isDarkNodeBackground} />
        </div>
      )}

      {/* Bottom Image(s) if position is bottom */}
      <NodeImagesBlock node={node} slot="bottom" isImageHidden={isImageHidden} mediaStyle={mediaStyle} />

      {/* Dedicated Prominent Link Badge */}
      {!isLinkHidden && !node.minimized && node.link && node.link.trim().length > 0 && (
        <div className="w-full flex justify-center" style={contentStyle}>
        <a
          href={node.link}
          target={isInternalLink ? undefined : '_blank'}
          rel={isInternalLink ? undefined : 'noopener noreferrer'}
          title={isInternalLink ? `Ir al enlace interno: ${node.link}` : `Abrir enlace: ${node.link}`}
          onClick={handleLinkClick}
          className={`inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-all max-w-full truncate shadow-2xs z-10 select-none cursor-pointer ${
            isInternalLink
              ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-600 hover:text-white border-cyan-500/25'
              : 'bg-blue-500/10 text-blue-600 dark:text-sky-400 hover:bg-blue-600 hover:text-white border-blue-500/20'
          }`}
        >
          {isInternalLink ? <Link2 className="w-3 h-3 shrink-0" /> : <ExternalLink className="w-3 h-3 shrink-0" />}
          <span className="truncate">
            {node.link.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')}
          </span>
        </a>
        </div>
      )}

      {/* Compact Attributes Table (v3.3 #10) */}
      {!node.minimized &&
        !node.hideAttributes &&
        !globalVisibility?.hideAllAttributes &&
        node.attributes &&
        node.attributes.length > 0 && (
          <div
            style={contentStyle}
            onClick={(e) => e.stopPropagation()}
            className={`mt-1.5 w-full rounded-md border overflow-hidden text-[10px] ${
              isDarkNodeBackground
                ? 'border-white/20 bg-black/25 text-slate-100'
                : 'border-slate-200/90 bg-slate-50/90 text-slate-700'
            }`}
          >
            <table className="w-full border-collapse">
              <tbody>
                {node.attributes.map((attr) => {
                  const isAttrLink =
                    attr.type === 'link' ||
                    isInternalLinkHref(attr.value) ||
                    /^https?:\/\//i.test(attr.value || '');
                  const attrInternal = isInternalLinkHref(attr.value);
                  return (
                    <tr
                      key={attr.id}
                      className={
                        isDarkNodeBackground
                          ? 'border-b last:border-b-0 border-white/10'
                          : 'border-b last:border-b-0 border-slate-200/70'
                      }
                    >
                      <td className="px-1.5 py-0.5 font-semibold opacity-80 whitespace-nowrap border-r border-current/10">
                        {attr.key || '—'}
                      </td>
                      <td className="px-1.5 py-0.5 break-all">
                        {isAttrLink && attr.value ? (
                          <a
                            href={attr.value}
                            target={attrInternal ? undefined : '_blank'}
                            rel={attrInternal ? undefined : 'noopener noreferrer'}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (attrInternal && onNavigateInternalLink) {
                                e.preventDefault();
                                onNavigateInternalLink(attr.value);
                              }
                            }}
                            className="underline text-blue-600 dark:text-sky-300 cursor-pointer"
                          >
                            {attr.value}
                          </a>
                        ) : (
                          attr.value || '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      {/* Minimized Node Full Hover Tooltip (v3.3 #17) */}
      {node.minimized && isHovered && !isEditing && !isPresentationMode && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-max min-w-[200px] max-w-[340px] bg-slate-900/95 text-slate-100 p-3 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md text-left z-50 pointer-events-none select-none ${
            side === 'top' ? 'top-full mt-2' : 'bottom-full mb-2'
          }`}
        >
          <div className="font-bold text-xs text-white mb-1">{node.text || 'Nuevo Nodo'}</div>
          {node.body && <p className="text-[11px] text-slate-300 whitespace-pre-wrap mb-1">{node.body}</p>}
          {node.note && (
            <p className="text-[10px] text-amber-300/90 border-t border-slate-700/60 pt-1 mt-1 line-clamp-3">
              {node.note}
            </p>
          )}
          {node.attributes && node.attributes.length > 0 && (
            <div className="border-t border-slate-700/60 pt-1 mt-1 space-y-0.5 text-[10px] text-slate-300">
              {node.attributes.map((a) => (
                <div key={a.id}>
                  <span className="font-semibold text-indigo-300">{a.key}:</span> {a.value}
                </div>
              ))}
            </div>
          )}
          {node.link && (
            <div className="border-t border-slate-700/60 pt-1 mt-1 text-[10px] text-cyan-300 truncate">
              {node.link}
            </div>
          )}
        </div>
      )}

      {/* Due Date Badge (v3.4 #14) */}
      {!node.minimized && node.dueDate && (() => {
        const dueStatus = getNodeDueStatus(node);
        const dateLabel = formatDueDateShort(node.dueDate);
        const badgeStyle =
          dueStatus === 'done'
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 line-through'
            : dueStatus === 'overdue'
            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35'
            : dueStatus === 'today'
            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
            : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25';
        const prefix = dueStatus === 'overdue' ? 'Vencida · ' : '';
        return (
          <div className="w-full flex justify-center mt-1" style={contentStyle}>
            <span
              title={`Fecha límite: ${node.dueDate}`}
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-semibold ${badgeStyle}`}
            >
              {dueStatus === 'done' ? (
                <CheckCircle2 className="w-3 h-3 shrink-0" />
              ) : (
                <Calendar className="w-3 h-3 shrink-0" />
              )}
              <span>
                {prefix}
                {dateLabel}
              </span>
            </span>
          </div>
        );
      })()}

      {/* Tags in the bottom area of the node (Centrados) */}
      {!isTagsHidden && node.tags && node.tags.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1 mt-1 pt-1 border-t border-black/10 dark:border-white/10 w-full shrink-0 relative z-10" style={contentStyle}>
          {node.tags.map((tg, idx) => (
            <span
              key={idx}
              className="text-[10px] leading-tight px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 font-medium tracking-tight shadow-2xs"
            >
              #{tg}
            </span>
          ))}
        </div>
      )}

      {/* Floating Note Hover Tooltip Preview Card (Only when notes are NOT shown inline and NOT in presentation mode) */}
      {node.note &&
        node.note.trim().length > 0 &&
        isHovered &&
        !isEditing &&
        !isPresentationMode &&
        !(node.showNoteInline || globalVisibility?.showAllNotesInline) && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-max min-w-[200px] max-w-[340px] sm:max-w-[420px] bg-slate-900/95 text-slate-100 dark:bg-slate-800/98 dark:text-slate-100 p-3.5 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md text-left z-50 animate-in fade-in zoom-in-95 duration-150 pointer-events-none select-none ${
            side === 'top' ? 'top-full mt-2.5' : 'bottom-full mb-2.5'
          }`}
        >
          {/* Tooltip Header */}
          <div className="flex items-center gap-1.5 pb-1.5 mb-2 border-b border-slate-700/60 text-[11px] font-semibold text-amber-400">
            <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Nota del Nodo</span>
          </div>

          {/* Tooltip Body with Complete Rich Markdown Rendering */}
          <div className="text-xs leading-relaxed text-slate-200">
            <MarkdownView content={node.note} isDark={true} />
          </div>

          {/* Arrow pointing towards node */}
          {side === 'top' ? (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-px w-0 h-0 border-x-6 border-x-transparent border-b-6 border-b-slate-900/95 dark:border-b-slate-800/98" />
          ) : (
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px w-0 h-0 border-x-6 border-x-transparent border-t-6 border-t-slate-900/95 dark:border-t-slate-800/98" />
          )}
        </div>
      )}
    </>
  );
};
