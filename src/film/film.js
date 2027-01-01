import { stage } from './direction.js'
import { ease, lerp } from './set.js'
import { makeGlobe } from '../globe.js'
import { landscape, glow, spark, hills } from '../landscape.js'
import { paint, palettes, shell } from '../fireworks.js'
import { random, TAU, cos, sin } from '../workshop.js'

export const duration = 60
export const cuts = [0, 7.8, 14.4, 20.4, 27.5, 37, 41.5, 46.5, 54.5, 60]
export const lines = [
  [7.96, 13.9, '这一年，爸爸都在电话里跟我说晚安。'],
  [14.63, 19.87, '今天，他说「不用等我，早点睡吧。」'],
  [20.65, 23.8, '可我想把第一句「新年快乐」'],
  [23.92, 27.34, '当面说给他听。'],
  [27.79, 30.03, '「爸爸！」'],
  [30.53, 33.46, '「怎么还没睡呀？」'],
  [33.83, 36.86, '「我要和你一起倒数嘛。」'],
  [37.68, 41.13, '「快听，钟要响了！」'],
  [47.22, 50.43, '「爸爸，新年快乐！」'],
  [50.61, 54.02, '「新年快乐，宝贝。」'],
]
const area = () => document.createElement('canvas')
const clip = (t, a, b, d = 0.39) => ease(t, a, a + d) * (1 - ease(t, b - d, b))
const stars = random(34824)
function vista(w, h) {
  const board = area()
  board.width = w
  board.height = h
  const ctx = board.getContext('2d'),
    rng = random(15422)
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  for (const [a, c] of [
    [0, '#010721'],
    [0.23, '#0c2251'],
    [0.46, '#244c83'],
    [0.65, '#7592ba'],
    [0.784, '#e99674'],
    [1, '#15264a'],
  ])
    sky.addColorStop(a, c)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  glow(ctx, w * 0.77, h * 0.371, w * 0.376, h * 0.44, '38,163,208', 0.345, 0.56)
  for (let i = 0; i < 210; i++) {
    const u = rng(),
      v = 0.211 + u * 0.226 + 0.112 * cos(u * 6.9) + 0.06 * sin(u * 11.2) + 0.142 * (rng() - 0.5)
    glow(
      ctx,
      u * w,
      v * h,
      w * (0.05 + 0.121 * rng()),
      h * (0.043 + 0.19 * rng()),
      i % 3 ? '108,128,255' : '21,193,232',
      0.026,
    )
  }
  for (let i = 0; i < (w * h) / 447; i++) {
    const x = rng() * w,
      y = h * rng() * 0.66,
      rad = 0.31 + rng() ** 7 * 1.28
    ctx.fillStyle = 'rgba(243,248,255,' + (0.16 + rng() * 0.686) + ')'
    ctx.beginPath()
    ctx.arc(x, y, rad, 0, TAU)
    ctx.fill()
    if (rad > 1.35) {
      glow(ctx, x, y, rad * 7, rad * 7, '166,205,255', 0.68)
      if (rng() > 0.5) spark(ctx, x, y, rad * 4, '#dbe3fa')
    }
  }
  hills(ctx, w, h, rng)
  glow(ctx, w * 0.577, h * 0.747, w * 0.56, h * 0.16, '71,150,229', 0.343, 0.65)
  return board
}
function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 5, r * 5, '255,224,165', 0.45, 0.43)
  glow(ctx, x, y, r * 1.6, r * 1.6, '255,221,163', 0.86, 0.91)
  const face = ctx.createLinearGradient(x, y - r, x, y + r)
  face.addColorStop(0, '#fffee2')
  face.addColorStop(1, '#ffd495')
  ctx.fillStyle = face
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
  ctx.save()
  ctx.clip()
  const rng = random(69)
  for (let i = 0; i < 36; i++) {
    const s = rng() * r * 0.48
    glow(ctx, x + r * (rng() * 2 - 1), y + r * (rng() * 2 - 1), s, s, '215,145,87', 0.112, 0.753)
  }
  ctx.restore()
}
export function film(screen) {
  const ctx = screen.getContext('2d', { alpha: false })
  const world = stage(),
    bubble = area(),
    globe = makeGlobe(bubble),
    finale = area()
  let w, h, sm, u, tall, back, shows, gy, gx, r, grain, cloud
  const dust = Array.from({ length: 450 }, () => [stars(), stars(), stars() ** 3, stars() * TAU])
  function resize(width, height) {
    w = screen.width = width
    h = screen.height = height
    sm = Math.min(w, h)
    u = sm / 900
    tall = w / h < 1.016
    world.resize(w, h)
    back = vista(Math.floor(w * 1.21), Math.floor(h * 1.11))
    gy = h * (tall ? 0.625 : 0.467)
    gx = w * (tall ? 0.5 : 0.694)
    r = Math.min(w * (tall ? 0.447 : 0.262), h * (tall ? 0.247 : 0.375))
    globe.resize(r, 1.3)
    landscape(finale, { w, h, x: gx, y: gy, r, dpr: 1 })
    const rng = random(5535)
    const filmGrain = area()
    filmGrain.width = filmGrain.height = 164
    const gc = filmGrain.getContext('2d'),
      pixels = gc.createImageData(164, 164)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const c = rng() > 0.5 ? 0 : 255
      pixels.data.set([c, c, c, rng() * 7], i)
    }
    gc.putImageData(pixels, 0, 0)
    grain = ctx.createPattern(filmGrain, 'repeat')
    cloud = area()
    cloud.width = w * 0.194
    cloud.height = h * 0.194
    const positions = [
      [46.55, 0.218, 0.26, 0.336, 0],
      [46.87, 0.767, 0.256, 0.294, 1],
      [47.49, 0.539, 0.133, 0.274, 2],
      [48.01, 0.865, 0.43, 0.275, 3],
      [48.68, 0.106, 0.383, 0.238, 1],
      [49.23, 0.38, 0.142, 0.237, 0],
      [49.69, 0.7, 0.328, 0.382, 2],
      [50.42, 0.174, 0.237, 0.315, 3],
      [51.3, 0.492, 0.17, 0.411, 0],
      [51.67, 0.831, 0.292, 0.297, 1],
      [52.19, 0.153, 0.404, 0.24, 2],
      [52.95, 0.293, 0.184, 0.285, 1],
      [53.18, 0.731, 0.164, 0.247, 3],
      [54.51, 0.109, 0.23, 0.171, 3],
      [54.92, 0.914, 0.286, 0.187, 1],
      [55.94, 0.399, 0.173, 0.129, 2],
      [56.58, 0.034, 0.407, 0.16, 0],
      [57.61, 0.929, 0.306, 0.197, 3],
      [58.82, 0.438, 0.184, 0.154, 0],
      [58.99, 0.077, 0.221, 0.118, 1],
      [59.06, 0.957, 0.363, 0.139, 2],
    ]
    shows = positions.map(([at, x, y, z, p], i) => {
      if (tall && at > 54) {
        x = x < 0.5 ? 0.055 : 0.936
        y += 0.156
      }
      return { at, burst: shell(x * w, y * h, z * sm, palettes[p], 0, 8374 + i * 89, true) }
    })
  }
  function text(s, x, y, size, c = '#fff4d9', spacing = 0, font = 'Film', weight = 400) {
    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = weight + ' ' + size + 'px ' + font + ',serif'
    ctx.fillStyle = c
    ctx.shadowColor = '#010619'
    ctx.shadowBlur = size * 0.38
    ctx.shadowOffsetY = size * 0.046
    const step = spacing * size
    if (spacing) {
      const glyphs = Array.from(s),
        widths = glyphs.map((m) => ctx.measureText(m).width)
      let pos = x - (widths.reduce((a, b) => a + b, 0) + step * (glyphs.length - 1)) * 0.5
      glyphs.forEach((m, i) => {
        ctx.fillText(m, pos + widths[i] / 2, y)
        pos += widths[i] + step
      })
    } else ctx.fillText(s, x, y)
    ctx.restore()
  }
  function heading(t, closing) {
    const x = closing ? (tall ? 0.5 : 0.256) * w : w * (tall ? 0.5 : 0.435)
    const y = closing ? (tall ? 0.19 : 0.448) * h : h * (tall ? 0.32 : 0.304)
    const size = closing
      ? Math.min(w * (tall ? 0.235 : 0.112), h * 0.195)
      : Math.min(w * (tall ? 0.121 : 0.066), h * 0.124)
    ctx.save()
    ctx.globalAlpha = closing
      ? ease(t, 54.82, 55.98)
      : (0.81 + 0.19 * ease(t, 0, 1.2)) * (1 - ease(t, 5.85, 7.56))
    const leaf = ctx.createLinearGradient(0, y - 0.561 * size, 0, y + size * 0.584)
    leaf.addColorStop(0, '#fff6cf')
    leaf.addColorStop(0.332, '#fffced')
    leaf.addColorStop(0.81, '#f0bb72')
    leaf.addColorStop(1, '#ffdd99')
    glow(ctx, x, y, size * 3.81, size * 1.91, '3,6,32', 0.53, 0.725)
    const wide = size * (closing ? 1.359 : 2.84)
    const bar = y - size * (closing ? 0.704 : 0.992)
    for (const s of [-1, 1]) {
      const a = x + wide * s * 0.682
      const grad = ctx.createLinearGradient(a, bar, x + wide * s, bar)
      grad.addColorStop(0, '#ffe3a1')
      grad.addColorStop(1, '#ffe3a100')
      ctx.fillStyle = grad
      ctx.fillRect(a, bar, wide * s * 0.318, Math.max(1, u))
      spark(ctx, a, bar, sm * 0.0096)
    }
    text(
      closing ? 'HAPPY NEW YEAR' : '2026  ·  12  ·  31',
      x,
      bar,
      closing ? 0.134 * size : 0.249 * size,
      '#ffe6ab',
      0.224,
      'Latin',
    )
    text(
      closing ? '2027' : '最后一班车',
      x,
      y,
      size,
      leaf,
      closing ? 0.012 : 0.114,
      closing ? 'Georgia' : 'Film',
    )
    if (closing) {
      text('新年快乐', x, y + 0.782 * size, size * 0.383, '#fff0c1', 0.323)
      ctx.globalAlpha = ease(t, 56.16, 57.453)
      text('愿你想念的人，就在身边。', x, y + 1.345 * size, size * 0.175, '#fff9e9', 0.075)
    } else {
      text('THE LAST TRAIN', x, y + 0.928 * size, size * 0.214, '#ffedc5', 0.368, 'Latin')
    }
    ctx.restore()
  }
  function weather(t, shot) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (const [x, y, d, a] of dust) {
      const parallax = shot === 1 ? 0.24 : shot === 0 ? 0.046 : 0.004
      const X = w * ((x + 0.017 * cos(t * 0.644 + a) - t * (0.014 + parallax) * (0.211 + d) + 48) % 1)
      const Y = h * ((y + t * (0.019 + 0.055 * d)) % 1)
      const rad = (0.63 + 3.25 * d) * u
      const opacity = (0.326 + 0.373 * d) * (0.82 + 0.164 * sin(t + a))
      ctx.fillStyle = 'rgba(199,224,255,' + opacity + ')'
      if (d > 0.858) glow(ctx, X, Y, rad * 2.71, rad * 2.71, '198,227,255', opacity * 0.632)
      else {
        ctx.beginPath()
        ctx.arc(X, Y, rad * 0.75, 0, TAU)
        ctx.fill()
      }
    }
    ctx.restore()
  }
  function draw(t) {
    t = Math.max(0, Math.min(duration, t))
    let shot = 0
    while (shot < 8 && t >= cuts[shot + 1]) shot++
    const p = (t - cuts[shot]) / (cuts[shot + 1] - cuts[shot])
    if (shot === 8) ctx.drawImage(finale, 0, 0)
    else {
      ctx.drawImage(back, -w * (0.05 + p * (shot === 1 ? 0.158 : 0.081)), -h * (shot === 0 ? 0.065 : 0.03))
      if (shot === 0 || shot === 1 || shot === 7) {
        const x =
          shot === 0 ? (tall ? 0.795 : 0.793) - 0.029 * p : shot === 1 ? 0.646 - p * 0.186 : 0.907 - 0.043 * p
        moon(ctx, x * w, h * (shot === 7 ? 0.148 : 0.193), sm * (shot === 7 ? 0.043 : 0.071))
      }
    }
    if (shot >= 7) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (const { at, burst } of shows) {
        if ((shot === 8) !== at > 54) continue
        burst.time = (t - at) * 0.715
        if (burst.time > -0.46 && burst.time < 1.86) paint(ctx, burst, 0.872)
      }
      ctx.restore()
    }
    if (shot < 8) {
      ctx.drawImage(world.draw(t, shot), 0, 0)
    } else {
      // Evaluate the globe at the absolute cue, including after a seek.
      globe.draw((t - 54.5) * 0.56, 0, false, 0)
      ctx.drawImage(bubble, gx - 1.15 * r, gy - 1.15 * r, 2.3 * r, 2.3 * r)
    }
    const cc = cloud.getContext('2d')
    cc.drawImage(screen, 0, 0, cloud.width, cloud.height)
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = shot === 6 ? 0.09 : 0.16
    ctx.filter = 'blur(' + Math.round(sm * 0.011) + 'px) brightness(.93) contrast(1.35)'
    ctx.drawImage(cloud, 0, 0, w, h)
    ctx.restore()
    weather(t, shot)
    const v = ctx.createRadialGradient(
      w * 0.5,
      h * 0.43,
      sm * 0.258,
      w * 0.5,
      h * 0.44,
      Math.hypot(w, h) * 0.597,
    )
    v.addColorStop(0, '#02051e00')
    v.addColorStop(0.64, '#02051e28')
    v.addColorStop(1, '#03031bbe')
    ctx.fillStyle = v
    ctx.fillRect(0, 0, w, h)
    const grad = ctx.createLinearGradient(0, h * 0.686, 0, h)
    grad.addColorStop(0, '#04071800')
    grad.addColorStop(1, shot === 8 ? '#050b1d63' : '#000311c4')
    ctx.fillStyle = grad
    ctx.fillRect(0, h * 0.686, w, h * 0.315)
    ctx.fillStyle = grain
    ctx.fillRect(0, 0, w, h)
    if (shot === 0 || shot === 8) heading(t, shot === 8)
    if (shot === 6) {
      const phase = (t - 41.5) % 1
      const size = sm * (0.171 + 0.066 * Math.exp(-5 * phase)),
        x = w * (tall ? 0.5 : 0.229),
        y = h * (tall ? 0.215 : 0.413)
      ctx.save()
      ctx.globalAlpha = 1 - 0.52 * ease(phase, 0.56, 1)
      glow(ctx, x, y, sm * 0.25, sm * 0.271, '2,10,38', 0.92, 0.824)
      text(String(Math.ceil(46.5 - t)), x, y, size, '#ffecb2', 0, 'Georgia')
      text('一起倒数', x, y + 0.166 * sm, 0.031 * sm, '#ffecc5', 0.3)
      ctx.restore()
    }
    for (const [a, b, s] of lines) {
      if (t < a || t > b) continue
      const alpha = clip(t, a, b, 0.302)
      const size = Math.min(w / (Array.from(s).length + 2.6), sm * (tall ? 0.055 : 0.037))
      ctx.save()
      ctx.globalAlpha = alpha
      const y = h * (tall ? 0.841 : 0.877) + (1 - alpha) * sm * 0.008
      glow(ctx, w * 0.5, y, size * (s.length * 0.63 + 3), size * 2.7, '0,4,19', 0.66, 0.51)
      text(s, w * 0.5, y, size, '#fffaeb', 0.061)
      ctx.restore()
    }
    // Quick cuts for the arrival, a warm flash at midnight, and a slower dissolve on the epilogue.
    for (const cut of cuts.slice(1, -1)) {
      const win = cut === 54.5 ? 0.633 : cut === 46.5 ? 0.398 : cut === 37 ? 0.42 : 0.215
      if (Math.abs(t - cut) > win) continue
      const q = 1 - ease(Math.abs(t - cut), 0, win)
      ctx.fillStyle =
        cut === 46.5
          ? 'rgba(255,234,179,' + q * 0.763 + ')'
          : 'rgba(1,5,23,' + q * (cut === 54.5 ? 1 : 0.652) + ')'
      ctx.fillRect(0, 0, w, h)
    }
  }
  return { draw, resize }
}
