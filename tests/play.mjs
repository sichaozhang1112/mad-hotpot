import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { menu } from '../src/game/menu.js'
import { roundFor, tick } from '../src/game/game.js'

const browser = await chromium.launch({channel:'chrome'})
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1024,height:576}})
  page.on('pageerror', err=>errors.push(err.message))
  page.on('response', response=>{ if (!response.ok()) errors.push(response.url()+' '+response.status()) })
  // Drive time, never game state. Observe exactly what is painted to the player's canvas.
  await page.addInitScript(() => {
    let next, now = 0
    const draw = CanvasRenderingContext2D.prototype.fillText
    window.requestAnimationFrame = fn => { next = fn }
    CanvasRenderingContext2D.prototype.fillText = function (str,...args) {
      window.labels.push(String(str))
      draw.call(this,str,...args)
    }
    window.step = (frames=1) => {
      while (frames--) {
        window.labels = []
        next(now+=100)
      }
      return window.labels
    }
    window.ready = () => !!next
  })
  const url = process.argv[2] || pathToFileURL('docs/index.html').href
  await page.goto(url)
  const ready = async()=>page.waitForFunction(()=>window.ready(),null,{polling:50,timeout:10000})
  const step = n=>page.evaluate(n=>window.step(n),n)
  const click = async(x,y)=>{
    await page.mouse.click(2*x,2*y)
    return step()
  }
  const label = async str=>{
    const v = await page.evaluate(()=>window.labels)
    assert.ok(v.includes(str),str+' missing from '+v.join(' '))
  }
  await ready()
  await step()
  await label('开 涮')
  await click(413,18)
  await label('疯狂火锅')
  await click(118,76)
  await label('前往新疆维吾尔自治区')
  await step(24)
  await label('疯狂火锅')
  await click(286,103)
  await label('前往北京')
  await step(30)
  await label('铜锅涮肉')
  await label('待上关三星')
  await click(209,264)
  for (let i=0;i<menu.length;i++) {
    const l=menu[(i+6)%menu.length]
    await label((i+6)%36>=33?'幻想篇 · '+l.name:l.place+' · '+l.name)
    await click(380,232)
  }
  await click(291,232)
  await label('疯狂火锅')
  await label('01  /  成都 · 麻辣火锅')
  await click(467,18)
  await click(256,264)
  await step(19)
  await page.keyboard.press('Escape')
  await step(80)
  await label('暂停歇筷')
  await page.keyboard.press('Escape')
  await step()
  await label('00:58')
  await step(49)
  await label('00:53')
  // Read aim coordinates from the same physical simulation at three distinct instants.
  const copy = roundFor(0)
  for (const [id,seconds] of [['beef',7],['bok',10],['shiitake',15]]) {
    while (copy.elapsed < seconds-.001) tick(copy,.1)
    const p = copy.pieces.find(p=>p.id===id)
    const labels = await click(p.x,p.y)
    assert.ok(labels.some(s=>s.includes('完美 +')),id)
    await step(seconds===7?29:seconds===10?49:7)
  }
  await label('三星通关')
  await click(339,212)
  await step(5)
  await label('番茄鲜锅')
  await label('开 涮')
  await page.reload()
  await ready()
  await step()
  await label('番茄鲜锅')
  await page.keyboard.press('Space')
  await step(10)
  await page.keyboard.press('Digit3')
  await step()
  await label('可捞丸子、豆腐、水饺和蛋')
  await step(610)
  await label('时间到啦')
  await click(250,210)
  await label('开 涮')
  await page.setViewportSize({width:844,height:390})
  await step()
  await label('番茄鲜锅')
  assert.deepEqual(errors,[])
  console.log('Passed 36 recipes, locked preview, pause, three perfect catches, unlock, persistence, spoon, timeout, retry, resize.')
} finally {
  await browser.close()
}
