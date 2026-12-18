import { painting } from '../painting.js'

const { abs, max, min, round, floor, sqrt, sin, cos, PI } = Math
const ink = '#211321'
const iron = ['#201721', '#2d2028', '#40303a', '#574144', '#805952', '#ad8176', '#e2b589']
const steel = ['#252536', '#3e3b4b', '#566279', '#8194a3', '#aebdc2', '#eaeada', '#fffae3']
const brass = ['#5b2a1f', '#8c4322', '#bf681f', '#e6962d', '#ffbf47', '#ffe272', '#ffffbd']
const gold = ['#6a3924', '#9f592a', '#c68635', '#e4a959', '#fcc875', '#ffe69e', '#fffbd9']
const copper = ['#471b1a', '#762518', '#a34422', '#d76330', '#f08743', '#ffba67', '#ffe7aa']
const enamel = ['#15202c', '#232d38', '#304655', '#486368', '#6e837a', '#9bb3ad', '#d6e1d9']
const ice = ['#1d3f5c', '#296b95', '#379ac2', '#61bfda', '#81e9ed', '#b8faff', '#fffef6']
const basalt = ['#1c1322', '#30202c', '#4b2c37', '#6f383c', '#a54731', '#ff6b24', '#ffd664']
let current
let chimney

function layer() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 288
  return c
}

function arc(dx, radius, height = radius * .57) {
  return round(height * sqrt(max(0, 1 - (dx / radius) ** 2)))
}

function reflection(u) {
  if (abs(u + .58) < .045 || abs(u - .31) < .028) return 2
  if (abs(u + .58) < .15 || abs(u - .31) < .093 || abs(u + .95) < .025) return 1
  if (u > .61 && u < .86 || abs(u + .3) < .065) return -1
  return 0
}

function forge(index) {
  const back = layer(), front = layer(), fire = []
  const c = back.getContext('2d')
  const f = front.getContext('2d')
  const { r, oval, line, glow, random, pick } = painting(c)
  const { r: rect, oval: dot, line: stroke } = painting(f)

  // Each silhouette is a turned section from lip to foot. The y coordinates
  // refer to its axis, so two equal radii make a straight wall.
  function turn(section, metal, texture = '') {
    const lower = Array(321).fill(-1)
    for (let k = 1; k < section.length; k++) {
      const [start, a] = section[k - 1]
      const [end, b] = section[k]
      for (let y = start; y <= end; y++) {
        const radius = round(a + (b - a) * (y - start) / (end - start))
        for (let x = -radius; x <= radius; x++) {
          const bottom = y + arc(x, radius)
          const prev = lower[x + 160]
          if (bottom <= prev) continue
          const u = x / radius
          const deep = y - section[0][0]
          let light = 3 + reflection(u) - (deep > 7 ? 1 : 0) - (deep > 19 ? 1 : 0)
          if (texture === 'hammer' && random(7) < 2) light += pick([-1, 1])
          if (texture === 'brushed') light += y % 5 === 0 ? 1 : 0
          if (texture === 'facets') light = 3 + round(sin(floor(u * 19) * 4.8)) - floor(deep / 25)
          if (texture === 'shell') light += round(1.2 * cos(Math.asin(u) * 36))
          if (texture === 'cast' && !random(12)) light--
          const top = prev === -1 ? y : prev
          r(256 + x, top, 1, bottom - top + 1, abs(x) === radius ? ink : metal[max(0, min(6, light))])
          lower[x + 160] = bottom
        }
      }
    }
    for (let i = 0; i < lower.length; i++) {
      if (lower[i] >= 0) r(i + 96, lower[i], 1, 2, ink)
    }
  }

  function band(y, a, h, metal, thickness = 2) {
    for (let x = -a; x <= a; x++) {
      const v = y + arc(x, a, h)
      const light = 3 + reflection(x / a)
      r(256 + x, v, 1, thickness + 2, metal[0])
      r(256 + x, v, 1, thickness, metal[light])
      r(256 + x, v, 1, 1, metal[light + 1])
    }
  }

  function lip(a, metal, rolled = false) {
    const b = round(.57 * a)
    for (let x = -a; x <= a; x++) {
      const outer = arc(x, a + .25, b)
      const inner = arc(x, 124.5, 71)
      const s = 3 + reflection(x / a)
      const w = outer - inner
      const u = x + 256
      r(u, 129 - outer, 1, w + 7, ink)
      r(u, 131 - outer, 1, w + 3, metal[s])
      r(u, 131 - outer, 1, 1, metal[min(6, s + 2)])
      if (inner) r(u, 131 - inner - 1, 1, 3, metal[s - 2])
      rect(u, 130 + inner, 1, w + 5, ink)
      if (!inner) rect(u, 130, 1, 2, metal[s])
      rect(u, 131 + inner, 1, w + 2, metal[s - 1])
      rect(u, 131 + inner, 1, w, metal[s])
      if (inner) rect(u, 131 + inner, 1, 1, metal[min(6, s + 2)])
      if (rolled && w > 2) rect(u, 130 + outer, 1, 1, metal[s + 1])
    }
  }

  function vents(y, n, spread, radius, color) {
    for (let j = -n; j <= n; j++) {
      const x = j * spread
      const v = y + arc(x, radius, 50)
      const w = round((spread - 5) * .45)
      oval(256 + x, v, w + 1, 5, ink)
      oval(256 + x, v, w, 3, color)
      fire.push([256 + x, v, w])
    }
  }

  function stud(x, y, metal, jewel) {
    dot(x, y, 3, 3, ink)
    dot(x, y, 2, 2, metal[3])
    dot(x - 1, y - 1, 1, 1, metal[6])
    if (jewel) dot(x, y, 1, 1, jewel)
  }

  function trivet(width, top, bottom, color) {
    const x = 256 - width
    for (const d of [-1, 1]) {
      const u = 249 + d * (width - 18)
      r(u, bottom - 4, 17, 8, ink)
      r(u + 2, bottom - 4, 11, 6, color[1])
    }
    r(x - 2, top, width * 2 + 4, bottom - top, ink)
    r(x, top, width * 2, bottom - top - 2, color[2])
    r(x, top, width * 2, 3, color[4])
    r(x + 3, top + 2, 3, bottom - top - 5, color[3])
    r(256 + width - 9, top + 3, 9, bottom - top - 5, color[1])
  }

  function gas(y, width) {
    oval(256, y - 20, width + 3, 25, ink)
    for (let x = -width; x <= width; x += 6) {
      const v = y - 11 + arc(x, width, 11)
      oval(256 + x, v, 2, 4, '#2e6ed5')
      r(255 + x, v - 3, 2, 4, '#90efff')
    }
  }

  function bail(a, b, metal, size) {
    for (let j = size; j > 0; j--) {
      for (let x = -a; x <= a; x++) {
        const v = 128 - arc(x, a, b)
        const h = abs(arc(abs(x) - 1, a, b) - arc(x, a, b))
        r(256 + x - j, v - j, 2 * j, 2 * j + h, j === size ? ink : j === 1 ? metal[4] : metal[1])
      }
    }
  }

  function grips(v, width, length, metal) {
    for (const d of [-1, 1]) {
      const x = 256 + d * 131
      const u = x + d * length
      for (const j of [4, 2, 1]) {
        const color = j === 4 ? ink : j === 2 ? metal[2] : metal[4]
        rect(min(x, u) - j, v - width - j, length + 2 * j, j * 2, color)
        rect(min(x, u) - j, v + width - j, length + 2 * j, j * 2, color)
        rect(u - j, v - width - j, 2 * j, 2 * width + j * 2, color)
      }
      for (const sign of [-1, 1]) stud(x, v + width * sign, metal)
    }
  }

  function loop(y, a, b, metal) {
    for (const d of [-1, 1]) {
      for (const j of [4, 2, 1]) {
        for (let v = -b; v <= b; v++) {
          const dx = arc(v, b, a)
          const gap = abs(dx - arc(abs(v) - 1, b, a))
          const u = 256 + d * (130 + dx)
          rect(u - j - (d < 0 ? gap : 0), y + v - j, 2 * j + gap, 2 * j,
            j === 4 ? ink : j === 2 ? metal[2] : metal[5])
        }
      }
      for (const sign of [-1, 1]) stud(256 + d * 130, y + b * sign, metal)
    }
  }

  oval(256, 210, 133, 36, '#260f2258')
  oval(256, 208, 114, 36, '#200e1d82')
  oval(256, 211, 97, 34, '#221021af')

  if (index === 24) {
    // Seasoned cast-iron wok on a round, firebrick charcoal brazier.
    turn([[170, 106], [182, 108], [190, 94]], copper)
    band(184, 104, 57, iron, 3)
    vents(184, 4, 15, 101, '#c63b15')
    turn([[131, 131], [139, 128], [161, 111], [176, 84], [188, 52]], iron, 'cast')
    band(138, 128, 73, iron)
    lip(131, iron, true)
    loop(127, 20, 18, iron)
    for (const d of [-1, 1]) {
      const u = 256 + d * 134
      rect(u - 4, 109, 9, 38, ink)
      rect(u - 2, 111, 5, 34, iron[3])
      for (const v of [113, 142]) stud(u, v, copper)
    }
  }

  if (index === 25) {
    // Polished divided fish bowl, flared shoulders and gilded fish handles.
    turn([[173, 99], [184, 102], [189, 94]], enamel)
    band(186, 99, 54, steel)
    gas(228, 83)
    turn([[131, 134], [140, 126], [154, 120], [171, 97]], steel, 'brushed')
    band(148, 122, 69, gold, 1)
    lip(134, steel)
    for (const d of [-1, 1]) {
      const u = 256 + d * 143
      for (const side of [-1, 1]) {
        for (let j = 0; j < 16; j++) {
          const w = round(sin(j / 15 * PI) * 3)
          const x = u + round(j * .55) * side
          rect(x - w - 1, 138 + j, w * 2 + 3, 1, ink)
          rect(x - w, 138 + j, w * 2 + 1, 1, gold[3])
          rect(x - w, 138 + j, w, 1, gold[5])
        }
      }
      dot(u + d * 10, 126, 5, 7, ink)
      dot(u + d * 10, 126, 4, 6, gold[3])
      for (let j = 0; j < 3; j++) stroke(u + d * 10, 123 + j * 3, u + d * 13, 125 + j * 3, gold[5])
      rect(u - 5, 106, 11, 3, ink)
      rect(u - 4, 107, 9, 2, gold[4])
      dot(u, 126, 12, 19, ink)
      dot(u, 126, 10, 17, gold[2])
      dot(u - d, 124, 9, 15, gold[4])
      dot(u - 2, 117, 3, 3, ink)
      rect(u - 3, 115, 2, 2, gold[6])
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 3; i++) {
          const x = u - 5 + 5 * i + (j % 2)
          dot(x, 124 + j * 4, 2, 2, gold[2])
          dot(x, 123 + j * 4, 2, 1, gold[6])
        }
      }
      stud(u - 11 * d, 133, gold, '#1f7b77')
    }
  }

  if (index === 26) {
    // The nine cells sit inside a circular copper cauldron with a broad flange.
    turn([[171, 111], [178, 113], [188, 96]], iron)
    band(179, 111, 60, copper)
    vents(185, 3, 20, 100, '#bc3518')
    turn([[131, 130], [142, 132], [156, 124], [172, 96]], copper, 'hammer')
    band(143, 131, 74, brass)
    band(153, 126, 71, iron, 1)
    lip(136, brass, true)
    grips(132, 14, 19, brass)
    for (const d of [-1, 1]) {
      const u = 256 + 41 * d
      for (const v of [60, 201]) {
        rect(u - 4, v - 4, 9, 8, ink)
        rect(u - 3, v - 3, 7, 6, brass[3])
        rect(u - 3, v - 3, 6, 2, brass[6])
      }
    }
  }

  if (index === 27) {
    // Low sukiyaki pan with a folded bail over a charcoal table grill.
    trivet(98, 188, 242, enamel)
    for (let i = -7; i <= 7; i++) {
      r(249 + i * 12, 227, 10, 10, ink)
      r(250 + i * 12, 230, 8, 6, '#82241c')
      fire.push([254 + i * 12, 233, 4])
    }
    r(162, 238, 186, 2, copper[2])
    bail(135, 78, iron, 3)
    turn([[131, 128], [142, 128], [149, 124]], iron, 'cast')
    lip(128, iron)
    for (const d of [-1, 1]) {
      const u = 256 + d * 132
      rect(u - 6, 122, 13, 17, ink)
      rect(u - 4, 124, 9, 13, iron[2])
      stud(u, 131, steel)
    }
  }

  if (index === 28) {
    // Wide Korean yellow aluminium stew pot and portable butane burner.
    trivet(101, 190, 241, steel)
    r(157, 224, 198, 13, steel[1])
    for (let j = 0; j < 15; j++) r(169 + j * 9, 226, 5, 8, ink)
    r(308, 226, 11, 5, '#db4330')
    oval(335, 230, 10, 8, ink)
    oval(335, 230, 7, 6, steel[3])
    line(331, 227, 338, 232, steel[0], 2)
    gas(221, 85)
    turn([[131, 131], [140, 129], [148, 123], [157, 108]], brass, 'brushed')
    band(141, 129, 73, gold, 1)
    lip(131, brass, true)
    grips(131, 9, 21, enamel)
    for (const d of [-1, 1]) {
      const u = 256 + 153 * d
      rect(u - 5, 117, 10, 29, ink)
      rect(u - 3, 119, 6, 25, iron[2])
      rect(u - 2, 121, 2, 19, iron[4])
    }
  }

  if (index === 29) {
    // Thai pedestal tureen, polished silver petal lobes and pointed gilt ears.
    turn([[191, 79], [195, 87], [198, 76]], steel)
    turn([[170, 89], [188, 68], [198, 76]], steel, 'shell')
    band(196, 78, 43, gold, 1)
    vents(181, 3, 15, 91, '#aa4319')
    turn([[131, 132], [145, 121], [155, 112], [174, 77]], steel, 'shell')
    band(139, 126, 71, gold, 1)
    lip(132, steel, true)
    for (const d of [-1, 1]) {
      const x = 256 + d * 134
      dot(x, 131, 9, 6, ink)
      dot(x, 131, 8, 5, gold[2])
      dot(x, 130, 6, 4, gold[4])
      for (let k = 0; k < 3; k++) {
        const u = x + 8 * k * d
        const v = 125 - 7 * k
        for (let j = 0; j < 26; j++) {
          const w = round(sin(j * PI / 25) * 7)
          const a = u + round((10 - j) * .35) * d
          rect(a - w - 1, v + j - 14, w * 2 + 3, 1, ink)
          rect(a - w, v + j - 14, w * 2 + 1, 1, gold[3])
          rect(a - w, v + j - 14, w, 1, gold[5])
          if (w > 3) rect(a - 1, v + j - 14, 2, 1, copper[2])
        }
      }
      stud(x + 2 * d, 132, gold, '#e53e2c')
    }
  }

  if (index === 30) {
    // Huangzhong chased copper and a vented coal foot. The flue is a separate
    // sprite so ingredients can pass in front as well as behind.
    turn([[175, 95], [188, 86], [192, 91]], brass, 'brushed')
    band(189, 92, 53, brass, 2)
    oval(256, 232, 21, 9, brass[1])
    oval(256, 232, 18, 7, ink)
    for (let j = -1; j <= 1; j++) fire.push([256 + j * 9, 233, 4])
    turn([[131, 133], [144, 132], [156, 121], [170, 95]], gold, 'hammer')
    band(138, 132, 75, brass, 2)
    band(154, 123, 69, brass, 1)
    lip(133, gold, true)
    loop(133, 17, 13, brass)
    for (let j = -6; j <= 6; j++) {
      const x = j * 18
      const y = 148 + arc(x, 127, 71)
      for (const d of [-1, 1]) {
        stroke(256 + x, y + 4, 256 + x + d * 8, y, brass[5])
        stroke(256 + x, y - 4, 256 + x + d * 8, y, brass[6])
      }
      stud(256 + x, y, brass, j % 2 ? '#d8271f' : '#27bfa9')
    }
  }

  if (index === 31) {
    // Copper yak stew kettle with a curved carrying hoop and woven key band.
    turn([[175, 102], [181, 104], [187, 96]], copper)
    band(182, 103, 58, brass, 1)
    vents(185, 5, 12, 96, '#b73919')
    bail(137, 85, copper, 4)
    turn([[131, 128], [138, 133], [148, 135], [160, 122], [176, 93]], copper, 'hammer')
    band(137, 132, 75, brass, 2)
    band(153, 130, 72, brass, 2)
    for (let u = -122; u <= 122; u++) {
      const v = 139 + arc(u, 132, 74)
      const k = Math.abs(((u + 126) % 14) - 7)
      r(256 + u, v, 1, 10, '#63262c')
      r(256 + u, v + round(k * .8), 1, 2, '#f6c354')
      r(256 + u, v + 7 - round(k * .8), 1, 2, '#db8a31')
      if (k === 0) r(255 + u, v + 3, 3, 3, '#63b4a6')
    }
    lip(130, copper)
    for (const d of [-1, 1]) {
      const x = 256 + 136 * d
      dot(x, 132, 10, 12, ink)
      dot(x, 131, 8, 10, brass[2])
      dot(x, 130, 6, 8, brass[4])
      stud(x, 128, brass, '#ca2824')
    }
  }

  if (index === 32) {
    // Baoshan's hand-hammered red copper ladle has one long integral handle.
    turn([[168, 100], [183, 102], [192, 90]], iron, 'cast')
    band(184, 101, 54, iron, 2)
    vents(183, 4, 16, 100, '#c52d1a')
    turn([[131, 129], [149, 119], [169, 97], [193, 55]], copper, 'hammer')
    for (let j = 0; j < 5; j++) {
      for (let k = -12; k <= 12; k++) {
        const a = (k + j % 2 * .5) * .087
        const x = round((124 - j * 6) * sin(a))
        const y = 139 + j * 7 + arc(x, 124 - 6 * j)
        const w = round(cos(a) * 4)
        r(256 + x - w, y - 2, w + 2, 1, '#ffc77c73')
        r(256 + x, y + 1, w + 2, 1, '#4e181866')
      }
    }
    lip(129, copper)
    for (const [w, color] of [[16, ink], [13, copper[1]], [10, copper[3]], [5, copper[4]], [2, copper[6]]]) {
      const pad = floor(w / 2)
      line(343 - pad, 82 - pad, 407 - pad, 45 - pad, color, w)
    }
    for (const [x, y] of [[404, 47], [370, 67], [361, 72]]) {
      line(x - 4, y - 7, x + 3, y + 5, copper[1], 3)
      line(x - 4, y - 7, x + 3, y + 5, copper[5])
    }
    oval(407, 45, 8, 7, ink)
    oval(407, 45, 6, 5, copper[4])
    oval(407, 45, 3, 2, ink)
    stud(350, 81, copper)
    stud(359, 86, copper)
  }

  if (index === 33) {
    // Frosted crystal facets grow up the walls from a pale octagonal foot.
    turn([[175, 108], [183, 106], [188, 97]], ice, 'facets')
    band(184, 104, 56, ice, 3)
    turn([[131, 134], [142, 137], [155, 129], [175, 95]], ice, 'facets')
    lip(134, ice, true)
    for (let j = -7; j <= 7; j++) {
      const x = j * 17
      const y = 135 + arc(x, 135, 76)
      const h = 7 + random(9)
      for (let k = 0; k < h; k++) {
        const w = round(6 * (1 - k / h))
        rect(255 + x - w, y + k, 2 * w + 2, 1, ice[2])
        rect(256 + x, y + k, w, 1, ice[4])
        rect(256 + x - w, y + k, w + 1, 1, ice[5])
      }
    }
    for (const d of [-1, 1]) {
      for (const [a, y, h] of [[137, 116, 21], [150, 124, 16], [142, 137, 17]]) {
        for (let v = -h; v <= h; v++) {
          const w = round(9 * (1 - abs(v / h)))
          const x = 256 + d * (a - round(v * .19))
          rect(x - w - 1, y + v, w * 2 + 3, 1, ice[0])
          rect(x - w, y + v, w, 1, ice[5])
          rect(x, y + v, w + 1, 1, ice[v < 0 ? 3 : 2])
          rect(x - w, y + v, 1, 1, ice[6])
        }
      }
    }
  }

  if (index === 34) {
    // Cooled basalt nodules, with red-hot fissures between the plates.
    turn([[173, 115], [182, 110], [188, 97]], basalt, 'facets')
    vents(185, 5, 13, 100, '#ef3313')
    turn([[131, 134], [148, 137], [161, 124], [172, 99]], basalt, 'facets')
    lip(133, basalt)
    for (let j = -8; j <= 8; j++) {
      const u = 256 + j * 14
      const v = 137 + arc(j * 14, 134, 76)
      const d = j === 0 ? 1 : -Math.sign(j)
      const a = d * (3 + random(4))
      const b = d * (1 + random(3))
      for (const [pad, width, color] of [[-1, 5, ink], [0, 3, '#e83e12'], [1, 1, '#ffbf29']]) {
        const x = u + pad
        stroke(x, v, x + a, v + 5, color, width)
        stroke(x + a, v + 5, x + b, v + 9, color, width)
        stroke(x + b, v + 9, x + a + b, v + 13, color, width)
        if (j % 2) stroke(x + a, v + 5, x + 2 * a, v + 3, color, width)
      }
    }
    for (const d of [-1, 1]) {
      for (const [a, y, w] of [[139, 112, 10], [149, 127, 10], [139, 143, 14]]) {
        const x = 256 + d * a
        for (let k = -14; k <= 14; k++) {
          const width = w - max(0, abs(k) - 7)
          rect(x - width, y + k, 2 * width + 1, 1, ink)
          rect(x - width + 2, y + k, 2 * width - 3, 1, basalt[k < -6 ? 3 : 1])
          rect(x - width + 2, y + k, width - 2, 1, basalt[k < -6 ? 4 : 2])
        }
        stroke(x - 4, y - 6, x, y, '#ff5d16', 2)
        stroke(x, y, x - 2, y + 7, '#ff9e18')
      }
    }
  }

  if (index === 35) {
    // A champagne-gold scallop tureen on a beaded foot.
    glow(256, 171, 75, '#ffbf34a0')
    turn([[169, 112], [181, 102], [187, 99]], gold, 'shell')
    band(183, 104, 58, gold, 2)
    for (let j = -8; j <= 8; j++) {
      const x = j * 11
      const y = 184 + arc(x, 99, 52)
      oval(256 + x, y, 4, 4, gold[1])
      oval(256 + x, y - 1, 3, 3, gold[5])
      oval(255 + x, y - 2, 1, 1, gold[6])
    }
    turn([[131, 135], [145, 133], [159, 122], [173, 91]], gold, 'shell')
    band(141, 133, 75, gold, 1)
    band(156, 125, 69, brass, 1)
    lip(136, gold, true)
    for (const d of [-1, 1]) {
      const x = 256 + d * 134
      for (let j = 0; j < 6; j++) {
        const u = x + d * round(22 * sin(j * PI / 10))
        const v = 100 + j * 7
        for (const [w, color] of [[7, gold[0]], [5, gold[3]], [2, gold[5]]]) {
          const pad = floor(w / 2)
          stroke(x - pad, 138 - pad, u - pad, v - pad, color, w)
        }
      }
      dot(x, 138, 8, 8, ink)
      dot(x, 138, 7, 7, brass[3])
      dot(x - 1, 137, 5, 5, '#f6e6cc')
      dot(x - 2, 135, 2, 2, '#ffffff')
      for (let i = 1; i <= 5; i++) {
        const a = i * 21
        stud(256 + a * d, 149 + arc(a, 129, 71), gold, '#fffce1')
      }
    }
  }
  return { index, back, front, fire }
}

export function drawBody(ctx, index, t) {
  if (current?.index !== index) current = forge(index)
  ctx.drawImage(current.back, 0, 0)
  const { r } = painting(ctx)
  for (const [x, y, w] of current.fire) {
    const h = round(2 + sin(t * 13 + x * 2))
    r(x - w + 1, y, w * 2 - 1, 2, '#ff7013')
    r(x - 1, y - h, 3, h + 2, '#ffbd25')
    r(x, y - h + 1, 1, h, '#fff18a')
  }
}

export function drawRim(ctx, index, t) {
  if (current?.index !== index) current = forge(index)
  ctx.drawImage(current.front, 0, 0)
  if (index !== 33 && index !== 35) return
  const { r } = painting(ctx)
  for (let i = 0; i < 8; i++) {
    const x = -119 + 34 * i
    const y = 132 + arc(x, 134, 74)
    const w = round(3 * sin(i * 19 + t * 3))
    if (w > 0) {
      r(256 + x - w, y, 2 * w + 1, 1, '#fffce1')
      r(256 + x, y - w, 1, 2 * w + 1, '#fffce1')
    }
  }
}

function coalFlue() {
  const canvas = layer()
  const { r, oval } = painting(canvas.getContext('2d'))
  oval(256, 131, 34, 20, '#521e1b')
  oval(256, 131, 33, 19, gold[4])
  for (let j = 0; j < 60; j++) {
    const a = 14 + round(17 * (1 - j / 60) ** 1.8)
    for (let x = -a; x <= a; x++) {
      const y = 131 - j + arc(x, a)
      const collar = j < 8 || j > 45
      const light = 2 + reflection(x / a)
      r(256 + x, y - 5, 1, 6, abs(x) === a ? ink : (collar ? brass : gold)[light])
      if ([2, 7, 46, 51, 57].includes(j)) r(256 + x, y, 1, 2, gold[4])
    }
  }
  for (let k = -3; k <= 3; k++) {
    const x = k * 7, y = 123 + arc(x, 27)
    oval(256 + x, y, 3, 3, gold[0])
    oval(256 + x, y, 2, 2, k % 2 ? '#33ad9e' : '#d9331e')
    r(255 + x, y - 1, 2, 1, gold[6])
  }
  for (const [v, w, paint] of [[74, 18, ink], [73, 17, brass[2]], [71, 17, gold[5]], [71, 14, brass[1]], [72, 12, ink]]) {
    oval(256, v, w, round(w * .58), paint)
  }
  oval(256, 74, 10, 4, '#a22317')
  return canvas
}

export function drawQinghaiChimney(ctx, t) {
  chimney ??= coalFlue()
  ctx.drawImage(chimney, 0, 0)
  const { r, glow } = painting(ctx)
  glow(256, 72, 20, '#ff4b1373')
  for (let i = -3; i <= 3; i++) {
    const y = round(72 + 2 * sin(i * 43 + t * 12))
    r(254 + i * 3, y, 4, 3, '#f8570d')
    r(255 + i * 3, y - 1, 2, 3, '#ffbe22')
    const age = (t + (i + 3) / 7) % 1
    if (age < .74) r(256 + i * 2 + sin(t * 3 + i) * 2, 68 - age * 21, 1, 2, '#ffeb76')
  }
}
