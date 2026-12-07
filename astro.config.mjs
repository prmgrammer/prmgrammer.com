// @ts-check
import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://prmgrammer.com',
  output: 'static',
  integrations: [mdx()],
});
