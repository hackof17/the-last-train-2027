import { random, TAU, sin, cos } from './workshop.js'
const mix = (a, b, t) => a + (b - a) * t
const sat = (v) => Math.min(1, Math.max(0, v))
const rand = random(75961),
  field = Float32Array.from({ length: 256 * 256 }, () => rand() - 0.5)
function noise(x, y) {
  const a = Math.floor(x),
    b = Math.floor(y)
  let u = x - a,
    v = y - b
  u *= u * (3 - 2 * u)
  v *= v * (3 - 2 * v)
  const l = a & 255,
    r = (a + 1) & 255,
    t = (b & 255) * 256,
    d = ((b + 1) & 255) * 256
  return mix(mix(field[l + t], field[r + t], u), mix(field[l + d], field[r + d], u), v)
}
function fbm(x, y, n = 6) {
  let sum = 0,
    factor = 1
  for (let i = 0; i < n; i++) {
    sum += factor * noise(x, y)
    const nx = x * 1.865 + y * 0.808
    y = y * 1.865 - x * 0.808
    x = nx
    factor *= 0.548
  }
  return sum
}
export function glow(ctx, x, y, w, h, color, a, b = 0.28) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(w, h)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, `rgba(${color},${a})`)
  g.addColorStop(0.35, `rgba(${color},${a * b})`)
  g.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = g
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}
export function spark(ctx, x, y, r, c = '#ffe5b5') {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(r, r)
  ctx.fillStyle = c
  ctx.beginPath()
  for (let i = 0; i < 4; i++) {
    ctx.moveTo(0, -1)
    ctx.quadraticCurveTo(0.042, -0.035, 1, 0)
    ctx.lineTo(0, 0)
    ctx.closePath()
    ctx.rotate(Math.PI / 2)
  }
  ctx.fill()
  ctx.restore()
}
function profile(pts, t) {
  for (let j = 1; j < pts.length; j++) {
    if (t <= pts[j][0]) {
      const [x, y] = pts[j - 1],
        [x2, y2] = pts[j]
      return mix(y, y2, (t - x) / (x2 - x))
    }
  }
  return pts[pts.length - 1][1]
}

// Walk the ridges from back to front. The slope across each successive
// height-field slice sets the moonlight on the snow and the exposed rock.
function range(ctx, w, h, path, seed, light, shade) {
  const cell = Math.max(1, Math.ceil(w / 1900))
  const W = Math.ceil(w / cell),
    H = Math.ceil(h / cell)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const dest = c.getContext('2d'),
    img = dest.createImageData(W, H),
    data = img.data
  const maxD = Math.ceil(0.355 * H),
    prev = new Float32Array(W)
  const verts = Float32Array.from({ length: W + 2 * maxD }, (_, i) => {
    const x = (i - maxD) / W
    return (profile(path, x) + fbm(x * 27, 42.81 * seed, 7) * 0.047) * H
  })
  for (let d = 0; d < maxD; d += 1) {
    let before = 0
    for (let i = 0; i < W; i++) {
      const x = i / H,
        t = d / H
      const shift =
        noise(x * 6, seed) * t * 0.97 +
        noise(x * 21, seed + t * 3) * Math.min(0.08, t) * 0.6 +
        Math.sin(27 * x + t * 13 + seed) * 0.026 * Math.min(t * 13, 1)
      const k = i + maxD + shift * H,
        idx = k | 0
      const spine = mix(verts[idx], verts[idx + 1], k - idx)
      const depth = sat(t * 6)
      const val =
        mix(spine, H * 0.697, depth * 0.88) + d * 0.702 + H * 0.024 * fbm(x * 24 + t * 11, t * 9 + seed, 5)
      const slope = val - before
      before = val
      const begin = Math.round(val),
        end = d === 0 ? begin : Math.floor(prev[i])
      prev[i] = val
      const a = sat(0.26 + Math.atan(slope) * 0.36 + 0.3 * noise(74 * x, seed + t * 22) - 0.99 * t)
      const snow = sat(1.02 - 4.3 * t - (val / H - 0.56) * 2.28)
      const fall = sat((0.37 * a + 0.68 * snow * a + 0.21 * snow) * Math.exp(-12 * t))
      for (let j = begin; j >= Math.min(begin, end); j--) {
        const offset = 4 * (j * W + i)
        for (let chan = 0; chan < 3; chan++) data[offset + chan] = mix(shade[chan], light[chan], fall)
        data[offset + 3] = 255
      }
    }
  }
  dest.putImageData(img, 0, 0)
  ctx.drawImage(c, 0, 0, w, h)
}

function fir(ctx, x, y, h, color, rng, ice = false) {
  ctx.save()
  ctx.translate(x, y - h)
  ctx.scale(h, h)
  ctx.lineWidth = 0.015
  ctx.strokeStyle = color
  ctx.beginPath()
  ctx.moveTo(0, 0.01)
  ctx.lineTo(0, 1)
  ctx.stroke()
  for (const snowy of ice ? [false, true] : [false]) {
    ctx.fillStyle = snowy ? '#486da2' : color
    ctx.beginPath()
    for (let j = 0; j < 25; j++) {
      const t = 0.061 + j * 0.034
      for (const s of [-1, 1]) {
        const r = (0.037 + t * 0.168) * (0.61 + 0.5 * rng()) * s
        const drop = t + rng() * 0.056
        ctx.moveTo(0, t - 0.077)
        for (let i = 1; i <= 6; i++)
          ctx.lineTo((r * i) / 6, drop + 0.019 * rng() - (i % 2) * 0.02 + (i - 5) * 0.021)
        ctx.lineTo(0, t + (snowy ? -0.026 : 0.079))
      }
    }
    ctx.fill()
  }
  ctx.restore()
}

export function hills(ctx, w, h, rng) {
  range(
    ctx,
    w,
    h,
    [
      [0, 0.57],
      [0.047, 0.563],
      [0.158, 0.673],
      [0.23, 0.708],
      [0.345, 0.669],
      [0.405, 0.644],
      [0.444, 0.612],
      [0.501, 0.544],
      [0.643, 0.642],
      [0.83, 0.585],
      [0.94, 0.586],
      [1, 0.524],
    ],
    1,
    [81, 122, 181],
    [18, 46, 90],
  )
  range(
    ctx,
    w,
    h,
    [
      [0, 0.562],
      [0.142, 0.703],
      [0.21, 0.75],
      [0.318, 0.739],
      [0.43, 0.664],
      [0.524, 0.718],
      [0.864, 0.685],
      [1, 0.58],
    ],
    2,
    [49, 93, 151],
    [9, 32, 70],
  )
  glow(ctx, 0.28 * w, 0.788 * h, 0.62 * w, 0.181 * h, '107,167,247', 0.48, 0.63)
  for (let i = 0; i < 3; i++) {
    const yAt = (x) =>
      (0.764 +
        i * 0.046 -
        0.123 * Math.pow(Math.abs(x / w < 0.52 ? 0.26 - x / w : 0.773 - x / w) * 3.64, 1.46) * 0.71 +
        fbm((x / w) * 10, i * 16) * 0.035) *
      h
    const col = ['#183b6b', '#0c2950', '#081c3a'][i]
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x <= w + 3; x += 3) ctx.lineTo(x, Math.max(yAt(x), (0.54 + i * 0.074) * h))
    ctx.lineTo(w, h)
    ctx.fillStyle = col
    ctx.fill()
    for (let j = 0; j < 600; j++) {
      const x = rng() * w,
        y = Math.max(yAt(x), (0.54 + i * 0.074) * h)
      fir(ctx, x, y + 4, h * (0.009 + i * 0.009) * (0.461 + rng()), col, rng)
    }
    if (i < 2) {
      for (let k = 0; k < 35; k++) {
        const x0 = rng() * w
        if (x0 > 0.46 * w && x0 < 0.92 * w) continue
        const y0 = Math.max(yAt(x0), (0.54 + i * 0.074) * h)
        for (let j = 0; j < 19; j++) {
          const x = x0 + (rng() - 0.5) * 0.067 * h,
            y = y0 + rng() * 0.042 * h
          const r = (0.00042 + rng() ** 3 * 0.00182) * h
          ctx.fillStyle = rng() < 0.44 ? '#ffbb62' : '#ffe5a4'
          ctx.fillRect(x, y, r * 1.61, r)
          glow(ctx, x, y, r * 5, r * 4, '255,137,44', 0.58)
        }
      }
    }
    glow(ctx, 0.275 * w, 0.799 * h, 0.497 * w, 0.092 * h, '80,139,224', 0.23, 0.73)
  }
  for (const side of [-1, 1]) {
    const span = h * 0.236
    for (let j = 0; j < 55; j++) {
      const f = rng(),
        x = side === -1 ? span * f : w - span * 0.77 * f
      const sz = (0.073 + 0.253 * (1 - f) ** 2) * (0.46 + 0.56 * rng())
      fir(ctx, x, h * (0.862 + rng() * 0.04), h * sz, '#041128', rng)
    }
  }
}

function snowbank(ctx, w, h, gx, gy, r, rng) {
  const floor = gy + r * 1.01
  const landscape = h < w
  const depth = landscape ? 0.084 * h : 0.079 * h
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let i = 0; i <= w; i++) {
    const s = i / w
    ctx.lineTo(i, floor + depth * (-0.432 - 0.277 * cos(s * 11) + 0.22 * fbm(s * 8, 277)))
  }
  ctx.lineTo(w, h)
  ctx.clip()
  const grad = ctx.createLinearGradient(0, floor - depth, 0, h)
  grad.addColorStop(0, '#7b9ecf')
  grad.addColorStop(0.168, '#466b9f')
  grad.addColorStop(0.52, '#163765')
  grad.addColorStop(1, '#06142e')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  glow(ctx, gx, floor, r * 1.65, 0.46 * r, '165,214,255', 0.9, 0.74)
  for (let j = 0; j < 6; j++) {
    const height = floor + depth * (j * 0.36 - 0.35)
    const c = ctx.createLinearGradient(0, height - depth * 0.44, 0, height + depth * 0.422)
    c.addColorStop(0, 'rgba(136,181,241,.43)')
    c.addColorStop(1, 'rgba(14,37,81,.16)')
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let i = 0; i <= w + 3; i += 3) {
      const t = i / w
      ctx.lineTo(i, height + depth * (0.381 * fbm(t * 4, 98 + j) + 0.339 * sin(t * 13 + j)))
    }
    ctx.lineTo(w, h)
    ctx.fill()
  }
  glow(ctx, gx, floor + r * 0.018, 1.15 * r, 0.286 * r, '2,9,26', 0.9, 0.85)
  glow(ctx, gx, floor + 0.042 * r, 0.907 * r, 0.121 * r, '0,4,19', 0.96, 0.96)
  glow(ctx, gx, floor + 0.082 * r, 0.85 * r, 0.113 * r, '0,5,19', 0.88, 0.93)
  for (const side of [-1, 1]) {
    glow(ctx, gx + 0.71 * r * side, floor + 0.119 * r, r * 0.386, r * 0.134, '255,187,88', 0.48, 0.56)
    glow(ctx, gx + 0.68 * r * side, floor + 0.066 * r, r * 0.245, r * 0.064, '255,219,158', 0.74, 0.51)
  }
  for (let j = 0; j < Math.min(46000, Math.floor(w * h * 0.038)); j++) {
    const x = rng() * w,
      y = floor + depth * (rng() * 4 - 1.5),
      s = rng() ** 5 * 1.7 + 0.25
    ctx.fillStyle = 'rgba(210,232,255,' + rng() ** 4 * 0.45 + ')'
    ctx.fillRect(x, y, s, 0.81 * s)
  }
  ctx.restore()
}

// A single static night plate is re-painted only on layout changes.
export function landscape(canvas, { w, h, x, y, r, dpr }) {
  const rng = random(17)
  const ratio = Math.min(dpr, 1.5)
  canvas.width = Math.round(w * ratio)
  canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.scale(ratio, ratio)
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  for (const [t, c] of [
    [0, '#02071a'],
    [0.29, '#081a3b'],
    [0.56, '#123468'],
    [0.729, '#526c98'],
    [0.799, '#d99371'],
    [1, '#0c1931'],
  ])
    sky.addColorStop(t, c)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const plate = document.createElement('canvas')
  plate.width = Math.floor(w / 2)
  plate.height = Math.floor(h / 2)
  const zone = plate.getContext('2d'),
    img = zone.createImageData(plate.width, plate.height)
  for (let i = 0; i < img.data.length; i += 4) {
    const s = ((i / 4) % plate.width) / plate.width,
      t = Math.floor(i / 4 / plate.width) / plate.height
    const haze = fbm(s * 5 + t * 6, t * 5 + 42) * 0.28 + 0.15
    const m = sat(0.92 - Math.abs(t + s * 0.34 - 0.456 + fbm(s * 4, t * 3) * 0.16) * 3.8)
    img.data.set([69, 133, 218, Math.max(0, 180 * haze * m)], i)
  }
  zone.putImageData(img, 0, 0)
  ctx.drawImage(plate, 0, 0, w, h)
  glow(ctx, x, y, 1.77 * r, 1.42 * r, '53,127,225', 0.57, 0.62)
  glow(ctx, w * 0.264, h * 0.467, w * 0.385, h * 0.477, '0,7,29', 0.93, 0.81)
  for (let i = 0; i < (w * h) / 442; i++) {
    const px = rng() * w,
      py = h * rng() * 0.745,
      hot = rng() > 0.75
    const radius = 0.24 + rng() ** 5 * 0.868
    ctx.globalAlpha = rng() * 0.66 + 0.265
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, TAU)
    ctx.fillStyle = hot ? '#ffda90' : '#cbe3ff'
    ctx.fill()
    if (radius > 0.964) {
      glow(ctx, px, py, 8, 8, hot ? '255,184,82' : '99,174,255', 0.56)
      if (rng() > 0.45) spark(ctx, px, py, 2 + 5 * rng(), hot ? '#ffe6b5' : '#e0ecff')
    }
  }
  ctx.globalAlpha = 1
  hills(ctx, w, h, rng)
  glow(ctx, w * 0.245, h * 0.552, w * 0.238, h * 0.35, '2,11,34', 0.655, 0.76)
  snowbank(ctx, w, h, x, y, r, rng)
  glow(ctx, x, y, r * 1.26, r * 1.26, '82,172,255', 0.78, 0.74)
  for (const side of [-1, 1]) {
    const xx = side === -1 ? 0 : w
    glow(ctx, xx, h, w * 0.37, h * 0.31, '0,6,24', 0.86, 0.71)
    for (let j = 0; j < 22; j++) {
      const fx = rng() ** 1.4,
        px = xx - side * fx * w * (side === -1 ? 0.267 : 0.105),
        py = h * (0.919 + 0.102 * rng() + 0.053 * fx)
      const size = (0.002 + 0.011 * rng() ** 2) * h
      glow(ctx, px, py, size * 5, size * 5, '255,145,36', 0.37, 0.32)
      glow(ctx, px, py, size * 1.7, size * 1.7, '255,200,92', 0.75, 0.78)
      glow(ctx, px, py, size, size, '255,233,181', 0.94, 0.81)
    }
  }
}
