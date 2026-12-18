import { painting } from '../render/painting.js'
import { provinces } from './map-data.js'

// Centers of the little buildings. Neighbours in the Sichuan basin and the
// Pearl River delta are offset slightly to leave space for the nameplates.
export const nodes = [
  [203, 151], [201, 198], [286, 103], [276, 205],
  [245, 236], [312, 163], [274, 158], [345, 65],
  [237, 172], [421, 130], [137, 169], [451, 201],
]

const { round, sin, cos, abs, floor, max, min } = Math
const project = ([lon, lat]) => [34 + 5.8 * (lon - 73), 11 + 6.5 * (54 - lat)]
const ink = '#33212b'
let atlas, terrain

// The province rings share a single pixel grid. Filling between pairs of
// intersections avoids hairline cracks between neighbouring provinces.
function geography() {
  if (terrain) return terrain
  const mask = new Uint8Array(512 * 288)
  function land(points, id) {
    const edges = []
    const ring = points.map(project)
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = ring[i]
      const [c, d] = ring[(i + 1) % ring.length]
      for (let y = max(0, Math.ceil(min(b, d))); y < min(288, max(b, d)); y++) {
        edges[y] ??= []
        edges[y].push(round(a + (c - a) * (y - b) / (d - b)))
      }
    }
    edges.forEach((row, y) => {
      row.sort((a, b) => a - b)
      for (let i = 0; i < row.length; i += 2) {
        mask.fill(id, 512 * y + max(0, row[i]), 512 * y + min(512, row[i + 1]))
      }
    })
  }

  // A painterly silhouette of the surrounding continent and offshore islands.
  land([[60, 60], [148, 60], [139, 54], [141, 52], [140, 48], [136, 44], [133, 42.7],
    [131, 42.8], [129.5, 41], [127.5, 39.5], [129.5, 36], [129, 35], [126.5, 34.3],
    [126.8, 37], [125, 38], [125.5, 39.1], [124.1, 39.9], [123.5, 41], [115, 42],
    [110, 32], [104, 25], [107.8, 21.5], [105.8, 20.5], [106.5, 18], [109.3, 15],
    [109, 12], [106.5, 10], [105, 8.5], [103, 10.5], [101, 13], [99, 13.2], [98, 16],
    [97, 16.6], [94, 16], [92, 21], [89, 21], [85, 19], [80, 15], [78, 9], [73, 16],
    [69, 22], [65, 24], [60, 23]], 1)
  land([[141, 41.5], [139.9, 40], [139.2, 38], [137, 37], [135, 35.7], [131, 34.8],
    [130.8, 34], [134, 34.6], [135.9, 33.5], [136.8, 34.9], [138.5, 34.7],
    [140.5, 35.2], [141.7, 39.8]], 1)
  land([[139.9, 41.7], [140, 42.8], [141.2, 43.3], [141.9, 45.6], [144.1, 44.1],
    [145.8, 43.5], [143.2, 41.9], [141.7, 42.5]], 1)
  land([[130.2, 33.9], [131.9, 33.5], [131, 31.3], [130, 31.6], [129.6, 32.8]], 1)
  land([[132.4, 33.7], [134.1, 34.3], [134.8, 33.7], [132.6, 32.9]], 1)
  land([[142, 46], [141.8, 49], [142.7, 54], [144, 53], [143, 49], [143.5, 46.5]], 1)
  land([[120.6, 18.6], [122.2, 18.4], [122.4, 15], [124.3, 13.5], [120.8, 14], [119.9, 16]], 1)
  provinces.forEach(({ name, rings }, i) => {
    if (!name) return
    for (const ring of rings) land(ring, i + 2)
    // Keep subpixel regions that would otherwise vanish between scanlines.
    if (!mask.includes(i + 2)) {
      const [x, y] = project(rings[0][0])
      mask[round(y) * 512 + round(x)] = i + 2
    }
  })
  terrain = mask
  return terrain
}

export function provinceAt(x, y) {
  x = round(x)
  y = round(y)
  if (x < 0 || x >= 512 || y < 0 || y >= 288) return ''
  return provinces[geography()[y * 512 + x] - 2]?.name || ''
}

function paintMap(unlocked) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')
  const { r, oval, line, glow, random, pick } = painting(ctx)
  const mask = geography()
  const surface = ctx.createImageData(512, 288)
  const field = Float32Array.from({ length: 257 * 145 }, () => random(2000) / 1000 - 1)
  function noise(x, y) {
    const i = floor(y) * 257 + floor(x)
    const u = x % 1, v = y % 1
    return (field[i] * (1 - u) + field[i + 1] * u) * (1 - v)
      + (field[i + 257] * (1 - u) + field[i + 258] * u) * v
  }

  // Earth pigments, jade foothills, river plains, and the snow plateau.
  const sand = [[170, 128, 78], [193, 148, 86], [213, 170, 97], [230, 193, 118], [243, 210, 141]]
  const grass = [[77, 126, 85], [102, 149, 87], [134, 170, 93], [157, 183, 105], [188, 196, 122]]
  const woods = [[49, 109, 92], [64, 130, 90], [83, 151, 100], [106, 168, 106], [145, 180, 103]]
  const hills = [[104, 105, 101], [138, 132, 111], [168, 155, 126], [191, 177, 140], [215, 205, 168]]
  for (let y = 0; y < 288; y++) {
    for (let x = 0; x < 512; x++) {
      const i = y * 512 + x
      const id = mask[i]
      const relief = 1.4 * noise(x / 6, y / 4) + noise(x / 3, y / 2) + .12 * random(5)
      const broad = 1.5 * noise(x / 28, y / 17) + noise(x / 16, y / 10)
      let rgb
      if (!id) {
        const light = 8 * sin(x * .01 + y * .02) + 4 * broad + relief
        rgb = [40 + light, 108 + light, 133 + light]
        if ((x > 0 && mask[i - 1]) || (x < 511 && mask[i + 1]) || mask[i - 512] || mask[i + 512]) rgb = [145, 203, 181]
        else if ((x > 1 && mask[i - 2]) || (x < 510 && mask[i + 2]) || mask[i + 1024]) rgb = [70, 153, 151]
      } else if (id === 1) {
        const light = 5 * relief + 6 * broad + 12 * cos(y * .028)
        rgb = [92 + light, 126 + light, 111 + light]
      } else {
        const dx = x + 5 * broad + relief
        const dy = y + 3 * broad + relief
        const desert = dx < 215 && dy < 77 + dx * .21 && dy > 57 || dx < 260 && dy < 104 && dy > 80
        const plateau = dx < 186 && dy > 77 + dx * .21
        const forest = dx > 311 || dy > 170 || (dx < 230 && dy > 145)
        const palette = plateau ? hills : desert ? sand : forest ? woods : grass
        const shade = 2 + .8 * relief + .5 * broad
        rgb = palette[min(4, max(0, floor(shade)))]
        if (mask[i + 512] < 2 || mask[i + 1] < 2) rgb = [90, 78, 58]
        else if (mask[i - 512] < 2 || mask[i - 1] < 2) rgb = [249, 220, 152]
        else if (mask[i + 1] !== id || mask[i + 512] !== id) rgb = rgb.map(n => n * .71)
      }
      surface.data.set([rgb[0], rgb[1], rgb[2], 255], i * 4)
    }
  }
  ctx.putImageData(surface, 0, 0)
  for (let i = 0; i < 1700; i++) {
    const x = random(512), y = random(288)
    const w = 1 + random(7)
    const id = mask[512 * y + x]
    if (!id) {
      r(x, y, w, 1, pick(['#a6e2de35', '#123b5233', '#92cdbb35']))
      if (w > 5) r(x + w, y - 1, 3, 1, '#d1f7ce34')
    } else if (id > 1 && x < 182 && y < 103) {
      r(x, y, w, 1, '#f7e8a553')
    }
  }

  function trace(points, color, width = 1) {
    let [x, y] = project(points[0])
    for (let i = 1; i < points.length; i++) {
      const [u, v] = project(points[i])
      line(x, y, u, v, color, width)
      x = u
      y = v
    }
  }
  for (const { name, rings } of provinces) {
    if (!name) for (const ring of rings) trace(ring, '#98b9a28f')
  }
  const yangtze = [[91, 34], [94, 34], [97, 32.9], [99, 30], [99.6, 27.4], [100.2, 28.2],
    [101, 26.5], [102.5, 26.7], [103, 28.3], [104.7, 28.8], [106.4, 29.6], [108, 30],
    [109, 31], [111.2, 30.7], [112.3, 30.2], [113, 29.4], [114.3, 30.6], [115.1, 30],
    [116, 29.7], [117.1, 30.5], [118.7, 32], [120, 32.1], [121.8, 31.4]]
  const yellow = [[96, 35.3], [99, 34.8], [101.6, 33.6], [102, 34], [100.8, 35.7],
    [103.7, 36], [105, 36.5], [106.2, 38.2], [106.8, 40.6], [109.6, 40.6], [110.7, 39.7],
    [110.3, 36.9], [110.3, 34.6], [112.4, 35], [114.4, 34.9], [116.2, 36.3], [119, 37.8]]
  for (const river of [yangtze, yellow]) {
    trace(river, '#327f98a0', 2)
    trace(river, '#8dd3c8')
  }
  trace([[103.8, 33], [103.5, 31], [104.7, 28.8]], '#68aebe')
  trace([[103.8, 25], [106.2, 24.8], [106.6, 23.7], [108.2, 23], [111.4, 23.5], [113.5, 22.2]], '#70b1bb')
  trace([[121, 49], [124, 47], [124, 45], [126.8, 45.8], [129.5, 46.2], [133, 47.5]], '#68afc4')
  for (const [lon, lat, a, b] of [[100.2, 36.9, 4, 2], [90.6, 30.7, 3, 1], [112.7, 29.2, 3, 2], [116.4, 29.2, 2, 3], [120.2, 31.3, 2, 2]]) {
    const [x, y] = project([lon, lat])
    oval(x, y, a, b, '#326e88')
    oval(x, y, a - 1, b - 1, '#63b8bd')
  }

  function peak(x, y, h, snow) {
    oval(x, y, h, 2, '#283d4438')
    for (let i = -h; i <= h; i++) {
      const height = h - abs(i) + random(2)
      const face = i < .19 * height
      const flank = face ? '#a29b75' : '#67655e'
      r(x + i, y - height, 1, height + 1, '#4e5150')
      r(x + i, y - height + 1, 1, height, flank)
      if (face && i % 3 === 0) r(x + i, y - height + 1, 1, floor(height / 2), '#d6c390')
      const cap = height - floor(.58 * h) + random(3)
      if (snow && cap > 0) r(x + i, y - height + 1, 1, cap, face ? '#fcf4da' : '#b0c9d2')
      r(x + i, y, 1, 1, '#67734477')
    }
  }

  function ridge(waypoints, size, snow = true) {
    for (const [lon, lat] of waypoints) {
      const [x, y] = project([lon, lat])
      peak(round(x), round(y), size + random(4), snow)
    }
  }

  ridge([[77, 41.2], [79, 41.7], [80.8, 42.2], [82, 42], [84, 42.6], [85.8, 42.9], [88, 43.2], [89.5, 42.9], [91.3, 42.7]], 7)
  ridge([[85, 47.5], [87.3, 47.6], [89.4, 46.7], [91, 46.3]], 6)
  ridge([[76.4, 37.7], [78.3, 36.5], [80.3, 35.5], [83, 35.7], [84.8, 35.8], [86.6, 35.5],
    [89, 35.2], [91.5, 35.7], [93.2, 35.5], [95.1, 35.6]], 8)
  ridge([[92, 39.3], [94.2, 38.8], [95.8, 38.1], [98, 37.7]], 5)
  ridge([[79.5, 32], [81.4, 31.2], [82.8, 30.3], [84, 29.7], [86, 29.1], [87.5, 28.6],
    [89.2, 28], [91.5, 27.7], [93.5, 28.1], [95.1, 28.9]], 10)
  ridge([[96.7, 32.4], [97.9, 30.7], [98.7, 29.4], [99.1, 27.5], [99, 26.4]], 6)
  ridge([[105.3, 33.5], [106.7, 33.3], [108.3, 33.4], [109.8, 33.5], [111, 33.3]], 4, false)
  ridge([[111.4, 39], [112, 37.7], [112.8, 36.1]], 4, false)
  ridge([[120.2, 50.8], [121, 49.1], [121.3, 47.7], [121.2, 46.7], [120.8, 45.1]], 5, false)
  ridge([[126.4, 41.5], [128.3, 42.1], [129.9, 43.1]], 5)
  ridge([[114.7, 26.8], [116, 27.2], [117.2, 27.8]], 4, false)

  function pine(x, y, snowy) {
    r(x, y - 3, 1, 4, '#5b4936')
    for (let i = 0; i < 6; i++) {
      const w = i < 2 ? 0 : i < 5 ? 1 : 2
      r(x - w, y - 7 + i, 2 * w + 1, 1, '#315948')
      r(x - w, y - 7 + i, w, 1, snowy ? '#d6e3d1' : '#76a053')
    }
  }
  for (const [x, y] of [[86, 62], [143, 76], [216, 117], [225, 79], [267, 89], [300, 83],
    [310, 70], [348, 48], [324, 51], [369, 67], [392, 58], [350, 90], [126, 34],
    [162, 168], [180, 190], [226, 207], [216, 217], [261, 186], [285, 181], [311, 187],
    [319, 119], [364, 119], [404, 52], [181, 215], [422, 84], [122, 230]]) {
    for (let i = 0; i < 9; i++) {
      const u = x + random(20) - 10, v = y + floor(i * .86)
      if (mask[v * 512 + u]) pine(u, v, v < 65)
    }
  }

  // Ink-wash miniatures. Muted colors and a low profile distinguish scenery
  // from the larger, interactive hotpot halls.
  const pigments = {
    k: '#49424a', s: '#67665a', t: '#a39072', w: '#e9dcb9', a: '#d5ad6a',
    r: '#a35436', b: '#784933', g: '#35756a', j: '#84aa89', c: '#7497a3'
  }
  function landmark(x, y, pattern) {
    const rows = pattern.split('/')
    const half = floor(rows[0].length / 2)
    oval(x, y, half + 1, 1, '#33302255')
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        if (row[j] !== '.') r(x + j - half, y - rows.length + 1 + i, 1, 1, pigments[row[j]])
      }
    })
  }

  // Xinjiang bazaar, Jiayu Pass, Qinghai stupa and a felt yurt.
  landmark(118, 76, '.........b.../........ara../........bbb../........wab../....b...aka../...jgg..ara../..jjggg.wab../.jjgggggaka../.kkkkkkkraab./.aawkaabaka../.arbbgrabkab./.bbbbbbbbbbb.')
  landmark(178, 102, '.......r......./.......b......./.....sssss...../...sskkkkkss.../....arrrrra..../.b.bbbbbbbbb.b./baaaaaaaaaaaaab/btaaabbbbbaaatb/btaabkkkkkbaatb/btttbkkkkkbtttb')
  landmark(194, 128, '....b..../....a..../...bab.../...aaa.../..brrrr../...wtw.../..wwwwt../..wwwtt../...wwt.../.rrrrrrr./swwwwwwts')
  landmark(249, 98, '.....rrr...../...wwwwwwt.../.wwwaawwwttt./kwrrrrrrrrrwk/.twwrbbrwwtt./.twwrkarwwtt./.rrrrbbrrrrr.')
  // Great Wild Goose Pagoda, Qingdao pier, Liaoning lighthouse and a Fujian tulou.
  landmark(244, 139, '....b..../...bab.../...aba.../..bbbbb../...aka.../..bbbbb../..aaakt../.bbbbbbb./..atkat../.bbbbbbb./.aaakatt./bbbbbbbbb/.aakkatt.')
  landmark(298, 132, '.......b..../......rrr.../.....rrrrr../....kssskkk./.....wbwbt../.bbbbbbbbbbb/..s..s..s.c./.cc..cc..ccc')
  landmark(325, 91, '....r..../...brb.../...waw.../..kkkkk../...wwt.../...rrb.../...wwt.../..wrrrb../..wwwwt../.sbbbbbs.')
  landmark(301, 197, '..sssss../.sktttks./sktttttks/skskkksks/tkkkkkkkt/ataaaaata/abatbbaba/.atbkbta./..abkba..')

  // North China. An earthen tomb, timber pagoda, ramparts, observation
  // wheel and river gate fit into the narrow gaps around the capital.
  landmark(228, 119, '...ttt.../...tat.../..taaat../..btatt../..aaatt../.baaaatt./aataaattt')
  landmark(259, 117, '....r..../...sss.../..krrrk../...wbt.../.skrrrks./..awbat../.kkkkkkk./..aabat../skkkkkkks/.aabbtaa.')
  landmark(290, 86, '....s.s.s..../....tttss..../....tksks..s./.s.sttttstts./.tttssssksss./.tktss......./stss.........')
  landmark(302, 108, '..rrr../.r...r./r.w.w.r/r..w..r/r.w.w.r/.r.w.r./..rrr../.bbbbbb')
  landmark(272, 136, '...s.s.../..sttts../.kkkkkkk./..rwarb../..rwrab../sskkkkkss/ttttbttts/stskkksts')
  // A snowy farmhouse at the foot of the Changbai mountains.
  landmark(324, 72, '......b..../...wwwww.../..wwwwwwt../.wtttttttw./.kskkkkskk./..wbatwbt../..wratwat../.ttbbbbbbb.')

  // Garden bridge, horse-head gables, Oriental Pearl, riverside pavilion
  // and Yellow Crane Tower.
  landmark(298, 143, '...s...s.../..sttttts../.stwwwwwts./sttssssstts/ttk.....ktt/tk..ccc..kt')
  landmark(292, 158, '...ss.../..swts../.swwts../kswwtkss/wtwwwtwt/wtkwktkt/wtkkktkt')
  landmark(326, 161, '..k../..w../..w../.rrr./.wrb./..t../..t../..t../.rrr./.warb/.brb./.t.t./s...s')
  landmark(286, 187, '....a..../...sgs.../..gkkkkg./..rrwrr../.ggggggg./.rwrwrwr./kkkkkkkkk/.arrbbra.')
  landmark(249, 153, '....b..../...aaa.../..abbba../...rwr.../.aabbbaa./..rwawr../aaabbbaaa/.rwarawr.')
  // Hunan stilt house, Dong covered bridge and a Guizhou drum tower.
  landmark(257, 189, '.sssss../skkkkkks/.ababab./.wwrwaa./.bbbbbb./.b.b.b../.b...b..')
  landmark(240, 210, '.....s...../....sks..../.ssskkksss./kkabawaabkk/.bbbbbbbbb./.b..b.b..b./.b..c.c..b.')
  landmark(218, 193, '...k.../..sss../...a.../.skkks./..bbb../skkkkks/.bawrb./.bbbbb.')
  // Coastal landmarks are offset just outside the nearby nameplates.
  landmark(311, 214, '..c../..c../.ggg./..jg./.ggg./..jg./.ggg./..jg./.cgc./.gcc./.ggg.')
  landmark(277, 236, '.c...../.cc..s./.cgc.ss/.ccg.ss/.cgccsc/.gccggg/.cggcss')
  landmark(265, 234, '...b.../..aba../.aawta./.akaka./atwtwta/akabaka/ttbkbat')

  function ship(x, y) {
    r(x - 8, y, 17, 2, '#643b30')
    r(x - 6, y + 2, 13, 1, '#402231')
    r(x - 1, y - 14, 1, 14, ink)
    for (let i = 0; i < 12; i++) {
      r(x, y - 13 + i, 1 + floor(i / 2), 1, i % 4 ? '#ffeeb6' : '#da9461')
      if (i > 4) r(x - floor(i / 2) - 1, y - 13 + i, floor(i / 2) - 1, 1, '#dd7150')
    }
    r(x - 11, y + 3, 15, 1, '#7ce0d0')
  }
  ship(351, 198)
  ship(393, 244)
  ship(461, 113)

  function cloud(x, y, light) {
    oval(x - 12, y, 16, 3, '#94bdbc')
    oval(x + 9, y + 1, 17, 4, '#94bdbc')
    for (const [u, v, w] of [[-17, -3, 6], [-6, -6, 9], [5, -3, 8], [14, -2, 5]]) {
      oval(x + u, y + v, w, w - 2, '#a6cfca')
      oval(x + u - 1, y + v - 2, w - 1, w - 3, light)
    }
    r(x - 30, y - 1, 60, 2, light)
    r(x + 22, y + 3, 12, 1, '#bbddd2')
    r(x - 18, y + 4, 28, 1, '#bbddd2')
  }
  ctx.globalAlpha = .52
  for (const [x, y] of [[28, 66], [153, 35], [224, 54], [40, 197], [112, 259], [475, 52], [512, 247], [348, 263]]) {
    cloud(x, y, '#eee6c5')
  }
  ctx.globalAlpha = 1
  const [isleX, isleY] = nodes[11]
  glow(isleX, isleY, 45, '#ffcd7380')
  cloud(isleX + 14, isleY + 1, '#fff4ca')
  cloud(isleX - 14, isleY + 6, '#fff4ca')
  r(isleX - 24, isleY + 5, 49, 3, '#f6e9c4')

  function dojo(x, y, i) {
    const [wall, roof, trim] = [
      ['#b13324', '#422638', '#ef913c'], ['#b06431', '#265454', '#ffcc56'],
      ['#ad2224', '#bb5620', '#ffd561'], ['#fff2be', '#235753', '#72bfac'],
      ['#ba5427', '#cf742b', '#ffce5f'], ['#fff0c8', '#3a3948', '#898b94'],
      ['#bc4827', '#8f3428', '#ffc03b'], ['#bd5136', '#617891', '#fffbdf'],
      ['#bc3423', '#512632', '#f77b34'], ['#b33221', '#193c53', '#84c5ba'],
      ['#f4ddac', '#aa2d26', '#ec9f40'], ['#f8b354', '#357279', '#fff594'],
    ][i]
    const open = i <= unlocked
    const light = open ? '#fff3a0' : '#dad4b8'
    const window = open ? '#ef9023' : '#664d45'
    if (open) glow(x, y, 20, '#ffe78480')
    oval(x + 1, y + 5, 13, 3, '#261f2e67')
    function eaves(u, v, a, h) {
      for (let j = 0; j <= h; j++) {
        const w = a - h - 1 + floor((h + 1) * (j / h) ** 2)
        r(u - w - 1, v + j - h - 1, 2 * w + 3, 3, ink)
      }
      for (let j = 0; j <= h; j++) {
        const w = a - h - 1 + floor((h + 1) * (j / h) ** 2)
        r(u - w, v + j - h, 2 * w + 1, 1, j === h || !j ? trim : roof)
        if (j < h) for (const d of [-1, 1]) r(u + round(w * .6 * d), v + j - h, 1, 1, trim)
      }
      for (const d of [-1, 1]) {
        line(u + (a - 3) * d, v - 1, u + a * d, v - 3, ink, 2)
        line(u + (a - 3) * d, v - 1, u + a * d, v - 3, trim)
      }
    }
    function hall(u, v, a) {
      r(u - a, v - 6, 2 * a + 1, 8, ink)
      r(u - a + 1, v - 5, 2 * a - 1, 6, wall)
      r(u - 2, v - 4, 5, 5, ink)
      r(u - 1, v - 3, 3, 4, window)
      r(u, v - 3, 1, 4, ink)
      for (const d of [-1, 1]) {
        const p = u + d * (a - 3)
        r(p - 1, v - 4, 3, 4, ink)
        r(p, v - 3, 1, 2, light)
      }
      r(u - a - 1, v + 2, a * 2 + 3, 1, ink)
      r(u - 3, v + 2, 7, 1, '#e9c79d')
    }
    if (i === 10) {
      for (const [u, v, a] of [[-5, 1, 6], [5, 2, 7], [1, -4, 6], [0, -8, 4]]) {
        r(x + u - a, y + v - 4, a * 2 + 1, 7, ink)
        r(x + u - a + 1, y + v - 3, a * 2 - 1, 6, v < 0 ? roof : wall)
        r(x + u - a, y + v - 4, a * 2 + 1, 1, trim)
        for (let j = 2 - a; j < a; j += 3) r(x + u + j, y + v - 2, 1, 3, ink)
      }
    } else if (i === 8) {
      for (const [u, v, h] of [[-6, 1, 8], [6, 4, 10], [0, 4, 15]]) {
        r(x + u - 3, y + v - h, 7, h, ink)
        for (let j = 0; j < h - 2; j += 4) {
          r(x + u - 3, y + v - j - 3, 7, 1, wall)
          for (const d of [-2, 0, 2]) r(x + u + d, y + v - j - 2, 1, 1, '#ffc556')
        }
        eaves(x + u, y + v - h, 5, 2)
      }
    } else if (i === 4) {
      hall(x - 2, y + 3, 7)
      for (let j = 0; j <= 6; j++) {
        const w = 2 + j
        r(x - 3 - w, y + j - 9, w * 2 + 3, 2, ink)
        r(x - 2 - w, y + j - 9, w * 2 + 1, 1, j % 2 ? trim : roof)
      }
      line(x + 8, y + 4, x + 10, y - 6, '#723a2c', 2)
      for (const [u, v] of [[4, -4], [5, -10], [12, -12], [15, -6], [13, -2]]) {
        line(x + 9, y - 7, x + u, y + v, '#225c43', 2)
        line(x + 9, y - 7, x + u, y + v, '#95b943')
      }
    } else {
      const tiered = [1, 6, 9, 11].includes(i)
      const a = i === 2 ? 11 : tiered ? 7 : 9
      hall(x, y + 3, a)
      eaves(x, y - 3, a + 2, tiered ? 3 : 5)
      if (tiered || i === 2) {
        r(x - 4, y - 10, 9, 4, ink)
        for (const j of [-3, 0, 3]) r(x + j, y - 9, 1, 2, light)
        eaves(x, y - 9, 7, 3)
      }
      if (i === 9 || i === 6 || i === 11) {
        r(x - 2, y - 15, 5, 3, wall)
        eaves(x, y - 14, 5, 2)
        r(x, y - 19, 1, 4, ink)
        r(x, y - 19, 1, 1, trim)
      }
      if (i === 0 || i === 2 || i === 7) for (const d of [-1, 1]) {
        const p = x + (a + 1) * d
        r(p, y - 3, 1, 7, ink)
        oval(p, y, 1, 2, '#cf2b24')
        r(p, y, 1, 1, '#ffbd43')
      }
      if (i === 3 || i === 5) for (const d of [-1, 1]) {
        const p = x + 8 * d
        r(p - 1, y - 8, 3, 7, wall)
        r(p - 1, y - 8, 3, 1, ink)
      }
    }
    if (!open) {
      const shade = ctx.createRadialGradient(x, y - 3, 5, x, y - 3, 17)
      shade.addColorStop(0, '#35263961')
      shade.addColorStop(1, '#35263900')
      r(x - 17, y - 20, 35, 35, shade)
    }
  }
  nodes.forEach(([x, y], i) => dojo(x, y, i))
  const edge = ctx.createRadialGradient(255, 142, 112, 255, 142, 302)
  edge.addColorStop(0, '#24203a00')
  edge.addColorStop(1, '#17253a7d')
  r(0, 0, 512, 288, edge)
  return canvas
}

export function drawWorld(ctx, t, unlocked, selected) {
  if (atlas?.unlocked !== unlocked) {
    atlas = paintMap(unlocked)
    atlas.unlocked = unlocked
  }
  ctx.drawImage(atlas, 0, 0)
  ctx.save()
  ctx.fillStyle = '#b4ecd7'
  for (let i = 0; i < 56; i++) {
    const x = 335 + i * 137 % 177
    const y = 162 + i * 47 % 126
    if (x > 410 && y > 175 && y < 222) continue
    ctx.globalAlpha = .32 + .27 * sin(t * 2 + i * 4)
    ctx.fillRect(x, y, 4, 1)
    ctx.fillRect(x + 4, y - 1, 2, 1)
  }
  const [x, y] = nodes[selected]
  ctx.fillStyle = '#fff5b7'
  for (let j = 0; j < 8; j++) {
    const a = (t * .46 + j * .118) % 1
    ctx.globalAlpha = .62 * sin(a * Math.PI)
    ctx.fillRect(round(x - 3 + sin(a * 8) * 2), round(y - 8 - a * 12), 2, 1)
  }
  ctx.restore()
}
