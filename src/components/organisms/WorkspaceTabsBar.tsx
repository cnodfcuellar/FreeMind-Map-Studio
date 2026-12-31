import React from 'react';
import type { MapTabItem } from '../../types/mindmap';
import { Plus, X, Columns2 } from 'lucide-react';

export interface WorkspaceTabsBarProps {
  openTabs: MapTabItem[];
  activeTabId: string;
  isSplitView: boolean;
  onSwitchTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  onToggleSplitView: () => void;
}

export const WorkspaceTabsBar: React.FC<WorkspaceTabsBarProps> = ({
  openTabs,
  activeTabId,
  isSplitView,
  onSwitchTab,
  onCloseTab,
  onNewTab,
  onToggleSplitView,
}) => {
  if (openTabs.length < 2 && !isSplitView) return null;

  return (
    <div
      role="tablist"
      aria-label="Pestañas de mapas abiertos"
      className="h-8 bg-[var(--sp-bg2)] border-b border-[var(--sp-border)] px-2 flex items-center justify-between gap-2 shrink-0 select-none z-20 text-[11px]"
    >
      <div className="flex items-center gap-1 overflow-x-auto min-w-0 flex-1 py-0.5">
        {openTabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSwitchTab(tab.id)}
              className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md border max-w-[180px] shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[var(--sp-bg)] border-blue-500/70 text-[var(--sp-text)] font-semibold shadow-2xs'
                  : 'bg-transparent border-transparent text-[var(--sp-muted)] hover:bg-[var(--sp-hover)] hover:text-[var(--sp-text)]'
              }`}
            >
              <span className="truncate">{tab.title || 'Sin título'}</span>
              {openTabs.length > 1 && (
                <button
                  type="button"
                  aria-label={`Cerrar pestaña ${tab.title}`}
                  title="Cerrar pestaña"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  className="p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onNewTab}
          title="Abrir nuevo mapa en una pestaña"
          aria-label="Nueva pestaña"
          className="p-1 rounded-md text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-hover)] cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleSplitView}
        title="Alternar Vista Dividida (Split view)"
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer shrink-0 transition-colors ${
          isSplitView
            ? 'bg-blue-600 border-blue-600 text-white'
            : 'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
        }`}
      >
        <Columns2 className="w-3.5 h-3.5" />
        <span>Vista Dividida</span>
      </button>
    </div>
  );
};
