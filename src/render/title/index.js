import { ctx } from '../art.js'
import { box, cream, gold, ink, present, text } from '../interface.js'
import { drawLogo } from './logo.js'
import { drawTitleScene } from './scene.js'
import { drawFeast } from './feast.js'

function option(label,y,active,disabled,t) {
  box(62,y-13,130,32,'#180b17ad',5)
  box(62,y-15,130,30,active?'#992017':'#170f1cdb',4)
  if (active) {
    box(62,y-15,130,27,'#d63418',4)
    box(66,y-15,122,1,'#ffb248',0)
    box(66,y+11,122,1,'#ef5818',0)
    const x=72+Math.round(1.5*Math.sin(t*5))
    for (let j=0;j<5;j++) box(x+j,y-5+j,1,9-2*j,gold,0)
  }
  text(label,127,y-1,disabled?'#9b8790':cream,'center',20)
}

export function drawTitle(t,w,h,off,selected,checkpoint,confirming,mode) {
  drawTitleScene(ctx,t,w,h)
  drawFeast(ctx,t,off,mode)
  drawLogo(ctx,t,off)
  present((w-512)/2)
  option('新游戏',211+off,selected===0,false,t)
  option('继续游戏',247+off,selected===1,!checkpoint,t)
  if (checkpoint) text(checkpoint,127,273+off,gold)
  if (confirming) {
    box((512-w)/2,0,w,h,'#150916bf',0)
    box(133,off+80,246,126,'#23171cfa',4)
    text('开始新游戏？',256,off+105,cream,'center',20)
    text('将清空星级、金币、道具和已解锁的器具',256,off+137,gold)
    for (const [i,label] of ['取消','确认重开'].entries()) {
      const x=207+i*98
      if (i===selected) box(x-43,off+165,86,26,i?'#bd311c':'#ffedc8',2)
      text(label,x,off+178,!i && selected===0?ink:cream)
    }
  }
}
