import { word, pepper, burst } from './comic.js'
import { painting } from '../painting.js'

const { sin, cos, PI, round, min, max }=Math
const ink='#210b27', paper='#fff5d5', yellow='#ffda29'
const ease=x=>1-(1-min(1,max(0,x)))**3

export function drawLogo(ctx,t,off) {
  ctx.save()
  ctx.translate(0,off)
  ctx.imageSmoothingEnabled=false
  ctx.beginPath()
  ctx.rect(4,4,242,140)
  ctx.rect(4,144,226,41)
  ctx.clip()
  const { r, line, oval }=painting(ctx)
  const time=t%4, phase=time*PI/2
  const exit=ease((time-3.66)/.34)
  const open=ease(time/.55)-exit
  const hit=sin(PI*min(1,max(0,(time-.2)/.35)))
  const size=.56+open*.39+.08*hit+.022*sin(phase*5)

  burst(ctx,122,94,214*size,167*size,.04*sin(phase*3))

  // The tips sweep in opposite directions about a common crossing point.
  const tip=118
  for (const d of [-1,1]) {
    const angle=.2+.44*open+.105*hit+.045*sin(phase*3)
    const px=i=>122+d*i*cos(angle)*(.84+.16*open)
    const py=i=>93+i*sin(angle)
    for (const [pad,color] of [[3,paper],[2,ink],[0,'#990c21']]) {
      for (let i=-126;i<=tip;i++) {
        const w=round(4.7-i*.022)+pad
        r(px(i)-w,py(i)-w,w*2+1,w*2+1,color)
      }
    }
    for (let i=-126;i<=tip;i++) {
      const w=round(4.7-i*.022)
      const collar=i<-120 || i>=-112 && i<-109 || i>=-104 && i<-98 || i>-80 && i<-76
      if (collar) {
        line(px(i)-d*w,py(i)+w,px(i)+d*w,py(i)-w,yellow,2)
      }
      r(px(i),py(i)-w,3,2,collar?paper:'#ff6820')
      r(px(i),py(i)-w-1,1,1,paper)
    }
    oval(px(-126),py(-126),7,7,ink)
    oval(px(-126),py(-126),5,5,'#fa3120')
    oval(px(-125),py(-127),3,3,'#ffcb45')
    for (let band=0;band<3;band++) {
      // Keep the sweep inside the narrower clip beside the pot handle.
      const ry=120+band*6, rx=ry*.84
      for (let n=0;n<65;n++) {
        const a=angle-.008*n-.03*band
        const width=round(4*(1-n/65))
        r(122+d*rx*cos(a),93+ry*sin(a),width,width,[paper,yellow,'#f83311'][band])
      }
    }
  }

  // Overlap the printed fills and outline only their outside edges.
  const rows=[0,1].map(row=>{
    const d=row?1:-1
    const f=ease((time-.09-row*.17)/.35)-exit
    const shift=round((1-f)*d*231)
    const jump=round(sin(phase*3)*2+5*hit)
    const x=shift+(row?129:116), y=(row?132:55)+jump*d
    return {row,d,f,x,y}
  })
  for (const {row,x,y} of rows) {
    for (let u=-97;u<=97;u++) {
      const v=round(y-.12*u)
      const h=34-max(0,Math.abs(u)-85)
      const start=row?v-h-9:v-h
      for (const [inset,color] of [[0,paper],[2,ink],[5,'#be1824']]) {
        if (Math.abs(u)<=97-inset) r(x+u,start+(row?0:inset),1,2*h+10-inset,color)
      }
      if (Math.abs(u)>92) continue
      const first=start+(row?0:5)
      const last=start+2*h+(row?5:10)
      for (let j=first+(4-first%4)%4;j<last-1;j+=4) {
        if ((x+u+j/2)&2) r(x+u,j,1,2,'#741326')
      }
    }
  }
  for (const {row,d,f,x,y} of rows) {
    for (let i=0;i<2;i++) {
      const k=2*row+i
      const punch=sin(PI*min(1,max(0,(time-.28-.12*k)/.28)))
      const scale=1+.13*punch+.024*sin(phase*4+i)
      const u=x+(i?46:-45)
      word(ctx,k,u,y+(i?-6:6),round(scale*(row?100:96)),round(scale*(row?79:73)),
        -.075+d*.18*(1-f))
    }
  }
  pepper(ctx,24+round(6*open),144+round(5*sin(phase*3)),-1+.14*cos(phase*4))
  pepper(ctx,217,46+round(4*cos(phase*3)),1.13+.15*sin(phase*3))
  ctx.restore()
}
