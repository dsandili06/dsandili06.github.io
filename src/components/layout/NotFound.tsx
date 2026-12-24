import { Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ACTION_PRIMARY_CLASS, ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";

/** Client-side 404. `public/404.html` is its static twin: keep the copy in sync. */
export function NotFound() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 md:px-10 md:py-36">
        <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-balance text-foreground md:text-7xl">
          Esta página no existe
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-[var(--muted-foreground)]">
          El enlace puede estar mal escrito o la página cambió de lugar.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/" className={ACTION_PRIMARY_CLASS}>
            Ir al inicio
          </Link>
          <Link to="/writeups" className={ACTION_SECONDARY_CLASS}>
            Ver los writeups
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
