import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "@tanstack/react-router";
import { CONTACT } from "@/data/site";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSearch,
  FolderGit2,
  Mail,
  Radar,
  Search,
  User,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { INVESTIGATIONS } from "@/data/investigations";
import { STACK_GROUPS } from "@/data/stack";
import { certificateBySrc } from "@/data/certificateCatalog";
import { CERTIFICATIONS } from "@/data/certifications";
import { SECTIONS, type SectionId } from "@/data/sections";
import { getLenis } from "@/lib/lenis";
import { useDialogLifecycle } from "@/hooks/useDialogLifecycle";
import { COMMAND_PALETTE_OPEN_EVENT, COMMAND_PALETTE_CLOSE_EVENT } from "@/hooks/useCommandPalette";
import { openCertificateBySrc } from "@/components/features/modals/modalRequests";
import { replaceHash } from "@/lib/hash";

const GROUP_CLASS =
  "mb-3 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]";

const ITEM_CLASS =
  "flex min-h-[44px] items-center justify-between gap-3 px-3 py-2 rounded-xs cursor-pointer text-foreground transition-colors";

const NOTE_CLASS = "shrink-0 text-sm text-[var(--muted-foreground)]";

const KBD_CLASS =
  "rounded-xs border border-border-dim bg-[var(--surface-2)] px-1.5 font-mono text-label text-foreground";

function isHome(): boolean {
  return window.location.pathname === "/";
}

const SECTION_ICONS = {
  "ti-pot": Radar,
  investigaciones: FileSearch,
  proyectos: FolderGit2,
  formacion: Award,
  about: User,
  contacto: Mail,
} satisfies Record<SectionId, LucideIcon>;

export function CommandPalette() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dialogLifecycleRef = useDialogLifecycle({
    isOpen,
    onEscape: () => {
      setIsOpen(false);
      return true;
    },
  });
  const pendingSectionRef = useRef<string | null>(null);

  // Global keyboard shortcut: Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Custom event listeners for programmatic open/close
  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    const onClose = () => setIsOpen(false);
    window.addEventListener(COMMAND_PALETTE_OPEN_EVENT, onOpen);
    window.addEventListener(COMMAND_PALETTE_CLOSE_EVENT, onClose);
    return () => {
      window.removeEventListener(COMMAND_PALETTE_OPEN_EVENT, onOpen);
      window.removeEventListener(COMMAND_PALETTE_CLOSE_EVENT, onClose);
    };
  }, []);

  // Auto-focus input on open
  useEffect(() => {
    if (!isOpen) return;
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(timeout);
    };
  }, [isOpen]);

  const goToSection = useCallback(
    (id: string) => {
      setIsOpen(false);
      if (isHome()) {
        // Scroll once the exit animation has released the scroll lock.
        pendingSectionRef.current = id;
        return;
      }
      void navigate({ to: "/", hash: id });
    },
    [navigate],
  );

  const handleExitComplete = useCallback(() => {
    const id = pendingSectionRef.current;
    pendingSectionRef.current = null;
    if (!id) return;

    const element = document.getElementById(id);
    if (!element) return;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(element, { offset: 0 });
    } else {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
    replaceHash(id);
  }, []);

  const handleSelectWriteup = useCallback(
    (slug: string) => {
      setIsOpen(false);
      void navigate({ to: "/writeups/$slug", params: { slug } });
    },
    [navigate],
  );

  const handleSelectReview = useCallback(
    (slug: string) => {
      setIsOpen(false);
      void navigate({ to: "/certificaciones/$slug", params: { slug } });
    },
    [navigate],
  );

  const handleSelectCert = useCallback(
    (certHref: string) => {
      setIsOpen(false);
      // The certificate dialog lives on the home page.
      const id = certificateBySrc(certHref)?.id;
      if (isHome()) openCertificateBySrc(certHref);
      else if (id) void navigate({ to: "/", search: { cert: id } });
    },
    [navigate],
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // fallback
    }
  }, []);

  const handleDownloadCv = useCallback(() => {
    setIsOpen(false);
    const link = document.createElement("a");
    link.href = CONTACT.cv;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <AnimatePresence onExitComplete={handleExitComplete}>
        {isOpen && (
          <div className="fixed inset-0 z-[10000] flex items-start justify-center p-3 sm:p-4 md:p-6 pt-[max(2rem,env(safe-area-inset-top))] sm:pt-[10vh]">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[var(--background)]/85 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* Command Dialog Panel */}
            <motion.div
              ref={dialogLifecycleRef}
              role="dialog"
              aria-modal="true"
              aria-label="Buscador"
              initial={{ opacity: 0, scale: 0.97, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-2xl bg-[var(--surface)] border border-border-dim rounded-xs shadow-[0_24px_64px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.08)] overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[75vh]"
            >
              {/* CMDK Root Container */}
              <Command
                label="Buscar en el sitio"
                className="flex flex-col flex-1 min-h-0 bg-transparent"
              >
                <div className="flex items-center gap-3 border-b border-border-dim pl-4 pr-1">
                  <Search
                    className="size-5 shrink-0 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <Command.Input
                    ref={inputRef}
                    value={search}
                    onValueChange={setSearch}
                    placeholder="Buscar investigaciones, herramientas o secciones"
                    className="min-w-0 flex-1 bg-transparent py-4 text-base text-foreground outline-none placeholder:text-[var(--muted-foreground)]"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        inputRef.current?.focus();
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xs px-2 text-sm text-[var(--muted-foreground)] hover:text-foreground"
                    >
                      Limpiar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex size-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xs text-[var(--muted-foreground)] transition-colors hover:text-foreground"
                    aria-label="Cerrar buscador"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>

                {/* Command List (Scrollable Area with Lenis Protection) */}
                <Command.List
                  data-lenis-prevent
                  className="flex-1 overflow-y-auto p-2 text-base overscroll-contain focus:outline-none"
                >
                  <Command.Empty className="px-4 py-10 text-center">
                    <p className="text-base text-foreground">
                      No hay resultados para &ldquo;{search}&rdquo;
                    </p>
                    <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                      Probá con una herramienta, como Volatility, o un caso, como 3CX.
                    </p>
                  </Command.Empty>

                  {/* Grupo: Acciones Rápidas */}
                  <Command.Group heading="Acciones" className={GROUP_CLASS}>
                    <Command.Item
                      value="copiar correo email contacto santiago sandili"
                      onSelect={() => void handleCopyEmail()}
                      className={ITEM_CLASS}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {copiedEmail ? (
                          <Check size={17} className="text-[var(--accent-green)] shrink-0" />
                        ) : (
                          <Copy size={17} className="text-[var(--muted-foreground)] shrink-0" />
                        )}
                        <span className="truncate">
                          {copiedEmail ? "Correo copiado" : `Copiar correo (${CONTACT.email})`}
                        </span>
                      </div>
                    </Command.Item>

                    <Command.Item
                      value="descargar cv curriculum pdf santiago sandili"
                      onSelect={handleDownloadCv}
                      className={ITEM_CLASS}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Download size={17} className="text-[var(--muted-foreground)] shrink-0" />
                        <span className="truncate">Descargar CV</span>
                      </div>
                      <span className={NOTE_CLASS}>PDF</span>
                    </Command.Item>

                    <Command.Item
                      value="github repositorio perfil artifakt labs blueteam scripts"
                      onSelect={() => {
                        setIsOpen(false);
                        window.open(CONTACT.github, "_blank", "noopener,noreferrer");
                      }}
                      className={ITEM_CLASS}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GithubIcon size={17} className="text-[var(--muted-foreground)] shrink-0" />
                        <span className="truncate">Abrir GitHub</span>
                      </div>
                      <ExternalLink
                        size={16}
                        className="text-[var(--muted-foreground)] shrink-0 ml-2"
                      />
                    </Command.Item>

                    <Command.Item
                      value="linkedin perfil profesional santiago sandili"
                      onSelect={() => {
                        setIsOpen(false);
                        window.open(CONTACT.linkedin, "_blank", "noopener,noreferrer");
                      }}
                      className={ITEM_CLASS}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <LinkedinIcon
                          size={17}
                          className="text-[var(--muted-foreground)] shrink-0"
                        />
                        <span className="truncate">Abrir LinkedIn</span>
                      </div>
                      <ExternalLink
                        size={16}
                        className="text-[var(--muted-foreground)] shrink-0 ml-2"
                      />
                    </Command.Item>
                  </Command.Group>

                  {/* Grupo: Secciones */}
                  <Command.Group heading="Secciones" className={GROUP_CLASS}>
                    {SECTIONS.map((sec) => {
                      const Icon = SECTION_ICONS[sec.id];
                      return (
                        <Command.Item
                          key={sec.id}
                          value={`${sec.navLabel} ${sec.description}`}
                          onSelect={() => goToSection(sec.id)}
                          className={ITEM_CLASS}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon size={17} className="text-[var(--muted-foreground)] shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span className="truncate font-medium">{sec.navLabel}</span>
                              <span className="text-sm text-[var(--muted-foreground)] truncate hidden sm:block">
                                {sec.description}
                              </span>
                            </div>
                          </div>
                          <ArrowRight
                            size={16}
                            className="text-[var(--muted-foreground)] shrink-0 ml-2"
                          />
                        </Command.Item>
                      );
                    })}
                  </Command.Group>

                  {/* Grupo: Writeups & Casos DFIR */}
                  <Command.Group heading="Investigaciones" className={GROUP_CLASS}>
                    {INVESTIGATIONS.map((lab) => (
                      <Command.Item
                        key={lab.id}
                        value={`${lab.id} ${lab.title} ${lab.platform} ${lab.categories.join(" ")} ${lab.summary}`}
                        onSelect={() => handleSelectWriteup(lab.slug)}
                        className={ITEM_CLASS}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex flex-col min-w-0">
                            <span className="truncate font-medium text-foreground">
                              {lab.title}
                            </span>
                            <span className="text-sm text-[var(--muted-foreground)] truncate">
                              {lab.categories.join(", ")}
                            </span>
                          </div>
                        </div>
                      </Command.Item>
                    ))}
                  </Command.Group>

                  {/* Grupo: Herramientas del Arsenal */}
                  <Command.Group heading="Herramientas" className={GROUP_CLASS}>
                    {STACK_GROUPS.flatMap((grp) =>
                      grp.tools.map(({ name }) => (
                        <Command.Item
                          key={`${grp.title}-${name}`}
                          value={`${name} ${grp.title}`}
                          onSelect={() => goToSection("stack")}
                          className={ITEM_CLASS}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="truncate font-medium">{name}</span>
                          </div>
                          <span className={NOTE_CLASS}>{grp.title}</span>
                        </Command.Item>
                      )),
                    )}
                  </Command.Group>

                  {/* Grupo: Certificaciones */}
                  <Command.Group heading="Certificaciones" className={GROUP_CLASS}>
                    {CERTIFICATIONS.map((cert) => (
                      <Command.Item
                        key={cert.code}
                        value={`${cert.code} ${cert.title} ${cert.org} ${cert.status}`}
                        onSelect={() => {
                          if (cert.review) {
                            handleSelectReview(cert.review);
                          } else if (cert.href) {
                            handleSelectCert(cert.href);
                          } else {
                            goToSection("formacion");
                          }
                        }}
                        className={ITEM_CLASS}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Award size={17} className="text-[var(--muted-foreground)] shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="truncate font-medium">{cert.title}</span>
                            <span className="text-sm text-[var(--muted-foreground)] truncate">
                              {cert.org}
                            </span>
                          </div>
                        </div>
                        <span className={NOTE_CLASS}>
                          {cert.score ?? (cert.href ? "Obtenida" : "En curso")}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                </Command.List>

                <div className="hidden items-center gap-5 border-t border-border-dim px-4 py-2.5 text-sm text-[var(--muted-foreground)] select-none sm:flex">
                  <span className="inline-flex items-center gap-2">
                    <kbd className={KBD_CLASS}>↑↓</kbd> Moverse
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <kbd className={KBD_CLASS}>Enter</kbd> Abrir
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <kbd className={KBD_CLASS}>Esc</kbd> Cerrar
                  </span>
                </div>
              </Command>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}
