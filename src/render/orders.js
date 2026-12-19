import { ui, box, text, cream, gold, green, ink } from './interface.js'
import { drawFood, foodSize } from './food.js'
import { cookSeconds } from '../game/game.js'
import { sideForDrop, wants } from '../game/dual.js'
import { foods } from '../game/menu.js'
import { refillCost } from '../game/shop.js'

export function ticketX(left, index) {
  return left + 33 + index * 70
}

function contents(items, x, y, color, sides) {
  items.forEach((id,i) => {
    const [w,h] = foodSize(id)
    const dx = items.length===1 ? -19 : (i-(items.length-1)/2)*20
    drawFood(ui,id,x+dx,y,0,Math.min(19/w,15/h))
    if (items.length===1) text(foods[id][0],x+7,y,color)
    if (sides) {
      const red=sides[i]==='red'
      const cx=items.length===1?x:x+dx
      const width=items.length===1?34:18
      box(cx-width/2,y+8,width,12,red?'#bf321b':'#244a52')
      text((red?'红':'白')+(items.length===1?'汤':''),cx,y+14,red?'#fff2a1':'#edfffc')
    }
  })
}

export function drawOrders(g,left,right,t) {
  const height=g.side?49:37
  g.tickets.forEach((ticket,i) => {
    const x=ticketX(left,i)
    const age=t-ticket.arrived
    const y=6-Math.round(34*Math.max(0,1-age/.23)**3)
    const urgent=ticket.left<=6
    box(x-33,y+2,66,height,'#210f19bb')
    box(x-33,y,66,height,'#ffedc6')
    box(x-33,y,66,14,urgent?'#b53727':'#46242a')
    text('#'+ticket.number,x-27,y+7,gold,'left')
    text(Math.ceil(ticket.left)+'秒',x+27,y+7,cream,'right')
    contents(ticket.items,x,y+23,ink,ticket.sides)
    box(x-30,y+height-4,60,2,'#dab985',0)
    box(x-30,y+height-4,Math.ceil(60*ticket.left/ticket.duration),2,urgent?'#e44824':'#559052',0)
  })
  if (g.nextItems) {
    const x=right-139
    box(x-34,6,68,height-2,'#20141ad9')
    text(g.nextIn ? '下一单 '+Math.ceil(g.nextIn)+'秒' : '等空位',x,14,gold)
    contents(g.nextItems,x,30,cream,g.queue[0].sides)
  }
  text('出餐 '+g.completed+'/'+g.total,right-40,16,cream,'right')
  if (g.combo>=2) text(g.combo+' 连击',right-40,32,gold,'right')
}

export function plateLabels(g,layout,hover,needs,active) {
  layout.plates.forEach(({x,y,rx,ry},i)=>{
    const id=g.level.items[i]
    const side=g.side && sideForDrop(g,id)
    const requiresRinse=g.stain===1 && needs[i] && !wants(g,id,'red')
    const prefix=side ? (side==='red'?'红 ':'白 ') : ''
    const name=foods[id][0], seconds=cookSeconds(g,id,side)
    if (hover===i) {
      const w=name.length*10+45+(side?15:0)
      box(x-w/2,y-ry-12,w,15,'#1d1017eb')
      text(requiresRinse?name+' 先换汤':prefix+name+' '+seconds+'秒',x,y-ry-5,cream)
    } else if (active && needs[i]) {
      const count=needs[i]>1?' ×'+needs[i]:''
      const w=18+(String(seconds).length+count.length)*5+(side?15:0)
      const cx=x+(i<4?1:-1)*(rx-10)
      box(cx-w/2,y+ry-10,w,14,side==='red'?'#892310':side?'#244a52':'#22161bef')
      text(requiresRinse?'先换汤':prefix+seconds+'秒'+count,cx,y+ry-3,gold)
    }
  })
  if (!active) return
  const {x,y,ry}=layout.drink
  const empty=g.emptyCup
  const label=empty ? 'D 续杯 '+refillCost : 'D +8秒'
  const width=empty?58:42
  box(x-width/2,y+ry-6,width,15,'#201317e3')
  text(label,x,y+ry+1,empty?gold:green)
}

export function brothTools(g,y,area,select,clean) {
  const stained=g.stain>0
  box(136,y,240,22,'#160f19e8')
  for(const [i,side] of ['red','white'].entries()) {
    const x=139+i*57, active=g.side===side
    const over=area(x,y,56,22,()=>select(side))
    const tint=i?'#cdf4eb':'#ff9e72'
    if(active || over) box(x,y+2,55,18,active?tint:'#ffffff22')
    text(i?'E 白锅餐具':'Q 红锅餐具',x+27,y+11,active?ink:tint)
  }
  const label=g.stain===1?'全红':stained?'串味 '+Math.round(g.stain*3)+'/3':'白汤清澈'
  text(label,stained?283:311,y+11,stained?'#ff9e72':green)
  if(stained) {
    const over=area(312,y,62,22,clean)
    box(312,y+2,62,18,over?cream:'#7b3423')
    text('换汤 -5秒',343,y+11,over?ink:gold)
  }
}
