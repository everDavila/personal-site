// Prueba los parámetros de enlace compartido en una página del Lab y toma capturas.
// Uso: node scripts/capturas-lab-parametros.cjs [baseUrl]
const { chromium } = require('D:/reposGIT/chinese-lesson/node_modules/playwright')
const path = require('path'), fs = require('fs')
const base = process.argv[2] || 'http://localhost:3005'
const out = path.join(__dirname, '..', 'bitacora-capturas', '2026-12-23')
fs.mkdirSync(out, { recursive: true })
const cases = [
  ['20-lab-sin-parametros', '/es/laboratorio/living-music'],
  ['21-lab-ver-bitacora-antiguo', '/es/laboratorio/living-music?ver=bitacora&orden=antiguo'],
  ['22-lab-ver-bitacora-reciente', '/es/laboratorio/living-music?ver=bitacora&orden=reciente'],
]
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addCookies([{ name: 'narrative-mode', value: 'dark', url: base }])
  const p = await ctx.newPage()
  for (const [name, url] of cases) {
    await p.goto(base + url, { waitUntil: 'networkidle', timeout: 120000 })
    await p.waitForTimeout(800)
    const info = await p.evaluate(() => ({
      scrollY: Math.round(scrollY),
      order: document.querySelector('select.lab-filter-select')?.value,
      firstDate: document.querySelector('.lab-entry-date-text')?.textContent,
      firstTitle: document.querySelector('.lab-entry-title')?.textContent,
    }))
    console.log(name, JSON.stringify(info))
    await p.screenshot({ path: path.join(out, name + '.png') })
  }
  await b.close()
})()
