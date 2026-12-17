const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { chromium } = require('playwright')

// Test the CMS layout with multiple open brands without changing published content.
async function checkBuilderBrandGrid(page, width) {
  const positions = await page.locator('#builders-brand-list').evaluate(grid => {
    const project = grid.querySelector('.builders-team-card--project')
    const soon = grid.querySelector('.builders-team-card--coming-soon')
    const sample = grid.cloneNode(false)
    sample.style.visibility = 'hidden'
    for (const card of [project, project, soon, soon, project]) sample.append(card.cloneNode(true))
    grid.after(sample)
    try {
      return Array.from(sample.children, card => [card.offsetLeft, card.offsetTop])
    } finally {
      sample.remove()
    }
  })
  const columns = width >= 1024 ? 4 : width >= 768 ? 2 : 1
  const rank = (v, axis) => [...new Set(positions.map(p => p[axis]))].sort((a,b) => a-b).indexOf(v)
  positions.forEach(([x,y], i) => {
    assert.deepEqual([rank(x,0), rank(y,1)], [i % columns, Math.floor(i/columns)], `${width}px 品牌卡片應依後台順序填滿每列`)
  })
}

async function main() {
  assert(process.env.PREVIEW_PASSWORD, '請設定 PREVIEW_PASSWORD')
  const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3018'
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'sakura-partnership-check-'))
  console.log(output)
  const browser = await chromium.launch({ headless: true })
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true })
    assert.equal((await context.request.post(base + '/api/preview-access', { data: { password: process.env.PREVIEW_PASSWORD } })).status(), 200)
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const go = async url => {
      console.log(url)
      assert.equal((await page.goto(base + url)).status(), 200)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(1500)
    }
    const reveal = async selector => {
      const el = page.locator(selector).first()
      await el.scrollIntoViewIfNeeded()
      await page.waitForTimeout(1800)
      return el
    }
    const shot = async (selector, name) => (await reveal(selector)).screenshot({ path: path.join(output, name + '.png') })
    const css = (selector, key) => page.locator(selector).first().evaluate((e, k) => getComputedStyle(e)[k], key)
    const rect = selector => page.locator(selector).first().boundingBox()
    const center = r => r.x + r.width / 2
    await go('/news/latest/kaohsiung_opening')
    assert.equal(await css('.latest-detail-cover img', 'objectFit'), 'cover')
    await shot('.latest-detail-cover', '01-news')
    await go('/about/advantage')
    assert.equal(await page.locator('.brand-h8-scroll').count(), 0, '品牌Hero金色向下按鈕已刪除')
    assert.equal(await page.locator('.brand-h8-nav a').count(), 3, '品牌Hero保留三項導覽')
    for (const width of [1920, 1366, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.waitForTimeout(200)
      const nav = await rect('.brand-h8-nav'), copy = await rect('.brand-h8-copy')
      assert(Math.abs(center(nav) - center(copy)) < 2, `${width}px 三項選單需在左側文案欄置中`)
      assert.equal(await css('.brand-h8-navigation', 'paddingTop'), width > 1024 ? '80px' : '24px', `${width}px 選單間距`)
      if (width > 1024) {
        const stage = await rect('.brand-h8-stage')
        assert(nav.y + nav.height <= stage.y, `${width}px 選單不可被下方大圖覆蓋`)
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    assert.equal(await css('.brand-h8-intro', 'paddingTop'), '104px')
    await shot('.brand-h8-intro', '02-brand-hero')
    await go('/about/introduce')
    await shot('.about-services__panel', '03-history')
    const alignment = await page.locator('.about-services__item').first().evaluate(e => {
      const year = e.querySelector('.about-services__year'), answer = e.querySelector('.about-services__answer p')
      return answer.getBoundingClientRect().left + parseFloat(getComputedStyle(answer).paddingLeft) - year.getBoundingClientRect().right - parseFloat(getComputedStyle(year).marginRight)
    })
    assert(Math.abs(alignment) < 1, '歷史答案沒有對齊題目')
    await reveal('.about-identity__carousel')
    assert.equal(await css('#about-identity-title', 'fontSize'), '60px')
    await page.getByRole('button', { name: '下一張品牌辨識', exact: true }).click()
    await page.waitForTimeout(700)
    assert(await page.locator('.about-identity__grid').evaluate(e => e.scrollLeft > 0), '品牌辨識箭頭未移動')
    await shot('.about-identity__carousel', '04-identity')
    await go('/')
    const homeHeroCtaBackground = await css('.hero-start-project', 'backgroundColor')
    await reveal('.home-project-carousel')
    const before = await css('.home-project-track', 'transform')
    await page.getByRole('button', { name: '下一個廚房系列', exact: true }).click()
    await page.waitForTimeout(300)
    assert.notEqual(await css('.home-project-track', 'transform'), before, '首頁系列箭頭未移動')
    await go('/franchising/intro')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [1920, 1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await reveal('.franchise-testimonials')
      const people = await page.locator('.franchise-testimonial__person').evaluateAll(nodes => nodes.map(node => ({
        top: node.getBoundingClientRect().top,
        bottom: node.getBoundingClientRect().bottom,
        portrait: node.querySelector('.franchise-image').getBoundingClientRect().top,
        name: node.querySelector('strong').getBoundingClientRect().top,
      })))
      assert.equal(people.length, 2, '保留兩則加盟心得')
      if (width >= 768) {
        for (const key of ['top', 'portrait', 'name']) assert(Math.abs(people[0][key] - people[1][key]) < 1, `${width}px 加盟人物${key}上緣未對齊`)
        const quote = page.locator('.franchise-testimonial blockquote').first()
        const original = await quote.textContent()
        await quote.evaluate(node => { node.textContent = node.textContent.repeat(3) })
        const tops = await page.locator('.franchise-testimonial__person').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))
        assert(Math.abs(tops[0] - tops[1]) < 1, `${width}px 長心得仍須上緣對齊`)
        await quote.evaluate((node, text) => { node.textContent = text }, original)
      } else assert(people[1].top > people[0].bottom, '手機人物資料應隨心得自然向下排列')
    }
    for (const width of [1920, 1440, 1280, 1025]) {
      await page.setViewportSize({ width, height: 1000 })
      assert(await page.locator('.franchise-post-grid').evaluateAll(groups => groups.length === 3 && groups.every(group => {
        const cards = [...group.querySelectorAll('.franchise-post')]
        return ['.franchise-post__content', '.franchise-post__content p', '.franchise-post__features'].every(selector => {
          const [left, right] = cards.map(card => card.querySelector(selector).getBoundingClientRect())
          return Math.abs(left.top - right.top) < 1 && Math.abs(left.height - right.height) < 1
        })
      })), `${width}px 加盟優勢內文與圖示列必須等高對齊`)
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await shot('.franchise-advantages__layout', '05-advantages')
    assert.equal(await page.locator('#franchise-advantage-title span').textContent(), 'Success Starts')
    assert.equal(await css('#franchise-advantage-title span', 'color'), 'rgb(202, 160, 92)')
    assert.equal((await css('.franchise-post__features', 'gridTemplateColumns')).split(' ').length, 3)
    await shot('.source-split-heading', '06-celebrity')
    assert.match(await page.locator('#franchise-marketing-title').textContent(), /Celebrity Stories That InspireBeautiful Living/)
    await reveal('.franchise-support-panel')
    await shot('.franchise-process__details', '07-support')
    assert.equal(await css('.franchise-process__details', 'borderTopLeftRadius'), '24px')
    assert.equal(await page.locator('.franchise-support-panel__cta .site-cta-icon').count(), 1)
    await shot('.franchise-faq__promo', '08-faq')
    assert(Math.abs(center(await rect('.franchise-faq__promo-image')) - center(await rect('.franchise-faq__promo-arrow'))) < 1)
    await go('/franchising/form')
    assert.equal(await css('#franchise-application-title', 'fontSize'), '38px')
    assert.equal(await page.getByText('線上送出服務正在串接中', { exact: true }).count(), 0)
    // Never send test identity data to a configured external endpoint.
    await page.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue())
    await reveal('.application-form__submit-row')
    await page.getByRole('button', { name: '確認送出', exact: true }).click()
    assert.match(await page.locator('.application-form__notice').textContent(), /申請資料尚未完成/)
    for (const [name, value] of Object.entries({ name: '測試使用者', email: 'preview@example.com', phone: '0900000000', area: '台中' })) {
      await page.locator(`input[name="${name}"]`).fill(value)
    }
    await page.locator('input[name="experience"][value="否"]').check()
    await page.locator('select[name="budget"]').selectOption('200萬以下')
    await page.locator('select[name="timeline"]').selectOption('暫無計畫')
    await page.locator('input[name="consent"]').check()
    await page.getByRole('button', { name: '確認送出', exact: true }).click()
    await page.waitForFunction(() => document.querySelector('.application-form__notice')?.textContent.includes('ConfigurationError'))
    assert.match(await page.locator('.application-form__notice').textContent(), /申請資料未送出/)
    await page.unroute('**/*')
    await go('/privacy')
    assert.equal(await page.locator('.privacy-hero h1').textContent(), 'Privacy Policy')
    assert.equal(await css('.privacy-hero h1', 'fontSize'), '80px')
    assert.equal(await css('.privacy-hero h1', 'fontWeight'), '400')
    assert.match(await css('.privacy-hero h1', 'fontFamily'), /Cal Sans/)
    assert.equal(await page.locator('.privacy-hero nav [aria-current="page"]').textContent(), '隱私權政策')
    await go('/franchising/download')
    assert.equal(await page.locator('#franchise-download-title').textContent(), 'Franchise Information')
    assert.equal(await css('#franchise-download-title', 'fontSize'), '80px')
    assert.equal(await css('#franchise-download-title', 'fontWeight'), '400')
    assert.match(await css('#franchise-download-title', 'fontFamily'), /Cal Sans/)
    assert.equal(await css('#franchise-document-title', 'fontSize'), '54px')
    assert.equal(await css('#franchise-document-title span', 'color'), 'rgb(28, 28, 29)')
    await shot('.download-document__header', '10-download')
    await go('/builders')
    await reveal('.builders-hero-media')
    assert.equal(await css('.builders-hero-media img', 'animationName'), 'hero-kenburns')
    assert.equal(await css('.builders-hero-media img', 'animationDuration'), '5s')
    assert.equal(await css('.builders-hero-media img', 'animationDelay'), '1.47s')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await css('.builders-hero-media img', 'animationName'), 'none')
    assert.equal(await css('.builders-hero-media img', 'transform'), 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await shot('.builders-team__grid', '11-brands')
    assert.equal(await page.locator('.builders-team-card--coming-soon').count(), 3)
    const logoBefore = await rect('.builders-team-card__logo')
    await page.locator('.builders-team-card--project').hover()
    await page.waitForTimeout(500)
    assert.deepEqual(await rect('.builders-team-card__logo'), logoBefore, 'Logo hover 位移')
    assert.equal(await css('.builders-team-card--coming-soon strong', 'color'), 'rgb(255, 255, 255)')
    await shot('.builders-strengths', '12-strengths')
    assert.equal(await css('.builders-capability', 'backgroundColor'), 'rgb(246, 246, 246)')
    assert(await page.locator('.builders-strength').evaluateAll(cards => cards.length === 3 && cards.every(card => {
      const style = getComputedStyle(card)
      return style.backgroundColor === 'rgb(255, 255, 255)' && style.backgroundImage.includes('rgba(255, 255, 255, 0.6)')
    })), '能力卡片應維持白底並淡化底圖，與較深灰底區分')
    assert.equal(await css('.builders-strength:nth-child(2) .builders-strength__accent', 'textAlign'), 'center')
    assert.equal(await css('.builders-strength:nth-child(2) .builders-strength__accent', 'fontWeight'), '600')
    assert.equal(await css('.builders-strength:nth-child(2) .builders-strength__slogan', 'textAlign'), 'center')
    assert(await page.locator('.builders-strength').evaluateAll(cards => cards.every(card => {
      const center = selector => { const r = card.querySelector(selector).getBoundingClientRect(); return r.left + r.width / 2 }
      return ['h3', '.builders-strength__footer'].every(selector => Math.abs(center(selector) - center('.builders-strength__accent')) < 1)
    })), '卡片上下黑字必須與左側金字垂直置中對齊')
    await shot('.builders-home-one', '13-home-one')
    assert.match(await css('.builders-service h3', 'fontFamily'), /Noto Serif TC/)
    assert.equal(await css('.builders-service p', 'color'), 'rgb(89, 88, 93)')
    assert.equal(await css('.builders-service p', 'marginTop'), '16px')
    assert.equal(await css('.builders-service p', 'gap'), '8px')
    await reveal('.builders-contact__tabs')
    await page.getByRole('tab', { name: '台中', exact: true }).click()
    assert.equal(await css('.builders-contact__tabs [aria-selected="true"]', 'color'), 'rgb(255, 255, 255)')
    await go('/builders/sakura-kitchen')
    const bookingLinks = page.locator('.sakura-kitchen-hero__booking, .sakura-kitchen-content-cta')
    assert.equal(await bookingLinks.count(), 3)
    assert.equal(await css('.sakura-kitchen-hero__booking span', 'fontSize'), '16px')
    assert.equal(await css('.sakura-kitchen-hero__booking span', 'lineHeight'), '24px')
    assert.equal(await css('.sakura-kitchen-hero__booking', 'backgroundColor'), homeHeroCtaBackground)
    assert.deepEqual(await bookingLinks.evaluateAll(links => links.map(link => link.getAttribute('href'))), Array(3).fill('/builders#appointment'))
    assert.equal(await page.locator('.sakura-kitchen-panorama .sakura-kitchen-content-cta > span').first().textContent(), '立即預約')
    assert.equal(await page.locator('.sakura-kitchen-hero.ev').count(), 0)
    assert.match(await page.locator('.sakura-kitchen-hero__image img').getAttribute('src'), /hero.webp$/)
    assert.equal(await page.locator('.sakura-kitchen-hero__project-card strong').textContent(), 'Brand Commitment')
    await shot('.sakura-kitchen-hero', '15-kitchen-hero')
    await shot('.sakura-kitchen-heading--series', '16-series')
    assert.equal(await css('#sakura-kitchen-series-title', 'fontSize'), '60px')
    assert.match(await css('#sakura-kitchen-series-title em', 'fontFamily'), /Cal Sans/)
    assert.equal(await css('#sakura-kitchen-series-title em', 'fontWeight'), '400')
    await go('/builders/catalogues')
    assert.equal(await page.locator('h1').textContent(), 'Developer Catalogue')
    await reveal('.builder-catalogue-card__download')
    const downloaded = page.waitForEvent('download')
    await page.locator('.builder-catalogue-card__download').click()
    const download = await downloaded
    assert.equal(await download.failure(), null)
    assert.equal(fs.readFileSync(await download.path()).subarray(0, 5).toString(), '%PDF-')
    await shot('.builder-catalogue-card', '18-catalogue')
    for (const width of [768, 390]) {
      await page.setViewportSize({ width, height: 900 })
      for (const url of ['/about/advantage', '/about/introduce', '/franchising/intro', '/franchising/form', '/franchising/download', '/builders', '/builders/sakura-kitchen', '/builders/catalogues']) {
        await go(url)
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url} ${width}px 溢出`)
      }
      await go('/builders')
      await shot('.builders-strengths', `${width}-strengths`)
      assert(await page.locator('.builders-strength__accent').evaluateAll(elements => elements.every(e => e.getBoundingClientRect().height <= parseFloat(getComputedStyle(e).lineHeight) * 2 + 9)), '能力卡片中間文字應維持兩行及 8px 列距')
      await shot('.builders-home-one', `${width}-services`)
    }
    // 9/7 新版：沿用既有元件，檢查真正呈現的字型、定位與窄版內容邊界。
    for (const width of [1920, 1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await go('/builders')
      await checkBuilderBrandGrid(page, width)
      assert.equal(await css('.builders-hero__aside p', 'fontSize'), '16px')
      if (width >= 1440) assert.equal((await rect('.builders-hero__aside p')).height, 27, '寬桌機說明應為一行')
      assert.equal(await css('.builders-team-card--project .builders-team-card__shade', 'backgroundColor'), 'rgba(16, 8, 1, 0.42)')
      assert.equal(await css('.builders-team-card--coming-soon .builders-team-card__shade', 'backgroundColor'), 'rgba(0, 0, 0, 0.6)')
      assert.equal(await page.locator('.builders-team-card--coming-soon strong br').count(), 3)
      assert.match(await css('.builders-team-card--coming-soon strong', 'fontFamily'), /Cal Sans/)
      const sizes = await page.locator('.builders-strength__slogan').evaluateAll(elements => elements.map(e => parseFloat(getComputedStyle(e).fontSize)))
      assert(Math.abs(parseFloat(await css('.builders-strength__number', 'fontSize')) - sizes[0] * 1.2) < .1)
      assert(Math.abs(parseFloat(await css('.builders-strength__slogan sup', 'fontSize')) - sizes[0] * .65) < .1)
      assert(sizes[0] > sizes[1] && sizes[1] > sizes[2], `${width}px 三欄字級沒有獨立縮放`)
      assert.equal(await css('.builders-strength__accent', 'rowGap'), '8px')
      await reveal('.builders-strengths')
      assert(await page.locator('.builders-strength').evaluateAll(cards => cards.every(card => {
        const box = card.getBoundingClientRect()
        return [...card.querySelectorAll('.builders-strength__middle span, sup')].every(e => {
          const r = e.getBoundingClientRect()
          return r.left >= box.left && r.right <= box.right && r.bottom <= box.bottom
        })
      })), `${width}px 能力標語遭裁切`)
      await shot('.builders-strengths', `0907-${width}-strengths`)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px 建商頁溢出`)
      await go('/franchising/download')
      assert.equal(await css('#franchise-document-title', 'fontSize'), width < 768 ? '38px' : '54px')
      assert.equal(await css('#franchise-document-title', 'fontWeight'), '600')
      assert.match(await css('#franchise-document-title', 'fontFamily'), /Noto Serif TC/)
      await reveal('.download-document__logo')
      assert(await page.locator('.download-document__logo img').evaluate(img => img.complete && img.naturalWidth === 3156), '指定原始 Logo 未載入')
      const logo = await rect('.download-document__logo img')
      assert(Math.abs(logo.width / logo.height - 3156 / 245) < .02, 'Logo 被拉伸')
      await shot('.download-document__header', `0907-${width}-download`)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px 加盟下載頁溢出`)
      for (const [url, heading] of [
        ['/products/sakura/range-hood', '.sakura-series-catalogue__copy h2'],
        ['/products/sakura/range-hood/near-suction', '.near-suction-catalogue__copy h2'],
        ['/products/sakura/range-hood/near-suction/r7600', '.product-catalogue__copy h2'],
      ]) {
        await go(url)
        assert.match(await css(heading + ' span', 'fontFamily'), /Cal Sans/)
        assert.equal(await css(heading + ' span', 'fontWeight'), '400', '型錄英文標題不可被中文標題 600 字重覆蓋')
        assert.equal(await css(heading + ' em', 'fontWeight'), '400', 'Product 必須與同標題的模板字重一致')
        assert(await page.evaluate(() => document.fonts.check('60px "Cal Sans"')), '模板字型未載入')
        assert.equal(await css(heading + ' em', 'color'), 'rgb(202, 160, 92)')
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url} ${width}px 溢出`)
      }
    }
    await go('/catalogues/kitchenware-catalog?series=aikitchen')
    assert.equal(await page.locator('nav[aria-label="麵包屑"] a[href="/home-style/aikitchen"]').textContent(), 'AI廚房')
    await go('/catalogues/kitchenware-catalog?series=unknown')
    assert.equal(await page.locator('nav[aria-label="麵包屑"] a[href="/home-style/aikitchen"]').count(), 0)
    await go('/catalogues/kitchenware-catalog')
    assert.equal(await page.locator('nav[aria-label="麵包屑"] a[href="/home-style/aikitchen"]').count(), 0)
    assert.deepEqual(errors, [], '前端執行錯誤')
    console.log('9/5、9/7 與 9/8 PPT：互動、排版、下載與響應式檢查通過')
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
