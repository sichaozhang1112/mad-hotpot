import assert from 'node:assert/strict'
import test from 'node:test'
import { foods, menu, regions, spoons } from '../src/game/menu.js'
import { instruction, pick, quality, rating, roundFor, tick, toolFor, useTool } from '../src/game/game.js'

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
    assert.equal(Object.keys(g.order).length, 3)
    assert.equal(Object.values(g.order).reduce((a, b) => a + b), g.total)
    const offered = new Set(level.items)
    assert.deepEqual(new Set(g.pieces.map(p => p.id)), offered, level.name)
    for (const id of offered) assert.ok(foods[id]?.[1] > 0, level.name + ' ' + id)
    for (const id of Object.keys(g.order)) assert.ok(offered.has(id), level.name)
    for (const p of g.pieces) available.add(p.id)
  }
  assert.deepEqual(available, new Set(Object.keys(foods)))
  for (const id of spoons) assert.ok(available.has(id))
})

test('the seven-second beef rewards precision on either side of the ideal time', () => {
  function score(seconds) {
    const g = roundFor(0)
    wait(g, seconds)
    click(g, g.pieces.find(p => p.id === 'beef'), sticks)
    return g.score
  }
  assert.ok(score(7) > score(6))
  assert.ok(score(6) > score(4))
  assert.equal(score(6), score(8))
  assert.equal(score(4), score(10))
})

test('both raw and burnt servings break a streak, cost time and leave the order open', () => {
  for (const [seconds, id, state] of [[7, 'shiitake', 'raw'], [12, 'beef', 'burnt']]) {
    const g = roundFor(0)
    wait(g, seconds)
    const starter = g.pieces.find(p => p.id === (id === 'beef' ? 'bok' : 'beef'))
    click(g, starter, sticks)
    assert.equal(g.combo, 1)
    const { score, left } = g
    const p = g.pieces.find(p => p.id === id)
    assert.equal(quality(g, p), state)
    click(g, p, sticks)
    assert.equal(g.combo, 0)
    assert.equal(g.order[id], 1)
    assert.equal(g.score, score - 40)
    assert.equal(g.left, left - 2)
  }
})

test('a second mistake can lose only the points the player still has', () => {
  const g = roundFor(0)
  wait(g, 3)
  for (const id of ['beef', 'shiitake']) click(g, g.pieces.find(p => p.id === id), sticks)
  const balance = g.score
  assert.ok(balance > 0 && balance < 40)
  const penalty = click(g, g.pieces.find(p => p.id === 'corn'), sticks)
  assert.ok(penalty.text.includes(`-${balance}分`))
  assert.equal(g.score, 0)
})

test('completing a weak order earns two stars until an extra serving closes the score gap', () => {
  const g = roundFor(0)
  for (const id of ['beef', 'bok', 'shiitake']) {
    const p = g.pieces.find(p => p.id === id)
    wait(g, p.time - 4.2 - g.elapsed)
    assert.equal(click(g, p, sticks).sound, 'good')
  }
  assert.ok(g.score < g.target)
  assert.equal(rating(g), 2)
  assert.ok(!g.ended)
  click(g, g.pieces.find(p => p.id === 'shrimp'), sticks)
  assert.equal(rating(g), 3)
  assert.ok(g.ended)
})

test('a fish ball drifts, sinks and resurfaces, and only the spoon serves it', () => {
  const g = start('番茄鲜锅')
  const p = g.pieces.find(p => p.id === 'ball')
  const { x } = p
  wait(g, 9)
  assert.notEqual(p.x, x)
  assert.ok(p.depth > .9)
  wait(g, 3)
  assert.equal(p.depth, 0)
  wait(g, 4)
  assert.ok(!click(g, p, sticks).taken)
  assert.equal(click(g, p, spoon).sound, 'perfect')
})

test('the skimmer can rescue a sunken mushroom but serving needs chopsticks', () => {
  const g = start('山珍菌锅')
  const p = g.pieces[0]
  wait(g, p.time - 1)
  assert.ok(p.depth > .9)
  assert.ok(!click(g, p, sticks).taken)
  assert.equal(click(g, p, skimmer).sound, 'lift')
  wait(g, 1)
  assert.equal(click(g, p, sticks).sound, 'perfect')
  assert.notEqual(pick(g, p.x, p.y, sticks), p)
  wait(g, 2)
  assert.equal(pick(g, p.x, p.y, sticks), p)
  assert.equal(quality(g, p), 'raw')
})

test('the skimmer clears a swimming fish temporarily and supports a two-tool crab catch', () => {
  const g = start('海鲜边炉')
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
  const crab = g.pieces.find(p => p.id === 'crab')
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
  wait(g, 12.1)
  const crab = g.pieces.find(p => p.id === 'crab' && p.frozen)
  assert.equal(click(g, crab, spoon).sound, 'ice')
  assert.ok(!click(g, crab, sticks).taken)
  assert.equal(click(g, crab, skimmer).sound, 'lift')
})

test('serving a magic star buys time and cannot be scored twice', () => {
  const g = start('星河盛宴')
  const star = g.pieces.find(p => p.id === 'star')
  wait(g, star.time)
  const { left } = g
  assert.equal(click(g, star, sticks).sound, 'perfect')
  assert.equal(g.left, left + 4)
  assert.equal(useTool(g, star, sticks), null)
  assert.equal(g.left, left + 4)
})

test('the timer cannot be revived by clicking after time expires', () => {
  const g = roundFor(0)
  wait(g, g.left + 1)
  const elapsed = g.elapsed
  assert.ok(g.ended)
  assert.equal(rating(g), 0)
  assert.equal(click(g, g.pieces[0], sticks), null)
  wait(g, 1)
  assert.equal(g.elapsed, elapsed)
  assert.equal(g.left, 0)
})

// Clear murky water, serve near the ideal time, and prepare upcoming orders.
// Once the order is filled, use any extra ingredient to reach the score goal.
function choose(g) {
  if (g.fish?.mud > .55) return [g.fish, skimmer]
  const ordering = Object.values(g.order).some(Boolean)
  const choices = g.pieces.filter(p => p.age >= 0 && (!ordering || g.order[p.id]))
  for (const p of choices) {
    const tool = toolFor(p.id)
    if (instruction(g, p, tool)) continue
    if (p.age >= p.time - .4 && p.age < p.time + g.window * 1.5) return [p, tool]
  }
  for (const p of choices) {
    if (p.frozen) return [p, spoon]
    if (p.age < p.time - 3 || p.age > p.time + g.window) continue
    if (instruction(g, p, toolFor(p.id))) return [p, skimmer]
  }
  return []
}

for (const [index, level] of menu.entries()) {
  test(`three stars at human input speed, stage ${index + 1} ${level.name}`, () => {
    const g = roundFor(index)
    let tool = sticks
    while (!g.ended && g.elapsed < 300) {
      const [p, wanted] = choose(g)
      if (!p) {
        wait(g, .2)
        continue
      }
      if (tool !== wanted) {
        tool = wanted
        wait(g, .5)
      }
      click(g, p, tool)
      wait(g, 1)
    }
    assert.ok(g.ended && g.left > 0)
    assert.ok(Object.values(g.order).every(amount => amount === 0))
    assert.ok(g.score >= g.target)
    assert.equal(rating(g), 3)
  })
}

test('food follows its own compartment and never disappears behind a chimney', () => {
  for (const i of [2, 6, 22, 25, 26, 30]) {
    const g = roundFor(i)
    for (let frame = 0; frame < 1200; frame++) {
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
