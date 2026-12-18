import { drawFood } from './food.js'
import { menu } from '../game/menu.js'
import { painting } from './painting.js'

const ink = '#281426'
const lampPosts = [-163, -27, 130, 382, 539, 675]
let backdrop

// Sky, horizon, ridges, trim, wood and window frame.
const rooms = [
  ['#30274e', '#9b4355', '#422346', '#bb6031', '#692828', '#4c1e29'],
  ['#4589a0', '#ffe6a4', '#426c72', '#f29842', '#814f3a', '#58404a'],
  ['#7896b8', '#ffdeb0', '#8b899c', '#e6a64b', '#523132', '#8d2432'],
  ['#7ec7c4', '#fff1c8', '#69a898', '#d6b36d', '#c89a70', '#296665'],
  ['#4babc9', '#fff7cd', '#328f93', '#e6af55', '#af7751', '#905d34'],
  ['#9fbcc9', '#fcf8dd', '#738fa0', '#e3c599', '#b49779', '#474455'],
  ['#df885a', '#ffe795', '#956056', '#ffbf56', '#ae6736', '#714335'],
  ['#437bb2', '#e3f4fc', '#435573', '#cd885a', '#715247', '#624349'],
  ['#241b48', '#c43d74', '#622752', '#fd604d', '#4f2025', '#512238'],
  ['#d88c9a', '#ffebc8', '#795e77', '#ef955a', '#965947', '#ab3735'],
  ['#549fcc', '#dcf7fc', '#4f6790', '#ff9b41', '#775640', '#973829'],
  ['#0d153c', '#5274a0', '#182747', '#e5a152', '#a86639', '#603326'],
  ['#68acbb', '#ffedbf', '#549286', '#ec9273', '#926249', '#41735e'],
  ['#f68166', '#ffdb80', '#bd5754', '#ffcd46', '#885242', '#98453a'],
]

function paintTavern(room, stage) {
  const { items: ingredients, kind } = menu[stage]
  const items = room === 11 ? ingredients.map(id => id === 'star' ? ingredients[4] : id) : ingredients
  const [sky, horizon, range, gold, wood, frame] = kind === 'ice'
    ? ['#193753', '#8bc6cd', '#233f56', '#e8b975', '#926043', '#583528']
    : kind === 'lava' ? ['#542636', '#ffac53', '#522434', '#ffc258', '#995235', '#582622'] : rooms[room]
  const porcelain = ['#ffe6b7', '#50607d', '#e4ba8d']
  const celadon = ['#e1fae6', '#23767a', '#8abca5']
  const cobalt = ['#fff6de', '#3657a5', '#b4c1d1']
  const lacquer = ['#6c4047', '#e79b39', '#452a37']
  const bronze = ['#ffce75', '#8c412e', '#d4904c']
  const [white, trim, edge] = [porcelain, lacquer, cobalt, celadon, celadon, cobalt, bronze, porcelain,
    lacquer, lacquer, bronze, ['#fff1ce', '#243961', '#debb93'], bronze, celadon][room]
  const night = room === 0 || room === 8 || room === 11
  const snow = room === 2 || room === 7 || room === 10 || kind === 'ice'
  const seaside = room === 4 || room === 13
  const blossoms = room === 3 || room === 5 || room === 9

  const canvas = document.createElement('canvas')
  canvas.width = 912
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  ctx.translate(200, 0)
  ctx.imageSmoothingEnabled = false
  const { random, pick, r, oval, line, glow } = painting(ctx)
  function lake() {
    if (kind === 'galaxy') {
      // The Milky Way passes through the right-hand window, clear of the moon.
      for (let x = 251; x < 421; x++) {
        const y = 26 + 18 * Math.sin((x - 296) / 95) - (x - 327) * .72
        const w = 12 + random(7) + 5 * Math.sin(x / 11)
        for (let j = 0; j < 4; j++) {
          const h = Math.round(w * (1 - j / 5))
          r(x, y - h, 1, h * 2, '#92c6ff16')
        }
        for (let i = 0; i < 4; i++) r(x, y + random(24) - 12, 1, 1, pick(['#d9f5ff55', '#ffe8bc99', '#baccff66']))
      }
    }
    if (kind !== 'lava') {
      for (let i = 0; i < 286; i++) {
        const x = random(912) - 200, y = random(47)
        r(x, y, 1, 1, pick(['#adc7eb9a', '#fff5c4', '#ffe9cb88']))
        if (i % 17 === 0) {
          glow(x, y, 6, '#9bd4ff88')
          r(x - 1, y, 3, 1, '#e1faff')
          r(x, y - 1, 1, 3, '#fff7df')
        }
      }
    }
    glow(169, 17, 37, kind === 'lava' ? '#ffb438bd' : '#ffd88761')
    oval(169, 17, 11, 11, '#ffecaf')
    oval(168, 16, 10, 10, '#fff8d2')
    for (let layer = 0; layer < 3; layer++) {
      for (let x = -200; x < 712; x++) {
        const u = x + layer * 99
        const y = 36 + layer * 7 + Math.sin(u / 43) * 5 + Math.sin(u / 15) * 3 + Math.sin(u / 5) + random(2)
        r(x, y, 1, 30, [range + '87', range, '#12172ecc'][layer])
        if (snow && !layer) r(x, y, 1, 2 + random(3), '#d3e8eb')
        if (layer === 2 && random(8) === 1) r(x, y + 2, 2, 1, pick(['#ffb34c', '#ffe3a2']))
      }
    }
    r(-200, 53, 912, 15, range)
    for (let i = 0; i < 140; i++) {
      r(random(912) - 200, 54 + random(14), 2 + random(9), 1, horizon + '92')
    }
    for (let i = 0; i < 23; i++) r(154 + random(21), 53 + random(14), 2 + random(8), 1, '#ffdf998a')
  }
  function view() {
    const fade = ctx.createLinearGradient(0, 0, 0, 54)
    fade.addColorStop(0, sky)
    fade.addColorStop(1, horizon)
    r(-200, 0, 912, 76, fade)
    if (room === 11) return lake()
    glow(171, 24, 55, '#fffecd66')
    oval(171, 24, 13, 13, night ? '#ffe2f5' : '#ffffd9')
    for (let i = 0; i < 70; i++) {
      const x = random(912) - 200, y = random(38)
      if (night) r(x, y, 1, 1, '#fff9c0')
      else r(x, y, 7 + random(37), 1 + random(3), '#ffffe54d')
    }
    for (let x = -245; x < 775; x += 34 + random(36)) {
      const a = room === 1 ? 19 : 42
      const h = room === 10 || room === 1 || room === 7 ? 27 + random(29) : 8 + random(17)
      for (let i = -a; i <= a; i++) {
        const slope = Math.abs(i / a)
        const d = Math.round(h * (1 - slope ** (room === 1 ? 2.2 : 1))) + random(3)
        r(x + i, 53 - d, 1, d + 4, i > 0 ? range : range + 'ae')
        if (snow && d > h * .58 + random(8)) r(x + i, 53 - d, 1, Math.round(d - h * .56 - random(4)), '#d4e5ed')
      }
    }
    r(-200, 51, 912, 18, snow ? '#deedee' : range)
    for (let i = 0; i < 165; i++) r(random(912) - 200, 51 + random(17), 3 + random(12), 1, '#fff6c96b')
    if ([2, 3, 5, 12].includes(room)) {
      // Courtyard gates, grey tiles and whitewashed waterside façades.
      const palace = room === 2
      for (let x = -230; x < 750; x += 82) {
        const y = (x === 98 || x === 344) ? 40 : 46 + random(8)
        r(x, y, 72, 61 - y, palace ? '#9c8883' : '#f4e5ca')
        for (let j = 0; j < 12; j++) {
          const w = Math.floor(j * j / 13)
          r(x + 9 - w, y - 12 + j, 55 + 2 * w, 1, j % 3 && j > 2 ? '#424457' : '#636276')
        }
        r(x, y, 72, 2, '#303544')
        for (let k = 0; k < 5; k++) {
          r(x + 6 + 13 * k, y + 4, 7, 7, frame)
          r(x + 7 + 13 * k, y + 5, 2, 5, '#fab651')
          r(x + 10 + 13 * k, y + 5, 2, 5, '#fed17b')
        }
        if (palace) {
          r(x + 23, y, 26, 67 - y, '#a62a30')
          r(x + 35, y, 2, 67 - y, '#652134')
          for (const dx of [21, 45]) {
            r(x + dx, y - 1, 4, 66 - y, '#ce4c39')
            r(x + dx, 62, 4, 4, '#615567')
          }
          for (const dx of [32, 38]) r(x + dx, 57, 2, 2, '#ffcc5b')
          r(x + 8, y - 12, 57, 2, '#e2e7ec')
          r(x - 3, y - 2, 78, 2, '#eff2e9')
          r(x, 65, 72, 2, '#718094')
        }
      }
      if (room === 5) {
        for (let i = -48; i < 49; i++) {
          const y = 42 + Math.round(24 * (i / 48) ** 2)
          r(336 + i, y, 1, 8, '#676275')
          r(336 + i, y, 1, 2, '#f5e3c1')
          if (!(i % 7)) r(336 + i, y - 6, 2, 6, '#564956')
          r(336 + i, y - 6, 1, 1, '#564956')
        }
      }
    }
    if (room === 7) {
      for (let x = -214; x < 730; x += 5 + random(13)) {
        const h = 13 + random(24)
        const y = 56 + random(10) - h
        r(x, y, 2, h, '#584043')
        for (let j = 0; j < h - 5; j++) {
          const a = Math.ceil((j + j % 8) / 3)
          r(x - a, y + j, a * 2, 1, j % 8 < 4 ? '#c5e5ef' : '#21495a')
        }
      }
    }
    if (seaside || room === 6) {
      for (const x of [-60, 174, 358, 569]) {
        r(x, 30, 1, 29, ink)
        for (let j = 0; j < 22; j++) r(x + 1, 31 + j, 1 + Math.round(j * .6), 1, j % 6 ? '#fff0b2' : '#f7a564')
        r(x - 9, 56, 27, 2, '#703b38')
        r(x - 6, 58, 21, 2, '#462e34')
      }
    }
    if (room === 6 || room === 12 || room === 13) {
      for (const x of [135, 371]) {
        for (let i = 0; i < 4; i++) {
          house(x - 18 + i * 3, 48 - i * 10, 39 - i * 6)
          if (room === 13) r(x - 21 + i * 3, 48 - i * 10, 45 - i * 6, 2, '#ffbc42')
        }
        r(x, 1, 2, 9, gold)
      }
    }
    if (room === 8) {
      for (let x = -209; x < 725; x += 15) {
        const y = 9 + random(39)
        r(x, y, 13, 68 - y, ink)
        r(x, y, 13, 2, pick(['#fe4f64', '#30a6f9', '#ffaa32']))
        for (let j = y + 4; j < 66; j += 4) for (let k = 1; k < 12; k += 4) r(x + k, j, 2, 2, pick(['#b23967', '#ffb45b', '#635db7']))
      }
      for (let i = -107; i <= 107; i++) {
        const y = 46 - Math.round(32 * (i / 107) ** 2)
        if (!(i % 7)) r(256 + i, y, 1, 56 - y, '#ffa043')
        r(256 + i, y, 1, 2, '#ff6240')
      }
      r(-200, 55, 912, 3, '#ff9b36')
      for (const x of [148, 360]) r(x, 6, 5, 62, '#e72829')
    }
    if (room === 9) {
      for (const x of [133, 377]) {
        for (const d of [-1, 1]) r(x + d * 13, 25, 4, 42, '#ad2726')
        r(x - 22, 23, 49, 5, '#e23b2b')
        r(x - 24, 20, 53, 3, ink)
        r(x - 17, 34, 39, 3, '#bd3029')
      }
    }
  }
  function house(x, y, w) {
    r(x, y, w, 40, '#4b233b')
    for (let j = y + 4; j < 72; j += 13) {
      for (let i = x + 3; i < x + w - 3; i += 5) {
        r(i, j, 3, 6, pick(['#723551', '#a74a4f', '#ef7850', '#ffb657']))
        r(i, j + 3, 3, 1, '#843044')
      }
      r(x - 3, j + 7, w + 6, 2, '#2d203a')
    }
    for (let i = 0; i <= 9; i++) {
      const pad = Math.floor(i * i / 6) - 7
      r(x - pad, y - 9 + i, w + pad * 2, 1, i % 3 ? '#2b1d36' : '#422541')
    }
    r(x - 7, y - 10, w + 14, 1, '#ad5860')
    for (const d of [-1, 1]) {
      const e = d === 1 ? x + w : x
      line(e, y - 1, e + d * 10, y - 4, '#291a30', 2)
      r(e + d * 10, y - 6, 2, 3, '#291a30')
      r(e + d * 3, y + 2, 3, 4, '#ed4a36')
      r(e + d * 3 + 1, y + 3, 1, 2, '#ffae48')
    }
  }
  if (room === 0) {
    // Behind the lattice, tiled roofs recede toward the river.
    for (let i = 0; i < 7; i++) r(-200, i * 10, 912, 10, ['#30274e', '#3e325d', '#513968', '#714067', '#924963', '#bd6068', '#eca072'][i])
    for (let i = 0; i < 110; i++) r(random(912) - 200, random(48), 1, 1, '#fac897aa')
    for (let x = -220; x < 720; x += 14 + random(16)) {
      const y = random(18) + 25
      r(x, y, 26, 43, '#483056')
      for (let i = 0; i < 5; i++) r(x + 2 - i * 2, y - 4 + i, 17 + 4 * i, 1, '#483056')
    }
    for (let x = -220; x < 720; x += 38) house(x, random(16) + 41, 33)
    for (let x = -190; x < 720; x += 134) {
      const y = 22 + random(14)
      house(x - 11, y + 28, 48)
      house(x - 4, y + 14, 34)
      house(x, y, 26)
      r(x + 12, y - 16, 2, 7, ink)
    }
    r(-200, 0, 912, 80, '#170f2b42')
  } else {
    view()
  }
  r(-200, 68, 912, 17, ink)
  r(-200, 69, 912, 2, gold)
  r(-200, 73, 912, 3, frame)
  for (const x of [-101, 95, 417, 613]) {
    if (seaside) {
      r(x - 6, 0, 13, 81, '#48352d')
      r(x - 5, 0, 10, 79, '#a97549')
      r(x - 4, 0, 4, 79, '#e0ab64')
      for (let y = 10; y < 81; y += 25) {
        r(x - 7, y, 15, 6, '#5a4a2a')
        r(x - 7, y + 2, 15, 2, '#be903c')
      }
      continue
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const p = x + d * (14 + i * 12)
        r(p, 0, 3, 70 - i * 16, ink)
        r(p + 2, 0, 1, 70 - i * 16, frame)
        for (let j = 0; j < 4 - i; j++) r(Math.min(p, p - d * 12), j * 16 + 3, 14, 3, ink)
      }
    }
    r(x - 9, 0, 19, 81, '#170f1a')
    r(x - 6, 0, 13, 80, frame)
    r(x - 4, 0, 5, 80, '#ffd68029')
    r(x + 4, 0, 2, 80, gold)
    r(x - 10, 60, 21, 6, ink)
    r(x - 9, 62, 19, 2, gold)
    if (room === 3 || room === 12) {
      // Coloured glass inlaid in the side panels.
      for (let i = 1; i <= 3; i++) {
        for (let j = 0; j < 4 - i; j++) {
          for (const d of [-1, 1]) {
            const u = x + d * (11 + i * 12) - 3
            r(u, j * 16 + 7, 7, 11, pick(['#53d3c9aa', '#65bfcdaa', '#f8eb8baa', '#ffa383aa']))
          }
        }
      }
    }
  }
  for (const x of lampPosts) {
    if (blossoms || room === 7 || seaside) {
      const d = x < 256 ? 1 : -1
      if (seaside) {
        for (const direction of [-1, 1]) {
          for (let i = 0; i < 6; i++) {
            const j = (i % 3) * 9
            const y = i < 3 ? 1 : -8
            for (let l = 0; l < 39; l++) {
              const u = x + Math.round(direction * (l * (1.25 - i * .18)))
              const v = Math.round(y + l * (l + j) / (77 - i * 10))
              const h = Math.round(4 * Math.sin(Math.PI * l / 39))
              r(u, v, 2, h + 1, i % 2 ? '#135655' : '#246656')
              if (l % 4) r(u, v + 1, 1, h, '#508745')
            }
          }
        }
        continue
      }
      line(x - 36 * d, 30, x - 6 * d, 2, frame, 5)
      line(x - 17 * d, 15, x + 21 * d, 15, ink, 3)
      line(x + 12 * d, 16, x + 34 * d, 7, frame, 2)
      const colors = room === 7 ? ['#617b95', '#b2d7eb', '#f7faff'] : room === 5 ? ['#4f7858', '#72a55d', '#b6d475'] : ['#b94361', '#ec7793', '#ffb1bd']
      for (let i = 0; i < 47; i++) {
        const u = x + d * (random(73) - 32), v = random(21)
        oval(u, v, 7, 5, colors[0])
        oval(u, v - 2, 6, 5, colors[1])
        r(u - 3, v - 5, 5, 2, colors[2])
        r(u - 5, v - 2, 2, 2, colors[2])
        if (room === 5 && i % 5 === 0) {
          for (let j = 0; j < 32 - i / 2; j += 2) r(u + Math.sin(j * .25) * 2, v + j, 1 + random(2), 2, pick(colors))
        }
      }
      continue
    }
    if (room === 10 || room === 1) {
      const colors = room === 10 ? ['#406a9e', '#fff5dc', '#cc382d', '#287863', '#ffb733'] : ['#06656b', '#c62654', '#362f66', '#215b91']
      for (let i = -5; i < 6; i++) {
        const u = x + i * 13, v = Math.round(12 - i * i * .74)
        r(u - 7, v - 1, 14, 2, '#593348')
        r(u - 5, v, 11, 16, colors[(i + 5) % colors.length])
        for (let j = 1; j < 6; j++) {
          const a = Math.abs(j - 3)
          r(u - a, v + j + 4, 2 * a + 1, 1, '#ffe3749c')
        }
        r(u - 4, v + 13, 9, 1, '#fff2c797')
      }
      continue
    }
    if (room === 11 || room === 8 || room === 6) continue
    if (room === 2) {
      glow(x, 22, 43, '#ff702e70')
      r(x - 1, 0, 3, 58, ink)
      for (let j = -16; j <= 16; j++) {
        const a = 15 - Math.max(0, Math.abs(j) - 9)
        r(x - a, 22 + j, 2 * a + 1, 1, '#6a1621')
        r(x - a + 2, 22 + j, 2 * a - 3, 1, '#b30c27')
        r(x - a + 4, 22 + j, 2 * a - 7, 1, '#e92927')
        if (Math.abs(j) < 10) {
          const w = 10 - Math.abs(j)
          r(x - w, 22 + j, 2 * w + 1, 1, '#ffcb45')
          if (w > 1) r(x - w + 2, 22 + j, 2 * w - 3, 1, '#c31b25')
        }
      }
      oval(x, 22, 5, 5, '#ffc145')
      r(x - 2, 20, 5, 5, '#941328')
      r(x - 1, 21, 3, 3, '#d42222')
      r(x - 6, 11, 13, 1, gold)
      r(x - 6, 33, 13, 1, gold)
      for (const j of [5, 38]) {
        r(x - 10, j - 1, 21, 5, ink)
        r(x - 9, j, 19, 3, gold)
        r(x - 6, j, 13, 1, '#fff392')
      }
      for (let i = -1; i <= 1; i++) {
        r(x + i * 4 - 1, 43, 3, 17 - Math.abs(i) * 4, '#c21120')
        r(x + i * 4, 43, 1, 17 - Math.abs(i) * 4, '#ff5722')
      }
      r(x - 5, 45, 11, 2, gold)
      continue
    }
    glow(x, 22, 53, '#fa411b94')
    r(x - 1, 0, 3, 52, ink)
    oval(x, 23, 17, 18, '#300d1e')
    oval(x, 23, 15, 16, '#a81727')
    oval(x, 24, 14, 14, '#f23416')
    oval(x, 25, 10, 13, '#ff6e1e')
    oval(x, 26, 6, 11, '#ffac36')
    for (let j = -12; j <= 12; j += 4) {
      const a = Math.round(15 * Math.sqrt(1 - (j / 16) ** 2))
      r(x - a, 23 + j, 2 * a + 1, 1, '#a4161c9c')
      r(x - 6, 24 + j, 10, 1, '#ffe27a66')
    }
    for (const y of [4, 37]) {
      r(x - 8, y, 17, 5, ink)
      r(x - 6, y + 1, 13, 2, '#ad542b')
      r(x - 4, y + 1, 7, 1, '#ffbe46')
    }
    oval(x, 45, 2, 2, '#f9972b')
    r(x - 2, 48, 5, 9, '#a21227')
    r(x - 1, 48, 2, 11, '#ff4c18')
    r(x - 2, 48, 5, 1, '#feaf42')
  }

  // Hardwood, with shorter and thinner grain at the far edge.
  for (const [y, h] of [[81, 22], [103, 27], [130, 33], [163, 40], [203, 49], [252, 60], [312, 74]]) {
    r(-200, y, 912, h, frame)
    r(-200, y + 1, 912, h - 3, wood)
    r(-200, y + 1, 912, 1, '#ffdb8d44')
    for (let i = 0; i < h * 7; i++) {
      const px = random(912) - 200
      const py = y + 3 + random(h - 6)
      const l = 4 + random(h)
      const color = pick(['#ffd58321', '#4216291d', '#4714243a', '#ff9f5d28'])
      r(px, py, l, 1, color)
      r(px + l, py - 1, random(l), 1, color)
    }
  }
  if ([1, 2, 7, 9, 10, 12].includes(room)) {
    // A woven runner beneath the service.
    for (const x of [15, 435]) {
      r(x, 81, 62, 304, frame)
      for (let y = 82; y < 384; y += 3) r(x + 2, y, 58, 1, '#fff7b712')
      for (const u of [x + 4, x + 57]) {
        r(u, 81, 1, 304, gold)
        for (let j = 90; j < 384; j += 12) {
          const v = u + (u === x + 4 ? 6 : -6)
          for (let i = -4; i <= 4; i++) {
            const w = 4 - Math.abs(i)
            r(v - w, j + i, 2 * w + 1, 1, gold)
            if (w > 1) r(v - w + 1, j + i, 2 * w - 1, 1, frame)
          }
        }
      }
    }
  }
  if (room === 11) {
    glow(49, 111, 104, '#ffd467ac')
    glow(442, 114, 93, '#ffca725f')
  }
  glow(256, 174, 340, night ? '#f97d2744' : '#fff5d347')
  glow(255, 215, 168, '#f87a158a')
  for (let i = 0; i < 5; i++) oval(256, 215, 149 - 5 * i, 49 - 3 * i, '#280b1b32')

  function shadow(x, y, w, h) {
    oval(x, y, w + 5, h + 3, '#320b1e55')
    oval(x, y, w, h, '#2b0a1e99')
    oval(x, y - 1, w - 6, h - 2, '#1f1021a8')
  }

  function dish(x, y, w, h, depth) {
    shadow(x, y + depth + 3, w, h)
    for (let i = depth; i >= 0; i--) {
      const inset = Math.round(i * i / depth)
      oval(x, y + i, w - inset + 2, h - Math.round(inset / 2) + 1, ink)
    }
    for (let i = depth; i >= 0; i--) {
      const a = w - Math.round(i * i / depth)
      const b = h - Math.round(i * i / depth / 2)
      oval(x, y + i, a, b, i > depth * 0.75 ? '#674059' : i > depth * 0.5 ? '#856578' : edge)
      if (i < depth * 0.65) {
        const side = Math.sign(256 - x)
        oval(x + side * 4, y + i - 1, a - 5, b, edge)
        r(x - side * Math.floor(w * 0.56) - 2, y + i + Math.floor(0.79 * b), 5, 2, '#816379')
      }
    }
    oval(x, y, w, h, white)
    oval(x, y, w - 2, h - 1, trim)
    oval(x, y, w - 3, h - 2, white)
    oval(x, y, w - 6, h - 4, '#98777b')
    oval(x + 1, y + 1, w - 7, h - 5, edge)
    if (w < 40) return
    for (let n = 1; n < 19; n++) {
      const u = x + Math.round((w - 6) * Math.cos(n * Math.PI / 19))
      const v = y + Math.round((h - 3) * Math.sin(n * Math.PI / 19))
      r(u - 1, v - 1, 3, 1, '#415075')
      r(u, v, 1, 1, '#618cb0')
    }
  }

  function sauce(x, y) {
    dish(x, y, 29, 17, 13)
    if (room === 2 || room === 10) {
      const sesame = x < 256
      oval(x, y + 1, 24, 13, sesame ? '#985027' : '#355934')
      oval(x + 1, y + 3, 22, 11, sesame ? '#d28d4a' : '#778738')
      oval(x + 1, y + 2, 12, 5, sesame ? '#a46236' : '#476b35')
      oval(x + 1, y + 3, 10, 5, sesame ? '#f1b866' : '#b1c03a')
      oval(x + 1, y + 4, 8, 4, sesame ? '#d28d4a' : '#778738')
      for (let i = 0; i < 10; i++) r(x - 11 + random(16), y - 3 + random(6), 2, 2, pick(['#ffda8a', '#91af3a', '#566d2d']))
      return
    }
    if (room === 3 || room === 5 || room === 7 || room === 9 || (room === 11 && x > 256)) {
      oval(x, y + 1, 24, 13, '#542128')
      oval(x, y + 2, 22, 11, '#331a21')
      oval(x + 3, y + 6, 15, 5, '#77372b')
      for (let i = 0; i < 23; i++) r(x - 14 + random(26), y - 5 + random(10), 2, 1, pick(['#ebcb7c', '#74a744', '#f1a54d']))
      if (room === 9) drawFood(ctx, 'egg', x - 5, y, .4, 1.04)
      return
    }
    oval(x, y + 1, 24, 13, '#581428')
    oval(x, y + 2, 23, 12, '#af281b')
    oval(x, y + 1, 21, 10, '#701324')
    for (let i = 0; i < 105; i++) {
      const u = random(41) - 20
      const v = random(21) - 10
      if (u * u / 4 + v * v > 92) continue
      r(x + u, y + v, 1 + random(3), 1 + random(2), pick(['#c32816', '#ff531b', '#ef9131', '#ffa540', '#ffe996', '#450f24']))
    }
    for (let i = 0; i < 9; i++) {
      const u = x + random(20) - 12
      const v = y + random(9) - 6
      r(u, v, 4, 4, '#425423')
      r(u, v, 4, 2, '#8cb634')
      r(u + 1, v, 2, 1, '#d2df47')
    }
    r(x - 19, y + 7, 5, 1, '#ffca6b')
    r(x - 15, y + 8, 3, 1, '#ffca6b')
    if (seaside) {
      oval(x + 10, y - 7, 11, 8, '#365e33')
      oval(x + 10, y - 8, 10, 7, '#cced62')
      oval(x + 10, y - 8, 8, 6, '#a1cd35')
      for (let i = 0; i < 6; i++) line(x + 10, y - 8, x + 10 + 8 * Math.cos(i * 1.047), y - 8 + 6 * Math.sin(i * 1.047), '#fdffb1')
    }
  }

  function bottle(x, y) {
    shadow(x + 4, y + 62, 24, 10)
    for (const outline of [true, false]) for (let i = 63; i >= 0; i--) {
      const a = i > 58 ? 17 : i > 29 ? 19 : i > 15 ? 6 + Math.round(Math.sqrt(169 - (29 - i) ** 2 + 27)) : 7
      if (outline) {
        oval(x, y + i, a + 1, 6, ink)
        continue
      }
      oval(x, y + i, a, 5, i >= 59 ? '#153036' : '#194343')
      oval(x - 3, y + i, a - 3, 5, '#236066')
      oval(x - 4, y + i, a - 5, 5, '#418584')
      if (a > 10) oval(x - a + 6, y + i, 4, 4, '#81ab92')
    }
    for (const j of [0, 4]) {
      oval(x, y + j, 11, 5, ink)
      oval(x, y + j, 10, 4, '#417775')
      oval(x - 2, y + j, 7, 4, '#82af8c')
      oval(x, y + j, 7, 2, '#173035')
    }
    r(x - 6, y + 7, 2, 7, '#d7db99')
    r(x - 14, y + 27, 2, 9, '#d7db99')
    for (let i = -12; i <= 12; i++) {
      const w = 12 - Math.abs(i)
      r(x - w - 3, y + 45 + i, w * 2 + 1, 1, '#ee562f')
      if (w >= 2) r(x - w - 1, y + 45 + i, w * 2 - 3, 1, '#a4202c')
    }
    r(x - 7, y + 40, 9, 2, '#ffc657')
    r(x - 6, y + 44, 7, 2, '#ffc657')
    r(x - 4, y + 41, 2, 10, '#ffc657')
    r(x - 8, y + 49, 11, 2, '#ffc657')
  }

  // Ruffled lettuce is built up from overlapping lobes around a stem.
  function leaf(x, y, dx, dy) {
    const tips = [[0.36, 0, 8], [0.55, 6, 7], [0.57, -6, 7], [0.8, 6, 7], [0.82, -6, 8], [1, 0, 8]]
    for (const [pad, color] of [[1, '#223227'], [0, '#31612c'], [-2, '#659329'], [-4, '#a0c12f']]) {
      for (const [f, side, radius] of tips) {
        oval(x + dx * f - Math.sign(dy) * side, y + dy * f + Math.sign(dx) * side / 2 + Math.min(0, pad) / 2,
          radius + pad, radius + pad - 1, color)
      }
    }
    line(x, y, x + Math.round(dx * 0.85), y + Math.round(dy * 0.85), '#c5da55', 2)
    line(x, y, x + Math.round(dx * 0.53), y + Math.round(dy * 0.53), '#ffea9a', 3)
  }

  function beef(x, y) {
    for (let i = 29; i >= 0; i--) oval(x + i, y - Math.floor(i * 0.7), 10, 9, '#51162c')
    for (let i = 29; i >= 0; i--) {
      const u = x + i
      const v = y - Math.floor(i * 0.7)
      oval(u, v, 9, 8, '#ac2a42')
      oval(u, v - 2, 9, 6, '#ec4650')
      oval(u - 1, v - 4, 7, 4, '#ff7770')
      oval(u - 2, v - 6, 5, 2, '#ffafa0')
      if ((i + 3) % 12 < 4) {
        oval(u, v, 9, 8, '#cc6e6c')
        oval(u, v - 2, 9, 6, '#ffd6ac')
        oval(u - 2, v - 5, 6, 3, '#ffebc3')
      }
    }
    for (const [w, h, color] of [[9, 8, '#d36570'], [8, 7, '#ffb199'], [7, 6, '#e84757'], [6, 5, '#b92946'], [4, 4, '#ff977f'], [3, 3, '#8d1c37'], [2, 2, '#551532']]) {
      oval(x, y, w, h, color)
    }
    r(x - 7, y - 4, 3, 2, '#ffd5a5')
    r(x - 4, y - 6, 6, 2, '#ffebc8')
    r(x + 3, y - 5, 3, 2, '#ffcfa7')
    r(x + 3, y + 1, 4, 2, '#fa5b5c')
  }

  function mushroom(x, y) {
    oval(x, y + 2, 15, 12, ink)
    oval(x, y + 2, 14, 11, '#733228')
    oval(x, y, 14, 10, '#ab542b')
    oval(x + 1, y - 2, 11, 8, '#d57738')
    oval(x, y - 3, 9, 6, '#bd6031')
    for (const [u, v] of [[-8,-4], [8,5], [-8,5], [8,-4], [-1,-7], [1,7]]) {
      line(x, y - 3, x + u, y + v - 3, '#7f3323', 2)
      line(x, y - 2, x + u, y + v - 2, '#ffdc8b', 2)
      line(x, y - 2, x + Math.round(u / 2), y + Math.round(v / 2) - 2, '#fff5bc', 3)
    }
    r(x - 11, y, 2, 2, '#ed9551')
    r(x - 9, y - 3, 2, 1, '#ffc37c')
  }

  function tofu(x, y) {
    for (const outline of [true, false]) for (let j = 13; j >= 0; j--) {
      for (let i = -8; i <= 8; i++) {
        const w = Math.round((8 - Math.abs(i)) * 1.7)
        if (outline) {
          r(x - w - 2, y + i + j, 2 * w + 4, 1, ink)
          continue
        }
        r(x - w, y + i + j, w, 1, j ? '#e89a44' : '#ffe28b')
        r(x, y + i + j, w, 1, j ? '#b7592e' : '#ffe28b')
      }
    }
    line(x - 13, y, x, y + 8, '#ffca54')
    line(x + 13, y, x, y + 8, '#fff1a1')
    r(x - 6, y - 1, 3, 2, '#dda24b')
    r(x + 5, y + 1, 2, 1, '#e58b2b')
    r(x + 3, y + 10, 2, 2, '#984128')
  }

  function pepper(x, y, d) {
    for (const outline of [true, false]) for (let i = 0; i < 24; i++) {
      const a = Math.round(i / 6)
      const b = Math.ceil(i / 7)
      const u = x + i * d
      const v = y - Math.round(Math.sin(i / 9) * 6)
      if (outline) {
        oval(u, v, a + 1, b + 1, ink)
        continue
      }
      oval(u, v, a, b, '#ad172b')
      if (a > 1) oval(u, v - 1, a - 1, b - 2, '#ef341d')
    }
    line(x + 11 * d, y - 7, x + 19 * d, y - 7, '#ff9036')
    line(x + 23 * d, y - 6, x + 27 * d, y, '#658126', 2)
    line(x + 26 * d, y - 3, x + 31 * d, y - 4, '#99b328')
  }

  function teapot(x, y) {
    shadow(x, y + 21, 28, 12)
    // Loop handle and tapered spout, behind the porcelain body.
    for (const outline of [true, false]) {
      for (let j = -20; j <= 20; j++) {
        const h = Math.round(Math.sqrt(1 - (j / 20) ** 2) * 26)
        if (outline) r(x + j, y - 9 - h, 4, 6, ink)
        else r(x + j + 1, y - 8 - h, 2, 2, gold)
      }
      for (let i = 0; i < 19; i++) {
        const dy = Math.round(17 * (i / 19) ** 2)
        const h = 14 - Math.round(i / 2)
        if (outline) r(x - 20 - i, y - dy - 2, 3, h + 1, ink)
        else {
          r(x - 19 - i, y - dy, 2, h - 2, edge)
          r(x - 19 - i, y - dy, 2, 2, white)
        }
      }
    }
    oval(x - 37, y - 15, 4, 2, white)
    oval(x - 37, y - 15, 3, 1, ink)
    oval(x, y, 28, 23, ink)
    oval(x, y, 27, 21, trim)
    oval(x - 2, y - 1, 25, 20, edge)
    oval(x - 6, y - 3, 21, 17, white)
    oval(x - 2, y - 14, 17, 6, trim)
    oval(x - 2, y - 16, 16, 5, white)
    oval(x - 2, y - 20, 5, 3, trim)
    r(x - 5, y - 22, 3, 1, '#fff5dc')
    line(x - 5, y + 5, x - 15, y + 2, trim)
    line(x + 1, y + 3, x + 11, y, trim)
    oval(x - 14, y + 1, 3, 1, trim)
    oval(x - 12, y + 5, 2, 2, trim)
    oval(x + 7, y - 1, 2, 2, trim)
    oval(x + 9, y + 3, 3, 1, trim)
    for (let i = 0; i < 6; i++) oval(x - 4 + 6 * Math.sin(i * 1.047), y + 3 + 6 * Math.cos(i * 1.047), 2, 2, trim)
    oval(x - 4, y + 3, 3, 3, gold)
    r(x - 21, y - 7, 2, 6, '#ffffffaf')
  }

  function coconut(x, y) {
    shadow(x, y + 19, 32, 16)
    oval(x, y, 31, 26, ink)
    oval(x, y, 30, 25, '#445a25')
    oval(x - 3, y - 1, 27, 24, '#84a720')
    oval(x - 8, y - 3, 21, 21, '#b7cc38')
    oval(x - 15, y - 4, 6, 16, '#e5df64')
    oval(x - 2, y - 13, 25, 13, '#eaaf5c')
    oval(x - 2, y - 14, 23, 12, '#fff2bd')
    oval(x - 2, y - 15, 13, 7, '#ac6439')
    oval(x - 2, y - 13, 12, 5, '#7c4533')
    line(x - 3, y - 14, x - 16, y - 43, '#f76456', 3)
    line(x - 16, y - 43, x - 30, y - 47, '#f76456', 3)
    for (let i = 0; i < 5; i++) line(x - 3 - i * 3, y - 15 - i * 6, x - 1 - i * 3, y - 16 - i * 6, '#ffedb3', 2)
    for (let i = 0; i < 6; i++) oval(x + 18 + 6 * Math.sin(i * 1.047), y - 9 + 6 * Math.cos(i * 1.047), 4, 4, '#ff796d')
    oval(x + 18, y - 9, 4, 4, '#ffdf45')
  }

  function teacup(x, y, lid) {
    if (lid) dish(x, y + 14, 26, 11, 4)
    if (room === 11) {
      dish(x, y + 17, 27, 13, 4)
      oval(x, y + 18, 12, 5, trim)
    }
    dish(x, y, 22, 12, lid || room === 11 ? 17 : 26)
    if (lid) {
      oval(x, y - 2, 19, 10, trim)
      oval(x, y - 4, 17, 9, white)
      oval(x, y - 10, 7, 4, trim)
      oval(x, y - 11, 5, 2, edge)
    } else {
      oval(x, y + 1, 17, 8, '#7d3122')
      oval(x + 1, y + 2, 15, 7, '#b55c14')
      oval(x + 2, y + 3, 13, 5, room === 10 ? '#fff1b5' : room === 11 ? '#f8a422' : '#e08b24')
      r(x - 13, y + 3, 4, 1, '#ffce6b')
      r(x - 10, y + 4, 6, 1, '#ffce6b')
    }
  }

  if (room === 11) {
    // A beeswax candle in a low brass saucer.
    shadow(57, 113, 26, 9)
    oval(53, 110, 23, 10, ink)
    oval(53, 108, 22, 9, gold)
    oval(53, 108, 20, 7, '#914627')
    oval(53, 110, 14, 5, '#592625')
    r(43, 81, 21, 28, '#ad5025')
    oval(53, 109, 10, 4, '#ad5025')
    r(44, 82, 18, 27, '#ffc05d')
    r(47, 83, 7, 27, '#ffe59e')
    oval(53, 81, 10, 4, '#fff4c0')
    oval(53, 81, 6, 2, '#ffc753')
    r(52, 76, 2, 6, ink)
    glow(53, 70, 38, '#ff8b16be')
    oval(53, 71, 5, 7, '#ffae28')
    oval(54, 66, 3, 7, '#ffce53')
    oval(53, 72, 3, 5, '#fffece')
  }

  if (room === 0 || room === 8 || room === 9) {
    bottle(-19, 60)
    bottle(498, 59)
    teacup(446, 103, false)
  } else if (seaside) {
    coconut(477, 104)
  } else {
    teapot(490, 99)
    teacup(440, 114, [2, 3, 5].includes(room))
  }
  sauce(44, 153)

  if (room === 0 || room === 8 || room === 13) {
    pepper(112, 174, -1)
    pepper(95, 183, 1)
    pepper(431, 151, 1)
  } else if (blossoms || seaside || room === 2) {
    for (const [x, y] of [[93, 175], [108, 169], [114, 181], [440, 150]]) {
      const color = blossoms ? '#ffacaf' : '#eebd44'
      for (let i = 0; i < 5; i++) oval(x + 4 * Math.sin(i * 1.26), y + 3 * Math.cos(i * 1.26), 3, 2, color)
      oval(x, y, 2, 1, '#fff3ac')
    }
  }
  sauce(498, 154)
  for (let i = 0; i < 36; i++) {
    const x = pick([70, 385]) + random(53)
    const y = random(126) + 151
    r(x, y + 1, 2, 1, '#360a19')
    r(x, y, 2, 1, pick(['#cf6925', '#d08e41', '#9f4037']))
  }

  dish(51, 228, 66, 37, 11)
  for (let i = 0; i < 6; i++) leaf(8 + i * 18, 221, 6 * i - 10, -18 + Math.abs(3 - i) * 5)
  if (stage === 0 || stage === 6 || stage === 9 || stage === 27) {
    for (let i = 0; i < 4; i++) beef(i * 20 + 7, 224 - i)
    for (let i = 0; i < 4; i++) beef(i * 21 + 12, 246 - i)
  } else if (kind === 'galaxy') {
    drawFood(ctx, 'crab', 52, 213, 0, 1.55)
    drawFood(ctx, 'shrimp', 17, 224, .36, 1.23)
    drawFood(ctx, 'shrimp', 89, 224, -.82, 1.23)
    for (let i = 0; i < 3; i++) drawFood(ctx, 'scallop', 21 + i * 31, 238 - 3 * Math.abs(i - 1), (i - 1) * .55, 1.12)
  } else {
    for (let i = 0; i < 3; i++) drawFood(ctx, items[1], 21 + i * 32, 212, (i - 1) * .38, 1.42)
    for (let i = 0; i < 3; i++) drawFood(ctx, items[0], 16 + i * 34, 235, i * .26, 1.52)
    drawFood(ctx, items[2], 46, 243, -.42, 1.12)
  }

  if ([1, 4, 7, 9, 10, 13].includes(room)) {
    // A low bamboo steamer with two bands around the rim.
    shadow(464, 242, 62, 35)
    for (let j = 20; j >= 0; j--) oval(464, 217 + j, 63, 36, ink)
    for (let j = 19; j >= 0; j--) {
      oval(464, 217 + j, 61, 35, j % 12 < 4 ? '#803820' : '#cd7636')
      oval(456, 217 + j, 49, 35, j % 12 < 4 ? '#b05427' : '#eb974a')
    }
    for (let i = -56; i <= 56; i += 19) {
      const y = 217 + Math.round(35 * Math.sqrt(1 - (i / 61) ** 2))
      r(464 + i, y, 2, 18, '#8a402b')
      r(465 + i, y, 1, 17, '#fec570')
    }
    oval(464, 217, 62, 36, '#f6c172')
    oval(464, 217, 58, 33, '#7e3726')
    oval(464, 220, 55, 30, '#b76632')
    for (let i = -48; i <= 48; i += 6) {
      const w = Math.round(29 * Math.sqrt(1 - (i / 55) ** 2))
      r(464 + i, 220 - w, 2, 2 * w, '#d89747')
    }
  } else {
    dish(464, 221, 66, 37, 11)
  }
  if (stage === 0) {
    for (let i = 0; i < 6; i++) leaf(424 + i * 16, 217, 6 * i - 17, -23 + Math.abs(3 - i) * 5)
    leaf(422, 228, -13, -22)
    leaf(437, 232, -15, -34)
    leaf(446, 235, 10, -38)
    tofu(468, 196)
    tofu(491, 204)
    tofu(507, 216)
    mushroom(456, 214)
    mushroom(484, 223)
    mushroom(455, 238)
    mushroom(494, 236)
  } else if (kind === 'galaxy') {
    for (let i = 0; i < 5; i++) leaf(422 + i * 20, 215, (i - 2) * 6, -19)
    for (let i = 0; i < 3; i++) drawFood(ctx, 'corn', 445 + i * 25, 207, i * .6, 1.23)
    drawFood(ctx, 'bok', 431, 219, -.43, 1.48)
    drawFood(ctx, 'bok', 442, 231, .11, 1.37)
    mushroom(465, 220)
    mushroom(493, 222)
    mushroom(478, 235)
  } else {
    for (let i = 0; i < 4; i++) {
      leaf(430 + i * 23, 215, 8 * i - 12, -18 + Math.abs(2 - i) * 4)
      drawFood(ctx, items[3], 426 + i * 26, 208 - 3 * (i % 2), -.75 + i * .4, 1.2)
    }
    drawFood(ctx, items[4], 431, 221, -.45, 1.52)
    drawFood(ctx, items[5], 468, 222, 1.2, 1.5)
    drawFood(ctx, items[6], 501, 226, .3, 1.53)
    drawFood(ctx, items[2], 447, 236, .25, 1.25)
    drawFood(ctx, items[2], 482, 237, -.23, 1.25)
  }

  // Lacquered chopsticks on a little porcelain rest.
  shadow(408, 264, 12, 7)
  oval(408, 261, 11, 6, ink)
  oval(408, 261, 10, 5, '#726079')
  oval(408, 259, 10, 4, '#f5d5ab')
  for (const offset of [0, 9]) {
    const x = 371 + offset
    const y = 235 - offset / 2
    line(x, y, x + 114, y + 81, '#2a0d20aa', 5)
    line(x, y - 4, x + 114, y + 77, ink, 5)
    line(x + 1, y - 3, x + 115, y + 78, room ? frame : '#b33226', 3)
    line(x + 1, y - 3, x + 114, y + 77, room ? gold : '#fc863b')
    for (const i of [59, 63, 92, 96]) line(x + i, y - 1 + i * 0.71, x + i + 2, y - 4 + i * 0.71, '#ffc352', 2)
  }

  // Further place settings visible on wide or tall windows.
  dish(-109, 176, 53, 31, 10)
  for (let i = 0; i < 6; i++) leaf(-134 + i * 10, 174, 10 * i - 20, -22)
  for (let i = 0; i < 3; i++) tofu(-133 + 24 * i, 171)
  dish(622, 155, 55, 31, 10)
  for (let i = 0; i < 3; i++) beef(582 + 21 * i, 152)
  for (let i = 0; i < 3; i++) beef(595 + 21 * i, 167)
  sauce(565, 235)
  sauce(-62, 250)
  pepper(107, 302, 1)
  pepper(122, 318, 1)
  dish(23, 343, 56, 31, 10)
  for (let i = 0; i < 5; i++) mushroom(-8 + i * 15, 328 + (i % 2) * 18)
  sauce(507, 328)

  const vignette = ctx.createRadialGradient(256, 138, 119, 256, 138, 384)
  vignette.addColorStop(0, '#2b071700')
  vignette.addColorStop(0.54, night ? '#25071f26' : '#25071f0d')
  vignette.addColorStop(1, '#170825a4')
  r(-200, 0, 912, 384, vignette)
  return canvas
}

export function drawTavern(ctx, t, width = 512, height = 288, region = 0, dish = 0) {
  const room = region === 9 && dish ? 11 + dish : region
  const stage = region * 3 + dish
  if (backdrop?.stage !== stage) {
    backdrop = paintTavern(room, stage)
    backdrop.stage = stage
  }
  const left = Math.floor((512 - width) / 2)
  ctx.drawImage(backdrop, left + 200, 0, width, height, left, 0, width, height)
  ctx.save()
  if (room === 11) {
    const { glow, r } = painting(ctx)
    glow(53, 68, 34 + 3 * Math.sin(t * 8), '#ffce585f')
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 24; j++) {
        const h = (j + 7 * t + i * 11) % 24
        ctx.globalAlpha = .32 * Math.sin(h / 24 * Math.PI)
        r(432 + i * 8 + 2 * Math.sin(h * .31 + t * 2 + i), 112 - h, 2, 1, '#fff2ce')
      }
    }
    ctx.globalAlpha = 1
  }
  if (room === 0 || room === 2) for (const x of lampPosts) {
    if (x < left - 60 || x > left + width + 60) continue
    const glow = ctx.createRadialGradient(x, 23, 1, x, 23, 53)
    glow.addColorStop(0, room === 2 ? '#ff6b1e55' : '#ffcb5099')
    glow.addColorStop(1, '#ff550000')
    ctx.fillStyle = glow
    ctx.globalAlpha = .52 + .19 * Math.sin(t * 2 + x) + .12 * Math.sin(t * 5 - x)
    ctx.fillRect(x - 53, 0, 106, 77)
  }
  const snow = room === 2 || room === 7 || room === 10 || stage === 33
  const petals = room === 3 || room === 9
  ctx.fillStyle = snow ? '#ffffff' : petals ? '#ff92ac' : '#ffdb77'
  const falling = snow || petals
  for (let i = 0; i < 52; i++) {
    const phase = (i * 0.217 + t * 0.19) % 1
    ctx.globalAlpha = .7 * Math.sin(Math.PI * phase)
    ctx.fillRect(Math.round(i * 161 % 601 - 48 + Math.sin(phase * 7 + i) * 5), Math.round(falling ? phase * 67 : 77 - phase * 74), falling ? 2 : 1, 1)
  }
  ctx.restore()
}
