import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://freeairport.blog',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/search-preview') &&
        !page.includes('/internal/'),
      serialize(item) {
        // 使用真实核验基线日期，不随每次构建自动伪造为当前时间
        return {
          ...item,
          lastmod: '2026-12-31',
        };
      },
    }),
  ],
  build: {
    format: 'directory',
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
