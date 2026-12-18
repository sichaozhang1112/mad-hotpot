import { painting } from '../painting.js'

// Keep the top pair on one baseline with space for their extruded edges.
const glyphs = [
  [ // 疯
    [48,6,68,10,78,19,75,25,58,29,60,24],
    [29,26,56,24,95,15,119,6,113,18,119,16,106,28,48,38,41,66,30,89,13,102,4,103,19,84,12,89,24,69,30,48],
    [6,28,24,35,30,49,16,56,15,45],
    [3,65,28,56,26,68,13,81],
    [50,44,63,40,106,31,100,46,101,68,106,75,114,58,116,83,110,92,95,85,89,70,88,46,62,52,56,75,47,91,30,101,43,79],
    [62,56,68,54,90,71,86,82,78,76],
    [88,48,84,60,69,82,56,90,65,73,76,54],
  ],
  [ // 狂
    [134,43,156,24,174,6,180,19,166,34,142,50],
    [133,14,151,17,168,33,172,58,167,84,153,98,136,76,154,80,159,65,157,46,148,30],
    [133,62,161,44,160,57,140,78],
    [178,23,199,21,231,14,252,6,241,26,218,29,179,38],
    [176,49,209,42,237,31,233,41,242,38,229,52,177,62],
    [202,30,220,24,214,68,198,76,202,48],
    [172,77,215,63,238,58,257,48,247,64,258,60,240,74,194,83,167,93],
  ],
  [ // 火
    [70,103,96,82,91,100,105,92,91,130,80,148,55,170,17,190,26,180,0,184,32,163,14,168,48,148,67,128],
    [15,108,34,116,27,101,49,115,57,132,36,145,34,130,22,128],
    [96,127,117,104,115,112,139,88,129,111,114,127,92,136],
    [72,141,84,121,105,139,119,146,108,148,130,166,105,161,121,183,96,171,87,160,89,168],
  ],
  [ // 锅
    [159,97,177,91,172,100,189,94,183,104,159,110,138,124,149,108,144,111],
    [147,117,181,108,177,121,140,131],
    [132,139,179,125,173,139,124,154],
    [151,124,167,119,158,155,175,144,169,161,150,177,130,186,141,165],
    [189,91,220,85,247,74,243,88,201,100,198,115,184,118],
    [229,87,245,81,239,111,184,120,188,108,225,102],
    [177,126,212,118,247,110,240,125,236,164,232,181,202,159,219,160,226,128,190,136,183,173,165,184],
    [206,115,220,110,210,140,186,163,195,141],
    [201,138,210,131,223,144,216,156],
  ],
]

const width=260, height=198
function spans(points,fill) {
  const ys=points.filter((_,i)=>i%2)
  const end=Math.max(...ys)
  for (let y=Math.ceil(Math.min(...ys));y<end;y++) {
    const cuts=[]
    for (let i=0;i<points.length;i+=2) {
      const j=(i+2)%points.length
      const a=points[i+1], b=points[j+1]
      if ((a>y)!==(b>y)) cuts.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)))
    }
    cuts.sort((a,b)=>a-b)
    for (let j=0;j<cuts.length;j+=2) fill(cuts[j],y,cuts[j+1]-cuts[j])
  }
}

function lettering() {
  const c=document.createElement('canvas')
  c.width=width
  c.height=height
  const {r,line}=painting(c.getContext('2d'))
  // Fire comes forward over the edge of 锅.
  for (const i of [0,1,3,2]) {
    const mask=new Uint8Array(width*height)
    for (const stroke of glyphs[i]) {
      const scaled=stroke.map((value,j)=>j%2 ? 11+value*.855 : 11+value*.9)
      spans(scaled,(x,y,len)=>mask.fill(1,y*width+x,y*width+x+len))
    }
    const edge=[]
    for (let p=0;p<mask.length;p++) {
      if (!mask[p]) continue
      if (!mask[p+1] || !mask[p-1] || !mask[p-width] || !mask[p+width]) {
        edge.push([p%width, Math.floor(p/width)])
      }
    }
    for (const [x,y] of edge) {
      r(x-7,y+6,10,9,'#180c1b')
      r(x-5,y-4,10,14,'#280c1e')
      r(x-6,y+1,10,11,'#280c1e')
    }
    for (const [x,y] of edge) {
      r(x-5,y+5,6,7,'#ae0d12')
      r(x-4,y+1,7,8,'#fe3914')
      r(x-2,y-2,5,8,'#751323')
    }
    for (let p=0;p<mask.length;p++) {
      if (!mask[p]) continue
      const x=p%width, y=Math.floor(p/width)
      const v=y+.24*x-(i>1?86:13)
      const fire=i===2
      const face=fire ? v<46?'#ffed4b':v<64?'#ffba0c':v<79?'#ff7f00':'#ff4610'
        : v<46?'#fffef2':v<63?'#fff6b7':v<80?'#ffda56':v<88?'#ffbc1b':'#ff9025'
      const shade=!mask[p-width] || !mask[p-1] ? '#fffef3'
        : !mask[p+width*2] || !mask[p+1] ? fire?'#ed2e0e':'#ef8124' : face
      r(x,y,1,1,shade)
    }
  }
  // Narrow broken trails of paint follow the long upward cuts.
  for (const [x,y,d] of [[40,36,46],[180,36,39],[174,56,31],[169,78,30],
    [19,169,38],[29,168,17],[148,126,24],[169,92,32],[167,122,40],[106,151,-14]]) {
    line(x,y*.965,x+d,y*.965-Math.round(d*.26),'#fff7c3a3')
  }
  return c
}

// Bend each flame more towards its tip. The bright centre stays anchored to the stroke.
function flame(r,t,x,y,w,h,lean) {
  const sway=3*Math.sin(t*7+x)
  const length=h+2*Math.cos(t*9+y)
  for (const [scale,color] of [[1,'#ed2012'],[.8,'#ff6810'],[.58,'#ffbe16'],[.31,'#fff8a0']]) {
    const points=[]
    for (const [u,v] of [[-.55,0],[-1,.35],[-.9,.67],[-.5,.51],[-.4,.78],[.15,1],
      [.09,.82],[.5,.51],[.73,.7],[1,.35],[.5,.1],[.12,-.15]]) {
      points.push(Math.round(x+scale*(w*u+lean*v+v*sway*Math.sin(6*v+t))),
        Math.round(y-scale*length*v))
    }
    spans(points,(a,b,n)=>r(a,b,n,1,color))
  }
}

let mark
export function drawLogo(ctx,t,off) {
  mark ??= lettering()
  ctx.save()
  ctx.translate(1,off)
  const {r,line,glow}=painting(ctx)
  glow(120,96,140,'#fd321078')
  for (const [x,y,w,h,lean] of [[27,62,14,36,-15],[51,45,12,32,-10],
    [102,43,12,31,12],[175,39,16,28,17],[227,84,11,29,10],
    [29,150,14,39,-13],[223,139,13,46,15]]) flame(r,t,x,y,w,h,lean)
  // Fast tapered flying ink at the ends of the strokes.
  for (const [x,y,dx,dy] of [[28,57,-17,-35],[30,40,-10,-23],[72,29,36,-26],
    [99,40,49,-36],[164,33,39,-30],[204,53,56,-38],[200,79,65,-14],
    [214,128,49,-26],[191,154,37,23],[97,143,30,46],[76,140,-34,45],
    [80,141,-73,20],[59,142,-52,-17],[60,116,-53,-35],[76,126,40,-41]]) {
    const s=.9+.08*Math.sin(6*t+dx)
    for(let j=0;j<4;j++) line(x+j,y+j,x+dx*s*(1-j*.09),y+dy*s*(1-j*.09),j===2?'#ffb820':'#f83513',4-j)
  }
  for (let i=0;i<27;i++) {
    const a=(t*.52+i*.61)%1
    const x=132+Math.cos(i*4.8)*(98+a*29), y=96+Math.sin(i*4.8)*69-a*27
    ctx.globalAlpha=Math.sin(a*Math.PI)
    line(x,y,x+4,y-3,i%2?'#ff4210':'#ffc032',i%2?2:1)
  }
  ctx.globalAlpha=1
  const hit = Math.max(0,1-t/.4)
  const push = Math.round(21 * hit * hit * Math.cos(hit*6.5))
  ctx.drawImage(mark,-push,-Math.round(push*.6),width+2*push,height+push)
  if (!push) {
    flame(r,t,83,115,10,28,9)
    flame(r,t,43,119,8,23,-9)
  }
  for(const [x,y] of [[45,32],[188,30],[34,116],[201,92],[150,83]]) {
    const a=(t*.66+x*.19)%1
    if (a>.25) continue
    const size=Math.round(6*Math.sin(a*4*Math.PI))
    r(x-size,y,size*2+1,1,'#fffbe3')
    r(x,y-size,1,size*2+1,'#fffbe3')
  }
  ctx.restore()
}
