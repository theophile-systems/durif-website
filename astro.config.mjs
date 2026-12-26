import { defineConfig } from 'astro/config';
const raw = process.env.PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined);
export default defineConfig({
  output: 'static',
  site: raw ? new URL(raw).origin : undefined,
  trailingSlash: 'always',
  compressHTML: true,
  build: { format: 'directory' },
});
