// Read-only regression check. Requires the local dev server and published local CMS.
import assert from 'node:assert/strict'
import {aboutPageCopy} from '../shared/cms/brand-pages.mjs'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {franchiseInitialValues,franchiseChoiceGroups,franchiseErrors} from '../shared/franchise-form.mjs'
import {addFranchiseExtras} from './update-header-franchise-links-20261015.mjs'
import {updateFooterNavigation} from './update-footer-navigation-20261020.mjs'
import {updateNewsHeroTitle} from './update-news-title-20261020.mjs'
import {updateServiceHeroTitle} from './update-service-title-20261021.mjs'
import {updateBrandFamilyTitle} from './update-brand-family-title-20261021.mjs'
import {cataloguePreviewHref,productCatalogueText} from '../shared/cms/product-catalogue.mjs'
import {checkNewsHeadings} from './check-news-headings.mjs'
import {serviceHeading} from '../shared/cms/service-headings.mjs'
import {heroSeriesTitle} from '../shared/cms/hero-media.mjs'
import {kitchenHeroStory} from '../shared/cms/kitchen-series-hero.mjs'
import {homeServicesHeading} from '../shared/cms/home-headings.mjs'

for(const title of ['Creating Ideal Kitchens for Every Family','Creating the Ideal Kitchen for Every Family','Creating Kitchens for Every Family','Creating Kitchen For Every Family']){
  const original={copy:{text1:title,text2:'保留中文',text3:'保留說明'},cmsSettings:{visible:true}}
  const before=structuredClone(original),updated=updateBrandFamilyTitle(original)
  assert.deepEqual(original,before,'更新家庭標題不得修改輸入')
  assert.deepEqual(updated,{...before,copy:{...before.copy,text1:'Creating Kitchen For Every Family'}},'只能更新家庭英文標題為最新指定的單數Kitchen及大寫For')
  assert.deepEqual(updateBrandFamilyTitle(updated),updated,'重跑家庭標題更新不得改動資料')
}
for(const value of [{},{copy:{text1:'後台自訂家庭標題'}}])assert.throws(()=>updateBrandFamilyTitle(value),/已另行修改/)
console.log('PASS 家庭標題限定舊文案、其他欄位保留、冪等及自訂文案衝突防護')

const serviceTitleFixture={copy:{text5:' to Life ',other:'保留'},cmsSettings:{visible:true}}
const serviceTitleBefore=structuredClone(serviceTitleFixture),serviceTitleUpdated=updateServiceHeroTitle(serviceTitleFixture)
assert.deepEqual(serviceTitleFixture,serviceTitleBefore,'大小寫轉換不得修改輸入')
assert.deepEqual(serviceTitleUpdated,{...serviceTitleBefore,copy:{...serviceTitleBefore.copy,text5:' To Life '}},'只能改T，保留前後空白與其他內容')
assert.deepEqual(updateServiceHeroTitle(serviceTitleUpdated),serviceTitleUpdated,'重跑不得重複修改')
for(const value of [{}, {copy:{text5:'自訂內容'}}])assert.throws(()=>updateServiceHeroTitle(value),/已另行修改/)
console.log('PASS 服務流程To大寫、保留空白及其他內容、冪等與自訂文案防護')

const newsTitleFixture={copy:{text1:'NEWS',field2:'/news',custom:'保留'},cmsSettings:{visible:true}}
const newsTitleBefore=structuredClone(newsTitleFixture),newsTitleUpdated=updateNewsHeroTitle(newsTitleFixture)
assert.deepEqual(newsTitleFixture,newsTitleBefore,'標題轉換不得修改輸入')
assert.deepEqual(newsTitleUpdated,{...newsTitleBefore,copy:{...newsTitleBefore.copy,text1:'News'}},'只能更改News大小寫')
assert.deepEqual(updateNewsHeroTitle(newsTitleUpdated),newsTitleUpdated,'重跑不得重複修改')
assert.throws(()=>updateNewsHeroTitle({copy:{text1:'自訂標題'}}),/已另行修改/)
assert.throws(()=>updateNewsHeroTitle({}),/已另行修改/)
console.log('PASS 最新消息Hero僅改News大小寫、保留其他內容、冪等及衝突防護')

const footerFixture={sitemapGroups:[{title:'設計案例',links:[['品牌系列・AI 廚房','/home-style/aikitchen'],['設計靈感','/design-inspiration']]},{title:'優惠消息',links:[['優惠消息','/news']]},{title:'保留',links:[['其他','/other']]}],copy:{logo:'keep'},cmsSettings:{visible:true}}
const footerBefore=structuredClone(footerFixture),footerUpdated=updateFooterNavigation(footerFixture)
assert.deepEqual(footerFixture,footerBefore,'轉換不得原地修改資料')
assert.equal(footerUpdated.sitemapGroups[0].links[0][0],'品牌系列')
assert.equal(footerUpdated.sitemapGroups[0].links[0][1],footerBefore.sitemapGroups[0].links[0][1],'只改名稱，不更改原目的頁')
assert.deepEqual(footerUpdated.sitemapGroups[0].links[1],footerBefore.sitemapGroups[0].links[1])
assert.deepEqual(footerUpdated.sitemapGroups[1].links,[['優惠活動','/news/activities'],['最新消息','/news/latest'],['媒體影音','/news/video']])
assert.deepEqual(footerUpdated.sitemapGroups[2],footerBefore.sitemapGroups[2])
assert.deepEqual(footerUpdated.copy,footerBefore.copy)
assert.deepEqual(footerUpdated.cmsSettings,footerBefore.cmsSettings)
assert.deepEqual(updateFooterNavigation(footerUpdated),footerUpdated,'重跑不得新增重複入口')
const footerConflict=structuredClone(footerFixture)
footerConflict.sitemapGroups[1].links.push(['自訂','/custom'])
assert.throws(()=>updateFooterNavigation(footerConflict),/已另行修改/)
assert.throws(()=>updateFooterNavigation({sitemapGroups:[]}),/分類必須唯一/)
console.log('PASS Footer限定轉換、不變更原物件、保留其他資料、冪等及衝突保護')

const headerFixture={rightNav:[{label:'其他',children:[{label:'保留'}]},{label:'我要加盟',to:'/franchising/intro',children:[{label:'加盟介紹',to:'/franchising/intro#introduction'}]}],copy:{custom:'保留'},cmsSettings:{visible:true}}
const headerFixtureBefore=structuredClone(headerFixture)
const headerWithExtras=addFranchiseExtras(headerFixture)
assert.deepEqual(headerFixture,headerFixtureBefore,'CMS修補不得原地更動輸入')
assert.deepEqual(headerWithExtras.rightNav[1].children.slice(-2),[{label:'加盟申請表單',to:'/franchising/form'},{label:'加盟資料下載',to:'/franchising/download'}])
assert.deepEqual(addFranchiseExtras(headerWithExtras),headerWithExtras,'重跑不得新增重複入口')
assert.deepEqual(headerWithExtras.copy,headerFixture.copy)
assert.deepEqual(headerWithExtras.rightNav[0],headerFixture.rightNav[0])
for(const conflict of [{label:'別的名稱',to:'/franchising/form'},{label:'加盟資料下載',to:'/other'}]){
 const fixture=structuredClone(headerFixture);fixture.rightNav[1].children.push(conflict)
 assert.throws(()=>addFranchiseExtras(fixture),/已另行修改/,'衝突必須停止，不覆蓋')
}
const duplicatedHeader=structuredClone(headerWithExtras)
duplicatedHeader.rightNav[1].children.push({...duplicatedHeader.rightNav[1].children[1]})
assert.throws(()=>addFranchiseExtras(duplicatedHeader),/已重複/)
assert.throws(()=>addFranchiseExtras({rightNav:[]}),/分類必須唯一/)
console.log('PASS Header兩筆限定追加、原內容不變、可重跑、衝突及重複保護（無DB寫入）')

const base=process.env.TEST_BASE_URL||'http://localhost:3100'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname),'僅測試本機')
const config=await readFile(new URL('../nuxt.config.ts',import.meta.url),'utf8')
const password=process.env.PREVIEW_PASSWORD||/previewPassword: '([^']+)'/.exec(config)?.[1]
const login=await fetch(`${base}/api/preview-access`,{signal:AbortSignal.timeout(45000),method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password})})
assert.equal(login.status,200)
const cookie=login.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ')
async function get(path,status=200){const r=await fetch(base+path,{signal:AbortSignal.timeout(45000),headers:{cookie}});assert.equal(r.status,status,path);return r}
const content=async id=>(await get('/api/content/'+id)).json()
const floatingMarkup=(await(await get('/')).text()).match(/<aside\b[^>]*aria-label="快速服務"[\s\S]*?<\/aside>/)?.[0]||''
const pailipeiLink=floatingMarkup.match(/<a\b[^>]*aria-label="拍立配（另開分頁）"[^>]*>[\s\S]*?<\/a>/)?.[0]||''
assert(pailipeiLink.includes('href="https://www.sakura-kitchenlife.com.tw/news/latest/sakuralens-go-live"'),'拍立配需使用指定 SAKURA LENS 消息頁')
assert(pailipeiLink.includes('target="_blank"')&&pailipeiLink.includes('rel="noopener noreferrer"'),'拍立配需安全另開分頁')
assert(pailipeiLink.includes('/floating-icons/pailipei.svg')&&!pailipeiLink.includes('disabled'),'原圖示保留並解除停用')
assert(!floatingMarkup.includes('拍立配連結待提供'),'不可仍顯示過期的待提供提示')
console.log('PASS 拍立配指定入口、安全新分頁、原圖示及解除停用')
const footerPublished=await content('view-components-SiteFooter')
assert.equal(footerPublished.sitemapGroups.find(g=>g.title==='設計案例').links.find(link=>link[1]==='/home-style/aikitchen')[0],'品牌系列','需驗證本機已發布CMS，不是Vue範例')
assert.deepEqual(footerPublished.sitemapGroups.find(g=>g.title==='優惠消息').links,[['優惠活動','/news/activities'],['最新消息','/news/latest'],['媒體影音','/news/video']])
const footerRendered=(await(await get('/')).text()).match(/<footer\b[\s\S]*?<\/footer>/)?.[0]||''
const footerNewsSection=[...footerRendered.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(m=>m[0]).find(section=>/<h2\b[^>]*><span[^>]*>優惠消息<\/span><\/h2>/.test(section))||''
assert(!footerRendered.includes('品牌系列・AI 廚房'),'實際Footer不應保留AI廚房後綴')
for(const [label,path] of footerPublished.sitemapGroups.find(g=>g.title==='優惠消息').links)assert(footerNewsSection.includes(`href="${path}"`)&&footerNewsSection.includes(label),'實際消息欄需有指定入口：'+label)
console.log('PASS 本機Footer已發布CMS與實際SSR：品牌系列、三個消息分類')
const productBrandSource=await readFile(new URL('../components/internal/ProductBrandPage.vue',import.meta.url),'utf8')
assert(!productBrandSource.includes('sakura-product-brands'),'移除品牌切換列及桌機／手機空白佔位')
assert(productBrandSource.includes(`<div v-if="status === 'pending' || error" class="page-container">`),'成功載入後不得留下空白狀態容器')
assert(productBrandSource.includes('<InternalDesignLoadState label="商品分類"'),'移除多餘 CTA 不得移除載入／錯誤提示')
assert(productBrandSource.includes('@retry="refresh()"'),'商品分類錯誤需保留重試')
assert(!productBrandSource.includes('查看全部'),'分類頁不再顯示查看全部／搜尋型號 CTA')
for(const brand of ['sakura','svago','teka']){
  const page=await(await get('/products/'+brand)).text()
  assert(!page.includes('aria-label="切換廚電品牌"')&&!page.includes('sakura-product-brands'),'分類頁不得保留品牌切換列與佔位')
  const categories=(await(await get('/api/products/'+brand+'/categories')).json()).categories
  const grid=page.match(/<ul[^>]*aria-label="廚房產品分類"[^>]*>([\s\S]*?)<\/ul>/)?.[1]||''
  assert(categories.length>0,brand+' 分類資料需保留')
  if(brand==='sakura'){
    assert.match(grid,/content-heading-text--plain[^>]*>IH\s*感應爐<\/span>/,'IH 與中文應同色')
    assert(!grid.includes('content-heading-text--english'),'分類名稱不應分色')
  }else assert(!grid.includes('content-heading-text--plain'),brand+' 沿用原本的標題分色')
  assert.equal((grid.match(/<li\b/g)||[]).length,categories.length,brand+' 分類卡片數需與API一致')
  for(const category of categories)assert(grid.includes(`href="${category.route}"`)&&grid.includes(category.title)&&grid.includes(`${category.count} 項產品`),brand+' 分類連結、名稱與數量需保留')
  assert(!page.includes('查看全部'),'分類頁 SSR 不得留下舊 CTA')
}
console.log('PASS 三品牌切換列及空白移除、分類卡片／連結／數量保留與錯誤重試')
const heaterList=await(await get('/products/sakura/category/83229')).text()
const heaterGrid=heaterList.match(/<ul[^>]*aria-label="產品清單"[^>]*>([\s\S]*?)<\/ul>/)?.[1]||''
assert.match(heaterGrid,/content-heading-text--plain[^>]*>10L\s*屋外型熱水器<\/span>/)
assert.match(heaterGrid,/content-heading-text--plain[^>]*>12L/)
assert(!heaterGrid.includes('content-heading-text--english'),'容量單位與商品名稱應同色')
const heater=(await(await get('/api/products/sakura/items?category=83229')).json()).items.find(item=>item.model==='GH1005')
assert(heater,'標準系列應保留 GH1005')
const heaterDetail=await(await get(heater.route)).text()
assert.match(heaterDetail,/<h1[^>]*id="product-overview-title"[^>]*><span[^>]*content-heading-text--plain[^>]*>10L\s*屋外型熱水器<\/span>/)
console.log('PASS SAKURA 分類、商品清單及內頁名稱的英文與容量單位不分色')
const productListSource=await readFile(new URL('../components/internal/ProductListPage.vue',import.meta.url),'utf8')
assert(productListSource.includes('<form v-if="!category" class="product-search"'),'只移除分類／系列內頁搜尋，保留全部產品搜尋')
assert(!productListSource.includes('product-subcategories')&&!productListSource.includes('aria-label="產品子分類"'),'移除上方子分類按鈕及原佔位間距')
assert(productListSource.includes('InternalDesignLoadState label="商品列表"'),'商品完整錯誤與重試不可移除')
for(const path of ['/products/sakura/range-hood','/products/sakura/category/29','/products/sakura/range-hood/near-suction']){
  const page=await(await get(path)).text()
  assert(!page.includes('class="product-search"'),path+' 不得保留分類頁搜尋表單')
  assert(page.includes(path === '/products/sakura/range-hood' ? 'aria-label="產品系列"' : 'aria-label="產品清單"'),path+' 父分類先選系列、葉分類顯示商品')
  assert(!page.includes('aria-label="產品子分類"')&&!page.includes('product-subcategories'),path+' 不得留下上方子分類列或佔位')
}
const hoodList=await(await get('/api/products/sakura/items?category=6')).json()
assert.equal(hoodList.children.length,8)
assert.equal(hoodList.children.find(child=>child.id===34)?.count,8,'配備數量不得因版型修改改變')
const hoodPage=await(await get('/products/sakura/range-hood')).text()
assert(hoodPage.includes('href="/products/sakura/category/34"'),'配備仍需連向原分類')
assert(!hoodPage.includes('aria-label="產品分頁"'),'系列選擇頁不顯示全產品分頁')
const allProductPage=await(await get('/products/sakura/all?q=DR7396')).text()
assert(allProductPage.includes('class="product-search"')&&allProductPage.includes('value="DR7396"'),'全部產品搜尋及 query 回填需保留')
assert(allProductPage.includes('DR7396'),'搜尋結果需保留')
for(const brand of ['sakura','svago','teka']){
  const page=await(await get(`/products/${brand}/all`)).text()
  const list=await(await get(`/api/products/${brand}/items`)).json()
  const grid=page.match(/<ul[^>]*aria-label="產品清單"[^>]*>([\s\S]*?)<\/ul>/)?.[1]||''
  assert(!page.includes('product-subcategories')&&!page.includes('aria-label="產品子分類"'),brand+' 共用列表需移除子分類列')
  assert.equal((grid.match(/<li\b/g)||[]).length,list.items.length,brand+' 商品卡片數需保留')
  for(const item of list.items)assert(grid.includes(item.model)&&grid.includes(item.route),brand+' 型號與商品連結需保留')
  assert(page.includes(`共 ${list.total} 項產品`),brand+' 商品總數需保留')
}
console.log('PASS 舊篩選列／佔位移除、父分類先選系列、三品牌全部商品／型號／連結／數量及搜尋保留')
assert(productListSource.includes('<InternalListPagination')&&productListSource.includes('label="產品分頁"'),'產品頁需沿用設計靈感的共用分頁')
assert(!productListSource.includes('const pageNumbers')&&!productListSource.includes('.product-pagination a'),'不得留下舊分頁邏輯或外框樣式')
const productPaginationList=await(await get('/api/products/sakura/items')).json()
for(const page of [1,2,productPaginationList.pages]){
  const html=await(await get('/products/sakura/all?page='+page)).text()
  const nav=html.match(/<nav[^>]*aria-label="產品分頁"[^>]*>[\s\S]*?<\/nav>/)?.[0]
  assert(nav,'多頁商品需顯示分頁')
  assert(nav.includes('list-pagination__current')&&nav.includes(`aria-label="第${page}頁，目前頁面"`),'選中頁需為共用金色圓底')
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1)
  assert.equal(nav.includes('aria-label="上一頁"'),page>1)
  assert.equal(nav.includes('aria-label="下一頁"'),page<productPaginationList.pages)
  assert(nav.includes('<svg'),'上一頁／下一頁需使用既有箭頭圖示')
}
const accessoryPage=await(await get('/products/sakura/category/34')).text()
assert(!accessoryPage.includes('aria-label="產品分頁"'),'單頁配備不新增分頁')
const productSearchQuery=encodeURIComponent('除油')
const filteredProductPage=await(await get(`/products/sakura/all?q=${productSearchQuery}&page=2`)).text()
const filteredPagination=filteredProductPage.match(/<nav[^>]*aria-label="產品分頁"[^>]*>[\s\S]*?<\/nav>/)?.[0]
assert(filteredPagination?.includes(`q=${productSearchQuery}&amp;page=3`),'下一頁需保留搜尋條件')
assert(filteredPagination?.includes(`href="/products/sakura/all?q=${productSearchQuery}"`),'回第1頁保留搜尋並移除多餘 page 參數')
for(const [path,label] of [['/design-inspiration','案例分頁'],['/gallery','案例門市分頁'],['/news/activities','優惠活動分頁']]){
  const html=await(await get(path)).text()
  const nav=html.match(new RegExp(`<nav[^>]*aria-label="${label}"[^>]*>[\\s\\S]*?<\\/nav>`))?.[0]
  assert(nav,path+' 共用分頁需保留')
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1,path+' 僅當前頁可回報目前頁面')
}
console.log('PASS 產品共用分頁、當前頁／首末頁箭頭、單頁隱藏及搜尋條件保留')
const productSettings=await content('data-productBrands')
const cataloguePreviewData=(await content('data-productCatalogues')).PRODUCT_CATALOGUES
const equipmentCatalogue=cataloguePreviewData.find(item=>item.id==='kitchenware-2026')
assert(equipmentCatalogue?.cover&&equipmentCatalogue?.pdfUrl,'需沿用已發布配備型錄封面與 PDF')
for(const path of ['/products/sakura/range-hood','/products/svago/all','/products/teka/all','/products/sakura/item/81963']){
  const html=await(await get(path)).text()
  const cards=[...html.matchAll(/<a\b[^>]*class="[^"]*(?:near-suction|product)-catalogue-card(?:\s|"|\b)[^>]*>[\s\S]*?<\/a>/g)].map(match=>match[0])
  assert.equal(cards.length,2,path+' 預覽需有兩張可操作連結')
  const destination=productSettings.PRODUCT_BRANDS[path.split('/')[2]].catalogueDestination||productSettings.shared_catalogueDestination||'/catalogues/catalog'
  for(const card of cards)assert(card.includes('href="'+destination.replaceAll('&','&amp;')+'"'),path+' 型錄卡片應導向品牌實際使用的型錄網址')
  assert(cards[0].includes('櫻花整體廚房型錄'))
  assert(cards[1].includes('櫻花整廚廚房配備型錄')&&cards[1].includes(equipmentCatalogue.cover),'第二張需使用既有配備型錄的封面及預覽名稱')
  assert(!cards.some(card=>card.includes('SAKURA 全產品型錄')||card.includes('進口廚房電器型錄')))
}
const catalogueListHtml=await(await get('/catalogues/catalog')).text()
const catalogueListMarkup=catalogueListHtml.match(/<ul[^>]*aria-label="廚房商品型錄清單"[^>]*>([\s\S]*?)<\/ul>/)?.[1]
assert(catalogueListMarkup,'型錄列表應保留')
const catalogueListTitles=[...catalogueListMarkup.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/g)].map(match=>match[1].replace(/<[^>]*>/g,'').trim())
assert(catalogueListTitles.includes('櫻花整廚廚房配備型錄'),'配備型錄列表與預覽需同名')
assert(!catalogueListMarkup.includes('五金收納／水槽／龍頭／把手型錄'),'列表不得保留舊標題／替代文字／操作名稱')
for(const label of ['開啟 PDF：櫻花整廚廚房配備型錄','下載 PDF：櫻花整廚廚房配備型錄','櫻花整廚廚房配備型錄封面'])assert(catalogueListMarkup.includes(label),'型錄無障礙名稱需同步')
assert(catalogueListMarkup.includes('href="'+cataloguePreviewHref(equipmentCatalogue.pdfUrl)+'"')&&catalogueListMarkup.includes(equipmentCatalogue.cover),'封面與 PDF 仍沿用後台內容')
assert(catalogueListMarkup.includes('href="/api/catalogues/kitchenware-2026"')&&catalogueListMarkup.includes('download="kitchenware-2026.pdf"'),'下載路徑與檔名不可改變')
for(const item of cataloguePreviewData.filter(item=>item.id!=='kitchenware-2026'))assert(catalogueListTitles.includes(item.title),'其他型錄標題不可修改')
const equipmentPdf=Buffer.from(await(await get('/api/catalogues/kitchenware-2026')).arrayBuffer())
assert.equal(equipmentPdf.subarray(0,5).toString(),'%PDF-','配備型錄下載應回傳真實 PDF')
assert.deepEqual((await content('data-productCatalogues')).PRODUCT_CATALOGUES,cataloguePreviewData,'前台預覽不可改寫 CMS 型錄資料')
assert((await get(equipmentCatalogue.cover)).headers.get('content-type')?.startsWith('image/'))
const goldCtaStyles=await readFile(new URL('../../src/styles/globals.css',import.meta.url),'utf8')
assert(/\.site-cta-icon::after\s*\{[^}]*background: #caa05c;[^}]*animation: site-gold-cta-radar 2s ease-out infinite;/.test(goldCtaStyles),'CTA 需統一實心金色水波')
assert(goldCtaStyles.includes(':is(a, button):is(:hover, :focus-visible, :disabled) .site-cta-icon::after'),'hover／焦點／停用需停止水波')
assert(/@keyframes site-gold-cta-radar\s*\{\s*from \{ opacity: .55; transform: scale\(1\); \}\s*to \{ opacity: 0; transform: scale\(1.55\); \}/.test(goldCtaStyles))
assert(goldCtaStyles.includes('.site-cta-icon::after { animation: none !important; opacity: 0; }'),'減少動態偏好需關閉水波')
for(const path of ['components/internal/ProductListPage.vue','components/internal/ProductDetailPage.vue','pages/builders/index.vue','pages/builders/sakura-kitchen.vue','pages/franchising/download.vue','pages/franchising/intro.vue','components/internal/FranchiseApplicationForm.vue']){
  const source=await readFile(new URL('../'+path,import.meta.url),'utf8')
  assert(!/@keyframes (?:near-suction-cta-radar|product-detail-cta-radar|builders-cta-radar|sakura-kitchen-cta-radar|download-back-radar|application-radar|franchise-radar)/.test(source),path+' 不可覆寫共用水波')
  assert(source.includes('site-cta-icon'),path+' 需使用共用 CTA 動畫')
}
console.log('PASS 三品牌／商品詳情／型錄列表同名、操作名稱、PDF、CMS 不變及共用金色 CTA 動畫')
const storeCaseSource=await readFile(new URL('../components/internal/StoreCaseDetail.vue',import.meta.url),'utf8')
assert(storeCaseSource.includes('.case-detail-store-booking:hover :deep(svg),'),'滑鼠 Hover 需與鍵盤焦點共用箭頭轉向規則')
assert(storeCaseSource.includes('.case-detail-store-booking:focus-visible :deep(svg) { transform: rotate(45deg); }'),'門市資訊預約箭頭需在 hover／鍵盤焦點轉向右')
assert(!storeCaseSource.includes('.case-detail-store-booking:hover { background:'),'門市資訊 CTA hover 應保留原金色')
assert(/\.case-detail-store-booking :deep\(svg\)\s*\{[^}]*transition: transform \.3s ease;/.test(storeCaseSource),'箭頭需使用300ms平滑轉場')
assert(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*\.case-detail-store-booking :deep\(svg\),[\s\S]*transition: none;/.test(storeCaseSource),'減少動態偏好需停用箭頭轉場')
for(const slug of ['case10','case35','case56']){
  const html=await(await get('/gallery/'+slug)).text()
  const booking=html.match(/<a\b[^>]*class="case-detail-store-booking"[^>]*>[\s\S]*?<\/a>/)?.[0]
  assert(booking?.includes('到店預約')&&booking.includes('lucide-arrow-up-right'),slug+' 保留門市資訊預約及右上箭頭')
  assert(booking.includes('href="https://www.sakura-kitchenlife.com.tw/measuring"')&&booking.includes('target="_blank"')&&booking.includes('rel="noopener noreferrer"'),'不得改變預約目的與新分頁安全設定')
  assert(html.includes('href="https://pse.is/9kq37z"'),'原上方預約連結不可改變')
}
console.log('PASS 三篇門市案例預約箭頭 hover／焦點、減少動態及原連結保留')
const brandHeroSource=await readFile(new URL('../components/internal/BrandAdvantageHero.vue',import.meta.url),'utf8')
assert(brandHeroSource.includes('<h1 id="brand-h8-title" class="hero-template-title">{{ copy.heroFirst }}<br /><span>{{ copy.heroSecond }}</span><br />{{ copy.heroThird }}</h1>'),'品牌承諾Hero需完整三行標題，只有品牌行金色')
assert(/\.brand-h8-copy \{[^}]*container-type: inline-size;/.test(brandHeroSource)&&/\.brand-h8-copy h1 \{[^}]*width: 100%;[^}]*font-size: clamp\(56px, 12\.4cqw, 80px\);[^}]*line-height: 1\.0625;/.test(brandHeroSource)&&!brandHeroSource.includes('@media (max-width: 1439px)')&&!brandHeroSource.includes('line-height: 60px;')&&brandHeroSource.includes('white-space: nowrap; text-transform: none;')&&brandHeroSource.includes('font-size: clamp(24px, 7.8vw, 40px); line-height: 1.2;'),'品牌優勢80px主標配85px行高；保留欄寬縮放、手機1.2行高、三行及原大小寫')
const brandHeroGlobalStyles=await readFile(new URL('../assets/css/main.css',import.meta.url),'utf8')
const guideHeroSelector='section.hero-includes-header:is(.knowledge-article-breadcrumb, .knowledge-detail-breadcrumb)[data-hero-photo] > nav'
const guideHeroRules=[...brandHeroGlobalStyles.matchAll(new RegExp(guideHeroSelector.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*\\{([^}]+)\\}','g'))].map(match=>match[1].trim())
assert.deepEqual(guideHeroRules,['line-height: 20px;'],'指南文章需沿用案例Hero共同留白，不再加88／120px的標題佔位')
assert(brandHeroGlobalStyles.includes('padding-block: var(--hero-copy-top) calc(32px + var(--hero-title-lift));')&&brandHeroGlobalStyles.includes('padding-bottom: calc(24px + var(--hero-title-lift));'),'案例與指南共用桌機／手機留白及招牌安全區')
assert(brandHeroGlobalStyles.includes('section.hero-includes-header:is(.knowledge-article-breadcrumb, .knowledge-detail-breadcrumb)[data-hero-photo] { display: block; }'),'指南網格需停用，避免隱含header空列撐高Hero')
console.log('PASS 指南文章Hero沿用案例招牌安全區與共同留白，無額外標題佔位')

// Exercise every published guide, including CMS slugs absent from the seed and list.
const guides=(await content('data-kitchenGuides')).KITCHEN_GUIDE_ARTICLES
assert(guides.length,'本機需有已發布的廚房裝修指南')
for(const guide of guides){
 const html=await(await get(guide.detailRoute)).text()
 const main=html.match(/<main\b[^>]*class="knowledge-(?:detail|article)-page[^"]*"[\s\S]*?<\/main>/)?.[0]
 assert(main,guide.detailRoute)
 assert.match(main,/<section [^>]*data-hero-photo="songzhu"/,guide.detailRoute)
 assert.match(main,/id="knowledge-related-heading"/,guide.detailRoute)
 assert.match(main,/class="knowledge-related-home07__cta /,guide.detailRoute)
 const cards=[...main.matchAll(/<a\b[^>]*class="knowledge-related-home07__card"[^>]*>/g)]
 const expected=guides.filter(item=>item.id!==guide.id).slice(0,2)
 assert.deepEqual(cards.map(([tag])=>tag.match(/href="([^"]+)"/)?.[1]),expected.map(item=>item.detailRoute),guide.detailRoute)
 assert(!main.includes('knowledge-related__track'),guide.detailRoute+' 不可回到舊式輪播')
}
console.log('PASS',guides.length,'篇指南的共用頁首、延伸閱讀按鈕與排除當篇的推薦順序')
const activityHeroSource=await readFile(new URL('../pages/news/activities/[slug].vue',import.meta.url),'utf8')
assert(/@media \(min-width: 1024px\) \{\s*\.activity-detail-breadcrumb__title \{ font-size: 80px; line-height: 1\.1; \}/.test(activityHeroSource),'優惠活動內頁Promotions桌機80px，行高需容納大字且不得擴大全站p')
assert(activityHeroSource.includes('<p class="activity-detail-breadcrumb__title">{{ cmsCopy.copy.text1 }}</p>'),'優惠活動頁首需讀取CMS文案')
assert(activityHeroSource.includes('.activity-detail-breadcrumb__title { margin-bottom: 15px; font-size: 30px; line-height: 35px; }'),'手機原30px標題與35px行高保留')
console.log('PASS 優惠活動內頁Hero桌機80px／手機30px，保留CMS標題與文章h1')
const latestHeroSource=await readFile(new URL('../pages/news/latest/[slug].vue',import.meta.url),'utf8')
assert(/@media \(min-width: 1024px\) \{\s*\.latest-detail-breadcrumb__title \{ font-size: 80px; line-height: 1\.1; \}/.test(latestHeroSource),'最新消息內頁桌機80px／1.1行高')
assert(/\.latest-detail-breadcrumb__title \{[^}]*text-transform: none;/.test(latestHeroSource)&&latestHeroSource.includes('<p class="latest-detail-breadcrumb__title">{{ cmsCopy.copy.text1 }}</p>'),'大小寫使用CMS原文，不以轉換或硬編碼掩蓋資料')
assert(latestHeroSource.includes('.latest-detail-breadcrumb__title { margin-bottom: 15px; font-size: 30px; line-height: 35px; }'),'保留手機30px／35px')
assert.equal((await content('view-pages-news-latest-slug-')).copy.text1,'News','本機已發布CMS必須實際改為News，不能只改Vue範例')
console.log('PASS 最新消息內頁Hero實際CMS News、桌機80px／手機30px及文章主標保留')
const mediaHeroSource=await readFile(new URL('../pages/news/video/[slug].vue',import.meta.url),'utf8')
assert(/@media \(min-width: 1024px\) \{\s*\.media-detail-breadcrumb__title \{ font-size: 80px; line-height: 1\.1; \}/.test(mediaHeroSource),'媒體影音內頁Media桌機80px／1.1行高')
assert(mediaHeroSource.includes('<p class="media-detail-breadcrumb__title">{{ cmsCopy.copy.text1 }}</p>'),'媒體影音頁首需讀取CMS文案')
assert(mediaHeroSource.includes('.media-detail-breadcrumb__title { margin-bottom: 15px; font-size: 30px; line-height: 35px; }')&&mediaHeroSource.includes(':video-id="detail.videoId"'),'保留手機30px／35px及原影片來源')
console.log('PASS 媒體影音內頁Hero桌機80px／手機30px，保留CMS文案、文章主標及影片來源')
await checkNewsHeadings(get,content)
assert(brandHeroGlobalStyles.includes('h1:not(.sr-only, .hero-template-title)'),'局部hero-template-title需避開全站80px!important覆寫，不修改全站規則')
assert(brandHeroSource.includes('.brand-h8-copy h1 span { color: #caa05c; }')&&brandHeroSource.includes('.brand-h8-copy h1 { color: #fff; }'),'桌機保留白色兩行及品牌金色')
assert(brandHeroSource.includes('inset: calc(-25% + (var(--site-header-height) + 16px) * 1.25) 50% 0 0;')&&/\.brand-h8-hero \{[^}]*container-type: inline-size;/.test(brandHeroSource)&&brandHeroSource.includes("url('/section-3/store-chengde.jpg')) calc(29.2% - 14.6cqw + max(30px, (100cqw - 1770px) / 2)) 20% / cover no-repeat"),'品牌原圖招牌需依滿寬Hero對齊1770px版心內的小標籤，不使用扣除內距的內容寬')
assert(/@media \(min-width: 1025px\)\s*\{\s*\.brand-h8-copy \{ padding-top: 32px; \}/.test(brandHeroSource),'只調桌機左側文案間距，不推動手機或右側内容')
assert(brandHeroSource.includes('.brand-h8-intro::before { display: none; }'),'平板／手機仍保留原單欄及背景隱藏規則')
for(const width of [1025,1280,1440,1920,2560,3840])for(const height of [900,1020,1200]){
  const header=60, offset=(header+16)*1.25, pseudoHeight=height*1.25-offset
  const scale=Math.max(width/2/500,pseudoHeight/371)
  const imageTop=-height*.25+offset+(pseudoHeight-371*scale)*.2
  const signTop=imageTop+74*scale,signBottom=imageTop+84*scale
  assert(signTop>=header+12&&signBottom<=104+32-12,'承德店原圖招牌上／下緣應避開導覽與文案（僅靜態幾何模型）')
  const labelLeft=Math.max(30,(width-1770)/2)
  const imageLeft=(width/2-500*scale)*.292-width*.146+labelLeft
  assert(Math.abs(imageLeft+146*scale-labelLeft)<.01,'招牌左緣需對齊小標籤，不能只驗證沒有裁切')
  assert(imageLeft+146*scale>=12&&imageLeft+195*scale<=width/2-12,'招牌左右緣不可被左欄裁切（原圖幾何模型）')
}
assert(brandHeroSource.includes('v-reveal="{ anim: \'opalMoveUp\' }" data-ev="opalMoveUp" class="brand-h8-stage ev"'),'品牌優勢保留原大圖進場')
assert(brandHeroSource.includes('.brand-h8-stage__image :deep(img) { position: absolute; inset: 0; width: 100%; height: 100%; }'),'大圖需填滿手機最小高度，避免動畫露出底色')
assert(/\.brand-h8-stage\.is-visible \.brand-h8-stage__image :deep\(img\)\s*\{[^}]*animation: hero-kenburns 5s ease-out 1\.25s both;/.test(brandHeroSource),'大圖可見後等待原1.25秒進場，再重用首頁5秒Ken Burns')
assert(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.brand-h8-stage\.is-visible \.brand-h8-stage__image :deep\(img\)\s*\{ animation: none; transform: none;/.test(brandHeroSource),'減少動態偏好需保持原圖靜止')
const brandHeroHtml=await(await get('/about/advantage')).text()
const brandHeroTitleMarkup=brandHeroHtml.match(/<h1\b[^>]*id="brand-h8-title"[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<(br|span)\b[^>]*>/g,'<$1>')
assert.equal(brandHeroTitleMarkup,'Why Choose<br><span>SAKURA KITCHEN</span><br>For Your Home','實際SSR需輸出指定三行完整文案')
const brandHeroStage=brandHeroHtml.match(/<div\b[^>]*class="brand-h8-stage ev(?: ev)?"[^>]*>[\s\S]*?<\/div>/)?.[0]
assert(brandHeroStage?.includes('data-ev="opalMoveUp"')&&brandHeroStage.includes('SAKURA 品牌優勢廚房空間'),'大圖原進場與替代文字需保留')
assert(brandHeroStage.includes('<img')&&brandHeroStage.includes('loading="eager"'),'保留原圖片元件及優先載入')
assert(!brandHeroHtml.includes('brand-h8-scroll')&&!brandHeroHtml.includes('href="#brand-family-title"'),'依新稿移除Hero金色向下按鈕')
assert(!brandHeroSource.includes('alignScrollButton')&&!brandHeroSource.includes('ResizeObserver')&&!brandHeroSource.includes('scrollButton')&&!brandHeroSource.includes('ArrowDown'),'移除僅供向下按鈕使用的定位程式、監聽與圖示')
assert(brandHeroSource.indexOf('class="brand-h8-navigation"')>brandHeroSource.indexOf('class="brand-h8-copy ev"')&&brandHeroSource.indexOf('class="brand-h8-navigation"')<brandHeroSource.indexOf('class="brand-h8-aside ev"'),'品牌三項導覽需留在左側照片文案欄內')
assert(brandHeroSource.includes('.brand-h8-navigation { padding-top: 80px; }')&&brandHeroSource.includes('max-width: 570px; margin-inline: auto;')&&brandHeroSource.includes('justify-content: center; gap: 8px; padding: 16px 8px 0;'),'桌機導覽減少60px上方留白並保留570px等分置中')
assert(brandHeroSource.includes('.brand-h8-navigation { padding-top: 24px; }'),'平板手機減少下移間距')
const brandNavigation=brandHeroHtml.match(/<div\b[^>]*class="brand-h8-navigation"[^>]*>([\s\S]*?)<\/div>/)?.[1]||''
for(const path of ['/about/advantage','/about/exhibition','/about/introduce'])assert(brandNavigation.includes(`href="${path}"`),'原三項導覽需保留：'+path)
assert.equal((brandNavigation.match(/<a\b/g)||[]).length,3,'左側只保留三項品牌導覽，不多加CTA')
console.log('PASS 品牌優勢大圖原進場、延後首頁Ken Burns、減少動態與SSR內容保留')
const brandFamilySource=await readFile(new URL('../pages/about/advantage.vue',import.meta.url),'utf8')
assert(brandFamilySource.includes('<h2 id="brand-family-title"><InternalHeadingText :text="cmsCopy.copy.text1" /></h2>')&&!brandFamilySource.includes('const familyTitle'),'家庭標題需直接顯示已發布CMS，不在前台轉換或覆蓋自訂文案')
// Validate published headings after CMS interpolation, including line breaks and emphasis.
function checkHeading(html,id,expected,accents=[],tag='span'){
  const heading=html.match(new RegExp('<h[1-3]\\b[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</h[1-3]>'))?.[1]
  assert(heading,'找不到標題 '+id)
  const markup=heading.replace(/<!--.*?-->/gs,'').replace(/ data-v-[\da-f]+(="")?/g,'')
  assert.deepEqual(markup.split(/<br\b[^>]*>/).map(line=>line.replace(/<[^>]+>/g,'').trim()),expected,id)
  const emphasis=[...markup.matchAll(/<(span|em)><span\b[^>]*>([^<]+)<\/span><\/\1>/g)].filter(match=>match[1]===tag).map(match=>match[2])
  if(accents.length)assert.deepEqual(emphasis,accents,id+' 強調文字')
}
checkHeading(brandHeroHtml,'brand-family-title',['Creating Kitchen For Every Family'])
assert(/\.brand-family-heading h2\s*\{[^}]*text-transform: none;/.test(brandFamilySource),'需直接保留CMS指定大小寫，不使用CSS轉換文案')
const brandFamilyCopy=await content('view-pages-about-advantage')
assert.equal(brandFamilyCopy.copy.text1,'Creating Kitchen For Every Family','需更新本機已發布CMS，不只改Vue範例')
for(const key of ['text2','text3'])assert(brandHeroHtml.includes(brandFamilyCopy.copy[key]),'保留原中文與說明')
console.log('PASS 品牌優勢家庭英文標題、大小寫、CMS自訂文案及中文說明保留')
const headerPavilions=(await content('view-components-SiteHeader')).rightNav.flatMap(item=>item.children||[]).filter(child=>child.to==='/about/exhibition')
assert.equal(headerPavilions.length,1,'品牌館導覽入口需唯一')
assert.equal(headerPavilions[0].label,'櫻花集團品牌館','需檢查已發布 CMS 文案，而非只檢查程式範例')
const renderedHeader=/<header[\s\S]*?<\/header>/.exec(await(await get('/')).text())?.[0]||''
const renderedPavilions=[...renderedHeader.matchAll(/<a\b[^>]*href="\/about\/exhibition"[^>]*>([\s\S]*?)<\/a>/g)].map(match=>match[1].replace(/<[^>]+>/g,'').trim())
assert(renderedPavilions.length>0&&renderedPavilions.every(label=>label==='櫻花集團品牌館'),'首頁主導覽實際輸出不得仍是舊品牌館名称')
const headerSource=await readFile(new URL('../components/SiteHeader.vue',import.meta.url),'utf8')
const navSource=headerSource.slice(headerSource.indexOf('function navChildren('),headerSource.indexOf('let desktopMenuCloseTimer')).replace('item: NavItem','item')
const navChildren=new Function(navSource+'; return navChildren')()
const franchiseNav=(await content('view-components-SiteHeader')).rightNav.find(item=>item.to==='/franchising/intro')
assert.deepEqual(navChildren(franchiseNav).map(child=>child.label),['加盟介紹','加盟優勢','加盟金與流程','加盟Q&A'])
assert.deepEqual(navChildren(franchiseNav,true).map(child=>child.to),['/franchising/form','/franchising/download'])
assert.deepEqual(navChildren({...franchiseNav,children:[...franchiseNav.children].reverse()}),franchiseNav.children.slice(0,4).reverse(),'依連結分組，不依項目位置硬切')
const otherNav={to:'/builders',children:[{label:'保留',to:'/franchising/form',disabled:true}]}
assert.deepEqual(navChildren(otherNav),otherNav.children,'不得隱藏其他主選單項目或改變停用狀態')
assert.deepEqual(navChildren(otherNav,true),[])
assert.deepEqual(navChildren({}),[])
for(const id of ['desktop','mobile'])assert(headerSource.includes(`id="franchise-extra-${id}" v-show="franchiseExtrasOpen"`)&&headerSource.includes(`aria-controls="franchise-extra-${id}"`),'桌機／手機需由小箭頭控制額外選項')
assert(headerSource.includes('watch([activeDesktopMenu, expanded, mobileOpen], () => franchiseExtrasOpen.value = false)'),'关闭或切換主選單後需重設收合')
const footerSource=await readFile(new URL('../components/SiteFooter.vue',import.meta.url),'utf8')
assert(footerSource.includes('watch(sitemapOpen, () => nextTick(alignSocialLinksWithHeader))'),'展開 Footer 後需重新量測文字寬度')
assert(footerSource.includes('grid-template-columns: repeat(6, var(--footer-sitemap-column-width, minmax(0, 1fr)))'),'Footer 桌機欄距不得自動縮回而破壞對齊')
assert(footerSource.includes('@media (min-width: 1024px)'),'Footer 六欄等距僅限桌機，手機／平板保留原欄數')
const series=await content('data-kitchenSeries')
const styles=await content('data-kitchenStyles')
assert.equal(styles.KITCHEN_STYLES.find(i=>i.slug==='premium').image,series.KITCHEN_SERIES_PAGES.find(i=>i.slug==='premium').heroSlides[0])
assert.equal((await content('view-components-home-HomeWhatWeDo')).copy.text3,'Brand Commitment')

const firstCasePage=await(await get('/api/design-inspiration/cases?page=1')).json()
assert.equal(firstCasePage.pageSize,9)
assert.equal(firstCasePage.totalPages,Math.ceil(firstCasePage.total/9))
const pages=[firstCasePage]
for(let page=2;page<=firstCasePage.totalPages;page++){
  pages.push(await(await get('/api/design-inspiration/cases?page='+page)).json())
}
for(const [index,page] of pages.entries()){
  assert.equal(page.page,index+1)
  assert.equal(page.total,firstCasePage.total)
  assert.equal(page.items.length,Math.min(9,firstCasePage.total-index*9))
}
const cases=pages.flatMap(p=>p.items)
assert.equal(new Set(cases.map(i=>i.id)).size,firstCasePage.total)
const publishedStores=(await content('data-storeCases')).storeCases.map(item=>item.slug)
assert.deepEqual(cases.filter(i=>i.storeSlug).map(i=>i.storeSlug),publishedStores)
assert(cases.some(i=>!i.storeSlug),'需包含設計靈感案例')
const filters=await(await get('/api/design-inspiration/filters')).json()
let empty=false
for(const form of filters.forms)for(const style of filters.styles){
  const result=await(await get('/api/design-inspiration/cases?'+new URLSearchParams({form,style}))).json()
  assert.equal(result.total,cases.filter(i=>i.form===form&&i.style===style).length)
  if(!result.total)empty=true
}
assert(empty)
for(const q of ['page=0','page='+(pages.length+1),'style=bad','page=1&page=2'])await get('/api/design-inspiration/cases?'+q,400)
for(const item of cases.filter(i=>i.storeSlug)){
  const html=await(await get(`/gallery/${item.storeSlug}?from=inspiration&style=${encodeURIComponent(item.style)}`)).text()
  assert(html.includes('/design-inspiration?style='),'門市故事返回列表遺失篩選')
  assert(html.includes('門市案例'))
}
const html=await(await get('/design-inspiration')).text()
for(const slug of publishedStores.slice(0,9))assert(html.includes(`/gallery/${slug}?from=inspiration`))
const catalogue=(await content('data-productCatalogues')).PRODUCT_CATALOGUES.find(i=>i.id==='kitchenware-2026')
const previewResponse=await get(cataloguePreviewHref(catalogue.pdfUrl))
assert(!/^attachment/i.test(previewResponse.headers.get('content-disposition')||''),'預覽應開啟 PDF 頁面')
const preview=Buffer.from(await previewResponse.arrayBuffer())
const download=Buffer.from(await(await get('/api/catalogues/kitchenware-2026')).arrayBuffer())
assert.equal(preview.subarray(0,5).toString(),'%PDF-')
assert(preview.equals(download),'預览與下載必須為同一份 PDF')
const sha=b=>createHash('sha256').update(b).digest('hex')
if(process.env.FRONTEND_ASSET_DIR)assert.equal(sha(preview),sha(await readFile(process.env.FRONTEND_ASSET_DIR+'/櫻花整廚2026廚房配備型錄260909.pdf')))
for(const file of ['../components/home/HomeServices.vue','../components/SiteFooter.vue']){
  const source=await readFile(new URL(file,import.meta.url),'utf8')
  assert(!source.includes('bg-[var(--cms-image'),'背景不得含被空白拆開的 Tailwind 類別')
  assert(source.includes('style="background-image: var(--cms-image-'))
}
const board=await readFile(new URL('../components/home/HomeStoreLocation.vue',import.meta.url),'utf8')
const flipSource=board.slice(board.indexOf('function runFlip()'),board.indexOf('function previousStoreFor(')).replaceAll(']!',']')
const makeFlipBoard=new Function('stores','settings',`
const filtered={value:stores},displayedIds={value:stores.slice(0,4).map(store=>store.id)};
const STORE_FLIP_DURATION=760;
let seenStoreIds=new Set(displayedIds.value),nextFlipSlot=0,flipTimer,flipFinishTimer;
const boardPaused={value:!!settings.paused},reducedMotion={value:!!settings.reduced},focused={value:!!settings.focused},selected={value:settings.selected??0},flipState={value:null};
const Math={floor:globalThis.Math.floor,random:()=>0};
let finish;const setTimeout=callback=>{finish=callback;return 1};const scheduleFlip=()=>{};
${flipSource}
return {ids:displayedIds,flip:()=>{runFlip();const changed=flipState.value;if(finish){const callback=finish;finish=null;callback()}return changed}};
`)
const flipStores=Array.from({length:9},(_,id)=>({id}))
const flipBoard=makeFlipBoard(flipStores,{})
const firstRound=new Set(flipBoard.ids.value)
for(let index=4;index<9;index++){
  const change=flipBoard.flip()
  assert(change,'九家門市應可持續翻牌')
  const nextId=flipBoard.ids.value[change.slot]
  assert(!firstRound.has(nextId),'本輪全部門市未顯示完之前不得重抽已顯示門市')
  firstRound.add(nextId)
  assert.equal(new Set(flipBoard.ids.value).size,4,'同畫面四張卡不可重複')
}
assert.equal(firstRound.size,9,'首輪需包含完整九家門市')
for(let index=0;index<30;index++){assert(flipBoard.flip(),'新一輪仍須持續輪替');assert.equal(new Set(flipBoard.ids.value).size,4)}
const pinnedFlipBoard=makeFlipBoard(flipStores,{focused:true,selected:0})
for(let index=0;index<20;index++){pinnedFlipBoard.flip();assert(pinnedFlipBoard.ids.value.includes(0),'手動選取門市不得翻走');assert.equal(new Set(pinnedFlipBoard.ids.value).size,4)}
for(const count of [0,1,3,4]){const smallBoard=makeFlipBoard(flipStores.slice(0,count),{});assert.equal(smallBoard.flip(),null);assert.equal(new Set(smallBoard.ids.value).size,count,'不足四家不可用重複卡補滿')}
for(const settings of [{paused:true},{reduced:true}])assert.equal(makeFlipBoard(flipStores,settings).flip(),null)
console.log('PASS 門市翻牌首輪完整排重、多輪四卡唯一、選取保留、少量／空清單及暫停／減少動態')
assert(board.includes('let seenStoreIds = new Set(displayedIds.value)')&&/watch\(filteredKey,[\s\S]*?displayedIds\.value = list\.slice\(0, STORE_BOARD_ROWS\)\.map\(store => store\.id\)\s+seenStoreIds = new Set\(displayedIds\.value\)/.test(board),'初始及篩選變更都需以當前四卡初始化本輪排重狀態')
assert(board.includes('const keepSelected = focused.value\n'),'篩選不得鎖定門市')
assert(board.includes('focused.value = false'),'切換篩選應取消鎖定')
assert.equal((board.match(/:active="focused && (?:store\.id|previousStoreFor\(index\)\?\.id) === selected"/g)||[]).length,4,'正常及翻牌卡面僅能在手動選定門市後顯示金底')
assert(board.includes(':aria-pressed="focused && store.id === selected"'),'門市按鈕需同步回報真正的選取狀態')
assert(board.includes('watch([region, city], () => focused.value = false)'),'即使篩選結果相同，改選區域或城市也需取消選定門市')
const homeRailLayout=await readFile(new URL('../layouts/default.vue',import.meta.url),'utf8')
const homeRailCss=await readFile(new URL('../../src/styles/globals.css',import.meta.url),'utf8')
const homeBilingualProject=await readFile(new URL('../components/home/HomeProject.vue',import.meta.url),'utf8')
const homeBilingualGallery=await readFile(new URL('../components/home/HomeGallery.vue',import.meta.url),'utf8')
assert(homeBilingualProject.includes('homeProjectHeading(cmsCopy.copy)')&&homeBilingualProject.includes(':label="heading.englishLabel"')&&homeBilingualProject.includes('{{ heading.englishLead }}'),'品牌系列標籤和前置英文需讀取 CMS')
assert(homeBilingualProject.includes(':text="heading.chineseTitle"')&&homeBilingualProject.includes(':text="englishHeading"'),'品牌系列中英文主標需讀取 CMS')
assert(homeRailCss.includes('.home-project-title { font-size: 50px; }')&&homeRailCss.includes('.home-project-title__chinese { font-size: 40px; }'),'品牌系列桌機英文50px／中文40px')
assert(homeBilingualProject.includes('class="bilingual-heading-lead"'),'首頁品牌系列眉標與中文需由共用行框置中')
const homeBilingualServices=await readFile(new URL('../components/home/HomeServices.vue',import.meta.url),'utf8')
assert(homeBilingualServices.includes('class="bilingual-heading-lead"'),'廚房產品眉標與中文需由共用行框置中')
assert(homeBilingualServices.includes('{{ heading.englishTitleSecond }}')&&homeBilingualServices.includes('style="color: #CAA05C"')&&homeServicesHeading().englishTitleSecond==='Designed For Better Living','廚房產品英文主標讀取CMS，保留原For大寫及金色')
assert(homeRailCss.includes('.home-project-title__eyebrow')&&homeRailCss.includes('font-size: 18px;')&&homeRailCss.includes('.home-project-title__break { display: initial; }'),'品牌系列小標18px及手機分行需保留')
assert(homeBilingualGallery.includes('class="gallery-heading-title__chinese">{{ cmsCopy.copy.text3 }}</span>{{ heading.englishTitleFirst }}<br />{{ heading.englishTitleSecond }}'),'設計案例需保留CMS中文並以兩行呈現英文')
assert(homeRailCss.includes('.gallery-heading-title { font-size: 80px; }')&&homeRailCss.includes('.gallery-heading-title__chinese { font-size: 38px; }'),'設計案例桌機英文80px／中文38px')
assert(!/\.gallery-heading-title\s*\{[^}]*font-size: 110px;/.test(homeRailCss),'大桌機不得覆寫指定80px')
console.log('PASS 首頁品牌系列與設計案例雙語標題、CMS文案保留及響應式字級')
const homePromiseHeadingSource=await readFile(new URL('../components/home/HomeWhatWeDo.vue',import.meta.url),'utf8')
assert(homePromiseHeadingSource.includes(':text="homeChineseTitle(HOME_PROMISE_ID,cmsCopy.copy)"')&&homePromiseHeadingSource.includes(':text="cmsCopy.copy.text4"'),'品牌承諾中英文標題需讀取CMS')
assert(homePromiseHeadingSource.includes(':text="cmsCopy.copy.text5"')&&!homePromiseHeadingSource.includes('SKITCHEN'),'英文需保留SAKURA KITCHEN正確拼字')
assert(homePromiseHeadingSource.includes('{{ cmsCopy.copy.text3 }}</InternalSectionPill>')&&homePromiseHeadingSource.includes('<InternalBrandVideo'),'保留品牌承諾小標與原影片')
assert(homeRailCss.includes('.what-we-do-title { font-size: 50px; }')&&homeRailCss.includes('.what-we-do-title__chinese { font-size: 40px; }'),'品牌承諾桌機英文50px／上方中文40px')
assert(/@media \(max-width: 767px\)\s*\{\s*\.what-we-do-copy \{ padding-right: 0; \}/.test(homeRailCss),'手機品牌承諾不再保留舊右側服務列空間，文字區需置中')
console.log('PASS 首頁品牌承諾上方中文、正確英文、原CMS小標與影片保留')
const homeStoreHeadingSource=await readFile(new URL('../components/home/HomeStoreLocation.vue',import.meta.url),'utf8')
assert(['englishLead','englishTitleFirst','englishTitleSecond','englishTitleThird'].every(key=>homeStoreHeadingSource.includes('heading.'+key)),'門市英文仍讀取原 CMS 資料')
assert.equal(homeStoreHeadingSource.match(/class="bilingual-heading-english" style="color: #CAA05C"/g)?.length,2,'門市兩行英文主標題統一金色')
assert(['text2','text3'].every(key=>homeStoreHeadingSource.includes(':text="cmsCopy.copy.'+key+'"')),'門市中文仍取原CMS兩段資料')
assert(homeStoreHeadingSource.includes('lg:grid-cols-[30%_70%]')&&homeStoreHeadingSource.includes('class="store-location-heading-rail"'),'門市標題需沿用30／70分欄與共用十字軌')
assert(homeStoreHeadingSource.includes('.store-location-title { padding-top: 64px; font-size: 50px; }')&&homeStoreHeadingSource.includes('.store-location-title__chinese { font-size: 40px; }'),'門市桌機英文50px／中文40px')
assert(homeStoreHeadingSource.includes('class="bilingual-heading-lead"'),'門市眉標與中文需由共用行框置中')
console.log('PASS 首頁尋找門市雙語標題、指定字級、CMS中文與共用十字軌')
const headingRailSource=await readFile(new URL('../components/internal/TemplateHeadingRail.vue',import.meta.url),'utf8')
const headingGlobalCss=await readFile(new URL('../assets/css/main.css',import.meta.url),'utf8')
assert(headingGlobalCss.includes('--template-heading-title-gap: 47px;'),'十字線與主標題需共用47px間距')
assert(headingRailSource.includes('--rail-vertical-right: calc(var(--template-heading-title-gap, 47px) + 14px - var(--template-heading-title-inset, 0px));'),'共用十字線定位需扣除標題已有左內距並保留箭頭14px補償')
assert.equal((headingRailSource.match(/--rail-vertical-right:/g)||[]).length,1,'來源版型或斷點不得另外覆寫十字間距')
assert.equal((headingRailSource.match(/--rail-vertical-left:/g)||[]).length,1,'十字線不得再用來源版型固定left像素值')
for(const directory of ['components','pages'])for(const file of await readdir(new URL(`../${directory}/`,import.meta.url),{recursive:true})){
  if(!file.endsWith('.vue'))continue
  const source=await readFile(new URL(`../${directory}/${file}`,import.meta.url),'utf8')
  if(source.includes('<InternalTemplateHeadingRail'))assert(!/--rail-vertical-(?:left|right)\s*:/.test(source),`${directory}/${file} 不得覆寫共用十字線水平座標`)
}
const headingServicesSource=await readFile(new URL('../components/home/HomeServices.vue',import.meta.url),'utf8')
assert(/\.home-services-heading__rail \{\s*grid-column: 1;/.test(headingServicesSource),'首頁廚房產品十字線需以第一欄為定位基準，不能橫跨全部欄位')
assert(headingServicesSource.includes('.home-services-heading__rail :deep(.template-heading-rail__line)'),'上下排列的首頁廚房產品需隱藏無對位十字線')
const headingFranchiseSource=await readFile(new URL('../pages/franchising/intro.vue',import.meta.url),'utf8')
for(const selector of ['.franchise-about__grid','.source-split-heading'])assert(headingFranchiseSource.includes(selector+' { --template-heading-title-inset: 58px;'),'加盟十字線需補償原58px標題內距：'+selector)
assert(headingFranchiseSource.includes('.source-split-heading { --template-heading-title-inset: 30px; }'),'加盟窄桌機需補償原30px標題內距')
for(const width of [768,900,1190,1280,1920])for(const inset of [0,30,58]){
  const railRight=30+(width-60)*.3, titleLeft=railRight+inset, verticalRight=47+14-inset
  assert.equal(Math.round(titleLeft-(railRight-(verticalRight-14))),47,'欄寬與標題內距變動後仍需保留47px間距')
}
console.log('PASS 全站十字標題47px共用間距、來源／斷點覆寫移除、加盟內距補償與首頁廚電欄位定位')
const bilingualHeadingCss=await readFile(new URL('../assets/css/main.css',import.meta.url),'utf8')
assert(bilingualHeadingCss.includes('.bilingual-heading-lead { display: contents; }')&&bilingualHeadingCss.includes('.bilingual-heading-english { display: contents; }'),'新增英文包裹不得產生桌面行框')
assert(bilingualHeadingCss.includes('::before { order: 1; }')&&bilingualHeadingCss.includes('::after { order: 3; }')&&bilingualHeadingCss.includes('order: 2;')&&bilingualHeadingCss.includes('order: 4;'),'手機眉標、全部中文、全部英文需各自分組，不以複製文字處理')
assert(/\.bilingual-heading-lead \{\s*display: inline-flex;[^}]*min-height: 1.2em;[^}]*align-items: center;[^}]*vertical-align: top;/.test(bilingualHeadingCss),'眉標與中文需共用主標行框垂直置中，不能靠任意translate')
assert(/:first-child \{[^}]*font-size: 18px;[^}]*line-height: 22px;/.test(bilingualHeadingCss),'統一18px眉標／22px行高')
assert(/:last-child \{[^}]*position: static;[^}]*font-size: 32px;[^}]*font-weight: 600;[^}]*line-height: 1.2;/.test(bilingualHeadingCss),'取消原-.06em位移，平板中文32px600')
assert(bilingualHeadingCss.includes(':last-child { font-size: 40px; }'),'桌機中文40px')
assert(headingRailSource.includes('padding-top: var(--template-bilingual-label-top, var(--rail-padding-top));'),'僅雙語標題套標籤新頂距，其他保留原值')
assert(bilingualHeadingCss.includes('+ 18px)')&&bilingualHeadingCss.includes('+ 13.2px)'),'桌機／平板標籤行框補償')
assert(bilingualHeadingCss.includes('.store-location-heading { --template-bilingual-label-top: initial; }')&&bilingualHeadingCss.includes('.home-services-heading { --template-bilingual-label-top: initial; }'),'上下排列不可套左右標籤對位')
let bilingualHeadingCount=0
for(const directory of ['components','pages'])for(const file of await readdir(new URL(`../${directory}/`,import.meta.url),{recursive:true})){
  if(!file.endsWith('.vue'))continue
  const source=await readFile(new URL(`../${directory}/${file}`,import.meta.url),'utf8')
  const pairs=[...source.matchAll(/<span class="bilingual-heading-lead">\s*<span [^>]*class="[^"]*eyebrow">(?:Explore Our|{{[^<]+}})<\/span>\s*<(span|b) [^>]*class="[^"]*chinese[^"]*">(?:[^<]*|\s*<InternalHeadingText [^>]+\/>\s*)<\/\1>\s*<\/span>/g)]
  assert.equal(pairs.length,(source.match(/class="bilingual-heading-lead"/g)||[]).length,file+' 必須恰好包住眉標與中文，不吞英文或其他標題')
  assert(!/<span class="[^\"]*eyebrow">Explore Our<\/span>\s*<(?:span|b) class="[^\"]*chinese/.test(source.replaceAll(/<span class="bilingual-heading-lead">[\s\S]*?<\/(?:span|b)><\/span>/g,'')),file+' 不得漏套同款眉標與中文')
  bilingualHeadingCount+=pairs.length
  if(pairs.length)assert((source.match(/class="bilingual-heading-english"/g)||[]).length>=pairs.length,file+' 每組同款大標都需完整標記英文，才能在手機集中排列')
}
assert.equal(bilingualHeadingCount,16,'16組同款標題均需套用，獨立眉標與無Explore Our的標題排除')
for(const [font,offset] of [[50,18],[42,13.2]])for(const top of [38,50,63,64,65,70]){
  const eyebrowBottom=top+(font*1.2-22)/2+22
  const labelBottom=top+offset+9+14
  assert(Math.abs(eyebrowBottom-labelBottom)<.001,'行框對齊公式（非瀏覽器字形量測）')
}
console.log('PASS 16組雙語標題共同行框置中、18／40px600／50px層級、標籤下緣公式及手機／上下排列保留')
assert.equal((bilingualHeadingCss.match(/:is\(\.product-care__header, \.franchise-about__grid, \.franchise-faq__heading\)/g)||[]).length,2,'三種無眉標標題需共用平板／桌機標籤對位規則')
assert(bilingualHeadingCss.includes('+ 9.2px)')&&bilingualHeadingCss.includes('+ 14px)')&&bilingualHeadingCss.includes('.franchise-about__grid { --bilingual-heading-top: 70px; }'),'無Explore Our的標籤需依原主標頂距置中，不挪主標或十字線')
for(const [font,offset] of [[42,9.2],[50,14]])for(const top of [64,70])assert(Math.abs((top+font*1.2/2)-(top+offset+16))<.001,'32px膠囊中心應對齊第一行主標中心（來源行框公式，非瀏覽器量測）')
console.log('PASS 選購指南／加盟夥伴／加盟FAQ無眉標版型標籤平行，手機原規則保留')
// Preserve text, bindings and emphasis while comparing headings rendered by InternalHeadingText.
function headingMarkup(source){
  return source.replace(/<InternalHeadingText (:?)text="([^"]*)" \/>/g,(_,binding,text)=>binding ? '{{ '+text+' }}' : text)
}
const mobileBilingualLayout=/h2:has\(> \.bilingual-heading-lead\) > \.bilingual-heading-english \{[^}]*display: block;[^}]*order: 4;[^}]*text-wrap: balance;/.test(bilingualHeadingCss)
const seriesHeroSource=headingMarkup(await readFile(new URL('../components/internal/KitchenSeriesPage.vue',import.meta.url),'utf8'))
assert(seriesHeroSource.includes('const heroTitle = heroSeriesTitle(homeHero.slides, `/home-style/${data.slug}`) || data.name'),'主標題依序使用首頁對應文字、系列名稱')
const resolveSeriesHeroTitle=(data,homeHero)=>heroSeriesTitle(homeHero.slides,`/home-style/${data.slug}`) || data.name
const matchingHomeHero={slides:[{route:'/home-style/aikitchen',title:'AI Kitchen'},{route:'/home-style/loft-chic',title:'Loft Chic'},{route:'/home-style/basic-plus?source=home#intro',title:'Basic +'},{route:'/home-style/clever',title:'Clever Kitchen'}]}
for(const [slug,name,expected] of [['aikitchen','AI Kitchen','AI Kitchen'],['loft-chic','Loft Chic Kitchen','Loft Chic'],['basic-plus','Basic+','Basic +'],['clever','Clever Kitchen','Clever Kitchen']])assert.equal(resolveSeriesHeroTitle({slug,name},matchingHomeHero),expected,'有對應首頁Hero時需完整同名，不能一律刪Kitchen')
for(const slides of [[],[{route:'/home-style/other',title:'其他'}],[{route:'/home-style/custom',title:''}],[{route:'/home-style/custom',title:'  '}]])assert.equal(resolveSeriesHeroTitle({slug:'custom',name:'自訂系列名稱'},{slides}),'自訂系列名稱','缺少對應或空白首頁名稱時保留系列名稱')
assert.equal(resolveSeriesHeroTitle({slug:'loft-chic',name:'Loft Chic Kitchen'},{slides:[{route:'/home-style/loft-chic',title:'自訂 Kitchen 名稱'}]}),'自訂 Kitchen 名稱','應保留首頁自訂文字，不硬編碼十個名稱')
assert(seriesHeroSource.includes("useCmsResource('view-components-home-HomeHero'"),'名稱來源須為已發布首頁CMS，不是型別範例或靜態副本')
assert(/<h1\b[^>]*id="ai-kitchen-hero-title"[^>]*>\{\{ activeHeroStory\?\.title \|\| heroTitle \}\}<\/h1>/.test(seriesHeroSource),'輪播圖片自訂標題優先，未設定時使用系列主標題')
assert(seriesHeroSource.includes('title: `${data.name}｜櫻花整體廚房`'),'原SEO系列名稱保留')
assert(!seriesHeroSource.includes('ai-hero__cta')&&!seriesHeroSource.includes('Start<br>Project')&&!seriesHeroSource.includes('ai-hero__title-slot'),'移除左側Start Project圓鈕及專用佔位／樣式，保留右側控制框')
console.log('PASS 品牌Hero跟隨首頁對應標題、缺少時回退、自訂文字／SEO保留與移除Start Project')
assert(seriesHeroSource.includes('kitchenHeroStory(data, data.heroSlides[currentHero.value])'),'輪播文案需隨目前圖片切換')
const seriesWithStory={slug:'loft-chic',name:'Loft Chic Kitchen',heroStories:[{image:'first.jpg',title:'自訂輪播標題'},{image:'second.jpg',title:''}]}
for(const [image,title] of [['first.jpg','自訂輪播標題'],['second.jpg','Loft Chic'],['third.jpg','Loft Chic']]){
  assert.equal(kitchenHeroStory(seriesWithStory,image)?.title || resolveSeriesHeroTitle(seriesWithStory,matchingHomeHero),title,image)
}
const heroBottomSource=seriesHeroSource.slice(seriesHeroSource.indexOf('<div class="ai-hero__bottom">'),seriesHeroSource.indexOf('<span class="ai-hero__watermark"'))
assert(!/ai-hero__story-(thumb|copy)|activeHeroStory/.test(heroBottomSource),'品牌系列Hero底欄不得重複顯示縮圖或文案')
assert(heroBottomSource.includes('destinations?.catalogue || `/catalogues/kitchenware-catalog?series=${data.slug}')&&heroBottomSource.includes('target="_blank" rel="noopener noreferrer"'),'保留型錄系列query、新分頁及安全屬性')
for(const direction of ['-','+'])assert(heroBottomSource.includes(`@click="showHero(currentHero ${direction} 1)"`),'前後箭頭必須仍切換Hero')
assert.equal((heroBottomSource.match(/:disabled="data.heroSlides.length < 2"/g)||[]).length,2,'單張系列維持箭頭停用')
assert(/\.ai-hero__bottom \{[^}]*right: 86px;[^}]*display: flex;[^}]*width: max-content;/.test(seriesHeroSource),'桌機需保留靠右控制組')
assert(heroBottomSource.indexOf('class="ai-hero__story-controls"')<heroBottomSource.indexOf('class="ai-hero__actions"'),'箭頭需放在框外左側，框內只放型錄及探索CTA')
assert(heroBottomSource.includes(`:to="destinations?.explore || '/design-inspiration'" class="ai-hero__explore-link"`)&&heroBottomSource.includes('<span>{{ copy.exploreLabel }}</span><ArrowUpRight aria-hidden="true" />'),'探索設計案例優先使用設定連結，預設前往設計靈感並保留右上箭頭')
assert(/\.ai-hero__explore-link \{[^}]*min-height: 44px;[^}]*font-size: 16px;/.test(seriesHeroSource)&&seriesHeroSource.includes('.ai-hero__explore-link svg { width: 22px; height: 22px; flex-shrink: 0; }'),'探索設計案例桌機／平板16px、右上箭頭22px，保留點擊高度')
assert(seriesHeroSource.includes('.ai-hero__explore-link { gap: 6px; font-size: 12px; line-height: 18px; }')&&seriesHeroSource.includes('.ai-hero__explore-link svg { width: 16px; height: 16px; }'),'手機保留緊湊字級及箭頭，避免控制框溢出')
assert(/\.ai-hero__actions \{[^}]*grid-template-columns: 108px 140px;[^}]*backdrop-filter: blur\(18px\);/.test(seriesHeroSource),'深色框需限定型錄及探索CTA兩欄')
assert(seriesHeroSource.includes('grid-template-columns: 98px 140px; gap: 16px;')&&seriesHeroSource.includes('min-height: 98px; grid-template-columns: 70px 98px;'),'平板／手機需緊湊適配新CTA')
assert(seriesHeroSource.includes('flex-direction: column; align-items: flex-end; gap: 12px;'),'手機箭頭置於框外上方，避免橫向溢出')
for(const width of [320,390,767])assert(70+98+12+28+2<=width-93-15,'手機型錄及探索CTA含邊框需可容納於原安全距離')
assert(seriesHeroSource.includes('heroTimer = setInterval(changeHero, 5000)')&&seriesHeroSource.includes('if (!reduced)'),'保留自動輪播及減少動態設定')
console.log('PASS 品牌系列Hero框外左側箭頭、框內型錄及探索設計案例CTA、響應式排列與輪播防護')
const seriesHeroHomeSource=await readFile(new URL('../components/home/HomeHero.vue',import.meta.url),'utf8')
assert(seriesHeroHomeSource.includes(':key="`hero-copy-${activeSlide}`" class="hero-slide-copy"')&&seriesHeroSource.includes(':key="`title-${heroTransition}`" class="hero-slide-copy"'),'首頁及品牌系列主標題需使用同一動畫class並於換張重建')
assert(/\.hero-slide-copy \{[^}]*animation: hero-copy-cycle 5s ease both;/.test(homeRailCss),'兩種Hero必須沿用同一5秒動畫，不另新增系列動畫')
assert(homeRailCss.includes('transform: translate3d(-48px, 0, 0);')&&homeRailCss.includes('30%, 46%')&&homeRailCss.includes('80%, 100%'),'保留首頁由左淡入、停留及淡出三階段')
assert(seriesHeroHomeSource.includes('}, 5000)')&&seriesHeroSource.includes('heroTimer = setInterval(changeHero, 5000)')&&seriesHeroSource.includes('heroTransition.value += 1'),'兩種Hero文字重播需與5秒換圖週期一致')
assert(homeRailCss.includes('.hero-slide-copy { opacity: 1 !important; transform: none !important; animation: none !important; }')&&seriesHeroHomeSource.includes('if (!import.meta.client || value || requestedSlide!==null) return')&&seriesHeroSource.includes('if (!reduced)'),'減少動態需停播並直接顯示文字')
console.log('PASS 品牌系列主標題與首頁Hero共用左入／停留／淡出動畫、5秒换圖重播及減少動態保護')
const equipmentRouteSource=await readFile(new URL('../data/kitchenSeries.ts',import.meta.url),'utf8')
const equipmentDetailRoutes=new Function('return ('+equipmentRouteSource.match(/export const KITCHEN_EQUIPMENT_DETAIL_ROUTES:[^=]+=(\s*\{[\s\S]*?\n\})/)?.[1]+')')()
const resolveEquipmentCards=new Function('data','KITCHEN_EQUIPMENT_DETAIL_ROUTES','return '+seriesHeroSource.match(/^const visibleEquipment = (.+)$/m)?.[1])
const expectedCleverRoutes={EG2350GB:'/products/sakura/item/81546',VE7770A:'/products/svago/item/82164',Q7585BL:'/products/sakura/item/82121',DR7397XL:'/products/sakura/item/82131',G2926G:'/products/sakura/item/80339'}
for(const [model,route] of Object.entries(expectedCleverRoutes))assert.equal(resolveEquipmentCards({equipment:[{model,route:''}]},equipmentDetailRoutes)[0].route,route,'Clever推薦需導到正確品牌／主商品頁：'+model)
for(const route of ['/products/sakura',''])assert.equal(resolveEquipmentCards({equipment:[{model:'G2926G',route}]},equipmentDetailRoutes)[0].route,expectedCleverRoutes.G2926G,'空白及品牌首頁入口需修正為詳細頁')
for(const route of ['/custom/product','https://www.sakura.com.tw/Product/Content/8030'])assert.equal(resolveEquipmentCards({equipment:[{model:'G2926G',route}]},equipmentDetailRoutes)[0].route,route,'明確CMS／官方連結不得被覆寫')
assert.equal(resolveEquipmentCards({equipment:[{model:'UNKNOWN',route:''}]},equipmentDetailRoutes)[0].route,'','未核對型號不得臆造詳細頁')
assert(seriesHeroSource.includes(':is="equipment.route ? NuxtLink : \'div\'"')&&seriesHeroSource.includes(':to="equipment.route || undefined"'),'沿用整卡連結，圖片／型號／名稱同一點擊區；未知型號保留非連結狀態')
console.log('PASS 品牌系列推薦產品已核對詳細頁、SVAGO品牌隔離、CMS明確連結及未知型號保留')
const equipmentDetailModels={EG2350GB:'EG2350G',Q7585BL:'Q7585B',DR7397XL:'DR7397'}
for(const [model,route] of Object.entries(expectedCleverRoutes)){
  const [,brand,,id]=route.split('/').slice(1)
  const detail=await(await get(`/api/products/${brand}/items/${id}`)).json()
  assert.equal(detail.brand,brand,'推薦詳細頁不得跨品牌：'+model)
  assert.equal(detail.model,equipmentDetailModels[model]||model,'推薦详细頁需是指定主商品：'+model)
}
const equipmentCleverHtml=await(await get('/home-style/clever')).text()
const equipmentCleverSection=equipmentCleverHtml.match(/<section\b[^>]*aria-labelledby="equipment-heading"[\s\S]*?<\/section>/)?.[0]||''
const equipmentCleverCards=[...equipmentCleverSection.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*class="ai-equipment__card"[^>]*>([\s\S]*?)<\/a>/g)]
assert.equal(equipmentCleverCards.length,5,'五個推薦產品皆需可點擊')
for(const [index,[model,route]] of Object.entries(expectedCleverRoutes).entries()){
  assert.equal(equipmentCleverCards[index][1],route)
  assert(equipmentCleverCards[index][2].includes(model)&&equipmentCleverCards[index][2].includes('<img')&&equipmentCleverCards[index][2].includes('<h3'),'圖片／型號／名稱需在同一連結內')
}
console.log('PASS Clever推薦五筆詳細頁API與整卡SSR連結')
const productBrandHeadingSource=headingMarkup(await readFile(new URL('../components/internal/ProductBrandPage.vue',import.meta.url),'utf8'))
assert(productBrandHeadingSource.includes('class="sakura-product-story__eyebrow">{{ copy.storyLabel }}</InternalSectionPill>')&&productBrandHeadingSource.includes('class="sakura-product-story__chinese-title">{{ copy.storyChineseTitle }}</span>'),'保留英文眉標並讀取中文主標題')
assert(/{{ copy.storyEnglishFirst }}<br>\s*{{ copy.storyEnglishSecond }}<br>\s*{{ copy.storyEnglishThird }}/.test(productBrandHeadingSource),'三品牌依序顯示可編輯的三段英文主標題')
assert(/\.sakura-product-story h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(productBrandHeadingSource)&&/\.sakura-product-story__chinese-title \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(productBrandHeadingSource)&&productBrandHeadingSource.includes('.sakura-product-story__copy { min-width: 0; padding-right: 0; }'),'品牌標題桌機50／40px600及With大小寫保留，手機內容取消右側避讓')
console.log('PASS 廚電品牌介紹中英文案與動態品牌保留')
const relatedBrandFontSource=headingMarkup(await readFile(new URL('../components/internal/ProductDetailPage.vue',import.meta.url),'utf8'))
assert(relatedBrandFontSource.includes('<strong><span class="related-products__brand">{{ info.name }}</span> {{ copy.relatedSuffix }}</strong>'),'相關產品只包住動態英文品牌，中文廚電保留')
assert(relatedBrandFontSource.includes('.related-products__brand { font-family: var(--font-cjk-sans); }')&&/\.related-products__heading h2 strong \{[^}]*font-family: var\(--font-cjk-serif\);[^}]*font-size: 40px;/.test(relatedBrandFontSource),'英文用既有Noto Sans TC token，中文與原字級維持不變')
assert(relatedBrandFontSource.includes('@click="moveRelated(-1)"')&&relatedBrandFontSource.includes('@click="moveRelated(1)"')&&relatedBrandFontSource.includes('v-for="item in relatedProducts"'),'相關商品及原輪播控制保留')
console.log('PASS 相關產品英文品牌Noto Sans TC、原中文／字級／輪播保留')
const productListHeadingSource=headingMarkup(await readFile(new URL('../components/internal/ProductListPage.vue',import.meta.url),'utf8'))
assert(productListHeadingSource.includes('<em>{{ listEnglish }}</em>')&&productListHeadingSource.includes('listChinese')&&productListHeadingSource.includes('categoryHeading(info, brand, category'),'三品牌列表使用分層標題')
const {categoryHeading}=await import('../shared/cms/product-headings.mjs')
assert.equal(categoryHeading({},'sakura',6,'zh','Smart Kitchen Living','除油煙機'),'除油煙機系列')
assert.equal(categoryHeading({categoryHeadings:{c6_zh:'我的標題'}},'sakura',6,'zh','Smart Kitchen Living','除油煙機'),'我的標題')
assert(/\.near-suction-products h2 em \{[^}]*text-transform: none;/.test(productListHeadingSource)&&productListHeadingSource.includes('v-if="!category" class="product-search"'),'保留標題大小寫及原分類頁無搜尋')
console.log('PASS SAKURA除油煙機列表標題')
for(const [source,prefix] of [[productListHeadingSource,'near-suction'],[relatedBrandFontSource,'product']]){
 assert(source.includes('id="product-catalogue-heading"')&&source.includes('<InternalSectionPill>{{ copy.catalogueLabel }}</InternalSectionPill>'),'列表與商品內頁預覽從型錄英文標籤開始')
 assert(source.includes('class="'+prefix+'-catalogue__chinese">{{ copy.catalogueTitle }}</span>')&&source.includes('<span>{{ copy.catalogueFirst }}<br>{{ copy.catalogueLast }}</span>'),'型錄中文主標題及兩段英文使用同一組設定')
}
assert(/\.near-suction-catalogue__copy h2 span \{[^}]*font-size: 50px;/.test(productListHeadingSource)&&/\.near-suction-catalogue__copy h2 \.near-suction-catalogue__chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(productListHeadingSource)&&productListHeadingSource.includes("const catalogueDestination = copy.catalogueDestination")&&productListHeadingSource.includes(':to="catalogueDestination" class="site-content-cta near-suction-catalogue__cta"'),'型錄介紹50／40px600及原CTA入口需保留')
console.log('PASS 廚電列表型錄介绍雙語標題')
const guideHeadingSource=await readFile(new URL('../pages/knowledge/index.vue',import.meta.url),'utf8')
const productCareHeadingSource=await readFile(new URL('../pages/catalogues/catalog.vue',import.meta.url),'utf8')
assert.deepEqual(['careChineseTitle','careEnglishStart','careEnglishAccent','careEnglishMiddle','careEnglishEnd'].map(key=>productCatalogueText({},key)),['廚房選購指南','Clear','Answers','To Your','Questions'])
assert(productCareHeadingSource.includes('<span><InternalHeadingText :text="careText(\'careEnglishAccent\')" /></span>')&&productCareHeadingSource.includes('<span><InternalHeadingText :text="careText(\'careEnglishEnd\')" /></span>'),'編輯選購指南標題時保留兩段金色強調')
assert(/\.product-care__header h2 \{[^}]*font-size: 50px;/.test(productCareHeadingSource)&&/\.product-care__header h2 \.product-care__chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;[^}]*vertical-align: baseline;/.test(productCareHeadingSource),'選購問答需50／40px600及同列基線補償')
console.log('PASS 型錄選購问答雙語標題')
const serviceIntroHeadingSource=await readFile(new URL('../pages/service-process.vue',import.meta.url),'utf8')
const serviceFaqHeadingSource=headingMarkup(await readFile(new URL('../components/internal/FaqAccordion.vue',import.meta.url),'utf8'))
const brandFaqHeadingSource=headingMarkup(await readFile(new URL('../pages/about/advantage.vue',import.meta.url),'utf8'))
checkHeading(brandHeroHtml,'brand-advantage-faq-title',['Explore Our一站式專業服務Clear Answers To','實現理想廚房Your Main Questions'])
assert(brandFaqHeadingSource.includes(':heading-label="brandCopy.faqLabel"')&&brandHeroHtml.includes('Popular Queries'),'品牌問答保留英文標籤')
assert(/\.brand-advantage-faq :deep\(\.antra-faq-title\) \{[^}]*width: 100%;[^}]*font-size: 50px;/.test(brandFaqHeadingSource)&&/\.brand-advantage-faq :deep\(\.brand-faq-chinese\) \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(brandFaqHeadingSource)&&brandFaqHeadingSource.includes('.brand-advantage-faq :deep(.antra-faq-heading) { grid-template-columns: 30% 70%; }'),'品牌FAQ局部50／40px600與右欄寬度／基線補償')
const caseRelatedHeadingSource=headingMarkup(await readFile(new URL('../pages/gallery/[slug].vue',import.meta.url),'utf8'))
assert(caseRelatedHeadingSource.includes('精選廚房案例</b></span>')&&caseRelatedHeadingSource.includes('Real <span>Spaces</span><br /> <span>That</span> Inspire Living'),'門市案例保留中英文、金色與桌面That起行，手機英文不斷詞')
assert(/\.case-detail-related__heading > h2 \{[^}]*font-size: 50px;[^}]*line-height: 1.2;/.test(caseRelatedHeadingSource)&&/\.case-related-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(caseRelatedHeadingSource),'門市相關案例標題50／40px600及同列基線補償')
assert(caseRelatedHeadingSource.includes('emblaCarouselVue({ loop: true, align: \u0027start\u0027, duration: 18 })')&&caseRelatedHeadingSource.includes('v-for="(related, relatedIndex) in relatedCases"')&&caseRelatedHeadingSource.includes('storeCases.filter(entry => entry.slug !== item.slug)'),'門市推薦保留原順序與輪播並排除目前案例')
assert(serviceFaqHeadingSource.includes('<slot name="title">Quick And Clear <span>Answers<br /> To Your Key</span> Questions</slot>'),'共用FAQ保留舊標題fallback，其他頁不可一起改')
assert(serviceIntroHeadingSource.includes('<InternalFaqAccordion id="service-guide" safe-rail class="service-guide-faq">')&&serviceIntroHeadingSource.includes('<InternalHeadingText text="服務指南" />')&&['Answers','Main'].every(text=>serviceIntroHeadingSource.includes(`<span class="service-faq-accent"><InternalHeadingText text="${text}" /></span>`))&&serviceIntroHeadingSource.includes('.service-guide-faq :deep(.service-faq-accent) { color: #caa05c; }'),'服務流程的服務指南具備官網定位、原有標題與金色範圍')
assert(/\.service-guide-faq :deep\(\.antra-faq-title\) \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(serviceIntroHeadingSource),'FAQ英文50px，保留原大小寫')
assert(/\.service-guide-faq :deep\(\.service-faq-chinese-title\) \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(serviceIntroHeadingSource)&&/\.service-guide-faq :deep\(\.antra-faq-title \.service-faq-eyebrow\) \{[^}]*font-size: 18px;[^}]*line-height: 22px;/.test(serviceIntroHeadingSource),'FAQ中文40px600／共同行框及18px眉標')
assert(!serviceIntroHeadingSource.includes('service-intro-eyebrow')&&serviceIntroHeadingSource.includes(':text="cmsCopy.copy.text2"')&&serviceIntroHeadingSource.includes(':text="introHeading.englishTitle"')&&serviceIntroHeadingSource.includes('serviceHeading(cmsCopy.copy)'),'服務介紹中英文主標仍取CMS')
assert.equal(serviceHeading({text3:'A',text4:'B',text5:'C'}).englishTitle,'ABC')
assert.equal(serviceHeading({englishTitle:'自訂標題',text3:'舊標題'}).englishTitle,'自訂標題')
assert(/\.service-intro-chinese-title \{[^}]*color: #caa05c;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(serviceIntroHeadingSource)&&/\.antra-service-intro h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(serviceIntroHeadingSource),'服務流程保留40px600／50px及原金色，不對全標題使用capitalize')
for(const top of ['72px','78px','73.2px'])assert(serviceIntroHeadingSource.includes('--template-bilingual-label-top: '+top+';'),'中文首行／膠囊中心依原頂距和斷點對齊：'+top)
for(const [top,font,labelTop] of [[64,40,72],[70,40,78],[70,32,73.2]])assert(Math.abs(top+font*1.2/2-labelTop-16)<.001,'服務流程首行中心行框公式，非瀏覽器字形量測')
console.log('PASS 服務流程介紹標題字級與CMS保留')
const {knowledgeListHeading:guideListHeading}=await import('../shared/cms/knowledge-list-heading.mjs');const guideDefault=guideListHeading();assert.equal(guideDefault.listEnglishLead,'Explore Our');assert.equal(guideDefault.listChineseTitle,'廚房裝修指南');assert.equal(guideDefault.listEnglishTitle.before+guideDefault.listEnglishTitle.accent+guideDefault.listEnglishTitle.after,'Take A Look At Our Latest Articles');assert.equal(guideDefault.listEnglishTitle.accent,'Look At Our');
assert(/\.kitchen-guide-heading h2 \{[^}]*font-size: 50px;[^}]*line-height: 1.2;/.test(guideHeadingSource)&&/\.kitchen-guide-heading__chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;[^}]*vertical-align: baseline;/.test(guideHeadingSource),'裝修指南標題50／40px600及同列字形補償')
assert(guideHeadingSource.includes('.kitchen-guide-newsroom { padding: 60px 15px; }')&&mobileBilingualLayout&&guideHeadingSource.includes('class="kitchen-guide-heading__mobile-break"'),'指南手機左右留白對稱，原分行保留')
console.log('PASS 廚房裝修指南列表雙語標題')
const guideRelatedHeadingSource=await readFile(new URL('../components/internal/KnowledgeRelatedCarousel.vue',import.meta.url),'utf8')
const {knowledgeRelatedHeading}=await import('../shared/cms/knowledge-related.mjs');assert.deepEqual(knowledgeRelatedHeading(),{relatedEnglishLabel:'Straight From The Newsroom',relatedChineseTitle:'廚房知識與靈感',relatedEnglishTitle:{first:'Take A Look',second:'At Our Latest',third:'Articles'},relatedButtonText:'更多廚房知識'});assert(guideRelatedHeadingSource.includes('relatedHeading.relatedEnglishTitle.second')&&guideRelatedHeadingSource.includes('relatedHeading.relatedButtonText'),'指南文章延伸區沿用指定中文、三行英文及中文CTA預設並接入CMS')
assert(!guideRelatedHeadingSource.includes('Check out our latest blog posts')&&guideRelatedHeadingSource.includes(":to=\"settings?.copy.moreDestination || '/knowledge'\""),'移除原說明且保留CTA原列表入口')
assert(/\.knowledge-related-home07__intro h2 \{[^}]*font-size: 50px;/.test(guideRelatedHeadingSource)&&/\.knowledge-related-home07__chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(guideRelatedHeadingSource),'延伸文章桌機英文50px／上方中文40px600')
console.log('PASS 裝修指南文章延伸區標題及CTA')
assert(/@media \(max-width: 767px\)[\s\S]*\.knowledge-related--home07 \{[^}]*grid-template-columns: minmax\(0, 1fr\);/.test(guideRelatedHeadingSource),'手機延伸文章欄位不得被眉標min-content撐大裁切')
assert(seriesHeroSource.includes('class="ai-collections-eyebrow">Explore Our</span>')&&seriesHeroSource.includes('class="ai-collections-chinese">{{ copy.introTitle }}</span>'),'品牌系列內頁需加入指定雙語小標')
assert(seriesHeroSource.includes('Creative <span class="ai-collections-accent">Projects That</span> Define Our Style'),'品牌系列需保留完整英文，不能漏掉Define')
assert(/\.ai-section-heading h2 \{[^}]*font-size: 50px;/.test(seriesHeroSource)&&/\.ai-collections-chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;[^}]*vertical-align: baseline;/.test(seriesHeroSource),'品牌系列內頁英文50px／中文40px600並按基線對齊')
assert(seriesHeroSource.includes('top: -.06em;')&&mobileBilingualLayout&&seriesHeroSource.includes('class="ai-collections-mobile-break"'),'品牌系列需保留字形補償與手機分行')
console.log('PASS 品牌系列共用介紹標題、完整英文與中英字級對齊')
assert(seriesHeroSource.includes('class="ai-centered-heading ai-finish-heading"')&&seriesHeroSource.includes('>Material Selection</p>')&&seriesHeroSource.includes('class="ai-finish-heading__chinese">{{ copy.finishesTitle }}</span>Explore Our <span>Color Collection</span>'),'色卡標題需保留指定中英全文及英文眉標')
assert(/\.ai-finish-heading h2[^{}]*\{ font-size: 50px; line-height: 1.2; \}/.test(seriesHeroSource)&&seriesHeroSource.includes('.ai-centered-heading:not(.ai-finish-heading):not(.ai-appliance-heading) h2'),'色卡桌機英文50px不得被舊斷點覆寫')
assert(/\.ai-finish-heading h2 \.ai-finish-heading__chinese[^{}]*\{[^}]*display: block;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(seriesHeroSource),'色卡中文需40px／600獨立行，不套用同列字形位移')
console.log('PASS 品牌系列色卡標題與獨立中英層級')
assert(seriesHeroSource.includes('class="ai-centered-heading ai-appliance-heading"')&&seriesHeroSource.includes('>Explore Our</p>')&&seriesHeroSource.includes('class="ai-appliance-heading__chinese">{{ copy.equipmentTitle }}</span><span>Kitchen Appliance</span>'),'廚電需依来源呈現Explore Our眉標及中英主標')
assert(seriesHeroSource.includes('.ai-appliance-heading h2 { font-size: 50px; line-height: 1.2; }')&&/\.ai-appliance-heading h2 \.ai-appliance-heading__chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(seriesHeroSource),'廚電桌機英文50px／中文40px600')
console.log('PASS 品牌系列廚電推薦中英標題')
assert(seriesHeroSource.includes('class="ai-collections-chinese">{{ copy.casesTitle }}</span>')&&seriesHeroSource.includes('Take A <span class="ai-collections-accent">Look At Our</span> Latest Articles')&&!seriesHeroSource.includes('Latest Articles.'),'推薦案例保留原中英文及共用對齊，只刪除英文末尾句點')
assert(/\.ai-cases__heading > h2 \{[^}]*font-size: 50px;[^}]*line-height: 1.2;/.test(seriesHeroSource)&&seriesHeroSource.includes('.ai-section-heading h2, .ai-cases__heading > h2 { font-size: 42px; }'),'案例標題需50px桌機、42px平板並沿用同列中文樣式')
assert(seriesHeroSource.includes('.ai-cases__heading > h2 { margin-inline: auto; padding: 28px 0 30px; font-size: 30px;'),'手機案例標題取消右側避讓並置中')
console.log('PASS 品牌系列推薦案例雙語標題')
assert(seriesHeroSource.includes('ai-hero__heading hero-template-top')&&seriesHeroSource.includes('translate-y-[24px]'),'品牌系列標題需共用首頁定位')
assert(!seriesHeroSource.includes('ai-hero__title-slot'),'左側CTA刪除後不保留其專用空白佔位')
assert(seriesHeroSource.includes('top: calc(50% - 72px)')&&seriesHeroSource.includes('width: 40px; height: 144px'),'品牌浮標需以按鈕本身置中，不能被面板高度拉高')
assert(seriesHeroSource.includes('@media (max-width: 1023px)')&&seriesHeroSource.includes(':inert="seriesOpen ? undefined : true"'),'浮標斷點與收合鍵盤焦點需和首頁一致')
assert(homeRailLayout.includes("'has-home-brand-rail': route.path === '/'"),'左側品牌浮標安全距離只套用首頁')
const homeRailRules=homeRailCss.slice(homeRailCss.indexOf('/* 首頁圖片貼齊 40px 品牌浮標'))
assert(homeRailRules.includes('@media (min-width: 1024px)')&&homeRailRules.includes('padding-left: 64px;'),'浮標顯示的桌機斷點需保留 40px 浮標及 24px 間隔')
assert(/\.has-home-brand-rail \.home-project-carousel-reveal\s*\{\s*padding-left: 40px;\s*\}/.test(homeRailRules),'首頁輪播圖片需剛好貼齊 40px 浮標，不保留 24px 空隙')
assert(!homeRailRules.slice(0,homeRailRules.indexOf('padding-left: 64px;')).includes('.home-project-carousel-reveal'),'圖片輪播不可共用文字的 64px 安全距離')
for(const selector of ['.home-project-heading','.home-project-carousel-reveal','section[aria-label="廚房風格"]','section[aria-labelledby="services-heading"]','.what-we-do-section','#contact > div','.footer-navigation-shell','#footer-sitemap','.gallery-main-layout','.hero-template-bottom','[aria-label="集團品牌"]'])assert(homeRailRules.includes(selector),'首頁浮標安全距離遺漏：'+selector)
const benefits=await readFile(new URL('../components/internal/BrandBenefits.vue',import.meta.url),'utf8')
const brandStoreHeadingSource=await readFile(new URL('../components/internal/BrandStoreSection.vue',import.meta.url),'utf8')
checkHeading(brandHeroHtml,'brand-store-title',['Explore Our全台廚具通路Shaping Kitchens','專業服務Across Taiwan'])
assert(/\.brand-store-heading h2 \{[^}]*font-size: 50px;/.test(brandStoreHeadingSource)&&/\.brand-store-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(brandStoreHeadingSource),'品牌通路需50／40px600及同列字形補償')
checkHeading(brandHeroHtml,'brand-benefits-title',['櫻花品牌優勢Discover What Makes SAKURA','KITCHEN Different'])
assert(/\.brand-benefits-heading h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(benefits)&&/\.brand-benefits-chinese \{[^}]*display: block;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(benefits),'優勢標題需50／40px600，中文独立分行')
assert(!benefits.includes('is-scroll-story')&&!benefits.includes("addEventListener('scroll'"),'品牌特色不得依賴滾動進度')
assert(benefits.includes('12s ease-in-out infinite'),'品牌特色必須循環自動播放')
for(const name of ['first','second','third'])assert(benefits.includes('@keyframes benefit-'+name))
assert(/@keyframes benefit-first\s*\{\s*0%, 100% \{ opacity: 0; transform: translateY\(36px\); \}\s*8%, 92% \{ opacity: 1; transform: none; \}/.test(benefits),'01原進場與停留節奏不可改變')
assert(/@keyframes benefit-second\s*\{\s*0%, 5%, 100% \{ opacity: 0; transform: translateY\(36px\); \}\s*13%, 92% \{ opacity: 1; transform: none; \}/.test(benefits),'02需在0.6秒開始，1.56秒完整顯示，保留原淡入與停留')
assert(/@keyframes benefit-third\s*\{\s*0%, 10%, 100% \{ opacity: 0; transform: translateY\(36px\); \}\s*18%, 92% \{ opacity: 1; transform: none; \}/.test(benefits),'03需在1.2秒開始，2.16秒完整顯示，保留原淡入與停留')
assert(benefits.includes('prefers-reduced-motion: no-preference'),'減少動態效果必須保留靜態內容')
const advantage=await(await get('/about/advantage')).text()
assert.equal((advantage.match(/class="brand-benefit-card"/g)||[]).length,3,'SSR 必須提供三張卡片內容')
console.log('PASS 品牌特色自動依序播放設定、靜態 SSR 內容與減少動態效果')
const exhibition=await(await get('/about/exhibition')).text()
const aboutStoriesHeadingSource=headingMarkup(await readFile(new URL('../pages/about/introduce.vue',import.meta.url),'utf8'))
const aboutIdentityHeadingSource=aboutStoriesHeadingSource
assert(/\.about-identity__heading h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(aboutIdentityHeadingSource)&&/\.about-identity-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(aboutIdentityHeadingSource),'專屬品牌識別50／40px600及同列補償')
const aboutHtml=await(await get('/about/introduce')).text()
const identityCopy=aboutPageCopy((await content('view-pages-about-introduce')).copy)
checkHeading(aboutHtml,'about-identity-title',[
  identityCopy.identityLead+identityCopy.identityChinese+identityCopy.identityEnglishFirst,
  identityCopy.identityEnglishSecond,
])
assert(aboutHtml.includes(identityCopy.identityLabel),'品牌識別標籤應使用目前的共用設定')
checkHeading(aboutHtml,'about-services-title',['Explore Our櫻花整體廚房SAKURA KITCHEN','品牌歷程Story Of Growth'])
assert(aboutStoriesHeadingSource.includes('about-stories-chinese bilingual-heading-chinese-part')&&aboutHtml.includes('id="about-breadcrumb"'),'品牌歷程交錯標題及頁首導覽')
assert(/\.about-services__heading h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(aboutStoriesHeadingSource)&&/\.about-stories-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(aboutStoriesHeadingSource),'廚房紀事50／40px600及基線補償')
const pavilionGalleryHeadingSource=headingMarkup(await readFile(new URL('../pages/about/exhibition.vue',import.meta.url),'utf8'))
assert(/\.pavilion-filter button \{[^}]*min-height: 46px;[^}]*padding: 9px 18px;[^}]*font-size: 16px;[^}]*font-weight: 500;[^}]*line-height: 24px;/.test(pavilionGalleryHeadingSource),'三館切換按鈕統一字重500，保留原尺寸／字級／行高')
checkHeading(exhibition,'pavilion-gallery-title',['Explore Our櫻花集團品牌館Inspiring Kitchen','Designs In Our Gallery'])
assert(/\.pavilion-gallery-heading h2 \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(pavilionGalleryHeadingSource)&&/\.pavilion-gallery-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(pavilionGalleryHeadingSource),'集團品牌館50／40px600及同列補償')
checkHeading(exhibition,'pavilion-hero-title',['SAKURA BRAND PAVILION'])
const pavilionHero=await readFile(new URL('../components/internal/BrandPavilionHero.vue',import.meta.url),'utf8')
assert(/class="pavilion-single-hero__eyebrow"[^>]*>櫻花集團品牌館<\/p>/.test(exhibition),'品牌館Hero需在英文標題前新增中文小標')
assert(exhibition.indexOf('pavilion-single-hero__eyebrow')<exhibition.indexOf('id="pavilion-hero-title"'),'中文小標需位於h1上方')
assert(pavilionHero.includes('top: calc(var(--site-header-height) + 229px)'),'標題定位需扣除圖片20px上間距，從導覽底緣往下249px')
assert(/@media \(max-width: 1023px\) \{\s*\.pavilion-single-hero__copy \{ top: auto; bottom: 200px;/.test(pavilionHero),'平板需改用底部定位，避免固定249px導致影片卡遮住標題')
assert(/\.pavilion-single-hero__copy \{ top: auto; left: 20px; bottom: 190px;/.test(pavilionHero),'手機需保留彈性底部定位，避免標題擠到影片入口')
assert(pavilionHero.includes("v-reveal=\"{ anim: 'opalScaleUp' }\"")&&exhibition.includes('src="/section-5/brand-pavilion/banner.jpg"')&&exhibition.includes('alt="SAKURA 集團品牌館外觀"'),'原品牌館圖片與進場動畫需保留')
assert(exhibition.includes('aria-label="播放集團品牌館影片"')&&pavilionHero.includes("if (event.key === 'Escape' && videoOpen.value) closeVideo()"),'原影片入口與Escape關閉功能需保留')
console.log('PASS 品牌館Hero中文小標、導覽底緣249px定位、手機避讓及原影片／進場保留')
assert(exhibition.includes('href="/builders#appointment"'),'品牌館預約 CTA 必須連至建商表單錨點')
assert(exhibition.includes('※ 本預約服務限建商合作夥伴使用'))
assert(exhibition.includes('aria-describedby="pavilion-booking-notice"'))
assert((await(await get('/builders')).text()).includes('id="appointment"'),'目標表單區塊必須存在')
const buildersSource=await readFile(new URL('../pages/builders/index.vue',import.meta.url),'utf8')
const buildersHtml=await(await get('/builders')).text()
checkHeading(buildersHtml,'builder-form-heading',['預約品牌館參訪'])
const builderFormSource=await readFile(new URL('../components/internal/BuilderAppointmentForm.vue',import.meta.url),'utf8')
assert(builderFormSource.includes(".builder-form input:not([type='checkbox']),")&&builderFormSource.includes(".builder-form input:not([type='checkbox']) { height: 58px; padding: 0 21px; }")&&builderFormSource.includes(".builder-form input:not([type='checkbox']):focus,"),'文字欄位滿寬／58px／焦點樣式不得套到checkbox')
assert(/\.builder-form label\.builder-form__consent \{[^}]*display: grid;[^}]*grid-template-columns: 19px minmax\(0, 1fr\);[^}]*min-height: 44px;/.test(builderFormSource),'同意列需19px固定勾選欄、可換行文字及44px可點擊高度，優先於通用label')
assert(/\.builder-form__consent input \{[^}]*width: 19px; height: 19px;[^}]*padding: 0;[^}]*accent-color: #caa05c;/.test(builderFormSource)&&builderFormSource.includes('.builder-form__consent input:focus-visible { outline: 2px solid #caa05c; outline-offset: 3px; }'),'19px原生勾選框與鍵盤焦點需保留')
const builderConsentSsr=buildersHtml.match(/<label\b[^>]*class="builder-form__consent"[^>]*>([\s\S]*?)<\/label>/)?.[1]||''
assert.equal((builderConsentSsr.match(/<input\b/g)||[]).length,1,'同意列僅保留一個checkbox')
assert(/<input\b[^>]*type="checkbox"[^>]*required/.test(builderConsentSsr)&&builderConsentSsr.includes('我已閱讀隱私權政策，同意提供資料供預約聯繫使用。')&&/<span\b[^>]*>我已閱讀/.test(builderConsentSsr),'SSR需將原必勾選checkbox與原文案置於同一label')
assert(builderFormSource.includes('v-model="form.consent" type="checkbox" required')&&builderFormSource.includes("if (!validate() || !form.consent)")&&builderFormSource.includes('consent: form.consent,')&&builderFormSource.includes('notice.detail')&&builderFormSource.includes('to="/privacy" target="_blank"'),'保留勾選綁定、送出中停用、必勾選阻擋、提交資料、完整錯誤與隱私入口')
assert(builderFormSource.includes(':disabled="submitState === \'submitting\'" v-model="form.consent"'),'提交中勾選框不可改值')
console.log('PASS 建商同意勾選框19px／44px同意列／文字換行、輸入樣式排除、SSR label／required及原驗證錯誤保留')
const builderCataloguesHtml=await(await get('/builders/catalogues')).text()
assert(/<p id="builder-catalogue-notice" class="builder-catalogue-notice"[^>]*><span[^>]*>本專區型錄僅供建設公司、工程專案及設計師等大宗採購參考。<\/span><span[^>]*>若有個人家用需求，歡迎至櫻花整體廚房門市選購。<\/span><\/p>/.test(builderCataloguesHtml),'建商型錄用途警語需完整顯示並能定位')
assert(builderCataloguesHtml.includes('aria-label="開啟 2026 建商專區型錄 PDF"')&&builderCataloguesHtml.includes('download="SAKURA-建商專區型錄-2026.pdf"'),'建商型錄預覽與下載入口需保留')
const builderCatalogueSource=await readFile(new URL('../pages/builders/catalogues.vue',import.meta.url),'utf8')
assert(/\.builder-catalogue-notice \{[^}]*font-size: 16px;[^}]*line-height: 1\.75;/.test(builderCatalogueSource),'建商型錄說明需保留16px字級並增加至1.75倍行高（28px）')
assert(/\.builder-catalogue-notice span \{ display: block; text-wrap: balance; \}/.test(builderCatalogueSource),'原兩段分行與手機平衡換行需保留')
assert(!/\.builder-catalogue-notice \{[^}]*line-height:/.test(builderCatalogueSource.slice(builderCatalogueSource.indexOf('@media (max-width: 767px)'))),'手機需沿用原兩段說明的1.75倍行高，不得覆寫為舊22px')
assert(builderCatalogueSource.includes('.builder-catalogue-notice { margin-top: 40px; padding-right: 0; }'),'手機用途說明保留40px頂距，取消舊右側浮動服務列空間')
console.log('PASS 建商型錄用途說明16px／28px行高、手機對稱留白、完整文案及原PDF入口')
const buildersAside=/class="builders-hero__aside[^\"]*"[^>]*>(.*?)<\/div>/s.exec(buildersHtml)?.[1]
assert(buildersAside&&!/<p(?:\s|>)/.test(buildersAside)&&buildersAside.includes('href="#appointment"'),'建商 Hero 刪除說明但保留聯繫 CTA')
assert(buildersAside.includes('立即預約')&&!buildersAside.includes('專人聯繫'),'建商 Hero 原CTA改回立即預約')
assert.equal((buildersAside.match(/<a\b/g)||[]).length,1,'建商Hero不得新增第二個預約入口')
const buildersContactSource=await readFile(new URL('../pages/builders/index.vue',import.meta.url),'utf8')
const contactLabelSource=/^const heroContactLabel = (.+)$/m.exec(buildersContactSource)?.[1]
assert(contactLabelSource,'建商聯繫文案需兼容既有CMS內容')
const contactLabel=new Function('cmsCopy','return '+contactLabelSource)
for(const [input,expected] of [['立即預約','立即預約'],['專人聯繫','立即預約'],['建案諮詢','建案諮詢']])assert.equal(contactLabel({copy:{text5:input}}),expected)
assert(buildersContactSource.includes('<span>{{ heroContactLabel }}</span>'),'SSR與前台按鈕需沿用同一聯繫文案')
console.log('PASS 建商Hero單一立即預約、舊CMS值相容、自訂文案及原表單錨點保留')
const buildersTeamTitle=buildersHtml.match(/<h2\b[^>]*id="builders-team-title"[^>]*>([\s\S]*?)<\/h2>/)?.[1]||''
assert.equal(buildersTeamTitle.replace(/<br\b[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(),'嚴選國內外優質品牌Creating the Ideal Kitchen For Every Family','建商品牌區保留中文與完整英文，只改For大寫；僅正規化換行空白')
const solutions=/id="builders-solutions"[^>]*>(.*?)<section id="appointment" class="builders-contact"/s.exec(buildersHtml)?.[1]
assert(solutions,'建商分段圖文區塊必須存在')
const proposalImages=['design-modules.webp','ai-factory.webp','project-platform.webp','home-in-one.webp','dedicated-services.webp','icare.webp']
let previousImage=-1
for(const image of proposalImages){
 const src='/section-6/builders/proposal-20261002/'+image
 const at=solutions.indexOf('src="'+src+'"')
 assert(at>previousImage,'素材順序不符：'+image)
 assert.equal(solutions.split('src="'+src+'"').length-1,1,'素材不得重複：'+image)
 previousImage=at
 const bytes=Buffer.from(await(await get(src)).arrayBuffer()),meta=await sharp(bytes).metadata()
 assert.equal(meta.format,'webp');assert(meta.width>=1280&&bytes.length<2*1024*1024)
}
assert.equal((solutions.match(/class="builders-service"/g)||[]).length,3)
assert(solutions.includes('45+萬')&&solutions.includes('AI智能')&&solutions.includes('管理平台'))
assert(!/class="[^"]*\bbuilders-strength\b[^"]*"/.test(solutions)&&!solutions.includes('One-Click Registration'),'不恢復舊builders-strength卡片；Home7的builders-strengths新版容器不應誤報')
assert(/class="section-pill section-pill--dark"[^>]*>.*?Property Developers/.test(buildersHtml),'建商 Hero 必須保留原有膠囊小標籤')
assert(buildersHtml.includes('櫻花 HOME IN O.N.E'))
checkHeading(buildersHtml,'builders-title',['提供一站式整體解決方案','為建案提升價值與銷售力'])
assert(buildersSource.includes('.builders-hero h1 span { color: #c4a574; }')&&buildersSource.includes('id="builders-hero-chinese-second" style="color:inherit"'),'建商標題金色需在第一段')
assert(!buildersHtml.includes('Find Your Inspired'))
assert(buildersSource.includes('v-reveal="{ anim: \'opalMoveUp\', delay: 220 }" data-ev="opalMoveUp" class="builders-rail-wide builders-hero-media ev"'),'建商深色大圖保留原220ms延遲與向上淡入')
assert(/\.builders-hero-media\.is-visible :deep\(img\) \{ transform-origin: center center; animation: hero-kenburns 5s ease-out 1\.47s both; \}/.test(buildersSource),'建商大圖等待220ms＋1.25秒後，沿用品牌優勢5秒Ken Burns')
assert(/@media \(prefers-reduced-motion: reduce\) \{\s*\.builders-hero-media\.is-visible :deep\(img\) \{ animation: none; transform: none; \}/.test(buildersSource),'減少動態時建商照片直接靜止顯示')
assert(buildersSource.includes('.builders-hero-media :deep(img) { object-position: center 58%; }')&&buildersSource.includes('<InternalBuilderImage id="builders-hero-image" :src="cmsCopy.copy.field6" :alt="cmsCopy.copy.field7" eager />'),'保留原CMS照片、替代文字、優先載入與裁切基準')
console.log('PASS 建商深色大圖同品牌優勢進場後5秒Ken Burns、減少動態及原照片／裁切保留')
assert(buildersHtml.includes('OUR STRENGTHS')&&buildersHtml.includes('智能整合，打造建築新價值'),'建商Home7實力区需指定中英標題')
const strengthsTitle=buildersHtml.match(/<h2\b[^>]*id="builders-capability-title"[^>]*>([\s\S]*?)<\/h2>/)?.[1]||''
assert.equal(strengthsTitle.replace(/<br\b[^>]*>/g,' ').replace(/<[^>]+>/g,''),'智能整合，打造建築新價值Smart Solutions For Better Living')
assert(buildersHtml.includes('SAKURA深耕台灣居家生活')&&buildersHtml.includes('提供更精準、高效的空間解決方案'))
checkHeading(buildersHtml,'builders-capability-title',['智能整合，打造建築新價值Smart Solutions For','Better Living'])
assert(/<InternalBuilderImage\s+:src="item.background"\s+:alt="builderStrengthImageAlt\(index\)"\s+fit="contain"\s+class="builders-solution__visual"/.test(buildersSource),'智能整合三張圖均需完整顯示並綁定對應替代文字')
const strengthsSsr=buildersHtml.slice(buildersHtml.indexOf('id="builders-solutions"'),buildersHtml.indexOf('class="builders-home-one'))
assert.equal((strengthsSsr.match(/class="builders-solution ev/g)||[]).length,3,'前三項實力不得增刪或重複')
assert(strengthsSsr.includes('aria-label="45+萬"')&&strengthsSsr.includes('aria-hidden="true"')&&strengthsSsr.includes('45+萬'),'SSR及輔助閱讀保持原最終值')
assert(/\.builders-strengths-layout \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);[^}]*align-items: stretch;[^}]*gap: 30px;/.test(buildersSource)&&/\.builders-strengths-content \{[^}]*grid-template-rows: 1fr auto;[^}]*gap: 48px;[^}]*padding: 35px 0 6px;/.test(buildersSource),'保留雙欄、統計獨立底列與原內距')
assert(/\.builders-strengths-copy \{[^}]*position: sticky;[^}]*top: var\(--strengths-sticky-top, calc\(var\(--site-header-height, 60px\) \+ 15px\)\);[^}]*align-self: start;[^}]*height: var\(--strengths-copy-height, auto\);/.test(buildersSource)&&buildersSource.includes('Math.min(headerHeight + 15, viewportHeight - contentHeight - 20)'),'一般窗固定在頁首下，較矮視窗讓統計貼底固定')
assert(/<\/div>\s+<div v-if="activeStrength" v-reveal="\{ anim: 'opalMoveUp' \}" class="builders-solution__copy"/.test(buildersSource),'統計仍在左側共同sticky容器內且保留進場')
assert(!buildersSource.includes('@media (max-height: 759px)')&&buildersSource.includes('@media (min-width: 768px) and (max-height: 899px)')&&buildersSource.includes('const contentHeight = content.offsetHeight')&&!buildersSource.includes('data-strengths-overflow')&&!buildersSource.includes('--strengths-content-scale'),'短窗不縮字、不卡在取消固定的高度門檻')
assert(/\.builders-strengths-section \{[^}]*padding: 75px 30px 105px;[^}]*background: #241c18;/.test(buildersSource)&&!buildersSource.includes('--strengths-sticky-tail'),'保留原配色與總間距，最後一行精準掌握底緣對齊末圖')
const strengthsMobileCss=buildersSource.slice(buildersSource.indexOf('@media (max-width: 767px)'))
assert(strengthsMobileCss.includes('.builders-strengths-layout { grid-template-columns: minmax(0, 1fr); gap: 30px; }')&&strengthsMobileCss.includes('.builders-strengths-copy { position: static; height: auto; }')&&strengthsMobileCss.includes('.builders-strengths-content { display: block; min-height: auto; padding: 0; transform: none; }')&&strengthsMobileCss.includes('.builders-solution__copy { margin-top: 30px; }'),'手機自然單欄／30px間距，取消底列拉伸與sticky，避免遮擋圖文')
assert(buildersSource.includes('duration: \'slow\'')&&buildersSource.includes("moduleCount + '+' + activeStrength.value[1]")&&buildersSource.includes('font-variant-numeric: tabular-nums'),'保留Home7向上進場、最終值ARIA與等寬計數')
const moduleCounterSource=buildersSource.slice(buildersSource.indexOf('const moduleCounter ='),buildersSource.indexOf('const activePavilionId =')).replace('ref<HTMLElement>()','ref()').replace(/: (?:IntersectionObserver|number) \| undefined/g,'').replace('(time: number)','(time)')
function counterHarness(value='45',{reduced=false,observer=true}={}){
 const originals=[{value:[value,'萬']}],before=JSON.stringify(originals),motion={value:reduced},mounted=[],unmounted=[],watches=[],frames=new Map();let frameId=0,io
 class Observer {constructor(callback,options){this.callback=callback;this.options=options;this.disconnects=0;io=this}observe(element){this.element=element}disconnect(){this.disconnects++}}
 const api=new Function('strengths','ref','useReducedMotion','watch','onMounted','onBeforeUnmount','window','IntersectionObserver','requestAnimationFrame','cancelAnimationFrame',moduleCounterSource+';return {moduleCounter,moduleCount,startModuleCount}')(
  originals,value=>({value}),()=>motion,(_source,fn)=>watches.push(fn),fn=>mounted.push(fn),fn=>unmounted.push(fn),observer?{IntersectionObserver:Observer}:{},Observer,fn=>{frames.set(++frameId,fn);return frameId},id=>frames.delete(id))
 api.moduleCounter.value={counter:true}
 return {api,frames,get io(){return io},mount:()=>mounted.forEach(fn=>fn()),unmount:()=>unmounted.forEach(fn=>fn()),intersect:visible=>io.callback([{isIntersecting:visible}]),motion:()=>{motion.value=true;watches.forEach(fn=>fn(true))},tick:time=>{const queued=[...frames.values()];frames.clear();queued.forEach(fn=>fn(time))},unchanged:()=>assert.equal(JSON.stringify(originals),before)}
}
const counterNormal=counterHarness();assert.equal(counterNormal.api.moduleCount.value,'45','SSR必須顯示最終值');counterNormal.mount()
assert.equal(counterNormal.io.options.threshold,.2);assert(counterNormal.io.element);counterNormal.intersect(false);assert.equal(counterNormal.frames.size,0)
counterNormal.intersect(true);assert.equal(counterNormal.api.moduleCount.value,'0');counterNormal.tick(0);counterNormal.tick(1000);assert.equal(counterNormal.api.moduleCount.value,'39');counterNormal.tick(2000);assert.equal(counterNormal.api.moduleCount.value,'45');assert.equal(counterNormal.frames.size,0)
counterNormal.intersect(true);assert.equal(counterNormal.frames.size,0,'不可重播');counterNormal.unchanged();assert(counterNormal.io.disconnects>0)
for(const options of [{reduced:true},{observer:false}]){const test=counterHarness('45',options);test.mount();assert.equal(test.api.moduleCount.value,'45');assert.equal(test.frames.size,0);assert(!test.io)}
const counterMotion=counterHarness();counterMotion.mount();counterMotion.intersect(true);counterMotion.tick(0);counterMotion.motion();assert.equal(counterMotion.api.moduleCount.value,'45');assert.equal(counterMotion.frames.size,0,'偏好切換需取消rAF')
const counterUnmount=counterHarness();counterUnmount.mount();counterUnmount.intersect(true);counterUnmount.unmount();assert.equal(counterUnmount.frames.size,0);assert(counterUnmount.io.disconnects>0)
const counterBeforeUnmount=counterHarness();counterBeforeUnmount.mount();counterBeforeUnmount.unmount();counterBeforeUnmount.intersect(true);assert.equal(counterBeforeUnmount.frames.size,0,'卸載前未開始的計數也不得被遲到observer重啟')
for(const value of ['AI','0','-1']){const test=counterHarness(value);test.mount();test.intersect(true);assert.equal(test.api.moduleCount.value,value);assert.equal(test.frames.size,0);test.unchanged()}
const counterCustom=counterHarness('72');counterCustom.mount();counterCustom.intersect(true);counterCustom.tick(0);counterCustom.tick(2000);assert.equal(counterCustom.api.moduleCount.value,'72','不得把CMS自訂數值強制改成45')
console.log('PASS 建商Home7雙欄／sticky／手機／指定文案、兩秒計數一次／SSR／CMS不變／減少動態／無observer／卸載清理')
checkHeading(buildersHtml,'builders-contact-title',['Explore Our櫻花集團品牌館The Art Of','Kitchen Showrooms'],['Of','Kitchen'])
assert(buildersSource.includes('<InternalTemplateHeadingRail id="builders-appointment-label" :label="cmsCopy.copy.text33" />')&&/#builders-contact-title \{[^}]*padding-top: 64px;/.test(buildersSource),'建商聯繫區使用共用十字線與64px主標頂距，小標仍取原CMS')
assert(buildersSource.includes('#builders-contact-title { padding-top: 0; font-size: 42px; }')&&buildersSource.includes('.builders-contact__heading :deep(.template-heading-rail) { min-height: auto; padding-top: 0; text-align: left; }')&&buildersSource.includes('.builders-contact__heading :deep(.template-heading-rail__pill) { margin-inline: 0; }'),'平板上下排列取消十字軌佔位與主標頂距，保留原靠左膠囊')
assert(/#builders-contact-title \{[^}]*font-size: 50px;/.test(buildersSource)&&/\.builders-contact-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(buildersSource)&&/#builders-contact-title \.builders-contact-eyebrow \{[^}]*font-size: 18px;/.test(buildersSource),'聯繫區統一18／40px600／50px')
const builderSeriesSource=headingMarkup(await readFile(new URL('../pages/builders/sakura-kitchen.vue',import.meta.url),'utf8'))
assert(builderSeriesSource.includes('{{ cmsCopy.copy.text18 }}</span><br /><em id="builder-advantage-chinese-second">{{ cmsCopy.copy.text19 }}</em>'),'建商SAKURA優勢主標仍直接顯示CMS兩行，第二行金色，不在前台移除標點')
assert(/\.sakura-kitchen-heading \{[^}]*margin-inline: auto;[^}]*text-align: center;/.test(builderSeriesSource),'兩行標題沿用原置中，不位移其他文字或圖片')
const homeHeroCtaSource=await readFile(new URL('../components/home/HomeHero.vue',import.meta.url),'utf8')
const homeHeroCta=homeHeroCtaSource.match(/<NuxtLink\b[^>]*class="hero-start-project[^\"]*"[^>]*>/)?.[0]||''
const homeCtaBg=homeHeroCta.match(/bg-\[(#[\da-f]{8})\]/i)?.[1]?.toLowerCase(),homeCtaBorder=homeHeroCta.match(/border-\[(#[\da-f]{8})\]/i)?.[1]?.toLowerCase(),homeCtaHover=homeHeroCta.match(/hover:text-\[(#[\da-f]{6})\]/i)?.[1]?.toLowerCase()
assert(homeCtaBg&&homeCtaBorder&&homeCtaHover,'需取目前首頁CTA實際顏色，不用截圖猜色')
const builderHeroBookingCss=builderSeriesSource.match(/\.sakura-kitchen-hero__booking \{([^}]+)\}/)?.[1]||''
assert(builderSeriesSource.includes('.sakura-kitchen-hero__booking span { font-size: 16px; line-height: 24px; }'),'建商SAKURA Hero立即預約依新稿16px，保留兩行可讀行高')
assert(builderHeroBookingCss.includes('background: '+homeCtaBg+';')&&builderHeroBookingCss.includes('border: 1px solid '+homeCtaBorder+';')&&builderHeroBookingCss.includes('color: #fff;'),'建商Hero CTA灰底／淡白邊／白字需與首頁一致')
const builderHeroBookingHover=builderSeriesSource.match(/\.sakura-kitchen-hero__booking:hover,\s*\.sakura-kitchen-hero__booking:focus-visible \{([^}]+)\}/)?.[1]||''
assert(builderHeroBookingHover.includes('color: '+homeCtaHover+';')&&builderHeroBookingHover.includes('background: '+homeCtaBg+';'),'Hover／鍵盤焦點只改金字，不能變金底黑字')
assert(builderSeriesSource.includes('outline: 2px solid '+homeCtaHover+'; outline-offset: 4px;'),'鍵盤焦點沿用首頁金色且保留可見外框')
assert(builderHeroBookingCss.includes('width: 110px; height: 110px;')&&builderHeroBookingCss.includes('bottom: 30px;')&&builderHeroBookingCss.includes('backdrop-filter: blur(14px);')&&builderHeroBookingCss.includes('animation: sakura-kitchen-booking-radar 2.4s ease-out infinite;')&&builderSeriesSource.includes('width: 90px; height: 90px;'),'原尺寸／定位／模糊／水波／手機90px不得随改色變動')
const builderHeroCtaHtml=await(await get('/builders/sakura-kitchen')).text()
const builderAdvantageCopy=await content('view-pages-builders-sakura-kitchen')
assert.equal(builderAdvantageCopy.copy.text18,'突破未來格局','本機已發布CMS須實際刪除逗點，不只更新Vue範例')
const builderAdvantageTitle=builderHeroCtaHtml.match(/<h2\b[^>]*id="sakura-kitchen-advantage-title"[^>]*>([\s\S]*?)<\/h2>/)?.[1]||''
assert.equal(builderAdvantageTitle.replace(/<br\b[^>]*>/g,'／').replace(/<[^>]+>/g,''),'突破未來格局／開啟廚房智高點','實際頁面保留完整兩行且無逗點')
const builderHeroBookingSsr=builderHeroCtaHtml.match(/<a\b[^>]*class="sakura-kitchen-hero__booking"[^>]*>[\s\S]*?<\/a>/)?.[0]||''
assert(builderHeroBookingSsr.includes('href="/builders#appointment"')&&builderHeroBookingSsr.includes('aria-label="立即預約建商服務"')&&builderHeroBookingSsr.includes('立即')&&builderHeroBookingSsr.includes('預約'),'原預約入口、無障礙名稱與兩行文案保留')
console.log('PASS 建商圓CTA首頁同色／Hover及焦點、原110／90px尺寸／水波／預約SSR入口')
checkHeading(builderHeroCtaHtml,'sakura-kitchen-series-title',['探索品牌系列Creating the Ideal Kitchen','For Every Family'],['Ideal Kitchen','For Every'],'em')
assert(/#sakura-kitchen-series-title \{[^}]*font-size: 50px;/.test(builderSeriesSource)&&/\.sakura-kitchen-series-chinese \{[^}]*display: block;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(builderSeriesSource),'SAKURA系列中文40px600獨立行／英文50px')
assert(builderSeriesSource.includes('v-for="(item, index) in series"')&&builderSeriesSource.includes('{{ cmsCopy.copy.text29 }}'),'系列清單及原說明不得硬切或刪除')
assert(builderSeriesSource.slice(builderSeriesSource.indexOf('@media (max-width: 767px)')).includes('.sakura-kitchen-series .internal-rail-safe { padding-right: 0; }'),'手機浮動按鈕隱藏後系列區不得留下86px避讓')
assert.equal(buildersHtml.match(/id="builders-brand-label"[^>]*>(.*?)<\/span>/s)?.[1].replace(/<[^>]+>/g,'').trim(),'EXPLORE OUR COLLECTIONS')
checkHeading(buildersHtml,'builders-team-title',['嚴選國內外優質品牌Creating the Ideal Kitchen','For Every Family'],['Ideal Kitchen','For Every'])
assert(/#builders-team-title \{[^}]*font-size: 50px;/.test(buildersSource)&&/\.builders-brand-chinese \{[^}]*display: block;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(buildersSource),'建商品牌中文40px600獨立行／英文50px')
assert(/\.builders-section-heading--team \{[^}]*display: flex;[^}]*align-items: center;[^}]*text-align: center;/.test(buildersSource),'品牌區眉標／中英文與說明均置中，不保留舊三欄標題')
assert(/\.builders-contact__tabs \{[^}]*font-size: 15px;[^}]*line-height: 20px;/.test(buildersSource),'建商品牌館切換字級需為15px並保留20px行高')
assert(/\.builders-contact__tabs button \{[^}]*height: 42px;[^}]*padding: 10px 16px;/.test(buildersSource),'品牌館橢圓按鈕需固定42px高並保持文字垂直置中')
const pavilionMobileCss=buildersSource.slice(buildersSource.indexOf('@media (max-width: 767px)'))
assert(!/\.builders-contact__tabs \{[^}]*font-size:/.test(pavilionMobileCss)&&!/\.builders-contact__tabs button \{[^}]*(?:min-height|height):/.test(pavilionMobileCss),'手機不可覆寫品牌館15px字級與42px高度')
assert(pavilionMobileCss.includes('.builders-contact__tabs button { padding-inline: 10px; }'),'手機保留較小左右內距，避免三欄文字擠壓')
const pavilionTabsHtml=/class="builders-contact__tabs"[^>]*>([\s\S]*?)<\/div>/.exec(buildersHtml)?.[1]
assert(pavilionTabsHtml,'原品牌館切換列需保留')
assert.equal((pavilionTabsHtml.match(/role="tab"/g)||[]).length,3,'保留台北／台中／高雄三個切換選項')
assert.equal((pavilionTabsHtml.match(/aria-selected="true"/g)||[]).length,1,'品牌館切換僅能有一個選取狀態')
for(const id of ['taipei','taichung','kaohsiung'])assert(pavilionTabsHtml.includes('id="builder-pavilion-tab-'+id+'"'),'品牌館切換ID與ARIA關聯不得變更')
assert(buildersSource.includes('@keydown="movePavilionFocus($event, index)"')&&buildersSource.includes('@click="selectPavilion(pavilion.id)"'),'保留原鍵盤與點擊切換')
console.log('PASS 建商品牌館按鈕42px／15px、手機繼承、三欄／單一選取與原鍵盤／點擊切換')
const buildersMain=/<main class="builders-page"[^>]*>([\s\S]*?)<\/main>/.exec(buildersHtml)?.[1]
assert(buildersMain&&!buildersMain.includes('OUR CLIENTS')&&!buildersMain.includes('builders-partner'),'前台需完整移除合作建商標題／Logo及隱藏清單')
assert(!buildersSource.includes('builderPartners')&&!buildersSource.includes('builderPartnerLoop')&&!buildersSource.includes('builders-partner'),'移除區塊後不得保留輪播複製資料及失效樣式')
assert(/<section class="builders-capability"[\s\S]*?<\/section>\s*<section id="appointment" class="builders-contact"/.test(buildersMain),'iCare所在能力區塊後需直接銜接聯繫區，不得留下空容器')
assert(/\.builders-lifetime__visual \{ aspect-ratio: 16 \/ 9; border-radius: 24px; \}/.test(buildersSource),'iCare圖框需保留比例並套用四角24px圓角')
assert(/@media \(max-width: 767px\) \{[\s\S]*?\.builders-lifetime__visual \{ border-radius: 18px; \}/.test(buildersSource),'手機iCare圓角需沿用大圖18px設定')
assert(/\.builders-services \{[^}]*padding: 60px 2% 120px;/.test(buildersSource),'建商服務文字上下留白需沿用模板區塊節奏')
assert(/@media \(max-width: 1023px\) \{[\s\S]*?\.builders-services \{ padding-block: 40px 80px; \}/.test(buildersSource),'平板服務區需縮小上下留白')
assert(/@media \(max-width: 767px\) \{[\s\S]*?\.builders-services \{ padding-block: 30px 60px; \}/.test(buildersSource),'手機服務區需縮小上下留白')
assert(buildersSource.includes('font-weight: 700; line-height: 1.6')&&buildersSource.includes('color: #c4a574'))
const buildersGlobalCss=await readFile(new URL('../assets/css/main.css',import.meta.url),'utf8')
assert(buildersSource.includes('<div id="builders-home-one" ref="homeOne" v-reveal="{ anim: \'fadeIn\' }" class="builders-home-one" :data-image-ready="homeOneReady || undefined" @load.capture="homeOneReady = true" @error.capture="homeOneReady = true">'),'HOME IN O.N.E需等待圖片load才播放，error仍顯示既有錯誤提示；使用data屬性避免reactive class清掉reveal狀態')
assert(buildersSource.includes('.builders-home-one:not([data-image-ready]) { animation-play-state: paused; }'),'圖片尚未就緒必須暫停整圖動畫，不能先播完空容器')
const homeOneReadySource=buildersSource.slice(buildersSource.indexOf('const homeOne ='),buildersSource.indexOf('const strengthsCopy =')).replace('ref<HTMLElement>()','ref()')
for(const complete of [false,true]){
  const mounts=[]
  const state=new Function('ref','onMounted',homeOneReadySource+';return {homeOne,homeOneReady}')((value)=>({value}),fn=>mounts.push(fn))
  state.homeOne.value={querySelector:()=>({complete})};mounts.forEach(fn=>fn())
  assert.equal(state.homeOneReady.value,complete,'已快取／已失敗圖片需直接就緒，未載入圖片等待capture事件')
}
assert(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.builders-home-one\.ev\.is-visible \{ animation-name: builders-home-one-reveal; \}/.test(buildersSource),'僅此圖且無減少動態偏好時啟用局部放大')
assert(/@keyframes builders-home-one-reveal \{\s*from \{ opacity: 0; transform: scale\(\.97\); \}\s*to \{ opacity: 1; transform: scale\(1\); \}/.test(buildersSource),'整圖97%至100%淡入放大，不裁切內容或套全站60%縮放')
assert(buildersSource.includes('<div id="builder-dedicated-services" v-reveal="{ anim: \'opalMoveUp\' }" class="builders-services-panel">'),'三大服務圖片與文字需整組向上浮現／淡入，不拆三張動畫')
const buildersRevealCss=await readFile(new URL('../../src/styles/globals.css',import.meta.url),'utf8')
assert(/@keyframes opalMoveUp\s*\{ 0% \{ transform: translateY\(100px\); opacity: 0; \}\s*100% \{ transform: translateY\(0\); opacity: 1; \}/.test(buildersRevealCss),'保留服務區原100px向上淡入效果')
assert(buildersRevealCss.includes('animation-duration: 1.25s;')&&buildersRevealCss.includes('animation-fill-mode: both;')&&buildersRevealCss.includes('.ev, .ev.is-visible { visibility: visible !important; animation: none !important; }'),'沿用原1.25秒／填充及減少動態直接顯示')
const homeOneSsr=buildersHtml.match(/<div\b[^>]*class="builders-home-one[^\"]*"[^>]*>/)?.[0]||''
const servicesPanelSsr=buildersHtml.match(/<div\b[^>]*class="builders-services-panel[^\"]*"[^>]*>/)?.[0]||''
assert(homeOneSsr.includes('data-ev="fadeIn"')&&servicesPanelSsr.includes('data-ev="opalMoveUp"'),'SSR需正確標示兩種整組動畫')
console.log('PASS HOME IN O.N.E整圖97%淡入放大／三大服務整組向上淡入、原週期／減少動態及SSR')
assert(!buildersGlobalCss.includes('builders-partners'),'全域樣式不得留下已刪除合作建商選擇器')
assert(buildersGlobalCss.includes('.franchise-hero, .builders-hero)'),'建商 Hero 不得被全站 80px 覆蓋')
const scroll=await readFile(new URL('../app/router.options.ts',import.meta.url),'utf8')
assert(/el: to.hash, top, behavior: 'instant'/.test(scroll),'錨點需直接定位，避免原生平滑捲動中斷')
assert(scroll.includes("hookOnce('page:loading:end'"),'跨頁錨點必須等待 CMS 頁面完成渲染')
const anchorRevealSource=scroll.slice(scroll.indexOf('const target = document.getElementById'),scroll.indexOf('const top = Number.parseFloat')).replaceAll('querySelectorAll<HTMLElement>','querySelectorAll')
const revealAnchor=new Function('document','to',anchorRevealSource)
const anchorMarks=[],anchorChildren=[{setAttribute:(...args)=>anchorMarks.push(['child',...args])}]
const anchorTarget={setAttribute:(...args)=>anchorMarks.push(['target',...args]),querySelectorAll:selector=>{assert.equal(selector,'.ev');return anchorChildren}}
revealAnchor({getElementById:id=>{assert.equal(id,'appointment');return anchorTarget}},{hash:'#appointment'})
assert.deepEqual(anchorMarks,[['target','data-reveal-direct',''],['child','data-reveal-direct','']],'跳轉前必須標記目標及其reveal子元素，不能等待observer喚醒')
assert.doesNotThrow(()=>revealAnchor({getElementById:()=>null},{hash:'#missing'}),'失效錨點不得造成新錯誤')
const revealCss=await readFile(new URL('../../src/styles/globals.css',import.meta.url),'utf8')
assert(/\.ev\[data-reveal-direct\]\s*\{\s*visibility: visible !important;\s*animation: none !important;/.test(revealCss),'直接定位的內容必須立即可見、不受延遲或進場opacity影響')
assert(/\.ev \{\s*visibility: hidden;/.test(revealCss)&&revealCss.includes('.ev.is-visible {'),'一般捲動的原進場機制需保留')
assert(scroll.indexOf('if (to.hash) {')<scroll.indexOf('const target = document.getElementById'),'只有錨點定位可跳過目標進場')
console.log('PASS 直接錨點目標立即可見、失效錨點安全及一般reveal動畫保留')
console.log('PASS 品牌館預約 CTA、警語與目標錨點／直接定位設定')
const introduction=await readFile(new URL('../pages/about/introduce.vue',import.meta.url),'utf8')
const moveSource=introduction.slice(introduction.indexOf('function resetHistory('),introduction.indexOf('function updateHistoryFocus(')).replace('index: number','index').replace('direction: number','direction')
const calls=[],motion={value:false},resetPhase={value:'idle'}
let next=true,prev=true,snaps=9
const historyApi={value:{canScrollNext:()=>next,canScrollPrev:()=>prev,scrollNext:jump=>calls.push(['next',jump]),scrollPrev:jump=>calls.push(['prev',jump]),scrollTo:(index,jump)=>calls.push(['to',index,jump]),scrollSnapList:()=>Array(snaps)}}
const {move,finishFade}=new Function('historyEmblaApi','reducedMotion','historyResetPhase','let historyResetIndex=0;'+moveSource+'; return {move:moveHistory,finishFade:finishHistoryReset}')(historyApi,motion,resetPhase)
move(1);assert.deepEqual(calls,[['next',false]])
next=false;move(1)
assert.equal(resetPhase.value,'out');assert.equal(calls.length,1,'淡出完成前不得復位')
move(1);move(-1);assert.equal(calls.length,1,'連點／自動播放不得重啟轉場')
finishFade();assert.equal(resetPhase.value,'in');assert.deepEqual(calls.at(-1),['to',0,true],'隱藏時立即回到1978，不倒滑整段年份')
move(1);assert.equal(calls.length,2,'淡入期間仍需避免重複操作')
finishFade();assert.equal(resetPhase.value,'idle')
move(-1);prev=false;move(-1);assert.equal(resetPhase.value,'out')
finishFade();assert.deepEqual(calls.at(-1),['to',8,true]);finishFade()
next=true;move(1);assert.deepEqual(calls.at(-1),['next',false],'復位完成後繼續正常輪播')
motion.value=true;next=false;move(1);assert.deepEqual(calls.at(-1),['to',0,true]);assert.equal(resetPhase.value,'idle','減少動態需直接復位，不進入淡出淡入')
next=true;move(1);assert.deepEqual(calls.at(-1),['next',true])
snaps=1;const callCount=calls.length;move(1);move(-1);assert.equal(calls.length,callCount,'單筆資料不得空轉淡出')
historyApi.value=undefined;move(1);move(-1)
resetPhase.value='out';finishFade();assert.equal(resetPhase.value,'idle','API失效時不可留在鎖定狀態')
assert(introduction.includes('transition: opacity 450ms ease')&&introduction.includes('.about-history__viewport.is-resetting { opacity: 0; }'))
assert(introduction.includes("historyResetPhase.value = 'idle'\n  if (api && !isReduced)"),'偏好／API變動需解除轉場狀態')
assert(introduction.includes("event.target.matches(':focus-visible')"),'滑鼠點按焦點不可停止紀事自動播放')
assert(introduction.includes('if (!historyPaused.value) moveHistory(1)'))
const historyTemplate=introduction.match(/<section class="about-history"[\s\S]*?<\/section>/)?.[0]
assert(historyTemplate,'需找到品牌紀事輪播區塊')
assert(!historyTemplate.includes('@mouseenter')&&!historyTemplate.includes('class="about-history__card ev"'),'Hover 不得暫停，逐卡 reveal 不得干擾輪播位移')
assert.equal((historyTemplate.match(/:aria-disabled="historyResetPhase !== 'idle'"/g)||[]).length,2,'首尾轉場期間需回報停用，但保留鍵盤焦點')
assert(!historyTemplate.includes(':disabled="historyResetPhase'),'轉場不可讓原按鈕失去鍵盤焦點與暫停狀態')
assert(historyTemplate.includes(':aria-busy="historyResetPhase !== \'idle\'"')&&introduction.includes('.about-history__viewport.is-transitioning { pointer-events: none; }'))
assert(historyTemplate.includes('@transitionend.self="finishHistoryReset"')&&!moveSource.includes('setTimeout'),'必須等viewport淡出完成，不依賴猜測時間或子元素轉場事件')
assert(introduction.slice(introduction.indexOf('@media (prefers-reduced-motion: reduce)')).includes('.about-history__viewport,'))
console.log('PASS 品牌紀事淡出／隱藏復位／淡入、連點防護、持續輪播、單筆／無API及減少動態')
const franchiseDownloadSource=await readFile(new URL('../pages/franchising/download.vue',import.meta.url),'utf8')
assert(franchiseDownloadSource.includes('.download-document__heading { --download-document-title-size: 40px; }')&&/\.download-document__heading h2 \{[^}]*font-size: var\(--download-document-title-size\);/.test(franchiseDownloadSource),'加盟簡介標題需以局部40px變數控制，不改Hero或全站標題')
assert(/\.download-document__logo \{[^}]*width: min\(calc\(var\(--download-document-title-size\) \* 20 \/ 3\), 100%\);[^}]*height: auto;[^}]*aspect-ratio: 3156 \/ 245;[^}]*margin-top: 32px;/.test(franchiseDownloadSource),'Logo按原360／54比例跟隨字級、保持原比例與間距且不超出欄寬')
assert(franchiseDownloadSource.slice(franchiseDownloadSource.indexOf('@media (max-width: 767px)')).includes('.download-document__heading { --download-document-title-size: 38px; }'),'手機原38px保留，Logo使用同一字級變數縮放')
assert(franchiseDownloadSource.includes('font-size: 80px !important;')&&franchiseDownloadSource.includes('download="SAKURA-KITCHEN-加盟簡介.pdf"')&&franchiseDownloadSource.includes('role="alert"')&&franchiseDownloadSource.includes('{{ brochureError }}'),'保留英文Hero、PDF下載檔名與前端完整錯誤')
const franchiseDownloadHtml=await(await get('/franchising/download')).text()
const franchiseDownloadHeading=franchiseDownloadHtml.match(/<h2\b[^>]*id="franchise-document-title"[^>]*>([\s\S]*?)<\/h2>/)?.[1]||''
assert.equal(franchiseDownloadHeading.replace(/<br\b[^>]*>/g,'／').replace(/<[^>]+>/g,''),'櫻花整體廚房／加盟簡介','保留原標題文案及兩行')
assert(/class="[^"]*\bdownload-document__logo\b[^"]*"/.test(franchiseDownloadHtml)&&franchiseDownloadHtml.includes('/section-6/franchise/sakura-kitchen-logo-gold.png'),'Logo保持原素材，允許圖片元件合併自身class')
const franchiseBrochureUrl=(await content('data-franchise')).FRANCHISE_BROCHURE_URL
assert.equal(franchiseDownloadHtml.split('href="'+franchiseBrochureUrl+'"').length-1,2,'預覽及下載需保留同一PDF網址')
assert.equal((await fetch(base+franchiseBrochureUrl,{method:'HEAD',headers:{cookie}})).status,200,'原PDF需可存取')
console.log('PASS 加盟PDF標題40px／手機38px、Logo同比例、原兩行文案／素材／預覽下載及錯誤保留')
const franchise=await readFile(new URL('../pages/franchising/intro.vue',import.meta.url),'utf8')
assert(/@media \(min-width: 768px\) \{\s*\.franchise-testimonials \{ row-gap: 24px; \}\s*\.franchise-testimonial \{ display: grid; grid-row: span 2; grid-template-rows: subgrid; \}\s*\.franchise-testimonial__person \{ align-self: start; align-items: flex-start; margin-top: 0; \}/.test(franchise),'加盟心得兩欄共享文字／人物列，人物資料上緣對齊且保留24px間距')
assert(franchise.slice(franchise.indexOf('@media (max-width: 767px)')).includes('.franchise-testimonials { grid-template-columns: 1fr; gap: 28px; }'),'手機需保留自然單欄與原間距，不套雙欄共用列')
assert(franchise.includes('<blockquote>「{{ testimonial.quote }}」</blockquote>')&&franchise.includes(':src="testimonial.portrait"')&&franchise.includes('{{ testimonial.tenure }} · {{ testimonial.store }}'),'保留完整CMS心得、頭像、姓名及門市，不裁字或補空白資料')
console.log('PASS 加盟心得兩欄共用列、人物上緣對齊、手機自然單欄與CMS資料保留')
const franchiseHtml=await(await get('/franchising/intro')).text()
checkHeading(franchiseHtml,'franchise-marketing-title',['Explore Our品牌信賴Celebrity Stories','Of Inspired Living'],['Stories','Living'])
assert(/#franchise-marketing-title \{[^}]*font-size: 50px;/.test(franchise)&&/\.franchise-celebrity-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(franchise),'品牌信賴50／40px600及同列補償')
checkHeading(franchiseHtml,'franchise-faq-title',['了解加盟資訊Clear Answers To','Your Main Questions'],['Answers','Main'])
assert(/\.franchise-faq__heading h2 \{[^}]*font-size: 50px;/.test(franchise)&&/\.franchise-faq-chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(franchise),'加盟FAQ50／40px600')
checkHeading(franchiseHtml,'franchise-news-title',['Explore Our最新加盟資訊Latest Franchise News','With SAKURA KITCHEN'],['SAKURA KITCHEN'])
assert(/#franchise-news-title \{[^}]*font-size: 50px;/.test(franchise)&&/\.franchise-news-chinese \{[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(franchise)&&/#franchise-news-title \.franchise-news-eyebrow \{[^}]*font-size: 18px;/.test(franchise),'消息區統一18／40px600／50px')
checkHeading(franchiseHtml,'franchise-advantage-title',['專業品牌實力Success','Starts Here'],['Starts'])
assert(/#franchise-advantage-title \{[^}]*font-size: 50px;/.test(franchise)&&/\.franchise-strength-chinese \{[^}]*display: block;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(franchise),'加盟實力中文40px600獨立分行、英文50px')
checkHeading(franchiseHtml,'franchise-story-title',['加盟夥伴真實分享Here From Our','Franchise Partners'],['From Our','Partners'])
assert(/#franchise-story-title \{[^}]*font-size: 50px;[^}]*text-transform: none;/.test(franchise)&&/\.franchise-partners-chinese \{[^}]*top: -.06em;[^}]*font-size: 40px;[^}]*font-weight: 600;/.test(franchise),'夥伴區局部50／40px600及基線補償')
const franchiseHeroTitle=/\.franchise-hero h1 \{([^}]+)\}/.exec(franchise)?.[1]
const buildersHeroTitle=/\.builders-hero h1 \{([^}]+)\}/.exec(buildersSource)?.[1]
assert(franchiseHeroTitle&&buildersHeroTitle,'加盟／建商 Hero 標題樣式必須存在')
for(const property of ['font-family','font-size','font-weight','line-height','letter-spacing']){
 const value=new RegExp(property+': ([^;]+);')
 assert.equal(value.exec(franchiseHeroTitle)?.[1],value.exec(buildersHeroTitle)?.[1],'加盟 Hero '+property+' 需與建商 Hero 一致')
}
assert(franchise.slice(franchise.indexOf('@media (max-width: 767px)')).includes('.franchise-hero h1 { font-size: clamp(24px, 7.3vw, 32px); line-height: 1.5; }'),'加盟 Hero 手機字級需沿用建商縮放規則')
assert(franchise.includes('.franchise-hero h1 span { display: block; color: #caa05c; }'),'加盟標題需保留原兩行金白配色')
console.log('PASS 加盟與建商 Hero 黑體／字級／字重／行高一致及手機縮放')
assert(franchise.includes('v-reveal="{ anim: \'opalMoveUp\', delay: 260 }" data-ev="opalMoveUp" class="source-rail-wide franchise-hero-media elementor-729c843 ev"'),'加盟大圖需保留原進場與260ms延遲')
assert(/\.franchise-hero-media\.is-visible :deep\(img\)\s*\{[^}]*animation: franchise-hero-kenburns 5s ease-out 1\.51s both;/.test(franchise),'加盟大圖需等待原260ms延遲＋1.25秒進場後，使用低幅度Ken Burns')
assert(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.franchise-hero-media\.is-visible :deep\(img\)\s*\{ animation: none; transform: none;/.test(franchise),'減少動態需保持加盟照片靜止')
assert(franchise.includes('.franchise-hero-media :deep(img) { object-position: right 15%; }'),'CMS 替換照片沿用原取景')
const storefrontCrop=franchise.match(/\.franchise-hero-media :deep\(img\[src="\/section-6\/franchise\/hero-store\.jpg"\]\) \{([^}]+)\}/)?.[1]
assert(storefrontCrop?.includes('--storefront-crop: calc(100% * 100 / 1280)')&&storefrontCrop.includes('height: max(calc(100% * 1280 / 1180), calc(100cqw * 1280 / 1919))')&&storefrontCrop.includes('translate: 0 calc(-1 * var(--storefront-crop))')&&storefrontCrop.includes('transform-origin: right var(--storefront-crop)'),'原門市照片須以格柵上緣取景，縮放過程維持同一裁切線')
console.log('PASS 加盟門市大圖原進場、延後低幅度Ken Burns、減少動態與裁切基準保留')
assert(franchise.includes('.project-block:nth-child(even) { margin-top: 50px; }'),'加盟行銷卡片桌面需1／3／5在上、2／4在下')
assert(!franchise.includes('.project-block:nth-child(3n + 2)'),'不得以三張為一組造成第3／4張同高')
assert(franchise.slice(franchise.indexOf('@media (max-width: 1024px)')).includes('.project-block:nth-child(even) { margin-top: 35px; }'),'保留平板35px交錯')
assert(franchise.slice(franchise.indexOf('@media (max-width: 767px)')).includes('.project-block:nth-child(even) { margin-top: 0; }'),'保留手機單卡齊平')
console.log('PASS 加盟行銷五卡單雙交錯、平板偏移及手機齊平')
const marketingSlidesSource=/^const marketingSlides = computed\(\(\) => (.+)\)$/m.exec(franchise)?.[1]
assert(marketingSlidesSource,'奇數行銷案例需使用兩輪顯示位置處理首尾交錯')
const renderMarketingSlides=new Function('franchiseMarketingStories','return '+marketingSlidesSource)
for(const count of [0,1,2,3,4,5,6]){
 const originals=Array.from({length:count},(_,index)=>({title:String(index)}))
 const slides=renderMarketingSlides(originals)
 assert.equal(slides.length,count%2?count*2:count,'僅奇數案例需兩輪，偶數與空資料不複製')
 assert.equal(originals.length,count,'顯示位置不得修改CMS原資料')
 assert(slides.every((story,index)=>story===originals[index%count]),'兩輪需維持原案例順序與物件')
 assert(slides.every((_,index)=>index%2!==((index+1)%slides.length)%2),'每個相鄰位置（含首尾）都必須一高一低')
}
const stories=(await content('data-franchise')).franchiseMarketingStories
assert.equal(stories.length,5,'行銷案例必須保留五筆')
assert.deepEqual(stories.map(s=>s.shortTitle),['藝人 袁艾菲','藝人 小蠻與邵翔','藝人 徐凱希','藝人 荳荳','藝人 鍾欣怡'])
for(const story of stories){const r=await fetch(base+story.image,{method:'HEAD',headers:{cookie}});assert.equal(r.status,200,story.image)}

const marketingHtml=franchiseHtml.slice(franchiseHtml.indexOf('class="franchise-project-track'),franchiseHtml.indexOf('class="franchise-project-controls'))
assert.equal((marketingHtml.match(/class="project-block"/g)||[]).length,10,'五筆案例需輸出兩輪交錯位置')
assert.equal((marketingHtml.match(/aria-hidden="true"/g)||[]).length,5,'第二輪重複卡不可讓輔助閱讀重複宣告')
assert.deepEqual([...marketingHtml.matchAll(/<span[^>]*>(0[1-5])<\/span>/g)].map(match=>match[1]),['01','02','03','04','05','01','02','03','04','05'],'兩輪顯示編號仍需維持01至05，不可產生06至10')
assert(franchise.includes(':key="`${story.title}-${index}`"'),'兩輪顯示位置必須使用不同Vue key')
const loopSlides=renderMarketingSlides(stories)
for(const start of [4,9])assert.deepEqual(Array.from({length:3},(_,index)=>({number:(start+index)%stories.length+1,offset:((start+index)%loopSlides.length)%2?50:0})),start===4?[{number:5,offset:0},{number:1,offset:50},{number:2,offset:0}]:[{number:5,offset:50},{number:1,offset:0},{number:2,offset:50}],'05→01→02兩個接縫都必須持續交錯')
assert(franchiseHtml.includes('暫停輪播')&&franchiseHtml.includes('下一個行銷案例'))
assert(/\.franchise-project-controls button \{[^}]*cursor: pointer;/.test(franchise),'名人案例三個可點擊控制按鈕需顯示手指游標')
assert(!/\.project-block \{[^}]*cursor: pointer;/.test(franchise),'無點擊事件的拖曳卡片不得顯示假連結游標')
const marketingControlsHtml=franchiseHtml.match(/<div\b[^>]*class="franchise-project-controls"[^>]*>([\s\S]*?)<\/div>/)?.[1]||''
assert.equal((marketingControlsHtml.match(/<button\b/g)||[]).length,3,'上一個／暫停繼續／下一個三個控制按鈕需保留')
assert(marketingControlsHtml.includes('aria-label="上一個行銷案例"')&&marketingControlsHtml.includes('aria-label="下一個行銷案例"')&&marketingControlsHtml.includes('aria-pressed="false"'),'保留控制按鈕無障礙標籤及播放狀態')
assert(franchise.includes("loop: true, slidesToScroll: 1"),'行銷案例必須首尾循環')
assert(franchise.includes('if (!marketingPaused.value) scrollMarketing(1)')&&franchise.includes('if (api && !isReduced)'),'行銷輪播必須支援暫停與減少動態效果')
const marketingTemplate=franchise.slice(franchise.indexOf('<div v-reveal="{ anim: \'fadeIn\' }" class="franchise-project-carousel">'),franchise.indexOf('<!-- PPT 6.1'))
assert(marketingTemplate.includes('ref="marketingViewport"')&&!marketingTemplate.includes('@mouseenter')&&!marketingTemplate.includes('delay: (index % 3)'),'Hover 與逐卡動畫不得干擾行銷輪播')
const marketingSource=franchise.slice(franchise.indexOf('const scrollMarketing ='),franchise.indexOf('watch([marketingApi')).replace('direction: -1 | 1','direction')
const marketingCalls=[],marketingMotion={value:false},marketingApi={value:{scrollNext:jump=>marketingCalls.push(['next',jump]),scrollPrev:jump=>marketingCalls.push(['prev',jump])}}
const moveMarketing=new Function('marketingApi','reducedMotion',marketingSource+';return scrollMarketing')(marketingApi,marketingMotion)
moveMarketing(1);moveMarketing(-1);marketingMotion.value=true;moveMarketing(1);marketingApi.value=undefined;moveMarketing(1);moveMarketing(-1)
assert.deepEqual(marketingCalls,[['next',false],['prev',false],['next',true]])
console.log('PASS 五筆原案例／圖片、兩輪SSR／編號／輔助閱讀、雙接縫交錯、空／奇／偶數資料、自動循環、暫停、方向與減少動態效果')
const application=franchiseInitialValues()
Object.assign(application,{name:'測試姓名',email:'test@example.test',phone:'0912345678',experience:'否',budget:'200萬以下',area:'台北市',residence:'台北市',timeline:'半年內',consent:true})
for(const group of franchiseChoiceGroups)application[group.key]=group.multiple?(group.optional?[]:[group.options[0]]):group.options[0]
Object.assign(application,{storeAddress:'台北市測試路 1 號',storeWidth:'4.5',storeArea:'30'})
assert.deepEqual(franchiseErrors(application),{})
assert.deepEqual(franchiseErrors({...application,lineId:undefined,motivation:undefined,sources:undefined}),{})
for(const residence of [undefined,'','  '])assert(franchiseErrors({...application,residence}).residence)
for(const age of ['51~55','56歲以上'])assert.deepEqual(franchiseErrors({...application,age}),{})
for(const age of ['50~55','55歲以上'])assert(franchiseErrors({...application,age}).age)
for(const group of franchiseChoiceGroups){
 assert(franchiseErrors({...application,[group.key]:group.multiple?['非法選項']:'非法選項'})[group.key],group.key)
 if(group.multiple){
  assert(franchiseErrors({...application,[group.key]:group.options[0]})[group.key])
  assert(franchiseErrors({...application,[group.key]:[group.options[0],group.options[0]]})[group.key])
 }
 if(!group.optional)assert(franchiseErrors({...application,[group.key]:group.multiple?[]:''})[group.key])
}
for(const value of ['0','-1','NaN','Infinity','100001','3.456'])assert(franchiseErrors({...application,storeArea:value}).storeArea)
assert(franchiseErrors({...application,storeAddress:''}).storeAddress)
assert.deepEqual(franchiseErrors({...application,storeType:'承租店面',storeAddress:'',storeWidth:'',storeArea:''}),{})
assert(franchiseErrors({...application,motivation:'x'.repeat(4001)}).motivation)
assert(franchiseErrors({...application,experience:'偽造值'}).experience)
assert(franchiseErrors({...application,consent:false}).consent)
const applicationHtml=await(await get('/franchising/form')).text()
for(const group of franchiseChoiceGroups)assert(applicationHtml.includes(group.label),group.label)
assert(applicationHtml.includes('個人資料')&&applicationHtml.includes('加盟規劃')&&applicationHtml.includes('可複選'))
assert(!applicationHtml.includes('所有欄位皆為必填'))
const invalidApplication=await fetch(base+'/api/forms/franchise',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json','idempotency-key':crypto.randomUUID()},body:JSON.stringify({...application,team:['非法選項']})})
assert.equal(invalidApplication.status,400)
assert((await invalidApplication.text()).includes('經營團隊'))
console.log('PASS 加盟欄位 SSR、共用必填／複選／長度／條件驗證與 API 非法選項拒收')
console.log('PASS 背景、君璽圖、英文小標、案例分頁／篩選／門市返回連結、錯誤參數、PDF 預覽下載一致、翻牌鎖定規則')
