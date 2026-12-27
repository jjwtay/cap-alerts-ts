# @cap-alerts-ts/lifecycle

Tells which alerts of the Common Alerting Protocol (CAP) 1.2 are in force at a time, from updates, cancellations and ends.

```sh
npm install @cap-alerts-ts/lifecycle @cap-alerts-ts/parser @xmlez/adapter-domparser
```

```ts
import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
import { alertsInForce, statesOf } from "@cap-alerts-ts/lifecycle";
import { parseAlert } from "@cap-alerts-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const alerts = documents.map((xml) => parseAlert(xml, domParserAdapter));
alertsToGeoJson(alertsInForce(alerts, new Date()));

// Or what has become of each one:
statesOf(alerts, new Date()); // [{ alert, state: "replaced", by: [update] }, { alert: update, state: "inForce" }]
```

| State         | What it means                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `inForce`     | It counts, also when its event has not begun: see `onset`. Any `info` that is over is left out |
| `replaced`    | A later message in `by` updated or canceled it                                                 |
| `ended`       | Its time is over, or it gives the all clear                                                    |
| `notice`      | It is a cancellation, or an answer to another message, and warns of nothing                    |
| `otherStatus` | It is a test, an exercise, a draft or a message for systems. `statuses` asks for them          |

- **Give all messages,** also updates and cancellations. Without the one that replaces an alert, the alert stays in force until its end.
- **For a time in the past,** give the alerts that were sent by then. A message counts as soon as it is given, since the clocks of some agencies are ahead.

## How it is decided

- **The end** is the `eventEndingTime` that the National Weather Service and others give, or else `expires`. In the United States `expires` is when the next message is due, often hours before the end of the event.
- **An alert without an end** stays in force until it is replaced. Hide such alerts after a time that fits your application, or when they are no longer in the feed.
- **A time without a zone** is the latest one that it can be anywhere, so that no warning ends too early.
- **A message replaces** the alerts in its `references`, and in the `expiredReferences` of the National Weather Service. It never replaces itself, a newer message, or one with another `status`: a test cannot cancel a real alert.

The result is the same as the National Weather Service's own list of alerts in force, which `npm run check:live` compares, but for two things that the agency lists too: tests, and for some minutes the message that an event is canceled.
