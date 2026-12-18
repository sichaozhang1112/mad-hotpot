import { painting } from '../painting.js'

const { sin, cos, round, abs, sqrt, floor } = Math
const plum = '#150e1e'
const lamps = [-99, 479, 620]
let background

function riverside() {
  // Overscan above and below the central 512 × 288 composition.
  const image = document.createElement('canvas')
  image.width = 912
  image.height = 384
  const c = image.getContext('2d')
  c.translate(200,48)
  const { r, line, oval, glow, random, pick } = painting(c)
  const sky = ['#111128','#151835','#191f43','#242655','#312c62','#47336c','#674078',
    '#884779','#ad5176','#ce6469','#ed816b','#ffa46e','#ffc779']
  r(-200,-48,912,156,sky[0])
  sky.forEach((color,j) => r(-200,-18+j*8,912,10,color))
  for (let i=0;i<610;i++) {
    const x=random(912)-200, y=random(92)-39
    r(x,y,1,1,pick(['#c4c5faab','#ffefca88','#9690c6aa','#ffbb83ad']))
    if (i%31===0) {
      r(x-1,y,3,1,'#ffe4c7')
      r(x,y-2,1,5,'#ffe4c7')
    }
  }
  glow(359,40,65,'#ff9c663e')
  glow(365,32,25,'#ffb2526d')
  for (let y=-12;y<=12;y++) {
    const a=round(sqrt(156-y*y))
    const b=abs(y+4)>12 ? a : Math.min(a,6-round(sqrt(156-(y+4)**2)))
    if (b>-a) {
      r(365-a,32+y,b+a,1,'#ffb35e')
      if (b+a>1) r(366-a,32+y,b+a-1,1,'#fff1ac')
    }
  }
  for (let i=0;i<85;i++) {
    const x=random(912)-200,y=38+random(44),w=8+random(36)
    r(x,y,w,1,'#ffc29531')
    r(x+4,y-1,round(w*.6),1,'#ffa4a324')
    if (i%3===0) r(x+w+2,y,7,1,'#ffe8b953')
  }
  // The last strip of sunset separates the ridges across the river.
  for (let x=-200;x<712;x++) {
    const y=69+round(5*sin(x*.072)+7*cos(x*.028)+2*cos(x*.19))+random(2)
    r(x,y,1,106-y,'#784273')
    const v=79+round(7*sin(x*.049)+6*cos(x*.021)+3*cos(x*.14))+random(2)
    r(x,v,1,110-v,'#523260')
  }

  function tower(x,y,w,lit) {
    r(x,y,w,112-y,lit?'#312549':'#533561')
    r(x,y,2,112-y,lit?'#76446a':'#935078')
    r(x+1,y-2,w-2,2,lit?'#a35b77':'#805476')
    if (random(2)) {
      r(x+3,y-5,w-6,4,'#3e2e57')
      r(x+4,y-10,1,7,'#362849')
      r(x+4,y-11,1,2,'#ff957b')
    }
    for (let u=x+3;u<x+w-1;u+=3) {
      for (let v=y+2;v<102;v+=4) {
        if (random(4)) r(u,v,1,2,pick(['#b76477','#ffe394','#df8877','#81b3ce','#8c82b4']))
      }
    }
  }
  for (let x=-202;x<710;x+=10+random(5)) {
    if (abs(x-360)>28) tower(x,58+random(29),8+random(8),false)
  }
  for (const x of [-45, 158, 391, 561]) {
    for (let i=0;i<4;i++) {
      const u=x+i*14, y=31+abs(i-1)*8+random(6)
      tower(u,y,12,true)
      r(u+9,y,1,49,'#e99470')
      r(u+3,y+1,1,41,'#4084ab')
    }
    r(x-4,50,62,6,'#342646')
    r(x-4,50,62,2,'#ffc881')
    r(x-2,53,58,1,'#cf7767')
  }
  for (let x=-201;x<712;x+=6+random(6)) tower(x,80+random(15),7+random(5),true)

  // A pair of warm bridge pylons and their draped cables.
  for (const x of [-100,331,525]) {
    for (let i=0;i<=146;i++) {
      const v=81-round(25*((i-73)/73)**2)
      if (i%6===0) r(x+i,v,1,91-v,'#ee7659')
      r(x+i,v,1,2,'#a63c4b')
      r(x+i,v,1,1,'#ffcd7b')
      if (i%5===0) r(x+i,90,1,1,'#fff5b6')
    }
    r(x-7,91,160,5,'#48172e')
    r(x-7,91,160,2,'#ff8846')
    r(x-7,92,160,1,'#ffda89')
    for (const u of [x,x+146]) {
      r(u-4,52,9,60,'#372039')
      r(u-3,51,7,61,'#9f353f')
      r(u-2,52,2,60,'#ff924d')
      r(u+2,52,1,60,'#e4523d')
      r(u-3,51,7,1,'#ffe298')
    }
  }

  function pavilion(x,y,w,h) {
    r(x-w,y,w*2,h,'#2b152c')
    for (let u=-w+3;u<w-3;u+=6) {
      r(x+u,y+2,4,7,pick(['#983c34','#c5552f','#ef7329','#ffc458']))
      r(x+u+1,y+2,2,5,'#ffe387')
      r(x+u,y+4,4,1,'#692638')
      r(x+u-2,y+10,2,h-10,'#8d3929')
    }
    r(x-w-2,y+9,w*2+4,3,'#541e2b')
    r(x-w-2,y+9,w*2+4,1,'#ffa637')
    r(x-w-3,y+6,w*2+6,1,'#be4827')
    for (let u=-w;u<=w;u+=4) r(x+u,y+5,1,5,'#ad3725')
    for (let j=0;j<10;j++) {
      const a=w-9+round(j*j*.16)
      r(x-a,y-10+j,2*a,1,j%3?'#261634':'#51253c')
      if (j===0) r(x-a,y-11,2*a,1,'#fc9c50')
    }
    for (const d of [-1,1]) {
      const p=x+w*d
      line(p-8*d,y-2,p+9*d,y-6,'#231629',3)
      line(p+8*d,y-6,p+10*d,y-10,'#27182b',2)
      line(p+8*d,y-3,p,y,'#ffad3a')
      r(p-8,y,16,1,'#ed6b27')
      r(p+7*d,y-8,3,1,'#ffc559')
      oval(p+3*d,y+3,2,3,'#ed3a16')
      r(p+3*d,y+1,1,5,'#ffb92f')
      r(p+3*d,y+6,1,2,'#f3441d')
    }
    r(x-w,y,2*w,1,'#f58221')
    glow(x,y+5,w+4,'#ff6b144e')
  }
  for (const x of [-110,51,265,565]) {
    pavilion(x+21,43,15,74)
    pavilion(x+21,57,20,60)
    pavilion(x+21,71,24,46)
    pavilion(x-20,66,15,52)
    pavilion(x-33,80,21,38)
    pavilion(x+8,85,21,30)
    pavilion(x+39,91,12,24)
    pavilion(x-28,95,15,19)
    pavilion(x+5,100,19,16)
  }
  r(-200,109,912,5,'#25152f')
  for (let i=0;i<410;i++) r(random(912)-200,107+random(5),1+random(4),1,pick(['#8b383f','#f39542','#ffda88']))
  // Glimmering water. Warm reflected bands break up toward the viewer.
  r(-200,114,912,47,'#1b1b3d')
  for (let y=114;y<151;y++) {
    for (let j=0;j<90;j++) {
      r(random(912)-200,y,random(11)+1,1,pick(['#383067','#312449','#754267','#525384']))
    }
    for (const x of [-89,38,80,240,286,301,331,366,413,477,550,628]) {
      const v=x+random(14)-8
      r(v,y,2+random(12),1,pick(['#d05a47','#ff8735','#bb515d','#fac077']))
      if (random(3)) r(v+3,y,5,1,'#43294e')
    }
  }

  // The restaurant balcony and its tiled eaves frame the river.
  for (let x=-212;x<730;x+=37) {
    r(x-2,138,9,25,plum)
    r(x,140,2,21,'#793332')
    r(x-4,136,13,5,plum)
    r(x-3,136,10,1,'#cf6337')
  }
  r(-200,141,912,9,plum)
  r(-200,142,912,1,'#ae5132')
  r(-200,146,912,1,'#622632')
  r(-200,155,912,8,plum)
  for (const x of [-154,11,518,673]) {
    r(x-11,-48,22,215,'#110d17')
    r(x-8,-48,16,215,'#391823')
    r(x-6,-48,5,215,'#752624')
    r(x+6,-48,2,215,'#b44b2c')
    for (const d of [-1,1]) {
      for (let j=0;j<4;j++) {
        const u=x+d*(17+12*j)
        r(u,-48,4,98-j*12,plum)
        r(u,-48,1,97-j*12,'#62262d')
        r(d>0?x:u,46-j*12,17+j*12,4,plum)
        r(d>0?x:u,49-j*12,17+j*12,1,'#85322d')
      }
    }
    r(x-14,129,28,9,plum)
    r(x-12,134,24,2,'#ac5632')
  }
  for (let x=-200;x<712;x++) {
    const h=round(10-14*sin((x+9)*.0058))
    r(x,-48,1,h+48,plum)
    r(x,h,1,2,'#55212b')
    if (x%8===0) r(x,h+2,4,3,'#261322')
  }

  // Receding lacquered planks, lit from the lantern side.
  r(-200,161,912,175,'#341321')
  for (const [y,h] of [[161,19],[180,25],[205,30],[235,40],[275,49],[324,63]]) {
    r(-200,y,912,h-3,pick(['#723024','#632425','#5a1d22']))
    r(-200,y,912,2,'#a44a2c')
    r(-200,y+h-4,912,1,'#461729')
    for (let i=0;i<h*7;i++) {
      const u=random(912)-200,v=y+3+random(h-8),w=random(51)+5
      const tint=pick(['#37132247','#ff993825','#fa593323','#46122242'])
      r(u,v,w,1,tint)
      r(u+w,v-1,random(22),1,tint)
    }
  }
  glow(442,166,167,'#fb8b2054')
  glow(359,234,124,'#ff982936')
  for (let y=161;y<336;y++) {
    const u=round(262-(y-161)*.18), w=2*(369-u)
    r(u,y,w,1,'#6e1422be')
    if (y%3===0) r(u+12,y,w-24,1,'#270e2277')
    for (const x of [u+7,u+w-7]) {
      const v=abs(y%16-8)
      r(x-5,y,1,1,'#db642e')
      r(x+5,y,1,1,'#db642e')
      if (v<=5) {
        r(x-5+v,y,1,1,'#cf6d38')
        r(x+5-v,y,1,1,'#cf6d38')
      }
      if (v===1) r(x-1,y,3,1,'#dfa250')
    }
  }
  for (const x of lamps) {
    glow(x,43,83,'#ff310f8c')
    r(x-2,-48,5,129,plum)
    r(x,-48,1,125,'#f6b949')
    oval(x,43,23,24,'#320d1c')
    oval(x,43,21,23,'#a41422')
    oval(x,44,19,21,'#ee2314')
    oval(x,44,14,21,'#ff4011')
    oval(x,45,9,20,'#ff8716')
    oval(x,48,6,14,'#ffcb45')
    for (let k=-4;k<=4;k++) {
      const a=round(21*sqrt(1-(k/5.7)**2))
      r(x-a,43+k*4,a*2+1,1,'#7f091f8f')
      r(x-9,44+k*4,15,1,'#fff4a462')
    }
    for (const y of [17,63]) {
      r(x-11,y,23,6,plum)
      r(x-9,y+1,19,3,'#bd541b')
      r(x-8,y+1,13,1,'#ffe894')
      r(x+7,y+1,2,1,'#ffb242')
    }
    r(x-1,68,3,11,'#ff8419')
    oval(x,73,3,3,'#ffe495')
    oval(x,73,2,2,'#912229')
    for (let j=-3;j<=3;j++) r(x+j,78,1,20-abs(j)*2,j%2?'#f02a17':'#851828')
    r(x-4,78,9,2,'#ffae34')
    r(x-2,80,1,13,'#ff8724')
  }
  const shadow=c.createLinearGradient(-160,0,306,0)
  shadow.addColorStop(0,'#110e1b3a')
  shadow.addColorStop(.4,'#100d1cf4')
  shadow.addColorStop(.68,'#160e1be8')
  shadow.addColorStop(.86,'#18102287')
  shadow.addColorStop(1,'#16112200')
  r(-200,-48,912,384,shadow)
  const edge=c.createRadialGradient(327,115,111,327,115,385)
  edge.addColorStop(0,'#19091b00')
  edge.addColorStop(1,'#110818be')
  r(-200,-48,912,384,edge)
  const near=c.createLinearGradient(0,190,0,326)
  near.addColorStop(0,'#14091900')
  near.addColorStop(1,'#130b19c7')
  r(-200,190,912,146,near)
  return image
}

export function drawTitleScene(ctx,t,w,h) {
  background ??= riverside()
  const pad=(w-512)/2, off=floor((h-288)/2)
  ctx.drawImage(background,200-pad,48-off,w,h,-pad,0,w,h)
  ctx.save()
  ctx.translate(0,off)
  const { r,glow }=painting(ctx)
  for (const x of lamps) {
    if (x<18-pad || x>520+pad) continue
    ctx.globalAlpha=.56+.17*sin(t*2.6+x)+.09*sin(t*4.1+x)
    glow(x,44,46,'#ff932783')
  }
  for (let i=0;i<86;i++) {
    const x=212+i*79%481
    const y=115+i*17%23
    ctx.globalAlpha=.34+.34*sin(t*2.1+i*5.5)
    r(x+2*sin(t*2+i),y,2+i%5,1,i%2?'#ffbd55':'#b5b3fd')
  }
  for (let i=0;i<43;i++) {
    const a=(i*.415+t*.12)%1
    const x=213+i*139%349
    ctx.globalAlpha=.7*sin(a*Math.PI)
    r(x+4*sin(a*5+i),146-a*155,1,i%3===0?2:1,'#ffcf66')
  }
  ctx.restore()
}
