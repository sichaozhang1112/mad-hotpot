import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const { version } = JSON.parse(await readFile('package.json','utf8'))
if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
  throw new Error('游戏版本必须为三段数字，例如 1.1.0')
}
const tag = 'V'+version
const review = process.argv.includes('--review')
const [page, font, license] = await Promise.all([
  readFile('index.html', 'utf8'), readFile('assets/fonts/pixel.woff2'), readFile('assets/fonts/Fusion-Pixel-LICENSE.txt', 'utf8'),
])

async function gamePage(debug) {
  const js = await build({
    entryPoints: ['src/main.js'], bundle: true, write: false, minify: true, metafile: true,
    define: { 'import.meta.review': String(debug), __VERSION__: JSON.stringify(tag) },
  })
  const code = js.outputFiles[0].text
  if (!debug) {
    // Inspect only modules that survived tree shaking. esbuild escapes Chinese strings.
    const inputs = Object.values(js.metafile.outputs).flatMap(output=>Object.keys(output.inputs))
    const module = inputs.find(path=>path.startsWith('design/') || /(^|\/)(workshop|review|debug|playtest)(\/|\.)/i.test(path))
    const source = page + code.replace(/\\u([0-9a-f]{4})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
    const marker = source.match(/__(REVIEW|TEST)__|\breview\b|workshop|playtest|debug|test[-_]?mode|测试模式|开发调试|试锅间|火候试锅|章鱼火候|食材火候对照|调色稿|上下对照|试玩币|应用并试玩|连捞练习|动效图鉴|自动演示|本次试玩不写入存档/i)
    if (module || marker) throw new Error('正式版含调试内容，已停止打包 '+(module || marker[0]))
  }
  return page
    .replace('</title>', (debug?' · 试锅间':'')+' · '+tag+'</title>')
    .replace('assets/fonts/pixel.woff2', 'data:font/woff2;base64,' + font.toString('base64'))
    .replace('<script type="module" src="src/main.js"></script>', () =>
      '<script>' + code + '</script><script type="text/plain" id="font-license">' + license + '</script>')
}

const html = await gamePage(false)
if (review) {
  const debug = await gamePage(true)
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
  await writeFile(dir+'/index.html', debug)
} else await writeFile('docs/index.html', html)
console.log('疯狂火锅 '+tag+(review?' · 试锅间与游戏包':''))
