import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Added to the built page only: the dev server needs inline scripts this would block.
const csp = "default-src 'self'; img-src 'self' data:; connect-src https://api.github.com; base-uri 'none'; form-action 'none'";

export default defineConfig({
  base: './', // relative links, so the built site works from any folder or domain
  plugins: [
    react(),
    {
      name: 'content-security-policy',
      apply: 'build',
      transformIndexHtml: (html) =>
        html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}">`),
    },
  ],
});
