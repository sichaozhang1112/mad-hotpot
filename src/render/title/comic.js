import { painting } from '../painting.js'

const { sin, cos, round } = Math
const ink = '#210b27'
const ivory = '#fff5d5'
let explosion
const tiles=[]

function shape(points, paint) {
  const rows = []
  for (let j = 0; j < points.length; j += 2) {
    const i = (j + 2) % points.length
    const x = points[j], y = points[j+1], u = points[i], v = points[i+1]
    for (let row = Math.min(y,v); row < Math.max(y,v); row++) {
      rows[row] ??= []
      rows[row].push(round(x + (u-x)*(row-y)/(v-y)))
    }
  }
  rows.forEach((xs, y) => {
    xs.sort((a,b)=>a-b)
    for (let k = 0; k < xs.length; k += 2) paint(xs[k], y, xs[k+1]-xs[k])
  })
}

// The upper line is tightly condensed. The two bottom characters fan out
// toward the viewer like lettering on a printed action panel.
const letters = [
  [40,31,85,57,[
    [45,1,62,2,70,19,53,22],
    [19,15,93,15,102,9,98,32,38,32,36,59,28,87,8,102,14,80,21,55],
    [1,23,16,27,24,44,10,51],
    [0,66,25,52,20,72,7,86],
    [41,37,92,37,90,70,94,78,101,66,99,97,85,98,76,82,75,51,57,51,54,78,44,95,30,99,40,75],
    [58,54,66,55,79,83,74,94,64,80],
    [71,52,77,63,66,86,50,96,58,76],
  ]],
  [130,21,86,60,[
    [2,5,21,10,38,30,42,56,37,86,23,100,4,78,20,80,23,54,19,35],
    [0,29,16,19,31,1,44,7,29,28,10,45],
    [1,57,26,35,27,58,7,77],
    [43,12,88,10,100,4,95,29,46,30],
    [44,43,95,38,90,58,43,61],
    [60,23,79,20,76,82,56,82],
    [41,75,88,71,101,62,97,87,31,96],
  ]],
  [24,98,98,66,[
    [39,4,65,0,58,48,41,79,4,104,11,90,0,90,23,70,37,45],
    [3,13,24,22,34,46,13,56],
    [67,44,83,7,99,22,89,39,72,55],
    [46,55,59,33,74,62,105,76,93,81,102,99,78,91,58,75],
  ]],
  [126,90,94,70,[
    [12,2,29,1,26,11,42,10,41,24,18,26,7,40,1,37],
    [9,34,40,30,39,43,5,48],
    [1,54,43,49,39,64,0,70],
    [14,42,29,40,26,75,42,66,40,80,10,102],
    [45,6,98,2,94,39,45,42],
    [44,48,99,42,95,96,88,102,73,84,83,85,83,58,58,61,55,94,40,101],
    [64,37,78,35,74,58,68,75,56,86,62,65],
    [70,61,84,75,80,84,65,71],
  ]],
]

function boom() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 190
  const {r} = painting(c.getContext('2d'))
  const spikes = [
    14,38,47,47,36,16,87,35,99,7,112,27,140,11,144,30,194,7,186,31,
    240,12,223,55,247,47,225,79,247,78,226,99,244,119,217,121,244,160,
    198,146,215,179,163,159,145,182,114,163,89,184,76,158,11,183,33,145,
    6,149,23,124,6,108,30,99,8,74,33,78
  ]
  for (const [scale,color] of [[1,ink],[.956,ivory],[.913,'#ffdc37'],[.836,'#f53718']]) {
    const xy = spikes.map((n,i) => {
      const origin = i%2 ? 98 : 128
      return round(origin + (n-origin)*scale)
    })
    shape(xy, (x,y,w) => {
      r(x,y,w,1,color)
      if (scale > .84) return
      for (let i=x; i<x+w; i++) if ((i + (y & 2))%4 < 2 && y%4 < 2) r(i,y,1,1,'#990f28')
    })
  }

  return trim(c)
}

function trim(canvas) {
  const data=canvas.getContext('2d').getImageData(0,0,256,190).data
  let left=256,right=0,top=190,bottom=0
  for(let n=0;n<256*190;n++) if(data[n*4+3]){
    const x=n%256,y=n>>8
    if(x<left)left=x
    if(x>right)right=x
    if(y<top)top=y
    if(y>bottom)bottom=y
  }
  const c=document.createElement('canvas')
  c.width=right-left+1
  c.height=bottom-top+1
  c.getContext('2d').drawImage(canvas,-left,-top)
  return c
}

function letter(index) {
  const c=document.createElement('canvas')
  c.width=256
  c.height=190
  const {r}=painting(c.getContext('2d'))
  const [ox,oy,w,h,strokes]=letters[index]
  const pixels = new Uint8Array(256*190)
  function stroke(xy,flag) {
    const path = xy.map((n,i) => i%2 ? round(oy+n*h/100-xy[i-1]*.08) : round(ox+n*w/100+(50-xy[i+1])*.16))
    shape(path,(x,y,k)=>pixels.fill(flag,256*y+x,256*y+x+k))
  }
  for(const path of strokes) stroke(path,1)
  if(index===3) stroke([60,17,83,15,82,26,60,28],0)
  const rim = []
  for(let i=0;i<pixels.length;i++) {
    if(pixels[i] && !(pixels[i+256] && pixels[i-256] && pixels[i+1] && pixels[i-1])) rim.push([i%256,i>>8])
  }
  for(const [dx,dy,d,color] of [[-3,5,6,ivory],[0,0,6,ivory],[-3,5,5,ink],[0,0,5,ink],[-2,4,3,'#b80c25'],[0,0,3,ink]]) {
    for(const [x,y] of rim) r(x+dx-d,y+dy-d,2*d+1,2*d+1,color)
  }
  for(let i=0;i<pixels.length;i++) {
    if(!pixels[i]) continue
    const x=i%256,y=i>>8
    const row=(y-oy+(x-ox)*.16)/h
    const dots=(x+(y&2))%4<2 && y%4<2

    let color=index<2
      ? row<.49?'#fffef4':row<.75?'#ffdd91':dots?'#ff9526':'#ffc650'
      : row<.25?'#fff9be':row<.5?'#ffdb36':row<.7?'#ffa322':dots?'#dd1617':'#ff670c'
    if(!pixels[i+512]||!pixels[i-2]) color=index<2?'#f7781f':'#d32711'
    if(!pixels[i-256]||!pixels[i+1]) color='#fffef0'
    r(x,y,1,1,color)
  }
  return trim(c)
}

function stamp(ctx,image,x,y,w,h,angle) {
  if (w<1 || h<1) return
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.translate(round(x),round(y))
  ctx.rotate(angle)
  ctx.drawImage(image,-round(w/2),-round(h/2),round(w),round(h))
  ctx.restore()
}

export function burst(ctx,x,y,w,h,angle=0) {
  explosion ??= boom()
  stamp(ctx,explosion,x,y,w,h,angle)
}

export function word(ctx,index,x,y,w,h,angle) {
  tiles[index] ??= letter(index)
  stamp(ctx,tiles[index],x,y,w,h,angle)
}

export function pepper(ctx,x,y,angle) {
  const {oval,line,r}=painting(ctx)
  function point(u,v) {
    return [round(x+u*cos(angle)-v*sin(angle)),round(y+u*sin(angle)+v*cos(angle))]
  }
  for(const [d,color] of [[3,ivory],[2,ink],[0,'#a70a27'],[-1,'#ff4817']]) {
    for(let i=0;i<19;i++) {
      const [u,v]=point(i-10,5*(i/18)**3)
      const radius=round(5.1-4*(i/18)**2)+d
      oval(u,v+(d<0?-1:0),radius,radius,color)
    }
  }
  line(...point(-16,-6),...point(-11,0),ink,4)
  line(...point(-15,-5),...point(-10,0),'#a5d639',2)
  oval(...point(-11,0),3,4,'#409a44')
  r(...point(-5,-3),5,2,ivory)
}
