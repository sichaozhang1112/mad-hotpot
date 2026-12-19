import { painting } from './painting.js'

const { sin, cos, round, floor, max, min, abs, atan2, hypot, PI } = Math
const ink = '#251125'
const milk = '#fff8db'
const bamboo = ['#743522','#b76926','#e99532','#ffcf61','#fff3ad']
const ruby = ['#651127','#ad1320','#e93217','#ff7740','#ffd38c']
const brass = ['#7a3023','#be5a19','#eb951d','#ffda37','#fff9a8']
const silver = ['#304058','#627492','#97adbd','#c9e3e4','#fffdec']
const leaf = ['#0e4133','#207345','#55a52f','#a4d437','#ecff8f']
const china = ['#425383','#8298c2','#c2d9e6','#f6f7ed','#fffef7']
const cobalt = ['#11285c','#133985','#1d62b1','#58b6ef','#ceeefa']
const coral = ['#9b3547','#f26759','#ffa86f','#ffdc9a','#fff8db']
const surf = ['#11404c','#10787c','#1baba7','#5be7c8','#d1fff0']
const ice = ['#204b9e','#227bc9','#39bae7','#98ffff','#f5ffff']
const black = ['#181325','#2b2331','#494357','#72677b','#aa9395']
const copper = ['#58261f','#984121','#cb6333','#fdad56','#ffe18f']
const sky = ['#251447','#452285','#6940ce','#b986ff','#ffebff']
const tips = [bamboo,bamboo,china,brass,surf,ice,black,leaf,silver,sky]
const handles = [ruby,leaf,china,ruby,surf,ice,brass,china,copper,sky]
const bowls = [silver,bamboo,china,copper,coral,ice,brass,china,copper,sky]
const brothBands = {
  red: ['#780b23','#cc0b23','#fa1e28','#ff4531','#ffb88b'],
  white: ['#8a7358','#dccfa8','#fff0c7','#fffbe3','#ffffff'],
}

function glint({r},x,y,size,color=milk) {
  if (size < 1) return
  r(x-size,y,2*size+1,1,color)
  r(x,y-size,1,2*size+1,color)
  r(x,y,1,1,'#ffffff')
}

function sprig({line,oval},x,y,d,t) {
  const v = round(1.5*sin(t*3+x))
  for (const side of [-1,1]) {
    for(const pad of [1,0]) for(let i=0;i<=10;i++) {
      const w = round(2*sin(i*PI/10))+pad
      const u = x+d*i, a = y+(side*5+v)*i/10+2*side*sin(i*PI/10)
      oval(u,a,w,w,pad ? ink : side>0 ? leaf[2] : leaf[3])
    }
    line(x,y,x+d*7,y+side*5+v,leaf[4])
  }
}

function flower({oval,r},x,y,w,base,petal) {
  for (let i=0;i<5;i++) {
    const a=i*2*PI/5-.3
    oval(x+w*cos(a),y+w*sin(a),2,2,base)
    oval(x+w*cos(a),y+w*sin(a),1,1,petal)
  }
  oval(x,y,2,2,brass[2])
  r(x-1,y-1,2,2,brass[4])
}

function gear({r,oval},x,y,w,t) {
  for (const [pad,color] of [[1,ink],[0,brass[1]]]) {
    for (let i=0;i<8;i++) {
      const a = t+i*PI/4
      r(x+w*cos(a)-1-pad,y+w*sin(a)-1-pad,3+2*pad,3+2*pad,color)
    }
  }
  oval(x,y,w,w,brass[0])
  oval(x,y-1,w-1,w-1,brass[3])
  oval(x,y,w-2,w-2,ink)
  for (let i=0;i<4;i++) {
    const a=t+i*PI/2
    r(x+(w-2)*cos(a)-1,y+(w-2)*sin(a)-1,2,2,brass[2])
  }
  oval(x,y,1,1,silver[1])
  r(x-1,y-1,2,1,silver[4])
}

function tassel({line,oval,r},x,y,t,length) {
  const a=round(sin(t*3.7+x)*2)
  line(x,y,x+a,y+6,ink,2)
  line(x,y,x+a,y+6,brass[3])
  oval(x+a,y+6,3,3,ink)
  oval(x+a,y+6,2,2,ruby[2])
  r(x+a-1,y+5,1,1,milk)
  for(let j=-2;j<=2;j++) line(x+a,y+9,x+2*a+j*1.5,y+length-abs(j),j%2 ? ruby[1] : ruby[3],2)
  r(x+a-2,y+9,5,2,brass[3])
}

function flame({r},x,y,t) {
  for(const [offset,color] of [[0,ruby[1]],[1,'#ff5715'],[2,'#ffb52b'],[3,'#fff69a']]) {
    for(let j=-1;j<=1;j++) {
      const height=(j?8:12)+round(1.5*sin(t*9+j*4))-3*offset
      for(let i=0;i<height;i++) {
        const width=round((j ? 2.4 : 3.2)*(1-i/height))
        const drift=i*.26+sin(i*.65+t*6)
        r(x+4+j*4+drift-width,y-i,2*width+1,1,color)
      }
    }
  }
  const rise=(t*1.45)%1
  r(x+7-2*rise,y-8-5*rise,1,2,brass[4])
}

function panda({oval,r,line},x,y,t) {
  for(const d of [-1,1]) {
    oval(x+d*5,y-4,3,3,ink)
    oval(x+d*5,y-5,2,1,black[3])
  }
  oval(x,y,8,7,ink)
  oval(x,y,7,6,china[2])
  oval(x,y-1,7,5,milk)
  for(const d of [-1,1]) {
    oval(x+d*3,y-1,2,2,ink)
    if(t%3.6<3.39) r(x+d*3,y-2,1,1,milk)
    else line(x+d*3-1,y-1,x+d*3+1,y-1,china[2])
    r(x+d*5-1,y+2,2,1,'#ff7c70')
  }
  r(x-1,y+2,3,1,ink)
  r(x,y+3,1,1,ink)
}

function dragon({oval,r,line},x,y,t) {
  for(const d of [-1,1]) {
    line(x,y-2,x+6*d,y-8,ink,3)
    line(x,y-2,x+6*d,y-8,brass[3],2)
    oval(x+5*d,y,4,3,ruby[0])
    line(x+d*2,y,x+d*8,y-3,ruby[2],2)
  }
  oval(x,y,7,6,ink)
  oval(x,y,6,5,brass[2])
  for (const d of [-1,1]) {
    oval(x+3*d,y-1,2,2,ink)
    r(x+3*d,y-2,1,1,milk)
    line(x+d,y-2,x+6*d,y-5,brass[4],2)
    line(x+4*d,y+2,x+8*d,y+4+sin(t*4),brass[3])
  }
  oval(x,y+3,5,3,ink)
  oval(x,y+3,4,2,brass[3])
  for (const d of [-1,1]) r(x+d*2,y+2,1,2,brass[0])
}

function crystal({r},x,y,w) {
  for(let j=-w;j<=w;j++) {
    const a=w-abs(j)
    r(x-a,y+j,2*a+1,1,ink)
    if(!a) continue
    r(x-a+1,y+j,2*a-1,1,j>0 ? ice[1] : ice[3])
    r(x,y+j,a,1,j>0 ? ice[2] : ice[4])
  }
}

// u is distance along the handle, v its perpendicular offset. Integer
// screen diagonals keep even the narrowest bamboo tips continuous.
function shaft(p,side,set,close,t,broth) {
  const {r,line,oval}=p
  const end=[65,62,62,59,61,63,60,61,64,62][set]+(side?0:3)
  const grip=side ? 34 : 29
  const flex=side?0:[0,1,-3,2,4,0,-2,2,0,4][set]
  function spine(u) {
    if(side) return side*(3.6-2.5*close+(3.8+1.25*close)*u/end)
    return flex*sin(u/end*PI*1.6)
  }
  function at(u,v=0) {
    const q=spine(u)+v
    return [round(u+q),round(-u+q)]
  }

  const gleam=9+((t*.4+set*.135)%1)*66
  const collar=brothBands[broth]
  const first=side?0:12
  for(let j=first;j<=end*2;j++) {
    const u=j/2, gripEnd=u>=grip
    let material=gripEnd?handles[set]:tips[set]
    let radius=side ? .97+u*.021 : gripEnd ? 3.35 : 2
    const band=abs(grip-u)<1.5
    switch(set) {
      case 0:
        if(!side && !gripEnd) material=silver
        if(band || u>end-3 || abs(u-end+11)<1) material=brass
        if(!side && (band || u>end-3)) radius+=.8
        break
      case 1:
        if(!side || u>=19) material=leaf
        if(u>12 && u%13<2.5) {
          radius+=.95
          material=u%13<1.5?bamboo:leaf
        }
        break
      case 2:
        if(gripEnd) radius+=1.3*sin((u-grip)*.26)
        if(band || u>end-2 || u>13 && u<15) material=cobalt
        break
      case 3:
        if(gripEnd) {
          radius+=1.6*sin(PI*(u-grip)/(end-grip))
          if(u>end-3) material=leaf
        } else if(u<11) material=black
        if(band) material=brass
        break
      case 4:
        if(gripEnd) {
          radius+=1.3*sin(u*.48)
          if(u%8<2) material=coral
        }
        if(band || u>end-2) material=brass
        break
      case 5:
        if(u>25) radius+=.4+abs(sin((u-22)*.25))
        if(u%15<1.5 && u>10) material=silver
        break
      case 6:
        if(band || u>end-4 || abs(u-22)<1) material=ruby
        if(gripEnd && u%6<2) radius+=.6
        break
      case 7:
        if(u>12 && (u%12<5 || u<grip)) material=black
        if(band || u>end-5) material=leaf
        if(gripEnd) radius+=.65*cos(u*.52)
        break
      case 8:
        if(j<25 && side) material=black
        if(u>16 && u<34) radius+=1
        if(gripEnd) radius+=.5
        if(band || abs(u-17)<1 || u>end-4) material=brass
        break
      case 9:
        if(u>22) radius+=.65*sin(.35*u)
        if(band || u>14 && u%14<2) material=brass
        break
    }
    // The dual-pot collar follows the shaft's bend and both moving chopsticks.
    const edge=abs(u-28)
    const wrapped=collar && edge<=8
    if(wrapped) radius=side ? 3 : 4.5
    const mid=u+spine(u)
    const a=round(mid-radius), b=round(mid+radius)
    for(let x=a-1;x<=b+1;x++) {
      const q=x-mid
      const y=x-j
      const shade=x===a ? 2 : x===a+1 ? 4 : x===b ? 0 : q>0 ? 1 : 3
      let color=material[shade]
      if(gripEnd) {
        if(set===2 && abs(sin(u*.63+q))<.42) color=cobalt[q>0?1:3]
        if(set===5 && (u+q)%10<3) color=ice[abs(round(q))%3+1]
        if(set===6 && (u+abs(q))%5<1.6) color=brass[q>0?1:4]
        if(set===8 && u<54 && floor(u*.56)%2) color=black[2]
        if(set===9 && (u+1.5*q)%9<1.6) color=ice[3]
      }
      if(set===8 && u>18 && u<32 && abs(q)<1.25) {
        color=abs(u-25-4*sin(t*3))<1.8?brass[4]:ink
      }
      if(abs(gleam-u)<1.3 && q<0) color=milk
      if(wrapped) {
        color=edge>=7 ? ink : edge>=5.5 ? brass[shade] : collar[shade]
        // One gold inlay for red broth, two green inlays for clear broth.
        const pin=broth==='red' ? edge : abs(edge-2)
        if(pin<1.1 && abs(q)<1.1) color=broth==='red' ? brass[4] : surf[1]
      }
      if(x<a || x>b) color=ink
      r(x,y,1,1,color)
    }
  }

  const [x,y]=at(end)
  const [u,v]=at(45)
  switch(set) {
    case 0:
      if(side) {
        r(x-2,y-2,5,4,ink)
        r(x-1,y-2,4,3,brass[3])
        r(x,y-2,2,2,milk)
      } else {
        oval(x,y,5,5,ink)
        oval(x,y,4,4,brass[3])
        oval(x,y,2,2,ruby[0])
        tassel(p,x+2,y+3,t,17)
      }
      break
    case 1:
      sprig(p,x-1,y+1,1,t)
      if(!side) sprig(p,u,v,-1,t)
      break
    case 2:
      oval(x,y,5,5,cobalt[0])
      flower(p,x,y,3,china[4],cobalt[2])
      if(!side) flower(p,u,v,3,china[4],cobalt[1])
      break
    case 3:
      oval(x,y,4,4,leaf[0])
      line(x-2,y+1,x+4,y-4,leaf[3],2)
      flame(p,x-4,y,t+side)
      break
    case 4:
      for(const pad of [1,0]) for(let j=-2;j<=2;j++) {
        const a=j*.48-PI/4
        const u=x+round(7*cos(a)), b=y+round(7*sin(a))
        const color=pad?coral[0]:coral[j%2?2:4]
        line(x-3-pad,y+2-pad,u-pad,b-pad,color,2+pad*2)
        oval(u,b,2+pad,2+pad,color)
      }
      oval(x-1,y+1,5,5,surf[0])
      oval(x-1,y+1,4,4,china[2])
      oval(x-2,y,3,3,milk)
      glint(p,x-2,y,round(2+sin(t*4)))
      break
    case 5:
      crystal(p,x,y,7)
      if(!side) crystal(p,u,v,5)
      glint(p,x+2,y-2,round(2+2*sin(t*4)))
      break
    case 6:
      dragon(p,x,y,t)
      if(side>=0) tassel(p,x+6,y+1,t,21)
      break
    case 7:
      panda(p,x,y,t+.3*side)
      if(side>=0) sprig(p,u+3,v,1,t)
      break
    case 8:
      gear(p,x,y,5,t)
      gear(p,x-8,y+5,3,-1.67*t)
      if(side>=0) {
        const [a,b]=at(34)
        r(a+3,b,3,8,ink)
        r(a+4,b,1,7,brass[3])
        oval(a+4,b+8+2*sin(t*3),3,3,ink)
        oval(a+4,b+7+2*sin(t*3),2,2,ruby[2])
        r(a-6,b-6,5,4,brass[0])
        r(a-6,b-6,5,1,brass[4])
        const puff=(t*1.2)%1
        for(let j=0;j<3;j++) {
          const w=round(3*sin(PI*puff))
          if(w) oval(a-4-j-puff*6,b-7-2*j-puff*8,w,w,'#fff4da91')
        }
      }
      break
    case 9:
      // Crescent of beaten gold encasing a little floating star.
      for(let j=-7;j<=7;j++) {
        for(let i=-7;i<=7;i++) {
          const d=hypot(i,j), hollow=hypot(i-3,j+2)
          if(d>7 || hollow<5) continue
          r(x+i,y+j,1,1,d>6.3?ink:hollow<6?brass[2]:brass[4])
        }
      }
      glint(p,x+3,y-2,round(3+sin(4*t)),milk)
      for(let j=0;j<3;j++) {
        const a=t*2+j*2*PI/3
        glint(p,x+8*cos(a),y+4*sin(a),1,ice[3])
      }
      break
  }
}

// Each shape is measured from the lip's center. The skimmers are wider and
// shallower, while the soup spoons have a deeper well and a curved foot.
function contour(set,x,y) {
  const a=atan2(y,x)
  const distance=hypot(x,y)
  switch(set) {
    case 1: return distance/(.89+.12*cos(a+.65))
    case 2: return distance/(.95+.05*cos(8*a))
    case 3: return distance/(.93+.14*cos(3*a-.6))
    case 4: return distance/(.9-.17*y+.077*cos(10*a))
    case 5: return max(abs(x),abs(y),.706*(abs(x)+abs(y)))
    case 6: return distance/(.98+.06*cos(6*a))
    case 8: return distance/(cos(14*a)>.05?1:.88)
    case 9: return distance/(.91+.14*sin(5*a))
    default: return distance
  }
}

function hole(set,x,y) {
  const v=1.7*y
  const a=atan2(v,x), d=hypot(x,v)
  switch(set) {
    case 1: return (x+18)%5<3 && (y+8)%3<2
    case 2: return d<2.1 || d<10 && d>4 && cos(6*a)>.19
    case 3: return abs(x-round(2*sin(y*.75))-6*round(x/6))<1.6
    case 4: return y<2 && cos(17*atan2(x,6-y))>.25
    case 5: return d<3 || abs(sin(3*a))*d<1.3 || d>7 && cos(6*a)<-.78
    case 6: return d<2.5 || d>4 && d<10 && sin(3*a+d*.55)>.23
    case 7: return hypot(x,v-3)<4.8 || d>6 && d<10.5 && v<0 && sin(7*a)>.1
    case 8: return d<3 || d>5 && d<9 && cos(a*8)>.04
    case 9: return d<5+1.8*sin(5*a) || d>8 && d<10 && cos(a*8)>.25
    default: return hypot((x+24)%6-3,((y+6)%4-2)*1.5)<1.85
  }
}

const dishes = new Map()
function bowl(tool,set) {
  const key=2*set+tool
  if(dishes.has(key)) return dishes.get(key)
  const canvas=document.createElement('canvas')
  canvas.width=40
  canvas.height=32
  const c=canvas.getContext('2d')
  c.translate(20,16)
  const { r,oval }=painting(c)
  const skim=tool===1
  const color=bowls[set]
  const rx=skim?15.3:13.8, ry=skim?8.6:8.2
  const thick=skim?2:5
  if(set===7) {
    for(const d of [-1,1]) {
      oval(d*10,-9,5,4,ink)
      oval(d*10,-9,3,2,black[2])
    }
  }
  if(set===6 || set===3) {
    for(const d of [-1,1]) {
      oval(d*14,-6,3,5,ink)
      oval(d*14,-6,2,4,brass[3])
      oval(d*14,-6,1,2,ink)
    }
  }
  const face=[]
  for(let y=-11;y<=10;y++) for(let x=-17;x<=17;x++) {
    const d=contour(set,x/rx,y/ry)
    if(d>1) continue
    face.push([x,y,d])
    r(x-1,y-3,3,thick+3,ink)
  }
  for(const [x,y] of face) {
    const shade=x<0?2:abs(x)>10?0:1
    r(x,y-2,1,thick+1,color[shade])
  }
  for(const [x,y,d] of face) {
    const cut=skim && d<.74 && hole(set,x,y)
    if(cut) {
      if(!hole(set,x,y-1)) r(x,y-2,1,1,color[0])
      else c.clearRect(x,y-2,1,1)
      continue
    }
    let shade
    if(d>.91) shade=y<0?4:2
    else if(d>.78) shade=3
    else if(d>.68) shade=y<0?0:2
    else shade=y<-2?1:y<3?2:3
    let tone=color[shade]
    if(set===1 && skim && d<.79) tone=bamboo[(x+18)%5===3?1:3]
    if(set===2 && d>.76 && (x+16)%5<2) tone=cobalt[2]
    if(set===4 && d>.75 && y<2 && cos(15*atan2(x,6-y))>.34) tone=coral[1]
    if(set===5 && y<0 && d>.8 && x<0) tone=ice[4]
    if(set===6 && d>.8 && x%4===0) tone=ruby[2]
    if(set===7 && d>.78) tone=y>0?black[2]:black[0]
    if(set===8 && d>.87) tone=brass[x%3?3:2]
    if(set===9 && d>.86) tone=brass[3]
    if(!skim && d<.71) {
      const stock=set===3 ? ruby : set===5 || set===7 ? china : set===4 ? coral : bamboo
      tone=stock[y<-3?0:d>.6?1:y>0?3:2]
      if(set===9 && y<0) tone=coral[1]
    }
    r(x,y-2,1,1,tone)
  }
  if(set===4) {
    oval(0,7,4,3,coral[0])
    oval(0,6,3,3,china[3])
    oval(-1,5,1,1,china[4])
  }
  if(set===8) {
    for(let i=-1;i<=1;i++) {
      oval(i*8,7-2*abs(i),2,2,ink)
      oval(i*8,6-2*abs(i),1,1,brass[3])
    }
  }
  dishes.set(key,canvas)
  return canvas
}

function spoon(p,tool,set,close,t) {
  const {oval,r}=p
  const dx=round(sin(3*t)*2)
  if(tool===2) {
    if(set===7) {
      for(const d of [-1,1]) oval(d*4,-4,2,2,ink)
      oval(0,-2,5,4,milk)
      for(const d of [-1,1]) oval(d*2,-2,1,1,ink)
      r(0,-1,1,1,ink)
    } else if(set===2 || set===9) {
      flower(p,dx,-2,2,set===9?brass[1]:ruby[3],set===9?brass[4]:milk)
    } else {
      r(-5+dx,-3,4,2,leaf[1])
      r(-4+dx,-4,3,1,leaf[3])
      r(2+dx,-1,3,2,set===3?milk:ruby[2])
      r(3+dx,-2,3,1,set===3?brass[4]:ruby[4])
    }
    r(-8+dx,-5+round(close*2),5,1,milk)
    r(3-dx,1,3,1,milk)
    for(let j=0;j<3;j++) {
      const age=(t*.71+j/3)%1
      for(let i=0;i<7;i++) {
        const x=(j-1)*5+2*sin(t*3+i*.53+j)
        const y=-8-age*12-i
        r(x,y,2,2,set===5?'#a1ffff71':'#fffce448')
      }
    }
  }
  for(let i=0;i<(tool===1?3:1);i++) {
    const age=(t*.84+.093*i)%1
    if(age>.67) continue
    const x=tool===1?i*7-7:-7
    const y=8+round(10*age*age)-round(3*close)
    oval(x,y,1,1,tool===1?brass[2]:ruby[3])
    r(x,y-1,1,1,milk)
  }
  glint(p,-11,-6,round(2*sin(t*4+set)))
}

export function drawUtensil(c,tool,x,y,close=0,set=0,t=0,side) {
  c.save()
  c.translate(round(x),round(y))
  const p=painting(c)
  if(tool===0) {
    shaft(p,-1,set,close,t,side)
    shaft(p,1,set,close,t,side)
    if(close>.6) {
      p.oval(0,3,1,2,brass[2])
      p.r(0,2,1,1,milk)
    }
  } else {
    c.translate(0,round(close*2))
    shaft(p,0,set,close,t,side)
    const sprite=bowl(tool,set)
    const dip=round(3*close)
    c.imageSmoothingEnabled=false
    c.drawImage(sprite,-20,-16+dip,40,32-dip*2)
    spoon(p,tool,set,close,t)
  }
  c.restore()
}
