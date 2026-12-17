// PREVIEW_URL=http://127.0.0.1:3027 PREVIEW_PASSWORD=... node scripts/check-route-scroll.cjs
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function main() {
  assert(process.env.PREVIEW_PASSWORD, '請設定 PREVIEW_PASSWORD')
  const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3027'
  const browser = await chromium.launch({ headless: true })
  const failures = []
  try {
    for (const [width, reducedMotion] of [[1440, 'no-preference'], [390, 'no-preference'], [1440, 'reduce']]) {
      const mode = `${width}px ${reducedMotion}`
      const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion })
      assert.equal((await context.request.post(base + '/api/preview-access', { data: { password: process.env.PREVIEW_PASSWORD } })).status(), 200)
      const page = await context.newPage()
      page.on('pageerror', error => failures.push(`${mode}: ${error.message}`))
      page.on('console', message => {
        if (/hydration.*mismatch/i.test(message.text())) failures.push(`${mode}: ${message.text()}`)
      })
      const settled = async () => {
        await page.waitForFunction(() => {
          const app = document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$nuxt
          return app?.isHydrating === false && app._route.fullPath === location.pathname + location.search + location.hash
        })
        await page.waitForTimeout(100)
      }
      const atTop = async label => {
        // Check immediately and after the full 1.2s Lenis animation could have pulled us back.
        const positions = [await page.evaluate(() => scrollY)]
        await page.waitForTimeout(1400)
        positions.push(await page.evaluate(() => scrollY))
        if (positions.some(y => y > 1)) {
          const message = `${mode} ${label}: scrollY=${positions.join(' → ')}`
          failures.push(message)
          console.error('FAIL', message)
        }
        const error = await page.evaluate(() => document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$nuxt?.payload.error)
        if (error) failures.push(`${mode} ${label}: ${JSON.stringify(error)}`)
      }
      const atPosition = async (expected, label) => {
        const positions = [await page.evaluate(() => scrollY)]
        await page.waitForTimeout(1400)
        positions.push(await page.evaluate(() => scrollY))
        await page.waitForTimeout(1200)
        positions.push(await page.evaluate(() => scrollY))
        assert(positions.every(y => Math.abs(y - expected) <= 2), `${mode} ${label}: ${expected} → ${positions.join(' → ')}`)
        console.log(`CHECK ${mode} ${label}: ${expected} → ${positions.join(' → ')}`)
      }
      const traverse = async (direction, expected, label) => {
        await page.evaluate(() => {
          const frames = window.__historyFrames = []
          window.__sampleHistory = true
          const sample = () => {
            if (!window.__sampleHistory || frames !== window.__historyFrames) return
            const app = document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$nuxt
            const visible = [...document.querySelectorAll('.ev')].filter(el => {
              const rect = el.getBoundingClientRect()
              return rect.top < innerHeight && rect.bottom > 0
            })
            window.__historyFrames.push({
              path: app?._route.fullPath,
              y: scrollY,
              hidden: visible.filter(el => getComputedStyle(el).visibility === 'hidden').length,
              revealing: visible.filter(el => el.getAnimations().some(animation => animation.playState === 'running')).length,
            })
            requestAnimationFrame(() => setTimeout(sample, 0))
          }
          requestAnimationFrame(() => setTimeout(sample, 0))
        })
        await (direction === 'back' ? page.goBack() : page.goForward())
        await settled()
        await atPosition(expected, label)
        const frames = await page.evaluate(() => {
          window.__sampleHistory = false
          return window.__historyFrames.filter(frame => frame.path === location.pathname + location.search + location.hash)
        })
        assert(frames.length > 0, `${mode} ${label}: 未取得目標頁畫面`)
        const wrong = frames.find(frame => Math.abs(frame.y - expected) > 2 || frame.hidden || frame.revealing)
        assert(!wrong, `${mode} ${label}: 返回過程閃動 ${JSON.stringify(wrong)}`)
      }
      const push = async path => {
        // Observe navigation like a click; don't keep a remote Vue promise alive through CDP.
        await page.evaluate(path => { void document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router.push(path) }, path)
        await page.waitForURL(base + path, { waitUntil: 'domcontentloaded' })
        await settled()
      }
      const wheel = async () => {
        await page.mouse.move(Math.min(width / 2, 700), 450)
        await page.mouse.wheel(0, 160)
        await page.waitForTimeout(60)
        if (width > 992 && reducedMotion === 'no-preference') {
          assert(await page.evaluate(() => document.documentElement.classList.contains('lenis-smooth')), '必須在慣性動畫進行中測試跳轉')
        }
      }
      const click = async (selector, label, expectedY = 0) => {
        await page.keyboard.press('Shift') // A new user interaction precedes setup scrolling.
        const current = new URL(page.url()).pathname
        const links = page.locator(selector).and(page.locator(`a:not([href="${current}"])`))
        // Ignore display:none desktop/mobile duplicates, but allow offscreen reveal animations.
        const index = await links.evaluateAll(elements => elements.findIndex(el => el.getClientRects().length > 0))
        assert(index >= 0, `${mode} 找不到可排版的連結: ${selector}`)
        const link = links.nth(index)
        await link.scrollIntoViewIfNeeded()
        await page.waitForTimeout(800) // Allow reveal animations, not the wheel below, to settle.
        const before = page.url()
        await page.evaluate(() => document.addEventListener('click', () => { window.__scrollBeforeLink = scrollY }, { once: true, capture: true }))
        const keyboard = selector.startsWith('nav[')
        if (keyboard) await link.focus()
        await wheel()
        // Force avoids Playwright waiting for the scrolling element to become stable.
        if (keyboard) await page.keyboard.press('Enter')
        else await link.click({ force: true })
        await page.waitForURL(url => url.href !== before)
        await settled()
        if (expectedY === 0) await atTop(label)
        else await atPosition(expectedY, label)
        console.log(`CHECK ${mode} ${label}`)
        return page.evaluate(() => window.__scrollBeforeLink)
      }
      await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
      await settled()
      if (process.env.SCROLL_HISTORY_ONLY) {
        await atTop('根網址進站')
        await page.goto(base + '/builders', { waitUntil: 'domcontentloaded' })
        await settled(); await atTop('內頁直接連結')
        const previousY = await click('.builders-team-card--project', '內頁中段品牌卡 → 介紹頁')
        assert(previousY > 300, '返回測試必須從內頁中段離開')
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 700, behavior: 'instant' }))
        await page.waitForTimeout(100)
        const nextY = await page.evaluate(() => scrollY)
        // Disable cache and delay restored-page images to cover late asset loading.
        await context.route('**/*', async route => {
          if (route.request().resourceType() === 'image') await new Promise(resolve => setTimeout(resolve, 1200))
          await route.continue()
        })
        await traverse('back', previousY, '返回原區塊／延後圖片')
        await traverse('forward', nextY, '前進恢復內頁位置')
        await context.unroute('**/*')
        await push('/builders#builders-team-title')
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
        const hashY = await page.evaluate(() => scrollY)
        await push('/privacy')
        await traverse('back', hashY, '帶錨點歷史返回優先原位置')
        await context.route('**/api/products/sakura/items?*', async route => {
          await new Promise(resolve => setTimeout(resolve, 800))
          await route.continue()
        })
        await push('/products/sakura/all?page=1')
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 500, behavior: 'instant' }))
        const queryY = await page.evaluate(() => scrollY)
        await push('/products/sakura/all?page=2')
        await page.waitForFunction(() => document.querySelector('.near-suction-product-grid')?.getAttribute('aria-busy') === 'false')
        await traverse('back', queryY, '同路徑分頁歷史返回')
        assert.match(await page.locator('.near-suction-products [role="status"]').first().innerText(), /第 1／/, '返回後需顯示第一頁的實際資料')
        await context.unroute('**/api/products/sakura/items?*')
        await page.goto(base + '/builders#builders-team-title', { waitUntil: 'domcontentloaded' })
        await settled()
        const anchorTop = await page.locator('#builders-team-title').evaluate(el => el.getBoundingClientRect().top)
        assert(Math.abs(anchorTop - 60) <= 2, `${mode} 內頁錨點直連: top=${anchorTop}`)
        await page.goto(base + '/builders', { waitUntil: 'domcontentloaded' })
        await settled()
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
        await page.goto(base + '/privacy', { waitUntil: 'domcontentloaded' })
        await settled()
        await page.goBack({ waitUntil: 'domcontentloaded' })
        await settled(); await atPosition(600, '跨文件歷史返回保留位置')
        await page.reload({ waitUntil: 'domcontentloaded' })
        await settled(); await atTop('重新載入指定內頁仍保留網址並從頂端開始')
        assert.equal(new URL(page.url()).pathname, '/builders', '重新載入內頁不可強制導回首頁')
        await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
        await settled(); await atTop('重新輸入主網址')
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
        await page.reload({ waitUntil: 'domcontentloaded' }); await settled(); await atTop('重新載入首頁不沿用舊位置')
        const newPage = await context.newPage()
        await newPage.goto(base + '/', { waitUntil: 'domcontentloaded' })
        await newPage.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$nuxt?.isHydrating === false)
        assert.equal(new URL(newPage.url()).pathname, '/', '重開主網址分頁必須是首頁')
        assert.equal(await newPage.evaluate(() => scrollY), 0, '重開主網址分頁必須從頂端開始')
        await newPage.close()
        await context.close()
        continue
      }
      // All static routes, plus concrete dynamic routes discovered from the site's own links.
      const routes = new Set(process.env.SCROLL_FLOWS_ONLY ? [] : await page.evaluate(() => document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router.getRoutes()
        .map(route => route.path).filter(path => !path.includes(':') && !['/preview-access', '/sitemap'].includes(path))))
      for (const path of routes) {
        if (new URL(page.url()).pathname === path) await push(path === '/' ? '/privacy' : '/')
        await page.keyboard.press('Shift')
        await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
        await page.waitForTimeout(80)
        await wheel()
        await push(path)
        await atTop(path)
        for (const linked of await page.evaluate(() => {
          const router = document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router
          return [...document.querySelectorAll('a[href]')].map(a => new URL(a.href)).filter(url => url.origin === location.origin
            && !['/preview-access', '/sitemap'].includes(url.pathname) && router.resolve(url.pathname).matched.length).map(url => url.pathname)
        })) routes.add(linked)
        console.log(`CHECK ${mode} ${path}`)
      }
      if (process.env.SCROLL_ROUTES_ONLY) {
        console.log(`CHECK ${mode}: ${routes.size} 頁路由掃描完成`)
        await context.close()
        continue
      }

      const product = '/products/sakura/range-hood/near-suction'
      for (const brand of ['sakura', 'svago', 'teka']) {
        await push(`/products/${brand}/all`)
        await click('.product-pagination a[href$="page=2"]', `${brand} 商品下一頁`)
        await click('.near-suction-product-card', `${brand} 第二頁 → 商品`)
        await click('.product-detail-page a[href*="/all?"]', `${brand} 返回列表保留頁碼`)
        assert.equal(new URL(page.url()).searchParams.get('page'), '2')
      }
      await push(product)
      await click('.near-suction-product-card[href*="/item/81932"]', '商品列表 → R7615')
      await click('.related-product-card[href$="/item/80794"]', '推薦商品 → R7600')
      const previousProductY = await click('.related-product-card[href$="/item/81932"]', '推薦商品 → R7615')
      await wheel(); await page.waitForTimeout(1400)
      const nextProductY = await page.evaluate(() => scrollY)
      await traverse('back', previousProductY, '商品瀏覽器後退')
      await traverse('forward', nextProductY, '商品瀏覽器前進')
      await click('nav[aria-label="麵包屑"] a[href="/products/sakura/category/83205"]', '商品麵包屑返回分類')
      await click('.near-suction-product-card[href*="/item/81932"]', '分類返回商品')
      await click('.product-catalogue__cta', '商品型錄下載入口')
      await push('/news/activities')
      await click('.antra-activity-post__link', '優惠活動卡片')
      await click('.activity-related__card', '優惠活動推薦文章')
      await click('nav[aria-label="麵包屑"] a:not([href="/"])', '優惠活動麵包屑返回')
      await push('/knowledge')
      await click('main a[href="/knowledge/design/systemcabinet"]', '指南卡片')
      await click('.knowledge-related-home07__card, .knowledge-related__card', '指南推薦文章')
      await push('/gallery')
      await click('.antra-store-grid a', '案例門市卡片')
      await click('.case-detail-navigation__next', '案例下一篇')
      await push('/design-inspiration?page=2')
      const designListY = await click('.design-project-card__image-link', '設計靈感第二頁 → 資料庫案例')
      await click('nav[aria-label="麵包屑"] a:not([href="/"])', '資料庫案例 → 保留頁碼返回', designListY)
      assert.equal(new URL(page.url()).searchParams.get('page'), '2')
      for (const selector of ['#kitchen-series a[href="/home-style/aikitchen"]', '[aria-labelledby="services-heading"] a[href="/products/sakura"]', '.gallery-case-row a[href^="/gallery/"]', '#brand-promise a']) {
        await push('/')
        await click(selector, `首頁 ${selector}`)
      }
      // Query-only filters retain their position; explicit anchors retain their destination.
      await push('/gallery')
      await page.keyboard.press('Shift')
      await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }))
      const filter = page.getByRole('button', { name: '北部', exact: true })
      await filter.scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      const beforeFilter = await page.evaluate(() => scrollY)
      await filter.click()
      await settled()
      const afterFilter = await page.evaluate(() => scrollY)
      assert(Math.abs(afterFilter - beforeFilter) <= 1, `列表篩選不應強制回頂: ${beforeFilter} → ${afterFilter}`)
      await push('/gallery#footer-navigation')
      await page.waitForTimeout(1400)
      assert(await page.evaluate(() => scrollY > 0 && document.querySelector('#footer-navigation').getBoundingClientRect().top < innerHeight), '明確錨點必須仍可抵達')
      await push('/franchising/intro#advantages')
      await page.waitForTimeout(1400)
      const anchorTop = await page.locator('#advantages').evaluate(el => el.getBoundingClientRect().top)
      if (Math.abs(anchorTop - 60) > 1) failures.push(`${mode} 跨頁加盟錨點: top=${anchorTop}`)
      console.log(`CHECK ${mode}: ${routes.size} 頁及操作情境完成，跨頁錨點 top=${anchorTop}`)
      await push('/#contact')
      const stores = page.locator('#contact')
      // Simulate a late change in the height of the content above the map.
      await stores.evaluate(el => {
        document.body.style.overflowAnchor = 'none'
        el.previousElementSibling.style.paddingBottom = '213px'
      })
      await page.waitForTimeout(400)
      const storeTop = await stores.evaluate(el => el.getBoundingClientRect().top)
      assert(Math.abs(storeTop - 60) <= 2, mode + ' 首頁門市錨點偏移 ' + storeTop)
      await page.mouse.move(40, 130)
      await page.mouse.wheel(0, -230)
      await page.waitForTimeout(1400)
      assert(await stores.evaluate(el => el.getBoundingClientRect().top > 130), mode + ' 手動捲動後不應拉回門市')
      await context.close()
    }
    assert.deepEqual(failures, [], failures.join('\n'))
    console.log('PASS 全部模式捲動回歸，無前端或 hydration 錯誤')
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
