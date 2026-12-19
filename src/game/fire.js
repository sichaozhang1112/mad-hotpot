const rates = [.65, .8, 1, 1.25, 1.5]
const secondsPerStep = 2.5 / 4

export function setFire(g, level) {
  if (g.ended || !Number.isInteger(level) || level < 0 || level > 4) return false
  g.fire = level
  return true
}

export function fireRate(g) {
  const level = 4 * g.intensity
  const i = Math.min(3, Math.floor(level))
  return rates[i] + (rates[i+1] - rates[i]) * (level-i) + (g.flare ? .4 : 0)
}

// Integrate each straight section of the ramp, including a partly heated
// frame. The same elapsed time must cook the same amount at any frame rate.
export function advanceFire(g, dt) {
  if (dt <= 0 || g.ended || g.chill > 0) return 0
  const target = g.flare ? 4 : g.fire
  let cooking = 0
  while (dt > 0 && g.intensity * 4 !== target) {
    const level = g.intensity * 4
    const next = level < target ? Math.floor(level)+1 : Math.ceil(level)-1
    const duration = Math.abs(next-level) * secondsPerStep
    const step = Math.min(dt,duration)
    const before = fireRate(g)
    g.intensity = (step === duration ? next : level+(next-level)*step/duration) / 4
    cooking += step * (before+fireRate(g)) / 2
    dt -= step
  }
  return cooking + dt * fireRate(g)
}

// Heat surges override the burner for the last three seconds of each cycle.
// Keep the player's selection so the broth cools back to it afterwards.
export function cookingTime(g, dt) {
  if (g.level.trick !== 'heat') return advanceFire(g,dt)
  const end = g.elapsed + dt
  let cooking = 0, t = g.elapsed
  while (t < end) {
    const cycle = Math.floor(t/10)*10
    g.flare = t >= cycle+7
    const next = Math.min(end,cycle+(g.flare ? 10 : 7))
    cooking += advanceFire(g,next-t)
    t = next
  }
  g.flare = end % 10 >= 7
  return cooking
}
