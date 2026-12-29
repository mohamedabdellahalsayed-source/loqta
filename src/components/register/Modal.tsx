import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

type ModalProps = {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function Modal({ title, onClose, onBack, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => { closeRef.current = onClose; });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  /* بنعرض النافذة على <body> مباشرة عشان أي transform/overflow في الصفحة ما يقصّهاش */
  return createPortal(
    <div
      className="auth-modal"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        className="auth-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
      >
        <header className="auth-modal__head">
          {onBack && (
            <button type="button" className="auth-icon-btn" onClick={onBack} aria-label="رجوع">
              <i className="fa-solid fa-arrow-right" />
            </button>
          )}
          <h3 id="modal-title" className="auth-modal__title">{title}</h3>
          <button type="button" className="auth-icon-btn" onClick={onClose} aria-label="إغلاق">
            <i className="fa-solid fa-xmark" />
          </button>
        </header>
        <div className="auth-modal__body">{children}</div>
        {footer && <footer className="auth-modal__foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

