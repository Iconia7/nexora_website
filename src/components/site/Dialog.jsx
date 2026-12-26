import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { X } from 'lucide-react';

/** Not a native <dialog>: reCAPTCHA and toasts must be able to sit above it. */
const Dialog = ({ open, onClose, label, wide = false, children }) => {
  const box = useRef(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const items = [...box.current.querySelectorAll('a[href],button:not(:disabled),input,textarea,select,iframe')];
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    box.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      before?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-[#060b14cc] sm:items-center sm:p-6"
        >
          <Motion.div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 60 }}
            animate={{ y: 0 }}
            exit={{ y: 60 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`relative max-h-[94svh] w-full overflow-y-auto rounded-t-[30px] bg-bg text-ink outline-none sm:rounded-[30px] ${wide ? 'max-w-4xl' : 'max-w-lg'}`}
          >
            <button type="button" aria-label="Close" onClick={onClose} className="round absolute right-4 top-4 z-10 !h-11 !w-11 bg-bg">
              <X size={18} />
            </button>
            {children}
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default Dialog;
