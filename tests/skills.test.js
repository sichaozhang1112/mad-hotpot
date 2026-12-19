import assert from 'node:assert/strict'
import test from 'node:test'
import { addFood, heat, pick, quality, roundFor, tick, toolFor, useTool } from '../src/game/game.js'
import { foods, menu } from '../src/game/menu.js'
import { kits } from '../src/game/skills.js'
import { newWallet, useItem } from '../src/game/shop.js'

const sticks = 0, skimmer = 1, spoon = 2
function start(kit, dish = '麻辣火锅') {
  return roundFor(menu.findIndex(l => l.name === dish), kits.findIndex(k => k.name === kit))
}

function wait(g, seconds) {
  // Quarter seconds keep exact boundaries while still processing each ticket arrival.
  for (let i = 0; i < seconds * 4; i++) tick(g, .25)
}

// Stagger the actual drops so every piece reaches its peak at the same instant.
// Return them in the requested serving order, including any repeats.
function prepare(g, ...ids) {
  const pieces = []
  const drops = ids.map((id, i) => ({ id, i, seconds: foods[id][1] }))
  drops.sort((a, b) => b.seconds - a.seconds)
  let left = drops[0].seconds
  for (const { id, i, seconds } of drops) {
    wait(g, left - seconds)
    pieces[i] = addFood(g, id)
    left = seconds
  }
  wait(g, left)
  for (const p of pieces) assert.equal(p.age, p.time)
  return pieces
}

function catchFood(g, p) {
  if (p.depth > .45 && toolFor(p.id) === sticks) {
    assert.equal(useTool(g, p, skimmer).sound, 'lift')
  }
  const tool = toolFor(p.id)
  const target = pick(g, p.x, p.y, tool)
  assert.equal(target, p)
  const result = useTool(g, target, tool)
  assert.ok(result?.taken, 'the catch must remove the ingredient')
  return result
}

test('朱漆金线 pays on the third serving, and three ordered foods alone are not a secret', () => {
  const g = start('朱漆金线')
  wait(g, 1)
  const batch = prepare(g, 'beef', 'bok', 'shiitake')
  const scores = batch.map(p => {
    assert.ok(catchFood(g, p).served)
    return g.score
  })
  assert.deepEqual(scores, [120, 245, 390])
  assert.equal(g.completed, 3)
  assert.deepEqual(g.found, [])
})

test('蜀山翠竹 expands both aim axes by 30% on all tools without selecting a farther item', () => {
  const g = start('蜀山翠竹')
  const p = addFood(g, 'beef')
  const normal = start('朱漆金线')
  const q = addFood(normal, 'beef')
  for (const tool of [sticks, skimmer, spoon]) {
    assert.equal(pick(normal, q.x + 18, q.y, tool), null)
    assert.equal(pick(g, p.x + 22, p.y, tool), p)
    assert.equal(pick(g, p.x + 22.2, p.y, tool), null)
    assert.equal(pick(g, p.x, p.y - 16.8, tool), p)
    assert.equal(pick(g, p.x, p.y - 17, tool), null)
  }
  const crowded = start('蜀山翠竹', '铜锅涮肉')
  const [,, a, b] = Array.from({length: 4}, () => addFood(crowded, 'lamb'))
  const x = .45 * a.x + .55 * b.x, y = .45 * a.y + .55 * b.y
  assert.ok(Math.hypot((a.x-x)/17, (a.y-y)/13) < 1.3, 'both targets are in reach')
  assert.equal(pick(crowded, x, y, sticks), b, 'the nearer target wins over the earlier drop')
  const sea = start('蜀山翠竹', '海鲜边炉')
  assert.equal(pick(sea, sea.fish.x + 24, sea.fish.y, skimmer), sea.fish)
})

test('景德青花 adds 0.45 seconds on both sides of perfect doneness', () => {
  const normal = start('朱漆金线')
  const g = start('景德青花')
  const p = addFood(g, 'beef'), q = addFood(normal, 'beef')
  assert.ok(Math.abs(g.window - normal.window - .45) < 1e-8)
  for (const seconds of [4.5, 5]) {
    wait(g, seconds)
    wait(normal, seconds)
    assert.equal(quality(g, p), 'perfect')
    assert.equal(quality(normal, q), 'good')
  }
  wait(g, .25)
  assert.equal(quality(g, p), 'good')
})

test('川椒烈焰 accelerates preheating only, including a tick that crosses the peak', () => {
  const g = start('川椒烈焰')
  const beef = addFood(g, 'beef')
  tick(g, 5)
  assert.equal(beef.age, 6)
  tick(g, 1)
  assert.ok(Math.abs(beef.age - (7 + 1/6)) < 1e-8)
  assert.equal(heat(g, beef), 1)
  const grid = start('川椒烈焰', '九宫格')
  const center = addFood(grid, 'tripe', 256, 131)
  assert.equal(heat(grid, center), 1.7 * 1.2)
})

test('南海拾贝 gives eight clear seconds and pays only for seafood on a ticket', () => {
  const g = start('南海拾贝', '毋米粥锅')
  const fish = g.fish
  assert.equal(useTool(g, fish, skimmer).sound, 'fish')
  wait(g, 7.75)
  assert.equal(fish.mud, 0)
  assert.equal(fish.stunned, .25)
  wait(g, .25)
  assert.equal(fish.stunned, 0)
  const [ball, shrimp, beef] = prepare(g, 'ball', 'shrimp', 'beef')
  assert.equal(catchFood(g, ball).served, false)
  assert.equal(g.score, 0)
  assert.equal(catchFood(g, shrimp).ticket, 1)
  assert.equal(g.score, 145)
  const normal = start('南海拾贝')
  assert.ok(catchFood(normal, prepare(normal, 'beef')[0]).served)
  assert.equal(normal.score, 120)
  assert.equal(catchFood(g, beef).ticket, 2)
})

test('冰川凝露 halves only aging after peak and retains the original cooking time', () => {
  const g = start('冰川凝露')
  const beef = addFood(g, 'beef')
  tick(g, 6)
  assert.equal(beef.age, 6)
  tick(g, 2)
  assert.equal(beef.age, 7.5)
  tick(g, 3)
  assert.equal(beef.age, 9)
  assert.equal(catchFood(g, beef).sound, 'perfect')
})

test('御膳金龙 rewards precision but charges 50 for either raw or burnt food', () => {
  for (const age of [0, 15]) {
    const g = start('御膳金龙')
    catchFood(g, prepare(g, 'beef')[0])
    assert.equal(g.score, 132)
    const bok = addFood(g, 'bok')
    wait(g, age)
    assert.equal(catchFood(g, bok).sound, 'miss')
    assert.equal(g.score, 82)
  }
  const g = start('御膳金龙')
  const p = addFood(g, 'beef')
  wait(g, 4)
  assert.equal(catchFood(g, p).sound, 'good')
  assert.equal(g.score, 71)
})

test('熊猫团子 restores patience to every waiting table, capped at the original duration', () => {
  const g = start('熊猫团子')
  wait(g, 5)
  const [tofu, beef] = prepare(g, 'tofu', 'beef')
  const [first, second, third] = g.tickets
  const before = g.tickets.map(t => t.left)
  assert.equal(catchFood(g, tofu).served, false)
  assert.deepEqual(g.tickets.map(t => t.left), before)
  assert.equal(catchFood(g, beef).ticket, first.number)
  assert.deepEqual(g.tickets, [second, third])
  assert.equal(second.left, before[1] + 2)
  assert.equal(third.left, third.duration)
})

test('蒸汽机关 picks the two nearest neighbours, releases all three at seven seconds', () => {
  const g = start('蒸汽机关', '山珍菌锅')
  const target = addFood(g, 'shiitake')
  const neighbours = g.level.items.slice(1).map(id => addFood(g, id))
  wait(g, 3)
  const distance = p => Math.hypot(target.x - p.x, target.y - p.y)
  neighbours.sort((a, b) => distance(a) - distance(b))
  assert.ok(target.depth > .45)
  useTool(g, target, skimmer)
  const lifted = [target, ...neighbours.slice(0, 2)]
  assert.ok(lifted.every(p => p.lift === 7 && p.depth === 0))
  assert.ok(neighbours.slice(2).every(p => !p.lift))
  wait(g, 6.75)
  assert.ok(lifted.every(p => p.lift === .25 && p.depth === 0))
  wait(g, .25)
  assert.ok(lifted.every(p => p.lift === 0))
  assert.ok(target.depth > .45)
})

test('星河流光 adds two seconds for the finished ticket, never per portion', () => {
  const g = start('星河流光', '铜锅涮肉')
  const [lamb, cabbage] = prepare(g, 'lamb', 'cabbage')
  const before = g.left
  assert.equal(catchFood(g, lamb).completed, false)
  assert.equal(g.left, before)
  assert.equal(catchFood(g, cabbage).completed, true)
  assert.equal(g.left, before + 2)
})

test('时蔬拼盘 grants time without taking away the third catch’s actual ticket and score', () => {
  const g = start('朱漆金线')
  const [lotus, corn, bok] = prepare(g, 'lotus', 'corn', 'bok')
  const before = g.left
  for (const p of [lotus, corn]) {
    assert.equal(catchFood(g, p).served, false)
    assert.equal(g.score, 0)
    assert.equal(g.combo, 0)
    assert.equal(g.completed, 0)
  }
  const last = catchFood(g, bok)
  assert.equal(last.secret.name, '时蔬拼盘')
  assert.equal(last.ticket, 2)
  assert.ok(last.served && last.completed)
  assert.equal(g.completed, 1)
  assert.deepEqual(g.order, { beef: 1, shiitake: 1 })
  assert.equal(g.combo, 1)
  assert.equal(g.perfects, 1)
  assert.equal(g.score, 120 + 60)
  assert.equal(g.left, before + 6)
  assert.equal(useTool(g, bok, sticks), null)
})

test('海味三鲜 surfaces both current and newly dropped food, then normal sinking resumes', () => {
  const g = start('朱漆金线', '干丝暖锅')
  const [shrimp, fish, shreds, chicken] = prepare(g, 'shrimp', 'fillet', 'shreds', 'chicken')
  assert.ok(chicken.depth > .45)
  assert.ok(catchFood(g, shrimp).served)
  assert.equal(catchFood(g, fish).served, false)
  const last = catchFood(g, shreds)
  assert.equal(last.secret.name, '海味三鲜')
  assert.equal(last.ticket, 1)
  assert.equal(g.score, 120 + 125 + 60)
  assert.equal(g.combo, 2)
  assert.equal(chicken.depth, 0)
  const fresh = Array.from({length: 3}, () => addFood(g, 'chicken'))
  for (let i = 0; i < 39; i++) {
    tick(g, .25)
    assert.ok(g.pieces.every(p => !p.depth))
  }
  tick(g, .25)
  assert.ok(fresh.some(p => p.depth > .45), 'the ten-second float effect expired')
})

test('炉火纯青 adds 20 only to subsequent ordered portions and expires exactly after ten seconds', () => {
  const g = start('蜀山翠竹')
  const [corn, shrimp, tofu, spare] = prepare(g, 'corn', 'shrimp', 'tofu', 'tofu')
  catchFood(g, corn)
  catchFood(g, shrimp)
  const last = catchFood(g, tofu)
  assert.equal(last.secret.name, '炉火纯青')
  assert.equal(last.served, false)
  assert.equal(g.score, 60)
  assert.equal(catchFood(g, spare).served, false)
  assert.equal(g.score, 60)
  assert.equal(g.combo, 0)
  assert.equal(g.completed, 0)
  const beef = addFood(g, 'beef'), bok = addFood(g, 'bok')
  wait(g, 7)
  assert.equal(catchFood(g, beef).ticket, 1)
  assert.equal(g.score, 60 + 120 + 20)
  wait(g, 3)
  assert.equal(catchFood(g, bok).ticket, 2)
  assert.equal(g.score, 60 + 120 + 20 + 125)
})

test('repeated ingredients cannot farm secrets; changing the third ingredient cannot replay the same reward', () => {
  const g = start('朱漆金线')
  const first = prepare(g, 'corn', 'corn', 'corn', 'lotus', 'tofu')
  for (const p of first.slice(0, 4)) {
    assert.ok(!catchFood(g, p).secret)
    assert.equal(g.score, 0)
  }
  assert.equal(catchFood(g, first[4]).secret.name, '时蔬拼盘')
  const repeat = prepare(g, 'shrimp', 'corn', 'lotus')
  const afterCooking = g.left
  for (const p of repeat) assert.ok(!catchFood(g, p).secret)
  assert.deepEqual(g.found, ['time'])
  assert.equal(g.score, 60)
  assert.equal(g.left, afterCooking)
  assert.equal(g.combo, 0)
})

test('an already discovered recipe cannot restart a running bonus or block a different discovery', () => {
  const g = start('朱漆金线')
  const recipe = ['tofu', 'shrimp', 'corn']
  const batch = prepare(g, ...recipe, ...recipe, 'lotus', 'tofu', 'corn')
  for (const p of batch.slice(0, 3)) catchFood(g, p)
  const expires = g.boost.extra
  assert.equal(expires, g.elapsed + 10)
  wait(g, 1)
  for (const p of batch.slice(3, 6)) assert.ok(!catchFood(g, p).secret)
  assert.equal(g.boost.extra, expires)
  assert.equal(g.score, 60)
  for (const p of batch.slice(6)) catchFood(g, p)
  assert.deepEqual(g.found, ['extra', 'time'])
  assert.equal(g.score, 120)
})

test('the four-second window runs from the first successful catch through the third, inclusive', () => {
  for (const gap of [4, 4.25]) {
    const g = start('朱漆金线')
    const [corn, lotus, tofu] = prepare(g, 'corn', 'lotus', 'tofu')
    catchFood(g, corn)
    wait(g, 2)
    catchFood(g, lotus)
    wait(g, gap - 2)
    assert.equal(quality(g, tofu), 'good')
    const last = catchFood(g, tofu)
    assert.equal(last.secret?.key, gap === 4 ? 'time' : undefined)
    assert.equal(g.score, gap === 4 ? 60 : 0)
  }
})

test('an hourglass freezes cooking and patience but cannot extend a secret’s four-second catch window', () => {
  const g = start('朱漆金线')
  const [corn, lotus, tofu] = prepare(g, 'corn', 'lotus', 'tofu')
  catchFood(g, corn)
  catchFood(g, lotus)
  const { elapsed, left } = g
  const patience = g.tickets[0].left
  assert.ok(useItem(g, newWallet({ chill: 1 }), 'chill').ok)
  wait(g, 4.25)
  assert.equal(g.elapsed, elapsed)
  assert.equal(g.left, left)
  assert.equal(g.tickets[0].left, patience)
  assert.equal(tofu.age, tofu.time)
  assert.ok(!catchFood(g, tofu).secret)
  assert.equal(g.score, 0)
  tick(g, 1)
  assert.equal(g.elapsed, elapsed + .25, 'only time after the hourglass runs out is cooked')
})

test('raw, burnt, and expired orders each interrupt a two-catch discovery', () => {
  for (const miss of ['raw', 'burnt', 'expired']) {
    const g = start('朱漆金线')
    if (miss === 'expired') wait(g, 22)
    const old = miss === 'burnt' && addFood(g, 'tofu')
    const [corn, lotus, tofu] = prepare(g, 'corn', 'lotus', 'tofu')
    catchFood(g, corn)
    catchFood(g, lotus)
    if (miss === 'expired') {
      wait(g, 1)
      assert.equal(g.late, 1)
    } else {
      const mistake = old || addFood(g, 'beef')
      assert.equal(quality(g, mistake), miss)
      assert.equal(catchFood(g, mistake).sound, 'miss')
    }
    assert.ok(!catchFood(g, tofu).secret)
    assert.deepEqual(g.found, [])
    assert.equal(g.score, 0)
  }
})
