import { drawFood } from './food.js'
import { painting } from './painting.js'

const { sin, cos, round, min, max, PI } = Math
const ink = '#311825'
let service

// Hit areas and painted positions share table coordinates, before the pot's camera shift.
export function tableLayout(h = 288) {
  const d = h - 288
  const middle = 148 + round(.32 * d)
  const near = 199 + round(.63 * d)
  const front = 252 + round(.9 * d)
  return {
    plates: [
      { x: 59, y: 100, rx: 35, ry: 18 },
      { x: 44, y: middle, rx: 36, ry: 19 },
      { x: 55, y: near, rx: 39, ry: 20 },
      { x: 90, y: front, rx: 42, ry: 22 },
      { x: 468, y: middle, rx: 36, ry: 19 },
      { x: 457, y: near, rx: 39, ry: 20 },
      { x: 422, y: front, rx: 42, ry: 22 },
    ],
    drink: { x: 454, y: 96, rx: 27, ry: 28 }
  }
}

function tile() {
  const canvas = document.createElement('canvas')
  canvas.width = 100
  canvas.height = 72
  const ctx = canvas.getContext('2d')
  ctx.translate(50, 36)
  ctx.imageSmoothingEnabled = false
  return ctx
}

// Glaze, shade, painted line, relief, reflection.
const china = ['#fff3d1', '#c6b293', '#254d76', '#477ca0', '#ffffee']
const jade = ['#d3efd0', '#87b5a4', '#215f60', '#47a192', '#efffe8']
const dark = ['#5e3138', '#351c2c', '#efaf48', '#bd672b', '#ffd373']
const bronze = ['#ffce81', '#ad552e', '#843620', '#c9552b', '#fff1a1']
const lotus = ['#fff0e5', '#d8b6a8', '#a74b56', '#b37062', '#fffbea']
const glazes = [china, dark, china, jade, jade, china, bronze, lotus, dark, dark, bronze, china, bronze, jade]

function plate(ctx, a, b, colors, style) {
  const { oval, r } = painting(ctx)
  const [body, shade, trim, detail, shine] = colors
  oval(1, 7, a + 3, b + 1, '#260f204d')
  oval(1, 7, a, b, '#220c1a88')
  oval(0, 6, a - 4, b - 1, ink)
  oval(0, 4, a, b, ink)
  oval(0, 4, a - 2, b - 1, '#87625e')
  oval(0, 2, a, b, shade)
  oval(0, 0, a + 1, b + 1, ink)
  oval(0, 0, a, b, body)
  oval(0, 0, a - 2, b - 1, trim)
  oval(0, 0, a - 3, b - 2, body)
  oval(0, 1, a - 7, b - 4, shade)
  oval(0, 2, a - 9, b - 5, body)
  for (let i = 0; i < 18; i++) {
    const angle = 2 * PI * i / 18
    const x = round((a - 5) * cos(angle)), y = round((b - 3) * sin(angle))
    if (style === 0) {
      r(x - 1, y, 3, 1, detail)
      r(x, y - 1, 1, 2, trim)
    } else if (style === 1) {
      r(x - 1, y, 2, 1, trim)
      r(x + 2, y, 1, 1, detail)
    } else if (i % 3 === 0) {
      oval(x, y, 2, 1, detail)
      r(x, y - 1, 1, 3, trim)
      r(x, y, 1, 1, shine)
    }
  }
  for (let i = 0; i < 8; i++) {
    const angle = 3.6 + i * .05
    r((a - 1) * cos(angle), b * sin(angle), 2, 1, shine)
  }
}

function garnish(ctx, x, y, side) {
  const { line, oval, r } = painting(ctx)
  for (let i = -1; i < 2; i++) {
    const u = x + (4 + i * 3) * side
    const v = y - 5 + i * 3
    oval(u, v, 5, 4, '#294427')
    oval(u - 1, v - 1, 4, 3, '#5c962a')
    oval(u - 2, v - 2, 2, 1, '#a7be33')
    line(x, y + 4, u + 2 * side, v - 1, '#cee454')
  }
  r(x, y - 4, 4, 3, '#af211b')
  r(x, y - 4, 3, 2, '#ff6e22')
}

// Lay down the bed and the back row once. The front portion can be picked up.
function serve(id, { rx, ry }, room, i) {
  const base = tile(), top = tile()
  plate(base, rx, ry, glazes[room], (room + i) % 3)
  const size = rx / 38
  const { oval } = painting(base)
  oval(1, 1, rx - 8, ry - 5, '#50232c65')
  if (!['mint', 'bok', 'cabbage', 'pickle'].includes(id)) {
    garnish(base, 16 * size, -5, 1)
    if (i % 2 === 0 || id === 'crab') garnish(base, -17 * size, -5, -1)
  }

  function put(x, y, angle, scale, last = false) {
    drawFood(last ? top : base, id, x * size, y * size, angle, scale * size)
  }
  if (id === 'crab') {
    put(0, -2, -.07, 1.26, true)
  } else if (id === 'beef' || id === 'lamb') {
    for (let j = -1; j <= 1; j++) put(17 * j, -9, -.2, .86)
    put(-10, 1, -.18, .94)
    put(10, 2, -.12, .95, true)
  } else if (['ball', 'meatball', 'tofu', 'dumpling'].includes(id)) {
    const scale = id === 'dumpling' ? .74 : .9
    for (let j = -1; j <= 1; j++) put(17 * j, -7, .22 * j, scale)
    put(-10, 3, -.27, scale + .05)
    put(10, 4, .14, scale + .05, true)
  } else if (['lotus', 'potato', 'egg', 'cake', 'fillet', 'cheese'].includes(id)) {
    for (let j = 0; j < 4; j++) put(-18 + j * 12, -6 + j * 2, .19 * j - .6, .88, j === 3)
  } else if (['bok', 'pickle', 'kimchi', 'mint', 'cabbage', 'enoki'].includes(id)) {
    put(-13, -4, -.8, .98)
    put(1, -6, -.25, 1.06)
    put(13, 1, .23, 1.05, true)
  } else if (['chicken', 'rib', 'spine', 'shreds', 'noodle', 'octopus'].includes(id)) {
    put(-12, -5, -.38, 1)
    put(12, 0, .2, 1.03, true)
  } else {
    put(-14, -6, -.27, .87)
    put(13, -5, .18, .89)
    put(0, 4, .02, .96, true)
  }
  return { base: base.canvas, top: top.canvas }
}

function mark(ctx, x, y, rx, ry, held) {
  const { oval, glow } = painting(ctx)
  glow(x, y, rx + 18, held ? '#ffc33ac9' : '#fff1a661')
  oval(x, y, rx + 4, ry + 3, held ? '#ffae19' : '#ffce57')
  oval(x, y - 1, rx + 3, ry + 2, '#fff6be')
}

export function drawTable(ctx, t, h, room, items, state) {
  const { plates, drink } = tableLayout(h)
  if (service?.items !== items || service.room !== room) {
    service = { room, items, dishes: items.map((id, i) => serve(id, plates[i], room, i)) }
  }
  for (const [i, { x, y, rx, ry }] of plates.entries()) {
    const held = state.held === i
    const over = state.hover === i
    const lift = held ? 3 : over ? 2 : 0
    if (lift) mark(ctx, x, y - lift, rx, ry, held)
    const { base, top } = service.dishes[i]
    ctx.drawImage(base, x - 50, y - 36 - lift)
    if (!held) ctx.drawImage(top, x - 50, y - 36 - lift * 2)
    if (state.active && state.needed?.[i] && !lift) {
      const { r } = painting(ctx)
      for (let j = 0; j < 14; j++) {
        const a = 1.12 + .42 * sin(2 * t + i) + j * .04
        r(x + rx * cos(a), y + ry * sin(a), 2, 2, j < 4 ? '#fffbe0' : '#ffca57')
      }
    }
  }
  drinkStation(ctx, drink, room, state, t)
}

function drinkStation(ctx, { x, y }, room, state, t) {
  const over = state.hover === 7
  const { oval, r } = painting(ctx)
  if (over) mark(ctx, x, y + 15, 27, 11, false)
  oval(x, y + 20, 28, 10, '#290f1c88')
  oval(x, y + 17, 27, 11, ink)
  oval(x, y + 16, 26, 10, '#ab592e')
  oval(x, y + 15, 26, 10, '#e9a34a')
  oval(x, y + 15, 23, 9, '#753422')
  oval(x, y + 15, 21, 8, '#ad642f')
  for (let j = -16; j <= 16; j += 4) r(x + j, y + 10, 1, 11, '#763c22')
  if (state.sip > 0 && state.sip < 1) return
  ctx.save()
  ctx.translate(x, y - (over ? 3 : 0))
  glass(ctx, room, state.full === false ? 0 : 1, t)
  ctx.restore()
}

// Plum juice, chilled coconut milk, butter tea and amber tea.
const plum = ['#510e24', '#86132a', '#c52729', '#ff7339']
const milk = ['#99552e', '#c59355', '#fff1bb', '#fff9ec']
const tea = ['#70251a', '#ae4e17', '#ee8d1b', '#ffd45e']

function glass(ctx, room, level, t) {
  const { r, line, oval } = painting(ctx)
  const cold = room !== 10 && room !== 11
  const drink = room === 4 || room === 10 ? milk : [0, 2, 7, 8].includes(room) ? plum : tea
  const water = 12 - round(23 * level)
  const radius = 12 + round(4 * level)
  // The thick glass heel and side facets stay visible as the level drops.
  oval(0, 14, 15, 7, ink)
  oval(0, 13, 14, 6, '#84acb0')
  oval(0, 14, 11, 4, '#e4edcf')
  for (let j = 13; j >= -14; j--) {
    const width = 15 + round((13 - j) / 8)
    r(-width, j, 2, 1, '#463036')
    r(width - 1, j, 2, 1, '#463036')
    r(1 - width, j, width * 2 - 1, 1, '#a1cfda73')
    r(3 - width, j, 3, 1, '#f5fceab0')
    r(width - 7, j, 4, 1, '#edeed879')
  }
  oval(0, -14, 19, 10, ink)
  oval(0, -14, 18, 9, '#edf9df')
  oval(0, -14, 16, 8, '#677071')
  oval(0, -12, 15, 7, '#96a899')
  if (level > 0) {
    for (let j = 12; j >= water; j--) {
      const width = 12 + round((12 - j) / 6)
      oval(0, j, width, 5, drink[0])
      oval(-1, j, width - 1, 4, drink[1])
      oval(-3, j, width - 4, 3, drink[2])
    }
    for (let j = water; j <= 13; j++) {
      const w = 12 + round((12 - j) / 6)
      r(-w + 1, j, w - 2, 1, drink[1])
      r(-w + 2, j, 5, 1, drink[2])
      r(w - 5, j, 3, 1, drink[1])
    }
    oval(0, water, radius, 7, drink[3])
    oval(0, water, radius - 1, 6, drink[1])
    oval(0, water + 1, radius - 3, 5, drink[2])
    r(-10, water - 3, 8, 1, drink[3])
    r(-5, water - 4, 4, 1, drink[3])
    if (cold) {
      for (const [x, dy] of [[-9,-2],[6,-3],[-2,3]]) {
        r(x - 3, water + dy - 2, 7, 5, '#ffefaea3')
        r(x - 3, water + dy - 2, 7, 2, '#fffcdf')
        r(x - 3, water + dy - 1, 2, 3, '#ffefdc')
      }
      for (let j = 0; j < 5; j++) {
        const v = 13 - (j * 7 + t * 10) % 18
        if (v > water + 4) r(j * 4 - 8, v, 1, 2, '#ffec978c')
      }
    } else {
      for (let i = 0; i < 3; i++) for (let j = 1; j < 18; j++) {
        const v = (j + 7 * t + i * 11) % 18
        r(-6 + i * 7 + 2 * sin(v * .34 + t + i), water - v, 2, 1, '#fff6cc38')
      }
    }
  }
  for (let i = -16; i <= 16; i++) {
    const y = -14 + 8 * Math.sqrt(1 - (i / 17) ** 2)
    r(i, y, 1, 1, '#d6fff28b')
  }
  line(-16, -11, -13, 11, '#fffee6', 2)
  line(-13, -6, -11, 2, '#fffcdd9a')
  line(15, -7, 13, 11, '#d7eeed', 2)
  r(-9, -5, 2, 9, '#fff7e789')
  r(-8, 6, 2, 4, '#fff3d16a')
  r(6, 11, 3, 2, '#ffead87f')
  r(-6, 17, 9, 2, '#fffde9')
  if (cold) {
    // A thin citrus wheel hooks over the back of the rim.
    oval(13, -17, 8, 8, '#694523')
    oval(13, -18, 7, 7, room === 4 ? '#87a52d' : '#ff9c21')
    oval(13, -18, 6, 6, '#fff8a7')
    oval(13, -18, 5, 5, room === 4 ? '#bdda44' : '#ffbd25')
    for (let i = 0; i < 6; i++) line(13, -18, 13 + 5 * cos(i * PI / 3), -18 + 5 * sin(i * PI / 3), '#fff8aa')
  }
}

let grip
export function drawSip(ctx, t, h, region, dish, sip) {
  if (!(sip > 0 && sip < 1)) return
  const { drink } = tableLayout(h)
  const room = region === 9 && dish ? 11 + dish : region
  const phase = min(1, sip / .4, (1 - sip) / .35)
  const reach = phase * phase * (3 - 2 * phase)
  const tilt = sin(PI * min(1, max(0, (sip - .28) / .47)))
  const x = drink.x - 328 * reach + 40 * sin(PI * reach)
  const y = drink.y + (h - 141) * reach + 53 * sin(PI * reach)
  const scale = 1 + .7 * reach
  grip ??= tile()
  grip.clearRect(-50, -36, 100, 72)
  const { oval, r, line } = painting(grip)
  const skin = '#f29d61', shadow = '#ab4e36', light = '#ffd78f'
  const hold = min(1, sip * 12, (1 - sip) * 12)
  grip.globalAlpha = hold
  // Left palm behind the glass, cuff below. Four curled fingers wrap the far edge.
  oval(-11, 6, 21, 16, ink)
  oval(-11, 6, 19, 15, shadow)
  oval(-15, 2, 16, 12, skin)
  line(-31, 12, -14, 26, ink, 4)
  line(-30, 13, -14, 26, '#ffba38', 2)
  grip.globalAlpha = 1
  glass(grip, room, min(1, max(0, (.65 - sip) / .29)), t)
  grip.globalAlpha = hold
  for (let i = 0; i < 4; i++) {
    const u = 16 - i, v = -6 + i * 6
    oval(u, v, 6, 4, ink)
    oval(u, v, 5, 3, shadow)
    oval(u, v - 1, 5, 2, skin)
    r(u - 3, v - 2, 4, 2, light)
  }
  for (const [color, width] of [[ink, 7], [shadow, 6], [skin, 5]]) {
    for (let i = 0; i <= 13; i++) oval(-24 + i, 1 - round(i * .4), width, width - 1, color)
  }
  oval(-11, -5, 3, 2, light)
  grip.globalAlpha = 1
  // Keep the cuff joined to the wrist as the glass tips toward the viewer.
  ctx.save()
  ctx.globalAlpha = hold
  const wristX = x + (-23 * cos(.49 * tilt) + 18 * sin(.49 * tilt)) * scale
  const wristY = y + (18 * cos(.49 * tilt) + 23 * sin(.49 * tilt)) * scale
  const sleeve = painting(ctx)
  for (let j = 0; j < h - wristY + 6; j++) {
    const u = wristX - j * .67
    const w = round(min(17 * scale, 10 * scale + j * .22))
    sleeve.r(u - w - 2, wristY + j, 2 * w + 4, 1, ink)
    sleeve.r(u - w, wristY + j, 2 * w, 1, '#80192a')
    sleeve.r(u - w, wristY + j, w + 5, 1, '#c52d22')
    sleeve.r(u - w + 1, wristY + j, 3, 1, '#f05b25')
  }
  ctx.globalAlpha = 1
  ctx.translate(round(x), round(y))
  ctx.rotate(-.49 * tilt)
  ctx.scale(scale, scale)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(grip.canvas, -50, -36)
  ctx.restore()
}
