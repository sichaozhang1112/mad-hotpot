import assert from 'node:assert/strict'
import test from 'node:test'
import { addFood, roundFor, tick, useTool } from '../src/game/game.js'
import { menu } from '../src/game/menu.js'
import { kits } from '../src/game/skills.js'
import { buy, buyKit, items, kitOffer, newWallet, ownsKit, refillCost, reward, sip, useItem } from '../src/game/shop.js'

test('old or malformed saves cannot create credits or negative stock', () => {
  const empty = { coins: 0, chill: 0, lift: 0 }
  assert.deepEqual(newWallet(), empty)
  assert.deepEqual(newWallet(null), empty)
  assert.deepEqual(newWallet({ coins: -2, chill: 0.5, lift: '5' }), empty)
  assert.deepEqual(newWallet({ coins: 10 }), { ...empty, coins: 10 })
})

test('only a three-star finish pays, with a smaller payout on replay', () => {
  const wallet = newWallet()
  for (const n of [0, 1, 2]) assert.equal(reward(wallet, n, 0), 0)
  assert.equal(wallet.coins, 0)
  assert.equal(reward(wallet, 3, 2), 30)
  assert.equal(reward(wallet, 2, 3), 0)
  assert.equal(reward(wallet, 3, 3), 10)
  assert.equal(wallet.coins, 40)
})

test('only the starter is free initially and all ten sets can be earned without spending coins', () => {
  const wallet = newWallet()
  const progress = menu.map(() => 0)
  assert.deepEqual(kitOffer(0), { price: 0, stars: 0 })
  assert.ok(ownsKit(wallet, progress, 0))
  assert.ok(!buyKit(wallet, progress, 0).ok)
  let earned = 0
  for (let i = 1; i < kits.length; i++) {
    const { price, stars } = kitOffer(i)
    assert.ok(price > 0 && stars > earned && stars <= menu.length * 3)
    while (earned < stars) {
      assert.equal(ownsKit(wallet, progress, i), false, kits[i].name)
      progress[Math.floor(earned / 3)]++
      earned++
    }
    assert.equal(ownsKit(wallet, progress, i), true, kits[i].name)
  }
  assert.equal(kitOffer(kits.length - 1).stars, menu.length * 3)
  assert.deepEqual(wallet, newWallet(), 'star rewards need no purchase records')
})

test('one first clear can buy bamboo early, saves it once and never refunds or charges again', () => {
  const progress = [3]
  const wallet = newWallet()
  reward(wallet, 3, 0)
  assert.ok(!ownsKit(wallet, progress, 1))
  assert.ok(buyKit(wallet, progress, 1).ok)
  assert.equal(wallet.coins, 0)
  const loaded = newWallet(JSON.parse(JSON.stringify(wallet)))
  assert.ok(ownsKit(loaded, progress, 1))
  reward(loaded, 3, 0)
  assert.ok(!buyKit(loaded, progress, 1).ok)
  progress.push(3, 3)
  assert.ok(!buyKit(loaded, progress, 1).ok)
  assert.deepEqual(loaded, { coins: 30, chill: 0, lift: 0, kits: [1] })
  assert.ok(!ownsKit(newWallet(), [], 1), 'a fresh campaign starts with no purchases')
})

test('an earned set and an unaffordable set both leave the wallet untouched', () => {
  const progress = [3, 3, 3]
  const wallet = newWallet({ coins: kitOffer(2).price - 1, lift: 2 })
  const before = structuredClone(wallet)
  assert.ok(!buyKit(wallet, progress, 1).ok)
  assert.ok(!buyKit(wallet, progress, 2).ok)
  assert.deepEqual(wallet, before)
  wallet.coins++
  assert.ok(buyKit(wallet, progress, 2).ok)
  assert.equal(wallet.coins, 0)
  assert.equal(wallet.lift, 2)
})

test('only unique valid purchase ids survive a save and invalid ids cannot spend credits', () => {
  const invalid = [-1, 1.5, '2', null, {}, 'constructor', kits.length]
  for (const ids of ['123', {}, [], [0, ...invalid]]) assert.deepEqual(newWallet({ kits: ids }), newWallet())
  const wallet = newWallet({ coins: 300, kits: [2, 2, 0, ...invalid, 5] })
  for (const id of invalid) {
    assert.equal(kitOffer(id), undefined)
    assert.equal(ownsKit(wallet, menu.map(() => 3), id), false)
    assert.ok(!buyKit(wallet, [], id).ok)
  }
  assert.deepEqual(wallet, { coins: 300, chill: 0, lift: 0, kits: [2, 5] })
})

test('the free drink adds time to active guests only and cannot overfill patience', () => {
  const g = roundFor(0)
  const wallet = newWallet()
  tick(g, 8)
  tick(g, 2)
  const before = g.left
  const next = g.nextIn
  const waiting = structuredClone(g.queue)
  assert.equal(g.tickets.length, 2)
  assert.ok(sip(g, wallet).ok)
  assert.equal(g.left, before + 8)
  assert.equal(g.tickets[0].left, g.tickets[0].duration - 2)
  assert.equal(g.tickets[1].left, g.tickets[1].duration)
  assert.equal(g.nextIn, next)
  assert.deepEqual(g.queue, waiting)
  assert.ok(!sip(g, wallet).ok)
  assert.equal(g.left, before + 8)
  assert.equal(wallet.coins, 0)
})

test('refilling an empty cup spends once and leaves the player in control of when to drink', () => {
  const g = roundFor(0)
  const wallet = newWallet({ coins: refillCost })
  assert.ok(sip(g, wallet).ok)
  assert.equal(wallet.coins, refillCost)
  assert.ok(g.emptyCup)
  const time = g.left
  assert.ok(sip(g, wallet).ok)
  assert.equal(wallet.coins, 0)
  assert.equal(g.emptyCup, false)
  assert.equal(g.left, time)
  assert.ok(sip(g, wallet).ok)
  assert.equal(g.left, time + 8)
  assert.ok(sip(roundFor(1), wallet).ok, 'a new table gets a fresh cup')
})

test('a first clear buys both supplies, which survive the save round trip', () => {
  const wallet = newWallet()
  assert.ok(!buy(wallet, 'chill').ok)
  reward(wallet, 3, 0)
  for (const id of ['chill', 'lift']) assert.ok(buy(wallet, id).ok)
  const saved = newWallet(JSON.parse(JSON.stringify(wallet)))
  assert.deepEqual(saved, { coins: 0, chill: 1, lift: 1 })
  assert.ok(!buy(saved, 'lift').ok)
  assert.ok(!buy(saved, 'coins').ok)
  assert.deepEqual(saved, wallet)
})

test('the hourglass cannot be spent twice while active, and leaves food clickable', () => {
  const g = roundFor(0)
  const wallet = newWallet({ chill: 2 })
  const beef = addFood(g, 'beef')
  tick(g, 7)
  assert.ok(useItem(g, wallet, 'chill').ok)
  assert.equal(g.chill, 5)
  assert.ok(!useItem(g, wallet, 'chill').ok)
  assert.equal(wallet.chill, 1)
  assert.equal(useTool(g, beef, 0).sound, 'perfect')
  assert.equal(wallet.coins, 0)
})

test('the large skimmer lifts submerged ingredients without wasting stock on a calm surface', () => {
  const wallet = newWallet({ lift: 1 })
  const g = roundFor(3)
  for (const id of g.level.items) addFood(g, id)
  assert.ok(!useItem(g, wallet, 'lift').ok)
  assert.equal(wallet.lift, 1)
  tick(g, 4)
  const submerged = g.pieces.filter(p => p.depth > 0)
  const floating = g.pieces.filter(p => !p.depth)
  assert.ok(submerged.length >= 2 && floating.length)
  assert.ok(useItem(g, wallet, 'lift').ok)
  assert.equal(wallet.lift, 0)
  assert.ok(submerged.every(p => p.lift === 5 && p.depth === 0))
  assert.ok(floating.every(p => !p.lift))
  tick(g, 5)
  assert.ok(submerged.every(p => !p.lift))
})

test('a finished round cannot be revived or spend the next round’s supplies', () => {
  const wallet = newWallet({ coins: 10, chill: 1, lift: 1 })
  const g = roundFor(0)
  tick(g, g.left)
  assert.ok(g.ended)
  assert.ok(!sip(g, wallet).ok)
  for (const id of Object.keys(items)) assert.ok(!useItem(g, wallet, id).ok)
  assert.equal(g.left, 0)
  assert.deepEqual(wallet, { coins: 10, chill: 1, lift: 1 })
})
