import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Development-only design previews. They have their own HTML entry, which the
// production build does not include; this serves it for every preview URL.
const designReview: Plugin = {
  name: 'design-review-previews',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (/^\/design-review(\/[a-z0-9-]+)*\/?(\?.*)?$/.test(request.url ?? '')) request.url = '/design-review/index.html';
      next();
    });
  },
};

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), ...(command === 'serve' && !isPreview ? [designReview] : [])],
}));
