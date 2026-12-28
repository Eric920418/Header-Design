// Local acceptance only. Open existing cards without saving or publishing.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { TEST_BASE_URL, PREVIEW_PASSWORD, CMS_TEST_EMAIL, CMS_TEST_PASSWORD } = process.env
const base = new URL(TEST_BASE_URL).origin
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname))
assert(PREVIEW_PASSWORD && CMS_TEST_EMAIL && CMS_TEST_PASSWORD, 'Set local preview and CMS test credentials')
async function run() {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL })
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 925 } })
    // Production builds set Secure cookies even on the local HTTP test server.
    const cookies = new Map()
    async function login(path, data) {
      const cookie = Array.from(cookies, ([key, value]) => key + '=' + value).join('; ')
      const res = await fetch(base + path, {
        method: 'POST',
        redirect: 'manual',
        body: JSON.stringify(data),
        headers: { Origin: base, cookie, 'Content-Type': 'application/json' },
      })
      assert(res.ok, path + ' ' + res.status)
      for (const header of res.headers.getSetCookie()) {
        const pair = header.split(';')[0],
          split = pair.indexOf('=')
        cookies.set(pair.slice(0, split), pair.slice(split + 1))
      }
    }
    await login('/api/preview-access', { password: PREVIEW_PASSWORD })
    await login('/api/admin/login', { email: CMS_TEST_EMAIL, password: CMS_TEST_PASSWORD })
    await context.addCookies(Array.from(cookies, ([name, value]) => ({ url: base, name, value })))
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.url().startsWith(base + '/') && r.status() >= 400)
        errors.push(r.status() + ' ' + new URL(r.url()).pathname)
    })
    page.setDefaultTimeout(10000)
    const p = page
    const live = '.cms-live-position-preview',
      goto = async (section, id, block, extra = {}) => {
        const qs = new URLSearchParams({ section, sitePage: id, block: id + ':' + block, ...extra })
        await p.goto(base + '/admin/content?' + qs, { waitUntil: 'domcontentloaded' })
      }
    const preview = async (mode, check) => {
      const host = p.locator(live),
        toggle = host.getByRole('button', { name: mode, exact: true })
      await toggle.waitFor({ timeout: 7000 })
      if ((await toggle.getAttribute('aria-pressed')) !== 'true') await toggle.click()
      let result
      for (let n = 0; n < 60; n++) {
        const fr = p.frames().find((f) => f.parentFrame() === p.mainFrame() && f.url().includes('cmsPreview'))
        if (fr && (await host.getByText(/目前輸入的官網畫面/).isVisible())) {
          try {
            result = await fr.evaluate(check)
            if (result && (await fr.evaluate(() => innerWidth)) === (mode === '桌機' ? 1440 : 390)) return fr
          } catch {}
        }
        await p.waitForTimeout(170)
      }
      throw Error(
        '未通過 ' + mode + ' ' + JSON.stringify(result) + ' ' + (await host.innerText()).slice(0, 98),
      )
    }
    const sample = async (name, fn) => {
      try {
        await fn()
        console.log('PASS', name)
      } catch (e) {
        console.log(
          'FAIL',
          name,
          e.message.split('\n')[0].slice(0, 150),
          p
            .frames()
            .map((f) => f.url().split('?')[0].slice(-30))
            .slice(0, 3),
          (await p.locator('body').innerText()).slice(-133),
        )
        process.exitCode = 1
      }
    }
    const both = async (check) => {
      await preview('桌機', check)
      await preview('手機', check)
    }
    const click = async (name) => p.getByRole('button', { name }).first().click({ timeout: 4000 })
    await sample('stores', async () => {
      await goto('service', 'stores', '無符合門市提示')
      await both(
        () =>
          !!document.querySelector('main [role=status] h2') && !document.querySelector('.antra-store-grid'),
      )
    })
    await sample('inspiration', async () => {
      await goto('design', 'inspiration', '頁面共用設定')
      await p.getByRole('textbox', { name: '無符合案例提示的提示標題' }).click()
      await both(
        () =>
          document.querySelector('main').innerText.includes('目前沒有符合條件') &&
          !document.querySelector('.design-project-card'),
      )
    })
    await sample('catalogue', async () => {
      await goto('products', 'product-catalogue', '清潔與保養問答')
      await click(/烘碗機.*縮圖/)
      await both(() => document.querySelector('main button[aria-pressed=true]')?.innerText.includes('烘碗機'))
    })
    await sample('pavilion', async () => {
      await goto('brand', 'pavilions', '品牌館地址與時間')
      await click(/台中館縮圖/)
      await both(
        () =>
          !!document.querySelector('#pavilion-tab-taichung[aria-selected=true]') &&
          document.querySelector('main').innerText.includes('台中館'),
      )
    })
    await sample('history', async () => {
      await goto('brand', 'about', '品牌歷程')
      await click(/1994 年縮圖/)
      await both(() => {
        const s = [...document.querySelectorAll('.about-history__card')]
          .find((el) => el.innerText.includes('1994'))
          ?.getBoundingClientRect()
        return s && Math.abs(s.x) < 6 && s.right <= innerWidth && s.y >= 0 && s.bottom <= innerHeight
      })
      await click(/^編輯1994/)
      await p.getByRole('textbox', { name: '年份' }).waitFor()
      assert.equal(await p.getByRole('textbox', { name: '卡片標題', exact: true }).count(), 0)
    })
    await sample('menu', async () => {
      await goto('shared', 'menu', '手機選單文字')
      await preview('手機', () => !!document.querySelector('header [aria-controls=mobile-brand-series]'))
    })

    await sample('faq', async () => {
      await goto('brand', 'advantage', '品牌優勢問答')
      await click(/規劃與設計溝通縮圖/)
      await both(
        () =>
          document.querySelectorAll('.antra-faq-group')[1]?.querySelector('button[aria-expanded=true]') !==
            null && !!document.querySelectorAll('.antra-faq-group')[1],
      )
    })
    for (const [block, path, id] of [
      ['加盟夥伴影片', '/franchising/intro', 'franchise-story-title'],
      ['服務介紹影片', '/service-process', 'service-brand-video'],
      ['首頁品牌影片', '/', 'brand-promise'],
    ])
      await sample(block, async () => {
        await goto('shared', 'visuals', block)
        for (const mode of ['桌機', '手機']) {
          let f = await preview(mode, () => {
            const rect = document.getElementById(location.hash.slice(1))?.getBoundingClientRect()
            return rect && rect.top >= 0 && rect.top < innerHeight
          })
          assert.equal(new URL(f.url()).pathname, path)
          assert.equal(new URL(f.url()).hash, '#' + id)
        }
      })
    await sample('home', async () => {
      await goto('home', 'home', '設計案例')
      await click(/松竹店縮圖/)
      await both(() =>
        document
          .querySelector('[aria-label^=查看][aria-label$=案例介紹]')
          ?.getAttribute('aria-label')
          .includes('松竹'),
      )
    })
    await sample('series', async () => {
      await goto('design', 'series', '品牌系列', { seriesPart: 'equipment' })
      await click(/廚房電器推薦區塊/)
      await click(/編輯Clever Kitchen/)
      await p.getByRole('button', { name: '更換商品' }).first().waitFor({ timeout: 5500 })
      assert.match(await p.locator('.source-row').first().innerText(), /唯讀/)
      await click(/^更換商品$/)
      await p.getByRole('searchbox', { name: /搜尋品牌/ }).fill('GH1005')
      await click(/GH1005/)
      assert.match(await p.locator('.source-row').first().innerText(), /唯讀/)
      await click(/^看位置$/)
      await both(() => document.querySelector('.ai-equipment__item')?.innerText.includes('GH1005'))
    })

    await sample('suite', async () => {
      await goto('design', 'series', '品牌系列', { seriesPart: 'suites' })
      await click(/^編輯AI Kitchen/)
      await click(/i Fun縮圖|^i Fun$/)
      await p.locator('.source-row').first().waitFor({ timeout: 5000 })
      assert.match(await p.locator('.source-row').first().innerText(), /唯讀/)
      await click(/^看位置$/)
      await both(() => !!document.getElementById('series-suites'))
    })
    await sample('cases', async () => {
      await goto('design', 'series', '品牌系列', { seriesPart: 'cases' })
      await click(/^編輯AI Kitchen/)
      await click(/^更換案例$/)
      await p.getByRole('dialog').locator('button.source-label').first().click()
      await click(/^看位置$/)
      await both(() => !!document.querySelector('.ai-case-card[href^="/"]'))
    })
    await sample('nested', async () => {
      await goto('products', 'product-catalogue', '清潔與保養問答')
      await click(/編輯烘碗機/)
      await p.locator('.cms-inspector .cms-item-open').nth(2).click()
      await click(/^看位置$/)
      await both(() => document.querySelector('main [aria-expanded=true]')?.innerText.includes('洗碗機安裝'))
    })

    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
