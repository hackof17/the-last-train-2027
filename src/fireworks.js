import { random, TAU, sin, cos } from './workshop.js'
import { glow, spark } from './landscape.js'

export const palettes = [
  ['255,169,67', '255,228,156', '255,248,213'],
  ['255,89,95', '255,163,112', '255,233,182'],
  ['89,158,255', '178,211,255', '255,249,234'],
  ['255,130,53', '255,198,102', '255,246,205'],
]
const clamp = (v) => Math.min(1, Math.max(0, v))
const travel = (u) => 1 - Math.exp(-2.05 * Math.max(0, u))
const stamps = new Map()
function sprite(color, soft) {
  const key = color + soft
  if (stamps.has(key)) return stamps.get(key)
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const ctx = c.getContext('2d')
  glow(ctx, 24, 24, 24, 24, color, 1, soft ? 0.54 : 0.145)
  if (!soft) {
    ctx.fillStyle = 'rgb(' + color + ')'
    ctx.beginPath()
    ctx.arc(24, 24, 4.5, 0, TAU)
    ctx.fill()
  }
  stamps.set(key, c)
  return c
}

// Sparks follow a ballistic arc with exponential drag. Their earlier
// positions form fine, discontinuous tails rather than a growing 2D circle.
export function shell(x, y, r, colors, delay, seed, accent = false) {
  const rng = random(seed),
    p = []
  const count = Math.floor((accent ? 222 : 147) * Math.min(1, 0.46 + r / 225))
  for (let i = 0; i < count; i++) {
    const a = (TAU * (i + rng())) / count
    const depth = rng() * 2 - 1
    const mag = 0.98 * Math.sqrt(1 - depth * depth) * (0.74 + rng() * 0.36)
    const scale = i % 6 === 0 ? 0.53 : 1
    const len = r * scale * mag
    p.push({
      vx: cos(a) * len,
      vy: sin(a) * len,
      life: 0.94 + rng() * 0.79,
      lag: rng() * 0.102,
      dot: 0.8 + rng() * 0.9,
      tail: 0.18 + rng() * 0.6,
      phase: rng() * 14,
      alt: i % 9 === 1,
      hot: rng() > 0.32,
      fall: (0.13 + rng() * 0.077) * r,
    })
  }
  return { x, y, r, colors, p, time: -delay, accent }
}

export function paint(ctx, s, alpha) {
  const { x, y, r, p, colors, time: t } = s
  const [red, gold, white] = colors
  ctx.globalAlpha = alpha
  if (t < 0) {
    if (t < -0.46) return
    const a = -t / 0.46,
      h = r * 1.81 * a,
      b = x + a * a * r * 0.24
    const trail = ctx.createLinearGradient(b, y + h, b, y + h + r * 0.72)
    trail.addColorStop(0, 'rgb(' + gold + ')')
    trail.addColorStop(1, 'rgba(' + red + ',0)')
    ctx.beginPath()
    ctx.moveTo(b, y + h)
    ctx.lineTo(b + a * r * 0.262, y + h + r * 0.72)
    ctx.strokeStyle = trail
    ctx.lineWidth = 1.25
    ctx.stroke()
    glow(ctx, b, y + h, 13, 13, gold, 0.98)
    spark(ctx, b, y + h, 3.2)
    return
  }
  const fade = clamp(1.19 - t * 0.7)
  alpha *= 0.13 + 0.87 * clamp(t * 3.4) * clamp(r / 79)
  const radius = r * (0.52 + travel(t) * 0.95)
  glow(ctx, x, y, radius, radius, red, 0.226 * fade, 0.52)
  const core = r * (0.027 + 0.33 * Math.exp(-5 * t))
  glow(ctx, x, y, core, core, white, 0.74 * fade)
  const ember = sprite(gold, false),
    flare = sprite(white, false),
    haze = sprite(red, true)
  const width = clamp(r / 130) * 0.44 + 0.62
  ctx.lineWidth = width * 0.67
  ctx.lineCap = 'round'
  for (const a of p) {
    const q = t - a.lag
    if (q <= 0 || q > a.life) continue
    const op = clamp((a.life - q) * 2.25) * clamp(q * 7.5)
    const pulse = 0.68 + 0.32 * sin(q * 18 + a.phase)
    const speed = travel(q)
    const xx = x + speed * a.vx,
      yy = y + speed * a.vy + a.fall * q * q
    const d = width * a.dot * (0.36 + 0.64 * clamp((speed * r) / 48))
    const tail = Math.min(q, a.tail)
    const len = 7
    ctx.beginPath()
    ctx.moveTo(xx, yy)
    for (let k = 1; k <= len; k++) {
      const u = q - (tail * k) / len
      const m = travel(u)
      const ax = x + a.vx * m,
        ay = y + a.vy * m + a.fall * u * u
      ctx.lineTo(ax, ay)
      if (a.hot && k % 2 === 1) {
        ctx.globalAlpha = alpha * op * (1 - k / 9) * (0.31 + 0.68 * sin(a.phase * k + 2 * q) ** 2)
        const size = d * (1.45 - 0.1 * k)
        ctx.fillStyle = 'rgb(' + gold + ')'
        ctx.fillRect(ax - size / 2, ay - size / 2, size, size)
      }
    }
    ctx.globalAlpha = alpha * op * (0.43 + 0.51 * pulse) * (1 - 0.77 * clamp(q - 0.27))
    ctx.strokeStyle = 'rgb(' + (a.alt ? white : a.hot ? gold : red) + ')'
    ctx.stroke()
    ctx.globalAlpha = alpha * op * (0.38 + 0.62 * pulse)
    const z = d * 3.58
    ctx.drawImage(haze, xx - z * 1.7, yy - z * 1.7, z * 3.4, z * 3.4)
    ctx.drawImage(a.hot ? flare : ember, xx - z, yy - z, z * 2, z * 2)
  }
  ctx.globalAlpha = 1
}

export function atmosphere(sky, flakes) {
  const back = sky.getContext('2d'),
    front = flakes.getContext('2d')
  let W,
    H,
    unit,
    mobile,
    events = [],
    dust = [],
    next = 0,
    index = 0,
    wind = 0
  const rng = random(61524)
  function launch(u, v, r, p, delay = 0, accent = false) {
    if (events.length >= 14) events.shift()
    events.push(shell(u * W, v * H, unit * r, palettes[p], delay, (rng() * 1e9) | 0, accent))
  }
  function schedule(initial = false) {
    const list = mobile
      ? [
          [0.09, 0.337, 0.195, 0],
          [0.94, 0.232, 0.169, 1],
          [0.788, 0.405, 0.17, 2],
          [0.066, 0.177, 0.181, 3],
          [0.926, 0.32, 0.218, 0],
        ]
      : [
          [0.448, 0.181, 0.157, 0],
          [0.935, 0.294, 0.14, 1],
          [0.033, 0.407, 0.135, 3],
          [0.54, 0.098, 0.11, 2],
          [0.105, 0.19, 0.095, 1],
          [0.937, 0.384, 0.197, 0],
          [0.428, 0.25, 0.131, 3],
          [0.015, 0.32, 0.16, 2],
        ]
    if (initial) {
      launch(...list[0], -0.45)
      launch(...list[1], -0.67)
      launch(...list[2], -0.95)
      index = 3
      next = 0.12
    } else {
      const [x, y, r, p] = list[index % list.length]
      launch(x + (rng() - 0.5) * 0.049, y + (rng() - 0.5) * 0.059, r * (0.95 + 0.38 * rng()), p, 0.39)
      if (index % 3 === 0) launch(x - 0.05, y + 0.11, r * 0.41, 0, 0.52)
      index++
      next = 0.68 + 0.395 * rng()
    }
  }
  return {
    resize({ w, h, dpr }) {
      W = w
      H = h
      mobile = w <= h
      unit = Math.min(w, h)
      const scale = Math.min(1.55, dpr)
      for (const ctx of [front, back]) {
        ctx.canvas.width = Math.round(w * scale)
        ctx.canvas.height = Math.round(h * scale)
        ctx.setTransform(scale, 0, 0, scale, 0, 0)
        ctx.globalCompositeOperation = 'lighter'
      }
      events = []
      schedule(true)
      dust = Array.from({ length: Math.min(325, (w * h) / 3510) }, () => {
        const d = rng() ** 3
        return {
          x: rng() * w,
          y: rng() * h,
          phase: rng() * TAU,
          r: 1.6 + 5 * d,
          a: 0.28 + rng() * 0.66,
          dy: 7 + d * 27,
          far: d < 0.942,
          gold: rng() < 0.224,
        }
      })
    },
    show() {
      events = events.filter((s) => s.time > 0.25).slice(-5)
      const list = mobile
        ? [
            [0.09, 0.358, 0.26],
            [0.78, 0.146, 0.231],
            [0.882, 0.477, 0.34],
            [0.073, 0.58, 0.257],
            [0.907, 0.297, 0.326],
          ]
        : [
            [0.427, 0.305, 0.219],
            [0.923, 0.286, 0.235],
            [0.115, 0.225, 0.22],
            [0.708, 0.173, 0.36],
            [0.465, 0.183, 0.28],
            [0.046, 0.541, 0.22],
            [0.846, 0.506, 0.255],
          ]
      list.forEach(([x, y, r], i) =>
        launch(x + (rng() - 0.5) * 0.074, y, r, [0, 1, 2, 0, 3, 1, 2][i], i * 0.261 + 0.19, true),
      )
      wind = 1
      next = 1.75
    },
    pinpoint(x, y) {
      launch(x / W, y / H, 0.132 + rng() * 0.147, Math.floor(rng() * 4), 0.048, true)
    },
    draw(t, dt, quiet = false) {
      back.clearRect(0, 0, W, H)
      front.clearRect(0, 0, W, H)
      if (!quiet) {
        next -= dt
        if (next < 0) schedule()
      }
      for (const s of events) {
        const ctx = s.accent ? front : back
        s.time += !s.accent && quiet ? 0 : dt * (s.accent ? 0.91 : 0.456)
        paint(ctx, s, s.accent ? 0.845 : mobile ? 0.55 : 0.72)
      }
      events = events.filter((s) => s.time < 1.82)
      wind *= Math.exp(-dt * 1.5)
      for (const f of dust) {
        if (!quiet) {
          f.y += f.dy * dt
          f.x += dt * ((cos(t * 0.431 + f.phase) * 0.6 - 0.46) * f.dy + wind * 70)
          if (f.y > H + 20) f.y = -15
          if (f.x < -20) f.x = W + 15
          if (f.x > W + 20) f.x = -10
        }
        const rad = f.far ? f.r : f.r * 2.85
        const col = f.gold ? '255,203,122' : '217,234,255'
        front.globalAlpha = f.a * (f.far ? 0.83 : 0.36) * (0.73 + 0.27 * sin(t * 1.56 + f.phase))
        front.drawImage(sprite(col, !f.far), f.x - rad, f.y - rad, rad * 2, rad * 2)
      }
      front.globalAlpha = 1
    },
  }
}
