import { describe, expect, it } from "vitest";

import { type AlertList, compareNow, differences } from "../check-live/weather-service.ts";

type Feature = AlertList["features"][number];

const NOW = new Date();
/** The time that is `hours` after now. */
const after = (hours: number): string => new Date(NOW.getTime() + hours * 3_600_000).toISOString();

const SENDER = "agency@example.com";

function feature(id: string, properties: Partial<Feature["properties"]> = {}): Feature {
  return {
    properties: {
      id,
      sender: SENDER,
      sent: after(-2),
      status: "Actual",
      messageType: "Alert",
      event: "Gale Warning",
      response: "Avoid",
      expires: after(4),
      references: [],
      parameters: {},
      ...properties,
    },
  };
}

const replaces = (identifier: string) => ({
  sent: after(-1),
  references: [{ sender: SENDER, identifier, sent: after(-2) }],
});

/** The oldest alert of the history, before which nothing is compared. */
const OLDEST = feature("oldest", { sent: after(-9) });
const compare = (active: readonly Feature[], history: readonly Feature[]) =>
  differences({ features: active }, [...history, OLDEST], NOW);

describe("differences", () => {
  it("are none when both have the same alerts in force", () => {
    const [a, b] = [feature("a"), feature("b")];
    expect(compare([a, b], [b, a])).toEqual({ compared: 2, missing: [], extra: [] });
  });

  it("are none for an alert in force that the history lacks", () => {
    const [a, b] = [feature("a"), feature("b")];
    expect(compare([a, b], [a])).toEqual({ compared: 2, missing: [], extra: [] });
  });

  it("are none for an alert of which the history lacks the update", () => {
    const update = feature("b", { messageType: "Update", ...replaces("a") });
    expect(compare([update], [feature("a")])).toEqual({ compared: 1, missing: [], extra: [] });
  });

  it("are the alerts that the agency lists and this library takes for over or replaced", () => {
    const over = feature("a", { parameters: { eventEndingTime: [after(-1)] } });
    const cancel = feature("c", { messageType: "Cancel", ...replaces("b") });
    const { missing, extra } = compare([over, feature("b")], [cancel]);
    expect(missing).toEqual(["a", "b"]);
    expect(extra).toEqual([]);
  });

  it("are the alerts that this library takes for in force and the agency does not list", () => {
    expect(compare([], [feature("a")])).toEqual({ compared: 0, missing: [], extra: ["a"] });
  });

  it("leave out alerts that are older than the history", () => {
    const old = feature("old", { sent: after(-10) });
    expect(compare([old], [])).toEqual({ compared: 0, missing: [], extra: [] });
  });
});

/** A server that gives `reads`, one each time that the list of alerts in force is asked for. */
function serverOf(...reads: readonly { active: Feature[]; history: Feature[] }[]) {
  const asked: string[] = [];
  let read = -1;
  const get = async (url: string): Promise<string> => {
    asked.push(url);
    read += url.endsWith("/active") ? 1 : 0;
    const { active = [], history = [] } = reads[read] ?? {};
    const features = url.endsWith("/active") ? active : [...history, OLDEST];
    return JSON.stringify({ features } satisfies AlertList);
  };
  return { asked, get };
}

describe("compareNow", () => {
  const [a, b] = [feature("a"), feature("b")];
  const same = { active: [a], history: [a] };
  const isExtra = { active: [a], history: [a, b] };

  it("reads once when nothing differs", async () => {
    const { asked, get } = serverOf(same);
    const pauses: string[] = [];
    const result = await compareNow(get, async () => void pauses.push("pause"));
    expect(result).toEqual({ compared: 1, missing: [], extra: [] });
    expect(asked).toHaveLength(2);
    expect(pauses).toEqual([]);
  });

  it("does not report what is gone after a pause, such as an alert replaced meanwhile", async () => {
    const { asked, get } = serverOf(isExtra, same);
    const askedBefore: number[] = [];
    const result = await compareNow(get, async () => void askedBefore.push(asked.length));
    expect(result).toEqual({ compared: 1, missing: [], extra: [] });
    expect(askedBefore).toEqual([2]);
  });

  it("does not report what differs only the second time", async () => {
    const other = { active: [a], history: [a, feature("c")] };
    const { get } = serverOf(isExtra, other);
    expect(await compareNow(get, async () => {})).toMatchObject({ missing: [], extra: [] });
  });

  it("reports what differs both times", async () => {
    const over = feature("over", { parameters: { eventEndingTime: [after(-1)] } });
    const wrong = { active: [a, over], history: [a, b] };
    const { get } = serverOf(wrong, wrong);
    const expected = { compared: 2, missing: ["over"], extra: ["b"] };
    expect(await compareNow(get, async () => {})).toEqual(expected);
  });

  it("asks for pages of another size the second time, since alerts between two can be skipped", async () => {
    const { asked, get } = serverOf(isExtra, isExtra);
    await compareNow(get, async () => {});
    const sizes = asked.flatMap((url) => new URL(url).searchParams.get("limit") ?? []);
    expect(new Set(sizes).size).toBe(2);
  });
});
