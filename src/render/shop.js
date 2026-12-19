import { items, refillCost } from '../game/shop.js'
import { box, cream, gold, green, ink, text, ui } from './interface.js'
import { painting } from './painting.js'

const { r, oval, line } = painting(ui)

export function drawCoin(x,y) {
  oval(x,y,5,5,'#9a5226')
  oval(x,y-1,5,4,'#ffd25f')
  oval(x,y-1,3,3,'#e28b32')
  r(x-3,y-4,5,1,'#fff6b2')
  r(x-1,y-1,3,3,'#6b3421')
  r(x-1,y+2,3,1,'#ffe18b')
}

function itemIcon(id,x,y,scale=1) {
  ui.save()
  ui.translate(x,y)
  ui.scale(scale,scale)
  if (id==='chill') {
    for (const d of [-1,1]) {
      for (let j=0;j<6;j++) {
        const w=Math.min(4,j+1)
        r(-w,j*d,w*2+1,1,'#46acc8')
        r(1-w,j*d,w*2-1,1,'#b9edff')
        if (j>2) r(-2,d*j,1,1,'#fffaf1')
      }
      r(-6,6*d,13,2,'#ba6228')
      r(-5,6*d,11,1,'#ffd06d')
      r(-4,6*d,3,1,cream)
    }
    r(-2,-3,5,1,'#2988ad')
    r(-1,-2,3,1,'#2988ad')
    r(0,-1,1,4,'#2988ad')
    r(-1,4,3,1,'#2988ad')
    r(-3,5,7,1,'#2988ad')
  } else {
    line(-2,2,5,-5,'#ea973b',3)
    line(0,-1,6,-7,'#ffc46b',2)
    line(3,-5,6,-8,'#ef6036',3)
    oval(-2,3,6,5,'#478878')
    oval(-2,2,6,5,'#b7dfbf')
    oval(-2,2,5,4,'#619389')
    for (let j=-2;j<=2;j+=2) {
      r(-6,2+j,9,1,'#b2e5c4')
      r(-2+j,0,1,6,'#b2e5c4')
    }
    r(-5,-2,5,1,cream)
  }
  ui.restore()
}

// Fixed slots flank the three utensils so using a supply never moves the controls.
export function drawSupplies(g,wallet,y,area,onUse,t) {
  for (const [id,item] of Object.entries(items)) {
    const active=id==='chill' && g.chill>0
    if (!wallet[id] && !active) continue
    const x=id==='chill' ? 134 : 342
    const hover=!active && area(x,y,36,23,()=>onUse(id),item.name)
    box(x,y,36,23,hover?'#422e24ee':'#130e14c9',2)
    itemIcon(id,x+10,y+10)
    text(item.key,x+25,y+6,hover?gold:cream)
    text(active?Math.ceil(g.chill)+'s':String(wallet[id]),x+25,y+17,active?'#8defff':gold)
    if (active) {
      r(x+2,y+22,Math.ceil(g.chill*6.4),1,'#8defff')
      r(x+10,y+Math.round(1.5*Math.sin(t*12)),1,1,cream)
    }
  }
}

export function drawShop(wallet,off,area,onBuy,onClose,notice='',openKits) {
  const y=off+34
  box(92,y,328,220,'#211d1bf7',4)
  text('火锅小铺',111,y+24,cream,'left',20)
  if(openKits) {
    const hover=area(218,y+12,76,23,openKits)
    box(218,y+12,76,23,hover?cream:gold)
    text('器具套装',256,y+24,ink)
  }
  const balance=String(wallet.coins)
  drawCoin(395-balance.length*5-10,y+24)
  text(balance,395,y+24,gold,'right')
  text('首次三星得 30 金币，重玩三星得 10 金币',111,y+47,'#dcc8aa','left')
  let top=y+62
  for (const [id,item] of Object.entries(items)) {
    box(108,top,296,44,'#fff6ce0d',2)
    itemIcon(id,128,top+21,2)
    text(item.name,151,top+13,cream,'left')
    text(item.key+'   持有 '+wallet[id],205,top+13,gold,'left')
    text(item.detail,151,top+30,'#d0c4bb','left')
    const enough=wallet.coins>=item.price
    const over=enough && area(325,top+9,70,26,()=>onBuy(id),item.name)
    box(325,top+9,70,26,enough?(over?'#fffdf6':'#f6e6c8'):'#ffffff11',2)
    drawCoin(336,top+22)
    text(item.price+'  购买',348,top+22,enough?ink:'#c0af9d','left')
    top+=48
  }
  r(112,y+167,11,6,cream)
  r(114,y+173,7,2,'#cba668')
  oval(117,y+167,5,2,cream)
  oval(117,y+167,4,1,'#a94a1e')
  line(118,y+166,121,y+161,'#ff9076')
  text('D 喝饮料加 8 秒，延长等候。每局送一杯，续杯 '+refillCost+' 金币',130,y+171,'#dcc8aa','left')
  const hover=area(334,y+184,70,25,onClose,'返回')
  box(334,y+184,70,25,hover?'#ffffff22':'#ffffff0c',2)
  text('返回',369,y+196,hover?gold:cream)
  if (notice) text(notice,111,y+196,green,'left')
}
