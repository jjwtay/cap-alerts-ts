import { describe, expect, it } from "vitest";

import { selectTargets, TARGETS } from "../generate/targets.ts";

describe("selectTargets", () => {
  it("gives all targets when none is named", () => {
    expect(selectTargets([])).toBe(TARGETS);
  });

  it("gives the named targets", () => {
    expect(selectTargets(["cap12"]).map(({ name }) => name)).toEqual(["cap12"]);
  });

  it("rejects a name that no target has", () => {
    expect(() => selectTargets(["notam"])).toThrow(/Unknown target "notam": expected one of cap12/);
  });
});
