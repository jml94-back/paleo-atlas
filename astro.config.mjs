// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages(프로젝트 페이지)에 올릴 때는 BASE_PATH=/paleo-atlas 로 빌드하세요.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
});
