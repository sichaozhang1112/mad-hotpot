export function dividerX(y) {
  return 256 + Math.round(25 * Math.sin((y - 131) * Math.PI / 71))
}

// The steel divider remains in place even when both soups have turned red.
export const halfAt = (x, y) => x < dividerX(y) ? 'red' : 'white'
export const slotHalf = n => n % 2 ? 'white' : 'red'

export function sideAt(g, x, y) {
  if (g.level.kind !== 'dual') return null
  return g.stain === 1 ? 'red' : halfAt(x, y)
}

export function ticketSides(index, items, first) {
  // Learn red first, then try a white ticket before the first mixed one.
  if (index === 2) return ['red', 'white', 'white', 'red', 'white'].slice(first, first + items.length)
  const sides = items.map((_, i) => (first + i) % 2 ? 'white' : 'red')
  if (items.length === 3 && items[0] === items[2]) sides[2] = sides[1]
  return sides
}

export function portionIndex(ticket,id,side) {
  return ticket.items.findIndex((item,i)=>item===id && (!ticket.sides || ticket.sides[i]===side))
}

export function wants(g,id,side) {
  return g.tickets.some(ticket=>portionIndex(ticket,id,side)!==-1)
}

export function needed(g,id) {
  if (!g.side) return Math.max(0,(g.order[id]||0)-g.pieces.filter(p=>p.id===id).length)
  const pending={red:0,white:0}
  for (const ticket of g.tickets) ticket.items.forEach((item,i)=>{if(item===id) pending[ticket.sides[i]]++})
  for (const p of g.pieces) if (p.id===id) pending[sideAt(g,p.x,p.y)]--
  return Math.max(0,pending.red)+Math.max(0,pending.white)
}

export function sideForDrop(g, id) {
  if (g.level.kind !== 'dual') return null
  if (g.stain === 1) return 'red'
  const cooking = { red: 0, white: 0 }
  for (const piece of g.pieces) if (piece.id === id) cooking[slotHalf(piece.n)]++
  for (const ticket of [...g.tickets].sort((a, b) => a.left - b.left)) {
    for (let j = 0; j < ticket.items.length; j++) {
      if (ticket.items[j] !== id) continue
      const side = ticket.sides[j]
      if (!cooking[side]) return side
      cooking[side]--
    }
  }
  return g.side
}

export function stainWhite(g) {
  g.stain = Math.min(1, g.stain + 1/3)
  return g.stain === 1 ? '白汤已变红，换汤后再做白汤单' : '串汤了，白汤请用白具'
}

export function transfer(g, p, x, y) {
  if (g.level.kind !== 'dual' || g.ended || !g.pieces.includes(p)) return null
  if (!(Math.hypot((x-256)/124, (y-131)/71) <= 1)) return null
  const from = slotHalf(p.n)
  if (from === halfAt(x, y)) return null
  if (from === 'red' && g.side === 'red' && g.stain < 1) {
    return { text: '不能跨锅！' + stainWhite(g) }
  }
  return { text: '不能跨锅，请在原汤里捞取' }
}

export function rinse(g) {
  if (g.level.kind !== 'dual' || g.ended || !g.stain) return { ok: false, text: '无需换汤' }
  const full = g.stain === 1
  if (full) g.pieces = g.pieces.filter(p => slotHalf(p.n) === 'red')
  g.stain = 0
  g.side = 'white'
  g.left = Math.max(0, g.left - 5)
  if (!g.left) g.ended = true
  return { ok: true, text: full ? '换回白汤，右锅食材需重下 -5秒' : '白汤已换新 -5秒' }
}
