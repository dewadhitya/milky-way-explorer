import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  icon: string;
  eyebrow: string;
  title: string;
  maxWidth?: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalShell({ icon, eyebrow, title, maxWidth = 'max-w-lg', onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05041a]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} max-h-[calc(100vh-2rem)] overflow-y-auto space-card rounded-[1.75rem] p-5 sm:p-6 space-y-4 animate-pop-in`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-500 flex items-center justify-center text-2xl shrink-0 shadow-lg shadow-fuchsia-500/30">
              {icon}
            </div>
            <div className="min-w-0">
              <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
                {eyebrow}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight">{title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-2 rounded-xl bg-white/5 border border-white/15 text-white/70 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
