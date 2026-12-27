# Getting started

```sh
npm install @cap-alerts-ts/feed @cap-alerts-ts/parser @cap-alerts-ts/lifecycle @cap-alerts-ts/geojson @cap-alerts-ts/symbols @xmlez/adapter-sax
```

This gets the warnings for France from MeteoAlarm, and what a map needs to draw them:

```ts
import { parseFeed } from "@cap-alerts-ts/feed";
import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
import { alertsInForce } from "@cap-alerts-ts/lifecycle";
import { parseAlert } from "@cap-alerts-ts/parser";
import { alertStyle } from "@cap-alerts-ts/symbols";
import { saxAdapter } from "@xmlez/adapter-sax";

const textOf = async (url: string): Promise<string> => (await fetch(url)).text();
const feed = await textOf("https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-france");

// An alert is in the feed itself, or behind a link. Several entries can have the same one.
const { entries } = parseFeed(feed, saxAdapter);
const links = new Set(entries.flatMap(({ alert, link }) => (alert ? [] : (link ?? []))));
const alerts = entries.flatMap(({ alert }) => alert ?? []);
for (const link of links) {
  try {
    alerts.push(parseAlert(await textOf(link), saxAdapter));
  } catch (error) {
    console.warn(link, error); // one document that is no alert must not hide the others
  }
}

const { features } = alertsToGeoJson(alertsInForce(alerts, new Date()), { languages: ["en"] });
for (const { geometry, properties } of features) {
  const { color, label } = alertStyle(properties);
  console.log(label, color, geometry?.type ?? "no shape");
}
```

- **No features** can be right: often nothing is in force.
- **`no shape`** is for areas that the alert only has a code for, as those of MeteoAlarm.
  [Give their shapes](/packages/geojson#areas-without-a-shape), or show these alerts in a list.
- **In a web page,** many agencies do not allow requests from other sites. Send them through a
  server of your own, and use `@xmlez/adapter-domparser`.
- **Ask again** every few minutes. An alert can be updated or canceled at any time.

## Do not lose a warning

- **Give all messages** to `alertsInForce`, also updates and cancellations. It needs them to know
  what an alert has become.
- **Use `onReport`** of each function. It tells what could not be read, or has no shape.
- **Tests look like real alerts.** `alertsInForce` leaves them out. Without it, look at `status`.
