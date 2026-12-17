<script setup lang="ts">
// Landing-page demo: the playground app from ObsidianCodes/ngx-codemirror-examples, hosted on
// GitHub Pages. A plain lazy iframe: the page never waits for it, and the box has a fixed size.
// Small screens hide the iframe (hidden lazy iframes are not loaded) and keep the link.
defineProps<{ title: string }>();

const DEMO = 'https://obsidiancodes.github.io/ngx-codemirror-examples/';
const SOURCE =
  'https://stackblitz.com/github/ObsidianCodes/ngx-codemirror-examples/tree/main/examples/playground?file=src/app/examples/playground.ts&initialpath=/';
</script>

<template>
  <div class="live-demo">
    <div class="live-demo-bar">
      <span class="live-demo-dots" aria-hidden="true"><span /><span /><span /></span>
      <strong class="live-demo-title">{{ title }}</strong>
      <a class="live-demo-open" :href="SOURCE" target="_blank" rel="noopener noreferrer">
        Open in StackBlitz <span aria-hidden="true">↗</span>
      </a>
    </div>
    <iframe class="live-demo-frame" :src="DEMO" :title="title" loading="lazy" />
  </div>
</template>
