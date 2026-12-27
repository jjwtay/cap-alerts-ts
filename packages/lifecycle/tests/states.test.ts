import type { Alert } from "@cap-alerts-ts/cap12";
import { describe, expect, expectTypeOf, it } from "vitest";

import { alertsInForce, type AlertState, statesOf } from "../src/index.js";
import { about, alertWith, infoWith } from "./helpers/alerts.js";

const NOON = new Date("2026-01-01T12:00:00Z");
const EVENING = new Date("2026-01-01T18:00:00Z");
const namesInForce = (alerts: readonly Alert[], at = NOON) =>
  alertsInForce(alerts, at).map(({ identifier }) => identifier);
const statesAtNoon = (...alerts: readonly Alert[]) =>
  statesOf(alerts, NOON).map(({ state }) => state);

const endsAt = (value: string) =>
  alertWith("a", {
    info: [infoWith({ parameter: [{ valueName: "eventEndingTime", value }] })],
  });

describe("the end of an alert", () => {
  it("is when it expires", () => {
    const alert = alertWith("a");
    expect(alertsInForce([alert], NOON)).toEqual([alert]);
    expect(alertsInForce([alert], EVENING)).toEqual([]);
    expect(statesOf([alert], EVENING)).toEqual([{ alert, state: "ended" }]);
  });

  it("is that of the event where the agency gives it, be it later or earlier", () => {
    expect(namesInForce([endsAt("2026-01-02T00:00:00+00:00")], EVENING)).toEqual(["a"]);
    expect(namesInForce([endsAt("2026-01-01T11:00:00+00:00")])).toEqual([]);
    expect(namesInForce([endsAt("soon")])).toEqual(["a"]);
    expect(namesInForce([endsAt("soon")], EVENING)).toEqual([]);
  });

  it.each(["", "tonight"])("is not known when it expires %j, so it stays", (expires) => {
    expect(namesInForce([alertWith("a", { info: [infoWith({ expires })] })])).toEqual(["a"]);
  });

  it("is the latest that a time without a zone can be", () => {
    const alert = alertWith("a", { info: [infoWith({ expires: "2026-01-01T06:00:00" })] });
    expect(namesInForce([alert], new Date("2026-01-01T17:59:00Z"))).toEqual(["a"]);
    expect(namesInForce([alert], EVENING)).toEqual([]);
  });

  it("is an all clear, which often has no time", () => {
    const { expires: _, ...clear } = infoWith({ responseType: ["AllClear"] });
    expect(statesAtNoon(alertWith("a", { info: [clear] }))).toEqual(["ended"]);
    const both = infoWith({ responseType: ["AllClear", "Monitor"] });
    expect(statesAtNoon(alertWith("a", { info: [both] }))).toEqual(["inForce"]);
  });

  it("can be another one for each information: only those that are not over are given", () => {
    const over = infoWith({ event: "Wind", expires: "2026-01-01T09:00:00+00:00" });
    const alert = alertWith("a", { info: [over, infoWith()] });
    expect(alertsInForce([alert], NOON)).toEqual([{ ...alert, info: [infoWith()] }]);
  });

  it("does not matter to what has not begun, or says nothing", () => {
    const later = infoWith({
      onset: "2026-01-01T15:00:00+00:00",
      effective: "2026-01-01T14:00:00Z",
    });
    const { info: _, ...silent } = alertWith("b");
    expect(namesInForce([alertWith("a", { info: [later] }), silent])).toEqual(["a", "b"]);
  });
});

describe("an alert that a later message is about", () => {
  it("is replaced by an update, in any order", () => {
    const [old, update] = [alertWith("a"), about("a")];
    expect(statesOf([old, update], NOON)).toEqual([
      { alert: old, state: "replaced", by: [update] },
      { alert: update, state: "inForce" },
    ]);
    expect(namesInForce([update, old])).toEqual(["later"]);
  });

  it("is replaced by a cancellation, which is not a warning itself", () => {
    const [old, cancel] = [alertWith("a"), about("a", { msgType: "Cancel" })];
    expect(statesOf([old, cancel], NOON)).toEqual([
      { alert: old, state: "replaced", by: [cancel] },
      { alert: cancel, state: "notice" },
    ]);
  });

  it("stays replaced when the update is over", () => {
    const over = [infoWith({ expires: "2026-01-01T09:00:00+00:00" })];
    expect(statesAtNoon(alertWith("a"), about("a", { info: over }))).toEqual(["replaced", "ended"]);
  });

  it("gives all that replace it, the oldest first", () => {
    const newest = about("a", { identifier: "newest", sent: "2026-01-01T09:00:00+00:00" });
    const [state] = statesOf([alertWith("a"), newest, about("a")], NOON);
    expect(state).toMatchObject({ by: [{ identifier: "later" }, { identifier: "newest" }] });
  });

  it("is found among several, with other spaces, and when its time is written otherwise", () => {
    const references = "\n w@example.com,a,2026-01-01T07:00:00+01:00\n\tw@example.com,b,x ";
    expect(namesInForce([alertWith("a"), alertWith("b"), about("", { references })])).toEqual([
      "later",
    ]);
  });

  it("is found by the references that the National Weather Service gives apart", () => {
    const value = "w@example.com,a,2026-01-01T06:00:00+00:00";
    const info = [infoWith({ parameter: [{ valueName: "expiredReferences", value }] })];
    expect(
      namesInForce([alertWith("a"), alertWith("b", { sent: "2026-01-01T07:00:00Z", info })]),
    ).toEqual(["b"]);
  });

  it.each(["Ack", "Error", "Alert"] as const)("is not replaced by an %s", (msgType) => {
    expect(namesInForce([alertWith("a"), about("a", { msgType })])).toContain("a");
  });

  it("is not replaced by a test, or by one with another sender in its reference", () => {
    expect(namesInForce([alertWith("a"), about("a", { status: "Test" })])).toEqual(["a"]);
    expect(namesInForce([alertWith("a", { sender: "other" }), about("a")])).toEqual(["a", "later"]);
  });

  it("is not replaced by itself, or by an older message", () => {
    const self = about("later", { references: "w@example.com,later,2026-01-01T08:00:00+00:00" });
    expect(namesInForce([self])).toEqual(["later"]);
    expect(namesInForce([self, { ...self }])).toEqual(["later", "later"]);
    expect(namesInForce([alertWith("a", { sent: "2026-01-01T10:00:00Z" }), about("a")])).toEqual([
      "a",
      "later",
    ]);
  });

  it("can have the same identifier as what replaces it", () => {
    const [old, update] = [alertWith("a"), about("a", { identifier: "a" })];
    expect(alertsInForce([old, update], NOON)).toEqual([update]);
  });
});

describe("alerts that are not real", () => {
  const test = alertWith("a", { status: "Test" });

  it("are left out, unless they are asked for", () => {
    expect(statesAtNoon(test)).toEqual(["otherStatus"]);
    expect(alertsInForce([test], NOON, { statuses: ["Actual", "Test"] })).toEqual([test]);
    expect(alertsInForce([alertWith("b")], NOON, { statuses: ["Test"] })).toEqual([]);
  });

  it("are replaced by messages that are not real either", () => {
    const update = about("a", { status: "Test" });
    expect(alertsInForce([test, update], NOON, { statuses: ["Test"] })).toEqual([update]);
  });
});

describe("statesOf", () => {
  it("refuses a time that is none, at which nothing would end", () => {
    expect(() => statesOf([], new Date("x"))).toThrow(RangeError);
  });

  it("has what replaced an alert only where there is something", () => {
    expectTypeOf<Extract<AlertState, { state: "replaced" }>["by"]>().toEqualTypeOf<
      readonly Alert[]
    >();
    expectTypeOf<Extract<AlertState, { state: "inForce" }>>().not.toHaveProperty("by");
    expectTypeOf(alertsInForce).returns.toEqualTypeOf<readonly Alert[]>();
  });
});
