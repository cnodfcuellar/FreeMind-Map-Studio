import React from 'react';
import { THEMES } from '../../utils/themes';

export interface PresentationThemeGridProps {
  value: string;
  onChange: (themeId: string) => void;
}

/**
 * Selector visual compartido de los 8 temas de presentación.
 * Usado por los modos Clásico y Elaborado (Prezi).
 */
export const PresentationThemeGrid: React.FC<PresentationThemeGridProps> = ({
  value,
  onChange,
}) => {
  const themes = Object.values(THEMES);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {themes.map((th) => {
        const isSelected = value === th.id;
        return (
          <button
            key={th.id}
            type="button"
            onClick={() => onChange(th.id)}
            className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
              isSelected
                ? 'border-blue-600 dark:border-blue-400 ring-2 ring-blue-400/50 font-bold shadow-md bg-blue-500/12 dark:bg-blue-500/20'
                : 'border-[var(--sp-border)] bg-[var(--sp-input)] hover:bg-[var(--sp-hover)]'
            }`}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <div
                className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 shadow-2xs"
                style={{ backgroundColor: th.rootBg }}
              />
              <span className="text-[11px] truncate font-semibold text-[var(--sp-text)]">
                {th.name}
              </span>
            </div>
            <div className="flex items-center gap-0.5">
              {th.branchColors.slice(0, 4).map((c, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
};
