/* Exercise a Pages project path and file:// using local Chrome, without any CDN. */
const { chromium } = require('playwright-core')
const { createServer } = require('node:http')
const { once } = require('node:events')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const fs = require('node:fs')
const assert = require('node:assert/strict')

const root = path.resolve(__dirname, '../../docs')
const prefix = '/forget-it-cloudlight/'
const types = { '.html':'text/html; charset=utf-8', '.mp4':'video/mp4', '.css':'text/css',
  '.js':'text/javascript; charset=utf-8', '.jpg':'image/jpeg', '.svg':'image/svg+xml' }
const server = createServer((req,res) => {
  const {pathname} = new URL(req.url, 'http://localhost')
  const file = path.resolve(root, pathname.slice(prefix.length) || 'index.html')
  if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep) || !fs.existsSync(file)
    || !fs.statSync(file).isFile()) return res.writeHead(404).end()
  const size = fs.statSync(file).size
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start = range ? +range[1] : 0
  const end = range?.[2] ? Math.min(+range[2], size - 1) : size - 1
  if (start > end) return res.writeHead(416).end()
  if (range) res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
  res.writeHead(range ? 206 : 200, { 'Content-Length':end - start + 1, 'Accept-Ranges':'bytes',
    'Content-Type':types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file, {start, end}).pipe(res)
})

async function test() {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + prefix
  const browser = await chromium.launch({channel:'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  try {
    const page = await browser.newPage()
    const errors = [], requests = []
    page.on('pageerror',e => errors.push(e.message))
    page.on('console',m => { if (m.type()==='error') errors.push(m.text().slice(0,350)) })
    page.on('response',r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
    page.on('request',r => {
      if (r.url().startsWith('http') && !r.url().startsWith(url)) errors.push(r.url())
      requests.push(r.url())
    })
    await page.goto(pathToFileURL(path.join(root,'index.html')).href)
    await page.click('#next')
    assert.equal(await page.innerText('.counter span'), '02')
    await page.goto(url)
    assert(!requests.some(x => x.endsWith('.mp4') || x.includes('/experience/')))
    for (const [width,height] of [[320,568],[390,844],[667,375],[768,1024],[1024,740],[1440,870]]) {
      await page.setViewportSize({width,height})
      assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth && document.body.scrollHeight <= innerHeight), width+'px viewport')
    }
    for (const button of await page.locator('.strip button').all()) {
      await button.click()
      const target = await button.getAttribute('data-time')
      assert.equal(await page.getAttribute('.scene','href'), './experience/index.html#t='+target)
    }
    assert(await page.evaluate(() => Array.from(document.querySelectorAll('.scenery img')).every(img => img.naturalWidth === 1920)))
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.innerText('.counter span'), '01')
    await page.click('#about')
    await page.keyboard.press('Escape')
    await page.click('.watch')
    await page.waitForFunction(() => document.querySelector('video').currentTime > .25)
    const meta = await page.locator('video').evaluate(v => [v.videoWidth,v.videoHeight,v.duration])
    assert.deepEqual(meta.slice(0,2),[1920,1080])
    assert(Math.abs(meta[2]-27.87)<.07)
    await page.locator('video').evaluate(v => { v.currentTime = 22 })
    await page.waitForFunction(() => document.querySelector('video').currentTime > 22.08)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelector('video').paused)
    console.log('Pages links, mobile/desktop layouts, playback, seeking and dialogs OK',meta)
    await page.click('.strip button:nth-child(4)')
    await page.click('a.scene')
    await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
    assert(await page.locator('#audio').evaluate(a => Math.abs(a.currentTime-113.7)<.05 && a.paused))
    await page.click('#play')
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 114.2)
    await page.goBack()
    assert.equal(await page.innerText('.counter span'), '04')
    assert.deepEqual(errors, [])
    console.log('Chapter seek and history OK')
  } finally { await browser.close() }
}
test().catch(e => { console.error(e); process.exitCode=1 }).finally(() => server.close())
