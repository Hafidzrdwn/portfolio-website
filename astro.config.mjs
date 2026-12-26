// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vue from '@astrojs/vue';
import icon from 'astro-icon';
import { csp } from './scripts/csp.js';

const google = { provider: fontProviders.google(), optimizedFallbacks: false };

export default defineConfig({
  site: 'https://hafidzrdwn.dev',
  prefetch: true,
  build: { inlineStylesheets: 'always' },
  server: { host: true },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'id'],
  },
  fonts: [
    { ...google, name: 'Geist', cssVariable: '--font-geist', weights: ['600 700'], styles: ['normal'], fallbacks: ['Arial', 'sans-serif'] },
    { ...google, name: 'Inter', cssVariable: '--font-inter', weights: ['400 700'], styles: ['normal'], fallbacks: ['Arial', 'sans-serif'] },
    { ...google, name: 'JetBrains Mono', cssVariable: '--font-jetbrains', weights: ['400 700'], styles: ['normal'], fallbacks: ['monospace'] },
    { ...google, name: 'Caveat', cssVariable: '--font-caveat', weights: [400], styles: ['normal'], fallbacks: ['cursive'] },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [vue(), icon(), csp()],
});
