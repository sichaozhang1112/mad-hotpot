import { canvas as scene } from './art.js'
import { painting } from './painting.js'

export const canvas = document.querySelector('canvas')
export const ui = canvas.getContext('2d', {alpha:false})
export const cream = '#fff9e9', gold = '#ffe19c', green = '#b1ee8a', ink = '#281922'
const {r} = painting(ui)

export function present(pad) {
  ui.drawImage(scene,-pad,0)
}
export function box(x,y,w,h,fill,radius=2) {
  const d=Math.round(Math.min(radius, h/3))
  r(x+d,y,w-2*d,h,fill)
  if (d) {
    r(x,y+d,d,h-2*d,fill)
    r(x+w-d,y+d,d,h-2*d,fill)
  }
}
export function shade(x,y,w,h,opacity) {
  const fade=ui.createLinearGradient(x,y,x,y+h)
  fade.addColorStop(0,'rgba(18,12,16,'+opacity+')')
  fade.addColorStop(1,'rgba(18,12,16,0)')
  r(x,y,w,h,fade)
}
export function text(s,x,y,color=cream,align='center',size=10) {
  const big=size>=15
  ui.textAlign='left'
  ui.textBaseline='alphabetic'
  ui.font=(big?'20px':'10px')+' Pixel,monospace'
  ui.letterSpacing=big && !s.includes(':') ? '1px':'0px'
  const width=ui.measureText(s).width
  const dx=Math.round(x-(align==='right'?width:align==='center'?width/2:0)), dy=Math.round(y)+(big?7:3)
  if (color!==ink) {
    ui.fillStyle='#180e18c0'
    ui.fillText(s,dx,dy+(big?2:1))
  }
  ui.fillStyle=color
  ui.fillText(s,dx,dy)
}
const symbols={
  shop:[' xxxxxxxxx ',' x       x ','xxxxxxxxxxx',' x x x x x ',' xxxxxxxxx ',' x       x ',' x xxx   x ',' x x x   x ',' x x x   x ','xxxxxxxxxxx'],
  star:['     x     ','    xxx    ','    xxx    ','xxxxxxxxxxx',' xxxxxxxxx ','  xxxxxxx  ','  xxxxxxx  ','  xxxxxxx  ',' xxxx xxxx ',' xx     xx '],
  map:['   x   x   ',' xxxx xxxx ','x  x xx x x','x  x   x  x','x  x   x  x','x  x   x  x','x  x   x  x','x  x   x  x','x  xx  x  x',' xx  xxxx x','x      x x '],
  book:['           ','xxxx   xxxx','x   xxx   x','x    x    x','x    x    x','x    x    x','x    x    x','x    x    x','xxxx x xxxx','    xxx    '],
  audio:['     x     ','    xx  x  ','   x x   x ','xxx  x x  x','x    x  x x','x    x  x x','x    x  x x','xxx  x x  x','   x x   x ','    xx  x  ','     x     '],
  muted:['     x     ','    xx     ','   x x     ','xxx  x x  x','x    x  xx ','x    x  xx ','x    x x  x','xxx  x     ','   x x     ','    xx     ','     x     '],
  help:['   xxxxx   ','  x     x  ',' x  xxx  x ','x      x  x','x      x  x','x     x   x','x    x    x','x         x',' x   x   x ','  x     x  ','   xxxxx   '],
  pause:['           ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  ','  xx   xx  '],
  lock:['    xxx    ','   x   x   ','   x   x   ','   x   x   ','  xxxxxxx  ','  x     x  ','  x  x  x  ','  x     x  ','  xxxxxxx  '],
  next:['           ','           ','       x   ','        x  ','         x ','xxxxxxxxxxx','         x ','        x  ','       x   '],
  check:['           ','           ','         x ','        x  ','       x   ',' x    x    ','  x  x     ','   xx      '],
  chopsticks:['       x  x','      x  x ','     x   x ','     x  x  ','    x  x   ','   x   x   ','   x  x    ','  x  x     ',' x   x     ',' x  x      ','x  x       '],
  skimmer:['          x','         xx','        xx ','       xx  ','  xxx xx   ',' x   xx    ','x x x x    ','x  x  x    ','x x x x    ',' x   x     ','  xxx      '],
  spoon:['          x','         xx','        xx ','       xx  ','   xx xx   ',' xxxxx     ','xxxxxx     ','x xxxx     ','x xxx      ','xxxx       ',' xx        '],
}
export function icon(id,x,y,c=cream,scale=1) {
  const rows=symbols[id]
  for(const pass of c===ink?[0]:[1,0]) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]==='x')
        r(x+(i-5)*scale,y+(j-5)*scale+pass,scale,scale,pass?'#160f1c99':c)
    })
  }
}
export function star(x,y,lit,scale=1) {
  icon('star',x,y,lit?gold:'#fff4df44',Math.round(scale))
}
