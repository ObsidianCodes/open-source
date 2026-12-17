<script setup lang="ts">
// Landing-page demo slot. Mock only: the StackBlitz embed (click to load) comes later, see #26.
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <div class="live-demo">
    <div class="live-demo-bar">
      <span class="live-demo-dots" aria-hidden="true"><span /><span /><span /></span>
      <strong class="live-demo-title">{{ title }}</strong>
      <a class="live-demo-open">Open in StackBlitz ↗</a>
    </div>
    <div class="live-demo-stage">
      <span class="live-demo-label">StackBlitz preview</span>
      <p v-if="description" class="live-demo-description">{{ description }}</p>
      <button type="button" class="live-demo-run" disabled>▶ Run it live</button>
    </div>
  </div>
</template>
