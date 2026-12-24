import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, Maximize2 } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import type { ControllerRef } from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { useDialogLifecycle } from "@/hooks/useDialogLifecycle";

type CertModalProps = {
  cert: string;
  title: string;
  isOpen?: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
};

export function CertModal({ cert, title, isOpen = true, onClose, onExitComplete }: CertModalProps) {
  const [enlarged, setEnlarged] = useState(false);
  const lightboxControllerRef = useRef<ControllerRef | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const previousIdentity = useRef(`${cert}\0${title}`);
  const restoreDialogFocusOnLightboxExit = useRef(false);

  // Browser history is owned by the router (see ModalHost); closing is the caller's job.
  const handleClose = onClose;
  const dialogLifecycleRef = useDialogLifecycle({
    isOpen,
    onEscape: () => {
      if (enlarged) return false;
      handleClose();
      return true;
    },
  });
  const panelLifecycleRef = useCallback(
    (node: HTMLDivElement | null) => {
      dialogRef.current = node;
      dialogLifecycleRef(node);
    },
    [dialogLifecycleRef],
  );

  useEffect(() => {
    const identity = `${cert}\0${title}`;
    if (previousIdentity.current !== identity) {
      previousIdentity.current = identity;
      if (enlarged) {
        restoreDialogFocusOnLightboxExit.current = true;
        lightboxControllerRef.current?.close();
      }
    }
  }, [cert, title, enlarged]);

  useEffect(() => {
    if (enlarged || !restoreDialogFocusOnLightboxExit.current) return;
    restoreDialogFocusOnLightboxExit.current = false;
    if (!isOpenRef.current) return;
    const dialog = dialogRef.current;
    if (!dialog?.isConnected) return;
    dialog.querySelector<HTMLElement>('button[aria-label="Cerrar"]')?.focus();
  }, [enlarged]);

  return createPortal(
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {isOpen && (
          <motion.div
            key="cert-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-3 sm:p-4 md:p-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            style={{
              background: "color-mix(in srgb, var(--background) 92%, transparent)",
              backdropFilter: "blur(14px) saturate(160%)",
              WebkitBackdropFilter: "blur(14px) saturate(160%)",
            }}
            onClick={handleClose}
          >
            <motion.div
              ref={panelLifecycleRef}
              key="cert-modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-4xl flex flex-col bg-[var(--surface)] border border-border-dim rounded-lg shadow-2xl overflow-hidden"
              style={{
                maxHeight: "90dvh",
                boxShadow:
                  "0 12px 40px -4px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)",
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="certificate-title"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between p-4 sm:p-5 border-b border-border-dim bg-[var(--surface-2)] shrink-0">
                <div className="min-w-0 pr-2">
                  <h2
                    id="certificate-title"
                    className="font-display font-bold text-lg sm:text-xl md:text-2xl text-foreground leading-snug truncate"
                  >
                    {title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Cerrar"
                  className="shrink-0 flex items-center justify-center size-11 min-h-[44px] min-w-[44px] border border-border-dim text-[var(--muted-foreground)] hover:text-[var(--accent)] hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:border-[var(--accent)] transition-colors cursor-pointer rounded-xs"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>

              <div data-lenis-prevent className="flex-1 flex flex-col min-h-0 overflow-hidden">
                <div
                  className="flex-1 overflow-hidden flex items-center justify-center p-3 sm:p-4"
                  style={{ background: "var(--surface-2)", minHeight: 0 }}
                >
                  {cert.toLowerCase().endsWith(".pdf") ? (
                    <iframe
                      src={cert}
                      title={title}
                      className="w-full h-full min-h-[65dvh] rounded border-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEnlarged(true)}
                      className="group relative cursor-pointer flex items-center justify-center rounded overflow-hidden max-h-[70dvh] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      title="Clic para ampliar certificado en pantalla completa"
                      aria-label={`Ampliar certificado oficial de ${title}`}
                    >
                      <img
                        src={cert}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain rounded transition-transform duration-300 ease-out group-hover:scale-[1.01] transform-gpu backface-hidden will-change-transform"
                        style={{ maxHeight: "78dvh" }}
                      />
                      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-white/10 px-2.5 py-1 rounded text-sm text-white flex items-center gap-1.5 pointer-events-none shadow-md">
                        <Maximize2 size={12} className="text-[var(--accent)]" />
                        Ampliar
                      </div>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4 border-t border-border-dim bg-[var(--surface-2)] shrink-0">
                  <span className="text-sm text-[var(--muted-foreground)]">
                    <span className="md:hidden">Tocá fuera para cerrar</span>
                    <span className="hidden md:inline">Esc para cerrar</span>
                  </span>
                  <a
                    href={cert}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-[var(--accent)] hover:underline inline-flex items-center min-h-[44px] py-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
                  >
                    Abrir en otra pestaña
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Lightbox
        open={enlarged}
        close={() => setEnlarged(false)}
        slides={[{ src: cert, alt: `Certificado oficial ${title}` }]}
        carousel={{ finite: true }}
        controller={{ ref: lightboxControllerRef }}
        styles={{ container: { zIndex: 10000 } }}
      />
    </>,
    document.body,
  );
}
