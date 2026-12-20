import assert from 'node:assert/strict'
import test from 'node:test'
import { addFood, advanceFire, cookSeconds, fireRate, heat, quality, roundFor, setFire, tick } from '../src/game/game.js'
import { newWallet, useItem } from '../src/game/shop.js'

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' != '+b)

test('each burner setting changes both the estimate and actual cooking, without speeding up tickets', () => {
  const rates = [.65,.8,1,1.25,1.5]
  for (const [level,rate] of rates.entries()) {
    const g=roundFor(0)
    assert.equal(g.fire,2)
    assert.equal(g.intensity,.5)
    assert.equal(cookSeconds(g,'beef'),7)
    assert.ok(setFire(g,level))
    advanceFire(g,2.5)
    assert.equal(g.elapsed,0,'previewing a burner setting must not start service')
    assert.equal(g.intensity,level/4)
    assert.equal(fireRate(g),rate)
    assert.equal(cookSeconds(g,'beef'),Math.round(70/rate)/10)
    const p=addFood(g,'beef')
    tick(g,7/rate)
    close(p.age,7)
    assert.equal(quality(g,p),'perfect')
    close(g.left,65-7/rate)
    close(g.tickets[0].duration-g.tickets[0].left,7/rate)
  }
})

test('lowering fire while cooking buys time to pick up a finished portion', () => {
  const afterWaiting = level => {
    const g=roundFor(0)
    const p=addFood(g,'beef')
    tick(g,7)
    setFire(g,level)
    assert.equal(heat(g,p),1,'changing the dial cannot instantly cool or heat the broth')
    tick(g,3.5)
    return quality(g,p)
  }
  assert.equal(afterWaiting(0),'good')
  assert.equal(afterWaiting(4),'burnt')
})

test('a reversed ramp starts at the current intensity and cooking stays frame-rate independent', () => {
  const run = steps => {
    const g=roundFor(0)
    const p=addFood(g,'shiitake')
    for(const [level,seconds,expected] of [[0,1.25,0],[4,1.5,.6],[0,.5,.4],[4,2.5,1]]) {
      setFire(g,level)
      for(let i=0;i<steps;i++) tick(g,seconds/steps)
      close(g.intensity,expected)
    }
    return p.age
  }
  close(run(1),run(300))
  const g=roundFor(0)
  setFire(g,0)
  advanceFire(g,2)
  setFire(g,4)
  close(advanceFire(g,2.5),.625*(.65/2+.8+1+1.25+1.5/2))
})

test('the hourglass suspends the burner along with cooking and resumes for only the unfrozen time', () => {
  const g=roundFor(0)
  const p=addFood(g,'beef')
  assert.ok(useItem(g,newWallet({chill:1}),'chill').ok)
  setFire(g,4)
  tick(g,4.5)
  assert.equal(g.intensity,.5)
  assert.equal(p.age,0)
  tick(g,1.125)
  assert.equal(g.elapsed,.625)
  assert.equal(g.intensity,.75)
  close(p.age,.625*1.125)
})

test('turning up the fire preserves the grid and red/white heat ratios and fast-kit estimates', () => {
  const g=roundFor(2,3)
  setFire(g,4)
  advanceFire(g,2)
  for(const [side,x,rate] of [['red',196,1.3],['white',316,.85]]) {
    const p=addFood(g,'lotus',x,131)
    const actual=1.5*1.2*rate
    close(heat(g,p),actual)
    assert.equal(cookSeconds(g,'lotus',side),Math.round(130/actual)/10)
  }
  const grid=roundFor(26)
  setFire(grid,0)
  advanceFire(grid,2)
  close(heat(grid,addFood(grid,'lotus',256,131)),.65*1.7)
  close(heat(grid,addFood(grid,'lotus',190,92)),.65*.8)
})

test('a grid plate estimates the next quick drop, including a reopened corner', () => {
  const g=roundFor(26)
  for (const seconds of [16.3,13,16.3,13,7.6]) {
    assert.equal(cookSeconds(g,'lotus'),seconds)
    const p=addFood(g,'lotus')
    assert.equal(seconds,Math.round(p.time/heat(g,p)*10)/10)
  }
  g.pieces.shift()
  assert.equal(cookSeconds(g,'lotus'),16.3)
  assert.equal(addFood(g,'lotus').n,0)
})

test('kit speed changes exactly at peak doneness even when a single hot frame crosses it', () => {
  for(const [kit,warm,over] of [[3,1.2,1],[5,1,.5]]) {
    const g=roundFor(0,kit)
    setFire(g,4)
    advanceFire(g,2)
    const p=addFood(g,'beef')
    tick(g,5)
    close(p.age,7+(7.5-7/warm)*over)
    close(heat(g,p),1.5*over)
  }
})

test('a flare reaches the old 1.9x ceiling, preserves medium heat over a cycle and remembers dial changes', () => {
  for(const n of [1,675]) {
    const g=roundFor(7)
    const p=addFood(g,'spine')
    for(let i=0;i<n;i++) tick(g,11.25/n)
    close(p.age,11.25+.9*3)
    close(g.intensity,.5)
  }
  const g=roundFor(7)
  setFire(g,4)
  tick(g,8)
  assert.ok(g.flare)
  assert.equal(g.intensity,1)
  assert.equal(fireRate(g),1.9)
  setFire(g,0)
  tick(g,2)
  assert.equal(g.flare,false)
  assert.equal(g.intensity,1)
  tick(g,2.5)
  assert.equal(g.fire,0)
  assert.equal(g.intensity,0)
})

test('an invalid setting or a finished round cannot change the burner', () => {
  const g=roundFor(0)
  for(const invalid of [-1,5,.5,NaN,'4']) assert.equal(setFire(g,invalid),false)
  assert.equal(g.fire,2)
  tick(g,g.left)
  assert.equal(setFire(g,4),false)
  assert.equal(g.fire,2)
})
