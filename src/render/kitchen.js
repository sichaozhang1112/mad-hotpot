import { drawQinghaiChimney } from './pots/final-pots.js'
import { drawUlaChimney } from './pots/south-pots.js'
import { ctx, r, box, oval, text, spark, toolIcon, cream, green, gold, ink } from './art.js'
import { drawFood } from './food.js'
import { drawTavern, drawSip } from './tavern.js'
import { drawPot, drawChimney, drawLip, drawSteam, brothColor } from './pots/pot.js'
import { quality, instruction, heat, fishPosition } from '../game/game.js'
import { sideAt, wants } from '../game/dual.js'
import { foods } from '../game/menu.js'

const { sin, cos, round, min, max } = Math
const colors = { raw:'#74cef7', good:gold, perfect:green, burnt:'#ff6256' }

function gauge(g, p) {
  const x = round(p.x), y = round(p.y + 12)
  const q = quality(g,p)
  const c = p.frozen ? '#b6fdff' : colors[q]
  const target = g.side ? wants(g,p.id,sideAt(g,p.x,p.y)) : !!g.order[p.id]
  const w = target ? 22 : 14
  box(x-w/2-1,y,w+2,4,ink,1)
  r(x-w/2,y+1,w,2,'#8a4240')
  r(x-w/2,y+1,round(w * min(p.age/p.time,1)),2,c)
  if (target) {
    r(x-w/2-2,y+1,2,2,cream)
    r(x+w/2,y+1,2,2,cream)
  }
  if (q === 'perfect') {
    spark(x+9,y-22,c,2)
    if (target) spark(x-11,y-18,cream)
  }
}

function waterline(g,p,t,y) {
  const c = brothColor(g.level.kind,p.x,p.y,g.index,g.stain)
  const h = 8 - round(p.depth*7)
  ctx.globalAlpha = .76
  oval(p.x,y+h,11,2,c)
  ctx.globalAlpha = .85
  r(p.x-12,y+h-1,5,1,'#ffdfac')
  r(p.x+4,y+h+1,6,1,'#ffdfac')
  r(p.x+9,y+h-1,4,1,'#fff7dc')
  if (p.depth > .45) {
    for (let i=0;i<3;i++) {
      const age = (i*.33+t*.85)%1
      const x = p.x + cos(i*20+t)*7
      oval(x,y-6-age*10,2,2,c)
      r(x-1,y-7-age*10,2,1,cream)
    }
  }
  ctx.globalAlpha = 1
}

const motion = { beef:2.4, lamb:3, bok:2.2, shrimp:4, crab:5.2, octopus:5.6 }
function piece(g,p,t,playing) {
  const phase = p.n*2.1
  const rate = motion[p.id]
  const pulse = p.frozen ? 0 : t
  const pose = rate ? round(2*sin(pulse*rate+phase)) : p.id==='star' && (pulse+phase)%3.1<.16 ? 1 : 0
  const angle = p.angle + .09*sin(3*pulse+phase)
  const y = p.y + (playing ? 0 : 1.6*sin(t*2.6+phase))
  const shade = '#490d2073'
  oval(p.x,y+5,15,7,shade)
  if (p.lift > 0) {
    oval(p.x,y+7,16,7,'#e3f9ff')
    oval(p.x,y+7,14,6,'#7894a0')
  }
  ctx.globalAlpha = 1-p.depth*.61
  const cook = p.age < p.time ? p.age/p.time : min(2,1+(p.age-p.time)/(2.7*g.window))
  drawFood(ctx,p.id,p.x,y,angle,1.13-p.depth*.18,cook,pose)
  ctx.globalAlpha = 1
  if (!p.lift) waterline(g,p,t,y)
  if (p.frozen) {
    box(p.x-15,y-13,30,25,'#82faff8c',4)
    r(p.x-11,y-12,22,2,'#edffff')
    r(p.x-14,y-9,2,17,'#4cdffa')
    spark(p.x+10,y-10,'#fff',3)
    spark(p.x-9,y+3,'#fff')
  }
}

function fish(g,t) {
  const f = g.fish
  if (!f || f.stunned) return
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(256,131,123,70,0,0,2*Math.PI)
  ctx.clip()
  for(let i=0;i<9;i++) {
    const {x,y}=fishPosition(g.level.kind,g.elapsed-i*.078)
    ctx.globalAlpha = f.mud*.48*(1-i/12)
    oval(x,y,23+i*2,13+i,'#632b46')
    r(x+sin(i*2)*17,y+cos(i)*11,7,1,'#ffedc5')
  }
  ctx.restore()
  drawFood(ctx,'fish',f.x,f.y,f.angle+.11*sin(t*16),1.1,0,round(2*sin(t*14)))
}

export function kitchen(g,t,w,h,dy,playing,focus,table={},boil) {
  drawTavern(ctx,t,w,h,g.region,g.index % 3,table)
  ctx.save()
  ctx.translate(0,dy)
  const { kind } = g.level
  const intensity=boil===undefined?g.intensity:undefined
  drawPot(ctx,kind,t,g.index,boil,g.stainView ?? g.stain,intensity)
  if (g.flare) {
    oval(256,131,122,69,'#ff602244')
    for(let i=0;i<17;i++) {
      const a = (i*.377+t*1.75)%1
      const x = 256+sin(i*17)*101
      r(x,130+cos(i*8)*28-a*34,3,6,'#ffaf34')
      r(x,129+cos(i*8)*28-a*34,2,3,'#fff28c')
    }
  }
  const pieces = g.pieces.filter(p=>!p.entry || t>=p.entry.at).sort((a,b)=>a.y-b.y)
  for (const p of pieces) if (p.y < 131) piece(g,p,t,playing)
  if (g.index===6) drawChimney(ctx,t)
  if (g.index===22) drawUlaChimney(ctx,t)
  if (g.index===30) drawQinghaiChimney(ctx,t)
  for (const p of pieces) if (p.y >= 131) piece(g,p,t,playing)
  fish(g,t)
  drawLip(ctx,kind,t,g.index)
  drawSteam(ctx,kind,t,boil,256,131,124,71,intensity)
  if (playing) {
    for (const p of pieces) gauge(g,p)
    if (focus) for (const i of [-1,1]) for (const j of [-1,1]) {
      r(focus.x + i*17,focus.y + j*11,2,-j*5,cream)
      r(focus.x + i*17,focus.y + j*11,-i*4,2,cream)
    }
  }
  ctx.restore()
  for (const p of g.pieces) {
    if (!p.entry) continue
    const {x,y,at,duration} = p.entry
    const age = t-at
    if (age < 0) {
      const a = 1+age/duration
      const f = a*a*(3-2*a)
      const tx = x+(p.x-x)*f
      const ty = y+(p.y+dy-y)*f - Math.min(49,duration*140)*sin(Math.PI*a)
      drawFood(ctx,p.id,tx,ty,p.angle*f-.5*(1-f),1+.24*sin(Math.PI*a))
    } else if (age < .42) {
      splash(p.x,p.y+dy,age/.42,brothColor(kind,p.x,p.y,g.index,g.stain))
    } else delete p.entry
  }
  if (table.sip) drawSip(ctx,t,h,g.region,g.index%3,table.sip)
}

export function carriedFood(id,x,y,t,kit=0,side) {
  const bob = 1.2*sin(t*5)
  oval(x,y+7,14,5,'#210f1c77')
  drawFood(ctx,id,x,y-7+bob,.18*sin(t*4),1.2)
  ctx.save()
  ctx.translate(round(x),round(y-10+bob))
  toolIcon(0,0,0,1,kit,t,side)
  ctx.restore()
}

function splash(x,y,f,broth) {
  const radius=round(4+f*17)
  ctx.globalAlpha=1-f
  oval(x,y+4,radius,round(radius*.43),cream)
  oval(x,y+4,radius-2,round(radius*.43)-1,broth)
  for (let j=0;j<7;j++) {
    const dx=x+cos(j*2.4)*19*f
    const dy=y+sin(j*2.4)*8*f-(63-j*4)*f+81*f*f
    if (dy<y+4) {
      oval(dx,dy,1,2,broth)
      r(dx,dy-1,1,1,cream)
    }
  }
  ctx.globalAlpha=1
}

export function utensil(g,x,y,dy,tool,p,jab,t) {
  ctx.save()
  ctx.translate(round(x),round(y+dy+5*sin(Math.PI*jab*2)*-1))
  toolIcon(tool,0,0,sin(jab*Math.PI),g.kit,t,g.side)
  ctx.restore()
  if (!p) return
  const msg = instruction(g,p,tool)
  const q = p===g.fish ? 'raw' : quality(g,p)
  let s = msg
  if (p!==g.fish) {
    const timing = q === 'burnt' ? '煮老了' : q === 'perfect' ? '完美！' : q === 'good' ? '可捞' :
      '还差' + ((p.time-p.age)/heat(g,p)).toFixed(1) + '秒'
    s = foods[p.id][0] + '  ' + (msg || timing)
  }
  ctx.font = '10px Pixel, monospace'
  const w = ctx.measureText(s).width + 14
  const ty = round(p.y+dy-27)
  box(p.x-w/2,ty-8,w,16,'#240c20ee')
  text(s,p.x,ty,msg ? gold : colors[q])
}

export function feedback(events,t,dy) {
  for (const e of events) {
    const a = t-e.born
    const y = max(13,e.y + dy - 29 - a*26)
    ctx.globalAlpha = min(1,max(0,(1.2-a)*3))
    const c = e.sound === 'miss' ? '#ff998d' : e.sound==='perfect' ? green : gold
    // The tool pinches first. Beads fall back into the broth as the bite lifts.
    if (a<.5 && e.sound!=='click') splash(e.x,e.y+dy,a*2,e.broth)
    if (e.secret) {
      for (let i=0;i<16;i++) {
        const angle=i*Math.PI/8+a
        const distance=12+43*(1-Math.exp(-a*5))
        spark(e.x+cos(angle)*distance,e.y+dy+sin(angle)*distance*.65-a*9,i%2?gold:cream,a<.5?2:1)
      }
    }
    if (e.taken && a<.65) {
      const f=max(0,(a-.09)/.56)
      const x=e.x+(e.destX-e.x)*f*f
      const y=e.y+dy+(e.dest-e.y-dy)*f*f - min(53,e.y*.48)*sin(f*Math.PI)
      if (e.served) drawFood(ctx,e.id,x,y,e.angle+f*2,1.12-.55*f,1)
      else drawFood(ctx,e.id,e.x,e.y+dy+14*f,e.angle+f,1.1*(1-f),e.secret ? 1 : 2)
    }
    for(let j=0;j<7;j++) {
      const d=10+27*a
      spark(e.x+cos(7*j)*d, e.y+dy+sin(7*j)*d-a*20,c,a<.45?1:0)
    }
    ctx.font = '10px Pixel, monospace'
    const w = ctx.measureText(e.text).width + 10
    box(e.x-w/2,y-8,w,16,ink)
    text(e.text,e.x,y,c)
    ctx.globalAlpha = 1
  }
}
