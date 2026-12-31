import React, { useState, useEffect, useRef } from 'react';
import { Lock, Unlock, AlertTriangle } from 'lucide-react';
import { ModalBackdrop } from '../atoms/ModalBackdrop';
import { ModalHeader } from '../molecules/ModalHeader';
import { Button } from '../atoms/Button';

export interface PasswordModalProps {
  isOpen: boolean;
  mode: 'lock' | 'unlock';
  nodeTitle: string;
  onClose: () => void;
  onConfirm: (password: string) => Promise<void>;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  mode,
  nodeTitle,
  onClose,
  onConfirm,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setSubmitting(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const isLock = mode === 'lock';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (isLock && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidth="md">
      <ModalHeader
        title={isLock ? 'Bloquear Rama con Contraseña' : 'Desbloquear Rama Cifrada'}
        subtitle={nodeTitle || 'Rama seleccionada'}
        icon={
          isLock ? (
            <Lock className="w-5 h-5 text-amber-600" />
          ) : (
            <Unlock className="w-5 h-5 text-emerald-600" />
          )
        }
        onClose={onClose}
      />

      <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
        {isLock && (
          <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              Cifrado local <strong>AES-GCM 256-bit</strong> (PBKDF2 SHA-256). Al ser 100% offline
              sin servidores, <strong>si olvidas la contraseña no será posible recuperar esta rama</strong>.
              La contraseña nunca se guarda en el navegador.
            </p>
          </div>
        )}

        <div>
          <label className="block font-semibold text-[var(--sp-text)] mb-1">
            Contraseña
          </label>
          <input
            ref={inputRef}
            type="password"
            autoComplete={isLock ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isLock ? 'Mínimo 4 caracteres...' : 'Introduce tu contraseña...'}
            className="w-full px-3 py-2 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {isLock && (
          <div>
            <label className="block font-semibold text-[var(--sp-text)] mb-1">
              Confirmar contraseña
            </label>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña..."
              className="w-full px-3 py-2 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-input)] text-[var(--sp-text)] outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {error && (
          <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" size="sm" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting
              ? isLock
                ? 'Cifrando...'
                : 'Descifrando...'
              : isLock
              ? 'Cifrar y Bloquear'
              : 'Desbloquear Rama'}
          </Button>
        </div>
      </form>
    </ModalBackdrop>
  );
};
