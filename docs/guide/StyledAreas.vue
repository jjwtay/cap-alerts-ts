<script setup lang="ts">
import type { Item } from "./gallery.ts";

defineProps<{ items: readonly Item[] }>();
const PATH = "M16 24L88 10L172 34L158 100L40 104Z";
</script>

<template>
  <div class="gallery">
    <figure v-for="{ code, style } in items" :key="code">
      <svg width="188" height="114" viewBox="0 0 188 114" role="img" :aria-label="style.label">
        <path
          :d="PATH"
          :stroke="style.color"
          :stroke-width="style.width"
          :stroke-dasharray="style.dashes.join(' ')"
          :fill="style.color"
          :fill-opacity="style.fillOpacity"
        />
        <text
          v-for="(line, i) in style.text.split('\n')"
          :key="i"
          x="96"
          :y="60 + (i - (style.text.split('\n').length - 1) / 2) * 17"
        >
          {{ line }}
        </text>
      </svg>
      <figcaption>
        <code>{{ code }}</code>
        <span>{{ style.label }}</span>
      </figcaption>
    </figure>
  </div>
</template>

<style scoped>
.gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}
figure {
  width: 210px;
  margin: 0;
  padding: 10px;
  border-radius: 8px;
  /* As a map, also in the dark. */
  background: #f3f4ef;
}
text {
  fill: #2b2d28;
  font-size: 14px;
  font-weight: 600;
  text-anchor: middle;
  dominant-baseline: middle;
}
figcaption {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #44483f;
  font-size: 13px;
  line-height: 1.4;
}
figcaption code {
  color: #2b2d28;
  font-size: 12px;
  font-weight: 600;
}
</style>
