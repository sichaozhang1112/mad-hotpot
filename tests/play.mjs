import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { tableLayout } from '../src/render/table.js'
import { menu } from '../src/game/menu.js'
import { roundFor, tick, addFood, useTool } from '../src/game/game.js'
import { rinse } from '../src/game/dual.js'
import { kits } from '../src/game/skills.js'
import { boils } from '../src/render/pots/boil.js'

const browser = await chromium.launch({channel:'chrome'})
const errors = []
const url = process.argv[2] || pathToFileURL('docs/index.html').href

async function openGame(oldSave,entry=url) {
  const page = await browser.newPage({viewport:{width:1024,height:576}})
  page.on('pageerror', err=>errors.push(err.message))
  page.on('response', response=>{ if (!response.ok()) errors.push(response.url()+' '+response.status()) })
  // Each page gets a fresh browser context. Only the returning player has a pre-menu save.
  await page.addInitScript(saved => {
    if (saved && !sessionStorage.getItem('seeded')) {
      localStorage.setItem('mad-hotpot-v1',JSON.stringify(saved))
      sessionStorage.setItem('seeded','1')
    }
    let next, now = 0
    window.labels = []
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
  },oldSave)
  await page.goto(entry)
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
  const save = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mad-hotpot-v1')))
  async function title() {
    await ready()
    const labels = await step()
    assert.match(await page.locator('canvas').getAttribute('aria-label'),/疯狂火锅/)
    await label('新游戏')
    await label('继续游戏')
    assert.ok(!labels.includes('开 涮'), 'select a game before entering the kitchen')
  }
  return { page, step, click, label, save, title, ready }
}

try {
  const {page,step,click,label,save,title} = await openGame()
  await title()
  const version='V'+pkg.version
  assert.match(version,/^V\d+\.\d+\.\d+$/)
  await label(version)
  assert.equal(await page.title(),'疯狂火锅 · Mad Hotpot · '+version)
  const script=await page.locator('script:not([type])').first().textContent()
  const source=script.replace(/\\u([0-9a-f]{4})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
  const leak=source.match(/data-review|workshop|试锅间|试玩币|动效图鉴|火候试锅|章鱼火候|食材火候对照|调色稿|上下对照|连捞练习|应用并试玩|自动演示|本次试玩不写入存档/i)
  assert.equal(leak?.[0],undefined,'The player build must not include the review UI or demo wallet')
  // Once the letters have slid in, the tips and their trails need a dark
  // gutter inside the stepped mask beside the pot handle.
  const clipped=await page.evaluate(()=>{
    const ctx=document.querySelector('canvas').getContext('2d')
    window.step(8)
    for (let i=0;i<27;i++) {
      window.step()
      const edge=ctx.getImageData(229,143,17,42).data
      for (let p=0;p<edge.length;p+=4) {
        if ((p<17*4 || p%(17*4)===0) && edge[p]>230) return true
      }
    }
    return false
  })
  assert.equal(clipped,false,'The title animation must not end abruptly against the pot handle')
  await click(127,247)
  const idle = await step(30)
  assert.ok(!idle.includes('开 涮') && !idle.includes('#1'))
  await label('新游戏')
  assert.equal(await save(),null)
  await click(127,211)
  await label('01  /  成都')
  await label('麻辣火锅')
  await label('开 涮')
  // All seven plates need a planning time before service, even on touch screens.
  for(const labelText of ['7秒','10秒','15秒','11秒','13秒','17秒','12秒']) await label(labelText)
  await page.mouse.move(118,200)
  await step()
  await label('肥牛卷 7秒')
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
    const book=await page.evaluate(()=>window.labels)
    for (const grade of ['夹生','可捞','完美','煮老']) assert.ok(book.includes(grade))
    assert.ok(!book.some(s=>/\d+\s*秒|秒数/.test(s)),l.name+' should teach the gauge without giving cook times')
    await click(380,232)
  }
  await click(291,232)
  await label('01  /  成都')
  await label('麻辣火锅')
  await click(467,18)
  await click(256,264)
  await step(19)
  await label('点盘子下肥牛卷，等火候条变绿再捞')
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
  const wallet=async()=>(await save()).wallet
  await click(313,175)
  await label('火锅小铺')
  await click(350,117)
  assert.deepEqual(await wallet(),{coins:10,chill:1,lift:0})
  await click(363,231)
  await click(339,212)
  await step(5)
  await label('番茄鲜锅')
  await page.reload()
  await title()
  await click(127,247)
  await label('番茄鲜锅')
  await label('开 涮')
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

  // A legacy save can contain a two-star attempt. Continue must revisit that
  // table, and neither way of dismissing the reset prompt can erase progress.
  const oldSave = {
    stars:menu.map((_,i)=>i<12?3:i===12?2:0),
    wallet:{coins:60,chill:1,lift:2}, muted:true
  }
  const returning = await openGame(oldSave)
  await returning.title()
  await returning.label('第 13 关 · 海南 · 椰子鸡')
  for (const cancel of ['button','Escape']) {
    await returning.click(127,211)
    await returning.label('开始新游戏？')
    await returning.label('取消')
    await returning.label('确认重开')
    if (cancel==='button') await returning.click(207,178)
    else await returning.page.keyboard.press('Escape')
    const labels = await returning.step()
    assert.ok(!labels.includes('开始新游戏？'))
    await returning.label('继续游戏')
    const saved = await returning.save()
    assert.deepEqual(saved.stars,oldSave.stars)
    assert.deepEqual(saved.wallet,oldSave.wallet)
    assert.equal(saved.muted,true)
  }
  await returning.click(127,247)
  await returning.label('13  /  海南')
  await returning.label('椰子鸡')
  await returning.label('开 涮')

  await returning.page.reload()
  await returning.title()
  await returning.click(127,211)
  await returning.label('开始新游戏？')
  await returning.click(305,178)
  await returning.label('01  /  成都')
  await returning.label('麻辣火锅')
  await returning.label('开 涮')
  const reset = await returning.save()
  assert.ok(reset.stars.every(n=>n===0))
  assert.equal(reset.muted,true)
  assert.deepEqual(reset.wallet,{coins:0,chill:0,lift:0})
  await returning.page.reload()
  await returning.title()
  await returning.page.keyboard.press('Enter')
  await returning.step()
  await returning.label('麻辣火锅')

  // Equipment is the only place to inspect and equip sets. Browse all of them
  // without granting anything or changing the selected fire.
  await returning.label('装备')
  await returning.click(286,27)
  await returning.step(14)
  await returning.label('狂沸')
  await returning.click(305,264)
  await returning.label('装备 · 器具套装')
  await returning.label('已装备')
  for (const [i,item] of kits.entries()) {
    await returning.click(115+31*i,268)
    await returning.label(item.name)
    await returning.label(item.detail)
  }
  await returning.label('解锁后可装备')
  await returning.label('108 星免费解锁   或')
  await returning.page.keyboard.press('Enter')
  await returning.step()
  await returning.label('解锁后可装备')
  assert.equal((await returning.save()).kit,0)
  await returning.click(34,16)
  await returning.label('麻辣火锅')
  await returning.label('狂沸')
  const firstTicket=await returning.click(215,264)
  await returning.label('点盘子下肥牛卷，等火候条变绿再捞')
  // Plate estimates change with the burner, while customer patience and drink bonuses do not.
  for(const text of ['4.7秒','6.7秒','10秒','7.3秒','8.7秒','11.3秒','8秒','40秒','下一单 8秒','D +8秒']) {
    assert.ok(firstTicket.includes(text),text)
  }
  await returning.click(226,47)
  await returning.step(25)
  await returning.label('微沸')
  await returning.label('10.8秒')
  await returning.label('点盘子下肥牛卷，等火候条变绿再捞')
  await returning.page.keyboard.press('ArrowUp')
  await returning.step(8)
  await returning.label('小沸')
  await returning.page.reload()
  await returning.title()
  await returning.click(127,247)
  await returning.label('朱漆金线')
  await returning.label('滚沸')

  // An old preview can point to a locked kit. Require actual ownership,
  // persist the purchase before equipping, and never charge a second time.
  const buyer=await openGame({wallet:{coins:210},kit:9,started:true,muted:true})
  await buyer.title()
  await buyer.click(127,247)
  await buyer.label('朱漆金线')
  await buyer.click(388,19)
  await buyer.click(256,58)
  await buyer.label('装备 · 器具套装')
  await buyer.page.keyboard.press('Escape')
  await buyer.step()
  await buyer.label('火锅小铺')
  await buyer.click(256,58)
  await buyer.click(394,268)
  await buyer.label('花 210 金币购买')
  await buyer.click(311,223)
  await buyer.label('已解锁')
  await buyer.click(311,223)
  assert.deepEqual((await buyer.save()).wallet,{coins:0,chill:0,lift:0,kits:[9]})
  await buyer.click(450,15)
  await buyer.page.reload()
  await buyer.title()
  await buyer.click(127,247)
  await buyer.label('星河流光')
  await buyer.page.reload()
  await buyer.title()
  await buyer.click(127,211)
  await buyer.click(305,178)
  await buyer.label('朱漆金线')
  assert.equal((await buyer.save()).wallet.kits,undefined)
  const earned=await openGame({stars:[3,3,3],muted:true})
  await earned.title()
  await earned.click(127,247)
  await earned.click(226,27)
  await earned.step(13)
  await earned.click(336,264)
  await earned.click(146,268)
  await earned.label('已解锁')
  await earned.click(450,15)
  await earned.label('蜀山翠竹')
  await earned.label('微沸')
  assert.equal((await earned.save()).wallet.coins,0)

  // Play the secret with real plates and an ordinary ticket queue. The shrimp
  // is off the menu, so only two orders should complete when the bonus fires.
  const fast=await openGame()
  await fast.title()
  await fast.click(127,211)
  const model=roundFor(0)
  async function dropAndWait(i,frames) {
    const p=addFood(model,model.level.items[i])
    await fast.click(plates[i].x,plates[i].y)
    if(frames>1) await fast.step(frames-1)
    for(let n=0;n<frames;n++) tick(model,.1)
    return p
  }
  const shrimp=await dropAndWait(3,9)
  await fast.page.mouse.move(2*shrimp.x,2*shrimp.y)
  const rawHover=await fast.step()
  tick(model,.1)
  await fast.label('鲜虾')
  assert.ok(!rawHover.some(s=>s.includes('还差') || /鲜虾.*秒/.test(s)))
  const greens=await dropAndWait(1,30)
  const roll=await dropAndWait(0,70)
  for(const p of [roll,greens,shrimp]) {
    await fast.click(p.x,p.y)
    tick(model,.1)
  }
  await fast.label('出餐 2/3')
  await fast.label('炉火纯青 +60 分 · 10 秒内出餐每份多 20 分')
  await fast.label('出餐+20 10秒')
  await fast.step(101)
  assert.ok(!(await fast.step()).some(s=>s.startsWith('出餐+20')))

  const split=await openGame({stars:[3,3],muted:true})
  await split.title()
  await split.click(127,247)
  await split.label('红白鸳鸯')
  await split.page.mouse.move(118,200)
  await split.step()
  await split.label('红汤 毛肚 4.6秒')
  const pot=roundFor(2)
  const advancePot=async n=>{
    for(let i=0;i<n;i++) tick(pot,.1)
    await split.step(n)
  }
  const mouse=split.page.mouse
  await mouse.click(plates[0].x*2,plates[0].y*2)
  const tripe=addFood(pot,'tripe')
  await advancePot(5)
  await split.label('红汤')
  await split.label('白汤清澈')
  await split.label('白')
  const dragRight=async p=>{
    await mouse.move(p.x*2,p.y*2)
    await mouse.down()
    await mouse.move(630,262)
    await mouse.up()
    await advancePot(4)
  }
  // A raw plate can enter white soup directly. A red ingredient dragged
  // there stays on its own side but drips chili oil over the divider.
  const tofu=addFood(pot,'tofu',315,131)
  await dragRight(plates[1])
  await split.label('白汤清澈')
  await dragRight(tripe)
  await split.label('串味 1/3')
  await split.page.keyboard.press('KeyE')
  await mouse.click(2*tofu.x,2*tofu.y,{button:'right'})
  await advancePot(4)
  await split.label('串味 1/3')
  await mouse.click(166*2,242*2)
  await advancePot(1)
  for(const mark of ['串味 2/3','全红']) {
    await mouse.click(2*tofu.x,2*tofu.y,{button:'right'})
    await advancePot(5)
    await split.label(mark)
  }
  await split.click(343,242)
  pot.stain=1
  rinse(pot)
  await split.label('白汤清澈')
  await split.label('换回白汤，右锅食材需重下 -5秒')
  await split.label('00:58')
  await split.page.keyboard.press('KeyQ')
  pot.side='red'
  await split.step(16)
  for(let i=0;i<17;i++) tick(pot,.1)
  await mouse.click(tripe.x*2,tripe.y*2,{button:'right'})
  useTool(pot,tripe,1)
  await advancePot(2)
  await split.click(tripe.x,tripe.y)
  useTool(pot,tripe,0)
  tick(pot,.1)
  await split.label('出餐 1/3')
  await split.label('白汤清澈')
  // The replacement stock must accept a fresh white serving. The other
  // portion of the mixed queue must keep its own ingredient and side.
  await advancePot(80)
  await mouse.click(220*2,242*2)
  pot.side='white'
  await advancePot(1)
  await mouse.click(plates[1].x*2,plates[1].y*2)
  const fresh=addFood(pot,'tofu')
  await advancePot(140)
  await split.page.keyboard.press('Digit3')
  await split.click(fresh.x,fresh.y)
  await split.label('藕片')
  await split.label('白汤')
  await split.label('白汤清澈')
  // Only an explicitly supplied separate, local review bundle may run these tools.
  if (process.argv[3]) {
    const review=await openGame(oldSave,pathToFileURL(process.argv[3]).href)
    await review.ready()
    await review.step()
    await review.click(50,268)
    await review.click(50,268)
    await review.label('火候试锅')
    await review.click(136,268)
    await review.step(14)
    await review.label('火力 0.65×    手动调火')
    await review.click(376,268)
    await review.step(25)
    await review.label('火力 1.50×    手动调火')
    await review.click(376,47)
    for (const [tab,entries] of [boils,kits].entries()) {
      await review.click(39+64*tab,15)
      for (const [i,item] of entries.entries()) {
        const labels=await review.click(115+31*i,268)
        assert.ok(labels.some(s=>s.includes(item.name)))
        assert.ok(labels.some(s=>s.includes(item.detail)))
      }
    }
    await review.click(167,15)
    await review.label('章鱼仔')
    await review.click(256,268)
    await review.label('换锅 · 海鲜边炉')
    await review.click(231,15)
    for(const name of ['炉火纯青','海味三鲜','时蔬拼盘']) {
      await review.click(182,147)
      await review.click(258,104)
      await review.step(38)
      const labels=await review.click(326,151)
      assert.ok(labels.some(s=>s.startsWith(name+'  +60 分')),name+' at exactly four seconds')
      await review.click(165,268)
    }
    await review.click(182,147)
    await review.step(40)
    await review.label('超时啦，点重试再来一次')
    await review.click(450,15)
    await review.label('星河流光')
    assert.deepEqual(await review.save(),oldSave)
    console.log('Passed isolated review controls, 10 boil samples and 3 practice modes.')
  }
  assert.deepEqual(errors,[])
  console.log('Passed title menu, legacy continue, cancel and confirm reset, 36 recipes, map, pause, plate taps and drag, overlapping orders, drinks, rewards, shop, saved stock, hourglass, timeout, retry, resize.')
  console.log('Passed production isolation, version labels, 10 equipment sets, saved preferences, and an off-menu combination from real plate clicks.')
  console.log('Passed broth-specific tickets, cross-pot drag, red and white skimmers, full contamination, rinse penalty and red-side recovery.')
  console.log('Passed burner preview, ramp, click and keyboard adjustment, kit locking, early purchase, persistence, star unlock and reset.')
} finally {
  await browser.close()
}
