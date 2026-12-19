export const items = {
  chill: { name: '冰晶沙漏', key: 'F', price: 20, detail: '停火停表 5 秒，仍可捞菜' },
  lift: { name: '大漏勺', key: 'G', price: 10, detail: '把沉底的食材全部托起 5 秒' },
}
export const refillCost = 10

export function newWallet(saved) {
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0
  return { coins: count(saved?.coins), chill: count(saved?.chill), lift: count(saved?.lift) }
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
