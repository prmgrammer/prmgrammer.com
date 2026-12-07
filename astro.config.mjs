// @ts-check
import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';
import { codeFigure } from './src/lib/code-figure.mjs';

export default defineConfig({
  site: 'https://prmgrammer.com',
  output: 'static',
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      // Token colors come from CSS variables set in src/styles/global.css, so
      // code follows the theme like everything else.
      theme: 'css-variables',
      transformers: [codeFigure()],
    },
  },
});
