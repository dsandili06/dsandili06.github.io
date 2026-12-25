import { useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SignalField } from "@/components/fx/SignalField";
import { TI_POT_SHAPES } from "@/components/fx/signalShapes";
import { ACTION_PRIMARY_CLASS } from "@/components/ui/actionLinkStyles";
import { TI_POT } from "@/data/tiPot";
import { useMediaQuery, WIDE } from "@/hooks/useMediaQuery";

/** On wide screens the text takes this column, and the drawing the rest. */
const COLUMN_CLASS = "lg:w-5/12 lg:pr-10";
const BODY_CLASS = "max-w-[46ch] text-lg leading-relaxed text-pretty text-foreground/85";

/** In the order of TI_POT_SHAPES. */
const CASES = [
  {
    title: "Lo que recibe",
    text: "Entre 10.000 y 20.000 eventos por día. Entre ellos aparecieron estos cuatro casos.",
  },
  ...TI_POT.highlights.map(({ term, detail }) => ({ title: term, text: detail })),
  {
    title: "44 técnicas de MITRE ATT&CK",
    text: "Es lo que reconoce hoy. El código es privado; el caso de estudio explica cómo está hecho.",
  },
];

export function TiPot() {
  const wide = useMediaQuery(WIDE);
  return (
    <section
      id="ti-pot"
      aria-labelledby="ti-pot-titulo"
      className="section-rule relative pb-14 pt-16 md:pt-24 lg:flex lg:min-h-[calc(100svh-4rem)] lg:flex-col lg:justify-center lg:py-12"
    >
      <header className={COLUMN_CLASS}>
        <h2
          id="ti-pot-titulo"
          className="font-display text-5xl font-bold leading-none tracking-[-0.035em] text-foreground md:text-7xl"
        >
          ti-pot
        </h2>
        <p className={`${BODY_CLASS} mt-4`}>{TI_POT.summary}</p>
      </header>
      {wide ? <CaseList /> : <CaseSlides />}
    </section>
  );
}

/** Wide screens: one case open at a time, with its drawing beside the list. */
function CaseList() {
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <>
      <div className="absolute inset-y-0 -right-6 left-5/12">
        <div className="sticky top-16 h-[calc(100svh-4rem)]">
          <SignalField storyRef={listRef} shapes={TI_POT_SHAPES} drive="pick" step={open} />
        </div>
      </div>
      <div className={COLUMN_CLASS}>
        <ul ref={listRef} className="case-list">
          {CASES.map(({ title, text }, index) => (
            <li
              key={title}
              data-open={index === open || undefined}
              onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={index === open}
                  aria-disabled={index === open || undefined}
                  aria-controls={`${id}-${index}`}
                  onClick={() => setOpen(index)}
                >
                  {title}
                </button>
              </h3>
              <div id={`${id}-${index}`} className="case-text">
                <div>
                  <p>{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <CaseStudyLink />
        </div>
      </div>
    </>
  );
}

/** Narrow screens: the list is swiped sideways, and the swipe itself reshapes the drawing. */
function CaseSlides() {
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
    <>
      <div className="signal-drawing mt-4">
        <SignalField storyRef={listRef} shapes={TI_POT_SHAPES} drive="swipe" onStep={setSlide} />
      </div>
      <ol ref={listRef} className="signal-swipe">
        {CASES.map(({ title, text }) => (
          <li key={title} data-signal-slide className="signal-slide">
            <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground transition-colors duration-500 md:text-4xl">
              {title}
            </h3>
            <p className={`${BODY_CLASS} mt-2 transition-colors duration-500`}>{text}</p>
          </li>
        ))}
      </ol>
      <div role="group" aria-label="Casos de ti-pot" className="mt-2 flex gap-1.5">
        {CASES.map(({ title }, index) => (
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
      <div className="mt-3">
        <CaseStudyLink />
      </div>
    </>
  );
}

function CaseStudyLink() {
  return (
    <Link to="/proyectos/ti-pot" className={ACTION_PRIMARY_CLASS}>
      Leer el caso de estudio
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
