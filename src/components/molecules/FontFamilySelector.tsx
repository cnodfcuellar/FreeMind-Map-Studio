import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, RotateCcw } from 'lucide-react';
import { FONT_CATALOG } from '../../utils/fonts';

export interface FontFamilySelectorProps {
  label: string;
  value?: string;
  onChange: (fontFamily: string | undefined) => void;
}

export const FontFamilySelector: React.FC<FontFamilySelectorProps> = ({
  label,
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeOption = FONT_CATALOG.find(
    (f) => f.family === value || (value && value.toLowerCase().includes(f.name.toLowerCase()))
  );

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;

    if (spaceBelow >= 220 || spaceBelow >= spaceAbove) {
      setMenuStyle({
        position: 'fixed',
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        maxHeight: Math.min(380, Math.max(160, spaceBelow)),
        zIndex: 9999,
      });
    } else {
      setMenuStyle({
        position: 'fixed',
        bottom: window.innerHeight - rect.top + 4,
        left: rect.left,
        width: rect.width,
        maxHeight: Math.min(380, Math.max(160, spaceAbove)),
        zIndex: 9999,
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    const handleScroll = (event: Event) => {
      if (menuRef.current && menuRef.current.contains(event.target as Node)) return;
      updateMenuPosition();
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const dropdownContent = isOpen ? (
    <div
      ref={menuRef}
      role="listbox"
      aria-label={`Opciones de ${label}`}
      style={menuStyle}
      className="overflow-y-auto rounded-xl border border-[var(--sp-border)] bg-[var(--sp-pop)] shadow-2xl p-1 space-y-0.5 backdrop-blur-md"
    >
      <button
        type="button"
        role="option"
        aria-selected={!value}
        onClick={() => {
          onChange(undefined);
          setIsOpen(false);
        }}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
          !value
            ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 font-semibold'
            : 'text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
        }`}
      >
        <span>Por defecto (Tema)</span>
        {!value && <Check className="w-3.5 h-3.5 shrink-0" />}
      </button>

      <div className="my-1 border-t border-[var(--sp-border)]" />

      {FONT_CATALOG.map((font) => {
        const isSelected = activeOption?.id === font.id;
        return (
          <button
            key={font.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => {
              onChange(font.family);
              setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
              isSelected
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                : 'text-[var(--sp-text)] hover:bg-[var(--sp-hover)]'
            }`}
          >
            <span
              className="text-sm leading-tight truncate text-left"
              style={{ fontFamily: font.family }}
            >
              {font.name}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[9.5px] font-medium px-1.5 py-0.5 rounded bg-[var(--sp-bg2)] border border-[var(--sp-border)] text-[var(--sp-muted)]">
                {font.category}
              </span>
              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
            </div>
          </button>
        );
      })}
    </div>
  ) : null;

  return (
    <div className="relative space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[var(--sp-muted)]">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            title="Restablecer a la fuente del tema"
            className="flex items-center gap-0.5 text-[10px] text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={label}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] hover:bg-[var(--sp-hover)] text-[var(--sp-text)] text-xs transition-colors cursor-pointer shadow-2xs"
      >
        <span
          className="truncate text-left"
          style={activeOption ? { fontFamily: activeOption.family } : undefined}
        >
          {activeOption ? activeOption.name : value || 'Por defecto (Tema)'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--sp-muted)] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {dropdownContent &&
        (typeof document !== 'undefined' ? createPortal(dropdownContent, document.body) : dropdownContent)}
    </div>
  );
};
