import { painting } from '../painting.js'

const { sin, cos, round, abs, sqrt, PI } = Math
const ink = '#241321'
const bone = '#fff1ce'
const white = '#fffceb'
const brass = ['#5a291b', '#9a4c23', '#cb7322', '#ed9c28', '#ffd55a', '#fff6b4']
const steel = ['#27303f', '#4f5759', '#858b92', '#a7b3b4', '#e4ebe9', '#fff9ce']
const copper = ['#4c1a22', '#8c2c24', '#b9422c', '#ed7741', '#ffa975', '#ffe5a9']
const cobalt = '#1c3f79'
const glaze = ['#7d5049', '#bf8965', '#e7bc8c', '#ffdfac', '#fff1ce', white]
const jade = ['#18423c', '#256c57', '#579b77', '#8ac89c', '#d0e4a6', '#fff6be']
const iron = ['#1b1421', '#302532', '#473843', '#5d5258', '#857575', '#bc9b84']
const clay = ['#431823', '#6e2c21', '#a24d29', '#c6753d', '#ec9e5c', '#ffc781']
const lacquer = ['#310f20', '#5d1720', '#951c20', '#bd3521', '#ef6831', '#ffae52']
const pots = new Map()

function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 248
  return canvas.getContext('2d')
}

// Hard-edged bands for specular highlights on metal, broad ones on clay.
function finish(c, colors, metal = false) {
  const g = c.createLinearGradient(120, 0, 392, 0)
  const bands = metal
    ? [[0,0],[5,1],[9,3],[12,5],[15,4],[18,2],[23,1],[29,2],[34,4],[40,5],[42,3],[45,2],[54,1],[61,3],[65,2],[68,1],[81,0],[85,2],[91,4],[95,2],[98,0]]
    : [[0,0],[6,1],[13,2],[23,3],[32,4],[42,3],[60,2],[81,1],[96,0]]
  for (let i = 0; i < bands.length; i++) {
    const [start, tone] = bands[i]
    g.addColorStop(start / 100, colors[tone])
    g.addColorStop((bands[i + 1]?.[0] ?? 100) / 100, colors[tone])
  }
  return g
}

function makePot(index) {
  const back = layer(), rim = layer()
  const { r, line, oval, glow, random, pick } = painting(back)
  const hot = []
  const gold = finish(back, brass, true)
  const silver = finish(back, steel, true)
  const red = finish(back, copper, true)
  const charcoal = finish(back, iron)
  const ivory = finish(back, glaze)
  const pottery = finish(back, clay)
  const green = finish(back, jade)
  const vermilion = finish(back, lacquer)

  // Horizontal sections are placed by the front edge visible from the table.
  function turn(width, front, color, h = round(width * .57)) {
    oval(256, front - h, width, h, color)
  }

  function around(width, front, count, draw) {
    for (let i = -count; i <= count; i++) {
      const a = i * 1.23 / count
      draw(256 + round(width * sin(a)), front - round(width * .57 * (1 - cos(a))), i, a)
    }
  }

  function pair(draw) {
    for (const d of [-1, 1]) {
      back.save()
      if (d > 0) {
        back.translate(513, 0)
        back.scale(-1, 1)
      }
      draw()
      back.restore()
    }
  }

  function rail(points, width, colors) {
    for (const [pad, color] of [[2, ink], [0, colors[1]], [-1, colors[3]], [-2, colors[5]]]) {
      const size = pad === -2 ? 2 : width + pad * 2
      const x = Math.floor(width / 2) + (pad === 2 ? 2 : 0)
      for (let i = 1; i < points.length; i++) {
        const [a, b] = points[i - 1], [u, v] = points[i]
        line(a - x, b - x, u - x, v - x, color, size)
      }
    }
  }

  function fire(x, y, w, h) {
    oval(x, y, w + 1, h + 1, ink)
    oval(x, y, w, h, '#862016')
    hot.push([x, y, w, h])
  }

  function flower(x, y, size, petals, color, center) {
    for (let j = 0; j < petals; j++) {
      const a = j * 2 * PI / petals
      line(x, y, x + cos(a) * size, y + sin(a) * size, color, 2)
    }
    oval(x, y, 2, 2, center)
  }

  // Draw the rolled edge once, then cut out its rear half for the foreground pass.
  function lip(...rings) {
    const p = painting(rim)
    for (const [w, y, color] of rings) p.oval(256, y, w, round(w * .57), color)
    back.drawImage(rim.canvas, 0, 0)
    rim.clearRect(0, 0, 512, 131)
    rim.globalCompositeOperation = 'destination-out'
    p.oval(256, 131, 124, 71, ink)
    rim.globalCompositeOperation = 'source-over'
  }

  oval(256, 195, 139, 51, '#31112255')
  oval(256, 203, 117, 43, '#260f1e82')
  glow(256, 202, 44, '#ffa32765')

  switch (index) {
    case 12: { // Hainan coconut chicken. Leaf-painted ivory ware, cane-wound grips.
      turn(96, 245, ink, 36)
      turn(94, 243, '#8d3c1c', 36)
      turn(93, 240, '#e49c4c', 36)
      around(92, 236, 10, (x, y, i) => {
        line(x, y - 5, x + (i % 2 ? 3 : -3), y + 2, '#743720', 2)
        if (i % 2 === 0 && abs(i) < 6) fire(x + 4, y - 1, 4, 3)
      })
      pair(() => {
        rail([[136,113],[106,118],[103,144],[136,151]], 9, glaze)
        for (let i = 0; i < 7; i++) {
          const x = 100 - round(i / 2)
          r(x, 118 + i * 4, 14, 4, '#74391f')
          r(x + 1, 118 + i * 4, 12, 3, '#e99c42')
          r(x + 2, 118 + i * 4, 6, 1, '#ffe49a')
        }
      })
      turn(103, 231, ink)
      turn(113, 229, glaze[1])
      turn(125, 226, ivory)
      turn(130, 222, ivory)
      around(126, 217, 4, (x, y, i) => {
        if (abs(i) >= 3) return
        line(x - 2, y + 5, x + 2, y - 3, '#754523', 2)
        for (const d of [-1, 1]) {
          for (let k = 0; k < 3; k++) {
            line(x + 2, y - 3, x + 2 + d * 7, y - 6 + k * 3, '#168459', 2)
            line(x + 2 + d * 7, y - 6 + k * 3, x + d * 11, y - 5 + k * 4, '#2b6540')
          }
        }
        r(x, y - 2, 3, 2, '#e6a031')
      })
      lip([134,133,ink],[133,132,jade[1]],[133,129,green],[131,128,white],[129,128,jade[2]],[128,129,bone],[125,130,glaze[1]])
      break
    }
    case 13: { // Wenchang. Round-bellied sand pot with a hollow clay handle and wire binding.
      turn(83, 246, ink, 29)
      turn(81, 244, charcoal, 28)
      for (let i = -2; i <= 2; i++) fire(256 + i * 19, 238 - i * i, 6, 3)
      pair(() => {
        oval(126, 144, 18, 13, ink)
        oval(126, 142, 16, 12, clay[2])
        oval(126, 138, 15, 9, clay[4])
      })
      turn(91, 232, ink)
      turn(114, 231, clay[0])
      turn(128, 228, clay[1])
      turn(135, 224, pottery)
      turn(137, 221, pottery)
      for (let i = 0; i < 220; i++) {
        const a = (random(240) - 120) * .01
        r(256 + 134 * sin(a), 132 + 76 * cos(a) + random(13), 1 + random(2), 1, pick(['#fcc686', '#77271d']))
      }
      for (let i = -6; i <= 6; i++) {
        const a = i * .22
        line(256 + 137 * sin(a), 136 + 76 * cos(a), 256 + 123 * sin(a), 153 + 72 * cos(a), iron[0], 2)
        line(256 + 137 * sin(a), 136 + 76 * cos(a), 256 + 123 * sin(a), 153 + 72 * cos(a), iron[4])
      }
      around(137, 217, 140, (x, y) => {
        r(x - 1, y, 3, 2, iron[0])
        r(x - 1, y, 3, 1, steel[2])
      })
      rail([[133,127],[103,106]], 14, clay)
      oval(104, 107, 8, 10, ink)
      oval(104, 106, 7, 9, clay[4])
      oval(104, 106, 5, 6, clay[0])
      lip([132,134,ink],[131,132,'#54201c'],[132,129,pottery],[130,128,clay[5]],[129,128,'#5a2019'],[125,130,'#883524'])
      break
    }
    case 14: { // Seafood side stove. Wide black pan and stainless-steel lifting loops.
      turn(96, 245, ink, 32)
      turn(94, 243, silver, 32)
      turn(93, 240, iron[1], 32)
      turn(91, 237, steel[2], 32)
      for (let i = -3; i <= 3; i++) fire(256 + i * 18, 231 - round(i * i * .72), 7, 4)
      pair(() => {
        rail([[139,107],[116,99],[101,112],[102,141],[119,157],[136,146]], 6, steel)
        r(97, 111, 10, 31, ink)
        r(98, 112, 8, 29, brass[2])
        r(99, 113, 4, 27, brass[4])
        for (let y = 115; y < 140; y += 5) r(98, y, 8, 1, brass[0])
      })
      turn(108, 224, ink)
      turn(124, 220, charcoal)
      turn(131, 215, '#26313c')
      around(125, 214, 9, (x, y, i) => {
        if (i % 3) return
        for (let j = -3; j <= 3; j++) line(x, y + 2, x + j * 2, y - 4 + round(j * j * .32), steel[3])
        r(x - 2, y + 3, 5, 1, steel[4])
      })
      lip([134,132,ink],[133,131,silver],[132,129,steel[5]],[131,129,steel[1]],[129,129,iron[2]],[125,130,ink])
      break
    }
    case 15: { // Tongxiang prawn casserole. Black bean glaze pooling into amber drips.
      turn(108, 246, ink, 39)
      turn(106, 244, vermilion, 38)
      turn(102, 240, lacquer[1], 37)
      for (let i = -2; i <= 2; i++) fire(256 + 23 * i, 237 - i * i, 9, 3)
      pair(() => {
        rail([[130,112],[106,111],[103,145],[132,144]], 12, lacquer)
        r(98, 112, 11, 33, '#572326')
        r(99, 114, 3, 26, '#c05734')
        r(100, 114, 2, 7, '#ffcb85')
      })
      turn(115, 232, ink)
      turn(124, 229, '#4a2222')
      turn(133, 224, finish(back, ['#281820','#3f2827','#56302b','#6f382b','#8a4a31','#c46231']))
      around(131, 212, 50, (x, y) => {
        const h = 2 + random(9)
        r(x - 2, y - 8, 5, 10 + h, '#ae5022')
        r(x, y - 6, 3, 6 + h, '#f39033')
        r(x, y - 2, 1, 3, '#ffd376')
      })
      lip([137,134,ink],[136,132,'#3a1720'],[135,130,'#ad5831'],[134,128,'#e78239'],[131,128,'#592629'],[126,129,'#180e1b'])
      break
    }
    case 16: { // Huaiyang shredded tofu. Fluted celadon, lotus petals and gilt fretwork.
      turn(72, 245, ink, 26)
      turn(70, 243, gold, 26)
      turn(67, 240, green, 24)
      for (let i = -3; i <= 3; i++) fire(256 + 14 * i, 232 - round(i * i * .63), 4, 5)
      pair(() => {
        rail([[132,105],[105,114],[105,142],[132,154]], 7, brass)
        rail([[117,111],[117,126],[105,126],[105,136],[118,136],[118,149]], 5, brass)
      })
      turn(91, 226, ink)
      turn(106, 224, gold)
      turn(128, 222, jade[0])
      turn(127, 221, green)
      around(124, 221, 11, (x, y, i, a) => {
        const u = 256 + round(133 * sin(a))
        for (let j = -1; j <= 1; j++) {
          const dx = j * round(7 * cos(a))
          line(x, y, u + dx, y - 18, jade[j + 2], 3)
        }
        line(x, y - 1, u + 1, y - 14, jade[4])
        if (!(i % 2)) r(x - 1, y - 3, 3, 3, brass[4])
      })
      lip([135,132,ink],[134,131,gold],[133,130,green],[132,129,jade[5]],[131,128,jade[3]],[127,129,jade[1]],[125,130,brass[2]])
      break
    }
    case 17: { // Jiangnan chrysanthemum warmer. Red copper, chased flowers and ring pulls.
      turn(77, 245, ink, 24)
      turn(75, 242, red, 24)
      turn(73, 240, gold, 24)
      turn(67, 237, copper[1], 24)
      for (let i = -2; i <= 2; i++) fire(256 + 20 * i, 231 - i * i, 7, 4)
      pair(() => {
        const ring = []
        for (let i = 0; i <= 36; i++) ring.push([115 + cos(i * PI / 18) * 14, 142 + sin(i * PI / 18) * 16])
        rail(ring, 6, brass)
        oval(118, 122, 12, 11, ink)
        oval(118, 121, 10, 10, brass[1])
        flower(118, 121, 7, 12, brass[4], copper[2])
      })
      turn(91, 224, ink)
      turn(104, 222, gold)
      turn(116, 220, red)
      turn(130, 220, ink)
      turn(129, 219, '#8f2628')
      around(126, 214, 6, (x, y, i) => {
        flower(x, y, i % 2 ? 4 : 6, 12, i % 2 ? copper[4] : brass[4], brass[1])
      })
      lip([137,131,ink],[136,130,red],[135,128,brass[4]],[133,128,copper[2]],[132,129,gold],[128,129,red],[125,130,copper[0]])
      break
    }
    case 18: { // Jingzhou. Cobalt fish painted under a transparent porcelain glaze.
      turn(93, 246, ink, 32)
      turn(91, 244, cobalt, 31)
      turn(89, 241, ivory, 32)
      for (let i = -2; i <= 2; i++) fire(256 + 21 * i, 236 - i * i, 7, 3)
      pair(() => {
        oval(127, 127, 27, 22, ink)
        oval(127, 125, 26, 21, cobalt)
        oval(127, 125, 23, 18, bone)
        flower(114, 125, 7, 6, cobalt, white)
      })
      turn(99, 231, ink)
      turn(106, 229, cobalt)
      turn(118, 227, ivory)
      turn(126, 224, ivory)
      around(122, 217, 4, (x, y, i) => {
        if (abs(i) > 3) return
        oval(x - 2, y, 8, 4, cobalt)
        line(x - 3, y, x + 1, y - 5, cobalt, 2)
        for (let j = 0; j < 6; j++) r(x + 4 + j, y - j, 1, 2 * j + 1, cobalt)
        r(x - 8, y - 1, 2, 2, white)
        for (let j = 0; j < 3; j++) r(x - 15 + j, y - j * 3, 2, 1, cobalt)
      })
      lip([135,133,ink],[134,132,cobalt],[133,131,glaze[3]],[133,128,white],[130,128,cobalt],[128,128,bone],[126,129,cobalt],[125,130,glaze[1]])
      break
    }
    case 19: { // Changde earthen bozi. Wide mouth, bare throwing rings, no cast handles.
      turn(87, 246, ink, 29)
      turn(85, 244, '#502523', 29)
      turn(83, 242, pottery, 29)
      turn(81, 239, '#68271f', 29)
      for (let i = -2; i <= 2; i++) fire(256 + 25 * i, 233 - i * i, 10, 5)
      turn(79, 225, ink)
      turn(86, 224, '#6e2718')
      for (let i = 0; i <= 19; i++) {
        const width = 90 + round(i * 2.45)
        turn(width, 223 - i, i % 5 ? pottery : clay[1])
        for (let j = 0; j < 40; j++) {
          const a = (random(240) - 120) * .01
          r(256 + sin(a) * width, 223 - i - width * .57 * (1 - cos(a)), 2, 1,
            pick(['#ffb76a','#73351b','#ab5226']))
        }
      }
      lip([141,131,ink],[140,130,clay[0]],[140,127,pottery],[138,127,'#ffd497'],[136,127,'#ac5025'],[133,127,'#753625'],[131,128,clay[3]],[128,129,'#5c2017'])
      break
    }
    case 20: { // Gong'an beef burner. A two-legged alcohol stove and shallow steel basin.
      for (const x of [151, 330]) {
        r(x, 211, 31, 33, ink)
        r(x + 2, 214, 27, 27, steel[2])
        r(x + 3, 215, 10, 26, steel[4])
        r(x + 20, 216, 8, 25, steel[1])
        r(x + 1, 238, 29, 3, steel[0])
      }
      r(144, 205, 225, 25, ink)
      r(146, 207, 221, 20, silver)
      for (let i = 0; i < 14; i++) r(152 + 15 * i, 220, 9, 4, ink)
      turn(50, 245, ink, 12)
      turn(48, 243, silver, 12)
      turn(43, 240, steel[0], 11)
      fire(256, 232, 38, 7)
      pair(() => {
        rail([[132,110],[103,115],[103,153],[139,156]], 5, steel)
        r(96, 119, 15, 31, ink)
        r(98, 120, 11, 29, '#62241c')
        r(99, 121, 7, 27, '#ad4c1c')
        r(100, 122, 3, 23, '#ed9e40')
        for (const y of [119,145]) {
          r(97, y, 13, 5, steel[1])
          r(98, y, 9, 3, steel[4])
        }
      })
      turn(105, 223, ink)
      turn(120, 220, silver)
      turn(127, 215, steel[1])
      turn(129, 213, silver)
      lip([132,133,ink],[131,132,steel[1]],[132,130,silver],[131,129,white],[128,129,steel[2]],[126,129,steel[4]],[125,130,steel[0]])
      break
    }
    case 21: { // Northeast iron cauldron set into the red brick hearth.
      turn(138, 240, ink, 61)
      for (let j = 0; j < 3; j++) {
        const width = 138 + j * 4
        const y = 238 - j * 8
        turn(width, y, '#592421', 60)
        turn(width, y - 2, '#ac4430', 60)
        turn(width, y - 4, '#c3583b', 60)
        around(width, y, 12, (x, v, i, a) => {
          const u = 256 + round(width * sin(a + (j % 2) * .055))
          const row = y - round(60 * (1 - cos(a + (j % 2) * .055)))
          r(u, row - 8, 2, 8, '#672925')
          r(x - 2, v - 6, 5, 1, '#e37947')
        })
      }
      turn(148, 221, ink, 64)
      turn(147, 218, '#dfa06c', 64)
      turn(141, 215, '#753b2d', 63)
      turn(136, 214, ink, 65)
      oval(256, 235, 32, 11, ink)
      fire(256, 234, 28, 9)
      pair(() => {
        const arch = []
        for (let i = 0; i <= 28; i++) {
          const a = i * PI / 28
          arch.push([138 - 13 * sin(a) - 21 * cos(a), 127 - 41 * sin(a) - 12 * cos(a)])
        }
        rail(arch, 7, iron)
        oval(117, 113, 7, 6, iron[1])
        oval(116, 112, 4, 3, iron[3])
      })
      turn(133, 214, iron[1])
      lip([141,131,ink],[140,130,iron[0]],[139,129,charcoal],[136,128,iron[4]],[134,127,iron[1]],[131,127,iron[0]],[127,129,iron[2]],[125,130,ink])
      break
    }
    case 22: { // Jilin Ula charcoal cooker. Pierced pedestal, gilt bosses, blue inlay.
      turn(85, 246, ink, 27)
      turn(83, 244, gold, 26)
      turn(79, 241, brass[1], 26)
      turn(76, 239, red, 26)
      turn(69, 237, gold, 26)
      for (let i = -4; i <= 4; i++) {
        const x = 256 + i * 13, y = 229 - round(i * i * .53)
        oval(x, y, 6, 7, brass[0])
        fire(x, y, 4, 5)
      }
      pair(() => {
        rail([[133,113],[113,103],[101,111],[103,149],[113,158],[134,149]], 6, brass)
        for (const d of [-1, 1]) {
          oval(111, 130 + d * 16, 10, 7, brass[0])
          oval(111, 129 + d * 16, 9, 6, brass[4])
          oval(112, 130 + d * 16, 6, 4, '#127977')
          r(109, 128 + d * 16, 6, 1, '#87e0aa')
        }
        oval(107, 130, 10, 12, brass[0])
        flower(106, 129, 8, 8, brass[4], '#258282')
      })
      turn(85, 222, ink)
      turn(94, 221, red)
      turn(108, 219, gold)
      turn(120, 217, brass[0])
      turn(126, 215, gold)
      turn(130, 213, '#145952')
      around(128, 210, 12, (x, y, i) => {
        if (i % 2) {
          line(x - 4, y, x, y - 4, brass[4], 2)
          line(x, y - 4, x + 4, y, brass[4], 2)
          oval(x, y + 1, 2, 2, '#59cba5')
        } else {
          oval(x, y, 4, 4, brass[1])
          oval(x, y - 1, 3, 3, brass[4])
          r(x - 1, y - 3, 2, 2, white)
        }
      })
      lip([135,131,ink],[134,130,red],[134,128,gold],[132,127,brass[5]],[130,127,brass[1]],[129,128,gold],[127,128,copper[2]],[125,130,copper[0]])
      break
    }
    case 23: { // Yanbian ttukbaegi. Heavy dark stoneware with a stepped neck and wood trivet.
      turn(144, 246, ink, 66)
      turn(142, 244, clay[0], 66)
      turn(142, 241, clay[2], 66)
      turn(142, 238, clay[4], 66)
      for (let i = 0; i < 160; i++) {
        const a = (random(300) - 150) * .01
        const scale = .84 + random(16) * .01
        r(256 + 140 * sin(a) * scale, 172 + 66 * cos(a) * scale, 3 + random(5), 1, '#b96e36')
      }
      turn(128, 233, ink)
      turn(133, 229, '#170f1a')
      turn(137, 226, charcoal)
      turn(138, 223, '#31232b')
      turn(137, 220, '#17101c')
      turn(136, 218, iron[4])
      turn(136, 217, charcoal)
      turn(134, 214, '#1e1524')
      turn(129, 211, iron[2])
      lip([138,133,ink],[137,132,charcoal],[137,129,iron[0]],[136,128,iron[3]],[135,127,charcoal],[131,127,iron[1]],[127,128,iron[0]])
      break
    }
  }
  return { body: back.canvas, rim: rim.canvas, hot }
}

function pot(index) {
  if (!pots.has(index)) pots.set(index, makePot(index))
  return pots.get(index)
}

function coals(c, t, x, y, width, height) {
  for (let i = 1 - width; i < width; i++) {
    const h = round(height * sqrt(1 - (i / width) ** 2))
    const flicker = round(h * (.4 + .32 * sin(8 * t + i * .6) + .24 * cos(t * 13 + i * 1.2)))
    c.fillStyle = '#ee3a12'
    c.fillRect(x + i, y - flicker, 1, h + flicker)
    c.fillStyle = '#ff9813'
    c.fillRect(x + i, y + 1 - round(flicker * .52), 1, h - 1 + round(flicker * .52))
    c.fillStyle = '#fff995'
    c.fillRect(x + i, y + round(h * .4), 1, round(h * .5))
  }
}

export function drawBody(c, index, t) {
  const { body, hot } = pot(index)
  c.drawImage(body, 0, 0)
  for (const [x, y, w, h] of hot) coals(c, t + x, x, y, w, h)
  if (index === 21) {
    const { line, oval } = painting(c)
    for (let i = -1; i <= 1; i++) {
      const x = 256 + i * 13
      line(x - 5, 242, x + 3, 235, '#612420', 4)
      oval(x - 4, 243, 4, 3, ink)
      oval(x - 4, 243, 3, 2, '#bf522b')
      oval(x - 4, 243, 1, 1, '#f7a549')
    }
  }
}

export function drawRim(c, index) {
  c.drawImage(pot(index).rim, 0, 0)
}

let chimney
function ula() {
  const c = layer()
  const { oval, r, line } = painting(c)
  const gold = c.createLinearGradient(231, 0, 281, 0)
  for (const [at, tone] of [[0,0],[.13,2],[.22,5],[.38,3],[.58,2],[.75,1],[.88,3],[1,0]]) gold.addColorStop(at, brass[tone])
  for (const outline of [true, false]) for (let z = 0; z < 70; z++) {
    const w = z < 16 ? 32 - round(z * .65) : z < 55 ? 22 - round((z - 16) * .22) : 14 + round((z - 55) * .36)
    const y = 131 - z, h = round(w * .55)
    if (outline) oval(256, y, w + 1, h + 1, ink)
    else oval(256, y, w, h, gold)
  }
  for (const [y, width] of [[129,31],[116,23],[81,17],[65,20]]) {
    for (const [dy, color] of [[4,brass[0]],[2,brass[3]],[1,brass[5]],[0,brass[1]]]) {
      for (let x = -width; x <= width; x++) r(256 + x, y + dy + round(.55 * sqrt(width * width - x * x)), 1, 2, color)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = 256 + 8 * i, y = 111 - i * i
    line(x, y - 11, x - 3, y, brass[0], 2)
    line(x, y - 11, x + 3, y, brass[0], 2)
    oval(x, y, 3, 4, '#155250')
    oval(x, y, 2, 3, '#299589')
    r(x - 1, y - 2, 2, 1, '#91f4c9')
  }
  oval(256, 62, 21, 12, ink)
  oval(256, 61, 20, 11, gold)
  oval(256, 61, 18, 10, brass[5])
  oval(256, 61, 16, 9, brass[1])
  oval(256, 62, 15, 8, ink)
  oval(256, 65, 11, 4, '#841d16')
  return c.canvas
}

export function drawUlaChimney(c, t) {
  chimney ??= ula()
  c.drawImage(chimney, 0, 0)
  coals(c, t, 256, 65, 11, 4)
  const { r } = painting(c)
  for (let i = 0; i < 7; i++) {
    const rise = (i / 7 + t * .68) % 1
    const x = 255 + 8 * sin(i * 5 + t * 2)
    r(x, 65 - rise * 25, 1, 2, rise < .55 ? '#ffcf43' : '#fa852b')
  }
}
