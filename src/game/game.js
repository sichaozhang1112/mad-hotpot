import { kits, discover, kitBonus } from './skills.js'
import { dividerX, halfAt, slotHalf, sideForDrop, ticketSides, stainWhite, portionIndex } from './dual.js'
import { fireRate, cookingTime } from './fire.js'
import { menu, foods, spoons } from './menu.js'

export { dividerX }
export { setFire, advanceFire, fireRate } from './fire.js'
export const toolFor = id => spoons.has(id) ? 2 : 0
const { sin, cos, abs, max, min } = Math
const clamp = x => max(0, min(1, x))

export function roundFor(index, kit=0) {
  const level = menu[index]
  const dual = level.kind === 'dual'
  const region = Math.floor(index / 3)
  const total = 3 + Math.floor(index / 6)
  let portions = 0
  const queue = Array.from({length: total}, (_, i) => {
    const single = index === 0 || (index < 6 && !i)
    const size = single ? 1 : index >= 30 || (index >= 18 && i%2) ? 3 : 2
    const items = Array.from({length: size}, () => level.items[portions++ % level.items.length])
    if (size === 3 && i%4 === 3) items[2] = items[0]
    // Patience includes time for the slowest item, even in a cooler compartment.
    const slowest = max(...items.map(id => foods[id][1]))
    const duration = index === 0 ? 40 : Math.ceil(slowest * 1.25) + 18 - Math.floor(region * .6)
    const ticket = { number: i+1, items, duration, left: duration }
    if (dual) ticket.sides = ticketSides(index, items, portions - size)
    return ticket
  })
  const game = {
    index, region, level, total, queue, tickets: [], completed: 0, late: 0,
    kit, trail:[], found:[], boost:{float:0,extra:0}, handTime:0,
    fire:2, intensity:.5, flare:false,
    get nextItems() { return this.queue[0]?.items ?? null },
    capacity: level.kind === 'grid' || level.kind === 'beijing' ? 9 : 11,
    pieces: [], score: 0, combo: 0, perfects: 0, bestCombo: 0,
    target: Math.round(portions * (65 + index * .85) / 10) * 10,
    window: 2.15 - index * .02 + (kits[kit].tolerance || 0), elapsed: 0, left: 65 + 5 * region, nextFreeze: 4,
    fish: level.trick === 'fish' ? { stunned: 0 } : null,
  }
  if (dual) {
    game.side = 'red'
    game.stain = 0
  }
  arrive(game)
  position(game)
  return game
}

function updateOrder(g) {
  g.order = {}
  for (const ticket of g.tickets) {
    for (const id of ticket.items) g.order[id] = (g.order[id] || 0) + 1
  }
}

function arrive(g) {
  g.tickets.push(g.queue.shift())
  g.nextIn = g.queue.length ? (g.index ? 12 - Math.floor(g.index / 9) : 8) : null
  updateOrder(g)
}

function tickOrders(g, dt) {
  if (g.nextIn !== null) g.nextIn = max(0, g.nextIn - dt)
  for (const ticket of g.tickets) ticket.left -= dt
  for (const ticket of g.tickets.filter(t => t.left <= 1e-8)) {
    // Only the missing portions return to the queue, so earlier work cannot pay twice.
    g.tickets.splice(g.tickets.indexOf(ticket), 1)
    ticket.left = ticket.duration
    g.queue.push(ticket)
    g.nextIn ??= 2
    g.late++
    g.trail.length=0
    g.combo = 0
    g.score = max(0, g.score - 30)
    g.left = max(0, g.left - 3)
    updateOrder(g)
  }
  if (g.nextIn !== null && g.nextIn <= 1e-8 && g.tickets.length < 3) arrive(g)
}

// Plate estimates and quick drops must agree on the next free grid cell.
function* freeSlots(g, half) {
  for (let n = 0; n < g.capacity; n++) {
    if (half && slotHalf(n) !== half) continue
    if (!g.pieces.some(p => p.n === n)) yield n
  }
}

export function addFood(g, id, x, y) {
  if (g.ended || !g.level.items.includes(id) || g.pieces.length >= g.capacity) return null
  const aimed = x !== undefined || y !== undefined
  if (aimed && (!Number.isFinite(x) || !Number.isFinite(y))) return null
  let half
  if (g.level.kind === 'dual') {
    if (aimed) half = halfAt(x, y)
    else if (g.stain < 1) half = sideForDrop(g, id)
  }
  const free = []
  for (const n of freeSlots(g,half)) {
    free.push({ n, id, age: 0, time: foods[id][1], lift: 0, frozen: false })
    if (!aimed) break
  }
  if (!free.length) return null
  // Match a drop to the moving positions now, not their initial layout.
  position(g, free)
  const distance = p => Math.hypot(x-p.x, y-p.y)
  if (aimed) free.sort((a,b) => distance(a)-distance(b))
  g.pieces.push(free[0])
  return free[0]
}

export function rating(g) {
  if (g.completed === g.total) return g.score >= g.target ? 3 : 2
  if (g.completed >= g.total * .6 && g.score >= g.target * .55) return 2
  return g.completed > 0 ? 1 : 0
}

export function quality(g, p) {
  const delta = p.age - p.time
  if (abs(delta) <= g.window) return 'perfect'
  if (abs(delta) < g.window * 2) return 'good'
  return delta < 0 ? 'raw' : 'burnt'
}

// Keep the best color for the entire green window. Show the first hint of
// cooking at 45% of the target time, or sooner if the yellow window opens.
export function foodStage(g, p) {
  const q = quality(g, p)
  if (q === 'perfect') return 2
  if (q === 'burnt') return 4
  if (p.age > p.time) return 3
  return p.age >= min(p.time * .45, p.time - 2 * g.window) ? 1 : 0
}

export function fishPosition(kind,t) {
  const a=t*1.22
  if (kind==='dual') {
    // Circle through the red half, never through the steel divider.
    const y=32*sin(a)
    const x=26*cos(a)+15*sin(y/71*Math.PI)
    const dx=-26*sin(a)+15*cos(y/71*Math.PI)*32*cos(a)*Math.PI/71
    return {x:201+x,y:131+y,angle:Math.atan2(32*cos(a),dx)}
  }
  return {x:256+89*sin(a),y:131+33*sin(2*a),angle:Math.atan2(.7*cos(2*a),cos(a))}
}

export function position(g, pieces = g.pieces) {
  const { kind, trick } = g.level
  const t = g.elapsed
  const spin = trick === 'whirl' || trick === 'cosmos'
  const speed = .065 + g.index * .003 + (spin ? .21 : 0)
  if (g.fish) {
    const f = g.fish
    Object.assign(f, fishPosition(kind,t))
    f.mud = f.stunned > 0 ? 0 : clamp((sin(t * 1.37) + .3) * 1.5)
  }
  for (const p of pieces) {
    const i = p.n
    const wobble = t * (1 + g.index / 100) + i * 4.7
    let a = (i - 3.6) * Math.PI / 4 + t * speed
    let radius = 91 + 5 * sin(wobble)
    if (i >= 8) {
      radius = 37 + 4 * cos(wobble)
      a = (i - 8) * Math.PI * 2 / 3 - .72 - t * speed * 1.35
    }
    let x = radius * cos(a), y = radius * sin(a) * .56
    if (kind === 'grid') {
      x = (i % 3 - 1) * 66 + sin(wobble) * 4
      y = (Math.floor(i/3)-1) * (i%3 === 1 ? 46 : 39) + 2 * cos(wobble)
    } else if (kind === 'beijing') {
      // Leave the chimney and the space behind it clear.
      const theta = -.99 + (i/8) * (Math.PI + 1.98) + .08 * sin(t + i)
      x = (86 + 7 * sin(wobble)) * cos(theta)
      y = (48 + 4 * cos(wobble)) * sin(theta)
    } else if (kind === 'dual') {
      const side = i % 2 ? 1 : -1
      const v = i < 10 ? Math.PI * .4 * Math.floor(i/2) + t * speed : 0
      y = i < 10 ? 41 * sin(v) : 0
      x = side * (56 + (i < 10 ? 33 * cos(v) : 0)) + (dividerX(131+y)-256)*.88
    }
    const tide = sin(t * (.85 + g.index/48) + i * 2.3)
    p.depth = clamp((tide - .26) * 2) * min(1, p.age / 3)
    if (g.index === 0 && (p.age >= p.time-g.window*2 || !(i%2))) p.depth = 0
    if (trick === 'sink' && i % 3 === 0) p.depth = min(1, p.age/3)
    if (p.lift > 0 || p.frozen || g.boost.float > t) p.depth = 0
    const ball = p.id === 'ball' || p.id === 'meatball'
    const float = ball ? 2 - 5*abs(sin(wobble*2.7)) : 1.6*cos(wobble*2)
    // A quick rise and a damped rebound when the skimmer catches the ingredient.
    const rise = ((p.hold || 5)-p.lift)*11
    const lifted = p.lift>0 ? 5*(1-Math.exp(-rise)*cos(2*rise))*min(1,p.lift*3) : 0
    p.x = 256+x + (p.id==='crab' ? 3*sin(wobble*4) : 0)
    p.y = 129 + y + float + 6*p.depth - lifted
    if (kind==='dual' || kind==='grid') {
      const limit=103*Math.sqrt(1-((p.y-131)/62)**2)
      p.x=256+max(-limit,min(limit,p.x-256))
    }
    p.angle = .32 * sin(wobble * .73)
    if (!['octopus', 'star', 'crab'].includes(p.id)) p.angle += (i%3 - 1) * .41 + .42 * sin(t * .5 + i)
  }
}

const brothRate = side => side === 'red' ? 1.3 : side === 'white' ? .85 : 1

function baseHeat(g,p) {
  if (g.level.kind === 'grid') return p.n === 4 ? 1.7 : p.n%2 ? 1 : .8
  if (g.level.kind === 'dual') return brothRate(g.stain === 1 ? 'red' : slotHalf(p.n))
  return 1
}

export function cookSeconds(g,id,side) {
  const n = g.level.kind==='grid' ? freeSlots(g).next().value : undefined
  const rate = fireRate(g) * (n===undefined ? brothRate(side) : baseHeat(g,{n})) * (kits[g.kit].fast || 1)
  return Math.round(foods[id][1]/rate*10)/10
}

function localHeat(g,p) {
  const k=kits[g.kit]
  return baseHeat(g,p)*(p.age<p.time ? k.fast || 1 : k.slow || 1)
}

export function heat(g,p) {
  return fireRate(g)*localHeat(g,p)
}

export function tick(g, dt) {
  if (g.ended || dt <= 0) return
  // The hourglass stops the broth, not the four-second dexterity challenge.
  g.handTime += dt
  if (g.chill>0) {
    const stopped=min(g.chill,dt)
    g.chill-=stopped
    dt-=stopped
    if (dt<=0) return
  }
  dt = min(g.left, dt)
  const cooking=cookingTime(g,dt)
  g.elapsed += dt
  g.left = max(0, g.left - dt)
  tickOrders(g, dt)
  if (g.fish) g.fish.stunned = max(0, g.fish.stunned - dt)
  if (g.level.trick === 'frost' && g.elapsed >= g.nextFreeze) {
    const candidates = g.pieces.filter(p => !p.frozen && p.lift <= 0 && p.age < p.time)
    if (candidates.length) candidates[Math.floor(g.nextFreeze * 11) % candidates.length].frozen = true
    g.nextFreeze += 4
  }
  for (const p of g.pieces) {
    p.lift = max(0, p.lift-dt)
    if (p.frozen) continue
    const rate=localHeat(g,p)
    const untilPeak=(p.time-p.age)/rate
    if (untilPeak>0 && untilPeak<cooking) {
      p.age=p.time+(cooking-untilPeak)*baseHeat(g,p)*(kits[g.kit].slow || 1)
    } else p.age+=cooking*rate
  }
  g.pieces = g.pieces.filter(p => p.age <= p.time + g.window * 2 + 2.5)
  position(g)
  if (g.left <= 0) g.ended = true
}

export function pick(g, x, y, tool) {
  const reach=kits[g.kit].reach || 1
  let best = null, distance = reach
  if (g.fish && tool === 1 && !g.fish.stunned &&
      Math.hypot((g.fish.x-x)/19,(g.fish.y-y)/11) < reach) return g.fish
  for (const p of g.pieces) {
    const d = Math.hypot((x-p.x)/(p.id === 'crab' ? 23 : 17), (y-p.y)/13)
    if (d < distance) {
      best = p
      distance = d
    }
  }
  return best
}

function blocked(g, p, tool) {
  if (g.level.kind === 'dual' && g.side === 'white' && (g.stain === 1 || p === g.fish || slotHalf(p.n) === 'red')) return '红汤请换红具'
  if (p.frozen) return tool === 2 ? '' : '汤勺化冰'
  if (p === g.fish || tool === 1) return ''
  if (p.id === 'crab' && !p.lift) return '先用漏勺托住'
  if (toolFor(p.id) !== tool) return tool ? '换筷子' : '换汤勺'
  if (p.depth > .45 && !tool) return '等浮起或用漏勺'
  return ''
}

function crossesSoup(g, p) {
  return g.level.kind === 'dual' && g.side === 'red' && g.stain < 1 && slotHalf(p.n) === 'white'
}

export function instruction(g, p, tool) {
  if (!p) return ''
  const message = blocked(g, p, tool)
  if (message) return message
  if (p === g.fish) return '拍水驱鱼'
  if (p.frozen) return '汤勺化冰'
  if (crossesSoup(g, p)) return g.stain >= 2/3 ? '再碰白汤会变红！换白具' : '红具会串汤，请换白具'
  if (tool === 1) return '托起食材'
  return ''
}

export function useTool(g, p, tool) {
  if (!p || g.ended || (p !== g.fish && !g.pieces.includes(p))) return null
  const kit=kits[g.kit]
  const message = blocked(g, p, tool)
  if (message) return { sound: 'click', text: message }
  if (p === g.fish) {
    if (tool !== 1 || p.stunned) return null
    p.stunned = kit.clear || 5
    return { sound: 'fish', text: '汤清了！' }
  }
  const stain = crossesSoup(g, p) ? stainWhite(g) : ''
  if (p.frozen) {
    p.frozen = false
    p.hold = 3
    p.lift = p.id === 'crab' ? 0 : 3
    return { sound: 'ice', text: '解冻！' }
  }
  if (tool === 1) {
    const lifted=[p]
    if (kit.extra) {
      const distance=q=>Math.hypot(q.x-p.x,q.y-p.y)
      const nearby = g.pieces.filter(q => q !== p && !q.frozen &&
        (g.level.kind !== 'dual' || slotHalf(q.n) === slotHalf(p.n)))
      lifted.push(...nearby.sort((a,b)=>distance(a)-distance(b)).slice(0,kit.extra))
    }
    for (const q of lifted) {
      q.depth=0
      q.hold=q.lift=kit.lift || 5
    }
    return { sound: 'lift', text: stain || (spoons.has(p.id) ? '托住了，换汤勺' : '托住了，换筷子') }
  }
  const stage = foodStage(g,p)
  g.pieces.splice(g.pieces.indexOf(p), 1)
  if (stain) {
    g.trail.length = 0
    return { sound: 'miss', text: stain, taken: true, stage, served: false }
  }
  const q = quality(g,p)
  const error = abs(p.age-p.time)/g.window
  if (q === 'raw' || q === 'burnt') {
    g.combo = 0
    g.trail.length=0
    const loss = min(40+(kit.penalty||0),g.score)
    g.score -= loss
    g.left = max(0,g.left-2)
    if (!g.left) g.ended = true
    return { sound: 'miss', text: (q === 'raw' ? '没熟' : '煮老了') + (loss ? ' -' + loss + '分' : '') + ' -2秒', taken:true, stage }
  }
  const side = g.stain === 1 ? 'red' : slotHalf(p.n)
  const portion = t => portionIndex(t,p.id,side)
  const ticket = g.tickets.filter(t => portion(t) !== -1).sort((a,b) => a.left-b.left)[0]
  if (!ticket && g.order[p.id]) {
    g.trail.length = 0
    const text = g.stain === 1 ? '请先换白汤' : side === 'red' ? '这份要白汤' : '这份要红汤'
    return { sound: 'miss', text, taken: true, stage, served: false }
  }
  if (!ticket) {
    const secret=discover(g,p.id,true)
    return {sound:secret?'perfect':'click', text:secret?secret.name+' +60':'尝鲜 · '+foods[p.id][0], taken:true, stage, served:false, secret}
  }
  const item = portion(ticket)
  ticket.items.splice(item, 1)
  ticket.sides?.splice(item, 1)
  const completed = ticket.items.length === 0
  if (completed) {
    g.completed++
    g.tickets.splice(g.tickets.indexOf(ticket), 1)
    if (g.completed === g.total) g.ended = true
  }
  updateOrder(g)
  g.combo++
  g.bestCombo = max(g.combo, g.bestCombo)
  if (q === 'perfect') g.perfects++
  const points = Math.round(120 - 35 * error) + min(5,g.combo - 1) * 5
    + kitBonus(g,p.id,q==='perfect') + (g.boost.extra>g.elapsed?20:0)
  g.score += points
  const seconds=(p.id==='star'?4:0)+(completed && kit.seconds ? kit.seconds : 0)
  g.left+=seconds
  const secret=discover(g,p.id,false)
  const text = (q === 'perfect' ? '完美' : '不错') + ' +' + points + (seconds?'  +'+seconds+'秒':'')
  return { sound:q, text, taken:true, stage, served:true, ticket:ticket.number, completed, secret }
}
