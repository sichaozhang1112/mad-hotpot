import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { tableLayout } from '../src/render/table.js'
import { menu } from '../src/game/menu.js'
import { roundFor, tick, addFood } from '../src/game/game.js'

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
  await label('点盘子下肥牛卷，约煮 7 秒')
  await page.keyboard.press('Escape')
  await step(80)
  await label('暂停歇筷')
  await page.keyboard.press('Escape')
  await step()
  await label('01:03')

  // Play against a separate copy of the simulation. All food must enter from
  // a real plate. Drag the first order, tap to overlap the next two.
  const {plates,drink}=tableLayout()
  const copy=roundFor(0)
  await page.mouse.move(2*plates[0].x,2*plates[0].y)
  await page.mouse.down()
  await page.mouse.move(540,244)
  await step()
  await label('拖到锅里松手下菜，移到桌面松手取消')
  await page.mouse.up()
  const until=async frame=>{
    const count=frame-Math.round(copy.elapsed*10)
    for (let i=0;i<count;i++) tick(copy,.1)
    if (count>0) await step(count)
  }
  for (let i=0;i<22;i++) tick(copy,.1)
  const beef=addFood(copy,'beef',270,122)
  await until(80)
  await label('#2')
  async function plate(i) {
    const p=addFood(copy,copy.level.items[i])
    await page.mouse.click(2*plates[i].x,2*plates[i].y)
    return p
  }
  async function serve(p) {
    await page.mouse.click(2*p.x,2*p.y)
    copy.pieces.splice(copy.pieces.indexOf(p),1)
    const labels=await step()
    tick(copy,.1)
    assert.ok(labels.some(s=>s.includes('完美 +')),p.id+' '+labels.join(' '))
  }
  const bok=await plate(1)
  await until(92)
  await serve(beef)
  await label('出餐 1/3')
  await until(120)
  const mushroom=await plate(2)
  await page.keyboard.press('KeyD')
  await until(125)
  await label('01:01')
  await label('D 续杯 10')
  await until(140)
  await page.mouse.click(2*drink.x,2*drink.y)
  await until(141)
  await label('金币不足，三星过关可赚金币')
  await until(180)
  await serve(bok)
  await until(270)
  await serve(mushroom)
  await step(8)
  await label('三星通关')
  await label('+30    余额 30')

  // Buy a consumable on the results screen, keep its stock on reload, and
  // spend the remaining coins on a refill without automatically drinking it.
  const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mad-hotpot-v1')).wallet)
  await click(313,175)
  await label('火锅小铺')
  await click(350,117)
  assert.deepEqual(await wallet(),{coins:10,chill:1,lift:0})
  await click(363,231)
  await click(339,212)
  await step(5)
  await label('番茄鲜锅')
  await page.reload()
  await ready()
  await step()
  await label('番茄鲜锅')
  assert.equal((await wallet()).chill,1)
  await page.keyboard.press('Space')
  await step(5)
  await click(plates[0].x,plates[0].y)
  await page.keyboard.press('KeyF')
  await step(35)
  await label('01:05')
  assert.equal((await wallet()).chill,0)
  await click(drink.x,drink.y)
  await step(13)
  await click(drink.x,drink.y)
  await label('D +8秒')
  assert.equal((await wallet()).coins,0)
  await step(21)
  await page.keyboard.press('Digit3')
  await step()
  await label('可捞丸子、豆腐、水饺和蛋')
  await step(760)
  await label('时间到啦')
  await click(250,210)
  await label('开 涮')
  await page.setViewportSize({width:844,height:390})
  await step()
  await label('番茄鲜锅')
  assert.deepEqual(errors,[])
  console.log('Passed 36 recipes, map, pause, plate taps and drag, overlapping orders, drinks, rewards, shop, saved stock, hourglass, timeout, retry, resize.')
} finally {
  await browser.close()
}
