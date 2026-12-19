import { kits } from './skills.js'

export const items = {
  chill: { name: '冰晶沙漏', key: 'F', price: 20, detail: '停火停表 5 秒，仍可捞菜' },
  lift: { name: '大漏勺', key: 'G', price: 10, detail: '把沉底的食材全部托起 5 秒' },
}
export const refillCost = 10

// [early purchase price, total stars for free access], in workshop order.
const offers = [
  [0, 0], [30, 9], [60, 18], [80, 27], [100, 36],
  [120, 54], [140, 63], [160, 81], [180, 90], [210, 108],
]

export function kitOffer(index) {
  if (!Number.isInteger(index) || !offers[index]) return
  const [price, stars] = offers[index]
  return { price, stars }
}

export function newWallet(saved) {
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0
  const wallet = { coins: count(saved?.coins), chill: count(saved?.chill), lift: count(saved?.lift) }
  if (Array.isArray(saved?.kits)) {
    const bought = saved.kits.filter(index => kitOffer(index)?.price)
    if (bought.length) wallet.kits = [...new Set(bought)]
  }
  return wallet
}

export function ownsKit(wallet, progress, index) {
  const offer = kitOffer(index)
  if (!offer) return false
  if (wallet.kits?.includes(index)) return true
  return progress.reduce((sum, stars) => sum + stars, 0) >= offer.stars
}

export function buyKit(wallet, progress, index) {
  const offer = kitOffer(index)
  if (!offer) return { ok: false, text: '没有这套器具' }
  if (ownsKit(wallet, progress, index)) return { ok: false, text: '已拥有这套器具' }
  if (wallet.coins < offer.price) return { ok: false, text: '还差 ' + (offer.price - wallet.coins) + ' 金币' }
  wallet.coins -= offer.price
  wallet.kits ??= []
  wallet.kits.push(index)
  return { ok: true, text: '已解锁' + kits[index].name }
}

export function reward(wallet, stars, previousStars) {
  if (stars !== 3) return 0
  const paid = previousStars === 3 ? 10 : 30
  wallet.coins += paid
  return paid
}

export function sip(g, wallet) {
  if (g.ended || g.left <= 0) return { ok: false, text: '本局已结束' }
  if (g.emptyCup) {
    if (wallet.coins < refillCost) return { ok: false, text: '金币不足，三星过关可赚金币' }
    wallet.coins -= refillCost
    g.emptyCup = false
    return { ok: true, text: '已续杯，再喝一口加 8 秒' }
  }
  g.emptyCup = true
  g.left += 8
  for (const ticket of g.tickets ?? []) {
    if (ticket.left > 0) ticket.left = Math.min(ticket.duration, ticket.left + 8)
  }
  return { ok: true, text: '时间 +8 秒，客人更有耐心了' }
}

export function buy(wallet, id) {
  if (!Object.hasOwn(items, id)) return { ok: false, text: '没有这件道具' }
  const item = items[id]
  if (wallet.coins < item.price) return { ok: false, text: '金币不足，三星过关可赚金币' }
  wallet.coins -= item.price
  wallet[id]++
  return { ok: true, text: item.name + ' +1' }
}

export function useItem(g, wallet, id) {
  if (g.ended || g.left <= 0) return { ok: false, text: '本局已结束' }
  if (!Object.hasOwn(items, id) || !wallet[id]) return { ok: false, text: '道具已用完，可在小铺补货' }
  if (id === 'chill') {
    if (g.chill > 0) return { ok: false, text: '沙漏还在生效' }
    g.chill = 5
  } else {
    const sunk = g.pieces.filter(p => p.depth > 0 && p.age >= 0 && !p.frozen)
    if (!sunk.length) return { ok: false, text: '没有沉底食材，保留大漏勺' }
    for (const p of sunk) {
      p.depth = 0
      p.hold = p.lift = 5
    }
  }
  wallet[id]--
  return { ok: true, text: items[id].detail }
}
