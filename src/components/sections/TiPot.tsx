import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SignalField } from "@/components/fx/SignalField";
import { TI_POT_SHAPES } from "@/components/fx/signalShapes";
import { ACTION_PRIMARY_CLASS } from "@/components/ui/actionLinkStyles";
import { TI_POT } from "@/data/tiPot";

const STEP_CLASS = "lg:flex lg:w-5/12 lg:flex-col lg:justify-center lg:pr-10";
/** The height of the last one is also the `lastStep` of the story, in the home route. */
const SLIDE_CLASS = `signal-slide ${STEP_CLASS} lg:min-h-[62svh]`;
const STEP_TITLE_CLASS =
  "font-display text-2xl font-bold leading-tight tracking-tight text-foreground transition-colors duration-500 md:text-4xl";
const STEP_BODY_CLASS =
  "mt-2 max-w-[46ch] text-lg leading-relaxed text-pretty text-foreground/85 transition-colors duration-500 lg:mt-4";
const COVERAGE_TITLE = "44 técnicas de MITRE ATT&CK";
const SLIDE_TITLES = [
  "Lo que recibe",
  ...TI_POT.highlights.map(({ term }) => term),
  COVERAGE_TITLE,
];

/**
 * On wide screens each block is a step of `SignalStory`, in the order of TI_POT_SHAPES.
 * On narrow ones the list is swiped sideways, and the swipe itself reshapes the drawing.
 */
export function TiPot() {
  const listRef = useRef<HTMLOListElement>(null);
  const [slide, setSlide] = useState(0);

  const showSlide = (index: number) => {
    const list = listRef.current;
    const slides = list?.querySelectorAll<HTMLElement>("[data-signal-slide]");
    if (!list || !slides?.[index]) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: slides[index].offsetLeft - slides[0].offsetLeft,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="ti-pot"
      aria-labelledby="ti-pot-titulo"
      className="section-rule relative pb-14 pt-16 md:pt-24 lg:py-0"
    >
      <header data-signal-step className={`${STEP_CLASS} lg:min-h-[calc(100svh-4rem)]`}>
        <h2
          id="ti-pot-titulo"
          className="font-display text-5xl font-bold leading-none tracking-[-0.035em] text-foreground transition-colors duration-500 md:text-7xl"
        >
          ti-pot
        </h2>
        <p className={`${STEP_BODY_CLASS} mt-4`}>{TI_POT.summary}</p>
        <p className={`${STEP_BODY_CLASS} hidden lg:block`}>
          Recibe entre 10.000 y 20.000 eventos por día. Entre ellos aparecieron estos cuatro casos.
        </p>
      </header>

      <div className="signal-drawing mt-4 lg:hidden">
        <SignalField storyRef={listRef} shapes={TI_POT_SHAPES} drive="swipe" onStep={setSlide} />
      </div>
      <ol ref={listRef} className="signal-swipe">
        <li data-signal-slide className="signal-slide lg:hidden">
          <h3 className={STEP_TITLE_CLASS}>{SLIDE_TITLES[0]}</h3>
          <p className={STEP_BODY_CLASS}>
            Entre 10.000 y 20.000 eventos por día. Entre ellos aparecieron estos cuatro casos.
          </p>
        </li>
        {TI_POT.highlights.map(({ term, detail }) => (
          <li key={term} data-signal-step data-signal-slide className={SLIDE_CLASS}>
            <h3 className={STEP_TITLE_CLASS}>{term}</h3>
            <p className={STEP_BODY_CLASS}>{detail}</p>
          </li>
        ))}
        <li data-signal-step data-signal-slide className={SLIDE_CLASS}>
          <h3 className={STEP_TITLE_CLASS}>{COVERAGE_TITLE}</h3>
          <p className={STEP_BODY_CLASS}>
            Es lo que reconoce hoy. El código es privado; el caso de estudio explica cómo está
            hecho.
          </p>
          <div className="mt-7 hidden lg:block">
            <CaseStudyLink />
          </div>
        </li>
      </ol>
      <div role="group" aria-label="Casos de ti-pot" className="mt-2 flex gap-1.5 lg:hidden">
        {SLIDE_TITLES.map((title, index) => (
          <button
            key={title}
            type="button"
            aria-label={title}
            aria-current={index === slide ? "true" : undefined}
            onClick={() => showSlide(index)}
            className="group flex h-11 flex-1 items-center rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span className="h-0.5 w-full bg-foreground/25 transition-colors group-aria-[current=true]:h-1 group-aria-[current=true]:bg-[var(--accent)]" />
          </button>
        ))}
      </div>
      <div className="mt-3 lg:hidden">
        <CaseStudyLink />
      </div>
    </section>
  );
}

/** Rendered twice: closing the last step on wide screens, always in view on narrow ones. */
function CaseStudyLink() {
  return (
    <Link to="/proyectos/ti-pot" className={ACTION_PRIMARY_CLASS}>
      Leer el caso de estudio
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
