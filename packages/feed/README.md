# @cap-alerts-ts/feed

Reads the feeds in which agencies list their alerts of the Common Alerting Protocol (CAP) 1.2, as Atom or RSS 2.0.

```sh
npm install @cap-alerts-ts/feed @cap-alerts-ts/parser @xmlez/adapter-domparser
```

```ts
import { parseFeed } from "@cap-alerts-ts/feed";
import { parseAlert } from "@cap-alerts-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const { entries } = parseFeed(xml, domParserAdapter);
entries[0]; // { id: "urn:1", title: "Snow", updated: "2026-01-01T06:00:00Z", link: "https://…" }

// The alerts that are in the feed itself:
const inside = entries.flatMap(({ alert }) => alert ?? []);

// The links to the others, each once:
const links = new Set(entries.flatMap(({ alert, link }) => (alert ? [] : (link ?? []))));
```

This package gets nothing from the network: your application gets the feed and the links, and gives each document to `parseAlert`. Many agencies do not allow browsers to get theirs from another site, so a server of yours may have to.

- **Several entries can have the same link.** MeteoAlarm has one for each area of an alert, up to 42 for one.
- **Use `alert` when it is there.** The Global Disaster Alert and Coordination System (GDACS) has whole alerts in its feed, and its links lead to a web page.
- **A link does not always lead to an alert.** Some agencies have a placeholder when nothing is in force. `parseAlert` then throws a `NotCap12Error`: catch it for each document, so that the others are not lost.
- **Look at `updated` before you skip a link that you know.** Some agencies write each new alert to the same address.
- **The times of the alert itself are not here.** Some feeds have an `expires` for each entry, but in the United States that is not the end of the event. Get the alert, and [`@cap-alerts-ts/lifecycle`](../lifecycle) tells whether it is in force.
- **No entries** is what most agencies have when nothing is in force.

`onReport` is told of an entry without a link or an alert, and of what is wrong in an alert. A document that is no feed throws a `NotAFeedError`.
