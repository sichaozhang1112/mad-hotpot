import { drawFood } from '../food.js'
import { painting } from '../painting.js'

const { PI, sin, cos, round, sqrt } = Math
const ink = '#2c1021'
const copper = ['#631320', '#99271a', '#d64819', '#f57822', '#ffb52d', '#ffdf63', '#fff4ae']
const broth = ['#7f121f', '#ac111b', '#d8260d', '#f6440a', '#ff7918', '#ffb529']
let vessel

function pot() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 264
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  const { oval, r, line, pick, random, glow } = painting(ctx)
  const gleam = ctx.createLinearGradient(254, 0, 480, 0)
  const bands = [[0,1],[5,3],[8,4],[11,2],[17,1],[27,3],[31,5],[36,4],[38,2],[43,1],
    [49,2],[58,3],[61,2],[68,1],[77,0],[86,2],[92,4],[94,3],[98,1]]
  bands.forEach(([at, tone], i) => {
    gleam.addColorStop(at / 100, copper[tone])
    gleam.addColorStop((bands[i + 1]?.[0] ?? 100) / 100, copper[tone])
  })

  oval(368, 225, 123, 34, '#29091a61')
  oval(368, 229, 98, 27, '#200a1dad')
  glow(367, 230, 75, '#ff681873')
  for (const [y, w, h, shade] of [
    [222,83,31,ink],[221,81,29,copper[1]],[220,80,28,gleam],[218,77,27,ink],
    [217,73,26,'#6e1723'],[214,72,26,ink]
  ]) oval(367, y, w, h, shade)

  // Ribbed copper ears with little gilt collars.
  for (const side of [-1, 1]) {
    const x = 367 + side * 108
    for (const [size, color, dy] of [[6,ink,1],[4,copper[1],1],[3,copper[3],-1],[2,copper[5],-2]]) {
      for (let j = -22; j <= 22; j++) {
        const a = j * PI / 44
        oval(x + side * 22 * cos(a), 169 + 16 * sin(a) + dy, size, size, color)
      }
    }
    for (const y of [153, 183]) {
      r(x - 8, y - 5, 17, 11, ink)
      r(x - 7, y - 4, 15, 8, copper[2])
      r(x - 7, y - 4, 15, 4, copper[4])
      r(x - 4, y - 4, 5, 3, copper[6])
    }
    for (let i = -1; i <= 1; i++) line(x + side * 18, 166 + i * 4, x + side * 25, 166 + i * 4, copper[1])
  }

  // A broad rolled lip casts a short shadow on the hammered bowl.
  for (const [y, w, h, color] of [
    [192,86,42,ink],[190,99,42,copper[0]],[189,105,41,gleam],
    [188,106,40,copper[1]],[185,110,42,gleam],[180,111,44,copper[0]],
    [176,113,45,gleam],[174,114,44,copper[1]]
  ]) oval(367, y, w, h, color)
  for (let i = -7; i <= 7; i++) {
    const a = i * .175
    const x = 367 + round(108 * sin(a)), y = 176 + round(44 * cos(a))
    oval(x, y, 4, 4, copper[0])
    oval(x, y - 1, 3, 3, copper[3])
    oval(x - 1, y - 2, 2, 2, copper[5])
    r(x - 2, y - 3, 2, 1, copper[6])
    for (let j = 0; j < 12; j++) {
      const theta = a + .04 + j * .008
      r(367 + 108 * sin(theta), 176 + 44 * cos(theta) + 2 * sin(j * .57), 1, 1, copper[4])
    }
  }
  for (const [y, w, h, color] of [
    [166,116,51,ink],[165,115,50,gleam],[163,115,50,copper[0]],
    [162,115,49,copper[4]],[161,113,48,copper[6]],[161,111,47,gleam],
    [162,109,46,copper[1]],[163,108,45,copper[0]],[165,106,43,broth[0]],
    [165,104,42,broth[1]],[165,102,41,broth[2]]
  ]) oval(367, y, w, h, color)
  for (const a of [.43, 1.2, 2.06, 2.7]) {
    for (let i = 0; i < 18; i++) {
      const theta = a + i / 105
      r(367 + 113 * cos(theta), 161 + 48 * sin(theta), 2, 2, '#fffcd8')
    }
  }

  for (let i = 0; i < 176; i++) {
    const a = random(628) * .01, radius = sqrt(random(100) / 100)
    const x = 367 + cos(a) * 95 * radius, y = 165 + sin(a) * 36 * radius
    const w = 3 + random(8), h = 1 + random(3)
    oval(x, y, w, h, pick([broth[1], broth[3], broth[4]]))
    oval(x + 1, y, w - 2, h - 1, broth[2])
  }
  for (let i = 0; i < 312; i++) {
    const a = random(628) * .01, radius = sqrt(random(100) / 100)
    const x = 367 + cos(a) * 101 * radius, y = 165 + sin(a) * 40 * radius
    if (i % 11) r(x, y, 1 + random(3), 1, pick([broth[1], broth[5], '#fff4a2', '#561422']))
    else {
      oval(x, y, 3, 2, '#386425')
      oval(x, y - 1, 2, 1, '#b7d331')
      r(x, y - 1, 1, 1, '#614022')
    }
  }
  return canvas
}

function simmer(ctx, t) {
  const { oval, r, glow } = painting(ctx)
  for (let i = -4; i <= 4; i++) {
    const x = 367 + i * 13, y = 241 - round(.42 * i * i)
    for (let j = -5; j <= 5; j++) {
      const h = round(4 + 2 * sin(i * 17 + j + 7 * t) + 2 * cos(j * .6 + 13 * t))
      r(x + j, y - 7, 1, 8, '#a8190f')
      r(x + j, y - h, 1, h + 1, '#ff6011')
      r(x + j, y - round(.65 * h), 1, round(.65 * h) + 1, '#ffcd19')
      if (h > 3) r(x + j, y - 1, 1, 2, '#ffff98')
    }
  }
  glow(367, 236, 65, '#ff861536')
  for (let i = 0; i < 117; i++) {
    const angle = i * 2.4
    const radius = sqrt((i * 29 % 117) / 117)
    const x = 367 + cos(angle) * 98 * radius + 2 * sin(i + t)
    const y = 165 + sin(angle) * 38 * radius
    const phase = (t * (.65 + i % 5 * .19) + i * .618) % 1
    const a = round((1 + i % 5) * sin(PI * phase)), b = round(a * .55)
    if (a < 1) continue
    oval(x, y, a, b, broth[4])
    oval(x, y - 1, a - 1, b - 1, broth[1])
    r(x - a + 1, y - b, a, 1, '#ffec89')
    if (phase > .8) r(x + a, y - 6 * sin((phase - .8) * PI * 5), 2, 2, '#ffac29')
  }

  for (const [id, x, y, angle, size] of [
    ['bok',323,141,-.35,1.2], ['lotus',355,146,.5,1.1], ['shrimp',426,147,.3,1.16],
    ['shiitake',301,159,.22,1.12], ['tofu',336,166,-.34,1], ['chili',445,168,.2,.77],
    ['beef',399,173,-.2,1.24], ['shiitake',428,180,.09,.95], ['chili',320,184,.46,.93],
    ['lotus',362,190,.4,.99]
  ]) {
    const u = round(x + 2 * cos(y + t)), v = round(y + 1.6 * sin(x + t * 3))
    oval(u, v + 6, 17, 7, '#6d101bb2')
    drawFood(ctx, id, u, v, angle + .06 * cos(x + t * 2), size, id === 'beef' ? .4 : 0)
    oval(u, v + 8, 10, 2, '#cf290eaa')
    r(u - 7, v + 7, 6, 1, '#ffcd51')
    r(u + 5, v + 8, 4, 1, '#ff8848')
  }
}

function sides(ctx) {
  const { oval, r } = painting(ctx)
  for (const x of [272, 462]) {
    oval(x + 1, 237, 41, 20, '#240b1d88')
    oval(x, 231, 39, 22, ink)
    oval(x, 230, 38, 21, '#8b665b')
    oval(x, 228, 38, 20, '#d9b07c')
    oval(x, 225, 39, 20, ink)
    oval(x, 225, 38, 19, '#ffedbd')
    oval(x, 225, 36, 18, '#294772')
    oval(x, 225, 35, 17, '#ffffdc')
    oval(x, 225, 31, 15, '#d8c197')
    for (let i = 0; i < 19; i++) {
      const a = i * PI / 18
      r(x + 33 * cos(a), 225 + 16 * sin(a), 2, 1, '#255076')
    }
  }
  drawFood(ctx, 'bok', 254, 213, -.65, 1.09)
  drawFood(ctx, 'bok', 284, 212, -.23, 1.09)
  for (let i = 0; i < 3; i++) drawFood(ctx, 'beef', 253 + 18 * i, 219, -.22, .97)
  for (let i = 0; i < 2; i++) drawFood(ctx, 'beef', 261 + 22 * i, 229, -.24, 1.06)
  drawFood(ctx, 'bok', 465, 211, -.84, 1.4)
  drawFood(ctx, 'bok', 483, 221, -.35, 1.13)
  drawFood(ctx, 'enoki', 444, 215, -.51, 1.14)
  drawFood(ctx, 'shiitake', 451, 228, -.26, 1.1)
  drawFood(ctx, 'lotus', 474, 231, .33, 1)
  drawFood(ctx, 'chili', 315, 249, .92, .68)
  drawFood(ctx, 'chili', 331, 247, -.17, .64)
  for (let i = 0; i < 14; i++) {
    const x = 394 + 22 * cos(i * 4.8), y = 251 + 7 * sin(i * 1.4)
    oval(x, y, 2, 1, '#531a18')
    r(x - 1, y - 1, 2, 1, '#cf6728')
  }
}

function steam(ctx, t) {
  const { r } = painting(ctx)
  for (let i = 0; i < 12; i++) {
    const age = (i * .618 + t * .36) % 1
    const x = 287 + (i * 73 % 157), y = 143 - (i % 3) * 7
    for (let j = 0; j < 18; j++) {
      const u = 3 * j
      const drift = 6 * sin(i * 5 + age * 7 - u * .11)
      const width = round(1 + (3 + 4 * age) * sin(PI * j / 18))
      ctx.globalAlpha = .22 * sin(PI * age) * sin(PI * j / 18)
      r(x + drift - width, y + u - 91 * age, width * 2, 3, '#ffefd0')
    }
  }
  ctx.globalAlpha = 1
}

function lift(ctx, t) {
  const { oval, r } = painting(ctx)
  const x = round(384 + 3 * cos(t * 1.56)), y = round(102 + 7 * sin(t * 2.1))
  function stick(u, v, top) {
    oval(u, v, 3, 3, ink)
    oval(500, top, 5, 5, ink)
    for (let cx = u; cx <= 500; cx++) {
      const i = 500 - cx
      const a = i / (500 - u)
      const cy = top + (v - top) * a
      const w = 4 - round(a * 2)
      const band = i >= 41 && i <= 47 || i >= 35 && i <= 37 || i >= 3 && i <= 7
      r(cx, cy - w - 1, 1, w * 2 + 3, ink)
      r(cx, cy - w, 1, w * 2 + 1, band ? '#9a5323' : i > 53 ? '#a73d22' : '#6a1522')
      r(cx, cy - w + 1, 1, w, band ? '#ffc84c' : i > 53 ? '#ed9546' : '#d93721')
      r(cx, cy - w, 1, 1, band ? '#fff8a9' : i > 53 ? '#ffde83' : '#ff7739')
    }
    oval(500, top, 4, 4, '#761221')
    oval(499, top - 2, 2, 1, '#f95a27')
  }
  stick(x - 8, y - 8, 68)
  drawFood(ctx, 'beef', x, y, 1.4 + .08 * cos(t * 2.1), 1.65)
  stick(x - 3, y + 6, 87)
  for (let i = 0; i < 2; i++) {
    const phase = (t * 1.2 + i * .5) % 1
    const dx = x + (i ? 9 : -3)
    const start = y + (i ? 17 : 12)
    const f = Math.min(1, phase / .78)
    const dy = start + (157 - start) * f * f
    if (phase < .78) {
      oval(dx, dy, 2, 3, '#b82c0e')
      oval(dx, dy, 1, 2, '#ff8f17')
      r(dx, dy - 1, 1, 1, '#fff899')
    } else {
      const width = round((phase - .78) * 38)
      oval(dx, 157, width + 1, 2, '#ffb732')
      oval(dx, 157, width, 1, '#e3420b')
    }
  }
}

export function drawFeast(ctx, t, off) {
  ctx.save()
  ctx.translate(0, off)
  ctx.imageSmoothingEnabled = false
  vessel ??= pot()
  ctx.drawImage(vessel, 0, 0)
  simmer(ctx, t)
  sides(ctx)
  steam(ctx, t)
  lift(ctx, t)
  ctx.restore()
}
