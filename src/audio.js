// Four-bar phrases in scale degrees, one character per eighth note.
const phrases = [
  '0.234.32' + '1.0.1..2' + '3.53.23.' + '1..20...',
  '2.3.5.64' + '5..32.10' + '1.24.321' + '0...3.12',
  '5..434.2' + '3.22.10.' + '1.2.432.' + '1.01....',
  '3.246.52' + '4.35.3.2' + '1..20.31' + '0...0...'
]
const scale = [0, 2, 4, 7, 9]
const roots = [262, 220, 247, 294, 262, 233, 277, 196, 247, 220, 196, 294]
const tempos = [110, 98, 115, 104, 107, 91, 111, 102, 121, 117, 94, 102]

let ctx, master, timer
let region, step, next

function tone(at, hz, duration, volume, end = hz, wave = 'sine') {
  const voice = ctx.createOscillator()
  const amp = ctx.createGain()
  voice.type = wave
  voice.frequency.setValueAtTime(hz, at)
  if (end !== hz) voice.frequency.exponentialRampToValueAtTime(end, at + duration)
  amp.gain.setValueAtTime(0, at)
  amp.gain.linearRampToValueAtTime(volume, at + .005)
  amp.gain.exponentialRampToValueAtTime(.0001, at + duration)
  voice.connect(amp).connect(master)
  voice.start(at)
  voice.stop(at + duration)
}

function pluck(at, hz, volume, length) {
  tone(at, hz, length, volume, hz, 'triangle')
  tone(at, hz * 2.005, length * .42, volume * .44)
  tone(at, hz * 3.01, length * .16, volume * .19)
}

function score(at, n, beat) {
  const root = roots[region]
  const bar = Math.floor(n / 8) % 8
  const phrase = phrases[(Math.floor(n / 32) + region) % phrases.length]
  const degree = phrase[n % 32]
  if (degree !== '.') {
    const pitch = scale[degree % 5] + (degree >= 5 ? 12 : 0)
    const hz = root * 2 ** (pitch / 12)
    pluck(at, hz, n % 2 ? .045 : .063, beat * 2.2)
    if (n % 4 === 0) tone(at + beat * 1.5, hz, beat * 1.2, .013)
  }
  if (n % 4 === 0) {
    const bass = [0, -3, -5, 0, -3, 0, -5, 0][bar]
    tone(at, root * 2 ** (bass / 12 - 1), beat * 3, .06)
  }
  if (n % 4 === 2) tone(at, 630, .09, .022, 430)

  // Small pitch sweeps at uneven intervals give the boil a soft, liquid pop.
  const bubble = 170 + (n * 137 % 270)
  tone(at + beat * (n * 43 % 79) / 100, bubble, .065, .023, bubble * 2.2)
  if (n % 3) tone(at + beat * .81, bubble * .66, .048, .016, bubble * 1.5)
}

function schedule() {
  const beat = 30 / tempos[region]
  next = Math.max(next, ctx.currentTime)
  while (next < ctx.currentTime + .13) {
    score(next, step++, beat)
    next += beat
  }
}

export function setAudio(enabled, area = 0) {
  if (!enabled) {
    clearInterval(timer)
    timer = null
    if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, .008)
    return
  }
  if (!globalThis.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  if (timer && region === area) return
  clearInterval(timer)
  master.gain.setTargetAtTime(1, ctx.currentTime, .008)
  if (region !== area) step = 0
  region = area
  next = ctx.currentTime + .06
  schedule()
  timer = setInterval(schedule, 50)
}

const chimes = {
  secret: [0, 7, 12, 16, 19, 24],
  start: [0, 4, 7, 12], good: [4, 7], perfect: [7, 12, 16],
  win: [0, 4, 7, 9, 12, 16, 19, 24], lose: [4, 2, -3, -5], ice: [16, 19, 24, 28]
}

export function sound(id) {
  if (!timer) return
  const now = ctx.currentTime
  if (id === 'click') {
    tone(now, 830, .06, .095, 485)
    tone(now + .03, 1220, .052, .041, 950)
  } else if (id === 'drop' || id === 'drink') {
    const gulp = id === 'drink'
    for (let i=0; i<(gulp?4:2); i++) {
      const pitch = (gulp?260:480) + 53*i
      tone(now+i*(gulp ? .115 : .04),pitch,.11,.06,pitch*(gulp?1.9:.38))
    }
  } else if (id === 'order') {
    pluck(now,880,.07,.38)
    pluck(now+.09,1320,.045,.65)
  } else if (id === 'miss') {
    tone(now, 290, .23, .108, 98, 'triangle')
  } else if (id === 'lift' || id === 'fish') {
    const start = id === 'fish' ? 176 : 345
    tone(now, start, .15, .094, start * 2.5)
    tone(now + .075, start * 1.25, .12, .061, start * 3)
  } else {
    const spacing = id === 'win' || id === 'lose' ? .123 : .068
    chimes[id].forEach((note, i) => {
      pluck(now + i * spacing, roots[region] * 2 ** (note / 12), .12, .54)
    })
  }
}
