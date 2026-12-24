import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../i18n';

/** Native dialog: Escape, focus handling and an inert page behind come for free. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; d?.close(); };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="coach-sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto bg-cream-50 p-0 text-ink-900 backdrop:bg-ink-900/50 md:m-auto md:max-w-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-100 bg-cream-50 px-5 py-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label={t('common.close')} className="-me-3 grid h-11 w-11 place-items-center text-ink-600 hover:text-ink-900">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-5 pb-10">{children}</div>
    </dialog>
  );
}
