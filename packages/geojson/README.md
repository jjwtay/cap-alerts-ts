# @cap-alerts-ts/geojson

Converts alerts of the Common Alerting Protocol (CAP) 1.2 to GeoJSON: a feature for each area, with what the alert says about it.

```sh
npm install @cap-alerts-ts/geojson @cap-alerts-ts/parser @xmlez/adapter-domparser
```

```ts
import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
import { parseAlert } from "@cap-alerts-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const alerts = documents.map((xml) => parseAlert(xml, domParserAdapter));
const { features } = alertsToGeoJson(alerts, {
  languages: ["fr", "en"],
  shapeOf: ({ kind, code }) => (kind === "UGC" ? zones.get(code) : undefined),
  onReport: ({ path, message }) => console.warn(path, message),
});
features[0]?.properties.severity; // "Severe"
```

- **All alerts are converted,** also tests, cancellations and those that are over. The properties `status`, `msgType` and `expires` tell.
- **Areas are as RFC 7946 wants them:** longitude first, counterclockwise, and split at the antimeridian. A circle is a polygon with 72 sides.
- **The `id`** of a feature has the sender, the identifier and the time of the alert, as other alerts refer to it, and then the place of the area in it.

## Areas without a shape

Many alerts have only codes for their areas: of the 553 alerts in force in the United States on December 27, 2026, 488 did. This package has no shapes. Your application gives them with `shapeOf`, which is asked for each code of such an area. What it gives becomes one geometry.

- **Give the shapes of one kind of codes.** Alerts of the National Weather Service have the same area as `SAME` and as `UGC`.
- **Without a shape the geometry is `null`,** so that the alert is not lost, and `onReport` is told. MapLibre, OpenLayers and others do not draw it: show it in a list.

## Languages

An alert says the same in each of its languages, in an `info` of its own. The features have it once: in the first of `languages` that the alert has, or else in the one that it has first. What is only there in one language stays.
