import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const { version } = JSON.parse(await readFile('package.json','utf8'))
const tag = 'v'+version
const review = process.argv.includes('--review')
const js = await build({ entryPoints: ['src/main.js'], bundle: true, write: false, minify: true })
const [page, font, license] = await Promise.all([
  readFile('index.html', 'utf8'), readFile('assets/fonts/pixel.woff2'), readFile('assets/fonts/Fusion-Pixel-LICENSE.txt', 'utf8'),
])
const html = page
  .replace('</title>', ' · '+tag+'</title>')
  .replace('assets/fonts/pixel.woff2', 'data:font/woff2;base64,' + font.toString('base64'))
  .replace('<script type="module" src="src/main.js"></script>', () =>
    '<script>' + js.outputFiles[0].text + '</script><script type="text/plain" id="font-license">' + license + '</script>')

if (review) {
  const dir = 'design/playtest'
  const archive = resolve(dir+'/releases/mad-hotpot-'+tag+'.zip')
  // Protect local archives and tags independently, including on a fresh clone.
  const compare = (command,args) => {
    const previous = execFileSync(command,args,{encoding:'utf8',maxBuffer:16*1024*1024})
    if (previous !== html) throw new Error(tag+' 已归档，游戏内容有变更。请运行 npm run iterate -- "本次改动" 升版。')
  }
  if (existsSync('.git') && execFileSync('git',['tag','--list',tag]).length) compare('git',['show',tag+':docs/index.html'])
  if (existsSync(archive)) compare('unzip',['-p',archive,'index.html'])
  await mkdir(dir+'/releases', {recursive:true})
  await writeFile('docs/index.html', html)
  if (!existsSync(archive)) execFileSync('zip',['-q','-X',archive,'index.html'],{cwd:'docs'})
  await writeFile(dir+'/index.html', html.replace('<body>', '<body data-review>').replace('</title>', ' · 试锅间</title>'))
} else await writeFile('docs/index.html', html)
console.log('疯狂火锅 '+tag+(review?' · 试锅间与游戏包':''))
