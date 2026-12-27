# Plan

Typed CAP for TypeScript. Started from the [roadmap of wms-ts](https://github.com/jjwtay/wms-ts/blob/main/ROADMAP.md) on December 27, 2026. The open decisions are at the end.

## Scope

Supporting libraries for an application that comes later: what an alert says, which alerts are in force, where they are, and how to draw their areas.

- **CAP 1.2.** Older versions are not planned: every alert that was looked at has 1.2.
- **No fetching and no map libraries.** An application gets the documents, and draws the areas.
- **No shapes of areas.** Many alerts only have a code for their area. The shapes belong to the agencies, are large and change, so the application gives a function that looks them up.
- **Signatures are kept, and not checked.**

## Packages

The npm scope is `@cap-alerts-ts`.

| Package                    | What it is                                                               | Source         |
| -------------------------- | ------------------------------------------------------------------------ | -------------- |
| `@cap-alerts-ts/cap12`     | Types for CAP 1.2                                                        | Generated      |
| `@cap-alerts-ts/parser`    | Parses and builds alerts                                                 | Generated core |
| `@cap-alerts-ts/geojson`   | Areas as features: polygons, circles, and codes through a lookup         | Hand-written   |
| `@cap-alerts-ts/feed`      | Lists of alerts, as Atom and RSS: links, or whole alerts                 | Hand-written   |
| `@cap-alerts-ts/lifecycle` | Which alerts are in force at a time, from updates, cancellations, expiry | Hand-written   |
| `@cap-alerts-ts/symbols`   | Styles of areas by severity and certainty, as plain data                 | Hand-written   |

## What there is already

Looked at on December 27, 2026.

| Library                  | What it has                                | What is different here                                                                                                                       |
| ------------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `@dec112/cap-ts` 0.3.3   | Reads and writes CAP 1.2, and has builders | It failed on 24 of 140 real alerts: all that write a prefix, as `<cap:alert>`. A value it does not know throws. No feeds, areas or lifecycle |
| `@opengeoweb/cap` 21.4.1 | Components of React that show warnings     | An application on OpenLayers, React and Redux. It takes alerts that a server has made ready                                                  |

## What was measured

On December 27, 2026. The register of the WMO has 140 official sources of alerts. 53 of their feeds answered with alerts in them, and up to 3 of each were taken: **140 alerts from 50 sources.**

### Generating

`xmlez` 0.19 generates the types (104 lines) and a parser (53 kB) without a warning. **It read all 140 alerts, with nothing left out.** 131 of them are valid. The other 9, from Estonia, Ireland and Sweden, have elements in another order, which the parser does not mind.

### Alerts

- **Areas:** of the 50 sources, 29 have polygons, 22 have areas with only a code, and 1 has circles. A polygon had up to 3,957 points.
- **Codes are of many kinds:** `EMMA_ID` from 18 sources, and `NUTS3`, `SAME`, `UGC` and more.
- **In the United States, 488 of 553 alerts in force had no shape,** only codes and links to zones.
- **Languages:** 30 sources have one `info` for each language in an alert. So an alert must not become a feature for each `info`, or it is drawn twice.
- **Updates are half of it:** of the 553, 275 were updates, which name the alerts that they replace. Of the 140, 6 were cancellations. All references had the three parts that the standard wants.
- **`expires` is not the end of the event.** It is when the message is out of date. The National Weather Service gives the end apart, for 508 of the 553. Two sources have alerts without `expires`.
- **Tests are in the same feeds:** 5 of the 140 have the status `Test`. They must never be shown as real ones.
- **Colors:** 25 sources, most of them of MeteoAlarm, give their own level, such as `2; yellow; Moderate`. In the sample yellow was always `Moderate`, and orange `Severe`.

### Feeds

- **Atom and RSS are both common:** 32 and 21 of the 53.
- **What an entry has differs:** the National Weather Service and MeteoAlarm write elements of CAP in it, and GDACS whole alerts. MeteoAlarm writes `message_type` for `msgType`, and has one entry for each area.
- **Elements in them have no fixed namespace:** `valueName` in a `cap:geocode` is one of Atom.

### Reading and converting

- **All 140 alerts are read with nothing reported,** are the same after writing them, and have one language in GeoJSON: 326 areas, of which 200 have no shape. With the 193 alerts of GDACS it takes a third of a second.
- **The generated parser alone would lose a warning for one wrong word:** it leaves out an `info` whose severity is not one of CAP. None of the sample had this. So small mistakes are mended before, and reported.
- **In all 85 alerts with several languages,** each of them says the same with the same areas. That is how they are matched.
- **GDACS writes several polygons in one,** with brackets in the numbers, in 115 of 1,421 areas. Where one ends cannot be told, so these are reported and have no shape.
- **Bundle size,** gzipped: 6 kB for `parser`, and 2.5 kB for `geojson`.

### In force

Measured with the 5,993 newest alerts of the National Weather Service, of three days, against the 552 that it listed as in force at that moment:

- **The result is the same list,** in any order of the alerts. Only the one test in the list is left out, as it should be. Later the list also had two all clears, "The High Surf Advisory has been cancelled", which it has until they expire some minutes later. Those are left out too. It takes a tenth of a second.
- **With `expires` as the end, 97 alerts in force would be missing.** The end of the event is in the parameter `eventEndingTime`. The agency of Czechia has it too.
- **With `references` alone, 45 alerts would be too many.** Those that had expired when the next message came are in the parameter `expiredReferences`.
- **The all clears of Macao have a reference to themselves,** and no end. So no message replaces itself, and an all clear is over.
- **The three alerts of Hong Kong in the sample have no end.** They are in force until they are replaced.
- **Bundle size,** gzipped: 0.9 kB.

### Reading feeds

- **81 feeds of the register and that of GDACS are read,** with 5,688 entries. 28 have none, since nothing is in force there. Each link is the same as with another reader. The other two answers were a web page and an empty document.
- **The 5,495 entries of the register lead to 4,732 alerts,** since MeteoAlarm has an entry for each area.
- **The first link of 49 of 54 feeds led to an alert.** Guyana and Jamaica have a placeholder that leads to the feed itself, GDACS a web page, and two servers did not answer.
- **Bundle size,** gzipped: 6.8 kB with `parser`, which it needs for alerts in a feed.

### Styles

- **`Possible` is what the National Weather Service gives to watches,** and only to those. So areas that are only possible have dashes.
- **The urgency is only in the label.** Agencies do not mean the same by it: most warnings of MeteoAlarm are `Future`, and those of the United States `Expected`.
- **Agencies give their color in four ways:** the level of MeteoAlarm, a color such as `#FFFE00` in Brazil and in Trinidad and Tobago, and words in Canada and Spain.
- **Cancellations keep the color of the warning,** and Botswana has a test of an extreme alert. So what is no warning is gray, whatever its color or severity.
- **Bundle size,** gzipped: 1 kB.

## Order

1. **Alerts and areas, 0.1.0** (done, not released)**:** `cap12`, `parser` and `geojson`. Coordinates are latitude first in CAP; circles have a radius in kilometers and become polygons.
   - Done when alerts of real sources are read with nothing left out and written back the same, and each area is a feature or is reported as one without a shape.
2. **In force, 0.2.0** (done, not released)**:** `lifecycle`. It takes alerts in any order and a time, and gives those in force, with what replaced or ended the others.
   - Done when it agrees with the list of alerts in force of the National Weather Service.
3. **Feeds, 0.3.0** (done, not released)**:** `feed`.
   - Done when the feeds of the sample are read, with the link or the alert of each entry.
4. **Styles, 0.4.0** (done, not released)**:** `symbols`, in the same shape as the `AreaStyle` of `@avwx-ts/symbols`, so that a map needs one function for both.

Nothing is released until all of the new libraries are done.

## Decisions

Made on December 27, 2026:

- **The schema of OASIS can be kept here,** unmodified and with its notice, which allows copies.
- **Fixtures are written by hand,** or are of a source whose license allows it: the National Weather Service is in the public domain, and MeteoAlarm has terms like CC BY 4.0 with more conditions, so it is not used.

- **A feature has the first language that the application wants,** or else the first of the alert.
- **`lifecycle` leaves out tests, exercises and drafts,** unless they are asked for. `geojson` converts what it is given.
- **Areas are yellow, orange and red by severity,** with the color of the agency when it gives one, and an option for others.
