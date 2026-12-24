import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Search, Download } from "lucide-react";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useOverlayLifecycle } from "@/hooks/useOverlayLifecycle";
import { openCommandPalette } from "@/hooks/useCommandPalette";
import { SECTIONS, type SectionId } from "@/data/sections";
import { CONTACT } from "@/data/site";
import { getLenis } from "@/lib/lenis";
import { replaceHash } from "@/lib/hash";

const links = SECTIONS.map((section) => ({
  href: `#${section.id}`,
  id: section.id,
  label: section.navLabel,
}));

const MOBILE_NAV_DRAWER_ID = "mobile-navigation-drawer";

const FOCUS_CLASS =
  "rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

const BRAND_CLASS = `inline-flex min-h-[44px] items-center whitespace-nowrap font-display text-lg font-bold tracking-tight text-foreground ${FOCUS_CLASS}`;

const ICON_BUTTON_CLASS = `inline-flex size-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-foreground transition-colors hover:text-[var(--accent)] ${FOCUS_CLASS}`;

const DRAWER_LINK_CLASS = `nav-mobile-link flex min-h-[52px] items-center gap-3 border-b border-border-dim font-display text-xl font-bold tracking-tight text-foreground transition-colors hover:text-[var(--accent)] ${FOCUS_CLASS}`;

type NavProps = {
  /** Section that owns the current page. Omit on the home page, where scroll decides. */
  currentSection?: SectionId;
  /** On the home page links scroll; elsewhere they navigate to the home section. */
  onHome?: boolean;
};

export function Nav({ currentSection, onHome = true }: NavProps) {
  const active = useActiveSection(links) || currentSection;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useFocusTrap<HTMLDivElement>({ preventScroll: true });
  const pendingNavigationRef = useRef<string | null>(null);
  const desktopNavRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerElementRef = useRef<HTMLDivElement | null>(null);
  const resizeFocusPendingRef = useRef(false);
  const exitCompleteRef = useRef(false);

  const focusDesktopAfterResizeExit = useCallback(() => {
    if (!resizeFocusPendingRef.current || !exitCompleteRef.current || drawerElementRef.current) {
      return;
    }

    resizeFocusPendingRef.current = false;
    exitCompleteRef.current = false;
    if (window.innerWidth < 1024) return;

    const activeElement = document.activeElement;
    const focusReturnedFromMobileNav =
      activeElement === mobileMenuButtonRef.current || activeElement === document.body;
    if (focusReturnedFromMobileNav) {
      const desktopLink = desktopNavRef.current?.querySelector<HTMLElement>("a[href]");
      desktopLink?.focus({ preventScroll: true });
    }
  }, []);

  const { overlayRef } = useOverlayLifecycle({
    isOpen: menuOpen,
    onEscape: () => {
      setMenuOpen(false);
      return true;
    },
  });
  const drawerRef = useCallback(
    (node: HTMLDivElement | null) => {
      drawerElementRef.current = node;
      menuRef(node);
      overlayRef(node);
      if (!node) focusDesktopAfterResizeExit();
    },
    [focusDesktopAfterResizeExit, menuRef, overlayRef],
  );

  const handleExitComplete = useCallback(() => {
    exitCompleteRef.current = true;
    focusDesktopAfterResizeExit();

    const id = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    if (!id) return;

    const target = document.getElementById(id);
    if (!target) return;

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(target, { offset: 0 });
    } else {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
    replaceHash(id);
  }, [focusDesktopAfterResizeExit]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        resizeFocusPendingRef.current = true;
        exitCompleteRef.current = false;
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen]);

  return (
    <nav
      aria-label="Navegación principal"
      className={`sticky top-0 z-50 print:static border-b border-border-dim pt-[env(safe-area-inset-top)] transition-colors ${
        menuOpen ? "bg-[var(--background)]" : "bg-[var(--background)]/95 backdrop-blur-xl"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 h-14 sm:h-16 flex items-center justify-between relative z-50">
        {onHome ? (
          <a href="#top" aria-label="Santiago Sandili, inicio" className={BRAND_CLASS}>
            Santiago Sandili
          </a>
        ) : (
          <Link to="/" aria-label="Santiago Sandili, inicio" className={BRAND_CLASS}>
            Santiago Sandili
          </Link>
        )}
        <div
          ref={desktopNavRef}
          className="hidden items-center gap-1 whitespace-nowrap text-[15px] lg:flex"
        >
          {links.map((l) => {
            const isActive = active === l.id;
            const className = `relative inline-flex min-h-[44px] items-center px-2.5 transition-colors duration-200 xl:px-3 ${FOCUS_CLASS} ${isActive ? "text-foreground" : "text-[var(--muted-foreground)] hover:text-foreground"}`;
            const content = (
              <>
                {l.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute inset-x-2.5 bottom-1.5 h-0.5 bg-[var(--accent)] xl:inset-x-3"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </>
            );
            const ariaCurrent = isActive ? ("true" as const) : undefined;
            return onHome ? (
              <a key={l.id} href={l.href} aria-current={ariaCurrent} className={className}>
                {content}
              </a>
            ) : (
              <Link key={l.id} to="/" hash={l.id} aria-current={ariaCurrent} className={className}>
                {content}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={openCommandPalette}
            className={`ml-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-2.5 text-[var(--muted-foreground)] transition-colors hover:text-foreground ${FOCUS_CLASS}`}
            title="Abrir buscador (Ctrl+K)"
          >
            <Search size={16} aria-hidden="true" />
            Buscar
          </button>

          <a
            href={CONTACT.cv}
            download
            aria-label="Descargar CV (PDF)"
            className={`inline-flex min-h-[44px] items-center gap-2 px-2.5 text-[var(--accent)] transition-colors hover:text-[var(--accent-secondary)] ${FOCUS_CLASS}`}
          >
            <Download size={16} aria-hidden="true" />
            CV
          </a>
        </div>

        {/* Mobile Actions: Search + Hamburger Menu */}
        <div className="-mr-2 flex items-center lg:hidden">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Abrir buscador"
            className={ICON_BUTTON_CLASS}
            title="Buscar en el portafolio"
          >
            <Search size={20} strokeWidth={1.75} />
          </button>
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_NAV_DRAWER_ID}
            aria-haspopup="dialog"
            className={ICON_BUTTON_CLASS}
          >
            {menuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      <AnimatePresence onExitComplete={handleExitComplete}>
        {menuOpen && (
          <>
            {/* Mobile Backdrop */}
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              role="presentation"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 top-[calc(3.5rem+env(safe-area-inset-top))] sm:top-[calc(4rem+env(safe-area-inset-top))] bg-[var(--background)]/80 backdrop-blur-sm z-40 lg:hidden"
            />

            {/* Mobile Drawer */}
            <motion.div
              ref={drawerRef}
              id={MOBILE_NAV_DRAWER_ID}
              key="mobile-nav-drawer"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label="Menú principal"
              className="fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] sm:top-[calc(4rem+env(safe-area-inset-top))] z-50 lg:hidden bg-[var(--background)] border-b border-border-dim shadow-2xl overflow-y-auto max-h-[calc(100dvh-3.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] sm:max-h-[calc(100dvh-4rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]"
            >
              <ul className="flex flex-col px-4 py-2 sm:px-6">
                {links.map((l) => (
                  <li key={l.id}>
                    {onHome ? (
                      <a
                        href={l.href}
                        onClick={(event) => {
                          event.preventDefault();
                          pendingNavigationRef.current = l.id;
                          setMenuOpen(false);
                        }}
                        className={DRAWER_LINK_CLASS}
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        to="/"
                        hash={l.id}
                        onClick={() => setMenuOpen(false)}
                        className={DRAWER_LINK_CLASS}
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
                <li>
                  <a
                    href={CONTACT.cv}
                    download
                    aria-label="Descargar CV (PDF)"
                    className={`${DRAWER_LINK_CLASS} border-b-0 text-[var(--accent)]`}
                  >
                    Descargar CV
                    <Download size={18} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
