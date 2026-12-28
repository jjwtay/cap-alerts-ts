---
layout: home

hero:
  name: cap-alerts-ts
  text: Public alerts for TypeScript
  tagline: Read warnings in the Common Alerting Protocol, find out which are in force, and put them on a map.
  image:
    src: /logo.svg
    alt: The logo of cap-alerts-ts, a letter C around an exclamation mark
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: See the styles
      link: /guide/styles
    - theme: alt
      text: View on GitHub
      link: https://github.com/jjwtay/cap-alerts-ts

features:
  - title: Parse
    details: Alerts of CAP 1.2 as typed objects. A warning is not lost for a small mistake in it, and every mistake is reported.
    link: /packages/parser
    linkText: "@cap-alerts-ts/parser"
  - title: Feeds
    details: The Atom and RSS feeds in which agencies list their alerts.
    link: /packages/feed
    linkText: "@cap-alerts-ts/feed"
  - title: In force, or not
    details: Updates, cancellations and ends are worked out, so that nobody sees a warning that is over.
    link: /packages/lifecycle
    linkText: "@cap-alerts-ts/lifecycle"
  - title: GeoJSON
    details: A feature for each area, also for circles, and for codes when you have their shapes.
    link: /packages/geojson
    linkText: "@cap-alerts-ts/geojson"
  - title: Styles
    details: The color, the edge and the order of each area, as plain data for any map. The color of the agency comes first.
    link: /packages/symbols
    linkText: "@cap-alerts-ts/symbols"
---
