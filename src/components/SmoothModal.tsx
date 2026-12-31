import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SPRINGS } from '../lib/motion';

interface SmoothModalProps {
  open: boolean;
  onClose: () => void;
  titleId?: string;
  ariaLabel?: string;
  maxWidth?: string;
  children: ReactNode;
}

export function SmoothModal({
  open,
  onClose,
  titleId,
  ariaLabel = 'Dialog',
  maxWidth = '42rem',
  children,
}: SmoothModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    const onCloseEvent = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    dialog.addEventListener('close', onCloseEvent);

    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
      dialog.removeEventListener('close', onCloseEvent);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : ariaLabel}
      style={{ '--dialog-max-w': maxWidth } as CSSProperties}
      className="studio-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRINGS.modal}
          className="surface-solid relative w-full max-h-[88dvh] overflow-y-auto overscroll-contain rounded-[28px] border shadow-[0_32px_90px_rgba(12,10,8,0.28)]"
        >
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="sticky top-4 float-right mr-4 mt-4 z-30 w-9 h-9 rounded-full bg-[var(--sand)] hover:bg-[var(--sand-hover)] border border-[var(--border)] flex items-center justify-center text-[var(--ink)] transition-transform hover:scale-105 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
          {children}
        </motion.div>
      )}
    </dialog>
  );
}
