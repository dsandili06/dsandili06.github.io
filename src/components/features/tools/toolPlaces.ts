import { COURSES } from "@/data/courses";
import { INVESTIGATIONS } from "@/data/investigations";
import type { StackGroup } from "@/types";

/** Where a tool was used, and what opens it. */
export type ToolPlace = { id: string; name: string } & (
  | { kind: "writeup" }
  | { kind: "section"; href: string }
  | { kind: "project" }
  | { kind: "course"; cert: string }
);

const SOC_PATH = COURSES.find(({ title }) => title === "SOC L1 Path");

export const TOOL_PLACES: ToolPlace[] = [
  ...INVESTIGATIONS.map(({ slug, title }) => ({
    id: slug,
    name: title,
    kind: "writeup" as const,
  })),
  { id: "scripts", name: "Scripts", kind: "section", href: "#proyectos" },
  { id: "ti-pot", name: "ti-pot", kind: "project" },
  { id: "soc-l1-path", name: "SOC L1 Path", kind: "course", cert: SOC_PATH?.cert ?? "" },
];

/** The places of a group, each near the tools used in it, so the lines cross little. */
export function placesOf({ tools }: StackGroup): ToolPlace[] {
  const height = ({ id }: ToolPlace) => {
    const own = tools.flatMap(({ usedIn }, index) => (usedIn.includes(id) ? [index] : []));
    return own.reduce((sum, index) => sum + index, 0) / own.length;
  };
  return TOOL_PLACES.filter(({ id }) => tools.some(({ usedIn }) => usedIn.includes(id))).sort(
    (a, b) => height(a) - height(b),
  );
}

export const placeName = (id: string) => TOOL_PLACES.find((place) => place.id === id)?.name ?? id;
