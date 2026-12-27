import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { describe, expect, expectTypeOf, it } from "vitest";

import { type AlertProperties, alertsToGeoJson, type ToGeoJsonOptions } from "../src/index.js";
import { alertWith, infoWith, RING, SQUARE } from "./helpers/alerts.js";

const AREA = { areaDesc: "Hills", polygon: [SQUARE] };

describe("alertsToGeoJson", () => {
  it("gives a feature for each area, with what the alert says", () => {
    const alert = alertWith(
      infoWith(
        [
          {
            ...AREA,
            altitude: 984.25,
            ceiling: 8203,
            geocode: [
              { valueName: "UGC", value: "A" },
              { valueName: "UGC", value: "B" },
            ],
          },
        ],
        {
          language: "en-GB",
          responseType: ["Prepare"],
          onset: "T1",
          expires: "T2",
          headline: "Snow soon",
          parameter: [
            { valueName: "level", value: "2" },
            { valueName: "level", value: "3" },
          ],
          eventCode: [{ valueName: "NWS", value: "WSW" }],
        },
      ),
    );
    const collection = alertsToGeoJson([alert]);
    expectTypeOf(collection).toEqualTypeOf<
      FeatureCollection<Polygon | MultiPolygon | null, AlertProperties>
    >();
    expect(collection).toEqual({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          id: "w@example.com,a.1,2026-01-01T00:00:00-00:00#0.0",
          geometry: { type: "Polygon", coordinates: [RING] },
          properties: {
            identifier: "a.1",
            sender: "w@example.com",
            sent: "2026-01-01T00:00:00-00:00",
            status: "Actual",
            msgType: "Alert",
            scope: "Public",
            language: "en-GB",
            category: ["Met"],
            event: "Snow",
            responseType: ["Prepare"],
            urgency: "Expected",
            severity: "Severe",
            certainty: "Likely",
            onset: "T1",
            expires: "T2",
            headline: "Snow soon",
            areaDesc: "Hills",
            altitudeFtMsl: 984.25,
            ceilingFtMsl: 8203,
            geocodes: { UGC: ["A", "B"] },
            parameters: { level: ["2", "3"] },
            eventCodes: { NWS: ["WSW"] },
          },
        },
      ],
    });
  });

  it("gives none for an alert without information, as a cancellation can be", () => {
    const { info: _, ...cancel } = alertWith();
    const reports: unknown[] = [];
    const options: ToGeoJsonOptions = { onReport: (report) => reports.push(report) };
    expect(alertsToGeoJson([cancel], options).features).toEqual([]);
    expect(reports).toEqual([]);
  });

  it("gives one without a geometry when no area is named", () => {
    const { area: _, ...info } = infoWith([]);
    const [feature, ...others] = alertsToGeoJson([alertWith(info)]).features;
    expect(feature).toMatchObject({ geometry: null, properties: { event: "Snow" } });
    expect(feature?.properties).not.toHaveProperty("areaDesc");
    expect(others).toEqual([]);
  });

  it("takes names of codes that objects have already", () => {
    const parameter = [
      { valueName: "__proto__", value: "a" },
      { valueName: "toString", value: "b" },
    ];
    const [feature] = alertsToGeoJson([alertWith(infoWith([AREA], { parameter }))]).features;
    expect(Object.entries(feature?.properties.parameters ?? {})).toEqual([
      ["__proto__", ["a"]],
      ["toString", ["b"]],
    ]);
  });
});

const inLanguage = (language: string | undefined, areaDesc: string, rest = {}) =>
  infoWith([{ ...AREA, areaDesc }], { ...(language && { language }), ...rest });
const said = (features: readonly { readonly properties: AlertProperties }[]) =>
  features.map(({ properties }) => properties.areaDesc);

describe("the languages of an alert", () => {
  const both = alertWith(inLanguage("de-DE", "Berge"), inLanguage("en-GB", "Hills"));

  it("are not a feature each: the first is taken, or the one that is wanted most", () => {
    expect(said(alertsToGeoJson([both]).features)).toEqual(["Berge"]);
    expect(said(alertsToGeoJson([both], { languages: ["fr", "EN"] }).features)).toEqual(["Hills"]);
    expect(said(alertsToGeoJson([both], { languages: ["en-US"] }).features)).toEqual(["Hills"]);
    expect(said(alertsToGeoJson([both], { languages: ["fr"] }).features)).toEqual(["Berge"]);
  });

  it("prefer the exact one", () => {
    const alert = alertWith(inLanguage("en-GB", "Hills"), inLanguage("en-US", "Mountains"));
    expect(said(alertsToGeoJson([alert], { languages: ["en-US"] }).features)).toEqual([
      "Mountains",
    ]);
  });

  it("are English of the United States when none is named", () => {
    const alert = alertWith(inLanguage("es", "Colinas"), inLanguage(undefined, "Hills"));
    const { features } = alertsToGeoJson([alert], { languages: ["en"] });
    expect(said(features)).toEqual(["Hills"]);
    expect(features[0]?.properties.language).toBe("en-US");
  });

  it("do not hide information that is only there in another one", () => {
    const alert = alertWith(
      inLanguage("de", "Berge"),
      inLanguage("en", "Hills"),
      inLanguage("de", "Tal", { severity: "Minor" }),
    );
    expect(said(alertsToGeoJson([alert], { languages: ["en"] }).features)).toEqual([
      "Hills",
      "Tal",
    ]);
  });

  it("keep what is said twice in one of them", () => {
    const alert = alertWith(
      inLanguage("en", "Hills"),
      inLanguage("en", "Hills", { event: "Wind" }),
    );
    expect(alertsToGeoJson([alert]).features).toHaveLength(2);
  });
});
