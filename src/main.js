import metadata from '../package.json' with { type:'json' }
import { kits } from './game/skills.js'
import { sideAt, sideForDrop, rinse, transfer, wants, needed } from './game/dual.js'
import { drawEquipment } from './render/equipment.js'
import { fireControl, fires } from './render/fire.js'
import { brothColor } from './render/pots/pot.js'
import { canvas as pixels, ctx, r } from './render/art.js'
import { canvas, ui, box, text, icon, star, cream, gold, green, ink, shade, present } from './render/interface.js'
import { destination, trip, traveller } from './map/journey.js'
import { kitchen, utensil, carriedFood, feedback, gaugeColors } from './render/kitchen.js'
import { drawFood } from './render/food.js'
import { tools, regions, foods, menu } from './game/menu.js'
import { roundFor, rating, tick, pick, addFood, useTool, toolFor, setFire, advanceFire } from './game/game.js'
import { drawTitle } from './render/title/index.js'
import { drawWorld, nodes, provinceAt } from './map/world.js'
import { tableLayout } from './render/tavern.js'
import { drawOrders, ticketX, plateLabels, brothTools } from './render/orders.js'
import { drawShop, drawCoin, drawSupplies } from './render/shop.js'
import { newWallet, reward, sip, buy, useItem, ownsKit, buyKit } from './game/shop.js'
import { setAudio, sound } from './audio.js'

const { max, min, round, floor, sin } = Math
const version = typeof __VERSION__==='undefined' ? 'V'+metadata.version : __VERSION__
const saveKey = 'mad-hotpot-v1'
let kit=0, selected=0, equipmentReturn=''
let lab, study
let hasSave = false
let wallet = newWallet(import.meta.review ? {coins:240} : undefined)
let progress = menu.map(() => 0), muted = false, storageWarning = false
try {
  const saved = !import.meta.review && JSON.parse(localStorage.getItem(saveKey))
  if (saved) {
    muted = !!saved.muted
    wallet = newWallet(saved.wallet)
    progress = progress.map((_,i) => [1,2,3].includes(saved.stars?.[i]) ? saved.stars[i] : 0)
    if (ownsKit(wallet,progress,saved.kit)) kit=saved.kit
    hasSave = saved.started === true || progress.some(Boolean) || Object.values(wallet).some(Boolean)
  }
} catch { storageWarning = true }
function save() {
  if (import.meta.review) return
  try { localStorage.setItem(saveKey,JSON.stringify({ muted, kit, stars:progress, wallet, started:hasSave })) }
  catch { storageWarning = true }
}
function unlocked() {
  if (import.meta.review) return menu.length-1
  const i = progress.findIndex(n => n !== 3)
  return i === -1 ? menu.length-1 : i
}

let titleChoice = hasSave ? 1 : 0
let unlockedKit=-1
let g, scene = 'title', overlay = '', tool = 0, preview
let w, h, pad, dy, off, orderX, px = -500, py = -500, t = 0, last = 0, poke = -1, actionTool = 0
let held, layout, sipStart=-2, notice='', noticeUntil=0, paid=0, shopReturn='', shopNotice=''
let actions = [], effects = [], hovering = false, tip = '', endTime = 0
let transition = 0, previousView = ''
let standing = 0, location = destination(standing), walk, lastHint = '', hintTime = 0
const pad2 = n => String(n).padStart(2,'0')
const clock = n => pad2(floor(Math.ceil(n)/60)) + ':' + pad2(Math.ceil(n)%60)
function resize() {
  const ratio = innerWidth / innerHeight
  w = min(912,max(512,round(144 * ratio)*2))
  h = min(384,max(288,round(512 / ratio)))
  pad = (w-512)/2
  orderX = 9 - min(pad,45)
  off = floor((h-288)/2)
  dy = round((h-288)*.61)
  layout = tableLayout(h)
  held=null
  pixels.width = w
  pixels.height = h
  const scale = min(innerWidth/w, innerHeight/h)
  canvas.style.width = floor(w*scale)+'px'
  canvas.style.height = floor(h*scale)+'px'
  ctx.imageSmoothingEnabled = false
  ctx.translate(pad,0)
  canvas.width=w
  canvas.height=h
  ui.translate(pad,0)
  ui.imageSmoothingEnabled=false
}

function area(x,y,width,height,action,desc='') {
  const hit = px>=x && py>=y && px<x+width && py<y+height
  actions.push({x,y,width,height,action,desc})
  if (hit) hovering = true
  return hit
}

function button(x,y,width,label,fn,accent=false) {
  const hover = area(x,y,width,23,fn,label)
  if (accent || hover) box(x,y,width,23,accent ? (hover?'#fffaf2':'#f6e6c8'):'#ffffff1c',1.5)
  text(label,x+width/2,y+11,accent?ink:hover?gold:cream)
}

function smallButton(x,y,id,label,fn) {
  const hover = area(x,y,23,23,fn,label)
  icon(id,x+11,y+11,hover?gold:cream)
  if (hover) tip = label
}

function music() {
  setAudio((!import.meta.review || navigator.userActivation?.hasBeenActive) && !muted && !document.hidden && overlay !== 'pause',preview?.region ?? g?.region ?? 0)
}
function toggleMute() {
  muted = !muted
  save()
  music()
}
function selectTitle(choice) {
  if (overlay==='reset') {
    if (!choice) {
      overlay=''
      titleChoice=1
      return
    }
    progress.fill(0)
    wallet=newWallet()
    kit=0
  } else if (choice) {
    if (hasSave) load(unlocked())
    return
  } else if (hasSave) {
    overlay='reset'
    titleChoice=0
    return
  }
  hasSave=true
  save()
  load(0)
}

function titleScreen() {
  const reset=overlay==='reset'
  const index=unlocked()
  const checkpoint=hasSave ? '第 '+pad2(index+1)+' 关 · '+menu[index].place+' · '+menu[index].name : ''
  for (let i=0;i<2;i++) {
    if (!reset && i===1 && !hasSave) continue
    const bounds=reset ? [164+i*98,165+off,86,26] : [62,196+i*36+off,130,30]
    area(...bounds,()=>selectTitle(i))
  }
  drawTitle(t,w,h,off,titleChoice,checkpoint,reset)
  if (!reset) text(version,501+pad,h-11,'#e4c7ad','right')
}

function load(index) {
  if (index>unlocked()) return
  g = roundFor(index,kit)
  standing = g.region
  location = destination(standing)
  walk = null
  lastHint = ''
  held=null
  sipStart=-2
  noticeUntil=0
  tool = 0
  scene = 'ready'
  preview = null
  overlay = ''
  effects = []
  music()
}
function begin() {
  if (overlay || scene!=='ready') return
  scene = 'play'
  music()
  sound('start')
}
function finish() {
  const n = rating(g)
  held=null
  paid=reward(wallet,n,progress[g.index])
  const owned=kits.map((_,i)=>ownsKit(wallet,progress,i))
  progress[g.index] = max(progress[g.index],n)
  unlockedKit=kits.findIndex((_,i)=>!owned[i] && ownsKit(wallet,progress,i))
  save()
  sound(n===3?'win':'lose')
  scene = 'end'
  endTime = t
}
function openPanel(name='') {
  held=null
  overlay = name
  walk = null
  location = destination(standing)
  preview = null
  music()
}
function visit(i,mode='visit') {
  preview = roundFor((i+menu.length)%menu.length)
  overlay = mode
  music()
}
function back() {
  if (held) held=null
  else if (overlay==='equipment') openPanel(equipmentReturn)
  else if (overlay==='shop') openPanel(shopReturn)
  else if (overlay==='visit') openPanel('map')
  else if (overlay==='book') visit(preview.index)
  else if (overlay) openPanel()
  else if (scene !== 'end') openPanel('pause')
}
function say(message) {
  notice = message
  noticeUntil = t+2
}

function openEquipment() {
  equipmentReturn=overlay
  selected=kit
  openPanel('equipment')
}

function purchaseKit(index) {
  const result=buyKit(wallet,progress,index)
  if (result.ok) {
    save()
    sound('perfect')
  }
}

function equip() {
  if (scene!=='ready' || !ownsKit(wallet,progress,selected)) return
  kit=selected
  const {index,fire,intensity}=g
  g=roundFor(index,kit)
  setFire(g,fire)
  g.intensity=intensity
  save()
  openPanel()
}

function openWorkshop(auto=false) {
  study=lab.workshop(0,kit,g.index,g.fire,auto)
  openPanel('studio')
}

function applyWorkshop() {
  kit=study.kit
  load(study.index)
  setFire(g,study.burner.fire)
  g.intensity=study.burner.intensity
}

function adjustFire(level) {
  if (!setFire(g,level)) return
  if (scene!=='play') return
  if (g.flare) return say('爆火结束后恢复'+fires[level])
  if (g.chill>0) return say('沙漏结束后恢复'+fires[level])
  say(fires[level]+(level>2?' · 火候变化更快，及时捞菜':level<2?' · 慢慢煨，留足出餐时间':' · 标准火力'))
}

function selectSide(side) {
  if (!g.side || held || scene!=='play' || overlay) return
  if (side==='white' && g.stain===1) return say('两边都是红汤，先换汤再用白具')
  g.side=side
}

function changeSoup() {
  if (held || overlay || scene!=='play') return
  const result=rinse(g)
  if (result.ok) effects=[]
  say(result.text)
  if (result.ok) sound('drink')
  if (g.ended) finish()
}

function openShop() {
  shopReturn = overlay
  shopNotice = ''
  openPanel('shop')
}

function purchase(id) {
  const result = buy(wallet,id)
  shopNotice = result.text
  if (result.ok) {
    save()
    sound('good')
  }
}

function supply(id) {
  if (scene!=='play' || overlay) return
  const drink = id==='drink'
  if (drink && t-sipStart<1) return
  const refill = g.emptyCup
  const result = drink ? sip(g,wallet) : useItem(g,wallet,id)
  say(result.text)
  if (!result.ok) return
  if (drink && !refill) sipStart=t
  sound(drink ? 'drink' : id==='lift' ? 'lift' : 'ice')
  save()
}

function tableHit(x,y) {
  const inside = a=>Math.hypot((x-a.x)/a.rx,(y-a.y)/a.ry)<=1
  if (inside(layout.drink)) return 7
  return layout.plates.findIndex(inside)
}

function drop(index,x,y,aimed) {
  if (scene==='ready') begin()
  if (scene!=='play' || overlay) return
  const id=g.level.items[index]
  const p=aimed ? addFood(g,id,x,y-dy) : addFood(g,id)
  if (!p) return say(g.side?'这一侧满了，请先捞菜':'锅满了，先捞出一份')
  if (g.side) {
    const side=sideAt(g,p.x,p.y)
    const red=side==='red'
    if(g.order[id] && !wants(g,id,side)) {
      say(g.stain===1?'白汤已染红，换汤后重新下菜':red?'这份点的是白汤，请另下一份':'这份点的是红汤，请另下一份')
    } else if(side!==g.side) say(red?'这份在红汤，按 Q 换红具再捞':'这份在白汤，按 E 换白具再捞')
  }
  const start=aimed ? {x,y:y-7} : layout.plates[index]
  const duration=aimed ? .16 : .34
  p.entry={x:start.x,y:start.y,at:t+duration,duration}
  sound('drop')
}

function serve(which,p) {
  if (scene!=='play' || overlay || held) return
  p??=pick(g,px,py-dy,which)
  if (p?.entry?.at>t) return
  poke=t
  actionTool=which
  const numbers=g.tickets.map(ticket=>ticket.number)
  const before=g.stain
  const e=useTool(g,p,which)
  if (!e) return
  sound(e.secret?'secret':e.sound)
  const destX=ticketX(orderX,numbers.indexOf(e.ticket))
  if(g.side) effects=effects.filter(f=>f.slot!==p.n)
  effects.push({...e,slot:p.n,text:before!==g.stain?'串味！':e.text,broth:brothColor(g.level.kind,p.x,p.y,g.index,g.stain),x:p.x,y:p.y,angle:p.angle,id:p.id,born:t,destX,dest:30})
  if (before!==g.stain) say(g.stain===1?'两边都辣了，换汤会清空右锅食材':'辣油进了白汤！按 E 换白具')
  else if (e.secret) say(e.secret.name+' +60 分 · '+e.secret.text)
  else if (e.completed && !g.ended) say('第 '+e.ticket+' 单已出餐')
  if (g.ended) finish()
}

function advance(dt) {
  const late=g.late
  const upcoming=g.queue[0]
  tick(g,dt)
  for (const ticket of g.tickets) {
    if (ticket.arrived==null || ticket===upcoming) {
      ticket.arrived=t
      sound('order')
    }
  }
  if (g.late>late) say('订单超时，缺的菜会再点！扣分并减 3 秒')
  if (g.ended) finish()
}

function title(game) {
  const x=orderX+8
  const {place,name}=game.level
  const chapter = pad2(game.index+1)+'  /  '+place
  text(chapter,x,19,gold,'left')
  text(name,x-1,39,cream,'left',19)
}

function hint() {
  const {level,index,elapsed,order,pieces}=g
  if (held?.piece) return '食材不能跨锅，红汤滴进白汤会串味'
  if (held && g.side) return '拖进指定汤底，左边红汤，右边白汤'
  if (held) return '拖到锅里松手下菜，移到桌面松手取消'
  if (g.stain===1) return '两边都是红汤！换汤会倒掉右锅食材'
  if (g.flare) return '火力全开！升温加速'
  if (pieces.some(p=>p.frozen)) return '用汤勺点击冰块解冻'
  if (g.fish?.mud>.55 && !g.fish.stunned) return '漏勺拍鱼，让汤变清'
  if (g.side && !pieces.length && g.tickets.length) {
    const id=g.tickets[0].items[0]
    const red=sideForDrop(g,id)==='red'
    return foods[id][0]+'下'+(red?'红汤，按 Q 换红具':'白汤，按 E 换白具')
  }
  const tipFor=id=>'点盘子下'+foods[id][0]+'，等火候条变绿再捞'
  if (!pieces.length && g.tickets.length) return tipFor(g.tickets[0].items[0])
  if (tool===1) return kits[kit].extra?'一次托住最多三份，七秒内换工具捞取':'点食材托住五秒，再切工具捞取'
  if (tool===2) return '可捞丸子、豆腐、水饺和蛋'
  if (order.crab) return '漏勺托住大蟹，再用筷子夹'
  if (!g.tickets.length) return '下一单还在路上，可以提前下锅'
  if (index===0) {
    const id=g.tickets[0].items[0]
    if (!pieces.some(p=>p.id===id)) return tipFor(id)
    if (order.beef) return '看肥牛卷变色，火候条变绿时点它出餐'
    if (order.bok) return '青菜的火候条变绿再捞，花菇可以先下锅'
    return '趁绿条捞出花菇，红条表示煮老了'
  }
  if (index===1 && order.ball) return '按 3 换汤勺，鱼丸沉底也能捞'
  if (level.kind==='grid') return '中间火旺，四角慢炖，可以拖到不同的格子'
  if (level.kind==='dual') return '红汤快，白汤慢。红具碰白汤三次会染红'
  if (level.trick==='sink') return '食材沉底了？右键或漏勺托起'
  if (level.trick==='heat' && elapsed%10>5) return '当心！马上升温'
  if (level.trick==='whirl') return '汤底起旋，里外反向转'
  if (level.items.includes('star')) return '按单捞到熟星星，加 4 秒'
  return '慢菜先下，多份同煮。绿条时捞出得分高'
}

function hud(hover,needs) {
  const right = 503 + min(pad,45)
  shade(-pad,0,w,73,.8)
  shade(-pad,h,w,-53,.76)
  if (scene==='ready') {
    title(g)
    if(g.side) {
      box(135,h-62,242,17,'#180d19de')
      text('按单分锅，Q 红具 / E 白具。红具入白汤会串味',256,h-54,cream)
    }
    smallButton(right-127,8,'shop','火锅小铺',openShop)
    smallButton(right-101,8,'map','道馆地图',()=>openPanel('map'))
    smallButton(right-75,8,'book','火锅图鉴',()=>visit(g.index,'book'))
    smallButton(right-49,8,muted?'muted':'audio',muted?'打开声音':'关闭声音',toggleMute)
    smallButton(right-23,8,'help','玩法',()=>openPanel('pause'))
    const y=h-36
    if (import.meta.review) button(145,y,62,'试锅间',openWorkshop)
    const gearX=import.meta.review?304:263
    const gearHover=area(gearX,y,84,24,openEquipment,'装备')
    box(gearX,y,84,24,gearHover?'#503226':'#1a1018de')
    text('装备',gearX+17,y+12,gold)
    box(gearX+32,y+6,1,12,'#99744e',0)
    text(kits[kit].name,gearX+58,y+12,cream)
    text('点火焰调火',256,10,gold)
    fireControl(g,t,18,area,adjustFire)
    const x=gearX-90
    const startHover=area(x,y,84,24,begin,'开涮')
    box(x,y,84,24,startHover?'#fffdf4':'#f7e9cd',1.2)
    text('开 涮',x+34,y+12,ink)
    icon('next',x+65+(startHover?2:0),y+12,ink)
  } else {
    drawOrders(g,orderX,right,t)
    text(clock(g.left),256,15,g.left<=10?'#ffac84':cream,'center',15)
    text(g.score+' / '+g.target,256,30,gold)
    fireControl(g,t,g.level.kind==='beijing'?h-56:38,area,adjustFire)
    const active=[]
    if(g.boost.float>g.elapsed) active.push('上浮 '+Math.ceil(g.boost.float-g.elapsed)+'秒')
    if(g.boost.extra>g.elapsed) active.push('出餐+20 '+Math.ceil(g.boost.extra-g.elapsed)+'秒')
    if(active.length) text(active.join('  '),right-10,g.side?60:50,green,'right')
    smallButton(right-23,8,'pause','暂停',()=>openPanel('pause'))
    const y=h-33
    if(g.side) brothTools(g,y-24,area,selectSide,changeSoup)
    drawSupplies(g,wallet,y,area,supply,t)
    box(173,y,166,23,'#130e14bb',3)
    for (let i=0;i<3;i++) {
      const x=175+i*54
      const over=area(x,y-2,54,27,()=>{tool=i},tools[i])
      const color=tool===i ? gold : over ? cream : '#fff9e9b8'
      icon(['chopsticks','skimmer','spoon'][i],x+10,y+11,color)
      text(tools[i],x+19,y+11,color,'left')
      text(i+1,x+46,y+11,'#ffffff99')
      if (tool===i) box(x+5,y+22,44,1,gold,0)
    }
    if (hover===7 || g.emptyCup) {
      const {x,y}=layout.drink
      drawCoin(x-11,y-35)
      text(String(wallet.coins),x-1,y-35,gold,'left')
    }
    const msg=!held && t<noticeUntil ? notice : hint()
    if (lastHint!==msg) {
      lastHint=msg
      hintTime=t
    }
    if (t-hintTime<5 || g.index===0 || held) {
      ui.globalAlpha=g.index===0 || held ? 1 : min(1,5-(t-hintTime))
      const width=msg.length*10+12
      box(256-width/2,214+dy,width,16,'#140e14c9')
      text(msg,256,222+dy,cream,'center',8)
      ui.globalAlpha=1
    }
  }
  if (!held) plateLabels(g,layout,hover,needs,scene==='play')
  if (tip) text(tip,right-12,38,cream,'right',8)
}

function dim() {
  box(-pad,0,w,h,'#100d10c9',0)
  actions=[]
  hovering=false
}

function pausePanel() {
  dim()
  const y = off+27
  box(97,y,318,234,'#211d1bf7',4)
  smallButton(112,y+9,'shop','火锅小铺',openShop)
  smallButton(375,y+9,muted?'muted':'audio','声音',toggleMute)
  text(scene==='ready' ? '涮锅指南' : '暂停歇筷',256,y+22,gold,'center',20)
  const tips = [
    '点桌上菜盘下锅，或拖到锅里选位置。慢菜先下。',
    '点火焰或按上下键调火。升降温都需要时间。',
    '绿条最佳，黄条可吃。按单捞菜，超时会扣分。',
    '1 筷子夹菜。2 漏勺托起沉底食材和大蟹。',
    g.side?'3 汤勺捞豆腐、丸子。Q 红具，E 白具。':'3 汤勺捞丸子、豆腐、水饺和蛋，也能化冰。',
    g.side?'换汤扣 5 秒。全红后换汤才清空右锅。':'按 D 喝饮料加时。点空杯用 10 金币续杯。',
    '送齐所有订单并达到目标分数，拿三星赚金币。',
  ]
  tips.forEach((str,i)=>text(str,124,y+47+i*18, i>=3 && i<=5 ? gold : cream,'left'))
  text('本锅提示   '+hint(),256,y+179,green)
  button(112,y+198,86,'道馆地图',()=>openPanel('map'))
  button(213,y+198,86,'重新开局',()=>load(g.index))
  button(314,y+198,86,scene==='ready'?'知道了':'继续涮锅',()=>openPanel(),true)
}

function results() {
  const won = rating(g)===3
  const last = won && g.index===menu.length-1
  const mastered = last && progress.every(n=>n===3)
  const y = off+44
  dim()
  box(120,y,272,200,'#211d1bf7',4)
  text(mastered?'火锅大宗师':won?'三星通关':g.completed===g.total?'火候差一点':'时间到啦',256,y+24,gold,'center',20)
  for (let i=0;i<3;i++) star(211+42*i,y+56,i<rating(g),3)
  if (unlockedKit>=0) text('新器具  '+kits[unlockedKit].name+'  已解锁',256,y+76,green)
  text('得分 '+g.score+' / '+g.target+'    完美 '+g.perfects+' 次    最高连击 '+g.bestCombo,256,y+91)
  const rest = g.total-g.completed
  text(mastered?'十二道馆全部点亮，收齐 108 颗星！':won && import.meta.review?'本次试玩不写入存档':won?'解锁下一锅  '+menu[g.index+1].name:
    rest?'还差 '+rest+' 单，试试多份同煮':'已全部出餐，火候再准一些就能三星',256,y+111,won?green:gold)
  if (paid) {
    drawCoin(193,y+131)
    text('+'+paid+'    余额 '+wallet.coins,206,y+131,gold,'left')
    button(291,y+120,52,'小铺',openShop)
  }
  if (storageWarning) text('浏览器不允许存储，本次进度只在当前页面有效',256,y+148)
  else if (g.found.length) text('隐藏拼盘 '+g.found.length+' 份   额外 +'+60*g.found.length+' 分',256,y+148,green)
  button(133,y+157,74,'道馆地图',()=>openPanel('map'))
  button(219,y+157,74,'再来一锅',()=>load(g.index))
  button(305,y+157,74,last?'看图鉴':won?'下一关':'查看指南',()=>{
    if (last) visit(0,'book')
    else if(won) depart(g.index+1,true)
    else { load(g.index);openPanel('pause') }
  },true)
}

function depart(index,enter=false) {
  overlay='map'
  preview=null
  if (enter && floor(index/3)===g.region) return load(index)
  const from=enter ? destination(g.region) : location
  walk=trip(from,index,t,enter)
  music()
}

function mapScreen() {
  r(-pad,0,w,h,'#162f3a')
  ctx.save()
  ctx.translate(0,off)
  const active=floor(unlocked()/3)
  const hover=nodes.findIndex(([x,y])=>Math.abs(px-x)<16 && Math.abs(py-off-y-3)<17)
  const selected=walk?.index!=null?floor(walk.index/3):hover<0?standing:hover
  drawWorld(ctx,t,active,selected)
  location=traveller(t,location,walk)
  ctx.restore()
  present(pad)
  shade(-pad,0,w,54,.77)
  shade(-pad,h,w,-40,.66)
  text('疯狂火锅',256,off+18,cream,'center',15,true)
  star(440,off+19,true,.87)
  text(progress.reduce((a,b)=>a+b,0)+' / 108',452,off+19,cream,'left')
  nodes.forEach(([x,y],i)=>{
    const locked=i>active
    const over=area(x-16,y-14+off,32,34,()=>depart(i===active?unlocked():i*3),regions[i])
    const hasFocus=i===selected || over
    box(x-13,y+9+off,26,12,hasFocus?'#fee5ac':'#182228cf')
    text(regions[i],x,y+15+off,hasFocus?ink:cream,'center',7.5)
    if (locked && hasFocus) icon('lock',x+19,y+14+off)
  })
  const province=provinceAt(px,py-off)
  if (province && hover<0) hovering=true
  const s=walk ? '前往'+(walk.index===null ? provinceAt(...walk.end) : regions[selected]) : hover>=0
    ? menu.slice(hover*3,hover*3+3).map(l=>l.name).join('   ·   ') : province || '点击地图行走，选择道馆挑战'
  text(s,256,off+275,cream,'center',8)
  button(6,off+6,50,'返回',()=>openPanel())
  if (walk && t-walk.now>walk.duration+.24) {
    const {index,enter}=walk
    walk=null
    if (index===null) return
    standing=floor(index/3)
    if (enter) load(index)
    else visit(index)
  }
}

function gallery() {
  const i=preview.index, l=preview.level
  const top=off+28
  if (overlay!=='book') {
    shade(-pad,0,w,72,.85)
    shade(-pad,h,w,-52,.91)
    title(preview)
    button(365,8,65,'道馆地图',()=>openPanel('map'))
    button(433,8,65,'返回游戏',()=>openPanel())
    const y=h-36
    button(1,y,46,'上一锅',()=>visit(i-1))
    button(465,y,46,'下一锅',()=>visit(i+1))
    button(163,y,86,'风味图鉴',()=>visit(i,'book'))
    if (i<=unlocked()) button(263,y,86,'进入挑战',()=>load(i),true)
    else {
      icon('lock',275,y+11,gold)
      text('待上关三星',310,y+11,gold)
    }
    return
  }
  dim()
  box(76,top,360,232,'#211d1bf5',4)
  text((i>=33?'幻想篇':l.place)+' · '+l.name,256,top+26,cream,'center',16,true)
  const lines=l.note.match(/.{1,30}/gu)
  lines.forEach((v,j)=>text(v,105,top+51+15*j,cream,'left',9))
  l.items.forEach((id,j)=>{
    const x=118+46*j
    drawFood(ui,id,x,top+105)
    text(foods[id][0],x,top+128)
    text(id==='crab'?'漏勺 + 筷':tools[toolFor(id)],x,top+143,gold,'center',8)
  })
  const grades=[['raw','夹生'],['good','可捞'],['perfect','完美'],['burnt','煮老']]
  grades.forEach(([grade,label],j)=>{
    const x=166+j*60
    box(x-21,top+171,15,3,gaugeColors[grade],0)
    text(label,x+9,top+173,cream)
  })
  button(96,top+194,68,'上一锅',()=>visit(i-1,'book'))
  button(172,top+194,80,'看锅',()=>visit(i))
  button(260,top+194,80,'返回游戏',()=>openPanel(),true)
  button(348,top+194,68,'下一锅',()=>visit(i+1,'book'))
}

function draw(now) {
  const dt = min(.1,(now-last)/1000)
  last = now
  t += dt
  actions = []
  hovering = false
  tip = ''
  if (!overlay && scene==='play') advance(dt)
  if (!overlay && scene==='ready') advanceFire(g,dt)
  const playing=scene==='play'
  const atTable=!overlay && (playing || scene==='ready')
  const hover=atTable && !held ? tableHit(px,py) : -1
  if (hover>=0 && (hover!==7 || playing)) hovering=true
  const inPot = Math.hypot((px-256)/133,(py-131-dy)/80)<1
  const target = playing && !overlay && !held && inPot ? pick(g,px,py-dy,tool) : null
  const focus = target?.entry?.at>t || (g?.side && target && effects.some(e=>e.slot===target.n && t-e.born<.75)) ? null : target
  if (overlay==='equipment') {
    drawEquipment(t,w,h,area,button,{wallet,progress,kit,selected,select:i=>{selected=i},purchase:()=>purchaseKit(selected),equip,back})
  } else if (import.meta.review && overlay==='studio') {
    lab.drawWorkshop(study,t,dt,w,h,area,button,applyWorkshop,back,{reviewing:true,wallet,progress,purchase:()=>purchaseKit(study.kit)})
    text(version,302,15,'#d0b7a5')
  } else if (scene==='title') titleScreen()
  else if (overlay==='map') mapScreen()
  else if (preview) {
    kitchen(preview,t,w,h,dy,false,null)
    present(pad)
    gallery()
  } else {
    const needs=g.level.items.map(id=>needed(g,id))
    const sipPhase=t-sipStart
    const table={hover,held:held?.index ?? -1,needed:needs,active:playing,full:!g.emptyCup,
      sip: sipPhase>0 && sipPhase<1 ? sipPhase : 0}
    if(g.side) {
      const difference=g.stain-(g.stainView||0)
      g.stainView=(g.stainView||0)+min(dt,max(-dt,difference))
    }
    kitchen(g,t,w,h,dy,playing,focus,table)
    effects = effects.filter(e=>t-e.born<1.2)
    feedback(effects,t,dy)
    if (!overlay && scene!=='end') {
      if (held?.piece) utensil(g,px,py-dy,dy,held.tool,null,.5,t)
      else if (held) carriedFood(g.level.items[held.index],px,py,t,kit,sideAt(g,px,py-dy))
      else if (inPot && !(playing && g.level.kind!=='beijing' && py<58 && px>=217 && px<326)) {
        const jab=max(0,1-(t-poke)*3.8)
        utensil(g,px,py-dy,dy,jab?actionTool:tool,jab?null:focus,jab,t)
      }
      else if (scene==='ready' && hover<0) utensil(g,304,132+sin(t*2)*2,dy,tool,null,0,t)
    }
    present(pad)
    if (overlay==='shop') {
      dim()
      drawShop(wallet,off,area,purchase,back,shopNotice,scene==='ready'?openEquipment:null)
    } else if (overlay==='pause') pausePanel()
    else if (scene==='end') {
      actions=[]
      if (t-endTime>.65) results()
    } else hud(hover,needs)
  }
  const view = (overlay || scene) + (preview?.index ?? g?.index ?? '')
  if (previousView !== view) {
    if (previousView) transition = t
    previousView = view
  }
  if (transition && t-transition < .2) {
    ui.globalAlpha = .42 * (1 - (t-transition)/.2)**2
    box(-pad,0,w,h,ink,0)
    ui.globalAlpha = 1
  }
  canvas.style.cursor = held ? 'none' : hovering ? 'pointer' : atTable && inPot ? 'none' : 'default'
  requestAnimationFrame(draw)
}

function pointer(e) {
  if (held && e.pointerId!==held.pointerId) return
  const bounds=canvas.getBoundingClientRect()
  px = (e.clientX-bounds.left) * w/bounds.width-pad
  py = (e.clientY-bounds.top) * h/bounds.height
}
canvas.addEventListener('pointermove',e=>{
  pointer(e)
  if (scene==='title') {
    const i=actions.findIndex(a=>px>=a.x && py>=a.y && px<a.x+a.width && py<a.y+a.height)
    if (i>=0) titleChoice=i
  }
})
canvas.addEventListener('pointerleave',()=>{if(!held) px=py=-500})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointerdown',e=>{
  if (held && e.pointerId!==held.pointerId) {
    const b=canvas.getBoundingClientRect()
    if (tableHit((e.clientX-b.left)*w/b.width-pad,(e.clientY-b.top)*h/b.height)===7) supply('drink')
    return
  }
  pointer(e)
  music()
  const hit = actions.find(a=>px>=a.x && py>=a.y && px<a.x+a.width && py<a.y+a.height)
  if (hit && e.button===0) {
    sound('click')
    actions = []
    hit.action()
  } else if (overlay==='map' && e.button===0 && provinceAt(px,py-off)) {
    walk=trip(location,null,t,false,[px,py-off])
  } else if (!overlay && (scene==='ready' || scene==='play') && e.button===0) {
    const index=tableHit(px,py)
    if (index===7) supply('drink')
    else if (index>=0) {
      held={index,pointerId:e.pointerId,x:px,y:py}
      canvas.setPointerCapture(e.pointerId)
    } else if (g.side && scene==='play') {
      const piece=pick(g,px,py-dy,tool)
      if (!piece || piece.entry?.at>t) return
      if (piece===g.fish) return serve(tool,piece)
      held={piece,tool,pointerId:e.pointerId,x:px,y:py}
      canvas.setPointerCapture(e.pointerId)
    } else serve(tool)
  } else if (e.button===2) serve(1)
})
canvas.addEventListener('pointerup',e=>{
  if (!held || held.pointerId!==e.pointerId || e.button!==0) return
  pointer(e)
  const {index,x,y,piece,tool:heldTool}=held
  held=null
  const aimed=Math.hypot((px-256)/124,(py-131-dy)/71)<=1
  if (piece) {
    const moved=Math.hypot(x-px,y-py)>6
    if(moved && !aimed) return
    const blocked=moved && transfer(g,piece,px,py-dy)
    if(blocked) {
      sound('miss')
      return say(blocked.text)
    }
    return serve(heldTool,piece)
  }
  if (aimed || Math.hypot(x-px,y-py)<6 || tableHit(px,py)===index) drop(index,px,py,aimed)
})
canvas.addEventListener('lostpointercapture',e=>{
  if (held?.pointerId===e.pointerId) held=null
})
window.addEventListener('keydown',e=>{
  if (e.repeat) return
  if (overlay==='equipment') {
    if (e.key==='Escape') back()
    else if (e.key==='Enter') equip()
    else if (e.key==='ArrowLeft') selected=(selected+kits.length-1)%kits.length
    else if (e.key==='ArrowRight') selected=(selected+1)%kits.length
    else if (/^[0-9]$/.test(e.key)) selected=(Number(e.key)+9)%10
    else if (e.key.toLowerCase()==='m') toggleMute()
    else return
    e.preventDefault()
    actions=[]
    return
  }
  if (import.meta.review && overlay==='studio') {
    if (e.key==='Escape') back()
    else if (e.key==='Enter') applyWorkshop()
    else if (e.key.toLowerCase()==='m') toggleMute()
    else if (!lab.keypress(study,e.key)) return
    e.preventDefault()
    actions=[]
    return
  }
  if (scene==='title') {
    if (e.key==='Escape' && overlay==='reset') selectTitle(0)
    else if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      if (hasSave) titleChoice=1-titleChoice
    } else if (e.key==='Enter' || e.code==='Space') {
      e.preventDefault()
      actions=[]
      selectTitle(titleChoice)
    }
    return
  }
  if (e.key==='Escape') back()
  else if (e.key.toLowerCase()==='m') toggleMute()
  else if (!overlay && scene!=='end' && ['ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault()
    adjustFire(g.fire+(e.key==='ArrowUp'?1:-1))
  } else if (e.code==='KeyQ' || e.code==='KeyE') selectSide(e.code==='KeyQ'?'red':'white')
  else if (e.code==='KeyD') supply('drink')
  else if (e.code==='KeyF') supply('chill')
  else if (e.code==='KeyG') supply('lift')
  else if (!overlay && scene!=='end' && ['1','2','3'].includes(e.key)) {
    tool = Number(e.key)-1
    sound('click')
  } else if (e.code==='Space' && !overlay) {
    e.preventDefault()
    if (scene==='ready') begin()
    else serve(1)
  }
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && scene==='play' && !overlay) openPanel('pause')
  music()
})
window.addEventListener('resize',resize)
resize()
document.fonts.load('10px Pixel').then(async()=>{
  if (import.meta.review) {
    lab=await import('./render/workshop.js')
    load(2)
    openWorkshop(true)
  }
  requestAnimationFrame(draw)
})
