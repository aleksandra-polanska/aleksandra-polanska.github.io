// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { wtyczkaSierotki } from './src/lib/sierotki.mjs';

// Konfiguracja Astro: https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Docelowy adres strony (GitHub Pages). Potrzebny do sitemap i podglądów linków (Open Graph).
  site: 'https://aleksandra-polanska.github.io',
  // Twarde spacje po jednoliterowych słowach w treściach .md (bez „zawieszek” na końcu wiersza)
  markdown: { processor: satteri({ mdastPlugins: [wtyczkaSierotki] }) },
});
