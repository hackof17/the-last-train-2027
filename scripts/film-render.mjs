// Render absolute frame times, independent of browser frame rate.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'vite'
const [arg, dimensions = '1280x720', name = 'preview'] = process.argv.slice(2)
const [w, h] = dimensions.split('x').map(Number)
const video = arg === 'movie',
  fps = 24
const frames = video ? Array.from({ length: 60 * fps }, (_, i) => i / fps) : arg.split(',').map(Number)
mkdirSync('output/film', { recursive: true })
const server = await createServer({
  server: { host: '127.0.0.1', port: 5259, strictPort: false, hmr: false, watch: null, open: false },
})
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  page.on('pageerror', (err) => console.error(err))
  page.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) console.log(msg.text().slice(0, 500))
  })
  await page.goto(server.resolvedUrls.local[0] + '?render=1')
  await page.waitForFunction(() => !!window.reel, null, { timeout: 9000 })
  await page.evaluate(
    ([w, h]) => {
      window.reel.resize(w, h)
    },
    [w, h],
  )
  const ff =
    video &&
    spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-i',
        'assets/night-train.mp3',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '21',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-t',
        '60',
        '-movflags',
        '+faststart',
        name + '.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
  const ended = video && once(ff, 'exit')
  for (let i = 0; i < frames.length; i++) {
    const at = frames[i]
    const result = await page.evaluate((t) => {
      window.reel.draw(t)
      return document.querySelector('canvas').toDataURL('image/jpeg', 0.958).split(',')[1]
    }, at)
    const bytes = Buffer.from(result, 'base64')
    if (video) {
      if (!ff.stdin.write(bytes)) await once(ff.stdin, 'drain')
      if (i % 120 === 0) console.log(i + '/' + frames.length, new Date().toISOString())
    } else writeFileSync('output/film/' + name + '-' + at + '.jpg', bytes)
  }
  if (video) {
    ff.stdin.end()
    const [status] = await ended
    if (status !== 0) throw Error('Video failed.')
  }
} finally {
  await browser.close()
  await server.close()
}
