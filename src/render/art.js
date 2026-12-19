import { painting } from './painting.js'
import { drawUtensil } from './utensils.js'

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

export function toolIcon(tool,x,y,close=0,set=0,t=0,side) {
  drawUtensil(ctx,tool,x,y,close,set,t,side)
}
