import { ui, box, text, cream, gold, green, ink } from './interface.js'
import { drawFood, foodSize } from './food.js'
import { cookSeconds } from '../game/game.js'
import { foods } from '../game/menu.js'
import { refillCost } from '../game/shop.js'

export function ticketX(left, index) {
  return left + 33 + index * 70
}

function contents(items, x, y, color) {
  items.forEach((id,i) => {
    const [w,h] = foodSize(id)
    const dx = items.length===1 ? -19 : (i-(items.length-1)/2)*20
    drawFood(ui,id,x+dx,y,0,Math.min(19/w,15/h))
    if (items.length===1) text(foods[id][0],x+7,y,color)
  })
}

export function drawOrders(g,left,right,t) {
  g.tickets.forEach((ticket,i) => {
    const x=ticketX(left,i)
    const age=t-ticket.arrived
    const y=6-Math.round(34*Math.max(0,1-age/.23)**3)
    const urgent=ticket.left<=6
    box(x-33,y+2,66,37,'#210f19bb')
    box(x-33,y,66,37,'#ffedc6')
    box(x-33,y,66,14,urgent?'#b53727':'#46242a')
    text('#'+ticket.number,x-27,y+7,gold,'left')
    text(Math.ceil(ticket.left)+'秒',x+27,y+7,cream,'right')
    contents(ticket.items,x,y+23,ink)
    box(x-30,y+33,60,2,'#dab985',0)
    box(x-30,y+33,Math.ceil(60*ticket.left/ticket.duration),2,urgent?'#e44824':'#559052',0)
  })
  if (g.nextItems) {
    const x=right-139
    box(x-34,6,68,35,'#20141ad9')
    text(g.nextIn ? '下一单 '+Math.ceil(g.nextIn)+'秒' : '等空位',x,14,gold)
    contents(g.nextItems,x,30,cream)
  }
  text('出餐 '+g.completed+'/'+g.total,right-40,16,cream,'right')
  if (g.combo>=2) text(g.combo+' 连击',right-40,32,gold,'right')
}

export function plateLabels(g,layout,hover,needs,active) {
  layout.plates.forEach(({x,y,rx,ry},i)=>{
    const id=g.level.items[i]
    const name=foods[id][0], seconds=cookSeconds(g,id)
    if (hover===i) {
      const w=name.length*10+45
      box(x-w/2,y-ry-12,w,15,'#1d1017eb')
      text(name+' '+seconds+'秒',x,y-ry-5,cream)
    } else if (active && needs[i]) {
      const count=needs[i]>1?' ×'+needs[i]:''
      const w=18+(String(seconds).length+count.length)*5
      const cx=x+(i<4?1:-1)*(rx-10)
      box(cx-w/2,y+ry-10,w,14,'#22161bef')
      text(seconds+'秒'+count,cx,y+ry-3,gold)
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
