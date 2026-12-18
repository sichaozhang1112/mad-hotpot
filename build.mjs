import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const js = await build({ entryPoints: ['main.js'], bundle: true, write: false, minify: true })
const [page, font, license] = await Promise.all([
  readFile('index.html', 'utf8'), readFile('assets/pixel.woff2'), readFile('assets/Fusion-Pixel-LICENSE.txt', 'utf8'),
])
await writeFile('docs/index.html', page
  .replace('assets/pixel.woff2', 'data:font/woff2;base64,' + font.toString('base64'))
  .replace('<script type="module" src="main.js"></script>', () =>
    '<script>' + js.outputFiles[0].text + '</script><script type="text/plain" id="font-license">' + license + '</script>'))
