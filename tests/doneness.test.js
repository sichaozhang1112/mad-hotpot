import assert from 'node:assert/strict'
import test from 'node:test'
import { addFood, advanceFire, foodStage, quality, roundFor, setFire, tick, useTool } from '../src/game/game.js'
import palettes from '../src/render/food-palettes.json' with {type:'json'}
import { foods, menu } from '../src/game/menu.js'
import { kits } from '../src/game/skills.js'

test('every ingredient has five complete color ramps for each customized material', () => {
  assert.deepEqual(Object.keys(palettes).sort(),Object.keys(foods).sort())
  for (const [id,materials] of Object.entries(palettes)) {
    assert.ok(Object.keys(materials).length,id)
    for (const [material,stages] of Object.entries(materials)) {
      assert.equal(stages.length,5,id+' '+material)
      for (const ramp of stages) assert.match(ramp,/^[0-9a-f]{6}( [0-9a-f]{6}){4}$/,id+' '+material)
    }
  }
})

test('the cooked and burnt palettes follow the scoring boundaries for every dish and kit', () => {
  for (const [index,level] of menu.entries()) for (const id of new Set(level.items)) {
    for (const kit of kits.keys()) {
      const g=roundFor(index,kit)
      const p=addFood(g,id)
      const t=p.time, w=g.window
      const turning=Math.min(.45*t,t-2*w)
      // Probe both sides and the exact frame: rounding the age separately from
      // the score used to show fully cooked food while it still scored raw.
      for (const edge of [turning,t-2*w,t-w,t,t+w,t+2*w]) {
        for (const age of [edge-1e-6,edge,edge+1e-6]) {
          p.age=age
          const grade=quality(g,p)
          const stage=foodStage(g,p)
          const label=level.name+' '+id+' '+kits[kit].name+' @ '+age
          assert.equal(stage===2,grade==='perfect',label)
          assert.equal(stage===4,grade==='burnt',label)
          assert.equal(stage===3,grade==='good' && age>t,label)
          if (age<t && grade!=='perfect') assert.equal(stage,age<turning?0:1,label)
        }
      }
    }
  }
})

test('seafood cannot turn fully red early or darken while the gauge is still green', () => {
  const g=roundFor(14)
  const shrimp=addFood(g,'shrimp'), crab=addFood(g,'crab')
  tick(g,8.5)
  assert.deepEqual([quality(g,shrimp),foodStage(g,shrimp)],['good',1])
  tick(g,4)
  assert.deepEqual([quality(g,shrimp),foodStage(g,shrimp)],['perfect',2])
  tick(g,3)
  assert.deepEqual([quality(g,crab),foodStage(g,crab)],['raw',1])
  tick(g,6)
  assert.deepEqual([quality(g,crab),foodStage(g,crab)],['perfect',2])
})

test('the same time on high heat can yield different colors with different kit effects', () => {
  // Starter, wider perfect window, faster preheating, slower overcooking.
  for (const [kit,early,late] of [[0,1,3],[2,2,3],[3,2,4],[5,1,2]]) {
    const g=roundFor(0,kit)
    setFire(g,4)
    advanceFire(g,2)
    const p=addFood(g,'beef')
    tick(g,3)
    assert.equal(foodStage(g,p),early,kits[kit].name)
    tick(g,4)
    assert.equal(foodStage(g,p),late,kits[kit].name)
  }
})

test('serving and missed catches keep the color the player saw before lifting', () => {
  for (const id of ['beef','shrimp']) {
    for (const [age,stage] of [[-6.5,0],[-3,1],[0,2],[3,3],[5,4]]) {
      const g=roundFor(0)
      const p=addFood(g,id)
      tick(g,p.time+age)
      const result=useTool(g,p,0)
      assert.ok(result.taken)
      assert.equal(result.stage,stage,id+' at '+age)
      assert.equal(!!result.served,id==='beef' && stage>=1 && stage<=3)
    }
  }
})
