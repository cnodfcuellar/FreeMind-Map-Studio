import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export interface FullscreenButtonProps {
  /** Use light styling when mounted on light presentation themes (e.g. Classic mode). */
  isLight?: boolean;
  className?: string;
}

/**
 * Reusable Fullscreen API toggle button synchronized with `fullscreenchange`.
 */
export const FullscreenButton: React.FC<FullscreenButtonProps> = ({
  isLight = false,
  className,
}) => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const handleToggle = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const defaultStyle = isLight
    ? 'text-slate-700 hover:text-black hover:bg-slate-200'
    : 'text-slate-400 hover:text-white hover:bg-slate-800';

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isFullscreen ? 'Salir de pantalla completa (Esc / F11)' : 'Pantalla completa (F11)'}
      aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
      className={className || `p-1.5 rounded-xl transition-colors cursor-pointer ${defaultStyle}`}
    >
      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
    </button>
  );
};
