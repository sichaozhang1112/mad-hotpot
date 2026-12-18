import { painting } from '../painting.js'

// The four brush silhouettes overlap. A separate mask per character keeps
// their cutting edges visible where the strokes collide.
const glyphs = [
  [ // 疯
    [54,13,76,18,85,25,82,32,63,36,66,32],
    [32,34,60,32,103,22,130,10,123,24,131,21,116,35,52,46,46,73,33,100,14,113,5,114,21,94,13,99,26,79,33,56],
    [8,36,27,44,34,58,19,65,18,54],
    [3,74,32,66,29,77,15,90],
    [54,52,69,48,115,37,109,52,110,75,115,83,122,67,125,93,118,103,103,94,97,78,96,53,67,60,62,83,52,100,34,109,47,88],
    [67,64,74,62,99,79,94,91,85,83],
    [96,54,92,68,75,91,62,97,71,80,83,60],
  ],
  [ // 狂
    [109,41,135,22,155,4,162,17,146,32,119,48],
    [107,12,128,15,148,31,154,57,149,85,136,101,117,80,135,84,139,66,136,44,125,28],
    [110,60,140,42,139,55,119,76],
    [159,20,183,18,221,11,244,3,231,23,204,26,160,35],
    [156,46,194,39,226,28,221,38,231,35,216,49,157,59],
    [186,27,207,21,200,65,182,73,186,45],
    [152,74,201,60,228,55,250,45,239,61,251,57,230,71,178,80,145,90],
  ],
  [ // 火
    [73,104,97,83,91,100,104,93,91,128,80,145,57,167,22,183,29,176,3,180,34,163,19,165,48,149,68,130],
    [15,108,34,116,27,101,49,115,57,132,36,145,34,130,22,128],
    [97,128,119,104,116,111,139,85,132,109,118,126,94,133],
    [75,141,87,122,103,138,123,150,109,150,133,164,107,162,118,178,97,169,91,160,90,166],
  ],
  [ // 锅
    [150,87,168,82,163,94,181,89,175,103,152,108,130,124,140,106,135,109],
    [139,117,173,108,169,121,132,131],
    [124,139,171,125,165,139,116,154],
    [143,124,159,119,150,155,167,144,161,161,142,177,122,186,133,165],
    [181,91,212,85,239,74,235,88,193,100,190,115,176,118],
    [221,87,237,81,231,111,176,120,180,108,217,102],
    [169,126,204,118,239,110,232,125,228,164,224,181,194,159,211,160,218,128,182,136,175,173,157,184],
    [198,115,212,110,202,140,178,163,187,141],
    [193,138,202,131,215,144,208,156],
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
  for (const [i,strokes] of glyphs.entries()) {
    const mask=new Uint8Array(width*height)
    for (const stroke of strokes) {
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
  for (const [x,y,d] of [[42,43,47],[163,34,45],[160,52,27],[155,74,28],[57,99,19],
    [23,167,37],[30,167,17],[141,126,24],[162,92,32],[160,122,40],[101,149,-14]]) {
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
    flame(r,t,83,111,10,30,9)
    flame(r,t,43,119,8,23,-9)
  }
  for(const [x,y] of [[48,39],[176,27],[34,116],[194,92],[135,83]]) {
    const a=(t*.66+x*.19)%1
    if (a>.25) continue
    const size=Math.round(6*Math.sin(a*4*Math.PI))
    r(x-size,y,size*2+1,1,'#fffbe3')
    r(x,y-size,1,size*2+1,'#fffbe3')
  }
  ctx.restore()
}
