import { describe, expect, expectTypeOf, it } from "vitest";

import type { AlertProperties } from "../../geojson/src/index.js";
import { type AlertArea, alertStyle } from "../src/index.js";

const SNOW = {
  event: "Snow",
  severity: "Severe",
  urgency: "Expected",
  certainty: "Likely",
  status: "Actual",
  msgType: "Update",
} as const;
const [RED, ORANGE, YELLOW, BLUE, GREEN, GRAY] = [
  "#d32f2f",
  "#ef6c00",
  "#e6b800",
  "#1e88e5",
  "#43a047",
  "#757575",
];
const colorWith = (name: string, value: string) =>
  alertStyle({ ...SNOW, severity: "Minor", parameters: { [name]: [value] } }).color;

describe("alertStyle", () => {
  it("gives plain data for an area", () => {
    const style = alertStyle(SNOW);
    expect(style).toEqual({
      color: ORANGE,
      width: 3,
      dashes: [],
      fillOpacity: 0.2,
      text: "Snow",
      label: "Snow, severe, likely, expected soon",
      rank: 3,
    });
    expect(JSON.parse(JSON.stringify(style))).toEqual(style);
  });

  it.each([
    ["Extreme", RED, 4, 4],
    ["Severe", ORANGE, 3, 3],
    ["Moderate", YELLOW, 2, 2],
    ["Minor", BLUE, 2, 1],
    ["Unknown", GRAY, 2, 2],
  ] as const)("shows how severe it is: %s", (severity, color, width, rank) => {
    expect(alertStyle({ ...SNOW, severity })).toMatchObject({ color, width, rank });
  });

  it.each(["Possible", "Unlikely"] as const)("has dashes and is lighter when %s", (certainty) => {
    expect(alertStyle({ ...SNOW, certainty })).toMatchObject({ dashes: [8, 4], fillOpacity: 0.1 });
  });

  it.each(["Observed", "Unknown"] as const)("has no dashes when %s", (certainty) => {
    expect(alertStyle({ ...SNOW, certainty }).dashes).toEqual([]);
  });

  it("says all in the label, also what is not known", () => {
    const unknown = { severity: "Unknown", urgency: "Unknown", certainty: "Unknown" } as const;
    expect(alertStyle({ ...SNOW, ...unknown }).label).toBe("Snow, severity unknown");
    expect(alertStyle({}).label).toBe("Alert, severity unknown");
    expect(alertStyle({ event: "" }).text).toBe("Alert");
    const now = { urgency: "Immediate", certainty: "Observed" } as const;
    expect(alertStyle({ ...SNOW, ...now }).label).toBe("Snow, severe, observed, act now");
  });
});

describe("the color of the agency", () => {
  it.each([
    ["awareness_level", "4; red; Extreme", RED],
    ["awareness_level", "3; orange; Severe", ORANGE],
    ["awareness_level", "2; Yellow; Moderate", YELLOW],
    ["awareness_level", "1; green; Minor", GREEN],
    ["layer:EC-MSC-SMC:1.1:Colour", "yellow", YELLOW],
    ["layer:EC-MSC-SMC:1.1:Colour", "Rouge", RED],
    ["layer:EC-MSC-SMC:1.2:Colour", "jaune", YELLOW],
    ["AEMET-Meteoalerta nivel", "naranja", ORANGE],
    ["AEMET-Meteoalerta nivel", "amarillo", YELLOW],
    ["ColorRisk", "#FFFE00", "#FFFE00"],
  ])("comes before the severity: %s %s", (name, value, color) => {
    expect(colorWith(name, value)).toBe(color);
  });

  it.each([
    ["awareness_level", "9; purple; Odd"],
    ["awareness_level", ""],
    ["ColorRisk", 'red" onload="x'],
    ["ColorRisk", "url(https://w.example)"],
    ["AEMET-Meteoalerta nivel", "constructor"],
    ["Colour", "red"],
  ])("is not used when it is not known: %s %s", (name, value) => {
    expect(colorWith(name, value)).toBe(BLUE);
  });

  it("does not change how wide the edge is, or what lies on top", () => {
    const parameters = { awareness_level: ["2; yellow; Moderate"] };
    expect(alertStyle({ ...SNOW, parameters })).toMatchObject({ color: YELLOW, width: 3, rank: 3 });
  });
});

describe("what is no warning now", () => {
  const parameters = { ColorRisk: ["#FFFE00"] };

  it.each([
    [{ status: "Test" }, "TEST\nSnow", "Test: Snow, severe, likely, expected soon"],
    [{ status: "Exercise" }, "EXERCISE\nSnow", "Exercise: Snow, severe, likely, expected soon"],
    [{ status: "Draft" }, "DRAFT\nSnow", "Draft: Snow, severe, likely, expected soon"],
    [{ status: "System" }, "SYSTEM\nSnow", "System: Snow, severe, likely, expected soon"],
    [{ msgType: "Cancel" }, "CANCELED\nSnow", "Canceled: Snow, severe, likely, expected soon"],
    [
      { responseType: ["AllClear"] },
      "ALL CLEAR\nSnow",
      "All clear: Snow, severe, likely, expected soon",
    ],
    [
      { status: "Test", msgType: "Cancel" },
      "TEST\nSnow",
      "Test: Snow, severe, likely, expected soon",
    ],
  ] as const)("is gray, below the others, and says so: %j", (rest, text, label) => {
    expect(alertStyle({ ...SNOW, ...rest, parameters })).toEqual({
      color: GRAY,
      width: 2,
      dashes: [2, 4],
      fillOpacity: 0,
      text,
      label,
      rank: 0,
    });
  });

  it("is not an all clear with something left to do", () => {
    expect(alertStyle({ ...SNOW, responseType: ["AllClear", "Monitor"] }).rank).toBe(3);
  });
});

it("takes other colors, also for those that the agency names", () => {
  const options = { colors: { red: "maroon" } };
  const parameters = { awareness_level: ["4; red; Extreme"] };
  expect(alertStyle({ severity: "Extreme" }, options).color).toBe("maroon");
  expect(alertStyle({ severity: "Minor", parameters }, options).color).toBe("maroon");
  expect(alertStyle({ severity: "Severe" }, options).color).toBe(ORANGE);
});

it("takes the properties of a feature of @cap-alerts-ts/geojson", () => {
  expectTypeOf<AlertProperties>().toExtend<AlertArea>();
});
