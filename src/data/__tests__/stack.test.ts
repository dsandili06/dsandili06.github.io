import { describe, expect, it } from "vitest";
import { STACK_GROUPS } from "@/data/stack";

describe("STACK_GROUPS data integrity", () => {
  it("has unique groups and tools", () => {
    const titles = STACK_GROUPS.map((g) => g.title);
    const tools = STACK_GROUPS.flatMap((g) => g.tools);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(tools).size).toBe(tools.length);
  });
});
