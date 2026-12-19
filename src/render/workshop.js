import { ctx, r, oval, glow, toolIcon } from './art.js'
import { ui, present, shade, text, box, gold, cream, ink, green } from './interface.js'
import { drawFood } from './food.js'
import { drawTavern } from './tavern.js'
import { kitchen, feedback } from './kitchen.js'
import { boils, brothColor } from './pots/pot.js'
import { kits, catchWindow, expired } from '../game/skills.js'
import { fireControl, fires, speed } from './fire.js'
import { ownsKit, kitOffer } from '../game/shop.js'
import { drawCoin } from './shop.js'
import { tools, menu, foods } from '../game/menu.js'
import { addFood, position, roundFor, useTool, advanceFire, setFire, cookSeconds } from '../game/game.js'
import { sound } from '../audio.js'

const tabs=['火候试锅','器具套装','章鱼火候','连捞练习']
const pots=[2,25,0,6,13,14,26,33,34,35]
const samples=[
  { index:0, items:['beef','shrimp','lotus'] },
  { index:13, items:['octopus','scallop','shrimp'] },
  { index:0, items:['shiitake','lotus','bok'] },
]
const number=n=>String(n+1).padStart(2,'0')

function prep(sample) {
  const game=roundFor(sample.index)
  game.fish=null
  const positions=[[182,147],[258,104],[326,151]]
  for (const [i,id] of sample.items.entries()) {
    const p=addFood(game,id)
    ;[p.x,p.y]=positions[i]
    p.angle=0
    p.age=p.time
  }
  return {game,effects:[]}
}

export function workshop(boil,kit,index,level,auto) {
  const fire=auto?0:level
  return { page:0,boil,kit,index,food:true,zoom:false,recipe:0,trial:prep(samples[0]),
    auto,runTime:0,gallery:false,burner:{fire,intensity:fire/4} }
}

function chooseFire(w,level) {
  w.auto=false
  setFire(w.burner,Math.min(4,Math.max(0,level)))
}

function cycle(w,delta) {
  if (!w.page && !w.gallery) chooseFire(w,w.burner.fire+delta)
  else if (w.page<2) {
    const key=w.page?'kit':'boil'
    w[key]=(w[key]+delta+10)%10
  } else if (w.page===3) {
    w.recipe=(w.recipe+delta+samples.length)%samples.length
    w.trial=prep(samples[w.recipe])
  }
}

export function keypress(w,key) {
  const burner=!w.page && !w.gallery
  if (burner && ['ArrowDown','ArrowUp'].includes(key)) cycle(w,key==='ArrowUp'?1:-1)
  else if (key==='ArrowLeft' || key==='ArrowRight') cycle(w,key==='ArrowLeft'?-1:1)
  else if (burner && /^[1-5]$/.test(key)) chooseFire(w,Number(key)-1)
  else if (!burner && w.page<2 && /^[0-9]$/.test(key)) w[w.page?'kit':'boil']=(Number(key)+9)%10
  else return false
  return true
}

function demoPot(w,t,h,pad,off,dt) {
  if(!w.gallery) {
    if(w.auto) {
      w.runTime+=dt
      const phase=Math.floor(w.runTime/1.25)%8
      setFire(w.burner,Math.min(phase,8-phase))
    }
    advanceFire(w.burner,dt)
  }
  if (w.demo?.index!==w.index || w.food!==!!w.demo.pieces.length) {
    const g=w.demo=roundFor(w.index)
    g.fish=null
    const divided=['beijing','dual','grid'].includes(g.level.kind)
    if(w.food) for(const id of g.level.items.slice(0,divided?7:5)) {
      if(g.side) addFood(g,id,g.pieces.length%2?315:196,131)
      else addFood(g,id)
    }
    for(const p of g.pieces) {
      if(!divided) p.n=Math.floor(p.n*8/5)
      p.age=p.time*.8
    }
  }
  const g=w.demo
  g.elapsed=t
  g.intensity=w.burner.intensity
  g.kit=w.kit
  position(g)
  kitchen(g,t,512+pad*2,h,off,false,null,{},w.gallery?w.boil:undefined)
  if (w.zoom) {
    const width=512+pad*2
    const scale=Math.min(2,(h-24)/142)
    ui.drawImage(ctx.canvas,width/2-width/(2*scale),131+off-h/(2*scale),width/scale,h/scale,-pad,0,width,h)
  } else present(pad)
}

function bench(w,t,h,pad,off,octopus) {
  drawTavern(ctx,t,512+pad*2,h,octopus?4:0)
  r(-pad,0,512+pad*2,h,'#0f0713ad')
  ctx.save()
  ctx.translate(0,off)
  r(29,77,454,134,'#241321')
  for(let y=79;y<208;y+=4) {
    r(31,y,450,4,'#51262a')
    r(31,y,450,1,'#78372a')
    r(31,y+3,450,1,'#341621')
  }
  for(const x of [37,41,470,474]) r(x,78,1,131,'#ba7343')
  for(let i=0;i<3;i++) {
    const x=114+i*142
    const phase=t*2.8+i*2
    glow(x,139,83,'#ff9e3244')
    if (octopus) {
      oval(x,156,57,30,'#140d1d')
      oval(x,153,56,29,'#c29965')
      oval(x,150,56,28,'#fff2c9')
      oval(x,150,49,25,'#315675')
      oval(x,150,46,23,'#ffedc5')
      oval(x,154,42,16,'#d6b47b')
      drawFood(ctx,'octopus',x,134+2*Math.cos(phase),.22*Math.sin(t*1.5),2.75,[0,.5,1][i],Math.round(2*Math.sin(t*5)))
    } else {
      oval(x-26,176,34,7,'#200e1980')
      ctx.save()
      ctx.translate(x-35,167+Math.round(3*Math.sin(phase)))
      ctx.scale(1.23,1.23)
      toolIcon(i,0,0,Math.max(0,Math.sin(phase))**3,w.kit,t)
      ctx.restore()
    }
  }
  ctx.restore()
  present(pad)
  for(let i=0;i<3;i++) text(octopus?['生鲜','转色','刚好'][i]:tools[i],114+i*142,198+off,cream)
}

function drill(w,t,h,pad,off,area) {
  const {game:g}=w.trial
  const trial=w.trial
  kitchen(g,t,512+pad*2,h,off,false,null)
  feedback(trial.effects.filter(e=>t-e.born<1.2),t,off)
  present(pad)
  const elapsed=trial.start==null?0:t-trial.start
  for(const p of g.pieces) {
    const x=p.x, y=p.y+off
    if (expired(elapsed)) continue
    const hover=area(x-25,y-23,50,46,()=>{
      trial.start??=t
      g.handTime=t-trial.start
      const e=useTool(g,p,0)
      trial.effects.push({...e,...p,broth:brothColor(g.level.kind,x,p.y,g.index),born:t,destX:x,dest:72})
      trial.effect=e.secret
      sound(e.secret?'secret':'good')
    })
    const color=hover?'#fff':gold
    const d=hover?16:19+Math.round(1.5*Math.sin(4*t))
    for(const i of [-1,1]) for(const j of [-1,1]) {
      box(x+i*d-(i>0?5:0),y+j*14-(j>0?2:0),5,2,color,0)
      box(x+i*d-(i>0?2:0),y+j*14-(j>0?5:0),2,5,color,0)
    }
  }
  const bonus=trial.effect
  const message=bonus?bonus.name+'  +60 分 · '+bonus.text
    : expired(elapsed)?'超时啦，点重试再来一次':trial.start==null?'菜已煮好，'+catchWindow+' 秒内点完三份，第一下开始计时'
    : '已捞 '+(3-g.pieces.length)+'/3   剩余 '+Math.max(0,catchWindow-elapsed).toFixed(1)+' 秒'
  box(121,off+211,270,19,'#1c1019db')
  text(message,256,off+220,bonus?green:cream)
}

function kitCounter(w,h,area,{wallet,progress,purchase,reviewing},owned) {
  const {price,stars}=kitOffer(w.kit)
  const total=progress.reduce((a,b)=>a+b,0)
  drawCoin(38,48)
  const unit=reviewing?'试玩币':'金币'
  text(unit+' '+wallet.coins,49,48,gold,'left')
  text('累计 '+total+' 星',468,48,cream,'right')
  if(owned) {
    text(w.kit===0?'初始赠送':'已解锁',256,h-65,green)
    return
  }
  text(stars+' 星免费解锁   或',244,h-65,cream,'right')
  const afford=wallet.coins>=price
  const hover=afford && area(253,h-76,116,21,purchase)
  box(253,h-75,116,19,afford?hover?cream:gold:'#201621ed')
  text(afford?'花 '+price+' '+unit+'购买':price+' '+unit+' · 还差 '+(price-wallet.coins),311,h-65,afford?ink:'#ffce96')
}

export function drawWorkshop(w,t,dt,width,h,area,button,apply,back,market) {
  const {reviewing,wallet,progress}=market
  const pad=(width-512)/2, off=Math.floor((h-288)/2)
  if (w.page===0) demoPot(w,t,h,pad,off,dt)
  else if(w.page===3) drill(w,t,h,pad,off,area)
  else bench(w,t,h,pad,off,w.page===2)
  shade(-pad,0,width,82,.96)
  shade(-pad,h,width,-65,.98)
  box(-pad,h-34,width,34,'#190f1ba6',0)
  tabs.forEach((label,i)=>{
    const x=8+64*i
    const over=area(x,4,62,23,()=>{w.page=i})
    text(label,x+31,15,w.page===i||over?gold:cream)
    if(w.page===i) box(x+9,24,44,1,gold,0)
  })
  button(348,4,46,'返回',back)
  const owned=ownsKit(wallet,progress,w.kit)
  if(!owned && !reviewing && w.page===1) text('解锁后可装备',450,15,'#cead9c')
  else button(398,4,104,reviewing?'应用并试玩':owned?'应用到本关':'查看解锁',apply,true)
  if(!w.page) {
    button(10,h-31,82,'换锅 · '+menu[w.index].name,()=>{w.index=pots[(pots.indexOf(w.index)+1)%pots.length]})
    button(420,h-31,83,w.zoom?'全景':'看特写',()=>{w.zoom=!w.zoom})
    button(420,36,83,w.food?'只看汤':'加食材',()=>{w.food=!w.food})
    button(336,36,81,w.gallery?'返回调火':'动效图鉴',()=>{w.gallery=!w.gallery})
  }
  if(!w.page && !w.gallery) {
    const g=w.demo
    const id=g.level.items[0]
    text(fires[Math.round(g.intensity*4)],18,46,cream,'left',20)
    button(69,35,78,w.auto?'暂停演示':'自动演示',()=>{
      if(w.auto) chooseFire(w,Math.round(g.intensity*4))
      else {
        w.auto=true
        w.runTime=w.burner.fire*1.25
      }
    })
    const name=(g.side?'红汤':'')+foods[id][0]
    const seconds=cookSeconds(g,id,g.side)
    box(120,h-53,272,17,'#190f1be6')
    text('火力 '+speed(g)+'    '+name+'约 '+seconds+' 秒    '+(w.auto?'自动演示中':'手动调火'),256,h-45,gold)
    fireControl(w.burner,t,h-31,area,level=>chooseFire(w,level),true)
  } else if(w.page<2) {
    const index=w.page?w.kit:w.boil
    const item=(w.page?kits:boils)[index]
    if(w.page===0) text(number(index)+'  '+item.name,18,46,cream,'left',20)
    else {
      text(number(index)+'  '+item.name,256,46,cream,'center',20)
      kitCounter(w,h,area,market,owned)
      button(10,h-31,82,'上一套',()=>cycle(w,-1))
      button(420,h-31,83,'下一套',()=>cycle(w,1))
    }
    const desc=(w.page?'套装效果  ':'标题动效  ')+item.detail
    const space=desc.length*10+15
    box(256-space/2,h-52,space,16,'#190f1bcc')
    text(desc,256,h-44,gold)
    for (let i=0;i<10;i++){
      const x=101+i*31
      const over=area(x,h-32,29,26,()=>{if(w.page) w.kit=i; else w.boil=i})
      if(index===i || over)box(x,h-30,28,22,index===i?gold:'#ffffff2d')
      const locked=w.page && !ownsKit(wallet,progress,i)
      text(number(i),x+14,h-19,index===i?ink:locked?'#c29d86':cream)
      if(w.page && !locked) box(x+10,h-12,8,1,index===i?ink:green,0)
    }
  } else if (w.page===2) {
    text('章鱼仔',256,48,cream,'center',20)
    text('乳白  ·  珊瑚橙  ·  熟红',256,h-46,gold)
    button(202,h-31,108,'去海鲜锅看看',()=>{w.page=0;w.index=14;w.food=true})
  } else {
    text('连捞  '+(w.recipe+1)+' / 3',18,46,cream,'left',20)
    button(130,h-31,70,'换一组',()=>cycle(w,1))
    button(312,h-31,70,'重试',()=>{w.trial=prep(samples[w.recipe])})
    text('练习不计入存档',256,h-20,gold)
  }
}
