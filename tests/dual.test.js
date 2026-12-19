import assert from 'node:assert/strict'
import test from 'node:test'
import { addFood, cookSeconds, dividerX, heat, instruction, quality, roundFor, tick, toolFor, useTool } from '../src/game/game.js'
import { rinse, sideAt, sideForDrop, transfer } from '../src/game/dual.js'

const sticks = 0, skimmer = 1, spoon = 2
const red = [196, 131], white = [316, 131]

function wait(g, seconds) {
  for (let i = 0; i < seconds * 4; i++) tick(g, .25)
}

function serve(g, p) {
  if (p.depth > .45 && toolFor(p.id) === sticks) useTool(g, p, skimmer)
  return useTool(g, p, toolFor(p.id))
}

test('broth rules are limited to the two divided pots', () => {
  const g = roundFor(0)
  const p = addFood(g, 'beef', ...white)
  assert.equal(sideAt(g, ...red), null)
  assert.equal(sideForDrop(g, 'beef'), null)
  assert.equal(transfer(g, p, ...red), null)
  assert.equal(rinse(g).ok, false)
  assert.equal(g.tickets[0].sides, undefined)
  assert.equal(heat(g, p), 1)
})

test('the tutorial graduates from one red order to white, then a mixed ticket', () => {
  const g = roundFor(2)
  assert.equal(g.side, 'red')
  assert.equal(g.stain, 0)
  assert.deepEqual([...g.tickets, ...g.queue].map(t => t.sides),
    [['red'], ['white', 'white'], ['red', 'white']])
  assert.deepEqual(roundFor(25).tickets[0].sides, ['red', 'white'])
})

test('aimed drops follow the curved divider, with no spillover from a full half', () => {
  for (const index of [2, 25]) {
    const g = roundFor(index)
    assert.ok(dividerX(96) < 256 && dividerX(166) > 256)
    for (const [side, y, count] of [['white', 96, 5], ['red', 166, 6]]) {
      assert.equal(sideAt(g, 256, y), side)
      for (let i = 0; i < count; i++) {
        const p = addFood(g, 'beef', 256, y)
        assert.equal(sideAt(g, p.x, p.y), side)
      }
      assert.equal(addFood(g, 'beef', 256, y), null)
    }
    assert.equal(g.pieces.length, g.capacity)
  }
})

test('plate clicks reserve only unfilled portions, then follow the chosen tools', () => {
  const g = roundFor(2)
  g.side = 'white'
  assert.equal(sideForDrop(g, 'tripe'), 'red')
  const misplaced = addFood(g, 'tripe', ...white)
  assert.equal(sideForDrop(g, 'tripe'), 'red')
  const required = addFood(g, 'tripe')
  assert.equal(sideAt(g, required.x, required.y), 'red')
  assert.equal(sideForDrop(g, 'tripe'), 'white')
  assert.equal(sideAt(g, misplaced.x, misplaced.y), 'white')
  assert.equal(g.side, 'white', 'placing an item does not change the active utensils')
  g.side = 'red'
  assert.equal(sideForDrop(g, 'tofu'), 'red', 'a future ticket is not active yet')
  wait(g, 12)
  assert.equal(sideForDrop(g, 'tofu'), 'white')
})

test('the timer shown before a drop combines broth heat and the fast kit before rounding', () => {
  const g = roundFor(2, 3)
  assert.equal(cookSeconds(g, 'lotus'), 10.8)
  for (const [side, point, rate] of [['white', white, .85], ['red', red, 1.3]]) {
    const p = addFood(g, 'lotus', ...point)
    assert.equal(heat(g, p), 1.2 * rate)
    assert.equal(cookSeconds(g, 'lotus', side), Math.round(10 * 13 / (1.2 * rate)) / 10)
  }
})

test('white utensils cannot lift, grab, or chase fish in red broth', () => {
  const g = roundFor(25, 8)
  const p = addFood(g, 'fillet', ...red)
  g.side = 'white'
  for (const tool of [sticks, spoon, skimmer]) {
    assert.match(instruction(g, p, tool), /红/)
    assert.ok(!useTool(g, p, tool).taken)
  }
  assert.equal(p.lift, 0)
  assert.equal(g.pieces.length, 1)
  assert.match(useTool(g, g.fish, skimmer).text, /红/)
  assert.equal(g.fish.stunned, 0)
  assert.equal(g.stain, 0)
})

test('hover, wrong tools, missed pickups and stale clicks do not count as contacts', () => {
  const g = roundFor(2)
  const p = addFood(g, 'tofu', ...white)
  assert.match(instruction(g, p, spoon), /串汤/)
  assert.ok(!useTool(g, p, sticks).taken)
  assert.equal(useTool(g, null, sticks), null)
  assert.equal(g.stain, 0)
  const left = g.left
  const e = useTool(g, p, spoon)
  assert.ok(e.taken && !e.served)
  assert.equal(g.stain, 1/3)
  assert.equal(g.left, left, 'discarding a stained portion is not also a raw catch')
  assert.equal(useTool(g, p, spoon), null)
  assert.equal(g.stain, 1/3)
})

test('an unreachable submerged target cannot dirty the broth until the skimmer makes contact', () => {
  const g = roundFor(2)
  const p = addFood(g, 'lotus', ...white)
  for (let j = 0; j < 40 && p.depth <= .45; j++) tick(g, .25)
  assert.ok(p.depth > .45)
  assert.match(useTool(g, p, sticks).text, /漏勺/)
  assert.equal(g.stain, 0)
  assert.equal(useTool(g, p, skimmer).sound, 'lift')
  assert.equal(g.stain, 1/3)
})

test('a red spoon cannot serve a white customer, even on the first or third contact', () => {
  const g = roundFor(2)
  const portions = Array.from({length: 3}, () => addFood(g, 'tofu', ...white))
  wait(g, 14)
  for (const [i, p] of portions.entries()) {
    assert.equal(quality(g, p), 'perfect')
    const e = useTool(g, p, spoon)
    assert.ok(e.taken && !e.served)
    assert.equal(g.stain, (i + 1) / 3)
    assert.equal(g.order.tofu, 1)
    assert.equal(g.score, 0)
    assert.deepEqual(g.trail, [])
  }
  assert.equal(sideAt(g, ...white), 'red')
})

test('the wrong broth cannot masquerade as an extra dish to complete a secret', () => {
  const g = roundFor(2)
  const bok = addFood(g, 'bok', ...red)
  wait(g, .5)
  const tripe = addFood(g, 'tripe', ...white)
  wait(g, 1)
  const enoki = addFood(g, 'enoki', ...red)
  wait(g, 6)
  assert.equal(serve(g, bok).served, false)
  assert.equal(serve(g, enoki).served, false)
  assert.equal(g.trail.length, 2)
  g.side = 'white'
  const result = serve(g, tripe)
  assert.match(result.text, /红汤/)
  assert.equal(result.served, false)
  assert.equal(g.order.tripe, 1)
  assert.equal(g.score, 0)
  assert.deepEqual(g.found, [])
})

test('a blocked cross-pot drag leaves the piece in place and only red-to-white drips stain', () => {
  const g = roundFor(2)
  const a = addFood(g, 'tripe', ...red), b = addFood(g, 'tofu', ...white)
  const before = structuredClone(g.pieces)
  assert.equal(transfer(g, a, 256, 166), null)
  assert.equal(transfer(g, a, 450, 131), null)
  assert.ok(transfer(g, b, ...red).text)
  g.side = 'white'
  assert.ok(transfer(g, a, ...white).text)
  assert.equal(g.stain, 0)
  g.side = 'red'
  assert.match(transfer(g, a, 256, 96).text, /串汤/)
  assert.equal(g.stain, 1/3)
  assert.deepEqual(g.pieces, before)
})

test('the multi-lift skimmer never reaches through steel, even after both broths turn red', () => {
  const g = roundFor(2, 8)
  const a = addFood(g, 'tripe', ...red), b = addFood(g, 'tofu', ...white)
  const c = addFood(g, 'bok', ...white)
  useTool(g, a, skimmer)
  assert.equal(b.lift, 0)
  wait(g, 1)
  for (let i = 0; i < 3; i++) {
    const e = useTool(g, b, skimmer)
    assert.equal(e.sound, 'lift')
    assert.equal(g.stain, (i + 1) / 3)
    assert.equal(c.lift, 7)
  }
  useTool(g, b, skimmer)
  assert.equal(g.stain, 1)
  assert.equal(a.lift, 6, 'the far half was not re-lifted')
  assert.equal(heat(g, b), 1.3)
})

test('full stain turns both halves red until a five-second refresh replaces the right broth', () => {
  const g = roundFor(2)
  const spare = addFood(g, 'beef', ...red)
  const stained = addFood(g, 'tofu', ...white)
  for (let i = 0; i < 3; i++) transfer(g, spare, ...white)
  const tripe = addFood(g, 'tripe', ...white)
  wait(g, 4.5)
  assert.equal(serve(g, tripe).ticket, 1)
  wait(g, 8)
  assert.equal(sideForDrop(g, 'tofu'), 'red')
  assert.ok(g.pieces.includes(stained))
  const redSide = addFood(g, 'bok', ...red)
  const before = g.left
  assert.ok(rinse(g).ok)
  assert.deepEqual(g.pieces, [redSide])
  assert.equal(g.left, before - 5)
  assert.equal(g.side, 'white')
  assert.equal(g.stain, 0)
  assert.equal(useTool(g, stained, spoon), null, 'old right-side food cannot become a clean serving')
  assert.equal(sideForDrop(g, 'tofu'), 'white')
  const clean = addFood(g, 'tofu')
  assert.equal(heat(g, clean), .85)
  wait(g, 14)
  assert.equal(serve(g, clean).ticket, 2)
  assert.equal(g.order.tofu, undefined)
})

test('refreshing a partial stain keeps clean portions, and cannot be charged twice', () => {
  const g = roundFor(2)
  const p = addFood(g, 'tripe', ...white)
  useTool(g, p, skimmer)
  assert.ok(rinse(g).ok)
  assert.equal(g.pieces[0], p)
  const left = g.left
  assert.ok(!rinse(g).ok)
  assert.equal(g.left, left)
})

test('when the same food is ordered in two broths, serving the later slot preserves the earlier one', () => {
  const g = roundFor(25)
  wait(g, 31)
  const ticket = g.tickets.find(t => t.number === 4)
  assert.deepEqual(ticket.items, ['fillet', 'lotus', 'fillet'])
  assert.deepEqual(ticket.sides, ['white', 'red', 'red'])
  const first = addFood(g, 'fillet')
  const second = addFood(g, 'fillet')
  assert.equal(sideAt(g, first.x, first.y), 'white')
  assert.equal(sideAt(g, second.x, second.y), 'red')
  wait(g, 6)
  assert.equal(serve(g, second).ticket, 4)
  assert.deepEqual(ticket.items, ['fillet', 'lotus'])
  assert.deepEqual(ticket.sides, ['white', 'red'])
  wait(g, ticket.left)
  assert.ok(g.queue.includes(ticket))
  assert.deepEqual(ticket.sides, ['white', 'red'])
})

test('a refresh spending the last seconds ends the round rather than leaving a stuck timer', () => {
  const g = roundFor(2)
  wait(g, 51)
  assert.ok(g.left > 0 && g.left <= 5)
  useTool(g, addFood(g, 'tofu', ...white), skimmer)
  assert.ok(rinse(g).ok)
  assert.equal(g.left, 0)
  assert.ok(g.ended)
  assert.equal(addFood(g, 'tofu'), null)
})
