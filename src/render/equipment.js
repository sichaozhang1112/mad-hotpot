import { ctx, r, oval, glow } from './art.js'
import { box, text, star, icon, present, cream, gold, green, ink } from './interface.js'
import { drawTavern } from './tavern.js'
import { drawUtensil } from './utensils.js'
import { drawCoin } from './shop.js'
import { kits } from '../game/skills.js'
import { kitOffer, ownsKit } from '../game/shop.js'
import { tools } from '../game/menu.js'

// Enlarge complete sprites so the outlines stay crisp as the tools bob.
const sprite=document.createElement('canvas')
sprite.width=104
sprite.height=100
const paint=sprite.getContext('2d')

function tray(t,selected,y) {
  r(28,y+3,456,136,'#120912')
  r(28,y,456,134,'#a4512c')
  r(30,y+1,452,131,'#60292a')
  r(32,y+3,448,127,'#2b1420')
  r(34,y+5,444,123,'#471f26')
  for(let i=0;i<84;i++) {
    const length=11+i*37%68
    r(35+i*83%(442-length),y+6+i*29%120,length,1,i%3?'#35131c77':'#a34d262e')
  }
  for(const x of [32,479]) for(const v of [y+3,y+130]) {
    r(x,v,x===32?19:-19,1,'#e59846')
    r(x,v,1,v===y+3?19:-19,'#e59846')
    oval(x,v,2,2,'#b06434')
    r(x-1,v-1,2,2,gold)
  }
  for(let i=0;i<3;i++) {
    const x=112+i*144
    const wave=Math.sin(t*2.6+i*1.5)
    glow(x,y+66,75,'#ffad502e')
    oval(x-30,y+107,28,4,'#170b1880')
    if(i<2) {
      r(x+72,y+20,1,90,'#a75a365e')
      oval(x+72,y+65,2,2,'#c88245')
    }
    paint.clearRect(0,0,104,100)
    drawUtensil(paint,i,19,80,Math.max(0,wave)**4,selected,t)
    ctx.drawImage(sprite,x-62,y+3+Math.round(wave*2),125,120)
    r(x-23,y+114,46,12,'#26121c')
  }
}

export function drawEquipment(t,width,h,area,button,{wallet,progress,kit,selected,select,purchase,equip,back}) {
  const pad=(width-512)/2, off=Math.floor((h-288)/2)
  const owned=kits.map((_,i)=>ownsKit(wallet,progress,i))
  const current=selected===kit
  const {name,detail}=kits[selected]
  const total=progress.reduce((a,b)=>a+b,0)
  drawTavern(ctx,t,width,h)
  r(-pad,0,width,h,'#120917db')
  tray(t,selected,56+off)
  present(pad)
  button(10,5,48,'返回',back)
  star(93,16,true)
  text(total+' / 108',105,16,cream,'left')
  text('装备 · 器具套装',256,16,gold)
  const balance=String(wallet.coins)
  drawCoin(388-balance.length*5-10,16)
  text(balance,388,16,gold,'right')
  if(current) {
    icon('check',429,16,green)
    text('已装备',454,16,green)
  } else if(owned[selected]) button(405,5,90,'装备',equip,true)
  else text('解锁后可装备',450,16,'#d0b6a4')

  for(const d of [-1,1]) {
    box(256+d*91-33,39+off,67,1,'#844129',0)
    box(256+d*58-1,38+off,3,3,gold,0)
  }
  text(name,256,39+off,cream,'center',20)
  tools.forEach((tool,i)=>text(tool,112+i*144,176+off,cream))
  text(detail,256,205+off,gold)
  const y=h-65
  if(current) text('已收集 '+owned.filter(Boolean).length+' / '+kits.length+' 套',256,y,cream)
  else if(owned[selected]) {
    text('已解锁',205,y,green)
    text('当前装备  '+kits[kit].name,284,y,cream)
  } else {
    const {stars,price}=kitOffer(selected)
    text(stars+' 星免费解锁   或',244,y,cream,'right')
    if(wallet.coins>=price) button(253,y-11,116,'花 '+price+' 金币购买',purchase,true)
    else text(price+' 金币 · 还差 '+(price-wallet.coins),311,y,'#edb48c')
  }

  button(21,h-31,68,'上一套',()=>select((selected+kits.length-1)%kits.length))
  button(423,h-31,68,'下一套',()=>select((selected+1)%kits.length))
  for(let i=0;i<kits.length;i++) {
    const x=101+i*31, active=i===selected
    const over=area(x,h-35,29,30,()=>select(i))
    box(x,h-35,29,30,active?gold:over?'#ffffff38':'#ffffff0f')
    text(String(i+1).padStart(2,'0'),x+14,h-27,active?ink:owned[i]?cream:'#cfb4a2')
    icon(owned[i]?'check':'lock',x+14,h-13,active?ink:owned[i]?green:'#ad8774')
    if(i===kit) box(x+4,h-5,21,2,green,0)
  }
}
