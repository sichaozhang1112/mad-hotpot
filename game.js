import { menu, foods, spoons } from './menu.js'

export const toolFor = id => spoons.has(id) ? 2 : 0
const { sin, cos, abs, max, min } = Math
const clamp = x => max(0, min(1, x))

export function roundFor(index) {
  const level = menu[index]
  const region = Math.floor(index / 3)
  const order = {}
  const total = 3 + Math.ceil(index / 3)
  for (let i = 0; i < total; i++) {
    const id = level.items[i % 3]
    order[id] = (order[id] || 0) + 1
  }
  const count = level.kind === 'grid' || level.kind === 'beijing' ? 9 : 11
  const pieces = Array.from({length: count}, (_, n) => {
    const id = level.items[[0, 3, 1, 2, 5, 0, 4, 1, 6, 2, 0][n]]
    const age = index && n > 4 ? (n * 1.7) % 4 : 0
    return { n, id, age, time: foods[id][1], lift: 0, frozen: false, cycle: 0 }
  })
  const game = {
    index, region, level, order, total, pieces, score: 0, combo: 0, perfects: 0, bestCombo: 0,
    target: Math.round(total * (65 + index * 1.6) / 10) * 10,
    window: 2.15 - index * .042, elapsed: 0, left: 60 + 5 * region, nextFreeze: 4,
    fish: level.trick === 'fish' ? { stunned: 0 } : null,
  }
  position(game)
  return game
}

export function rating(g) {
  const done = g.total - Object.values(g.order).reduce((a,b) => a+b, 0)
  if (done === g.total && g.score >= g.target) return 3
  if (done >= g.total * .6 && g.score >= g.target * .55) return 2
  return done > 0 ? 1 : 0
}

export function quality(g, p) {
  const delta = p.age - p.time
  if (abs(delta) <= g.window) return 'perfect'
  if (abs(delta) < g.window * 2) return 'good'
  return delta < 0 ? 'raw' : 'burnt'
}

export function dividerX(y) {
  return 256 + Math.round(25*sin((y-131)*Math.PI/71))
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

function position(g) {
  const { kind, trick } = g.level
  const t = g.elapsed
  const spin = trick === 'whirl' || trick === 'cosmos'
  const speed = .065 + g.index * .003 + (spin ? .21 : 0)
  if (g.fish) {
    const f = g.fish
    Object.assign(f, fishPosition(kind,t))
    f.mud = f.stunned > 0 ? 0 : clamp((sin(t * 1.37) + .3) * 1.5)
  }
  for (const p of g.pieces) {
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
    p.depth = clamp((tide - .26) * 2) * min(1, t / 3)
    if (g.index === 0 && (p.age >= p.time-g.window*2 || !(i%2))) p.depth = 0
    if (trick === 'sink' && i % 3 === 0) p.depth = min(1, t/3)
    if (p.lift > 0 || p.frozen) p.depth = 0
    const ball = p.id === 'ball' || p.id === 'meatball'
    const float = ball ? 2 - 5*abs(sin(wobble*2.7)) : 1.6*cos(wobble*2)
    // A quick rise and a damped rebound when the skimmer catches the ingredient.
    const rise = (5-p.lift)*11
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

export function heat(g, p) {
  if (g.flare) return 1.9
  if (g.level.kind === 'grid') return p.n === 4 ? 1.7 : p.n%2 ? 1 : .8
  if (g.level.kind === 'dual') return p.n%2 ? .85 : 1.3
  return 1
}

export function tick(g, dt) {
  if (g.ended) return
  g.elapsed += dt
  g.left = max(0, g.left - dt)
  if (g.fish) g.fish.stunned = max(0, g.fish.stunned - dt)
  g.flare = g.level.trick === 'heat' && g.elapsed % 10 >= 7
  if (g.level.trick === 'frost' && g.elapsed >= g.nextFreeze) {
    const candidates = g.pieces.filter(p => !p.frozen && p.lift <= 0 && p.age >= 0 && p.age < p.time)
    if (candidates.length) candidates[Math.floor(g.nextFreeze * 11) % candidates.length].frozen = true
    g.nextFreeze += 4
  }
  for (const p of g.pieces) {
    p.lift = max(0, p.lift-dt)
    if (p.frozen) continue
    p.age += dt * heat(g,p)
    if (p.age > p.time + g.window * 2 + 2.5) replace(p)
  }
  position(g)
  if (g.left <= 0) g.ended = true
}

function replace(p) {
  p.age = -1.25
  p.lift = 0
  p.cycle++
}

export function pick(g, x, y, tool) {
  let best = null, distance = 1
  if (g.fish && tool === 1 && !g.fish.stunned &&
      Math.hypot((g.fish.x-x)/19,(g.fish.y-y)/11) < 1) return g.fish
  for (const p of g.pieces) {
    if (p.age < 0) continue
    const d = Math.hypot((x-p.x)/(p.id === 'crab' ? 23 : 17), (y-p.y)/13)
    if (d < distance) {
      best = p
      distance = d
    }
  }
  return best
}

export function instruction(g, p, tool) {
  if (!p) return ''
  if (p === g.fish) return '拍水驱鱼'
  if (p.frozen) return '汤勺化冰'
  if (tool === 1) return '托起食材'
  if (p.id === 'crab' && !p.lift) return '先用漏勺托住'
  if (toolFor(p.id) !== tool) return tool ? '换筷子' : '换汤勺'
  if (p.depth > .45 && !tool) return '等浮起或用漏勺'
  return ''
}

export function useTool(g, p, tool) {
  if (!p || g.ended || p.age < 0) return null
  if (p === g.fish) {
    p.stunned = 5
    return { sound: 'fish', text: '汤清了！' }
  }
  if (p.frozen && tool === 2) {
    p.frozen = false
    p.lift = p.id === 'crab' ? 0 : 3
    return { sound: 'ice', text: '解冻！' }
  }
  if (!p.frozen && tool === 1) {
    p.depth = 0
    p.lift = 5
    return { sound: 'lift', text: spoons.has(p.id) ? '托住了，换汤勺' : '托住了，换筷子' }
  }
  const message = instruction(g, p, tool)
  if (message) return { sound: 'click', text: message }
  const q = quality(g,p)
  const error = abs(p.age-p.time)/g.window
  replace(p)
  if (q === 'raw' || q === 'burnt') {
    g.combo = 0
    const loss = min(40,g.score)
    g.score -= loss
    g.left = max(0,g.left-2)
    if (!g.left) g.ended = true
    return { sound: 'miss', text: (q === 'raw' ? '没熟' : '煮老了') + (loss ? ' -' + loss + '分' : '') + ' -2秒', taken:true }
  }
  g.combo++
  g.bestCombo = max(g.combo, g.bestCombo)
  if (q === 'perfect') g.perfects++
  const points = Math.round(120 - 35 * error) + min(5,g.combo - 1) * 5
  g.score += points
  if (g.order[p.id]) g.order[p.id]--
  if (p.id === 'star') g.left += 4
  if (rating(g) === 3) g.ended = true
  const text = (q === 'perfect' ? '完美' : '不错') + ' +' + points + (p.id === 'star' ? '  +4秒' : '')
  return { sound:q, text, taken:true }
}
