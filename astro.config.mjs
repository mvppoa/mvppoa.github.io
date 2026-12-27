import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mvppoa.github.io',
  // Keeps foo.astro as /foo.html and foo/index.astro as /foo/. The 2018 Docker
  // post lives at an address that ends in .html, so the default would break it.
  build: { format: 'preserve' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(resume|curriculo)\/?$/.test(page),
      // With 'preserve' the plugin drops the ending of every address.
      serialize: (item) => {
        const ending = item.url.includes('/docker/comandos/') ? '.html' : '/';
        return { ...item, url: item.url.replace(/\/$/, '') + ending };
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'github-dark' },
  },
});
