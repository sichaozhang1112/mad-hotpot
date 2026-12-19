import { box, text, cream, gold, ink } from './interface.js'
import { fireRate } from '../game/game.js'

export const fires=['微沸','小沸','滚沸','大沸','狂沸']
export const speed=g=>fireRate(g).toFixed(2)+'×'

// The selected notch is the burner setting. The thin ember below follows the soup.
function flame(x,y,level,t,lit,hover) {
  const phase=t*10+level*2
  const sway=lit?Math.round(Math.sin(phase)):0
  const h=4+level+(lit?Math.round(Math.sin(phase*1.7)):0)
  const outer=lit?'#fd4819':hover?'#f9904c':'#865749'
  const core=lit?'#ffb720':hover?'#ffe2a2':'#c29276'
  box(x-3,y-4,7,4,outer,1)
  box(x-2,y-5,5,6,outer,1)
  box(x-1,y-h,3,h,outer,0)
  box(x+sway,y-h-1,2,2,outer,0)
  box(x-3,y-5,1,3,outer,0)
  box(x-2,y-3,5,3,core,1)
  box(x-1,y-5,2,4,core,0)
  if(lit) box(x,y-2,2,2,'#fff6ac',0)
}

export function fireControl(g,t,y,area,choose,wide=false) {
  const step=wide?60:15
  const left=wide?106:219
  const width=step*5
  if(!wide) box(left-2,y,width+34,20,'#1b0e18e5',2)
  for(let i=0;i<5;i++) {
    const x=left+i*step
    const active=g.fire===i
    const over=area(x,y,step,wide?25:20,()=>choose(i),fires[i])
    if (wide && (active || over)) box(x+1,y,step-2,21,active?gold:'#ffffff29')
    if (!wide && (over || active)) box(x,y+1,step,15,over?'#ffffff40':'#ff7e3638')
    flame(x+(wide?14:7),y+(wide?14:12),i,t,i<=g.fire,over)
    if(wide) text(fires[i],x+36,y+10,active?ink:cream)
  }
  const track=width-6
  const fill=Math.round(track*(.1+.8*g.intensity))
  const base=y+(wide?23:17)
  box(left+3,base,track,1,'#955349',0)
  box(left+3,base,fill,1,'#ff8f38',0)
  box(left+2+fill,base-1,3,3,'#fff1a4',0)
  if(!wide) text(g.chill>0?'停火':g.flare?'爆火':fires[Math.round(4*g.intensity)],left+width+16,y+10,g.flare?'#ff8954':gold)
}
