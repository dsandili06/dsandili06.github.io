import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { MatrixRain } from "@/components/fx/MatrixRain";
import { SignalStory } from "@/components/fx/SignalStory";
import { HERO_SHAPES, TI_POT_SHAPES } from "@/components/fx/signalShapes";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { About } from "@/components/sections/About";
import { Contacto } from "@/components/sections/Contacto";
import { Formacion } from "@/components/sections/Formacion";
import { Hero } from "@/components/sections/Hero";
import { Investigaciones } from "@/components/sections/Investigaciones";
import { Proyectos } from "@/components/sections/Proyectos";
import { TiPot } from "@/components/sections/TiPot";
import { ModalHost } from "@/components/features/modals/ModalHost";
import {
  legacyReviewRedirectSlug,
  validateModalSearch,
} from "@/components/features/modals/modalSearch";
import { legacyWriteupRedirectSlug } from "@/components/features/writeups/writeupSource";
import { useKonamiCode } from "@/hooks/useKonamiCode";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: SITE.title },
      { name: "description", content: SITE.description },
      { property: "og:title", content: SITE.title },
      { property: "og:description", content: SITE.tagline },
    ],
  }),
  // `writeup` survives validation only so beforeLoad can redirect legacy links.
  validateSearch: (search: Record<string, unknown>) => ({
    ...validateModalSearch(search),
    ...(typeof search.writeup === "string" ? { writeup: search.writeup } : {}),
  }),
  beforeLoad: ({ search }) => {
    const slug = legacyWriteupRedirectSlug(search);
    if (slug) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router control-flow helper
      throw redirect({ to: "/writeups/$slug", params: { slug }, replace: true });
    }
    const review = legacyReviewRedirectSlug(search);
    if (review) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router control-flow helper
      throw redirect({ to: "/certificaciones/$slug", params: { slug: review }, replace: true });
    }
  },
  component: Portfolio,
});

function Portfolio() {
  const [matrixActive, setMatrixActive] = useState(false);

  useKonamiCode(() => setMatrixActive(true));

  return (
    <SiteLayout onHome>
      <SignalStory shapes={HERO_SHAPES}>
        <Hero />
      </SignalStory>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        <About />
      </div>
      <SignalStory shapes={TI_POT_SHAPES} lastStep="62svh">
        <TiPot />
      </SignalStory>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        <Investigaciones />
        <Proyectos />
        <Formacion />
        <Contacto />
      </div>
      <ModalHost />
      <MatrixRain active={matrixActive} onClose={() => setMatrixActive(false)} />
    </SiteLayout>
  );
}
