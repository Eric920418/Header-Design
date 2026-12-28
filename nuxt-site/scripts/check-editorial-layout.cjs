// Read-only checks for the public templates. Only authenticate on the local site or the named demo.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { TEST_BASE_URL, PREVIEW_PASSWORD, CHROME_CHANNEL } = process.env
const base = new URL(TEST_BASE_URL).origin
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname) || base === 'https://sakura-demo-vanlantech.com')
assert(PREVIEW_PASSWORD, 'Set PREVIEW_PASSWORD')

async function inventory(request) {
  async function get(path) {
    const response = await request.get(base + path, { maxRedirects: 0 })
    assert.equal(response.status(), 200, path)
    return response.json()
  }
  const jobs = []
  const { newsArticles } = await get('/api/content/data-news')
  const { storeCases } = await get('/api/content/data-storeCases')
  const { KITCHEN_GUIDE_ARTICLES: guides } = await get('/api/content/data-kitchenGuides')
  assert(newsArticles.length && storeCases.length && guides.length)
  const details = [
    ...(await get('/api/content/data-mediaVideos')).mediaVideoDetails,
    ...(await get('/api/content/data-activityArticles')).activityArticleDetails,
    ...(await get('/api/content/data-latestArticles')).latestArticleDetails,
  ]
  const { KITCHEN_GUIDE_DETAILS: guideDetails } = await get('/api/content/data-kitchenGuideDetails')
  function copy(detail) {
    assert(detail, 'Missing article data')
    const sections = detail.sections || []
    const paragraphs = [...detail.paragraphs || [], ...sections.flatMap(s => [
      ...s.paragraphs || [], ...(s.points || []).flatMap(point => point.paragraphs || []),
    ]), detail.closing || '']
    return {
      lines: paragraphs.filter(p => p.trim().includes('\n')).map(p => p.trim().replaceAll('\r\n', '\n')),
      bullets: sections.flatMap(s => s.bullets || []).filter(b => b.trim()).map(b => b.trim()),
    }
  }
  for (const article of newsArticles) {
    const expected = newsArticles.filter(a => a.category === article.category && a.id !== article.id)
    jobs.push({ path: article.legacyPath, copy: copy(details.find(d => d.id === article.id)), expected: expected.map(a => a.legacyPath),
      cards: '.latest-related__card,.activity-related__card,.media-related__card' })
  }
  for (const item of storeCases) {
    jobs.push({ path: '/gallery/' + item.slug, cards: '.case-recommendation-card__image-link',
      expected: storeCases.filter(s => s.slug !== item.slug).map(s => '/gallery/' + s.slug) })
  }
  for (const guide of guides) {
    jobs.push({ path: guide.detailRoute,
      copy: guide.id === 'systemcabinet' ? null : copy(guideDetails.find(d => d.articleId === guide.id)), cards: '.knowledge-related-home07__card',
      expected: guides.filter(g => g.id !== guide.id).slice(0, 2).map(g => g.detailRoute) })
  }
  for (let page = 1; ; page++) {
    const result = await get('/api/design-inspiration/cases?page=' + page)
    jobs.push({ path: page === 1 ? '/design-inspiration' : '/design-inspiration?page=' + page })
    for (const item of result.items.filter(item => !item.storeSlug)) {
      jobs.push({ path: '/gallery/' + (item.urlSlug || item.id) })
    }
    if (page >= result.totalPages) break
  }
  for (const brand of ['sakura', 'svago', 'teka']) {
    const root = '/products/' + brand
    const { items } = await get('/api' + root + '/items')
    const { categories } = await get('/api' + root + '/categories')
    const first = items[0]
    const detail = await get('/api' + root + '/items/' + first.id)
    assert(!detail.related.some(item => item.id === first.id))
    jobs.push({ path: root }, { path: root + '/all' }, { path: categories[0].route },
      { path: first.route, cards: '.related-product-card', expected: detail.related.map(item => item.route) })
  }
  for (const category of new Set(newsArticles.map(a => a.category))) {
    const count = newsArticles.filter(a => a.category === category).length
    for (let i = 1; i <= Math.ceil(count / 9); i++) {
      jobs.push({ path: '/news/' + category + (i === 1 ? '' : '?page=' + i) })
    }
  }
  const { KITCHEN_STYLES } = await get('/api/content/data-kitchenStyles')
  for (const path of ['/', '/knowledge', '/gallery', '/news', '/catalogues/kitchenware-catalog',
    '/catalogues/catalog', '/service-process', '/about/advantage', '/about/exhibition', '/about/introduce',
    '/franchising/intro', '/franchising/form', '/franchising/download', '/builders', '/builders/sakura-kitchen',
    '/builders/catalogues', '/privacy', ...KITCHEN_STYLES.map(style => '/home-style/' + style.slug)]) {
    jobs.push({ path })
  }
  return jobs
}

async function inspect({ cards }) {
  await document.fonts.ready
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const all = selector => [...document.querySelectorAll(selector)]
  const problems = []
  const body = ':is(.knowledge-detail__content,.knowledge-article__content,.case-detail-layout > article,.news-copy)'
  if (document.documentElement.scrollWidth > innerWidth) problems.push('horizontal overflow')
  const paragraphs = all(body + ' p')
  const multiline = paragraphs.filter(p => p.textContent.trim().includes('\n'))
  for (const p of multiline) {
    if (p.innerText.trim().split('\n').length < p.textContent.trim().split(/\r?\n/).length) problems.push('lost line break')
  }
  for (const p of paragraphs) {
    if (!p.textContent.trim() && !p.querySelector('img')) problems.push('empty paragraph')
    if (p.scrollWidth > p.clientWidth + 1) problems.push('paragraph overflow')
  }
  for (const el of all('.case-detail-layout > article section,.latest-detail-section,.media-detail-copy section,.knowledge-detail-section')) {
    if (!el.textContent.trim() && !el.querySelector('img,table,video,iframe')) problems.push('empty section')
  }
  const bullets = all('.news-copy li')
  for (const li of bullets) {
    const css = getComputedStyle(li)
    if (css.fontSize !== '15px' || css.lineHeight !== '26px' ||
        css.marginBottom !== (li.nextElementSibling ? '8px' : '0px')) problems.push('list typography')
    if (/^\s*[✅【]/u.test(li.textContent) && css.listStyleType !== 'none') problems.push('duplicate list marker')
  }
  for (const grid of all('.news-copy-media')) {
    const count = grid.children.length === 2 && innerWidth >= 768 ? 2 : 1
    if (getComputedStyle(grid).gridTemplateColumns.split(' ').length !== count) problems.push('image columns')
  }
  const back = document.querySelector('.design-case-return')
  if (back && Math.abs(back.getBoundingClientRect().top - back.previousElementSibling.getBoundingClientRect().bottom - 60) > 1) {
    problems.push('return button spacing')
  }
  const links = cards ? all(cards).map(a => a.pathname) : []
  if (innerWidth > 1024 && links.length > 0 && links.length < 3 &&
      document.querySelector('.case-detail-related,.latest-related,.activity-related,.media-related')) {
    const start = all(cards)[0].getBoundingClientRect().left
    const end = all(cards).at(-1).getBoundingClientRect().right
    if (Math.abs(start + end - document.documentElement.clientWidth) > 2) problems.push('short recommendation row not centered')
  }
  if (links.includes(location.pathname)) problems.push('self recommendation')
  if (!links.length && document.querySelector('.case-detail-related,.latest-related,.activity-related,.media-related,.related-products')) {
    problems.push('empty recommendations')
  }
  return { links, problems, lines: multiline.map(p => p.textContent.trim().replaceAll('\r\n', '\n')),
    bullets: bullets.map(b => b.textContent.trim()) }
}

async function check(context, jobs, widths) {
  const totals = { pages: 0, recommendations: 0, multiline: 0, bullets: 0 }
  const errors = []
  for (const job of jobs) {
    const page = await context.newPage()
    const report = message => {
      console.error(widths[0], job.path, message)
      errors.push(job.path + ' ' + message)
    }
    page.on('pageerror', error => report(error.message))
    page.on('console', msg => { if (/hydration|duplicate keys/i.test(msg.text())) report(msg.text()) })
    try {
      const response = await page.goto(base + job.path, { waitUntil: 'domcontentloaded', timeout: 45000 })
      assert.equal(response.status(), 200)
      await page.locator(job.path === '/' ? '.hero-template-section' : 'main').first().waitFor({ timeout: 10000 })
      for (const width of widths) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
        const result = await page.evaluate(inspect, job)
        if (job.copy) {
          assert.deepEqual(result.lines, job.copy.lines, 'multiline text at ' + width)
          assert.deepEqual(result.bullets, job.copy.bullets, 'list items at ' + width)
        }
        if (job.cards) assert.deepEqual(result.links, job.expected.map(path => new URL(path, base).pathname), 'recommendation order at ' + width)
        if (result.problems.length) report(width + ' ' + result.problems.join(', '))
        if (width === widths[0]) {
          totals.pages++
          if (job.cards) totals.recommendations++
          totals.multiline += result.lines.length
          totals.bullets += result.bullets.length
        }
      }
    } catch (error) {
      report(error.message)
    } finally {
      await page.close()
    }
  }
  console.log('Widths', widths, totals)
  return errors
}

async function run() {
  const browser = await chromium.launch({ channel: CHROME_CHANNEL })
  try {
    const desktop = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
    const login = await fetch(base + '/api/preview-access', {
      method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    })
    assert.equal(login.status, 200)
    await desktop.addCookies(login.headers.getSetCookie().map(header => {
      const pair = header.split(';')[0], start = pair.indexOf('=')
      return { url: base, name: pair.slice(0, start), value: pair.slice(start + 1) }
    }))
    const mobile = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true, storageState: await desktop.storageState() })
    const jobs = await inventory(desktop.request)
    const results = await Promise.all([check(desktop, jobs, [1440]), check(mobile, jobs, [390, 320])])
    assert.deepEqual(results.flat(), [])
    console.log('PASS', jobs.length, 'pages on desktop and mobile')
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
