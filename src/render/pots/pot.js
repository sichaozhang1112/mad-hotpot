import { dividerX } from '../../game/game.js'
import * as south from './south-pots.js'
import * as final from './final-pots.js'

const tau = Math.PI * 2
const { sin, cos, round, sqrt, abs } = Math
const ink = '#2d1120'
const brass = ['#6d2521', '#9b3a23', '#cc5928', '#f38c39', '#ffbf52', '#fff296']
const steel = ['#293144', '#394763', '#5e7590', '#8facc2', '#cedae1', '#fffee2']
const gold = ['#802b1f', '#b7561a', '#e3861c', '#ffba20', '#ffe064', '#ffffab']
const copper = ['#64251b', '#a43818', '#df6525', '#f99344', '#ffce72', '#fff3b5']
const hammered = ['#562019', '#912f18', '#bd4a22', '#e67538', '#ffb871', '#ffebbb']
const sand = ['#4b241d', '#723824', '#a65231', '#c87748', '#e1a36b', '#ffe2ac']
const pewter = ['#434055', '#65616c', '#8d8a8c', '#b3b0a9', '#dddcd2', '#fffde8']
const bronze = ['#422124', '#56292a', '#7b4028', '#ad663c', '#e8a261', '#ffe295']
const blue = ['#142139', '#163059', '#12488a', '#1b70a9', '#3ac5d6', '#b6fbfc']
const porcelain = ['#795d56', '#b1876b', '#dfb77d', '#f4dca3', '#fff2c4', '#ffffe9']
const black = ['#201722', '#2f2229', '#4e3536', '#765246', '#ad7c61', '#ebc497']
const soup = {
  spicy: ['#8e1422', '#bd1816', '#df2f13', '#ff6115', '#ffac24', '#ffefa7'],
  sea: ['#b67736', '#dda856', '#f7d282', '#ffe69c', '#fff2c0', '#ffffed'],
  clear: ['#8e5626', '#ca862b', '#e7ae49', '#ffd36c', '#ffe899', '#fff8ce'],
  tomato: ['#b02820', '#db4020', '#f56622', '#ff962e', '#ffc958', '#ffef9e'],
  jade: ['#773d1f', '#a75f24', '#cd8636', '#eaa94c', '#ffce72', '#fff1ab'],
  galaxy: ['#a23c13', '#d96314', '#ed8d1c', '#ffb638', '#ffe383', '#fffbe0'],
  ice: ['#b79465', '#dfc589', '#f8edcf', '#fffbdf', '#ebc378', '#ffffff'],
  lava: ['#73151c', '#9f1911', '#c82b0c', '#fa5113', '#ff9022', '#ffe590'],
  sun: ['#b45b1d', '#d28b29', '#eab54d', '#ffda77', '#ffea9c', '#fffbc8'],
  beijing: ['#ab7440', '#d7ac61', '#f1d28d', '#ffe8ad', '#fff2cf', '#fffdee'],
  clay: ['#611c24', '#9d241b', '#bd341c', '#ed5d22', '#ff8c34', '#ffdc88'],
  mushroom: ['#45222a', '#653125', '#895033', '#af6031', '#ed9b42', '#ffe79b'],
  milk: ['#bc8d65', '#e3ca95', '#f3e4bc', '#fff4cd', '#ffe090', '#ffffff'],
  curry: ['#8c3e18', '#be5d11', '#eb8220', '#fbb337', '#ffd45b', '#fff5ca'],
  sour: ['#8f1e13', '#c83713', '#ea501f', '#f78132', '#ffb241', '#ffdd84'],
  ribs: ['#99562b', '#ba804b', '#d6a86c', '#edc589', '#ffdfa5', '#fff1c4'],
  spine: ['#591511', '#852310', '#a33312', '#cc5917', '#f89026', '#ffca65'],
  petals: ['#b76b21', '#dc9c35', '#f3c855', '#ffdd72', '#ffeb9d', '#ffffd6'],
  congee: ['#bf9972', '#e8d5ab', '#fcf4de', '#fffdf0', '#e5c287', '#ffffff'],
  coconut: ['#bf9654', '#e5be77', '#f7dfaa', '#fff0c6', '#fffbda', '#ffffff'],
  lees: ['#96381b', '#c95229', '#e46f2e', '#ff9545', '#ffc376', '#fff6ba'],
  river: ['#ab632a', '#dc9141', '#edb95e', '#ffdc8c', '#ffeaab', '#fffcd4'],
  cake: ['#9f7135', '#ca9d58', '#edd194', '#ffeaaf', '#fff1bf', '#fffbea'],
  chicken: ['#914419', '#bf6526', '#d68938', '#f7ab3f', '#ffd571', '#fff1aa'],
  ox: ['#6b1615', '#9e2c10', '#bd4214', '#dd6810', '#ff9724', '#ffd573'],
  pickle: ['#966a22', '#c2a14c', '#d8c675', '#f5e391', '#fff8b6', '#fffed9'],
  ula: ['#96542a', '#bf7e32', '#e5a057', '#f8c67e', '#ffda95', '#fff9c8'],
  kimchi: ['#a22a15', '#d54115', '#ef5b28', '#ff8a39', '#ffb55b', '#ffed9b'],
  butter: ['#720f17', '#9c1510', '#bf210f', '#e74011', '#fc841c', '#ffe48d'],
  grid: ['#7a1212', '#ad2411', '#ce2c10', '#ef5910', '#ff9722', '#ffda72'],
  sukiyaki: ['#451813', '#612114', '#7c391a', '#a5591f', '#d18338', '#ffda92'],
  army: ['#801218', '#af2721', '#d83718', '#ff6723', '#ffb639', '#ffeaa0'],
  qinghai: ['#784429', '#a46e33', '#c7924c', '#e9b466', '#ffd68b', '#fff5bd'],
  yak: ['#522014', '#7b351a', '#9e5022', '#c5792d', '#f0ac4f', '#ffe799']
}

// Dishes that share the same game rules still have different broths and aromatics.
const localStock = {
  4: 'ribs', 7: 'spine', 8: 'petals', 10: 'congee', 12: 'coconut', 13: 'lees',
  17: 'river', 18: 'cake', 19: 'chicken', 20: 'ox', 21: 'pickle', 22: 'ula', 23: 'kimchi',
  24: 'butter', 25: 'fishDual', 27: 'sukiyaki', 28: 'army', 30: 'qinghai', 31: 'yak'
}

function rect(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(round(x), round(y), w, h)
}

function arc(x, radius, height) {
  return round(height * sqrt(Math.max(0, 1 - (x / radius) ** 2)))
}

function oval(c, x, y, w, h, color) {
  c.fillStyle = color
  for (let i = -h; i <= h; i++) {
    const r = arc(i, h + 0.45, w)
    c.fillRect(round(x) - r, round(y) + i, r * 2 + 1, 1)
  }
}

function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  return canvas.getContext('2d')
}

function stove(c, kind, index) {
  if (kind === 'beijing') {
    oval(c, 256, 213, 121, 38, '#26081c55')
    oval(c, 256, 217, 90, 34, '#26081c99')
    oval(c, 256, 219, 69, 29, ink)
    oval(c, 256, 219, 67, 26, copper[1])
    oval(c, 256, 216, 67, 26, copper[3])
    oval(c, 256, 216, 63, 25, copper[5])
    oval(c, 256, 215, 61, 24, copper[0])
    for (let x = -56; x <= 56; x++) {
      const y = 214 + arc(x, 56, 24)
      rect(c, 256 + x, y - 26, 1, 27, copper[1 + glint(x * 2)])
    }
    for (let i = -3; i <= 3; i++) {
      const x = 256 + 14 * i
      const y = 207 + arc(i * 14, 56, 24)
      oval(c, x, y, 4, 3, ink)
      rect(c, x - 3, y, 7, 2, '#a72b13')
      rect(c, x - 2, y + 1, 5, 1, '#ff8922')
    }
    return
  }
  oval(c, 256, 204, 143, 48, '#26081c55')
  oval(c, 256, 207, 121, 43, '#26081c88')
  oval(c, 256, 208, 106, 40, '#26081ca0')
  if (index === 9 || index === 10 || index === 1) {
    const r = index === 9 ? 126 : 110
    oval(c, 256, 187, r + 2, 59, ink)
    oval(c, 256, 185, r, 58, steel[1])
    oval(c, 256, 183, r, 58, steel[3])
    oval(c, 256, 182, r - 2, 57, black[0])
    oval(c, 256, 181, r - 6, 55, black[2])
    oval(c, 256, 181, r - 8, 54, ink)
    return
  }
  oval(c, 256, 202, 92, 46, ink)
  oval(c, 256, 200, 90, 45, '#612231')
  oval(c, 256, 199, 89, 43, '#b5452a')
  oval(c, 256, 197, 89, 44, '#461421')
  oval(c, 256, 195, 86, 44, '#230e18')
}

function flames(c, t) {
  for (let i = -71; i <= 71; i++) {
    const x = 256 + i
    const y = 195 + arc(i, 86, 44)
    if (abs(i) % 20 >= 9 && abs(i) % 20 <= 12) {
      rect(c, x, y - 10, 1, 11, '#511324')
      rect(c, x, y, 1, 2, '#96281e')
      continue
    }
    const height = round(5 + sin(i * .53 + t * 4) * 2 + sin(i * 1.4 - t * 11) + sin(i * .3 + t * 9) * 2)
    rect(c, x, y - 11, 1, 12, '#942124')
    rect(c, x, y - height - 2, 1, height + 3, '#fa4017')
    rect(c, x, y - height, 1, height + 1, '#ff9219')
    rect(c, x, y - height * .7, 1, round(height * .7) + 1, '#ffd934')
    if (height > 3) rect(c, x, y - height * .3, 1, round(height * .3) + 1, '#fff385')
  }
}

// Hard bands of reflected light along a turned copper surface.
function glint(x) {
  const a = abs(x)
  if (a > 126) return -1
  if (a > 116) return 2
  if (a > 100) return 0
  if (a > 92) return -1
  if (a > 67) return 0
  if (a > 61) return 2
  if (a > 44) return 3
  if (a > 37) return 1
  if (a > 20) return 0
  return x > -12 && x < 8 ? 1 : 0
}

// Each point in a vessel's profile is [radius, front edge height, material shade].
// Stack circular cross sections from the foot to the rim, including overhangs.
function turn(c, m, profile, gloss = 1) {
  let [r0, y0] = profile[0]
  for (const [r1, y1, tone] of profile.slice(1)) {
    const steps = Math.max(abs(r1 - r0), abs(y1 - y0), 1)
    for (let i = 1; i <= steps; i++) {
      const r = round(r0 + (r1 - r0) * i / steps)
      const h = round(r * .57)
      const y = round(y0 + (y1 - y0) * i / steps) - h
      for (let x = -r; x <= r; x++) {
        const shift = round(gloss * glint(130 * x / r))
        const shade = Math.max(0, Math.min(5, tone + shift))
        const color = abs(x) > r - 2 ? ink : typeof tone === 'string' ? tone : m[shade]
        rect(c, 256 + x, y, 1, arc(x, r, h) + 1, color)
      }
    }
    r0 = r1
    y0 = y1
  }
}

function bead(c, x, y, r, m) {
  oval(c, x, y, r, r, m[0])
  oval(c, x, y - 1, r - 1, r - 1, m[3])
  rect(c, x - 1, y - r, 2, 2, m[5])
}

function band(c, r, front, h, color) {
  const ry = round(r * .57)
  for (let x = -r; x <= r; x++) {
    const y = arc(x, r, ry)
    const step = arc(Math.max(0, abs(x) - 1), r, ry) - y
    rect(c, 256 + x, front - ry + y, 1, Math.max(step, h), color)
  }
}

function edge(c, m, r, depth, gloss = 1) {
  const h = round(r * .57)
  oval(c, 256, 127, r, h + 1, ink)
  oval(c, 256, 127, r - 2, h, m[3])
  oval(c, 256, 127, r - 4, h - 1, m[4])
  oval(c, 256, 127, 126, 73, m[5])
  oval(c, 256, 128, 125, 72, m[1])
  oval(c, 256, 130, 124, 72, m[0])
  band(c, r, 129 + h, depth, ink)
  band(c, r - 2, 128 + h, depth - 1, m[1])
  for (let x = -r + 2; x <= r - 2; x++) {
    const y = 128 + arc(x, r, h)
    const inner = Math.min(y - 2, 131 + arc(x, 125, 71))
    const shift = round(gloss * glint(x * 130 / r))
    rect(c, 256 + x, inner, 1, y - inner + 1, m[Math.min(5, 2 + shift)])
    rect(c, 256 + x, inner, 1, y - inner - 1, m[Math.min(5, 3 + shift)])
    rect(c, 256 + x, inner - 1, 1, 1, m[5])
  }
}

function mirrored(c, draw) {
  draw(c)
  c.save()
  c.translate(512, 0)
  c.scale(-1, 1)
  draw(c)
  c.restore()
}

// A wire bail, or a drop ring suspended from a boss.
function loop(c, x, y, w, h, thick, m) {
  const ctx = layer()
  oval(ctx, x, y + 2, w + 2, h + 2, ink)
  oval(ctx, x, y, w + 1, h + 1, ink)
  oval(ctx, x, y + 1, w, h + 1, m[1])
  oval(ctx, x, y, w, h, m[3])
  oval(ctx, x, y - 1, w - 1, h - 1, m[4])
  oval(ctx, x, y, w - thick + 1, h - thick + 1, m[1])
  oval(ctx, x, y, w - thick, h - thick, ink)
  ctx.globalCompositeOperation = 'destination-out'
  oval(ctx, x, y + 1, w - thick - 1, h - thick - 2, ink)
  c.drawImage(ctx.canvas, 0, 0)
  rect(c, x - 4, y - h, 7, 2, m[5])
  rect(c, x - w + 1, y - 4, 2, 7, m[5])
  rect(c, x - 2, y + h - 2, 6, 1, m[5])
}

function tab(c, y, reach, h, m) {
  for (let i = -h; i <= h; i++) {
    const x = 125 - reach + round((i / h) ** 4 * 8)
    rect(c, x, y + i, 128 - x, 10, ink)
    if (abs(i) > h - 2) continue
    rect(c, x + 2, y + i, 124 - x, 8, m[1])
    rect(c, x + 2, y + i, 124 - x, 4, m[2])
    rect(c, x + 4, y + i, 119 - x, 2, m[3])
    rect(c, x + 4, y + i, 2, 2, m[4])
  }
}

function firedClay(c, r, front, count, light, dark) {
  const h = round(r * .57)
  for (let i = 0; i < count; i++) {
    const x = round(r * .94 * sin(i * 34.7))
    const y = round(front - h + arc(x, r, h) + 5 * sin(i * 11.7))
    rect(c, x + 256, y, i % 2 + 1, 1, i % 3 ? dark : light)
  }
}

// Chengdu red oil. A shallow copper pan with rivets and oversized loop ears.
function spicy(c, rim) {
  turn(c, brass, [[89, 231], [99, 230, ink], [105, 226, 1], [108, 225, 3],
    [115, 222, 1], [125, 216, 1], [130, 208, 0], [130, 200, 1]])
  for (let i = -4; i <= 4; i++) {
    const x = round(120 * sin(i * .25))
    bead(c, 256 + x, 151 + arc(x, 124, 67), 3, brass)
  }
  edge(c, brass, 133, 5)
  mirrored(rim, c => {
    c.save()
    c.beginPath()
    c.rect(96, 106, 29, 53)
    c.clip()
    loop(c, 122, 132, 22, 17, 6, brass)
    c.restore()
    rect(c, 120, 111, 12, 47, ink)
    rect(c, 122, 113, 9, 42, brass[2])
    rect(c, 123, 113, 5, 42, brass[4])
    rect(c, 123, 115, 2, 37, brass[5])
    for (const y of [115, 150]) {
      rect(c, 118, y - 4, 15, 10, ink)
      rect(c, 119, y - 3, 13, 6, brass[2])
      rect(c, 119, y - 3, 13, 2, brass[4])
      bead(c, 126, y, 3, gold)
    }
  })
}

// Pressed brass with flat strap handles and a stepped, tinned inner lip.
function tomatoPot(c, rim) {
  turn(c, gold, [[103, 229], [111, 227, ink], [118, 225, 1],
    [120, 223, 4], [121, 221, 2], [123, 219, 3], [126, 216, 1],
    [128, 214, 3], [130, 211, 1], [135, 208, 4], [135, 204, 0]])
  edge(c, gold, 136, 3)
  oval(c, 256, 129, 127, 72, pewter[4])
  oval(c, 256, 130, 125, 72, pewter[1])
  mirrored(rim, c => {
    for (const y of [111, 139]) {
      rect(c, 103, y, 24, 15, ink)
      rect(c, 104, y + 1, 22, 11, gold[1])
      rect(c, 104, y + 1, 21, 7, gold[3])
      rect(c, 106, y + 2, 20, 2, gold[5])
      bead(c, 123, y + 4, 3, gold)
    }
    rect(c, 100, 112, 12, 40, ink)
    rect(c, 102, 113, 8, 37, '#712324')
    rect(c, 102, 113, 6, 34, '#bc3528')
    rect(c, 103, 114, 2, 32, '#fa7d4a')
    for (const y of [115, 118, 141, 144]) rect(c, 102, y, 8, 2, gold[4])
  })
}

// Polished stainless steel with a welded S divider and wire bails.
function divided(c, rim) {
  turn(c, steel, [[107, 235], [121, 232, ink], [126, 229, 0], [128, 227, 2],
    [128, 225, 3], [128, 222, 1], [129, 211, 2], [129, 208, 0], [129, 204, 1]])
  edge(c, steel, 130, 4)
  mirrored(rim, c => {
    loop(c, 117, 128, 16, 22, 3, steel)
    rect(c, 124, 110, 8, 40, steel[1])
    rect(c, 125, 111, 4, 39, steel[4])
    for (const y of [110, 146]) {
      rect(c, 118, y - 3, 13, 7, ink)
      rect(c, 119, y - 2, 11, 4, steel[3])
      rect(c, 120, y - 2, 9, 1, steel[5])
    }
  })
}

// Yunnan mushroom pot. Hammer marks follow the curved wall of a deep red copper bowl.
function mushroom(c, rim) {
  turn(c, hammered, [[77, 233], [91, 231, ink], [107, 227, 1], [116, 223, 2],
    [126, 216, 2], [130, 207, 1], [130, 200, 0]], .4)
  for (let i = -15; i <= 15; i++) {
    for (let j = 0; j < 3; j++) {
      const a = i * .069 + (j % 2) * .036
      const x = 256 + round((126 - j * 5) * sin(a))
      const y = round(141 + j * 8 + (70 - j * 2) * cos(a))
      const w = round(3 * cos(a))
      oval(c, x, y, w, 2, hammered[i % 3 ? 1 : 2])
      rect(c, x - w, y + 1, w + 1, 1, hammered[i % 2 ? 3 : 4])
    }
  }
  edge(c, hammered, 134, 4)
  mirrored(rim, c => {
    loop(c, 118, 115, 15, 12, 4, bronze)
    loop(c, 118, 149, 15, 12, 4, bronze)
    rect(c, 99, 110, 14, 44, ink)
    rect(c, 101, 111, 10, 39, bronze[2])
    for (let i = 0; i < 16; i++) {
      rect(c, 101, 112 + i * 2, 9, 1, sand[4])
      rect(c, 102, 113 + i * 2, 6, 1, sand[3])
    }
    for (const y of [111, 145]) rect(c, 101, y, 10, 4, bronze[1])
  })
}

// Lijiang ribs in thick, partly glazed earthenware.
function ribs(c, rim) {
  turn(c, sand, [[95, 238], [105, 237, ink], [117, 233, 2], [127, 226, 3],
    [134, 215, 1], [134, 208, 0], [132, 203, 2]], .25)
  firedClay(c, 129, 222, 230, sand[4], sand[1])
  band(c, 127, 226, 2, sand[0])
  band(c, 125, 229, 1, sand[4])
  edge(c, bronze, 138, 7, .3)
  band(c, 135, 209, 2, sand[3])
  mirrored(rim, c => {
    tab(c, 129, 28, 20, sand)
    oval(c, 112, 127, 7, 14, sand[2])
    oval(c, 113, 127, 6, 12, sand[1])
    oval(c, 114, 126, 5, 10, bronze[0])
    rect(c, 108, 142, 6, 1, sand[5])
  })
}

// Kaili sour fish is served in a wide flared basin.
function sourFish(c, rim) {
  turn(c, pewter, [[75, 227], [91, 225, ink], [96, 222, 0],
    [100, 221, 4], [110, 217, 1], [125, 210, 3], [128, 206, 0]])
  edge(c, pewter, 141, 4, .6)
  band(c, 136, 206, 1, pewter[1])
  band(c, 132, 205, 1, pewter[5])
  mirrored(rim, c => {
    // Two curled lugs sit just below the flared edge.
    loop(c, 117, 141, 13, 12, 4, pewter)
    bead(c, 126, 136, 5, pewter)
    bead(c, 126, 148, 4, pewter)
  })
}

// Old Beijing shuanrou. The bowl curves down to a narrow charcoal pedestal.
function shuanrou(c, rim) {
  turn(c, copper, [[56, 224], [65, 223, ink], [79, 222, 0], [94, 221, 3],
    [105, 219, 1], [115, 215, 2], [125, 208, 1], [129, 203, 3]])
  band(c, 119, 212, 1, copper[0])
  for (let i = -6; i <= 6; i++) {
    const x = round(111 * sin(i * .16))
    const y = 149 + arc(x, 114, 66)
    for (let j = -6; j <= 6; j++) {
      const h = 2 - round(cos(j * .53) * 1.8)
      rect(c, 256 + x + j, y - h, 1, 1, copper[4])
      rect(c, 256 + x + j, y - h + 1, 1, 1, copper[0])
    }
    rect(c, 255 + x, y + 2, 3, 1, copper[4])
  }
  edge(c, copper, 132, 4)
  oval(c, 256, 129, 126, 73, pewter[3])
  oval(c, 256, 130, 125, 72, pewter[1])
  mirrored(rim, c => {
    oval(c, 127, 130, 10, 12, ink)
    oval(c, 127, 130, 8, 10, bronze[3])
    loop(c, 121, 149, 14, 19, 4, gold)
    oval(c, 126, 132, 6, 8, copper[0])
    bead(c, 126, 131, 6, gold)
  })
}

// A tall stockpot for bone-in lamb. The lifting handles attach to the sides.
function lamb(c, rim) {
  turn(c, bronze, [[109, 240], [122, 238, ink], [126, 234, 1], [127, 230, 3],
    [127, 228, 0], [128, 214, 1], [129, 210, 3], [129, 207, 0], [129, 201, 2]], .67)
  for (let i = -7; i <= 7; i++) {
    const x = round(119 * sin(i * .19))
    const y = 152 + arc(x, 126, 69)
    bead(c, 256 + x, y, 2, hammered)
    for (const side of [-1, 1]) {
      rect(c, 256 + x + 4 * side, y - 3, 1, 7, bronze[0])
      rect(c, 257 + x + 4 * side, y - 3, 1, 7, bronze[3])
    }
  }
  edge(c, hammered, 132, 5)
  mirrored(rim, c => {
    loop(c, 115, 126, 14, 26, 5, black)
    for (const y of [107, 146]) {
      oval(c, 126, y, 8, 10, ink)
      oval(c, 126, y, 6, 8, bronze[3])
      rect(c, 113, y - 6, 13, 10, bronze[0])
      rect(c, 113, y - 5, 13, 5, hammered[2])
      rect(c, 114, y - 5, 12, 2, hammered[4])
      bead(c, 126, y, 4, gold)
    }
  })
}

function flower(c, x, y, color) {
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    oval(c, x + 5 * cos(a), y + 4 * sin(a), 2, 1, color)
  }
  oval(c, x, y, 3, 2, '#c44a23')
  oval(c, x, y, 2, 1, '#ffdd5c')
}

// Gilt ears, colored rosettes and a ring foot inspired by Qing cloisonné warm pots.
function chrysanthemum(c, rim) {
  turn(c, blue, [[85, 241], [96, 239, ink], [96, 237, gold[3]], [96, 235, 1],
    [95, 232, gold[4]], [105, 231, 0], [122, 226, 2],
    [130, 216, 2], [129, 207, 0], [127, 203, 2]], .25)
  band(c, 126, 223, 1, gold[3])
  for (let i = -6; i <= 6; i++) {
    const x = round(115 * sin(i * .2))
    const y = 147 + arc(x, 122, 69)
    flower(c, 256 + x, y, ['#ffd558', '#fff7d2', '#ff806b'][(i + 6) % 3])
    oval(c, 265 + x, y - 2, 2, 1, '#68d495')
    oval(c, 264 + x, y + 1, 2, 1, '#a3e9bd')
  }
  edge(c, gold, 135, 5)
  mirrored(rim, c => {
    loop(c, 116, 128, 15, 17, 4, gold)
    for (const y of [108, 149]) {
      loop(c, 116, y, 11, 9, 3, gold)
      oval(c, 124, y, 9, 8, gold[1])
      oval(c, 124, y, 7, 6, blue[2])
      flower(c, 124, y, '#ffcf61')
    }
    bead(c, 101, 128, 4, gold)
  })
}

// A polished beef hotpot with a broad rolled flange set into the tabletop burner.
function beef(c, rim) {
  turn(c, steel, [[94, 228], [104, 226, ink], [114, 224, 1], [118, 222, 3],
    [123, 216, 1], [124, 214, 4], [126, 211, 1], [127, 206, 3]])
  edge(c, steel, 141, 3)
  for (const [r, f, shade] of [[137, 206, 1], [136, 205, 5], [130, 203, 2]]) {
    band(c, r, f, 1, steel[shade])
  }
  // No ears on the recessed bowl, just the turned outer bead.
  band(rim, 140, 209, 1, steel[1])
  band(rim, 140, 208, 1, steel[4])
}

// Wide pale-glazed congee pot with short ceramic tabs and cobalt brushwork.
function congee(c, rim) {
  turn(c, porcelain, [[90, 235], [106, 234, ink], [115, 232, 1], [128, 223, 3],
    [132, 215, 4], [130, 204, 2]], .25)
  band(c, 126, 225, 2, blue[2])
  for (let i = -9; i <= 9; i++) {
    const x = round(115 * sin(i * .136))
    const y = 151 + arc(x, 127, 68)
    for (let j = -4; j <= 4; j++) {
      rect(c, 256 + x + j, y + 2 * sin(j * .75), 1, 2, blue[2])
      rect(c, 256 + x + j, y + 3 + 2 * sin(j * .75), 1, 1, blue[3])
    }
  }
  edge(c, porcelain, 136, 6, .33)
  band(c, 134, 207, 2, blue[3])
  mirrored(rim, c => {
    tab(c, 129, 26, 17, porcelain)
    rect(c, 105, 116, 2, 25, blue[3])
    for (const y of [120, 128, 136]) {
      oval(c, 114, y, 4, 3, blue[2])
      oval(c, 114, y, 2, 1, blue[4])
    }
  })
}

// Deep black glazed Cantonese clay casserole. The rolled collar is inset
// into the rounded shoulders, leaving a band of fired clay at the foot.
function pepperChicken(c, rim) {
  turn(c, black, [[104, 241], [115, 240, ink], [121, 237, sand[3]], [130, 231, sand[1]],
    [137, 222, 1], [139, 214, 2], [136, 209, 1], [132, 205, 0]], .4)
  firedClay(c, 130, 230, 180, sand[3], sand[1])
  band(c, 136, 219, 2, black[0])
  edge(c, black, 134, 9, .25)
  band(c, 132, 205, 2, black[3])
  mirrored(rim, c => {
    oval(c, 117, 140, 17, 25, ink)
    oval(c, 116, 136, 15, 23, black[1])
    oval(c, 115, 131, 14, 20, black[2])
    oval(c, 114, 129, 11, 17, black[3])
    oval(c, 115, 131, 10, 16, black[2])
    oval(c, 116, 131, 7, 13, black[1])
    oval(c, 116, 132, 5, 10, ink)
    rect(c, 106, 119, 3, 3, black[4])
    rect(c, 104, 124, 1, 10, black[4])
  })
}

const renderers = [
  spicy, tomatoPot, divided, mushroom, ribs, sourFish, shuanrou, lamb, chrysanthemum,
  beef, congee, pepperChicken
]

function seasoning(kind, x, y) {
  if (kind === 'dual') return x < dividerX(y) ? 'spicy' : 'milk'
  if (kind === 'fishDual') return x < dividerX(y) ? 'butter' : 'river'
  return kind
}

function broth(kind, x, y) {
  return soup[seasoning(kind, x, y)]
}

export function brothColor(kind, x, y, index) {
  return broth(localStock[index] ?? kind, x, y)[2]
}

function currents(c, kind, random) {
  if (kind === 'galaxy') {
    // Pearly shellfish stock swirls into the saffron oil.
    for (const [width, color] of [[10, '#ffb034'], [6, '#ffd574'], [3, '#fff0b8']]) {
      for (let i = 0; i < 720; i++) {
        const s = i / 720
        const a = s * 9.8 + .6
        const x = 256 + 116 * s * cos(a)
        const y = 131 + 66 * s * sin(a)
        const w = round((width + sin(a * 3)) * (1 - s * s) + random())
        if (w > 0) oval(c, x, y, w, round(w * .57), color)
      }
    }
    for (let i = 0; i < 150; i++) {
      const s = random()
      const a = s * 9.8 + .6
      const x = 256 + (113 * s + random() * 14 - 7) * cos(a)
      const y = 131 + (64 * s + random() * 8 - 4) * sin(a)
      rect(c, x, y, 2, 1, i % 3 ? '#fffad2' : '#d3842b')
      if (i % 3 === 0) rect(c, x, y - 1, 2, 1, '#fff6ae')
    }
  }
  if (kind === 'ice') {
    // Cool sky reflections at the edge of a creamy white broth.
    for (let i = 0; i < 50; i++) {
      const a = i * 2.4
      const r = .72 + random() * .21
      const x = 256 + 114 * r * cos(a)
      const y = 131 + 65 * r * sin(a)
      const w = round(2 + random() * 8)
      rect(c, x, y, w, 2, '#c9e1df')
      rect(c, x - 1, y, w - 1, 1, '#ffffff')
    }
  }
  if (kind === 'lava') {
    for (let i = 0; i < 14; i++) {
      let x = 256 + cos(i * 2.4) * 102 * sqrt(i / 14)
      let y = 131 + sin(i * 2.4) * 57 * sqrt(i / 14)
      for (let j = 0; j < 35; j++) {
        const a = i * 3.6 + cos(Math.floor(j / 7) * 2.6) * .95 + random() * .35
        x += cos(a) * 2
        y += sin(a)
        if (((x - 256) / 119) ** 2 + ((y - 131) / 66) ** 2 > 1) break
        rect(c, x - 1, y - 1, 5, 4, '#f65513')
        rect(c, x, y, 2, 2, '#ff931e')
        if (j % 8 === 0) rect(c, x - 1, y, 2, 1, '#fffaba')
      }
    }
  }
  if (kind === 'petals' || kind === 'river') {
    for (let i = 0; i < 48; i++) {
      const a = i * 2.4
      const r = sqrt(random())
      const x = 256 + 116 * r * cos(a)
      const y = 131 + 65 * r * sin(a)
      oval(c, x, y, 3, 1, '#fffad5')
      rect(c, x + 2, y - 1, 3, 1, '#fffef3')
    }
  }
}

function surface(kind, index) {
  const c = layer()
  let state = 73 + index * 131
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const palette = broth(kind, 170, 131)
  for (let i = 0; i < 3; i++) {
    oval(c, 256, 131, 124 - i * 2, 71 - i * 2, palette[i])
  }
  if (kind === 'dual' || kind === 'fishDual') {
    const other = broth(kind, 360, 131)
    for (let i = -71; i <= 71; i++) {
      const y = i + 131
      const x = dividerX(y)
      const width = 257 + arc(i, 71.45, 124) - x
      for (let j = 0; j < 3; j++) rect(c, x, y, width - j * 3, 1, other[j])
    }
  }
  // Pooled chili oil. The darker patches and thin highlights break up the surface.
  const patches = ['galaxy', 'ice', 'beijing', 'congee', 'coconut'].includes(kind) ? 55 : 165
  for (let i = 0; i < patches; i++) {
    const angle = random() * tau
    const r = sqrt(random())
    const x = round(256 + 111 * r * cos(angle))
    const y = round(131 + 63 * r * sin(angle))
    const p = broth(kind, x, y)
    const w = round(3 + random() * 9)
    const h = round(1 + random() * 3)
    const color = random() < .45 ? 1 : 3
    oval(c, x, y, w, h, p[color])
    oval(c, x + (i % 2 ? -3 : 3), y + (i % 3 ? 1 : -1), w - 2, h, p[2])
    if (i % 3 === 0) rect(c, x + 1, y - h, round(1 + random() * 4), 1, p[4])
  }
  currents(c, kind, random)
  for (let i = 0; i < 315; i++) {
    const angle = random() * tau
    const r = sqrt(random())
    const x = 256 + 119 * r * cos(angle)
    const y = 131 + 68 * r * sin(angle)
    const p = broth(kind, x, y)
    const size = i % 3 === 0 ? 2 : 1
    rect(c, x, y, size + 1, size, p[i % 5 === 0 ? 0 : 3])
    if (i % 7 === 0) rect(c, x, y, size, 1, p[5])
  }
  return c.canvas
}

function partitions(c, kind, index) {
  if (kind === 'dual') {
    const m = index === 2 ? steel : gold
    for (let y = 61; y < 203; y++) {
      const x = dividerX(y)
      rect(c, x - 3, y - 5, 7, 6, m[0])
      rect(c, x - 2, y - 5, 4, 5, m[2])
    }
    for (let y = 61; y < 203; y++) {
      const x = dividerX(y)
      rect(c, x - 3, y - 5, 6, 1, m[4])
      rect(c, x - 2, y - 5, 3, 1, m[5])
    }
  }
  if (kind === 'grid') {
    for (const x of [215, 297]) {
      rect(c, x - 3, 60, 6, 138, '#8c2717')
      rect(c, x - 2, 60, 4, 135, '#ffa23c')
      rect(c, x - 2, 60, 2, 135, '#fff59c')
    }
    for (const y of [107, 155]) {
      rect(c, 139, y - 4, 235, 6, '#9f3719')
      rect(c, 139, y - 5, 235, 4, '#ffa23c')
      rect(c, 139, y - 5, 235, 2, '#fff59c')
    }
  }
}

const pepper = [
  '  gg          ',
  '   ggg        ',
  '  brrb        ',
  '  bhrrb      b',
  '  brhrrbb  brb',
  '   brrrrrrrbb ',
  '    bbbbbbb   '
]
const onion = [
  '  ggg ',
  ' gyyyg',
  ' yg  g',
  ' guug ',
  '  gg  '
]
const tomato = [
  '   bbbbb   ',
  ' brhhhhhrr ',
  ' rhrrhrhhr ',
  ' rhwhhwhhr ',
  ' brhhrrhrb ',
  '  brrrrrb  ',
  '    bbb    '
]
const leaf = [
  '     yugg',
  '  yyyugg ',
  ' yuuugg  ',
  'uyyugg   ',
  ' gg      '
]
const mint = [
  ' gg    uu ',
  'guku  uyyg',
  'guuykgyuug',
  ' gkyyyukg ',
  '   ggu    ',
  '    g     '
]
const kelp = [
  '    kg   ',
  '  k ok kk',
  '  okokoo ',
  ' koookk  ',
  '  kkk    '
]
const blossom = [
  '   ww  ',
  ' wwppww',
  ' pphhpp',
  '  pwwp ',
  '   pp  '
]
const petals = [
  '   w w   ',
  ' wwhwhww ',
  '  hhjjh  ',
  ' wwhhhww ',
  '  w w w  '
]
const berry = [
  ' brb  ',
  'bhrrb ',
  ' brrrb',
  '  bbb '
]
const fungi = [
  '   cccc  ',
  '  cghhhc ',
  ' chwwwhhc',
  ' cccccccc',
  '    hw   ',
  '    hw   '
]
const coconut = [
  ' w      w',
  '  w    w ',
  '  cwwwwc ',
  '   cccc  '
]
const ginger = [
  '  hhhh ',
  ' hwwwhh',
  'hwwwhhe',
  ' hhhhe ',
  ' eeee  '
]
const anise = [
  ' c  b  c ',
  '  bccc  ',
  ' bcchccb ',
  '  bccc   ',
  ' c  b  c '
]
const chive = [' uy   ', ' gu ug', '  g uy', '    g ']
const flakes = ['  brr', ' rrh ', ' bre ']
const peppercorn = [' cc ', 'chcb', ' cc ']
const scallion = ['  yw  ', 'gwyw  ', 'yuuygw', '  guuw']
const citrus = [
  '  guuug  ',
  ' uywyyyu ',
  'gyywywyyg',
  ' guwwwug ',
  '  guuug  '
]
const garlic = ['  ee ', ' hwwh', ' hhhe', ' eee ']
const herbs = {
  b: '#7d1422', r: '#ff2e20', h: '#ffbd55', g: '#435a18', y: '#c9e459', u: '#7aaf31',
  w: '#fffde3', p: '#ffafd9',
  o: '#259185', k: '#13534c', e: '#d77511', j: '#f68b05', c: '#6f3227'
}
const garnishes = {
  spicy: [pepper, onion], tomato: [tomato, leaf], mushroom: [fungi, onion],
  ribs: [tomato, chive], sour: [tomato, flakes], beijing: [berry, scallion],
  spine: [anise, pepper], petals: [petals, blossom], clear: [leaf, garlic],
  congee: [scallion, chive], milk: [berry, peppercorn], coconut: [coconut, citrus],
  lees: [kelp, flakes], sea: [kelp, onion], clay: [pepper, leaf],
  sun: [ginger, chive], river: [petals, chive], cake: [berry, onion],
  chicken: [ginger, pepper], ox: [anise, leaf], pickle: [scallion, anise],
  ula: [ginger, berry], kimchi: [pepper, scallion], butter: [pepper, peppercorn],
  grid: [anise, pepper], sukiyaki: [fungi, scallion], army: [onion, flakes],
  curry: [citrus, leaf], qinghai: [peppercorn, scallion], yak: [fungi, berry],
  jade: [pepper, mint], ice: [berry, chive], lava: [pepper, flakes], galaxy: [leaf, onion]
}

function season(c, kind, t) {
  for (let i = 0; i < 37; i++) {
    const angle = i * 2.4 + .05 * sin(t + i * 3.1) + .12 * cos(i * 5.7)
    const r = .94 * sqrt((i + .5) / 37)
    const x = round(256 + cos(angle) * r * 119 + sin(t * 2 + i) * 2)
    const y = round(131 + sin(angle) * r * 70 + sin(t * 1.2 + i) * 1.5)
    if ((kind === 'galaxy' || kind === 'ice') && i % 4 === 1) {
      const s = round(1 + sin(t * 4 + i))
      const p = soup[kind]
      rect(c, x - s, y, s * 2 + 1, 1, p[4])
      rect(c, x, y - s - 1, 1, s * 2 + 3, p[5])
      continue
    }
    const sideKind = seasoning(kind, x, y)
    const pair = garnishes[sideKind]
    const shape = i % 3 === 0 ? pair[0] : pair[1]
    const dir = i % 2 === 0 ? -1 : 1
    const side = i % 4 < 2 || shape === kelp || shape === fungi ? 1 : -1
    for (let j = 0; j < shape.length; j++) {
      for (let k = 0; k < shape[j].length; k++) {
        const cell = shape[j][k]
        if (cell !== ' ') rect(c, x + dir * (k - shape[0].length / 2), y + side * (j - 3), 1, 1, herbs[cell])
      }
    }
  }
}

function bubbles(c, kind, t) {
  for (let i = 0; i < 103; i++) {
    const angle = i * 2.4
    const r = .97 - ((i * 73) % 99) ** 2 / 10200
    const x = round(256 + cos(angle) * r * 119 + sin(t + i) * 2)
    const y = round(131 + sin(angle) * r * 68)
    const p = broth(kind, x, y)
    const age = (t * (0.67 + (i % 5) * 0.31) + i * .27) % 1
    if (age > .84) continue
    const radius = round((1 + i % 4) * Math.min(1, 1.75 * age))
    if (radius === 0) continue
    const height = Math.ceil(radius * .67)
    if (age < .61) {
      oval(c, x, y, radius, height, p[4])
      oval(c, x, y, radius - 1, height - 1, p[3])
      rect(c, x - radius + 1, y - height + 1, 2, 1, p[5])
      rect(c, x - 1, y - height, 2, 1, p[5])
    } else {
      const spread = radius + round((age - .6) * 9)
      rect(c, x - spread, y, 2, 1, p[4])
      rect(c, x + spread, y, 2, 1, p[4])
      rect(c, x, y - spread - 1, 1, 2, p[5])
    }
  }
}

const vessels = new Map()
const broths = new Map()

function cookware(kind, index) {
  if (!vessels.has(index)) {
    const base = layer()
    stove(base, kind, index)
    const shell = layer()
    const rim = layer()
    renderers[index](shell, rim)
    vessels.set(index, { base: base.canvas, shell: shell.canvas, rim: rim.canvas })
  }
  return vessels.get(index)
}

export function drawPot(c, kind, t, index) {
  if (index >= 24) final.drawBody(c, index, t)
  else if (index >= 12) south.drawBody(c, index, t)
  else {
    const pot = cookware(kind, index)
    c.drawImage(pot.base, 0, 0)
    if (![1, 6, 8, 9, 10, 11].includes(index)) flames(c, t)
    c.drawImage(pot.shell, 0, 0)
  }
  const stock = localStock[index] ?? kind
  if (!broths.has(index)) broths.set(index, surface(stock, index))
  c.drawImage(broths.get(index), 0, 0)
  season(c, stock, t)
  bubbles(c, stock, t)
  partitions(c, kind, index)
  if (kind === 'beijing') oval(c, 257, 134, 38, 21, '#69271785')
}

export function drawLip(c, kind, t, index) {
  if (index >= 24) final.drawRim(c, index, t)
  else if (index >= 12) south.drawRim(c, index, t)
  else c.drawImage(cookware(kind, index).rim, 0, 0)
}

let chimney
function flue() {
  const c = layer()
  for (let z = 0; z <= 83; z++) {
    const radius = 13 + round(23 * (1 - z / 83) ** 2 + Math.max(0, z - 63) * .18)
    for (let x = -radius; x <= radius; x++) {
      const y = 131 - z + arc(x, radius, round(radius * .57))
      const shine = glint(x * 130 / radius)
      const ring = z === 5 || z === 7 || z === 60 || z === 69
      const index = Math.min(5, (ring ? 3 : 2) + shine - (x > 0 ? 1 : 0))
      const color = abs(x) === radius || z < 2 ? ink : z === 6 || z === 59 || z === 68 ? brass[0] : brass[index]
      rect(c, 256 + x, y - 3, 1, 4, color)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = round(19 * sin(i * .4))
    const y = 111 + arc(x, 20, 11)
    bead(c, 256 + x, y, 2, bronze)
  }
  oval(c, 256, 50, 18, 12, ink)
  oval(c, 256, 48, 18, 11, ink)
  oval(c, 256, 48, 17, 10, copper[3])
  oval(c, 256, 48, 16, 9, copper[5])
  oval(c, 256, 48, 14, 8, copper[1])
  oval(c, 256, 49, 13, 7, ink)
  oval(c, 256, 52, 10, 3, '#982017')
  return c.canvas
}

// The chimney sits between the back and front rows of floating ingredients.
export function drawChimney(c, t) {
  chimney ??= flue()
  c.drawImage(chimney, 0, 0)
  for (let i = -4; i <= 4; i++) {
    const height = round(5 + 2 * sin(i + t * 10) + sin(t * 19 - i) * 2)
    const x = 256 + i * 2
    rect(c, x, 54 - height, 2, height, '#ec4614')
    rect(c, x, 54 - height / 2, 2, round(height / 2), '#ffac28')
  }
  c.save()
  for (let i = 0; i < 10; i++) {
    const rise = (t * .7 + i / 10) % 1
    const x = 256 + 5 * sin(rise * 9 - t * 3)
    const y = 43 - 33 * rise
    c.globalAlpha = .19 * (1 - rise)
    oval(c, x, y, 6 + round(7 * rise), 4, '#fff9cf')
    c.globalAlpha = 1 - rise
    rect(c, x + sin(i * 25) * 9, y, 1, 2, '#ffe65e')
  }
  c.restore()
}

export function drawSteam(c, kind, t) {
  c.save()
  const tint = kind === 'ice' ? '#e5f8ff' : '#fff4d9'
  for (let i = 0; i < 14; i++) {
    const x = 150 + i * 16
    const y = 130 - arc(x - 256, 124, 63) + i % 3 * 7
    const phase = t * .41 + i * .618
    const age = phase % 1
    const dx = 5 * sin(phase * 5 + i)
    for (let j = 0; j < 22; j++) {
      const rise = 83 * age - j * 2
      if (rise < 0) break
      const strength = sin(j * Math.PI / 22)
      c.globalAlpha = .33 * sin(age * Math.PI) * strength
      const w = round((1 + age * 6) * strength)
      const drift = sin(rise * .16 + i + t * 2) * 5 + dx
      rect(c, x + drift - w, y - rise, 2 * w + 1, 2, tint)
    }
  }
  if (kind === 'lava' || kind === 'galaxy' || kind === 'ice') {
    for (let i = 0; i < 22; i++) {
      const age = (t * (kind === 'lava' ? .67 : .32) + i * .43) % 1
      const x = 153 + i * 10 + 7 * sin(i + t * 3)
      const y = 124 - arc(x - 256, 125, 51) - 38 * age
      c.globalAlpha = sin(age * Math.PI)
      rect(c, x, y, 1, 3, soup[kind][5])
      if (kind !== 'lava') rect(c, x - 1, y + 1, 3, 1, soup[kind][5])
    }
  }
  c.restore()
}
