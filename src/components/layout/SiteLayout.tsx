import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { CommandPalette } from "@/components/features/command-palette/CommandPalette";
import { LenisProvider } from "@/components/fx/LenisProvider";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import type { SectionId } from "@/data/sections";

type SiteLayoutProps = {
  children: ReactNode;
  /** Home section the current page belongs to. Omit on the home page. */
  currentSection?: SectionId;
  onHome?: boolean;
};

/** Frame shared by every page: skip link, navigation, search dialog and footer. */
export function SiteLayout({ children, currentSection, onHome = false }: SiteLayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider />
      <div
        id="top"
        className="relative flex min-h-screen flex-col overflow-x-clip bg-background font-body text-foreground"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-xs focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--accent-foreground)]"
        >
          Saltar al contenido
        </a>
        <Nav currentSection={currentSection} onHome={onHome} />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer compact={onHome} />
        <CommandPalette />
      </div>
    </MotionConfig>
  );
}
