import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

export default defineConfig({
  site: 'https://adasjusk.is-a.dev',
  integrations: [sitemap(), icon({ iconDir: 'public', include: { ph: ['*'] } })],
  vite: { plugins: [tailwindcss()] },
  srcDir: './frontend'
});