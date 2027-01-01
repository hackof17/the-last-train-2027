// Consolidate Vite's hashed assets for a self-contained file:// edition.
// The original web build remains cacheable and can be hosted under a subpath.
import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync } from 'node:fs'
import { extname, join, basename } from 'node:path'

const card = process.argv[2] === 'card'
const dir = card ? 'dist/greeting' : 'dist'
const read = (path) => readFileSync(join(dir, path), 'utf8')
const mime = { '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webp': 'image/webp' }
function inline(path) {
  const type = mime[extname(path)]
  if (!type) throw Error('Unsupported asset ' + path)
  return 'data:' + type + ';base64,' + readFileSync(join(dir, 'assets', basename(path))).toString('base64')
}
copyFileSync('LICENSE', join(dir, 'licenses', 'The-Last-Train.txt'))
const notices = readdirSync(join(dir, 'licenses'))
  .sort()
  .map((name) => name + '\n' + read('licenses/' + name))
  .join('\n\n')
const html = read(card ? 'card.html' : 'index.html')
  .replace(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/g, (_, path) => {
    const css = read(path).replace(/url\(["']?([^"')]+)["']?\)/g, (_, url) => 'url(' + inline(url) + ')')
    return '<style>' + css + '</style>'
  })
  .replace(
    /(href|src)="(\.\/assets\/[^"]+\.(?:svg|mp3))"/g,
    (_, attr, path) => attr + '="' + inline(path) + '"',
  )
  .replace(/<script type="module" [^>]*src="([^"]+)"[^>]*><\/script>/g, (_, path) => {
    return '<script type="module">' + read(path).replace(/<\/script/gi, '<\\/script') + '</script>'
  })
  .replace('</body>', () => '<script type="text/plain" id="licenses">' + notices + '</script></body>')
if (/(?:src|href)="\.\/assets\/|url\(\.\//.test(html)) throw Error('Unbundled file reference')
const filename = card ? 'dist/greeting/互动雪景球.html' : '最后一班车_新年短片.html'
writeFileSync(filename, html)
console.log('已生成离线版 ' + filename)

if (!card && existsSync('最后一班车.mp4')) copyFileSync('最后一班车.mp4', 'dist/最后一班车.mp4')

// Use ASCII filenames for GitHub release attachments. Keep the offline
// fallback link relative so the HTML and the movie can travel together.
const download = card ? 'snow-globe.html' : 'the-last-train.html'
writeFileSync(join(dir, download), html.replace('href="最后一班车.mp4"', 'href="the-last-train.mp4"'))
