import { nodes, provinceAt } from './world.js'
import { ctx, r, oval, line } from '../render/art.js'

export function destination(i) {
  return [nodes[i][0]-16,nodes[i][1]+3]
}

export function trip(from,index,now,enter=false,end=destination(Math.floor(index/3))) {
  const length=Math.hypot(end[0]-from[0],end[1]-from[1])
  const middle=[(from[0]+end[0])/2,(from[1]+end[1])/2-Math.min(39,length*.32)]
  return {from,index,end,now,enter,duration:Math.min(2.3,length/90),middle}
}
function path({from,middle,end},a) {
  return from.map((v,i)=>v*(1-a)**2+2*a*(1-a)*middle[i]+end[i]*a*a)
}

export function traveller(t,at,travel) {
  const progress=travel ? Math.min(1,(t-travel.now)/(travel.duration||.01)) : 0
  if (travel) {
    const length=Math.ceil(travel.duration*12)
    for(let j=0;j<length;j++) {
      const f=j/length
      const [x,y]=path(travel,f)
      oval(x,y,1,1,f<progress?'#fff1ad':'#46343899')
    }
    at=path(travel,progress)
  }
  const moving=travel && progress<1
  const phase=t*18
  const bob=moving?Math.round(1.7*Math.abs(Math.sin(phase))):Math.round(.52*Math.sin(3*t))
  const step=moving?Math.round(Math.sin(phase)*2):0
  const ink='#321d29'
  ctx.save()
  ctx.translate(Math.round(at[0]),Math.round(at[1]))
  if (moving && travel.end[0]<travel.from[0]) ctx.scale(-1,1)
  oval(0,0,7,2,'#35141868')
  for (const i of [-1,1]) {
    const y=Math.min(0,i*step)
    r(i*(step+1)-1,y-5,3,5,ink)
    r(i*(step+1),y-2,3,2,'#693421')
  }
  ctx.translate(0,-bob)
  r(-4,-10,8,7,ink)
  r(-3,-9,6,5,'#f04d27')
  r(0,-8,2,4,'#ffd766')
  r(-6,-9,3,6,ink)
  r(-6,-8,2,4,'#c98131')
  line(-2,-9,-9,-8+step,'#982630',2)
  line(-3,-9,-8,-8+step,'#ff6338')
  r(3-step,-7,2,3,'#ffd09a')
  oval(0,-13,5,5,ink)
  r(-2,-14,7,4,'#ffd499')
  r(-1,-13,1,2,ink)
  r(3,-13,1,2,ink)
  r(-5,-10,8,2,'#ff5623')
  r(-7,-16,15,2,ink)
  for(let j=0;j<4;j++) {
    r(j-6,-16-j,13-2*j,1,'#e39a39')
    r(j-6,-16-j,6-j,1,'#ffe691')
  }
  r(-1,-20,3,1,ink)
  if (moving && !provinceAt(...at)) {
    ctx.translate(0,bob)
    r(-10,-4,21,2,ink)
    r(-9,-3,19,2,'#c56831')
    r(-7,-1,15,2,'#823932')
    r(-5,1,11,1,ink)
    r(-12,1,6,1,'#bceadb')
    r(6,1,5,1,'#bceadb')
  }
  ctx.restore()
  return at
}
