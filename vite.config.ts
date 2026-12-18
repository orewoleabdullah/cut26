import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function resolveDeployOrigin(): string | null {
  const candidates = [
    process.env.SITE_URL,
    process.env.APP_URL,
    process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed || trimmed === 'MY_APP_URL') continue;
    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const parsed = new URL(normalized);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed URL env values
    }
  }
  return null;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Rewrite relative /og-image.png meta tags to absolute URLs when a deploy origin is known
      // (Vercel sets VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL automatically at build time).
      {
        name: 'resolve-absolute-og-urls',
        transformIndexHtml(html: string): string {
          const origin = resolveDeployOrigin();
          if (!origin) return html;
          const ogImageUrl = `${origin}/og-image.png`;
          const canonicalTags = [
            `<meta property="og:url" content="${origin}/" />`,
            `<link rel="canonical" href="${origin}/" />`,
          ].join('\n    ');

          return html
            .replace(
              /<meta\s+property="og:image"\s+content="\/og-image\.png"\s*\/>/i,
              `<meta property="og:image" content="${ogImageUrl}" />`
            )
            .replace(
              /<meta\s+property="og:image:secure_url"\s+content="\/og-image\.png"\s*\/>/i,
              `<meta property="og:image:secure_url" content="${ogImageUrl}" />`
            )
            .replace(
              /<meta\s+name="twitter:image"\s+content="\/og-image\.png"\s*\/>/i,
              `<meta name="twitter:image" content="${ogImageUrl}" />`
            )
            .replace('</head>', `    ${canonicalTags}\n  </head>`);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
