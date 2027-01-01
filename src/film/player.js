import { film, duration } from './film.js'
const $ = (id) => document.querySelector(id)
const canvas = $('#movie'),
  screen = $('#screen')
async function start() {
  await Promise.all([document.fonts.load('30px Film'), document.fonts.load('30px Latin')])
  const rendering = import.meta.env.DEV && new URLSearchParams(location.search).has('render')
  const reel = film(canvas)
  if (rendering) {
    $('#cover').hidden = true
    window.reel = reel
    return
  }
  const audio = $('audio'),
    play = $('#play'),
    sound = $('#sound'),
    seek = $('#seek'),
    full = $('#wide'),
    again = $('#again')
  let time = 0,
    running = true,
    enabled = false,
    stamp = 0,
    timer,
    muted = true,
    dragging = false
  function layout() {
    const w = screen.clientWidth,
      h = screen.clientHeight
    const scale = Math.min(window.devicePixelRatio || 1.3, 2.4, 2048 / Math.max(w, h))
    reel.resize(Math.round(w * scale), Math.round(h * scale))
    render()
  }
  function render() {
    reel.draw(time)
    $('#clock').textContent = time >= 60 ? '01:00' : '00:' + String(Math.floor(time)).padStart(2, '0')
    seek.value = time
    seek.style.setProperty('--pct', (time / duration) * 100 + '%')
    again.hidden = time < 60
  }
  function reveal() {
    screen.classList.add('active')
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!dragging) screen.classList.remove('active')
    }, 2460)
  }
  function label(el, s) {
    el.title = s
    el.setAttribute('aria-label', s)
  }
  function update() {
    screen.classList.toggle('stopped', !running)
    label(play, running ? '暂停' : time >= 60 ? '重播' : '继续播放')
    screen.classList.toggle('silent', muted)
    label(sound, muted ? '开启声音' : '关闭声音')
    sound.querySelector('span').textContent = sound.title
  }
  function sync() {
    if (!enabled || muted || !running || dragging) {
      audio.pause()
      return
    }
    audio.currentTime = Math.min(time, 59.99)
    audio.play().catch((err) => {
      if (err.name !== 'AbortError') {
        muted = true
        update()
      }
    })
  }
  function go(t) {
    time = Math.min(60, Math.max(0, t))
    stamp = performance.now()
    if (time >= duration) running = false
    render()
    update()
    sync()
  }
  function toggle() {
    running = !running
    go(time === duration ? 0 : time)
    reveal()
  }
  function replay() {
    running = true
    go(0)
    reveal()
  }
  function volume() {
    enabled = true
    muted = !muted
    sync()
    update()
    reveal()
  }
  play.onclick = toggle
  canvas.onclick = toggle
  again.onclick = $('#restart').onclick = replay
  sound.onclick = volume
  full.hidden = !document.fullscreenEnabled && !document.webkitFullscreenEnabled
  full.onclick = async () => {
    const doc = document.documentElement
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    else await (doc.requestFullscreen || doc.webkitRequestFullscreen).call(doc)
  }
  for (const evt of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(evt, () =>
      label(full, document.fullscreenElement || document.webkitFullscreenElement ? '退出全屏' : '进入全屏'),
    )
  seek.onpointerdown = () => {
    dragging = true
    sync()
  }
  for (const evt of ['pointerup', 'pointercancel'])
    window.addEventListener(evt, () => {
      if (dragging) {
        dragging = false
        go(Number(seek.value))
        reveal()
      }
    })
  seek.oninput = () => {
    go(Number(seek.value))
    reveal()
  }
  screen.addEventListener('pointermove', reveal)
  screen.addEventListener('pointerdown', reveal)
  screen.addEventListener('click', (e) => {
    if (e.detail && document.activeElement.tagName === 'BUTTON') document.activeElement.blur()
  })
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return
    if (e.code === 'Space') toggle()
    else if (e.key === 'ArrowRight') go(time + 5)
    else if (e.key === 'ArrowLeft') go(time - 5)
    else if (e.key.toLowerCase() === 'm') volume()
    else if (e.key.toLowerCase() === 'f' && !full.hidden) full.click()
    else if (e.key === 'Home') replay()
    else return
    e.preventDefault()
    reveal()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause()
    else {
      stamp = performance.now()
      sync()
    }
  })
  const obs = new ResizeObserver(() => {
    if (screen.clientWidth !== lastW || screen.clientHeight !== lastH) {
      lastW = screen.clientWidth
      lastH = screen.clientHeight
      layout()
    }
  })
  let lastW = screen.clientWidth,
    lastH = screen.clientHeight
  layout()
  obs.observe(screen)
  $('#cover').hidden = true
  update()
  reveal()
  function frame(now) {
    if (!document.hidden && running && !dragging) {
      const dt = stamp ? Math.max(0, now - stamp) / 1000 : 0
      const synced = !muted && !audio.paused && !audio.seeking
      time = synced ? audio.currentTime : time + dt
      if (time >= duration || (!muted && audio.ended)) {
        time = duration
        running = false
        update()
      }
      render()
    }
    stamp = now
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
start().catch((e) => {
  console.error(e)
  $('#cover').hidden = true
  $('#alternate').hidden = false
  $('#sound').hidden = true
  $('#transport').hidden = true
})
