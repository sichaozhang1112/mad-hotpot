import { brothColor } from './render/pots/pot.js'
import { canvas as pixels, ctx, r } from './render/art.js'
import { canvas, ui, box, text, icon, star, cream, gold, green, ink, shade, present } from './render/interface.js'
import { destination, trip, traveller } from './map/journey.js'
import { kitchen, utensil, feedback } from './render/kitchen.js'
import { drawFood, foodSize } from './render/food.js'
import { tools, regions, foods, menu } from './game/menu.js'
import { roundFor, rating, tick, pick, useTool, toolFor } from './game/game.js'
import { drawWorld, nodes, provinceAt } from './map/world.js'
import { setAudio, sound } from './audio.js'

const { max, min, round, floor, sin } = Math
const saveKey = 'mad-hotpot-v1'
let progress = menu.map(() => 0), muted = false, storageWarning = false
try {
  const saved = JSON.parse(localStorage.getItem(saveKey))
  if (saved) {
    muted = !!saved.muted
    progress = progress.map((_,i) => [1,2,3].includes(saved.stars[i]) ? saved.stars[i] : 0)
  }
} catch { storageWarning = true }
function save() {
  try { localStorage.setItem(saveKey,JSON.stringify({ muted, stars:progress })) }
  catch { storageWarning = true }
}
function unlocked() {
  const i = progress.findIndex(n => n !== 3)
  return i === -1 ? menu.length-1 : i
}

let g = roundFor(unlocked()), scene = 'ready', overlay = '', tool = 0, preview
let w, h, pad, dy, off, orderX, px = -500, py = -500, t = 0, last = 0, poke = -1, actionTool = 0
let actions = [], effects = [], hovering = false, tip = '', endTime = 0
let transition = 0, previousView = ''
let standing = g.region, location = destination(standing), walk, lastHint = '', hintTime = 0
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
  setAudio(!muted && !document.hidden && overlay !== 'pause',preview?.region ?? g.region)
}
function toggleMute() {
  muted = !muted
  save()
  music()
}
function load(index) {
  if (index>unlocked()) return
  g = roundFor(index)
  standing = g.region
  location = destination(standing)
  walk = null
  lastHint = ''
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
  progress[g.index] = max(progress[g.index],n)
  save()
  sound(n===3?'win':'lose')
  scene = 'end'
  endTime = t
}
function openPanel(name='') {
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
  if (overlay==='visit') openPanel('map')
  else if (overlay==='book') visit(preview.index)
  else if (overlay) openPanel()
  else if (scene !== 'end') openPanel('pause')
}
function serve(which) {
  if (scene !== 'play' || overlay) return
  const p = pick(g,px,py-dy,which)
  poke = t
  actionTool = which
  const e = useTool(g,p,which)
  if (!e) return
  sound(e.sound)
  const row = Object.keys(g.order).indexOf(p.id)
  effects.push({...e,broth:brothColor(g.level.kind,p.x,p.y,g.index),x:p.x,y:p.y,angle:p.angle,id:p.id,born:t,dest:row<0?20:24+row*19})
  if (g.ended) finish()
}

function title(game) {
  const x=orderX+8
  const {place,name}=game.level
  const opening = game===g && game.index===0
  const chapter = pad2(game.index+1)+'  /  '+place
  text(opening ? chapter+' · '+name : chapter,x,19,gold,'left')
  text(opening ? '疯狂火锅' : name,x-1,39,cream,'left',19)
}

function orders() {
  const x=orderX
  box(x,11,77,65,'#1c1415b5',3)
  Object.keys(g.order).forEach((id,i) => {
    const y = 24+i*19
    const needed = Math.ceil((g.total-i)/3)
    const done = !g.order[id]
    const [a,b] = foodSize(id)
    ui.globalAlpha=done?.55:1
    drawFood(ui,id,x+14,y,0,min(17/a,14/b))
    text(foods[id][0],x+23,y,cream,'left',8)
    ui.globalAlpha=1
    if (done) icon('check',x+62,y,green)
    else text((needed-g.order[id])+'/'+needed,x+71,y,gold,'right',8)
  })
  text(clock(g.left),256,20,g.left<=10?'#ffb293':cream,'center',15)
  text(g.score+' / '+g.target,256,34,gold,'center',8)
}

function hint() {
  const { level, index, elapsed, order } = g
  if (Object.values(order).every(n=>!n)) return '菜单已齐！再捞几口补足分数'
  if (g.flare) return '火力全开！升温加速'
  if (g.pieces.some(p=>p.frozen)) return '用汤勺点击冰块解冻'
  if (g.fish?.mud>.55 && !g.fish.stunned) return '漏勺拍鱼，让汤变清'
  if (tool===1) return '点食材托住五秒，再切工具捞取'
  if (tool===2) return '可捞丸子、豆腐、水饺和蛋'
  if (order.crab) return '漏勺托住大蟹，再用筷子夹'
  if (index===0) {
    if (order.beef) return '等肥牛卷的蓝条变绿，再点它夹起'
    if (order.bok) return '用筷子夹起绿条青菜'
    return '花菇也要绿条！煮老变红会扣分'
  }
  if (index===1 && order.ball) return '按 3 换汤勺，鱼丸沉底也能捞'
  if (level.kind==='grid') return '中间火旺，四角慢炖'
  if (level.kind==='dual') return '红汤煮得快，清汤煮得慢'
  if (level.trick==='sink') return '食材沉底了？右键或漏勺托起'
  if (level.trick==='heat' && elapsed%10>5) return '当心！马上升温'
  if (level.trick==='whirl') return '汤底起旋，里外反向转'
  if (level.items.includes('star')) return '捞到熟星星，加 4 秒'
  return '绿条最香！右键可托起沉底食材'
}

function hud() {
  const right = 503 + min(pad,45)
  shade(-pad,0,w,73,.8)
  shade(-pad,h,w,-53,.76)
  if (scene==='ready') {
    title(g)
    smallButton(right-101,8,'map','道馆地图',()=>openPanel('map'))
    smallButton(right-75,8,'book','火锅图鉴',()=>visit(g.index,'book'))
    smallButton(right-49,8,muted?'muted':'audio',muted?'打开声音':'关闭声音',toggleMute)
    smallButton(right-23,8,'help','玩法',()=>openPanel('pause'))
    const y=h-36
    const hover=area(215,y,82,24,begin,'开涮')
    box(215,y,82,24,hover?'#fffdf4':'#f7e9cd',1.2)
    text('开 涮',248,y+12,ink)
    icon('next',278+(hover?2:0),y+12,ink)
  } else {
    orders()
    smallButton(right-23,8,'pause','暂停',()=>openPanel('pause'))
    if (g.combo>=2) text(g.combo+' 连击',right-30,20,gold,'right')
    const y=h-33
    box(162,y,188,23,'#130e14bb',3)
    for (let i=0;i<3;i++) {
      const x=166+i*60
      const over = area(x,y-2,60,27,()=>{tool=i},tools[i])
      const color=tool===i ? gold : over ? cream : '#fff9e9b8'
      icon(['chopsticks','skimmer','spoon'][i],x+15,y+11,color)
      text(tools[i],x+26,y+11,color,'left',8)
      text(i+1,x+53,y+11,'#ffffff99','center',6)
      if (tool===i) box(x+10,y+22,40,1,gold,0)
    }
    const msg=hint()
    if (lastHint!==msg) {
      lastHint=msg
      hintTime=t
    }
    if (t-hintTime<5 || g.index===0) {
      ui.globalAlpha=g.index===0 ? 1 : min(1,5-(t-hintTime))
      const width=msg.length*10+12
      box(256-width/2,214+dy,width,16,'#140e14c9')
      text(msg,256,222+dy,cream,'center',8)
      ui.globalAlpha=1
    }
  }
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
  smallButton(375,y+9,muted?'muted':'audio','声音',toggleMute)
  text(scene==='ready' ? '涮锅指南' : '暂停歇筷',256,y+22,gold,'center',20)
  const tips = [
    '完成三项订单并达到目标分数，就能三星过关。',
    '食材的蓝条变绿时最香，黄条也能得分。',
    '生的和煮老的会断连击、扣分，还会损失两秒。',
    '1  筷子   夹起浮在汤面的肉、蔬菜和海鲜。',
    '2  漏勺   托起沉底食材和大蟹，再换筷子。',
    '3  汤勺   捞丸子、豆腐、水饺和蛋，也能化冰。',
    '点击或轻触捞取，右键可直接使用漏勺。',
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
  const y = off+44
  dim()
  box(120,y,272,200,'#211d1bf7',4)
  text(last?'火锅大宗师':won?'三星通关':'时间到啦',256,y+24,gold,'center',20)
  for (let i=0;i<3;i++) star(211+42*i,y+56,i<rating(g),3)
  text('得分 '+g.score+' / '+g.target+'    完美 '+g.perfects+' 次    最高连击 '+g.bestCombo,256,y+91)
  const rest = Object.keys(g.order).filter(k=>g.order[k]).map(k=>foods[k][0]+'×'+g.order[k]).join('  ')
  text(last?'十二道馆全部点亮，收齐 108 颗星！':won?'解锁下一锅  '+menu[g.index+1].name:
    rest?'还差  '+rest:'再多捞几口，凑够 '+g.target+' 分',256,y+118,won?green:gold)
  if (storageWarning) text('浏览器不允许存储，本次进度只在当前页面有效',256,y+140)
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
    button(12,y,60,'上一锅',()=>visit(i-1))
    button(440,y,60,'下一锅',()=>visit(i+1))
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
    text(foods[id][1]+' 秒',x,top+141,gold,'center',8)
    text(id==='crab'?'漏勺 + 筷':tools[toolFor(id)],x,top+154,'#d3c6b6','center',8)
  })
  text('这里的秒数是游戏设定，请勿用于实际烹饪',256,top+178,'#b5aba0','center',7)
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
  const playing = scene==='play'
  if (!overlay && playing) {
    tick(g,dt)
    if (g.ended) finish()
  }
  const inPot = Math.hypot((px-256)/133,(py-131-dy)/80)<1
  const focus = playing && !overlay && inPot ? pick(g,px,py-dy,tool) : null
  if (overlay==='map') mapScreen()
  else if (preview) {
    kitchen(preview,t,w,h,dy,false,null)
    present(pad)
    gallery()
  } else {
    kitchen(g,t,w,h,dy,playing,focus)
    effects = effects.filter(e=>t-e.born<1.2)
    feedback(effects,t,dy,orderX)
    if (!overlay && scene!=='end') {
      if (inPot) {
        const jab=max(0,1-(t-poke)*3.8)
        utensil(g,px,py-dy,dy,jab?actionTool:tool,jab?null:focus,jab)
      }
      else if (scene==='ready') utensil(g,304,132+sin(t*2)*2,dy,tool,null,0)
    }
    present(pad)
    if (overlay==='pause') pausePanel()
    else if (scene==='end') {
      actions=[]
      if (t-endTime>.65) results()
    } else hud()
  }
  const view = (overlay || scene) + (preview?.index ?? g.index)
  if (previousView !== view) {
    if (previousView) transition = t
    previousView = view
  }
  if (transition && t-transition < .2) {
    ui.globalAlpha = .42 * (1 - (t-transition)/.2)**2
    box(-pad,0,w,h,ink,0)
    ui.globalAlpha = 1
  }
  canvas.style.cursor = hovering ? 'pointer' : !overlay && inPot && scene!=='end' ? 'none' : 'default'
  requestAnimationFrame(draw)
}

function pointer(e) {
  const bounds=canvas.getBoundingClientRect()
  px = (e.clientX-bounds.left) * w/bounds.width-pad
  py = (e.clientY-bounds.top) * h/bounds.height
}
canvas.addEventListener('pointermove',pointer)
canvas.addEventListener('pointerleave',()=>{px=py=-500})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointerdown',e=>{
  pointer(e)
  music()
  const hit = actions.find(a=>px>=a.x && py>=a.y && px<a.x+a.width && py<a.y+a.height)
  if (hit && e.button===0) {
    sound('click')
    actions = []
    hit.action()
  } else if (overlay==='map' && e.button===0 && provinceAt(px,py-off)) {
    walk=trip(location,null,t,false,[px,py-off])
  } else if (scene==='ready' && e.button===0 && pick(g,px,py-dy,tool)) begin()
  else if (e.button===0 || e.button===2) serve(e.button===2?1:tool)
})
window.addEventListener('keydown',e=>{
  if (e.repeat) return
  if (e.key==='Escape') back()
  else if (e.key.toLowerCase()==='m') toggleMute()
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
document.fonts.load('10px Pixel').then(()=>requestAnimationFrame(draw))
