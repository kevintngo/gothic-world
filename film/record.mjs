// Records the page, drawing by drawing, in a Chrome without a window.
//
//   node film/record.mjs FOLDER [--size 0.5] [--every 1] [--part 1/3] [--shots boat,ship]
//
// --size 0.5 is a 1080p frame, 1 a 4K one. --every 6 keeps only every sixth drawing. --part 1/3 does a third of the shots, so
// that three can work side by side. The frames are numbered through the whole film.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { BAR, shots } from './shots.mjs'

const [out, ...rest] = process.argv.slice(2)
const option = (name, other) => { const i = rest.indexOf(`--${name}`); return i < 0 ? other : rest[i + 1] }
const size = +option('size', 0.5), every = +option('every', 1), [part, parts] = option('part', '1/1').split('/').map(Number), only = option('shots', '')
const page_ = new URL('../index.html', import.meta.url).href
fs.mkdirSync(out, { recursive: true })

const port = 9300 + Math.floor(Math.random() * 600), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'))
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=metal', '--enable-gpu', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const close = async code => { chrome.kill(); await sleep(400); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); process.exit(code) }
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => close(1))
let page
for (let i = 0; i < 80 && !page; i++) { await sleep(150); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise(r => { ws.onopen = r })
let id = 0
const waiting = new Map()
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d); waiting.delete(d.id) } }
const send = (method, params = {}) => new Promise(r => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })) })
const run = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 2 * size, mobile: false })
await send('Page.navigate', { url: page_ })
await run(`new Promise(done => { const look = () => typeof city !== 'undefined' && city.state().people.casts === city.state().time.length && city.state().time.length > 0 ? done() : setTimeout(look, 50); look() })`)

// The next drawing, once all of it is there and on the screen.
const settle = `new Promise(done => { const until = performance.now() + 20000; const look = () => city.settled() ? requestAnimationFrame(() => requestAnimationFrame(() => done(true))) : performance.now() > until ? done(false) : setTimeout(look, 8); setTimeout(look, 8) })`

let number = 0, late = 0
for (const [i, s] of shots.entries()) {
  const many = Math.round(s.bars * BAR), first = number
  number += many
  if (only ? !only.split(',').includes(s.name) : i % parts !== part - 1) continue
  const grown = k => JSON.stringify(Array.from({ length: 9 }, (_, n) => Math.min(1, Math.max(0, s.grow(k, n)))))
  await run(`city.finish(${s.grow ? grown(0) : 1}); city.hold(${s.from}); city.look(${s.x}, ${s.y}, ${s.zoom * size})`)
  for (let k = 0; k < many; k += every) {
    await run(`city.hold(${s.from + k})${s.grow ? `; city.finish(${grown(k)}, false)` : ''}`)
    if (!await run(settle)) late++
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 96 })
    fs.writeFileSync(path.join(out, `${String(first + k).padStart(5, '0')}.jpg`), Buffer.from(shot.result.data, 'base64'))
  }
  console.log(`${s.name}: ${first} to ${first + many - 1}`)
}
console.log(late ? `${late} drawings were not ready in time` : 'all ready', number, 'in all')
await close(late ? 1 : 0)
