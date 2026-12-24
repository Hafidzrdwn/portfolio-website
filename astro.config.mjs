// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vue from '@astrojs/vue';
import icon from 'astro-icon';
import { csp } from './scripts/csp.js';

const google = fontProviders.google();

export default defineConfig({
  site: 'https://hafidzrdwn.my.id',
  prefetch: true,
  server: { host: true },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'id'],
  },
  // A range is one variable file. Separate weights would download that same file once per weight.
  fonts: [
    { provider: google, name: 'Geist', cssVariable: '--font-geist', weights: ['600 700'], styles: ['normal'] },
    { provider: google, name: 'Inter', cssVariable: '--font-inter', weights: ['400 700'], styles: ['normal'] },
    {
      provider: google,
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains',
      weights: ['400 700'],
      styles: ['normal'],
      fallbacks: ['monospace'],
    },
    { provider: google, name: 'Caveat', cssVariable: '--font-caveat', weights: [400], styles: ['normal'], fallbacks: ['cursive'] },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [vue(), icon(), csp()],
});
