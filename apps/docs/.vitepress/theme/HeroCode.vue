<script setup lang="ts">
import { data } from './hero-code.data.mts';
</script>

<template>
  <div class="hero-code">
    <div class="hero-code-bar" aria-hidden="true">
      <span /><span /><span />
    </div>
    <div class="hero-code-body vp-doc" v-html="data.html" />
  </div>
</template>
