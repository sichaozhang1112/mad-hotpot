import { dividerX } from '../../game/game.js'

export const boils = [
  { name:'翻花滚沸', detail:'几股热流交替翻涌，油花被推开又合拢' },
  { name:'蟹眼微沸', detail:'细泡沿锅壁聚起，偶尔冒出一串' },
  { name:'猛火翻江', detail:'成片汤浪接连翻起，浪顶溅出热油' },
  { name:'连珠涌泉', detail:'锅底几处泉眼轮番吐出密集泡串' },
  { name:'云沫慢煨', detail:'细密浮沫随汤水聚散，贴着锅边堆起' },
  { name:'旋流红油', detail:'油膜拧出旋纹，裹着葱花打转' },
  { name:'双潮碰浪', detail:'两侧汤流向中间推挤，交汇处起浪' },
  { name:'锅心开花', detail:'热气从锅心冲开，波纹一圈圈向外传' },
  { name:'碎金急沸', detail:'密集的小涌泡把反光打碎成点点金光' },
  { name:'浓汤慢鼓', detail:'厚汤慢慢鼓包，破开深窝后缓缓回填' }
]

const { sin, cos, floor, round, min, max, sqrt, abs, PI } = Math
const tau = 2*PI
const clamp = v => min(1,max(0,v))
// The local pixel plane runs from (132,60) to (380,202) on the game canvas.
// Distances are measured in the circular pot, before foreshortening.
const W=249, H=143, RX=124, RY=71, aspect=RY/RX
const stride=66, rows=51
const size = stride*rows
const dx=new Float32Array(size), dy=new Float32Array(size)
const height=new Float32Array(size), light=new Float32Array(size)
const energyByMode = [1,.32,1.36,1.13,.62,.91,1.1,.95,1.28,.66]

// On the stove, 0, 1/2 and 1 correspond to 蟹眼微沸, 翻花滚沸 and 猛火翻江.
// Only amplitudes and vent sizes respond to the dial. Multiplying elapsed
// time by the dial would send the whole pot backwards when turning it down.
function energy(mode,intensity) {
  if(intensity===undefined)return energyByMode[mode]
  const fire=2*clamp(intensity)-1
  return 1+abs(fire)*(energyByMode[fire<0?1:2]-1)
}

function hash(n) {
  let h=Math.imul(n ^ 1597334677, 2246822519)
  h=Math.imul(h ^ (h>>>15),3266489917)
  return ((h ^ (h>>>16))>>>0)/4294967296
}

// Adjacent pools share a frame, never liquid. 0 denotes the wall or the flue.
export function poolAt(kind,x,y) {
  const d=((x-256)/RX)**2+((y-131)/RY)**2
  if (d>1 || (kind==='beijing' && d<.085)) return 0
  if (kind==='grid') return 1+(x<215 ? 0 : x>297 ? 2 : 1)+(y<107 ? 0 : y>155 ? 6 : 3)
  if (kind==='dual') return x<dividerX(y)?1:2
  return 1
}

// Thresholds live in the moving oil texture. Small droplets spread first,
// then the wider streaks join together, starting near the S divider.
function chiliOil() {
  const oil=new Float32Array(W*H)
  for(let y=0;y<H;y++) {
    const edge=dividerX(y+60)-132
    for(let x=edge;x<W;x++) {
      const d=(x-edge)/(W-edge)
      const fold=sin(x*.132+y*.18+sin(y*.217)*1.6)
      oil[y*W+x]=min(.84,.31+.49*d+.14*fold+.12*cos(y*.29-x*.07))
    }
  }
  for(let i=0;i<90;i++) {
    const y=round(8+hash(i*53+1)*126)
    const x=dividerX(y+60)-126+round(hash(i*71+3)*77)
    const start=hash(i*37+4)*.48
    const radius=4+round(hash(i*97+7)*11)
    for(let v=-5;v<=5;v++)for(let u=-radius;u<=radius;u++) {
      const p=(y+v)*W+x+u
      const distance=((u+.6*v)/radius)**2+(v/4)**2
      oil[p]=min(oil[p],start+distance*.42)
    }
  }
  return oil
}

const zones = new Map()
function geometry(kind) {
  const key=['dual','grid','beijing'].includes(kind) ? kind : 'round'
  if (zones.has(key)) return zones.get(key)
  const pool=new Uint8Array(W*H)
  const fade=new Float32Array(W*H)
  const radius=new Float32Array(size)
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x
    pool[i]=poolAt(key,x+132,y+60)
    const d=sqrt(((x-RX)/RX)**2+((y-RY)/RY)**2)
    let dist=(1-d)*RX
    if(key==='beijing') dist=min(dist,d*RX-36)
    if(key==='dual') dist=min(dist,abs(x+132-dividerX(y+60)))
    if(key==='grid') dist=min(dist,abs(abs(x-RX)-41),abs(abs(y-RY)-24)*1.6)
    fade[i]=clamp(dist*.09)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<stride;i++){
    const x=(i-1)*4-RX, y=((j-1)*3-RY)/aspect
    radius[j*stride+i]=sqrt(x*x+y*y)
  }
  const geo={pool,fade,radius,key,oil:key==='dual'?chiliOil():null}
  zones.set(key,geo)
  return geo
}

// Use the original stock as a sheet of pigment. A lookup table shades each
// swatch, so a white porridge and a dark soy broth keep their own reflections.
const rgba=new Uint8ClampedArray(4)
const packed=new Uint32Array(rgba.buffer)
function rgb(color) {
  const v=parseInt(color.slice(1),16)
  rgba[0]=v>>16
  rgba[1]=(v>>8)&255
  rgba[2]=v&255
  rgba[3]=255
  return packed[0]
}

function mix(a,b,k) {
  const inv=1-k
  rgba[0]=(a&255)*inv+(b&255)*k
  rgba[1]=(a>>>8&255)*inv+(b>>>8&255)*k
  rgba[2]=(a>>>16&255)*inv+(b>>>16&255)*k
  rgba[3]=255
  return packed[0]
}

export function stainColor(mild,hot,stain) {
  mix(rgb(mild),rgb(hot),clamp(stain))
  return '#'+((rgba[0]<<16)|(rgba[1]<<8)|rgba[2]).toString(16).padStart(6,'0')
}

function colors(palette) {
  const [deep,dark,base,warm,oil,sun]=palette.map(rgb)
  return {
    deep,dark,base,warm,oil,sun,
    shade:mix(dark,deep,.55), lip:mix(oil,sun,.43), glint:mix(sun,rgb('#fffde6'),.65),
    slit:mix(deep,rgb('#360f1d'),.51), foam:mix(oil,sun,.63), blush:mix(warm,base,.44),
    rim:mix(base,oil,.46), gold:mix(warm,oil,.52), white:mix(base,sun,.66)
  }
}

export function prepareStock(source,kind,left,right) {
  const geo=geometry(kind)
  const data=source.getImageData(132,60,W,H)
  const pixels=new Uint32Array(data.data.buffer)
  const palette=[left.map(rgb),right.map(rgb)]
  const pigments=new Uint16Array(W*H)
  const shades=[]
  const redShades=[]
  const seen=new Map()
  for(let i=0;i<pixels.length;i++) {
    if (!geo.pool[i]) continue
    const side=kind==='dual' && geo.pool[i]===2 ? 1 : 0
    const p=palette[side]
    let value=pixels[i] || p[2]
    if(kind==='dual'){
      const other=palette[1-side].indexOf(value)
      if(other!==-1)value=p[other]
    }
    if(!seen.has(value)) {
      seen.set(value,shades.length)
      for(let j=-7;j<=8;j++) {
        const target=j<0?p[0]:j>6?p[5]:p[4]
        shades.push(mix(value,target,abs(j)*.082))
        if(geo.oil) {
          const hot=palette[0]
          redShades.push(mix(hot[p.indexOf(value)]??hot[2],hot[j<0?0:j>6?5:4],abs(j)*.082))
        }
      }
    }
    pigments[i]=seen.get(value)+7
  }
  const hot=colors(left), mild=colors(right)
  return {...geo,pigments,shades:new Uint32Array(shades),redShades:new Uint32Array(redShades),hot,mild}
}

// A coarse height field carries both the oil and its highlights. Specular
// crests come from slope, while the actual oil follows horizontal transport.
function flow(stock,mode,t,heat,rolling) {
  const phi=t*.25
  for(let j=0;j<rows;j++) {
    const y=((j-1)*3-RY)/aspect
    const swell=sin(y*.062+t*1.8), shear=cos(y*.113-t*2.4)
    for(let i=0;i<stride;i++) {
      const k=j*stride+i, d=stock.radius[k]
      const x=(i-1)*4-RX
      const a=sin(x*.082+swell+t*1.15)
      const b=cos(x*.114-y*.091+t*2.05+shear*.94)
      const c=sin(y*.18+a*1.3-t*2.6)
      const u=cos(y*.051+x*.035-t*.87)
      let vx=3.4*swell-2.2*b+2*u
      let vy=1.9*a+1.1*c-1.5*u
      let h=.75*a+.67*b+.7*c
      if(rolling) {
        const roll=sin(y*.123+1.25*a-t*5.35)
        h+=(2.6*roll+max(roll,0)**4)*rolling
        vy+=4*roll*rolling
        vx+=3*cos(y*.123-t*5.35)*rolling
      } else if(mode===3) {
        h+=.45*sin(2.2*c+x*.16+t*3.4)
      } else if(mode===4) {
        vx+=5*shear
        vy+=4*cos(x*.054+t)
      } else if(mode===5) {
        // Rotate the texture on closed streamlines. In a divided vessel,
        // each basin instead gets its own smaller eddy.
        if(stock.key==='dual' || stock.key==='grid') {
          const period=stock.key==='grid'?41:56
          vx+=12*sin(y*PI/period+t*.8)
          vy-=6*sin(x*PI/period-t*.8)
        } else {
          const angle=-phi+.46*sin(d*.039-phi*2)+.005*d
          vx+=x*(cos(angle)-1)-y*sin(angle)
          vy+=aspect*(y*(cos(angle)-1)+x*sin(angle))
        }
        h+=sin(d*.27+3*a-t*2)
      } else if(mode===6) {
        const edge=x-11*sin(y*.055+t*1.9)
        const ridges=cos(abs(edge)*.14+t*4.6)
        vx+=Math.sign(edge)*(ridges-1)*5
        h+=2.5*ridges+max(0,1-abs(edge)/24)*3
      } else if(mode===7) {
        const rings=sin(d*.204-6.2*t)
        h+=rings*2.1+1.1*sin(d*.404-12.4*t)
        vx+=x*6*rings/(d+1)
        vy+=y*3*rings/(d+1)
      } else if(mode===8) {
        h+=.66*sin(x*.57+t*5+shear)+.59*cos(y*.42-u-t*5)
      } else if(mode===9) {
        const fold=sin(x*.056+cos(y*.05+t)*1.6+t*.96)
        h+=fold*2.5
        vy+=fold*2
      }
      dx[k]=vx*heat
      dy[k]=vy*heat
      height[k]=h*heat
    }
  }
}

function shadeField() {
  for(let i=stride+1;i<size-stride-1;i++) {
    const tilt=(height[i+stride]-height[i-stride])*.71+(height[i+1]-height[i-1])*.39
    light[i]=max(-7,min(8,tilt*1.22+max(0,tilt-1.2)*2.1+height[i]*.37))
  }
}

function refract(stock,out,stain) {
  const {pool,fade,shades,pigments,oil,redShades}=stock
  for(let y=0;y<H;y++) {
    const v=(y%3)/3
    let k=(1+floor(y/3))*stride+1
    for(let x=0;x<W;x+=4,k++){
      let sx=dx[k]*(1-v)+dx[k+stride]*v
      let sy=dy[k]*(1-v)+dy[k+stride]*v
      let sl=light[k]*(1-v)+light[k+stride]*v
      const ix=(dx[k+1]*(1-v)+dx[k+stride+1]*v-sx)*.25
      const iy=(dy[k+1]*(1-v)+dy[k+stride+1]*v-sy)*.25
      const il=(light[k+1]*(1-v)+light[k+stride+1]*v-sl)*.25
      for(let j=0;j<4 && x+j<W;j++, sx+=ix,sy+=iy,sl+=il) {
        const p=y*W+x+j, zone=pool[p]
        if(!zone){out[p]=0;continue}
        const f=fade[p]
        const px=round(x+j+sx*f),py=round(y+sy*f), source=py*W+px
        const sample=px>=0 && px<W && pool[source]===zone?source:p
        const shade=pigments[sample]+round(sl*f)
        if(stain && zone===2) {
          const slick=clamp((stain-oil[sample])*7)
          out[p]=mix(shades[shade],redShades[shade],slick+(1-slick)*stain*.48)
        } else out[p]=shades[shade]
      }
    }
  }
}

// A vent persists between eruptions. Its smaller daughter bubbles have
// independent volume, birth time and drift, but share the same heat pulse.
const vents=[24,40,18,7,24,17,17,15,87,15]
const family=[4,2,7,6,3,4,5,4,2,2]
const period=[1.28,2.12,1.1,1.14,1.74,1.37,1.34,1.57,.84,2.17]
const capRadius=[8.1,3.4,9.3,5.5,4,6.7,7.5,8,3.5,10]
const events=[]
function erupt(stock,mode,t,amount=1,count=0) {
  const {key,pool}=stock
  for(let i=0;i<vents[mode];i++) {
    const seed=i*2077+mode*937
    const theta=i*2.39996+hash(seed)*.2
    let r=101*sqrt((i+.57)/vents[mode])
    if(key==='beijing') r=47+r*.57
    const sx=cos(theta), sy=sin(theta)
    let u=r*sx,v=r*sy
    let scatter=13, size=capRadius[mode], surge=1
    if(mode===0) {
      u+=7*sin(theta+t*.67)
      v+=5*cos(theta*3+t*.82)
      surge=.77+.25*sin(theta*3+t*2.9)+.14*cos(1.76*t+i)
    } else if(mode===1) {
      if(i%7) {u=sx*115;v=sy*115}
      scatter=5
    } else if(mode===2) {
      v+=10*sin(t*3.3+u*.037)
      surge=.98+.2*cos(t*4.7-v*.1)
      scatter=19
    } else if(mode===3) {
      scatter=5.4
      surge=.78+.36*sin(i*16+t*3)
    } else if(mode===4) {
      const drift=theta+sin(t*.36+theta)*.3
      u=cos(drift)*r*1.03
      v=sin(drift)*r*1.03
      scatter=10
    } else if(mode===5) {
      u=r*cos(theta+t*.42-r*.008)
      v=r*sin(theta+t*.42-r*.008)
    } else if(mode===6) {
      v=sin(theta)*98
      if(i%4)u=9*sin(v*.055+t*1.9)
      scatter=9
    } else if(mode===7) {
      const pulse=.5+.5*sin(t*3.1)
      const ring=(key==='beijing'?46:9)+i*2.5+pulse*18
      u=sx*ring
      v=sy*ring
      surge=.64+.59*pulse
      scatter=10
    } else if(mode===8) {
      scatter=9
    } else {
      scatter=14
      surge=.88+.16*sin(i+1.6*t)
    }
    if(key==='beijing' && u*u+v*v<43*43) {u=sx*50;v=sy*50}
    const vent=pool[round(RY+v*aspect)*W+round(RX+u)]
    const heat=key==='dual'?(vent===1?1.08:.82):key==='grid'?(vent===5?1.35:vent%2?.78:1):1
    for(let j=0;j<family[mode];j++){
      const ventSeed=seed*43+j*53
      const clock=t*heat/(period[mode]*(.72+hash(ventSeed+2)*.56))+hash(seed+1)+j*.208
      const stage=floor(clock), age=clock-stage
      const id=ventSeed+stage*7919
      if(age>.89 || age<.008 || hash(id+7)>.92)continue
      const a=tau*hash(id+4)
      const spread=scatter*(.2+hash(id+8))
      const x=RX+u+cos(a)*spread+sin(age*3.2+i)*1.7
      const y=RY+(v+sin(a)*spread+cos(i+age*3.8)*2)*aspect
      if(x<2||x>=W-2||y<2||y>=H-2)continue
      const p=round(x)+W*round(y), zone=pool[p]
      if(!zone || (vent && zone!==vent))continue
      const strength=(j===0 ? 1.15:.33+.68*hash(id+14))*surge*(.72+.43*hash(id+5))
      let radius=max(1.1,min(13,size*strength))*(.72+.28*stock.fade[p])
      if(amount<1) {
        // A few vents nucleate first. Grow their area as heat reaches the
        // others, instead of swapping all the bubble positions at once.
        const onset=hash(ventSeed+87)*.37
        if(amount<=onset)continue
        radius*=sqrt((amount-onset)/(1-onset))
        if(radius<.75)continue
      }
      const e=events[count]??={}
      e.x=x;e.y=y;e.r=radius;e.age=age;e.zone=zone;e.seed=id;e.mode=mode
      // Warm up the surface, then collapse through it, leaving a moving swell.
      e.burst=.25+hash(id+43)*.12+(mode===9?.13:0)
      if(radius>2.3) push(e,stock)
      count++
    }
  }
  return count
}

function push(e,stock) {
  const age=e.age-e.burst
  const radius=e.r
  const k=age<0?e.age/e.burst:1-age/(.89-e.burst)
  const ring=age<0?radius*.63:radius*(1+3.7*age)
  const reach=ring+7
  const cx=e.x*.25+1,cy=e.y/3+1
  const x0=max(1,floor(cx-reach*.25)), x1=min(stride-2,round(cx+reach*.25))
  const y0=max(1,floor(cy-reach*.19)), y1=min(rows-2,round(cy+reach*.19))
  const heightScale=radius*.46*k
  const recoil=2*clamp((age-.015)*6)-1
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++) {
    if(stock.pool[(j-1)*3*W+(i-1)*4]!==e.zone)continue
    const x=(i-cx)*4,y=(j-cy)*3/aspect, d=sqrt(x*x+y*y+.1)
    const slope=max(0,1-abs(d-ring)/6)
    if(!slope) continue
    const h=slope*heightScale
    const p=j*stride+i
    dx[p]+=x*h*recoil/d
    dy[p]+=(y*recoil/d-.7)*h*aspect
    height[p]+=h*1.7
  }
}

// A cap is the same colored liquid as the surrounding stock. Its sloping
// near rim darkens while a small, moving reflection skates across the crest.
function cap(dot,x,y,r,lean,p) {
  const w=round(r)
  const top=max(1,round(r*.69))
  const bottom=round(r*.31)
  for(let j=-top;j<=bottom;j++){
    const v=(j+.19*r)/(top*.86+.3)
    const span=r*sqrt(max(.08,1-v*v))
    const start=round(-span+v*lean), end=round(span+v*lean)
    for(let i=start;i<=end;i++) {
      let color=j===bottom?p.dark:j>0?p.base:j<-top*.59?p.gold:p.warm
      if(i===end || (j>0 && i>end-2))color=p.dark
      else if(i===start)color=p.rim
      if(j<0 && i>start && i<start+w*.53 && j<=-top*.45)color=p.oil
      dot(x+i,y+j,color)
    }
  }
  dot(x-round(w*.28),y-top,p.sun)
  if(r>2.6)dot(x-round(w*.28)-1,y-top+1,p.glint)
  if(r>5) {
    dot(x-round(w*.28),y-top+1,p.glint)
    dot(x+round(w*.46),y-1,p.oil)
  }
}

// Discontinuous arcs rather than an unbroken ring. The far side catches
// the ceiling light, the near side reflects the darker wall of the vessel.
function wake(dot,x,y,r,t,side,p) {
  const w=round(r)
  for(let j=-w;j<=w;j++){
    const u=j/r
    const v=round(r*aspect*sqrt(max(0,1-u*u))*.87)
    if(u>-.84 && u<-.32+t*.43)dot(x+j,y-v,p.oil)
    if(u>.28 && u<.95-t*.19)dot(x+j,y+v,p.dark)
    if(side*u>-.72 && side*u<.07 && t<.69)dot(x+j,y+v+1,p.rim)
  }
}

function burst(dot,x,y,e,p,mode) {
  const f=(e.age-e.burst)/(.89-e.burst)
  const r=e.r
  const side=e.seed%2?-1:1
  const w=round(r*(1.1-f))
  if(f<.36 || (mode===9 && f<.62)) {
    const deep=f<.15 || (mode===9 && f<.29)
    for(let j=-w;j<=w;j++) {
      const h=round(.38*sqrt(w*w-j*j)*(1-f*1.52))
      for(let k=-h;k<=h;k++)dot(x+j,y+k,deep?(k===h?p.warm:mode===9?p.slit:p.shade):p.dark)
      if(j<0)dot(x+j,y-h-1,p.gold)
    }
  }
  if(r>2 && f<.89)wake(dot,x,y,r*(1+f*2.05),f,side,p)
  if(mode===1 || r<2.3)return
  if(f<.31) {
    // The retracting film folds into an uneven crown around the crater.
    const height=r*sin(PI*f/.31)
    for(let i=0;i<5;i++){
      const u=(i-2)*.45
      const edge=round(.38*sqrt(1-u*u)*r)
      const tip=round(height*(.22+.64*hash(e.seed+i*89)))
      const base=x+round(w*u),dy=y+(i%2===0?edge:-edge)
      for(let j=0;j<tip;j++){
        const a=base+round(u*j*.47)
        dot(a,dy-j,p.warm)
        if(j<tip*.65)dot(a+side,dy-j,p.gold)
      }
      dot(base+round(u*tip*.47),dy-tip,p.sun)
    }
  }
  if(f<.06 || mode===9)return
  // Detached beads inherit the lip's velocity, arc up, then fall into the pool.
  for(let i=0;i<(mode===2?4:2);i++) {
    const a=(f-.06)/(.54+.39*hash(e.seed+i*3+31))
    if(a>1)continue
    const power=mode===3?2.35:mode===2?1.8:1.13
    const y0=r*power*(.52+hash(e.seed+i*53+8))
    const vx=side*(i%2?-1:1)*(.26+hash(e.seed+i+5))*(mode===3?.54:1.6)
    const u=x+round(r*vx*(.2+a))
    const v=y-round(4*a*(1-a)*y0+r*(1-a)*.5)
    dot(u,v,p.sun)
    if(r>4)dot(u,v+1,p.oil)
    if(r>6){dot(u-1,v,p.gold);dot(u-1,v+1,p.warm)}
  }
}

function bubbles(stock,out,count) {
  let zone
  function dot(x,y,color) {
    const i=y*W+x
    if(x>=0 && x<W && stock.pool[i]===zone)out[i]=color
  }
  for(let i=0;i<count;i++) {
    const e=events[i]
    zone=e.zone
    const p=stock.key==='dual' && zone===2?stock.mild:stock.hot
    const x=round(e.x),y=round(e.y)
    if(e.age<e.burst){
      const f=e.age/e.burst
      const r=e.r*sqrt(f)
      const lean=sin(e.seed*.38+f*1.6)*r*.19
      if(r>3)wake(dot,x,y,r*1.31,1-f,1,p)
      cap(dot,x,y,r,lean,p)
    } else burst(dot,x,y,e,p,e.mode)
  }
}

// Patches of foam follow the surface current, with the smallest beads
// gathering on their lee edges. Stable seeds avoid new noise every frame.
function froth(stock,out,mode,t,clusters) {
  const dense=mode===4
  for(let i=0;i<clusters;i++){
    const theta=i*2.4
    const r=dense && i%3===0 ? 45+62*hash(i) : 104+10*hash(123+i)
    const angle=theta+.08*sin(i+t*.74)
    const x=round(RX+cos(angle)*r), y=round(RY+sin(angle)*r*aspect)
    const zone=stock.pool[y*W+x]
    if(!zone)continue
    const k=(1+round(y/3))*stride+round(x*.25)+1
    const p=stock.key==='dual' && zone===2 ? stock.mild : stock.hot
    const scale=.83+.17*sin(i+t*1.4)
    for(let j=0;j<(dense?39:9);j++){
      const id=i*307+j*173
      if(i+1>clusters && i+hash(id+37)>clusters)continue
      const a=hash(id+1)*tau
      const span=(dense?21:11)*sqrt(hash(id+11))*scale
      const u=span*cos(a),v=span*sin(a)*.49
      const px=round(x-u*sin(angle)+v*cos(angle)-dx[k]*.56)
      const py=round(y+(u*cos(angle)+v*sin(angle))*aspect-dy[k]*.56)
      const pixel=py*W+px
      if(stock.pool[pixel]!==zone || px<2 || px>=W-3 || py>=H-2)continue
      const f=sin(id+t*(.94+.7*hash(id+5)))
      if(f<-.7)continue
      out[pixel]=f>.2?p.sun:p.white
      if(j%3===0 || dense) {
        if(stock.pool[pixel+1]===zone)out[pixel+1]=p.foam
        if(stock.pool[pixel+W]===zone)out[pixel+W]=dense?p.rim:p.blush
      }
      if(dense && f>.26 && j%2 && stock.fade[pixel]>.35) {
        out[pixel-1]=p.lip
        out[pixel+W]=p.warm
        out[pixel+W+1]=p.oil
        out[pixel+2*W]=p.foam
      }
    }
  }
}

export function drift(stock,mode,t,x,y) {
  const u=round(x-132),v=round(y-60),idx=v*W+u
  const zone=stock.pool[idx]
  if(!zone)return null
  const k=(1+round(v/3))*stride+round(u*.25)+1
  let tx,ty
  if(mode===5 && stock.key!=='grid' && stock.key!=='dual') {
    const d=stock.radius[k]
    const angle=t*.25-.46*sin(d*.039-t*.5)-d*.005
    tx=256+(u-RX)*cos(angle)-(v-RY)*sin(angle)/aspect+2*sin(t*2+y)
    ty=131+(v-RY)*cos(angle)+(u-RX)*sin(angle)*aspect+cos(x+t*3)
  } else {
    const m=stock.fade[idx]
    tx=x-dx[k]*m*.91
    ty=y-dy[k]*m*.92-clamp(height[k]*.3)*2
  }
  if(poolAt(stock.key,round(tx),round(ty))!==zone)return [round(x),round(y)]
  return [round(tx),round(ty)]
}

export function renderLiquid(stock,mode,t,out,stain=0,intensity) {
  stain=stock.oil ? clamp(stain) : 0
  let count, clusters
  if(intensity===undefined) {
    flow(stock,mode,t,energyByMode[mode],mode===2?1:0)
    count=erupt(stock,mode,t)
    clusters=mode===4?40:mode===2?21:mode===0?13:mode===1?7:5
  } else {
    const fire=2*clamp(intensity)-1
    mode=0
    flow(stock,mode,t,energy(mode,intensity),max(0,fire))
    // Keep the established vents active while the new wave crests build.
    const simmer=fire<0 ? 1+fire : 1-fire*fire
    count=simmer>0 ? erupt(stock,0,t,simmer) : 0
    if(fire) count=erupt(stock,fire<0?1:2,t,abs(fire),count)
    clusters=13+fire*(fire<0?6:8)
  }
  shadeField()
  refract(stock,out,stain)
  if(stain) {
    // Give the caps and foam the same tint as the stock without mutating
    // the cached pristine colors for other rounds or the workshop.
    const mild={}
    for(const key in stock.mild)mild[key]=mix(stock.mild[key],stock.hot[key],stain)
    stock={...stock,mild}
  }
  froth(stock,out,mode,t,clusters)
  bubbles(stock,out,count)
}

export function vapor(c,kind,t,mode,cx,cy,rx,ry,intensity) {
  c.save()
  const heat=energy(mode,intensity)
  c.fillStyle=kind==='ice'?'#e6fcff':'#fff2d8'
  const count=intensity===undefined ? round(9+10*heat) : 6+13*heat
  for(let i=0;i<count;i++){
    const slot=hash(953*i+43)*1.76-.88
    const x=cx+slot*rx, y=cy-ry*sqrt(1-slot*slot)*(.68+.25*hash(i+21))
    const phase=i*.618+t*(.18+.13*(intensity===undefined?heat:1)+.15*hash(i*13))
    const age=phase-floor(phase)
    const lift=age*(65+28*heat)
    const width=(3+3*heat)*(1+age)
    const sway=4+6*hash(i*660)
    for(let j=0;j<24;j++) {
      const up=lift-2*j
      if(up<0)break
      const stretch=sin(j*PI/24)
      const a=i*2+t*1.44-up*.093
      const offset=sin(a)*sway+up*(.12+.16*sin(t*.83+x))+.26*sway*sin(a*2.3+phase)
      const w=round(width*stretch*(.74+.28*cos(a*1.5)))
      const u=round(x+offset), v=round(y-up)
      const alpha=(.065+.072*heat)*sin(age*PI)*stretch*min(1,count-i)
      c.globalAlpha=alpha*.36
      c.fillRect(u-w-3,v,2*w+7,2)
      c.globalAlpha=alpha
      c.fillRect(u-w,v,2*w+1,2)
      if(w>4){
        c.globalAlpha=alpha*.55
        c.fillRect(u+round(.46*w*sin(a))-2,v,4,2)
      }
    }
  }
  c.restore()
}
