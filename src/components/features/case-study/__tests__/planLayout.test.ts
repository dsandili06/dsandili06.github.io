import { describe, expect, it } from "vitest";
import {
  arrivalHops,
  curveBetween,
  hopSeconds,
  isFlowLit,
  PLAN_FLOWS,
  PLAN_PLACES,
  pointOnCurve,
  sharedStart,
} from "@/components/features/case-study/planLayout";
import { TI_POT } from "@/data/tiPot";

const { findings, pieces } = TI_POT.plan;

describe("planLayout", () => {
  it("has a place for every piece and only for them", () => {
    const ids = ["internet", ...pieces.map((piece) => piece.id)];
    expect(Object.keys(PLAN_PLACES).sort()).toEqual([...ids].sort());
  });

  it("only moves traffic between pieces that exist", () => {
    for (const { from, to } of PLAN_FLOWS) {
      expect(PLAN_PLACES).toHaveProperty(from);
      expect(PLAN_PLACES).toHaveProperty(to);
    }
  });

  it("takes every real attack to the detection without gaps", () => {
    for (const { path } of findings) {
      const lit = PLAN_FLOWS.filter((flow) => isFlowLit(flow, path));
      const reached = new Set([path[0]]);
      for (const { from, to } of lit) if (reached.has(from)) reached.add(to);
      expect([...reached].sort()).toEqual([...path].sort());
      expect(reached).toContain("deteccion");
    }
  });

  it("reaches each piece of an attack after everything that feeds it", () => {
    for (const { path } of [...findings, ...pieces]) {
      const hops = arrivalHops(path);
      for (const flow of PLAN_FLOWS.filter((item) => isFlowLit(item, path))) {
        expect(hops[flow.to]).toBeGreaterThan(hops[flow.from]);
      }
    }
    expect(arrivalHops(["internet", "anti-deteccion", "http", "cebos", "deteccion"])).toEqual({
      internet: 0,
      "anti-deteccion": 1,
      http: 2,
      cebos: 3,
      deteccion: 4,
    });
  });

  it("keeps lit only the start that two attacks share", () => {
    const before = ["internet", "anti-deteccion", "docker", "deteccion", "bloqueo"];
    const path = ["internet", "anti-deteccion", "ssh-telnet", "deteccion", "bloqueo"];
    expect(sharedStart(path, before)).toEqual(["internet", "anti-deteccion"]);
    expect(sharedStart(path, path)).toEqual(path);
    expect(sharedStart(path, [])).toEqual([]);
  });

  it("makes the whole trip in about a second", () => {
    for (const { path } of [...findings, ...pieces]) {
      const hops = arrivalHops(path);
      const seconds = hopSeconds(hops) * Math.max(...Object.values(hops));
      expect(seconds).toBeLessThanOrEqual(1.11);
    }
  });

  it("keeps the baits out of Redis and Docker", () => {
    const sources = PLAN_FLOWS.filter((flow) => flow.to === "cebos").map((flow) => flow.from);
    expect(sources).toEqual(["ssh-telnet", "http"]);
  });

  it("joins the edges that face each other", () => {
    const from = { left: 0, top: 0, width: 10, height: 20 };
    const to = { left: 110, top: 100, width: 10, height: 20 };
    const side = curveBetween(from, to, "h");
    expect(pointOnCurve(side, 0)).toEqual({ x: 10, y: 10 });
    expect(pointOnCurve(side, 1)).toEqual({ x: 110, y: 110 });
    const down = curveBetween(from, to, "v");
    expect(pointOnCurve(down, 0)).toEqual({ x: 5, y: 20 });
    expect(pointOnCurve(down, 1)).toEqual({ x: 115, y: 100 });
  });
});
