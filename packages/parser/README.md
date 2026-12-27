# @cap-alerts-ts/parser

Parses and builds alerts of the Common Alerting Protocol (CAP) 1.2, typed by [`@cap-alerts-ts/cap12`](../cap12).

```sh
npm install @cap-alerts-ts/parser @xmlez/adapter-domparser
```

The adapter parses the XML: `@xmlez/adapter-domparser` in browsers, or `@xmlez/adapter-sax` and `@xmlez/adapter-fast-xml-parser` anywhere.

```ts
import { buildAlert, parseAlert } from "@cap-alerts-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const alert = parseAlert(xml, domParserAdapter, {
  onReport: ({ path, message }) => console.warn(path, message),
});
alert.status; // "Actual"
alert.info?.map(({ event, severity }) => `${event}: ${severity}`); // ["Snow: Severe"]

buildAlert(alert, domParserAdapter); // XML again
```

- **Look at `status`.** Tests and exercises are in the same feeds as real alerts.
- **Times are texts,** as the alert has them. `new Date(text)` reads them, also the `-00:00` that CAP has for UTC.
- **An empty element is an empty text,** such as an `onset` of `""`.
- **A signature is kept in `content`,** and not checked. It does not fit an alert that was written again.

## A warning is not lost for a small mistake

| In the alert                                                         | What is read                                       |
| -------------------------------------------------------------------- | -------------------------------------------------- |
| A value with other capitals or spaces, such as `severe`              | The one that is meant: `Severe`                    |
| An urgency, severity or certainty that is missing, or not one of CAP | `Unknown`, which CAP has for this                  |
| The certainty `Very Likely` of CAP 1.0                               | `Likely`, as the standard wants                    |
| No `event`, or no `areaDesc`                                         | An empty text                                      |
| Elements in another order                                            | The same as in the right one                       |
| Another category, or an element that CAP does not have               | It is left out                                     |
| A `status`, `msgType` or `scope` that is not one of CAP              | Nothing: it throws, since a guess could be harmful |

`onReport` is told of all but the order. With `errors: "throw"`, the first mistake throws instead.

A document that is no alert of CAP 1.2 throws a `NotCap12Error`.
