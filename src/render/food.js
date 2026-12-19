// Material ramps from the shadow under a food to the flash on its wet surface.
const ramps = {
  meat: '861433 d32940 ff4654 ff7368 ffa098',
  fat: 'bf5360 ff9289 ffd0ab fff0d1 fffde7',
  cap: '461831 732437 a9432b cb6533 fb9a50',
  cut: 'a0442c ed8544 ffb764 ffe293 fff5d0',
  cream: 'ad5050 dc865b f9c485 ffeab6 fffde4',
  root: '862e3d c15d35 f09a49 ffc967 fff6bc',
  pore: '65223a ac4a2b d57734 ea993e ffa757',
  leaf: '133e35 146346 319a3b 7bd333 c4f852',
  stem: '56853b 9bc747 d1ec75 ecfcad fffdda',
  shell: '901636 d52823 f94b1a ff8332 ffc365',
  band: 'a93633 f26b2e ffa74e ffd68a fff8bf',
  fin: '772442 bc3836 fb7635 ffb43f ffe275',
  blue: '242149 273f6b 23809b 4ec4cb 93f8db',
  silver: '344376 4588a7 7aded6 c9fee5 ffffed',
  gold: 'b53b23 f2750e ffa614 ffda2c fff990',
  yolk: 'bb3317 f2630f ff8f13 ffb70e ffde3d',
  white: 'bc6963 eda577 ffdbad fff5da fffff3',
  pepper: '740d33 b70d2c ea1620 ff3d17 ff8b4b',
  octopus: 'b86c50 e1ae93 f8dec4 fff4e3 fffff6',
  underside: '97482a d98865 f3bea1 ffe6bf fffde5',
  cup: 'ba5936 f7af7e ffe4bb fff6d6 fffff2',
  pupil: '170e08 20100b 2c150e 31170b 442416',
  sucker: '7d2859 b6407d ff7bb4 ffbcb7 ffe9de',
  rose: '8a1631 c93350 ed5b74 ff9292 ffbaa4',
  wheat: 'ab4631 df7730 ffb339 ffdf73 fff8bd',
  roast: '642135 93312b c05723 eb942e ffc86a',
  tripe: '220f21 392236 55394d 81616d b08784',
  radish: '619952 83c756 cadd7f e4f4ba fffdee',
  napa: '4b882e 8fbd27 cde037 edf36a fff8b4',
  belly: '751c34 ba3935 eb6653 ff906a ffb18b',
  brine: '59332b 96722b cda637 efdd5a fff3a1',
  mint: '114334 126643 18a655 42d561 96f684',
  eye: '260d29 300c1c 381020 4a1c32 431135',
  glint: 'fffacd fffbe7 fffff5 ffffff ffffff',
}

const simmered = {
  meat: '7c2936 a74238 c56549 df8e69 f2baa3',
  cap: '41162c 67202e 9e3820 c25923 ff9341',
  leaf: '123531 12593a 31862a 70b32b bee959',
  cream: 'a33a33 cf6d38 f8a04c ffdd85 fff2b7',
  shell: '8e1032 c91b22 ff2a16 ff611a ffa438',
  root: '87253a bd4431 e88233 fbb94d ffe88b',
  gold: 'ab2924 f16b0c ffa40a ffd416 fff36a',
  pepper: '5e0823 ae092e e30c25 f5270c ff7125',
  white: 'a45654 e29265 ffc080 ffe7b9 fffeda',
  octopus: '75160c a6280e d7390d f34a13 ff8a39',
  underside: '9c3917 cf622c f99f5c ffca8e ffeed5',
  rose: '7b2537 a54442 c06659 e09176 f5b294',
  wheat: '8d3326 d36524 f7a939 ffcd63 ffe99e',
  roast: '532131 7b2a29 af4a1c db7824 ffc562',
  tripe: '2c1627 512935 744044 a46358 cd9379',
  radish: '72a52a a9bc53 d6c273 fff2ac fffbc9',
  napa: '4b7526 899e17 c3c52c e4df47 ffe98a',
  belly: '72202a a54132 ca643e e0895c f6a472',
  brine: '63262a 8f6322 c7902a eec249 fff0a1',
  mint: '0c3d35 155139 0f914a 37b743 80ef66',
  blue: '383056 58608c 60a9ba 99ded6 d3ffec',
  silver: '735275 9791a6 a9d1cc fbf0ce fffff1',
}

function fermentedLeaves(stamp, leaf, stem) {
  for (let i = -2; i <= 2; i++) {
    const a = -.54 + i * .14
    const x = Math.cos(a), y = Math.sin(a)
    const z = 2 * i
    stamp(-4, 2, z, 10, 7, 2.3, stem, a)
    for (let side = -1; side <= 1; side++) {
      stamp(7 * x - side * 5 * y, 7 * y + side * 5 * x, z + side,
        8, 4, 2.8, side ? leaf : stem, a + side * .24)
    }
    stamp(-4, 2, z + 1, 11, 1.7, 1.8, leaf, a)
  }
}

const recipes = {
  beef(stamp, pose) {
    // The loose end of the roll uncurls from the seam and trails the current.
    for (let j=0;j<4;j++) {
      const reach=4+j*(1.85+pose*.34)
      stamp(reach*.53,reach*.85,-4+j*pose*.36,10,2,1.4,
        (u,v)=>Math.sin(u*10+v*.25+j*.22)>.32?'fat':'meat',-.56,'box')
    }
    // Spiral of fat on the cut end, with streaks continuing down the roll.
    stamp(0, 0, 0, 12, 8, 8, (u, v, w) => {
      if (Math.abs(u) > 0.95) {
        const r = Math.hypot(v, w)
        const swirl = Math.cos(r * 11 + Math.atan2(w, v))
        return r > 0.87 || swirl > 0.34 ? 'fat' : 'meat'
      }
      const stripe = u * 9 + v * 2 + Math.sin(v * 6 + w * 4 + u * 5)
      return Math.cos(stripe) > 0.58 || Math.sin(stripe * 2.6) > 0.94 ? 'fat' : 'meat'
    }, -0.56, 'roll')
  },

  shiitake(stamp) {
    stamp(0, 0, -6, 5, 5, 4, 'cream')
    stamp(0, 0, -3, 10.5, 10.5, 3.7, 'root')
    stamp(0, 0, 1, 12, 12, 9.5, (u, v, w) => {
      if (w < -0.35) return
      const r = Math.hypot(u, v)
      const cut = Math.abs(Math.sin(Math.atan2(v, u) * 3 + 0.5))
      if (w > 0 && r < 0.81 && r * cut < 0.46 - r * 0.46) return r * cut < 0.34 - r * 0.4 ? 'cream' : 'cut'
      return 'cap'
    })
  },

  bok(stamp, pose) {
    for (const a of [-1.35, 0.08, -0.97, -0.22, -0.61]) {
      const x = Math.cos(a), y = Math.sin(a)
      const h = a === -0.61 ? 4 : (a < -1 || a > 0 ? -4 : 0) + pose * Math.cos(4*a)
      stamp(11 * x - 5, 11 * y + 3, h, 9, 6, 4, 'leaf', a)
      for (const side of [-1, 1]) {
        stamp(13 * x - 5 + side * 4 * y, 13 * y + 3 - side * 4 * x, h + 1, 5, 3.5, 3, 'leaf', a)
      }
      stamp(4 * x - 5, 4 * y + 3, h + 1, 9, 2.7, 3, 'stem', a)
      stamp(10 * x - 5, 10 * y + 3, h + 4, 6, 0.9, 0.7, 'stem', a)
    }
    stamp(-8, 5, -2, 7, 5, 6, 'stem', -0.61)
    stamp(-11, 7, -3, 5, 4, 5, 'cream', -0.61)
  },

  tofu(stamp) {
    stamp(0, 0, 0, 8, 8, 6, (u, v, w) => {
      const edge = Math.abs(u) + Math.abs(v) + Math.abs(w)
      if (edge > 2.84) return
      const spot = Math.cos(13 * u + 19 * v) * Math.sin(17 * w - 11 * v)
      if (w === 1 && (Math.abs(u) > 0.82 || Math.abs(v) > 0.82)) return 'cream'
      return spot > 0.82 ? 'pore' : edge > 2.62 ? 'cut' : 'root'
    }, 0.54, 'box')
  },

  ball(stamp) {
    stamp(0, 0, 0, 9, 9, 9, (u, v, w) =>
      Math.cos(11 * u + 21 * v) * Math.sin(15 * w - 13 * v) > 0.95 ? 'cut' : 'cream')
    stamp(-2, 0, 9, 3, 1.5, 1, 'leaf', -0.5)
    stamp(2, 2, 9, 2, 1, 1, 'leaf', 0.7)
    stamp(2, -2, 9, 1, 1, 1, 'shell')
  },

  lotus(stamp) {
    stamp(0, 0, 0, 13, 13, 3, (u, v, w) => {
      const r = Math.hypot(u, v)
      const a = Math.atan2(v, u)
      const hole = Math.hypot((r - 0.57) * 0.8, Math.sin(a * 4) * 0.18)
      if (r > 0.91) return 'root'
      if (hole < 0.141 || r < 0.132) return w === 1 ? undefined : 'cap'
      if (hole < 0.158) return 'cut'
      return w === 1 ? 'white' : 'cream'
    }, 0, 'disk')
  },

  shrimp(stamp, pose) {
    for (const side of [-1, 1]) {
      stamp(10, 7 + side * 3, -3 + pose, 6, 3, 2, 'shell', side * 0.6)
    }
    for (let i = 0; i < 6; i++) {
      const a = 1.08 + i * 0.64 + .018 * (5-i)*pose
      const x = 9 * Math.cos(a), y = 9 * Math.sin(a)
      const r = 3 + i * 0.55
      stamp(x, y, i - 4, r, r, r, (u, v) =>
        u * Math.sin(a) - v * Math.cos(a) > 0.4 ? 'band' : 'shell')
    }
    stamp(4, -7, 2, 9, 5, 6, 'shell', 0.37)
    stamp(11, -5, 3, 5, 1.5, 1.5, 'band', 0.48)
    for (const side of [-1, 1]) {
      stamp(8, -6 + side * 3, 5, 1.9, 1.9, 1.9, 'eye')
      stamp(8, -6 + side * 3, 7, 0.8, 1.3, 0.7, 'glint')
    }
  },

  crab(stamp, pose) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        stamp(s * (12 - i), i * 5 - 4, -3, 8, 1.9, 2, 'shell', s * (i - 1) * 0.6)
        stamp(s * (18 - i), i * 8 - 3, -4, 2, 4, 1.5, 'band', -s * 0.45)
      }
      stamp(s * 12, 6, 0, 7, 2, 3, 'shell', s * 0.7)
      const lift=pose*s
      stamp(s * 15, 10, 2+lift, 5, 5, 4, 'pepper')
      stamp(s * (18+lift*.5), 16, 4+lift*1.7, 2, 6, 2, 'shell', s * 0.36)
      stamp(s * 12, 15, 3+lift*1.5, 2, 5, 2, 'shell', -s * 0.1)
    }
    stamp(0, 0, -2, 10, 9, 5, 'band')
    stamp(0, 0, 1, 12, 8, 6, 'shell')
    for (const s of [-1, 1]) {
      stamp(s * 4, 6, 5, 2, 2, 2.3, 'eye')
      stamp(s * 4, 7, 7, 0.8, 1.4, 0.7, 'glint')
    }
  },

  fish(stamp, pose) {
    for (const s of [-1, 1]) {
      stamp(-16, pose, s * 4, 6, 2, 5, 'fin')
      stamp(-21, 2*pose, s * 8, 2, 1, 4, 'fin')
      stamp(3, s * 6, 1+pose*.7, 7, 3, 2, 'fin', -s * 0.8)
    }
    stamp(-2, 0, 8, 7, 2, 4, 'fin')
    stamp(0, 0, 0, 17, 6, 9, (u, v, w) => {
      if (w < -0.13) return 'silver'
      return u < 0.35 && w < 0.8 && Math.cos(u * 17) > 0.45 ? 'silver' : 'blue'
    })
    stamp(13, 0, 0, 9, 5.8, 8, 'silver')
    stamp(20, 0, -2, 3, 3, 1, 'fin')
    for (const s of [-1, 1]) {
      stamp(15, s * 4, 4, 2.4, 2.3, 2.3, 'eye')
      stamp(16, s * 5, 5, 0.9, 1.4, 0.9, 'glint')
    }
  },

  corn(stamp) {
    stamp(0, 0, 0, 9, 9, 6, 'cream', 0, 'disk')
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * i / 7
      for (const z of [-4, 0, 4]) {
        stamp(Math.cos(a) * 9, Math.sin(a) * 9, z, 3.5, 2.4, 2.5, 'gold', a)
      }
    }
    stamp(0, 0, 6, 4, 4, 0.8, 'cut')
  },

  chili(stamp) {
    for (let i = 0; i < 16; i++) {
      const t = i / 15
      const r = 6.5 - 5.5 * t * t
      stamp(8 - 24 * t, -5 + t * (26 - 15 * t), 1 - t * 3, r, r, r, 'pepper')
    }
    stamp(1, -3, 5, 4, 1.6, 0.8, 'band', -0.62)
    stamp(10, -6, 2, 5, 5, 6, 'leaf')
    stamp(14, -8, 4, 5, 1.8, 2, 'leaf', -0.3)
    stamp(17, -7, 5, 1.7, 3.5, 1.5, 'stem', -0.32)
  },

  egg(stamp) {
    stamp(0, 0, 4, 14, 11, 12, (u, v, w) => {
      if (w <= 0) return w === 0 ? 'glint' : 'white'
    }, -0.48)
    stamp(-1, 1, 4, 7, 7, 3, 'yolk')
    stamp(-3, 0, 7, 2.1, 1.3, 0.7, 'glint', -0.64)
  },

  enoki(stamp) {
    for (let i = 0; i < 7; i++) {
      const a = -1.35 + i * 0.23
      const l = i % 2 ? 18 : 22
      const x = Math.cos(a) * l, y = Math.sin(a) * l
      stamp(x / 2 - 9, y / 2 + 6, -2, l / 2, 1.4, 2, 'white', a)
      stamp(x - 9, y + 6, 0, 3.4, 3.4, 3, 'cream')
    }
    for (let i = 0; i < 4; i++) {
      const a = -1.25 + i * 0.38
      const x = Math.cos(a) * 14, y = Math.sin(a) * 14
      stamp(x / 2 - 9, y / 2 + 6, 2, 7, 1.4, 1.6, 'white', a)
      stamp(x - 9, y + 6, 4, 3, 3, 3, 'cream')
    }
    stamp(-10, 7, 0, 7, 5, 5, 'white', -0.65)
    stamp(-6, 4, 0, 3, 6, 6, 'leaf', -0.65)
  },

  dumpling(stamp) {
    stamp(0, 1, -1, 14, 8, 7, (u, v, w) => w < -0.38 ? 'root' : 'cream')
    for (let i = -4; i <= 4; i++) {
      const bend = i * i / 3
      stamp(i * 3.5, bend - 3, 5 - bend, 2.6, 3.8, 4.5, 'white', 0.59)
    }
  },

  octopus(stamp, pose) {
    // Four pairs fan out at different depths. The tips turn back toward the
    // mantle, exposing the pale inner flesh and rows of raised suction cups.
    const arms = [
      [[4,-2,-3], [7,-6,-4], [11,-9,-3], [13,-13,1], [11,-15,2], [9,-13,1]],
      [[5,0,-3], [10,-1,-4], [15,-2,-4], [18,-3,-1], [18,-5,2], [16,-6,1]],
      [[4,3,-2], [8,4,-4], [12,7,-6], [16,9,-7], [18,11,-4], [18,10,-2]],
      [[2,4,-2], [3,7,-5], [7,11,-6], [7,16,-5], [4,18,-2], [2,16,-2]],
    ]
    for (const s of [-1, 1]) for (const [i, path] of arms.entries()) {
      const cups = []
      for (let j = 0; j <= 15; j++) {
        const k = Math.min(4, Math.floor(j / 3))
        const f = j / 3 - k
        const [x, y, z] = path[k].map((v, axis) => v + (path[k + 1][axis] - v) * f)
        const u = j / 15
        const wave = pose * u * u * (i % 2 ? s : -s)
        const a = s * (x + wave * .8), b = y + wave * .6, h = z - wave
        const radius = 2.55 - 1.38 * u
        stamp(a, b, h, radius, radius, radius, (_, v, w) => v > .5 || w < -.4 ? 'underside' : 'octopus')
        if (j === 6 || j === 10) cups.push([Math.round(a), Math.round(b), Math.round(h + radius)])
      }
      for (const [a, b, h] of cups) {
        stamp(a, b, h, 1.55, 2, 1.2, 'cup')
        stamp(a, b, h + 1, .9, 1, .5, 'octopus')
      }
    }
    stamp(0, 1, -2, 7, 6, 4, 'underside')
    stamp(0, -2, 5, 9.3 - pose * .17, 8.7, 9.7 + pose * .23, 'octopus')
    for (const s of [-1, 1]) {
      stamp(4 * s, 5.5, 6.5, 1.85, 2, 2.4, 'pupil')
      stamp(4 * s - .8, 5.6, 8, .85, 1.5, 1, 'glint')
    }
    stamp(-4, -4, 13.6, 2.6, 1.5, 1.1, 'glint', -.55)
    stamp(-6, -.6, 12, 1.25, 1.3, .9, 'glint')
    stamp(0, -4, 14, .9, 1, .9, 'glint')
  },

  star(stamp, pose) {
    stamp(0, 0, 0, 16, 19, 4, (u, v, w) => {
      const r = Math.hypot(u, v)
      const sector = Math.acos(Math.cos((Math.atan2(v, u) + Math.PI / 2) * 5)) / 5
      const edge = r * (Math.cos(sector) + 1.9 * Math.sin(sector))
      if (edge > 1.06) return
      if (w < 0.8) return 'yolk'
      if (edge > 0.87) return 'cream'
      return 'gold'
    }, 0, 'disk')
    for (const s of [-1, 1]) {
      if (pose) stamp(3*s,1,4,2,.9,.9,'eye')
      else {
        stamp(3 * s, 1, 4, 1.3, 3.3, 1.6, 'eye')
        stamp(3 * s, 0, 6, 0.8, 1.2, 0.7, 'glint')
      }
      stamp(5 * s, 4, 4, 1.7, 1.4, 0.7, 'meat')
    }
    stamp(0, 5, 4, 1.6, 1, 1, 'eye')
  },

  lamb(stamp, pose) {
    for (let i = 0; i < 3; i++) {
      stamp(3 - (3+pose*.7) * i, 2 - 2 * i, i * 4 - 4, 13, 9, 2, (u, v, w) => {
        if (u * u + v * v > 1.34 || Math.abs(u) + Math.abs(w) > 1.91) return
        const marbling = Math.sin(11 * u + i) * 0.08
        if (w < -0.52) return 'meat'
        if (v < -0.62 + marbling || v > 0.72 + marbling) return 'fat'
        if (Math.abs(v + marbling * 2) < 0.12) return 'fat'
        return 'rose'
      }, -0.52 + i * (0.19+pose*.07), 'box')
    }
  },

  potato(stamp) {
    for (const s of [-1, 1]) {
      stamp(s * 2, -s * 4, s * 2, 13, 10, 2, (u, v, w) => {
        if (w < 1 || Math.hypot(u, v) > 0.92) return 'root'
        if (Math.sin(u * 13) * Math.cos(v * 5) > 0.85) return 'gold'
        return 'wheat'
      }, -0.25, 'disk')
    }
  },

  tripe(stamp) {
    for (let i = -4; i <= 4; i++) {
      const z = Math.sin(i * 0.96) * 3
      const y = i * 3
      stamp(0, y, z, 14 - Math.abs(i), 2.8, 3, 'tripe', -0.16)
      for (let j = -2; j <= 2; j++) {
        stamp(j * 4, y - j * 0.6, z + 2, 1.8, 1.3, 2.3, 'tripe')
      }
    }
  },

  noodle(stamp) {
    for (let i = 0; i < 5; i++) {
      const a = i * 0.52
      for (let j = 0; j < 40; j++) {
        const t = Math.PI * j / 20
        const x = 12 * Math.cos(t), y = 8 * Math.sin(t) + 1.3 * Math.sin(5 * t)
        stamp(x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a),
          i * 1.7 - 4 + 1.4 * Math.sin(3 * t), 1.8, 1.9, 1.8, 'wheat')
      }
    }
    stamp(0, 0, -2, 8, 8, 3.7, 'wheat')
    stamp(-2, -2, 3, 3, 1.5, 0.8, 'leaf', -0.4)
    stamp(1, 2, 3, 2.4, 1, 1, 'leaf', 0.7)
  },

  meatball(stamp) {
    stamp(0, 0, 0, 10, 10, 10, (u, v, w) => {
      if (w > 0.71 && Math.min(Math.abs(u + v), Math.abs(u - v)) < 0.14) return 'pore'
      const speck = Math.cos(13 * u + 9 * v) * Math.sin(19 * w - 17 * v)
      return speck > 0.91 ? 'root' : speck < -0.81 ? 'cap' : 'roast'
    })
  },

  daikon(stamp) {
    stamp(0, 0, 0, 11, 11, 6, (u, v, w) => {
      const r = Math.hypot(u, v)
      if (r > 0.91 && Math.abs(w) === 1) return
      if (w < 1 || r > 0.77) return 'radish'
      if (r < 0.62 && Math.min(Math.abs(u), Math.abs(v)) < 0.078) return 'cream'
      return 'glint'
    }, 0.52, 'disk')
  },

  scallop(stamp) {
    stamp(0, -9, -4, 9, 5, 2, 'rose')
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.24
      stamp(9 * Math.sin(a), 10 * Math.cos(a) - 7, -3,
        3.4, 12, 2.6, i % 2 ? 'fat' : 'sucker', -a)
    }
    stamp(0, 0, -1, 12, 10, 2, 'white')
    stamp(5, 2, 0, 4, 8, 3, 'shell', 0.57)
    stamp(-2, -1, 1, 7, 7, 5, 'cream')
    stamp(-3, -2, 6, 2, 1.2, 1, 'leaf', 0.63)
    stamp(0, 0, 6, 2, 1, 1, 'gold')
  },

  chicken(stamp) {
    stamp(-10, 6, -2, 9, 2.5, 2.5, 'white', -0.54)
    stamp(-17, 8, -2, 3, 3, 3, 'white')
    stamp(-14, 12, -2, 3, 3, 3, 'white')
    stamp(-2, 1, 0, 10, 6, 6, 'roast', -0.54)
    stamp(6, -3, 1, 11, 9, 9, (u, v, w) => {
      if (w > 0.55 && Math.cos(11 * u + 4 * v) > 0.76) return 'cap'
      return 'roast'
    }, -0.54)
    stamp(7, -9, 7, 3, 1.4, 0.8, 'cream', 0.2)
  },

  bamboo(stamp) {
    for (let i = 0; i < 6; i++) {
      const r = 9 - 1.3 * i
      stamp(i * 4 - 8, 5 - 2.5 * i, i - 3, 6, r, r, (u, v, w) => {
        if (w < 0.1) return 'root'
        if (i === 5) return 'leaf'
        return u > 0.08 ? 'wheat' : 'radish'
      }, -0.56)
    }
    stamp(-11, 7, -2, 3, 8, 8, 'cream', -0.56)
  },

  rib(stamp) {
    stamp(0, 0, 0, 16, 4, 4, 'white', -0.62)
    for (const s of [-1, 1]) {
      stamp(12 * s, -9 * s, 0, 3.4, 4.8, 5, 'cream', -0.62)
      stamp(14 * s, -11 * s, 0, 1.6, 3.3, 2.5, 'fat', -0.62)
    }
    stamp(0, 0, 0, 10, 9, 8, (u, v, w) => {
      if (Math.abs(u) + Math.abs(v) + Math.abs(w) > 2.6) return
      if (v < -0.67 && w > 0.8) return 'fat'
      if (Math.sin(u * 9 + w * 3) + v > 1.24) return 'belly'
      return 'cap'
    }, -0.62, 'box')
  },

  fillet(stamp) {
    stamp(0, 0, 0, 16, 8, 5, (u, v, w) => {
      if (v > 0.55) return w > 0.2 ? 'silver' : 'blue'
      if (Math.cos(15 * u + 4 * v) > 0.78) return 'cream'
      return 'white'
    }, -0.35)
    stamp(-4, -1, 5, 4, 1.2, 0.7, 'leaf', 0.58)
    stamp(1, -1, 5, 3, 1, 0.7, 'leaf', -0.88)
  },

  pork(stamp) {
    stamp(0, 0, 0, 13, 7, 7, (u, v, w) => {
      if (Math.abs(u) + Math.abs(v) + Math.abs(w) > 2.64) return
      if (w > 0.88) return Math.abs(v) > 0.75 || Math.sin(13 * u + 4 * v) > 0.91 ? 'fat' : 'belly'
      return Math.sin(w * 6.4 + u + Math.sin(u * 4 + v * 3)) > 0 ? 'meat' : 'fat'
    }, 0.44, 'box')
  },

  cabbage(stamp) {
    for (let i = -2; i <= 2; i++) {
      const a = -0.59 + i * 0.32
      const x = Math.cos(a), y = Math.sin(a)
      const z = 3 - Math.abs(i) * 2
      stamp(7 * x - 8, 7 * y + 6, z, 13, 4, 3, 'radish', a)
      for (let j = 0; j < 4; j++) {
        const length = 12 + j * 3 - Math.abs(i)
        stamp(length * x - 8, length * y + 6, z + j * 0.6,
          4.6, 5.2, 3.5, (j + i) % 2 ? 'napa' : 'stem', a)
      }
      stamp(5 * x - 8, 5 * y + 6, z + 1, 11, 2.1, 2.7, 'white', a)
    }
  },

  sausage(stamp) {
    stamp(8, -5, 0, 7, 7, 7, 'pepper')
    stamp(0, 0, 0, 12, 7, 7, (u, v, w) => {
      if (u < -0.95) {
        if (v * v + w * w > 0.72) return 'pepper'
        return Math.sin(12 * v + 9 * w) > 0.88 ? 'fat' : 'rose'
      }
      if (w > 0.42 && Math.cos(13 * u - 3 * v) > 0.58) return 'belly'
      return 'pepper'
    }, -0.63, 'roll')
  },

  cake(stamp) {
    stamp(0, 0, 0, 13, 13, 3, (u, v, w) => {
      const r = Math.hypot(u, v)
      const a = Math.atan2(v, u)
      if (r > 0.91 + 0.085 * Math.cos(12 * a)) return
      if (r < 0.74 && Math.cos(16 * r + a) > 0.14) return 'rose'
      return 'white'
    }, 0, 'disk')
  },

  spine(stamp) {
    for (const s of [-1, 1]) {
      stamp(s * 9, -2, 0, 7, 5, 6, 'roast', s * .48)
      stamp(s * 12, -5, 2, 4, 3, 3, 'cream', s * .48)
      stamp(s * 7, 5, 0, 6, 7, 6, 'cap')
    }
    stamp(0, -7, 1, 4, 9, 4, 'roast')
    stamp(0, -10, 4, 2, 6, 2, 'cream')
    stamp(0, 2, 0, 9, 8, 7, (u, v, w) => {
      const r = Math.hypot(u, v)
      if (r > .79) return 'cap'
      if (r > .46) return 'cream'
      return w < .6 ? 'pore' : undefined
    }, 0, 'disk')
  },

  shreds(stamp) {
    stamp(0, 0, -2, 13, 9, 5, 'cream')
    for (let i = 0; i < 9; i++) {
      const a = i * .37
      for (let j = 0; j < 48; j++) {
        const t = Math.PI * j / 24
        const x = 13 * Math.cos(t), y = 5 * Math.sin(t)
        stamp(x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a),
          i - 4 + .75 * Math.cos(3 * t), 1.4, 1.35, 1.25, i % 2 ? 'cream' : 'white')
      }
    }
    stamp(-1, -2, 5, 5, 1, 1, 'shell', -.45)
    stamp(1, 1, 5, 4, 1.2, 1, 'leaf', .44)
  },

  belly(stamp) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 3.6
      const z = Math.cos(i * 1.5) * 2.4
      stamp(x, -x * .38, z, 3, 10, 4.6, 'cream', -.42)
      stamp(x, -x * .38, z + 3, 1.8, 10, 2.5, 'white', -.42)
    }
    stamp(3, 8, -2, 12, 2, 2.5, 'fat', -.38)
  },

  kimchi(stamp) {
    fermentedLeaves(stamp, 'pepper', 'band')
    stamp(0, 2, 7, 8, 1.6, 1, 'white', -.28)
    stamp(5, -5, 8, 3, 1.5, 1, 'leaf', .75)
  },

  mint(stamp) {
    stamp(-5, 5, -2, 12, 1.4, 1.7, 'stem', -.86)
    for (const a of [-2.7, -1.54, .42, -.56]) {
      const x = Math.cos(a), y = Math.sin(a)
      const z = a === -.56 ? 4 : a > 0 ? 1 : -1
      stamp(7 * x - 1, 7 * y + 1, z, 9, 6, 3, (u, v) => {
        const d = Math.abs(v)
        if (d > .74 && Math.sin(18 * u) > 0) return
        return d < .15 || Math.cos(11 * u - 5 * d) > .84 ? 'stem' : 'mint'
      }, a)
    }
  },

  pickle(stamp) {
    fermentedLeaves(stamp, 'brine', 'radish')
    stamp(6, 0, 7, 7, 3, 2, 'brine', -.48)
    stamp(5, -5, 8, 3, 1.5, 1, 'napa', -.67)
  },

  cheese(stamp) {
    stamp(0, 0, 2, 12, 12, 2, (u, v, w) => {
      if (Math.abs(u) + Math.abs(v) > 1.88) return
      if (Math.hypot(u + .5, v + .35) < .24 || Math.hypot(u - .4, v - .23) < .18) {
        return w < .6 ? 'yolk' : undefined
      }
      return w === 1 && v < -.85 ? 'wheat' : 'gold'
    }, .42, 'box')
    stamp(-12, 7, -2, 2.5, 2, 5.5, 'gold')
    stamp(-5, 11, -1, 2, 2, 3, 'gold')
    stamp(5, 14, -3, 2.4, 2.5, 6, 'gold')
  },
}

const stacks = new Map()
const frames = new Map()
const width = 64
const origin = width / 2
const directions = 64

// Paint a stack of horizontal sprite slices. Each texel retains a material and
// a surface normal, so a turning roll catches the light from the same lamp.
function buildStack(id, pose) {
  const layers = new Map()
  function stamp(x, y, z, rx, ry, rz, paint, angle = 0, shape = 'round') {
    const c = Math.cos(angle), s = Math.sin(angle)
    const dx = Math.abs(c * rx) + Math.abs(s * ry)
    const dy = Math.abs(s * rx) + Math.abs(c * ry)
    for (let k = Math.ceil(z - rz); k <= z + rz; k++) {
      if (!layers.has(k)) layers.set(k, { pixels: new Array(width * width), radius: 0 })
      const slice = layers.get(k)
      for (let j = Math.ceil(y - dy); j <= y + dy; j++) {
        for (let i = Math.ceil(x - dx); i <= x + dx; i++) {
          const u = ((i - x) * c + (j - y) * s) / rx
          const v = ((j - y) * c - (i - x) * s) / ry
          const w = (k - z) / rz
          let nx = u, ny = v, nz = w
          if (shape === 'round') {
            if (u * u + v * v + w * w > 1) continue
          } else if (shape === 'roll') {
            if (Math.abs(u) > 1 || v * v + w * w > 1) continue
            if (Math.abs(u) > 0.95) { ny = nz = 0 }
            else nx = 0
          } else if (shape === 'disk') {
            if (u * u + v * v > 1) continue
            if (w === 1) { nx = ny = 0 }
            else nz = 0
          } else {
            if (Math.abs(u) > 1 || Math.abs(v) > 1) continue
            if (w === 1) { nx = ny = 0 }
            else if (Math.abs(u) > Math.abs(v)) { ny = nz = 0 }
            else { nx = nz = 0 }
          }
          const material = typeof paint === 'function' ? paint(u, v, w) : paint
          if (!material) continue
          slice.radius = Math.max(slice.radius, Math.hypot(i, j) + 1)
          slice.pixels[(j + origin) * width + i + origin] = {
            material, x: nx * c - ny * s, y: ny * c + nx * s, z: nz,
          }
        }
      }
    }
  }
  recipes[id](stamp, pose)
  return [...layers].sort(([a], [b]) => a - b)
}

const palettes = [0, 1, 2, 3, 4].map(stage => {
  const colors = {}
  for (const [material, ramp] of Object.entries(ramps)) {
    const done = (simmered[material] || ramp).split(' ')
    colors[material] = ramp.split(' ').map((raw, i) => {
      const rgb = [0, 2, 4].map(offset => {
        const channel = hex => parseInt(hex.slice(offset, offset + 2), 16)
        const t = material === 'octopus' && stage === 1 ? .72 : Math.min(1, stage / 2)
        const value = channel(raw) * (1 - t) + channel(done[i]) * t
        return value * (1 - Math.max(0, stage - 2) * (offset ? 0.25 : 0.15))
      })
      return [...rgb, material === 'octopus' && !stage ? 228 + i * 6 : 255]
    })
  }
  return colors
})

function render(id, direction, stage, pose) {
  const shape=id+pose
  if (!stacks.has(shape)) stacks.set(shape, buildStack(id,pose))
  const a = direction * Math.PI * 2 / directions
  const c = Math.cos(a), s = Math.sin(a)
  const colors = palettes[stage]
  const pixels = new Array(width * width)
  let left = width, top = width, right = 0, bottom = 0
  // Rotate every layer about the same pivot, compress depth and lift by z.
  // Inverse mapping keeps adjacent texels joined even on the diagonals.
  for (const [z, slice] of stacks.get(shape)) {
    const limit = slice.radius * 0.57
    for (let row = Math.ceil(-limit - z * 0.82); row <= limit - z * 0.82; row++) {
      const y = (row + z * 0.82) / 0.57
      const span = Math.floor(Math.sqrt(slice.radius * slice.radius - y * y))
      for (let x = -span; x <= span; x++) {
        const u = Math.round(x * c + y * s) + origin
        const v = Math.round(y * c - x * s) + origin
        const texel = slice.pixels[v * width + u]
        if (!texel) continue
        const nx = texel.x * c - texel.y * s
        const ny = texel.y * c + texel.x * s
        const light = texel.z * 0.87 - nx * 0.46 - ny * 0.22
        const shade = light < -0.4 ? 0 : light < -0.05 ? 1 : light < 0.45 ? 2 : light < 0.88 ? 3 : 4
        pixels[(row + origin) * width + x + origin] = colors[texel.material][shade]
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, row)
        bottom = Math.max(bottom, row)
      }
    }
  }
  const canvas = document.createElement('canvas')
  canvas.width = right - left + 3
  canvas.height = bottom - top + 3
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(canvas.width, canvas.height)
  const ink = id === 'octopus' ? [61, 24, 12, 255] : [54, 13, 32, 255]
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y + top - 1 + origin) * width + x + left - 1 + origin
      const edge = pixels[i - 1] || pixels[i + 1] || pixels[i - width] || pixels[i + width]
      if (pixels[i] || edge) image.data.set(pixels[i] || ink, 4 * (y * canvas.width + x))
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

function frame(id, angle, cooked, pose=0) {
  const direction = Math.round(angle * directions / (2 * Math.PI)) & (directions - 1)
  const stage = Math.round(Math.max(0, Math.min(2, cooked)) * 2)
  const key = id + ':' + direction + ':' + stage + ':' + pose
  if (!frames.has(key)) {
    // Keep a rolling selection of frames instead of every dish from earlier stages.
    if (frames.size >= 512) frames.delete(frames.keys().next().value)
    frames.set(key, render(id, direction, stage, pose))
  }
  return frames.get(key)
}

export function drawFood(ctx, id, x, y, angle = 0, scale = 1, cooked = 0, pose = 0) {
  const sprite = frame(id, angle, cooked, pose)
  const w = Math.round(sprite.width * scale)
  const h = Math.round(sprite.height * scale)
  ctx.drawImage(sprite, Math.round(x - w / 2), Math.round(y - h / 2), w, h)
}

export function foodSize(id) {
  const sprite = frame(id, 0, 0)
  return [sprite.width, sprite.height]
}
