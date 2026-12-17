<script setup lang="ts">
// Link card for a runnable example (#26). Examples live in
// github.com/ObsidianCodes/ngx-codemirror-examples, one route per example.
// The link opens StackBlitz in a new tab; nothing is embedded here.
import { computed } from 'vue';

const props = defineProps<{
  title: string;
  /** App folder under examples/ in the examples repo. */
  app: 'basics' | 'hover' | 'features';
  /** Route path and file name of the example inside the app. */
  example: string;
}>();

const REPO = 'ObsidianCodes/ngx-codemirror-examples';

const href = computed(() => {
  const params = new URLSearchParams({
    file: `src/app/examples/${props.example}.ts`,
    initialpath: `/${props.example}`,
  });
  return `https://stackblitz.com/github/${REPO}/tree/main/examples/${props.app}?${params}`;
});
</script>

<template>
  <div class="example-card">
    <div class="example-card-text">
      <span class="example-card-label">Runnable example</span>
      <strong class="example-card-title">{{ title }}</strong>
    </div>
    <a class="example-card-link" :href="href" target="_blank" rel="noopener noreferrer">
      Open in StackBlitz <span aria-hidden="true">↗</span>
    </a>
  </div>
</template>
