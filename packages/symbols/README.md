# @cap-alerts-ts/symbols

Styles for the areas of alerts of the Common Alerting Protocol (CAP) 1.2, as plain data for any map. It draws nothing itself.

```sh
npm install @cap-alerts-ts/symbols
```

```ts
import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
import { alertStyle } from "@cap-alerts-ts/symbols";

const { features } = alertsToGeoJson(alerts);
features.map(({ properties }) => alertStyle(properties));
// [{
//   color: "#ef6c00",
//   width: 3,
//   dashes: [],
//   fillOpacity: 0.2,
//   text: "Snow",
//   label: "Snow, severe, likely, expected soon",
//   rank: 3,
// }]
```

| Severity   | Color  | Width | Rank |
| ---------- | ------ | ----- | ---- |
| `Extreme`  | Red    | 4     | 4    |
| `Severe`   | Orange | 3     | 3    |
| `Moderate` | Yellow | 2     | 2    |
| `Minor`    | Blue   | 2     | 1    |
| `Unknown`  | Gray   | 2     | 2    |

- **The color of the agency comes first,** where it gives one: MeteoAlarm, Canada, Spain, Brazil, and Trinidad and Tobago. The width and the rank are still those of the severity.
- **Dashes and a lighter filling** are for what is only possible, such as a watch in the United States.
- **What is no warning now is gray and dotted, without a filling,** and its text says so, such as `TEST` over `Snow`: tests, exercises, drafts, messages for systems, cancellations and all clears. [`@cap-alerts-ts/lifecycle`](../lifecycle) leaves them out.
- **`rank` is for the order.** Draw areas with a higher one on top, since areas often overlap.
- **`text` has the event in the language of the alert.** `label` is in English but for that.
- **`colors`** replaces single colors, such as `{ red: "maroon" }`, also where the agency names them. A color that an agency gives as a number, such as `#FFFE00`, stays.

The style has all that an `AreaStyle` of `@avwx-ts/symbols` has, so that one function of a map can draw both.
