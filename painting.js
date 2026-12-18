export function painting(ctx) {
  let seed = 7353
  const random = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n)
  const pick = colors => colors[random(colors.length)]
  function r(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function oval(x, y, a, b, color) {
    for (let j = -b; j <= b; j++) {
      const d = Math.round(a * Math.sqrt(1 - j * j / (b + 0.4) ** 2))
      r(x - d, y + j, d * 2 + 1, 1, color)
    }
  }
  function line(x, y, u, v, color, size = 1) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= n; i++) r(x + (u - x) * i / n, y + (v - y) * i / n, size, size, color)
  }
  function glow(x, y, radius, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    r(x - radius, y - radius, radius * 2, radius * 2, g)
  }

  return { random, pick, r, oval, line, glow }
}
