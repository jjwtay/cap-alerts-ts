<script setup lang="ts">
import { agencies, certainties, notices, severities } from "./gallery.ts";
import StyledAreas from "./StyledAreas.vue";
</script>

# Styles

`alertStyle` of [`@cap-alerts-ts/symbols`](/packages/symbols) gives the colors, the edges and the
texts of this page as plain data. A few lines of SVG draw them. Below each area is what the alert
has, and the `label` that says it in words.

## How severe it is

The color tells it, and so does the width of the edge.

<StyledAreas :items="severities" />

`rank` is for the order: draw areas with a higher one on top.

## How certain it is

What is only possible has dashes and a lighter filling.

<StyledAreas :items="certainties" />

## The color of the agency

Some agencies give a color of their own, and it comes first. These alerts are all `Moderate`, with
the `awareness_level` of MeteoAlarm:

<StyledAreas :items="agencies" />

## What is no warning

Tests, exercises, cancellations and all clears are gray and dotted, and say so.
[`alertsInForce`](/packages/lifecycle) leaves them out.

<StyledAreas :items="notices" />
