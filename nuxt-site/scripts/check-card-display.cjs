// Local acceptance only. Open existing cards without saving or publishing.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {TEST_BASE_URL,PREVIEW_PASSWORD,CMS_TEST_EMAIL,CMS_TEST_PASSWORD}=process.env
const base=new URL(TEST_BASE_URL).origin
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname))
assert(PREVIEW_PASSWORD&&CMS_TEST_EMAIL&&CMS_TEST_PASSWORD,'Set local preview and CMS test credentials')
const blocks=[
 ['home','home','品牌系列'],
 ['home','home','設計風格'],
 ['home','home','廚房產品'],
 ['home','home','集團品牌標誌'],
 ['home','home','設計案例'],
 ['design','series-catalogue','型錄管理'],
 ['products','product-catalogue','型錄管理'],
 ['service','service','服務流程'],
 ['brand','advantage','家庭情境'],
 ['brand','advantage','品牌優勢'],
 ['brand','about','品牌歷程'],
 ['brand','about','品牌承諾'],
 ['brand','about','專屬品牌識別'],
 ['franchise','franchise','專業品牌實力'],
 ['franchise','franchise','品牌信賴'],
 ['franchise','franchise','加盟資格與條件'],
 ['builders','builders','廚房品牌介紹'],
 ['builders','builders','智能整合'],
 ['builders','builders','HOME IN ONE'],
 ['builders','builder-series','品牌承諾導覽卡片'],
 ['builders','builder-series','品牌系列'],
 ['builders','builder-catalogues','型錄管理'],
 ['design','series','風格廚房實例','cases'],
 ['design','series','廚房電器推薦','equipment'],
 ['design','series','板材顏色選擇','finishes'],
 ['shared','menu','左側主導覽','mega'],
]
function metrics(el){
 const css=getComputedStyle(el)
 const sizes=(selector,key)=>[...new Set([...el.querySelectorAll(selector)].filter(n=>n.getClientRects().length).map(n=>getComputedStyle(n)[key]))]
 return {
  gap:css.rowGap,
  labels:sizes('.cms-field,.cms-field label,.cms-field>strong,.cms-items-tools>strong','fontSize'),
  inputs:sizes('.cms-field input:not([type=checkbox],[type=radio]),.cms-field textarea,.cms-field select','fontSize'),
  controls:sizes('.cms-field','rowGap'),
  overflow:el.scrollWidth-el.clientWidth,
 }
}
async function run(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL})
 try{
  const context=await browser.newContext({viewport:{width:1440,height:925}})
  // Production builds set Secure cookies even on the local HTTP test server.
  const cookies=new Map()
  async function login(path,data){
   const cookie=Array.from(cookies,([key,value])=>key+'='+value).join('; ')
   const res=await fetch(base+path,{method:'POST',redirect:'manual',body:JSON.stringify(data),
    headers:{Origin:base,cookie,'Content-Type':'application/json'}})
   assert(res.ok,path+' '+res.status)
   for(const header of res.headers.getSetCookie()){
    const pair=header.split(';')[0],split=pair.indexOf('=')
    cookies.set(pair.slice(0,split),pair.slice(split+1))
   }
  }
  await login('/api/preview-access',{password:PREVIEW_PASSWORD})
  await login('/api/admin/login',{email:CMS_TEST_EMAIL,password:CMS_TEST_PASSWORD})
  await context.addCookies(Array.from(cookies,([name,value])=>({url:base,name,value})))
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  page.setDefaultTimeout(10000)
  const form=page.locator('.cms-page-form')
  const pane=page.locator('#cms-item-editor .cms-item-form.cms-card-editor').first()
  for(const [section,id,block,nested] of blocks){
   const nav=block==='品牌承諾導覽卡片'
   const target=id+':'+block
   await page.setViewportSize({width:1440,height:925})
   const query=new URLSearchParams({section,sitePage:id})
   if(id==='series')query.set('seriesPart',nested)
   else query.set('block',target)
   await page.goto(base+'/admin/content?'+query,{waitUntil:'domcontentloaded'})
   await form.locator('.cms-block-title').filter({hasText:block}).waitFor()
   if(!nav)await form.getByRole('button',{name:/^編輯/}).nth(nested==='mega'?1:0).click()
   if(id==='series'&&['cases','equipment'].includes(nested)){
    const rows=page.locator('#cms-item-editor .source-row')
    await rows.first().getByText(/唯讀/).waitFor()
    for(const width of [1440,390]){
     await page.setViewportSize({width,height:925})
     assert.equal(await rows.locator('input,textarea,[contenteditable=true]').count(),0)
     assert(await rows.first().getByRole('button',{name:/更換/}).isEnabled())
     assert(await rows.evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)))
    }
    continue
   }
   if(nested){
    const items=page.locator('#cms-item-editor .cms-items')
    const list=nested==='mega'?items.filter({hasText:'圖文選單'}):items
    await list.locator('.cms-item-open').first().click()
   }
   const box=nav?form.locator('.cms-card-fields'):pane
   await box.waitFor()
   const grid=nav||block==='HOME IN ONE'?box:box.locator('.cms-card-fields').first()
   await grid.waitFor()
   for(const width of [1440,390]){
    await page.setViewportSize({width,height:925})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const actual=await grid.evaluate(metrics)
    assert.deepEqual(actual,{gap:'16px',labels:['14px'],inputs:block==='智能整合'?[]:['16px'],controls:['6px'],overflow:0},target+' '+width+'px '+JSON.stringify(actual))
   }
   if(id==='home'&&block==='設計案例')assert(await grid.locator('input[readonly]').count()>=1)
   if(block==='型錄管理')assert(await grid.getByText('型錄預覽與下載 PDF 檔案',{exact:true}).isVisible())
  }
  assert.deepEqual(errors,[])
  console.log('PASS',blocks.length,'card editors at 1440px and 390px')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
