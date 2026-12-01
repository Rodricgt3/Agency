import { build } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
await mkdir('assets/vendor', { recursive: true });
await copyFile('node_modules/three/LICENSE', 'assets/vendor/three-LICENSE.txt');
await copyFile('node_modules/meshoptimizer/LICENSE.md', 'assets/vendor/meshoptimizer-LICENSE.txt');
await build({ entryPoints: ['assets/car-scroll.source.js'], outfile: 'assets/car-scroll.bundle.js', bundle: true, minify: true, format: 'esm', target: ['es2022'], legalComments: 'eof', sourcemap: false });
let html = await readFile('index.html', 'utf8');
for (const file of ['car-scroll.bundle.js', 'car-scroll.css']) {
  const version = createHash('sha256').update(await readFile('assets/' + file)).digest('hex').slice(0, 10);
  const escaped = file.replaceAll('.', '\\.');
  html = html.replace(new RegExp('assets/' + escaped + '(?:\\?v=[^"\\s]+)?', 'g'), 'assets/' + file + '?v=' + version);
}
await writeFile('index.html', html);
