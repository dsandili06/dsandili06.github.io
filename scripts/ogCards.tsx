/**
 * The pictures that the links of the site show when they are shared, one per page, all of
 * them in one document. `scripts/generate-og.mjs` opens it in Chrome and captures each one.
 */
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CaseFigure } from "@/components/features/case-study/CaseFigure";
import { createSeeds, HERO_SHAPES, type Point } from "@/components/fx/signalShapes";
import { CERTIFICATIONS } from "@/data/certifications";
import { EXAM_REVIEWS } from "@/data/examReviews";
import { INVESTIGATIONS } from "@/data/investigations";
import { TI_POT } from "@/data/tiPot";
import type { Proof } from "@/types";

const STYLES = `
html { font-size: 16px; scrollbar-width: none; }
body { margin: 0; }
.card {
  position: relative; box-sizing: border-box; width: 1200px; height: 630px; overflow: hidden;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 60px 72px 54px; background: var(--background); color: var(--foreground);
}
.display { font-family: "Space Grotesk"; font-weight: 700; letter-spacing: -0.035em; }
.author { font-size: 38px; line-height: 1; letter-spacing: -0.02em; }
.top { display: flex; align-items: baseline; gap: 20px; font-size: 33px; line-height: 1.2; }
.top .display { font-size: 50px; letter-spacing: -0.025em; }
.quiet { color: var(--muted-foreground); }
.sentence { line-height: 1.12; text-wrap: balance; }
.right { color: var(--accent-amber); }
.wrong {
  position: relative; margin: 0 0.1em 0 0.06em; white-space: nowrap;
  color: color-mix(in srgb, var(--muted-foreground) 62%, transparent);
}
.wrong svg {
  position: absolute; top: 0.44em; left: -0.08em; width: calc(100% + 0.16em); height: 0.4em;
  overflow: visible;
}
.wrong path {
  fill: none; stroke: var(--accent-amber); stroke-width: 9; stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}
`;

/** Gives each sentence the largest size that leaves some air above and below. */
const FIT = `
document.fonts.ready.then(() => {
  for (const sentence of document.querySelectorAll(".sentence")) {
    let size = 118;
    do sentence.style.fontSize = (size -= 2) + "px";
    while (size > 60 && (sentence.scrollWidth > 1056 || sentence.offsetHeight > 330));
  }
  document.body.dataset.ready = "";
});
`;

function Card({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="card" data-card={name}>
      {children}
    </div>
  );
}

const Author = () => <div className="display author">Santiago Sandili</div>;

function Top({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="top">
      <span className="display">{title}</span>
      <span className="quiet">{detail}</span>
    </div>
  );
}

function Corrected({ before, wrong, right, after }: Proof) {
  return (
    <>
      {before}
      {wrong && (
        <>
          <span className="wrong">
            {wrong}
            <svg viewBox="0 0 100 20" preserveAspectRatio="none">
              <path d="M0 12C18 5 34 15 52 9S84 13 100 6" />
            </svg>
          </span>{" "}
        </>
      )}
      <span className="right">{right}</span>
      {after}
    </>
  );
}

const GLOBE = { size: 640, scale: 300, points: 3400, dot: 1.8, second: 6.5 };
const TONES = ["--muted-foreground", "--accent", "--accent-amber", "--accent-green"];

/** The globe of the home page, stopped at one second. */
function Globe() {
  const point: Point = { x: 0, y: 0, size: 1, alpha: 0, tone: 0 };
  const { size, scale, points, dot, second } = GLOBE;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      style={{ position: "absolute", top: -5, right: -58 }}
    >
      {createSeeds(points).map((seed, index) => {
        HERO_SHAPES[0].place(index, points, seed, second, point);
        const side = point.size * dot;
        return (
          <rect
            key={index}
            x={size / 2 + point.x * scale - side / 2}
            y={size / 2 + point.y * scale - side / 2}
            width={side}
            height={side}
            opacity={point.alpha}
            style={{ fill: `var(${TONES[point.tone]})` }}
          />
        );
      })}
    </svg>
  );
}

function Home() {
  return (
    <Card name="portada">
      <Globe />
      <div
        className="display"
        style={{
          position: "relative",
          marginTop: 14,
          fontSize: 148,
          lineHeight: 0.93,
          letterSpacing: "-0.045em",
        }}
      >
        <span style={{ color: "var(--accent)" }}>Santiago</span>
        <br />
        Sandili
      </div>
      <div
        className="display"
        style={{ position: "relative", fontSize: 42, lineHeight: 1.2, letterSpacing: "-0.025em" }}
      >
        Analista de seguridad L1,
        <br />
        Blue Team
      </div>
    </Card>
  );
}

const SAMPLES = ["kraken-keylogger", "oski", "ramnit"];

function Writeups() {
  return (
    <Card name="writeups">
      <div className="display" style={{ fontSize: 92, letterSpacing: "-0.045em" }}>
        Writeups
      </div>
      <div className="display" style={{ fontSize: 44, lineHeight: 1.7, letterSpacing: "-0.03em" }}>
        {INVESTIGATIONS.filter(({ slug }) => SAMPLES.includes(slug)).map(({ slug, proof }) => (
          <div key={slug} style={{ whiteSpace: "nowrap" }}>
            {/* The explanation after the comma does not fit in one line. */}
            <Corrected {...proof} right={proof.right.split(",")[0]} />
          </div>
        ))}
      </div>
      <Author />
    </Card>
  );
}

function CaseStudy() {
  return (
    <Card name={TI_POT.slug}>
      <div>
        <div
          className="display"
          style={{ fontSize: 132, lineHeight: 0.95, letterSpacing: "-0.045em" }}
        >
          {TI_POT.title}
        </div>
        <div className="quiet" style={{ marginTop: 20, fontSize: 33 }}>
          Honeypot propio expuesto a internet. Un ataque real:
        </div>
      </div>
      <div style={{ width: 960, margin: "0 auto" }}>
        <style>{".card [role=img] { max-width: none; margin: 0; }"}</style>
        <CaseFigure id="proxy-socks" still />
      </div>
      <Author />
    </Card>
  );
}

function Reviews() {
  return EXAM_REVIEWS.map(({ slug, score, maxScore }) => {
    const certification = CERTIFICATIONS.find(({ review }) => review === slug);
    if (!certification) throw new Error(`${slug} has no certification`);
    return (
      <Card key={slug} name={slug}>
        <Top title={certification.title} detail="Reseña del examen" />
        <img
          src={certification.logo}
          alt=""
          style={{ position: "absolute", top: 140, right: 76, width: 380 }}
        />
        <div
          className="display"
          style={{ fontSize: 210, lineHeight: 1, letterSpacing: "-0.055em" }}
        >
          {score}
          <span className="quiet" style={{ fontSize: 96, letterSpacing: "-0.03em" }}>
            {" "}
            / {maxScore}
          </span>
        </div>
        <Author />
      </Card>
    );
  });
}

export function renderCards(): string {
  const cards = renderToStaticMarkup(
    <>
      <Home />
      <Writeups />
      <CaseStudy />
      <Reviews />
      {INVESTIGATIONS.map(({ slug, title, categories, proof }) => (
        <Card key={slug} name={slug}>
          <Top title={title} detail={categories[0]} />
          <div className="display sentence">
            <Corrected {...proof} />
          </div>
          <Author />
        </Card>
      ))}
    </>,
  );
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="stylesheet" href="/src/styles.css"><style>${STYLES}</style></head><body>${cards}<script>${FIT}</script></body></html>`;
}
