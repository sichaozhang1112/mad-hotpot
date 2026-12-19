import assert from 'node:assert/strict'
import test from 'node:test'
import { boils, drift, poolAt, prepareStock, renderLiquid } from '../src/render/pots/boil.js'
import { dividerX } from '../src/game/game.js'

const width=249, height=143
const red=['#240100','#6d1717','#ae2419','#d8461d','#ff8226','#ffce92']
const blue=['#000044','#00117e','#133aaa','#275dda','#358be9','#9bd6ff']

function stock(kind) {
  // Matching initial pigment across all variants isolates motion from artwork.
  const data=new Uint8ClampedArray(width*height*4)
  return prepareStock({getImageData:()=>({data})},kind,red,blue)
}

function render(s,mode,t) {
  const frame=new Uint32Array(width*height)
  renderLiquid(s,mode,t,frame)
  return frame
}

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
