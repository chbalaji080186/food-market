// Builds dist-spa/ : index.html + app.js + app.css, all with relative paths.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

mkdirSync('dist-spa', { recursive: true });
await build({
  entryPoints: ['spa/main.tsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2019',
  jsx: 'automatic',
  outfile: 'dist-spa/app.js',
  alias: { 'next/link': './spa/shims/link.tsx', 'next/navigation': './spa/shims/navigation.ts' },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
execSync('npx tailwindcss -i app/globals.css -o dist-spa/app.css --minify', { stdio: 'inherit' });
copyFileSync('spa/index.html', 'dist-spa/index.html');
console.log('dist-spa ready');
