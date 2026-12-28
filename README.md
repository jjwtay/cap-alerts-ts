<h1 align="center">
  <!-- One image with its own background: GitHub picks <picture> sources by the
       color scheme of the system, which can differ from the GitHub theme. -->
  <img src="docs/public/logo-banner.svg" alt="cap-alerts-ts" height="120">
</h1>

Typed libraries for public alerts in the Common Alerting Protocol (CAP) 1.2, such as weather warnings: parsing, lists of alerts, which of them are in force, and their areas as GeoJSON. A sibling of [wfs-ts](https://github.com/jjwtay/wfs-ts) and [avwx-ts](https://github.com/jjwtay/avwx-ts).

The [documentation](https://jjwtay.github.io/cap-alerts-ts/) has guides, a gallery of the styles and the API reference. The [plan](PLAN.md) has the scope and what comes next.

| Package                                          | What it is                                    |
| ------------------------------------------------ | --------------------------------------------- |
| [`@cap-alerts-ts/parser`](packages/parser)       | Parses and builds alerts                      |
| [`@cap-alerts-ts/feed`](packages/feed)           | Reads the feeds in which agencies list alerts |
| [`@cap-alerts-ts/geojson`](packages/geojson)     | Converts the areas of alerts to GeoJSON       |
| [`@cap-alerts-ts/lifecycle`](packages/lifecycle) | Tells which alerts are in force               |
| [`@cap-alerts-ts/symbols`](packages/symbols)     | Styles of areas, as plain data for any map    |
| [`@cap-alerts-ts/cap12`](packages/cap12)         | Types for CAP 1.2                             |

```ts
const alerts = documents.map((xml) => parseAlert(xml, domParserAdapter));
const { features } = alertsToGeoJson(alertsInForce(alerts, new Date()), { languages: ["en"] });
const styles = features.map(({ properties }) => alertStyle(properties));
```

## Development

Needs Node.js 24.

```sh
npm install
npm run generate    # types from the schema, then the parser from the types
npm run check       # generated code, formatting, lint, types, tests, build and documentation
npm run check:live  # reads alerts that are in force now, and compares which they are
```

[AGENTS.md](AGENTS.md) has the conventions. Releases are versioned with [changesets](https://github.com/changesets/changesets).

## License

[MIT](LICENSE). The schema in `schemas/` is of OASIS and keeps its [notice](schemas/README.md).
