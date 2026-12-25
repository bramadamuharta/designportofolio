import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@mdx-js/rollup';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import remarkGfm from 'remark-gfm';
import { imagetools } from 'vite-imagetools';
import { caseStudiesPlugin } from './plugins/case-studies.ts';
import { spaFallbackPlugin } from './plugins/spa-fallback.ts';

// On GitHub Pages the site is served from /<repo>/, so assets need that prefix.
// Locally and on hosts that serve from the domain root, BASE_PATH stays "/".
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    // MDX must compile before the React plugin sees the file.
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [
          remarkGfm,
          remarkFrontmatter,
          [remarkMdxFrontmatter, { name: 'frontmatter' }],
        ],
      }),
    },
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
    tailwindcss(),
    imagetools(),
    caseStudiesPlugin(),
    spaFallbackPlugin(),
    chunkBudgetPlugin(),
  ],
  build: {
    target: 'es2022',
    // Surface accidental weight early: warn well below the point where a
    // portfolio starts to feel slow on mobile. three.js (the home page's
    // universe, its own lazy chunk, ~150 kB gzip) is the one chunk allowed
    // past 250 kB; chunkBudgetPlugin holds every other chunk to 250.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Dependencies change far less often than the site does. Splitting them
        // out means a copy tweak ships a few kB instead of invalidating the
        // whole framework bundle in every returning visitor's cache.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\//, priority: 30 },
            { name: 'three', test: /node_modules\/three\/build\//, priority: 25 },
            { name: 'three-tools', test: /node_modules\/three\/examples\//, priority: 25 },
            {
              name: 'router',
              test: /node_modules\/(react-router|react-router-dom)\//,
              priority: 20,
            },
            // Motion is not grouped (measured 2026-12-03): the home page needs
            // only its animate functions and hooks, and the heavier motion
            // components follow Works and the case study into their own chunks.
            // Grouping even just motion-dom put ~19 kB gzip more on the home
            // page. Rolldown names the shared chunks after a module in them,
            // so the one carrying Motion's engine may be called FolderOpen-*.
          ],
        },
      },
    },
  },
});

/** Warns when any chunk but three.js's is over 250 kB minified (see build). */
function chunkBudgetPlugin(): Plugin {
  return {
    name: 'chunk-budget',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const [file, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk' || chunk.name === 'three') continue;
        const kB = Buffer.byteLength(chunk.code) / 1000;
        if (kB > 250) this.warn(`${file} is ${kB.toFixed(0)} kB, over the 250 kB budget`);
      }
    },
  };
}
