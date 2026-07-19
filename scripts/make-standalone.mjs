import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(projectRoot, 'dist');
const releaseDir = join(projectRoot, 'release');
let html = await readFile(join(distDir, 'index.html'), 'utf8');

const cssMatch = html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^\"]+\.css)">/);
const jsMatch = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^\"]+\.js)"><\/script>/);

if (!cssMatch || !jsMatch) {
  throw new Error('No se encontraron los archivos CSS y JavaScript generados por Vite.');
}

const css = await readFile(join(distDir, cssMatch[1]), 'utf8');
const js = await readFile(join(distDir, jsMatch[1]), 'utf8');

html = html
  .replace(cssMatch[0], `<style>\n${css}\n</style>`)
  .replace(jsMatch[0], `<script type="module">\n${js}\n</script>`);

await mkdir(releaseDir, { recursive: true });
await writeFile(join(releaseDir, 'Zent-Sign-Maker.html'), html);
console.log(`Creado: ${join(releaseDir, 'Zent-Sign-Maker.html')}`);
