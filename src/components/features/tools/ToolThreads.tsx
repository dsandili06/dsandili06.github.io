import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Link } from "@tanstack/react-router";
import { openCertificateBySrc } from "@/components/features/modals/modalRequests";
import { placeName, placesOf, type ToolPlace } from "@/components/features/tools/toolPlaces";
import { STACK_GROUPS } from "@/data/stack";
import { playWhenSeen } from "@/hooks/playWhenSeen";
import type { StackGroup } from "@/types";

const listOf = new Intl.ListFormat("es");
/** Between a name and the start of its line. */
const GAP = 10;

type Box = { left: number; right: number; y: number };
type Layout = { width: number; height: number; boxes: Map<string, Box> };

/** Where each name is inside of the drawing. */
function measureNames(root: HTMLElement): Layout {
  const { left, top, width, height } = root.getBoundingClientRect();
  const boxes = new Map<string, Box>();
  for (const name of root.querySelectorAll<HTMLElement>("[data-name]")) {
    const box = name.getBoundingClientRect();
    boxes.set(name.dataset.name!, {
      left: box.left - left - GAP,
      right: box.right - left + GAP,
      y: box.top - top + box.height / 2,
    });
  }
  return { width, height, boxes };
}

/** From one name to the other, leaving each one by the side that faces the other. */
function threadPath(from: Box, to: Box): string {
  const forward = from.right < to.left;
  const x1 = forward ? from.right : from.left;
  const x2 = forward ? to.left : to.right;
  const middle = (x1 + x2) / 2;
  return `M${x1} ${from.y}C${middle} ${from.y} ${middle} ${to.y} ${x2} ${to.y}`;
}

function PlaceLink({ place, onSee }: { place: ToolPlace; onSee: (id: string | null) => void }) {
  const seen = {
    className: "thread-name",
    onPointerEnter: () => onSee(place.id),
    onPointerLeave: () => onSee(null),
    onFocus: () => onSee(place.id),
    onBlur: () => onSee(null),
  };
  const name = <span data-name={place.id}>{place.name}</span>;
  if (place.kind === "writeup")
    return (
      <Link
        to="/writeups/$slug"
        params={{ slug: place.id }}
        aria-label={`Writeup de ${place.name}`}
        {...seen}
      >
        {name}
      </Link>
    );
  if (place.kind === "project")
    return (
      <Link to="/proyectos/ti-pot" aria-label={`Proyecto ${place.name}`} {...seen}>
        {name}
      </Link>
    );
  if (place.kind === "section")
    return (
      <a href={place.href} aria-label={`Sección ${place.name}`} {...seen}>
        {name}
      </a>
    );
  return (
    <button
      type="button"
      onClick={() => openCertificateBySrc(place.cert)}
      aria-label={`Ver certificado de ${place.name}`}
      {...seen}
    >
      {name}
    </button>
  );
}

/**
 * The tools of a group, the places where they were used, and a line for each use. The ones of
 * the chosen tool are lit, or the ones of the place under the pointer. See `.threads` in
 * styles.css.
 */
export function ToolThreads() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [group, setGroup] = useState(STACK_GROUPS[0]);
  const [tool, setTool] = useState(STACK_GROUPS[0].tools[0].name);
  const [seenPlace, setSeenPlace] = useState<string | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  const measure = useCallback(() => {
    if (rootRef.current) setLayout(measureNames(rootRef.current));
  }, []);
  useLayoutEffect(measure, [measure, group]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    void document.fonts?.ready.then(measure);
    const stop = playWhenSeen([root], { name: "trace", stagger: 0, threshold: 0.25 });
    return () => {
      observer.disconnect();
      stop();
    };
  }, [measure]);

  const links = group.tools.flatMap(({ name, usedIn }) =>
    usedIn.map((place) => ({ id: `${name}-${place}`, tool: name, place })),
  );
  const lit = links.filter((link) => (seenPlace ? link.place === seenPlace : link.tool === tool));

  const chooseGroup = (next: StackGroup) => {
    setGroup(next);
    setTool(next.tools[0].name);
  };

  /** The line grows from the name that the visitor is looking at. */
  const draw = (link: (typeof links)[number], fromPlace = false) => {
    const a = layout?.boxes.get(link.tool);
    const b = layout?.boxes.get(link.place);
    if (!a || !b) return undefined;
    return fromPlace ? threadPath(b, a) : threadPath(a, b);
  };

  return (
    <div>
      <div role="group" aria-label="Grupo de herramientas" className="thread-groups">
        {STACK_GROUPS.map((item) => (
          <button
            key={item.title}
            type="button"
            aria-pressed={item === group}
            onClick={() => chooseGroup(item)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div ref={rootRef} className="threads">
        {layout && (
          <svg
            aria-hidden="true"
            width={layout.width}
            height={layout.height}
            className="thread-lines"
          >
            {links.map((link, index) => (
              <path
                key={link.id}
                d={draw(link)}
                pathLength={1}
                className="trace-line"
                style={{ "--at": `${index * 0.04}s`, "--for": "0.7s" } as CSSProperties}
              />
            ))}
            <g key={seenPlace ?? tool} className="thread-lit">
              {lit.map((link) => (
                <path key={link.id} d={draw(link, seenPlace !== null)} pathLength={1} />
              ))}
            </g>
          </svg>
        )}
        <fieldset className="thread-column">
          <legend className="sr-only">{group.title}</legend>
          {group.tools.map(({ name, usedIn }) => (
            <label
              key={name}
              data-lit={lit.some((link) => link.tool === name) || undefined}
              className="thread-name"
              onPointerEnter={(event) => event.pointerType === "mouse" && setTool(name)}
            >
              <input
                type="radio"
                name="herramienta"
                checked={name === tool}
                onChange={() => setTool(name)}
                className="sr-only"
              />
              <span data-name={name}>{name}</span>
              <span className="sr-only">, en {listOf.format(usedIn.map(placeName))}</span>
            </label>
          ))}
        </fieldset>
        <ul aria-label="Dónde las usé" className="thread-column">
          {placesOf(group).map((place) => (
            <li key={place.id} data-lit={lit.some((link) => link.place === place.id) || undefined}>
              <PlaceLink place={place} onSee={setSeenPlace} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
