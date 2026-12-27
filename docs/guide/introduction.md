# Introduction

cap-alerts-ts is a set of TypeScript packages for public alerts, such as weather warnings, in the
Common Alerting Protocol (CAP) 1.2 of OASIS. Agencies all over the world publish theirs in it.

::: warning Not a warning service
Nothing here is official. For safety, use the warnings of the agency itself.
:::

| Package                                           | What it is                                    |
| ------------------------------------------------- | --------------------------------------------- |
| [`@cap-alerts-ts/feed`](/packages/feed)           | Reads the feeds in which agencies list alerts |
| [`@cap-alerts-ts/parser`](/packages/parser)       | Parses and builds alerts                      |
| [`@cap-alerts-ts/lifecycle`](/packages/lifecycle) | Tells which alerts are in force               |
| [`@cap-alerts-ts/geojson`](/packages/geojson)     | Converts the areas of alerts to GeoJSON       |
| [`@cap-alerts-ts/symbols`](/packages/symbols)     | Styles of areas, as plain data                |
| [`@cap-alerts-ts/cap12`](/packages/cap12)         | Types for CAP 1.2                             |

They follow each other: a feed, its alerts, those in force, their areas, and how these look.

## What it does not do

- **Send requests.** Your application gets the feeds and the alerts, and gives their text.
- **Have the shapes of zones.** Many alerts only have codes for their areas.
  [Your application has to have the shapes](/packages/geojson#areas-without-a-shape).
- **Draw a map.** Styles are plain data, for any map library.
- **Check signatures.** A signature is kept, but not checked.

Next: [Getting started](/guide/getting-started).
