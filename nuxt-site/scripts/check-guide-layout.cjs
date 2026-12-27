// Read-only browser check against a local build with published guide content.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { TEST_BASE_URL, PREVIEW_PASSWORD, CHROME_CHANNEL } = process.env
const base = new URL(TEST_BASE_URL).origin
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname))
assert(PREVIEW_PASSWORD, 'Set PREVIEW_PASSWORD')
const widths = [1440, 1024, 768, 390, 320]

async function check(page) {
  const { knowledgeListArticles } = await import('../shared/cms/knowledge-list-heading.mjs')
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (/hydration|duplicate keys/i.test(msg.text())) errors.push(msg.text()) })
  async function visit(path) {
    const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
    assert.equal(response.status(), 200, path)
    await page.locator('main').waitFor()
    await page.evaluate(() => document.fonts.ready)
  }
  async function resize(width) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url() + ' overflow at ' + width)
  }

  await visit('/knowledge')
  const [guides, list] = await page.evaluate(() => Promise.all(['data-kitchenGuides', 'view-pages-knowledge-index']
    .map(id => fetch('/api/content/' + id).then(res => res.json()))))
  const articles = guides.KITCHEN_GUIDE_ARTICLES
  const expected = knowledgeListArticles(articles, list.listArticleIds).map(a => a.detailRoute)
  assert(articles.length)
  for (const width of widths) {
    await resize(width)
    const links = await page.locator('.kitchen-guide-posts article:visible h3 a:visible').evaluateAll(nodes => nodes.map(n => n.pathname))
    assert.deepEqual(links, expected, 'Visible guide order at ' + width)
  }

  for (const article of articles) {
    await visit(article.detailRoute)
    for (const width of widths) {
      await resize(width)
      const mobile = width < 768
      const info = article.detailRoute + ' at ' + width
      const main = page.locator('main')
      assert(await main.locator('section[data-hero-photo="songzhu"]').isVisible(), info)
      for (const [selector, size, height] of [
        ['header h1', 30, 41], ['h2:not(.sr-only)', mobile ? 24 : 25, mobile ? 34 : 36],
        ['h3', mobile ? 19 : 20, mobile ? 29 : 30], ['p:not(.knowledge-material-table__hint)', 15, 25],
      ]) {
        const nodes = main.locator(':scope > article ' + selector)
        const styles = await nodes.evaluateAll(items => items.map(node => {
          const css = getComputedStyle(node)
          return [css.fontSize, css.lineHeight]
        }))
        if (selector === 'header h1') assert.equal(styles.length, 1, info)
        for (const style of styles) assert.deepEqual(style, [size + 'px', height + 'px'], info + ' ' + selector)
      }
      const footer = main.locator('#knowledge-related-heading')
      assert(await footer.locator('.knowledge-related-home07__cta').isVisible(), info)
      const columns = await footer.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)
      assert.equal(columns, mobile ? 1 : width <= 1024 ? 2 : 3, info)
      const cards = await footer.locator('a.knowledge-related-home07__card').evaluateAll(nodes => nodes.map(n => n.pathname))
      assert.deepEqual(cards, articles.filter(a => a.id !== article.id).slice(0, 2).map(a => a.detailRoute), info)
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS guide list and', articles.length, 'articles at widths', widths.join(', '))
}

async function run() {
  const login = await fetch(base + '/api/preview-access', {
    method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: PREVIEW_PASSWORD }),
  })
  assert.equal(login.status, 200)
  const browser = await chromium.launch({ channel: CHROME_CHANNEL })
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    await context.addCookies(login.headers.getSetCookie().map(header => {
      const pair = header.split(';')[0], start = pair.indexOf('=')
      return { url: base, name: pair.slice(0, start), value: pair.slice(start + 1) }
    }))
    await check(await context.newPage())
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
