import React from 'react';
import {
  Printer,
  Image as ImageIcon,
  FileText,
  FileDown,
  Presentation,
} from 'lucide-react';

export interface ExportMenuActions {
  onOpenExportModal: () => void;
  onOpenPdfModal?: () => void;
  onOpenImageModal?: (tab?: 'image' | 'outline') => void;
  onOpenPresentationExportModal?: () => void;
}

export interface ExportMenuItemsProps extends ExportMenuActions {
  onItemSelect?: () => void;
  compact?: boolean;
}

export const ExportMenuItems: React.FC<ExportMenuItemsProps> = ({
  onOpenExportModal,
  onOpenPdfModal,
  onOpenImageModal,
  onOpenPresentationExportModal,
  onItemSelect,
  compact = false,
}) => {
  const rowPad = compact ? 'px-2.5 py-1.5' : 'px-2.5 py-2';
  const textSize = compact ? 'text-[11.5px]' : 'text-xs';

  const trigger = (action: () => void) => {
    action();
    onItemSelect?.();
  };

  return (
    <div className="space-y-1">
      {(onOpenPdfModal || onOpenImageModal) && (
        <div>
          <div className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
            Visual / Impresión
          </div>
          {onOpenPdfModal && (
            <button
              type="button"
              onClick={() => trigger(onOpenPdfModal)}
              className={`w-full ${rowPad} rounded-lg text-left flex items-center justify-between gap-2 ${textSize} font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors cursor-pointer`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Printer className="w-3.5 h-3.5 shrink-0 text-purple-600 dark:text-purple-400" />
                <span className="truncate">PDF Vectorial (Póster)</span>
              </span>
              <span className="text-[9px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-1.5 py-0.5 rounded-full shrink-0">
                Póster
              </span>
            </button>
          )}
          {onOpenImageModal && (
            <button
              type="button"
              onClick={() => trigger(() => onOpenImageModal('image'))}
              className={`w-full ${rowPad} rounded-lg text-left flex items-center justify-between gap-2 ${textSize} font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">Imagen HD (PNG / JPG)</span>
              </span>
              <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded-full shrink-0">
                2x / 4x
              </span>
            </button>
          )}
        </div>
      )}

      <div className="my-1 border-t border-[var(--sp-border)]" />

      <div>
        <div className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
          Documento / Mapa
        </div>
        {onOpenImageModal && (
          <button
            type="button"
            onClick={() => trigger(() => onOpenImageModal('outline'))}
            className={`w-full ${rowPad} rounded-lg text-left flex items-center gap-2 ${textSize} font-medium text-[var(--sp-text)] hover:bg-[var(--sp-hover)] transition-colors cursor-pointer`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0 text-[var(--sp-muted)]" />
            <span className="truncate">Esquema (Markdown / OPML)</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => trigger(onOpenExportModal)}
          className={`w-full ${rowPad} rounded-lg text-left flex items-center gap-2 ${textSize} font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer`}
        >
          <FileDown className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <span className="truncate">Mapa Interactivo (.mm / HTML)</span>
        </button>
      </div>

      {onOpenPresentationExportModal && (
        <>
          <div className="my-1 border-t border-[var(--sp-border)]" />
          <div>
            <div className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-[var(--sp-muted)]">
              Presentación
            </div>
            <button
              type="button"
              onClick={() => trigger(onOpenPresentationExportModal)}
              className={`w-full ${rowPad} rounded-lg text-left flex items-center justify-between gap-2 ${textSize} font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Presentation className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span className="truncate">Diapositivas y Video (ODF / PPTX)</span>
              </span>
              <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/60 px-1.5 py-0.5 rounded-full shrink-0">
                ODF
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
