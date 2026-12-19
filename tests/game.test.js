import assert from 'node:assert/strict'
import test from 'node:test'
import { foods, menu, regions, spoons } from '../src/game/menu.js'
import { sideAt } from '../src/game/dual.js'
import { addFood, instruction, pick, quality, rating, roundFor, tick, toolFor, useTool } from '../src/game/game.js'

const sticks = 0, skimmer = 1, spoon = 2
const start = name => roundFor(menu.findIndex(level => level.name === name))
const click = (g, p, tool) => useTool(g, pick(g, p.x, p.y, tool), tool)

function wait(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 30); i++) tick(g, 1 / 30)
}

test('each of the 12 regions has three tables and every recipe can actually be served', () => {
  assert.equal(regions.length, 12)
  assert.equal(menu.length, regions.length * 3)
  const available = new Set()
  for (const [index, level] of menu.entries()) {
    const g = roundFor(index)
    assert.equal(g.region, Math.floor(index / 3))
    assert.deepEqual(g.pieces, [])
    assert.equal(!!g.fish, level.trick === 'fish')
    assert.equal(g.tickets.length, 1)
    const offered = new Set(level.items)
    for (const ticket of [...g.tickets,...g.queue]) {
      for (const id of ticket.items) assert.ok(offered.has(id), level.name)
    }
    for (const id of offered) {
      assert.ok(foods[id]?.[1] > 0, level.name + ' ' + id)
      const p=level.kind==='dual' ? addFood(g,id,g.pieces.length%2?315:196,131) : addFood(g,id)
      assert.equal(p.id,id)
      available.add(id)
    }
  }
  assert.deepEqual(available, new Set(Object.keys(foods)))
  for (const id of spoons) assert.ok(available.has(id))
})

test('the seven-second beef rewards precision on either side of the ideal time', () => {
  function score(seconds) {
    const g = roundFor(0)
    const p = addFood(g, 'beef')
    wait(g, seconds)
    click(g, p, sticks)
    return g.score
  }
  assert.ok(score(7) > score(6))
  assert.ok(score(6) > score(4))
  assert.equal(score(6), score(8))
  assert.equal(score(4), score(10))
})

test('first orders arrive at different times and cooking starts only when food enters', () => {
  const g = roundFor(0)
  assert.deepEqual(g.order, { beef:1 })
  assert.deepEqual(g.nextItems, ['bok'])
  wait(g, 8)
  assert.deepEqual(g.order, { beef:1, bok:1 })
  assert.deepEqual(g.nextItems, ['shiitake'])
  assert.equal(g.pieces.length, 0)
  const beef = addFood(g, 'beef')
  assert.equal(beef.age, 0)
  wait(g, 7)
  assert.equal(click(g, beef, sticks).completed, true)
  assert.equal(useTool(g, beef, sticks), null)
  assert.equal(g.completed, 1)
  wait(g, 1)
  assert.equal(g.nextItems, null)
  assert.equal(g.nextIn, null)
  assert.deepEqual(g.order, { bok:1, shiitake:1 })
  assert.deepEqual(g.pieces, [])
})

test('aimed drops use the nearest open slot, while a full pot rejects more food', () => {
  const g = start('九宫格')
  assert.equal(addFood(g, 'crab'), null)
  assert.equal(addFood(g, 'tripe', NaN, 131), null)
  assert.equal(addFood(g, 'tripe', 256, 131).n, 4)
  assert.notEqual(addFood(g, 'tripe', 256, 131).n, 4)
  for (let i=2; i<9; i++) addFood(g, 'tripe')
  assert.equal(new Set(g.pieces.map(p => p.n)).size, 9)
  assert.equal(addFood(g, 'tripe'), null)
  const old = g.pieces[0]
  wait(g, 20)
  assert.equal(g.pieces.length, 0)
  assert.equal(addFood(g, 'tripe', 256, 131).n, 4)
  assert.equal(useTool(g, old, sticks), null)
})

test('early and overcooked attempts break a streak and leave the matching order open', () => {
  for (const [seconds, state] of [[2, 'raw'], [15, 'burnt']]) {
    const g = roundFor(0)
    const starter = addFood(g, 'beef')
    wait(g, 7)
    click(g, starter, sticks)
    assert.equal(g.combo, 1)
    const p = addFood(g, 'bok')
    wait(g, seconds)
    assert.equal(quality(g,p), state)
    const { score, left } = g
    const e = click(g, p, sticks)
    assert.equal(e.sound, 'miss')
    assert.equal(g.combo, 0)
    assert.equal(g.order.bok, 1)
    assert.equal(g.score, score - 40)
    assert.equal(g.left, left - 2)
    assert.equal(useTool(g, p, sticks), null)
  }
})

test('extra servings cannot farm score, combo, or star time', () => {
  const g = start('星河盛宴')
  const p = addFood(g, 'star')
  wait(g, 8)
  const left = g.left
  const result = click(g, p, sticks)
  assert.equal(result.served, false)
  assert.equal(g.left, left)
  assert.equal(g.score, 0)
  assert.equal(g.combo, 0)
  assert.equal(g.pieces.length, 0)
})

test('completing every ticket below the score goal awards two stars and ends the round', () => {
  const g = roundFor(0)
  for (const id of ['beef', 'bok', 'shiitake']) {
    if (!g.order[id]) wait(g,g.nextIn)
    const p = addFood(g,id)
    wait(g,p.time-4.2)
    assert.equal(click(g,p,sticks).sound, 'good')
  }
  assert.equal(g.completed, g.total)
  assert.ok(g.score < g.target)
  assert.equal(rating(g), 2)
  assert.ok(g.ended)
  assert.equal(addFood(g,'beef'), null)
})

test('late tickets requeue only their unfilled items, preserving work without double credit', () => {
  const g = start('铜锅涮肉')
  const p = addFood(g, 'lamb')
  wait(g, 6)
  click(g,p,skimmer)
  wait(g, 1)
  const served = click(g,p,sticks)
  assert.equal(served.ticket, 1)
  assert.equal(served.completed, false)
  assert.deepEqual(g.tickets[0].items, ['cabbage'])
  const { score, left } = g
  const untilLate = g.tickets[0].left
  wait(g, untilLate)
  assert.equal(g.score, score - 30)
  assert.ok(Math.abs(g.left - (left - untilLate - 3)) < 1e-6)
  assert.equal(g.combo, 0)
  assert.equal(g.late, 1)
  const retry = g.queue.find(ticket => ticket.number === 1)
  assert.deepEqual(retry.items, ['cabbage'])
  assert.equal(retry.left, retry.duration)
})

test('an expired order returns soon enough to still earn all three stars', () => {
  const g = roundFor(0)
  wait(g, 40)
  assert.equal(g.late, 1)
  assert.deepEqual(g.nextItems, ['beef'])
  assert.equal(g.score, 0)
  const p = addFood(g,'beef')
  const b = addFood(g,'bok')
  const m = addFood(g,'shiitake')
  wait(g,7)
  assert.equal(click(g,p,sticks).ticket, 1)
  wait(g,3)
  assert.equal(click(g,b,sticks).ticket, 2)
  wait(g,5)
  assert.equal(click(g,m,sticks).ticket, 3)
  assert.equal(rating(g),3)
})

test('a fish ball drifts, sinks and resurfaces, and only the spoon serves it', () => {
  const g = start('番茄鲜锅')
  const p = addFood(g, 'ball')
  const { x } = p
  wait(g, 9)
  assert.notEqual(p.x, x)
  const submerged = p.depth
  wait(g, 3)
  assert.notEqual(submerged,p.depth)
  wait(g, 4)
  assert.ok(!click(g, p, sticks).taken)
  assert.equal(click(g, p, spoon).sound, 'perfect')
})

test('the skimmer can rescue a sunken mushroom but serving needs chopsticks', () => {
  const g = start('山珍菌锅')
  const p = addFood(g, 'shiitake')
  wait(g, p.time - 1)
  assert.ok(p.depth > .9)
  assert.ok(!click(g, p, sticks).taken)
  assert.equal(click(g, p, skimmer).sound, 'lift')
  wait(g, 1)
  assert.equal(click(g, p, sticks).sound, 'perfect')
  assert.notEqual(pick(g, p.x, p.y, sticks), p)
  wait(g, 2)
  assert.equal(pick(g, p.x, p.y, sticks), null)
  assert.equal(g.pieces.length, 0)
})

test('the skimmer clears a swimming fish temporarily and supports a two-tool crab catch', () => {
  const g = start('海鲜边炉')
  const crab = addFood(g, 'crab')
  const { fish } = g
  const { x } = fish
  wait(g, 1)
  assert.notEqual(fish.x, x)
  assert.ok(fish.mud > 0)
  assert.notEqual(pick(g, fish.x, fish.y, sticks), fish)
  assert.equal(click(g, fish, skimmer).sound, 'fish')
  wait(g, 1)
  assert.equal(fish.mud, 0)
  wait(g, 4.5)
  assert.ok(fish.mud > 0)
  wait(g, crab.time - 1 - g.elapsed)
  assert.ok(!click(g, crab, sticks).taken)
  assert.equal(click(g, crab, skimmer).sound, 'lift')
  wait(g, 1)
  assert.equal(click(g, crab, sticks).sound, 'perfect')
})

test('split broths, the central grid cell and heat surges change cooking speed', () => {
  const grid = start('九宫格')
  const dual = start('红白鸳鸯')
  const lava = start('熔岩魔锅')
  for (let i=0; i<5; i++) addFood(grid, 'lotus')
  addFood(dual, 'tripe',190,131)
  addFood(dual, 'tripe',320,131)
  addFood(lava, 'octopus')
  wait(grid, 3)
  wait(dual, 3)
  wait(lava, 8)
  assert.ok(grid.pieces[4].age > grid.pieces[1].age)
  assert.ok(grid.pieces[1].age > grid.pieces[0].age)
  assert.ok(dual.pieces[0].age > dual.pieces[1].age)
  assert.ok(lava.pieces[0].age > lava.elapsed)
})

test('ice stops cooking until the soup spoon thaws the food', () => {
  const g = start('极光冰锅')
  addFood(g,'star')
  wait(g, 4.1)
  const p = g.pieces.find(p => p.frozen)
  const { age } = p
  assert.ok(!click(g, p, skimmer).taken)
  wait(g, 1)
  assert.equal(p.age, age)
  assert.equal(click(g, p, spoon).sound, 'ice')
  wait(g, 1)
  assert.ok(p.age > age)
})

test('thawing a heavy crab still requires a skimmer before serving', () => {
  const g = start('极光冰锅')
  const crab = addFood(g,'crab')
  wait(g, 4.1)
  assert.ok(crab.frozen)
  assert.equal(click(g, crab, spoon).sound, 'ice')
  assert.ok(!click(g, crab, sticks).taken)
  assert.equal(click(g, crab, skimmer).sound, 'lift')
})

test('serving a magic star buys time and cannot be scored twice', () => {
  const g = start('极光冰锅')
  wait(g,4.1)
  const star = addFood(g,'star')
  click(g,star,skimmer)
  wait(g, star.time - 1)
  click(g,star,skimmer)
  wait(g, 1)
  const { left } = g
  assert.equal(click(g, star, sticks).sound, 'perfect')
  assert.equal(g.left, left + 4)
  assert.equal(useTool(g, star, sticks), null)
  assert.equal(g.left, left + 4)
})

test('the timer cannot be revived by clicking after time expires', () => {
  const g = roundFor(0)
  const p = addFood(g,'beef')
  wait(g, g.left + 1)
  const elapsed = g.elapsed
  assert.ok(g.ended)
  assert.equal(rating(g), 0)
  assert.equal(useTool(g,p,sticks), null)
  assert.equal(addFood(g,'beef'), null)
  wait(g, 1)
  assert.equal(g.elapsed, elapsed)
  assert.equal(g.left, 0)
})

// Prepare slower orders first. The skimmer uses the right-click shortcut.
// The player waits 0.8s per action plus 0.3s for a tool change.
function choose(g, capacity) {
  // Plan with the matching set, then charge time for actually switching below.
  const check=p=>instruction(g.side ? {...g,side:sideAt(g,p.x,p.y)} : g,p,toolFor(p.id))
  const ready = g.pieces.filter(p => p.age >= p.time-.5 && !check(p)).sort((a,b) => (b.age-b.time)-(a.age-a.time))
  if (ready.length) return [ready[0], toolFor(ready[0].id)]
  for (const p of g.pieces) {
    if (p.frozen) return [p, spoon]
    if (p.age >= p.time-2 && check(p)) return [p, skimmer]
  }
  if (g.fish?.mud > .55 && !g.fish.stunned) return [g.fish, skimmer]
  if (g.pieces.length < capacity) {
    const id = Object.keys(g.order).filter(k =>
      g.pieces.filter(p => p.id === k).length < g.order[k]
    ).sort((a,b) => foods[b][1]-foods[a][1])[0]
    if (id) return [id]
  }
  return []
}

function play(index, capacity = 6) {
  const g = roundFor(index)
  let tool = sticks
  while (!g.ended && g.elapsed < 200) {
    const [p,wanted] = choose(g,capacity)
    if (!p) {
      wait(g,.1)
      continue
    }
    if (typeof p === 'string') {
      addFood(g,p)
    } else {
      if(g.side && g.side!==sideAt(g,p.x,p.y)) {
        g.side=sideAt(g,p.x,p.y)
        wait(g,.3)
      }
      if (wanted !== skimmer && tool !== wanted) {
        tool = wanted
        wait(g,.3)
      }
      click(g,p,wanted)
    }
    wait(g,.8)
  }
  return g
}

for (const [index, level] of menu.entries()) {
  test(`parallel prep earns three stars on ordered food alone, stage ${index + 1} ${level.name}`, () => {
    const g = play(index)
    assert.ok(g.ended && g.left > 0)
    assert.equal(g.completed,g.total)
    assert.deepEqual(g.order,{})
    assert.equal(g.tickets.length,0)
    assert.ok(g.score >= g.target)
    assert.equal(rating(g), 3)
  })
}

test('one-at-a-time cooking clears the lesson but cannot handle the last four regions', () => {
  assert.equal(rating(play(0,1)),3)
  for (let index=24; index<menu.length; index++) {
    const g = play(index,1)
    assert.ok(g.late>0, g.level.name)
    assert.ok(rating(g)<3, g.level.name)
  }
})

test('food follows its own compartment and never disappears behind a chimney', () => {
  for (const i of [2, 6, 22, 25, 26, 30]) {
    const g = roundFor(i)
    for (let frame = 0; frame < 1200; frame++) {
      while (g.pieces.length < g.capacity) {
        const id=g.level.items[0]
        const p=g.side ? addFood(g,id,190,131) || addFood(g,id,320,131) : addFood(g,id)
        assert.ok(p,'each empty position must be reachable')
      }
      tick(g, .05)
      for (const p of g.pieces) {
        const x = p.x - 256, y = p.y - 131
        assert.ok(Math.hypot(x/124,y/71)<.88)
        if (g.level.kind === 'dual') {
          const divider = 25 * Math.sin(y / 71 * Math.PI)
          assert.ok((x - divider) * (p.n%2 ? 1 : -1) > 14)
          if (g.fish) assert.ok(g.fish.x < 256 + 25*Math.sin((g.fish.y-131)/71*Math.PI) - 19)
        } else if (g.level.kind === 'grid') {
          assert.equal((x < -41 ? 0 : x > 41 ? 2 : 1) + (y < -24 ? 0 : y > 24 ? 6 : 3), p.n)
        } else {
          assert.ok(Math.hypot(x/36,y/20)>1.6)
          if (y < 0) assert.ok(Math.abs(x)>32)
        }
      }
    }
  }
})
