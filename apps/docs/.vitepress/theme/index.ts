import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import Example from './Example.vue';
import HeroCode from './HeroCode.vue';
import LiveDemo from './LiveDemo.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'home-hero-image': () => h(HeroCode) }),
  enhanceApp({ app }) {
    app.component('Example', Example);
    app.component('LiveDemo', LiveDemo);
  },
};
