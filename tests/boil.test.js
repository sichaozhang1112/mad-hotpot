import assert from 'node:assert/strict'
import test from 'node:test'
import { boils, drift, poolAt, prepareStock, renderLiquid, vapor } from '../src/render/pots/boil.js'
import { brothColor } from '../src/render/pots/pot.js'
import { dividerX } from '../src/game/game.js'

const width=249, height=143
const red=['#240100','#6d1717','#ae2419','#d8461d','#ff8226','#ffce92']
const blue=['#000044','#00117e','#133aaa','#275dda','#358be9','#9bd6ff']

function stock(kind,right=blue) {
  // Matching initial pigment across all variants isolates motion from artwork.
  const data=new Uint8ClampedArray(width*height*4)
  return prepareStock({getImageData:()=>({data})},kind,red,right)
}

function render(s,mode,t,stain,intensity) {
  const frame=new Uint32Array(width*height)
  renderLiquid(s,mode,t,frame,stain,intensity)
  return frame
}

test('the burner passes through the original three stocks without resetting a late-round animation', () => {
  const s=stock('dual')
  const t=94.7
  for(const [intensity,mode] of [[0,1],[.5,0],[1,2]]) {
    assert.deepEqual(render(s,5,t,.4,intensity),render(s,mode,t,.4),boils[mode].name)
  }
  // A small adjustment across a stop may shift individual pixels on a
  // highlight but must not re-seed all the vents, even after a long game.
  for(const stop of [.25,.5,.75]) {
    const a=render(s,0,t,.4,stop-.0005)
    const b=render(s,0,t,.4,stop+.0005)
    const changed=a.filter((pixel,i)=>pixel!==b[i]).length
    assert.ok(changed>0 && changed<width*height*.04)
  }
})

test('every burner step stirs more liquid and raises more steam', () => {
  const s=stock('spicy')
  let motion=0, steam=0
  for(const fire of [0,.25,.5,.75,1]) {
    let changes=0, vaporArea=0
    const c={save(){},restore(){},fillRect(x,y,w,h){vaporArea+=this.globalAlpha*w*h}}
    let last=render(s,0,0,0,fire)
    for(let i=1;i<=8;i++) {
      const current=render(s,0,i/10,0,fire)
      for(let j=0;j<current.length;j++)if(current[j]!==last[j])changes++
      vapor(c,'spicy',i/10,0,256,131,124,71,fire)
      last=current
    }
    assert.ok(changes>motion,'more of the surface should move at '+fire)
    assert.ok(vaporArea>steam,'stronger steam at '+fire)
    motion=changes
    steam=vaporArea
  }
})

test('changing heat keeps the charcoal shaft dry and the oil on the correct side', () => {
  const copper=stock('beijing'), dual=stock('dual')
  for(const intensity of [.12,.32,.63,.9]) {
    const clear=render(dual,0,4.2,0,intensity)
    const stained=render(dual,0,4.2,.5,intensity)
    const broth=render(copper,0,4.2,0,intensity)
    for(let i=0;i<clear.length;i++) {
      assert.equal(Boolean(broth[i]),Boolean(copper.pool[i]))
      if(dual.pool[i]!==2) assert.equal(stained[i],clear[i])
    }
  }
})

test('boiling changes over time and replaying a frame is independent of earlier previews', () => {
  const s=stock('spicy')
  const unique=new Set()
  assert.equal(boils.length,10)
  for(const [mode,style] of boils.entries()) {
    const frame=render(s,mode,2.5)
    assert.notDeepEqual(render(s,mode,2.75),frame,style.name)
    render(stock('beijing'),(mode+1)%10,8.4)
    assert.deepEqual(render(s,mode,2.5),frame,style.name)
    unique.add(Buffer.from(frame.buffer).toString('base64'))
  }
  assert.equal(unique.size,10)
})

test('stock, foam and droplets stay inside the rim and out of the charcoal shaft', () => {
  const s=stock('beijing')
  for(const mode of boils.keys()) {
    const frame=render(s,mode,2.65)
    for(let i=0;i<frame.length;i++) {
      assert.equal(Boolean(frame[i]),Boolean(s.pool[i]))
    }
  }
})

test('garnishes stay in their original compartments even in a whirlpool', () => {
  for(const kind of ['grid','dual']) {
    const s=stock(kind)
    assert.equal(new Set(s.pool).size,kind==='grid'?10:3)
    for(const mode of boils.keys()) {
      render(s,mode,1.71)
      for(let y=72;y<195;y+=9) for(let x=145;x<366;x+=11) {
        const zone=poolAt(kind,x,y)
        const point=drift(s,mode,1.71,x,y)
        if(zone)assert.equal(poolAt(kind,...point),zone)
        else assert.equal(point,null)
      }
    }
  }
})

test('opposite sides of the S-shaped divider cannot borrow each other’s pigment', () => {
  const s=stock('dual')
  for(const mode of boils.keys()){
    const frame=render(s,mode,7.31)
    const bytes=new Uint8Array(frame.buffer)
    // Sample the wall itself with no light or moving texture, just behind the divider.
    for(let y=73;y<189;y++) {
      const x=dividerX(y)
      assert.equal(poolAt('dual',x-1,y),1)
      assert.equal(poolAt('dual',x,y),2)
      for(let side=0;side<2;side++) {
        const p=4*((y-60)*width+x-133+side)
        const r=bytes[p],b=bytes[p+2]
        if (r===b) continue
        assert.equal(r>b,side===0)
      }
    }
  }
})

test('oil first spots the mild side, then covers it without tinting the red side or the rim', () => {
  const s=stock('dual')
  const clean=render(s,0,3.14)
  let previous=0
  for(const amount of [.15,.4,.7,1]) {
    const frame=render(s,0,3.14,amount)
    const bytes=new Uint8Array(frame.buffer)
    let oily=0
    for(let i=0;i<frame.length;i++) {
      if(s.pool[i]!==2) assert.equal(frame[i],clean[i])
      else if(bytes[4*i]>bytes[4*i+2]) oily++
    }
    assert.ok(oily>previous)
    if(amount===.15) assert.ok(oily<s.pool.filter(z=>z===2).length*.1)
    previous=oily
  }
  assert.deepEqual(render(s,0,3.14),clean,'a fresh round must reuse the pristine stock')
})

test('full contamination recolors all moving highlights, caps and froth, only on a split pot', () => {
  const s=stock('dual'), bothHot=stock('dual',red)
  for(const mode of boils.keys()) {
    assert.deepEqual(render(s,mode,4.7,1),render(bothHot,mode,4.7))
  }
  for(const kind of ['spicy','grid','beijing']) {
    const other=stock(kind)
    assert.deepEqual(render(other,0,2.3,1),render(other,0,2.3))
  }
})

test('splash and contact colors respect the curved boundary and each dish’s red stock', () => {
  for(const index of [2,25]) for(const y of [94,131,166]) {
    const x=dividerX(y)
    const hot=brothColor('dual',x-8,y,index)
    const mild=brothColor('dual',x+8,y,index)
    const halfway=brothColor('dual',x+8,y,index,.5)
    assert.notEqual(halfway,mild)
    assert.notEqual(halfway,hot)
    assert.equal(brothColor('dual',x+8,y,index,1),hot)
    assert.equal(brothColor('dual',x-8,y,index,.5),hot)
    assert.equal(brothColor('dual',x+8,y,index,0),mild)
  }
  assert.equal(brothColor('clear',300,120,9,1),brothColor('clear',300,120,9))
})
