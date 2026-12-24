import {
  Outlet,
  createRootRoute,
  useRouter,
  HeadContent,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { NotFound } from "@/components/layout/NotFound";
import { ACTION_PRIMARY_CLASS, ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";
import { SITE } from "@/data/site";

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error instanceof Error ? error : new Error(String(error)));
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background font-body text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 md:px-10 md:py-36">
        <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-balance md:text-7xl">
          No se pudo mostrar la página
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-[var(--muted-foreground)]">
          Falló algo al cargarla. Probá de nuevo; si sigue igual, volvé al inicio.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className={ACTION_PRIMARY_CLASS}
          >
            Reintentar
          </button>
          {/* Full reload on purpose: it also recovers from a stale bundle. */}
          <a href="/" className={ACTION_SECONDARY_CLASS}>
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: SITE.title },
      { name: "description", content: SITE.description },
      { property: "og:image", content: SITE.image },
      { property: "og:image:width", content: SITE.imageWidth },
      { property: "og:image:height", content: SITE.imageHeight },
      { name: "twitter:image", content: SITE.image },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/space-grotesk-700.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/inter-400.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/jetbrains-mono-400.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  return (
    <>
      <HeadContent />
      <Outlet />
    </>
  );
}
