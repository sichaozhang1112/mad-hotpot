import { painting } from './painting.js'

export const canvas = document.createElement('canvas')
export const ctx = canvas.getContext('2d', { alpha:false })
export const { r, line, oval, glow } = painting(ctx)
export const ink = '#260e20', cream = '#fff3cc', gold = '#ffcd57', green = '#b2ff72'
export function box(x,y,w,h,c,d=2) {
  r(x+d,y,w-d*2,h,c)
  r(x,y+d,d,h-d*2,c)
  r(x+w-d,y+d,d,h-d*2,c)
}

export function text(s,x,y,color=cream,align='center',size=10,shadow=ink) {
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.font = size + 'px Pixel, monospace'
  x = Math.round(x)
  y = Math.round(y + size * .4)
  if (shadow) {
    ctx.fillStyle = shadow
    ctx.fillText(s,x,y+size/10)
  }
  ctx.fillStyle = color
  ctx.fillText(s,x,y)
}

export function spark(x,y,color=cream,size=2) {
  r(x-size,y,size*2+1,1,color)
  r(x,y-size,1,size*2+1,color)
}

export function toolIcon(tool,x,y,close=0) {
  if (!tool) {
    for (const side of [1,-1]) {
      const length = 91
      for (const outline of [true,false]) for (let i=length;i>=0;i--) {
        const d = i/length
        const gap = 3 - close*2 + d*7
        const w = 2+Math.floor(3.5*d)
        const tx = x + i * .72 + side*gap
        const ty = y - i * .74 + side*gap*.72
        const band = d < .54 || d > .95 || (d > .82 && d < .87)
        const color = d < .5 ? '#ea9140' : band ? gold : '#ae1f20'
        if (outline) r(tx-1,ty-1,w+2,w+2,ink)
        else {
          r(tx,ty,w,w,color)
          r(tx,ty,w-1,1,band ? '#fff5b2' : '#ff8050')
        }
      }
    }
    return
  }
  const w = 15
  const h = 9
  const length = 66
  line(x+1,y-4,x+length,y-length-3,ink,7)
  line(x+2,y-3,x+length+1,y-length-2,'#b94a2e',5)
  line(x+2,y-3,x+length+1,y-length-2,gold,2)
  oval(x,y+1,w+1,h+2,ink)
  oval(x,y+1,w,h+1,'#75869c')
  oval(x,y,w,h,'#fff7da')
  oval(x,y,w-1,h-1,'#a7c1c7')
  oval(x,y-1,w-2,h-2,'#8295aa')
  if (tool===1) {
    for(let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
      oval(x+i*(7), y+j*(4),2,1,'#40303f')
    }
  } else {
    r(x+1,y+1,6,2,cream)
  }
}
