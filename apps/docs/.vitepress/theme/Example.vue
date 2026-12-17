<script setup lang="ts">
// Slot for a runnable example (#26). No embed yet: title + link text only.
defineProps<{ title: string }>();
</script>

<template>
  <div class="example-slot">
    <span class="example-slot-label">StackBlitz example</span>
    <strong class="example-slot-title">{{ title }}</strong>
    <a class="example-slot-link">Open in StackBlitz</a>
  </div>
</template>
