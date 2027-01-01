import { landscape } from './landscape.js'
import { makeGlobe } from './globe.js'
import { atmosphere } from './fireworks.js'

const $ = (q) => document.querySelector(q)
const root = $('#night'),
  canvas = $('#globe'),
  touch = $('.touch')
const music = $('#music'),
  audio = $('#score'),
  full = $('#fullscreen')
const fire = $('#celebrate'),
  wish = $('.wish')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
function startGlobe() {
  if (canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) {
    return makeGlobe(canvas)
  }
  // Older browsers keep the greeting, audio and fireworks with a still
  // render of the same model. Only offer controls that remain functional.
  root.classList.add('static')
  touch.setAttribute('role', 'button')
  touch.setAttribute('aria-label', '点亮烟花')
  for (const key of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax']) touch.removeAttribute(key)
  $('#hint').textContent = '点按雪景球放烟花'
  return {
    still: true,
    resize() {},
    shake() {},
    turn() {},
    draw() {
      return 0
    },
  }
}
const globe = startGlobe()
const air = atmosphere($('#sky'), $('#flakes'))
let w,
  h,
  x,
  y,
  r,
  dpr,
  held = false,
  px = 0,
  drag = null,
  rotation = 0,
  dirty = true
function resize() {
  w = root.clientWidth
  h = root.clientHeight
  const mobile = w <= h
  r = mobile ? Math.min(w * 0.465, h * 0.229) : Math.min(w * 0.269, h * 0.354)
  x = mobile ? w * 0.5 : w * 0.7
  y = mobile ? h * 0.58 : h * 0.454
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  for (const [name, value] of Object.entries({ gx: x, gy: y, r }))
    root.style.setProperty('--' + name, value + 'px')
  const layout = { w, h, x, y, r, dpr }
  dirty = true
  globe.resize(r, dpr)
  air.resize(layout)
  landscape($('#landscape'), layout)
}
const observer = new ResizeObserver(() => {
  if (w === root.clientWidth && h === root.clientHeight) return
  // Keep the contact shadow, interactive surface and glass aligned in the
  // first frame, including the transition into and out of fullscreen.
  resize()
  globe.draw(t, 0, held, reduced.matches ? 0 : px)
  air.draw(t, 0, reduced.matches)
})

function label(button, title) {
  button.title = title
  button.setAttribute('aria-label', title)
}
audio.volume = 0.62
music.addEventListener('click', async () => {
  if (audio.paused) {
    try {
      await audio.play()
    } catch {
      label(music, '播放失败，点击重试')
    }
  } else audio.pause()
})
for (const event of ['play', 'pause'])
  audio.addEventListener(event, () => {
    label(music, audio.paused ? '播放音乐' : '暂停音乐')
    music.setAttribute('aria-pressed', String(!audio.paused))
  })

const doc = document.documentElement
const isFull = () => document.fullscreenElement || document.webkitFullscreenElement
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) full.hidden = true
full.addEventListener('click', async () => {
  try {
    if (isFull()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    else await (doc.requestFullscreen || doc.webkitRequestFullscreen).call(doc)
  } catch {
    label(full, '浏览器未允许全屏，点击重试')
  }
})
for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(event, () => {
    full.classList.toggle('full', !!isFull())
    label(full, isFull() ? '退出全屏' : '进入全屏')
  })

const blessings = [
  wish.textContent,
  '愿所念皆如愿，所行皆坦途',
  '愿平安喜乐，万事顺遂',
  '愿星河长明，一路生花',
]
let count = 0
fire.addEventListener('click', () => {
  air.show()
  if (!reduced.matches) globe.shake()
  count = (count + 1) % blessings.length
  wish.textContent = blessings[count]
  if (!reduced.matches)
    wish.animate(
      [
        { opacity: 0.2, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 620 },
    )
})
root.addEventListener('click', (e) => {
  if (e.target === root) air.pinpoint(e.clientX, e.clientY)
})
function rotate(amount, speed = 0) {
  if (globe.still) return
  dirty = true
  globe.turn(amount, speed)

  root.classList.add('used')
}
touch.addEventListener('pointerdown', (e) => {
  if (held || e.button !== 0) return
  touch.setPointerCapture(e.pointerId)
  held = true
  drag = { id: e.pointerId, x: e.clientX, time: e.timeStamp, v: 0, path: 0 }
  globe.turn(0, 0)
})
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !held) px = (e.clientX / w) * 2 - 1
  if (!held || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    amount = (dx * 1.52) / r
  const dt = Math.max(8, e.timeStamp - drag.time)
  drag.v = drag.v * 0.65 + 0.35 * Math.max(-5, Math.min(5, (amount * 1000) / dt))
  drag.time = e.timeStamp
  drag.x = e.clientX
  drag.path += Math.abs(dx)
  if (drag.path > 2) rotate(amount)
})
function release(e) {
  if (!held || e.pointerId !== drag.id) return
  const flick = e.timeStamp - drag.time < 100 && !reduced.matches ? drag.v : 0
  held = false
  if (drag.path <= 3 && e.type === 'pointerup') {
    if (!reduced.matches) globe.shake()
    air.pinpoint(e.clientX, e.clientY)
  } else globe.turn(0, flick)
  drag = null
}
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) touch.addEventListener(evt, release)
touch.addEventListener('keydown', (e) => {
  const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }
  if (globe.still && !(e.key === 'Enter' || e.key === ' ')) return
  if (steps[e.key]) rotate((steps[e.key] * Math.PI) / 12)
  else if (e.key === 'Home') {
    globe.reset()
    dirty = true
  } else if (e.key === ' ' || e.key === 'Enter') {
    globe.shake()
    air.show()
  } else return
  e.preventDefault()
})
let last = 0,
  t = 0
resize()
observer.observe(root)
function frame(ms) {
  if (document.hidden) {
    last = ms
    requestAnimationFrame(frame)
    return
  }
  const dt = Math.min((ms - last) / 1000, 0.09)
  last = ms
  if (!reduced.matches) t += dt
  if (dirty || !reduced.matches) {
    const value = globe.draw(t, reduced.matches ? 0 : dt, held, reduced.matches ? 0 : px)
    const degrees = (360 + (Math.round((value * 180) / Math.PI) % 360)) % 360
    if (rotation !== degrees) touch.setAttribute('aria-valuenow', String(degrees))
    rotation = degrees
    dirty = false
  }
  air.draw(t, dt, reduced.matches)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
