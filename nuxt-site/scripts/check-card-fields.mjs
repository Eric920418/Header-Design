import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {presentCardFields} from '../shared/cms/card-fields.mjs'
import {pageEditors,pageBlocks} from '../shared/cms/page-editors.mjs'
import {editorSchema} from '../server/cms/page-editors.mjs'
import {workbenchBlocks} from '../shared/cms/workbench.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}
const original=JSON.stringify(seed)
const docs=seed.map(d=>({...d,body:d.data,schema:editorSchema({...d,schemaJson:JSON.stringify(d.schema)})}))
const pages=pageEditors.map(p=>({...p,blocks:workbenchBlocks(p.id,pageBlocks(p,docs))}))
const fields=pages.flatMap(p=>p.blocks.flatMap(b=>b.fields.map(f=>({...f,p,b}))))

// Pin keys as well as labels so swapping the Chinese and English values fails.
const expected=`data-aboutUs:brandHistory.*|year=年份|templateQuestion=卡片標題|description=卡片介紹文字|image=卡片圖片|summary=卡片圖片替代文字|icon=圖示圖片
data-aboutUs:brandIdentities.*|title=卡片標題|image=卡片圖片
data-aboutUs:brandValues.*|title=卡片中文標題|eyebrow=卡片英文標題|description=卡片介紹文字|image=卡片圖片
data-brandAdvantage:brandBenefits.*|number=卡片編號|title=卡片中文標題|englishTitle=卡片英文標題|description=卡片介紹文字|image=卡片圖片
data-brandAdvantage:brandFamilies.*|title=卡片中文標題|englishTitle=卡片英文標題|image=卡片圖片
data-builders:builderBrandCards.*|type=品牌狀態|title=品牌名稱|subtitle=卡片介紹文字|image=卡片圖片|logo=品牌標誌|href=卡片連結
data-catalogues:KITCHEN_CATALOGUES.*|title=卡片標題|description=卡片介紹文字|cover=卡片圖片|pdfUrl=型錄預覽與下載 PDF 檔案|downloadFilename=下載檔案名稱
data-franchise:franchiseAdvantages.*|number=卡片編號|title=卡片標題|summary=卡片介紹文字|image=卡片圖片|imageAlt=卡片圖片替代文字|features=特色說明|badge=標籤文字
data-franchise:franchiseMarketingStories.*|shortTitle=卡片小標|title=卡片標題|image=卡片圖片|excerpt=文章摘要（官網輪播未顯示）
data-franchise:franchiseQualifications.*|title=卡片標題|detail=卡片介紹文字|icon=圖示圖片
data-kitchenSeries:KITCHEN_SERIES_PAGES.*.cases.*|title=卡片標題|excerpt=卡片介紹文字|image=卡片圖片|url=卡片連結
data-kitchenSeries:KITCHEN_SERIES_PAGES.*.equipment.*|model=產品型號|name=產品名稱|image=產品圖片|route=產品連結
data-kitchenSeries:KITCHEN_SERIES_PAGES.*.finishes.*|name=色卡名稱|image=色卡圖片
data-kitchenStyles:KITCHEN_STYLES.*|zh=卡片中文標題|en=卡片英文標題|desc=卡片介紹文字|image=卡片圖片|route=卡片連結|available=開放此系列連結
data-productCatalogues:PRODUCT_CATALOGUES.*|title=卡片標題|description=卡片介紹文字|cover=卡片圖片|pdfUrl=型錄預覽與下載 PDF 檔案
data-service:serviceSteps.*|number=卡片編號|title=卡片標題|description=卡片介紹文字|expandedDescription=展開後介紹文字|icon=圖示圖片|emphasized=強調顯示
view-components-SiteHeader:leftNav.*.mega.*|label=卡片標題|image=卡片圖片|logo=品牌標誌|to=卡片連結
view-components-home-HomeGallery:cases.*|title=案例標題|store=門市名稱|image=卡片圖片|route=卡片連結（隨選取案例帶入）
view-components-home-HomeServices:services.*|n=卡片編號|alt=品牌名稱|excerpt=卡片介紹文字|img=卡片圖片|logo=品牌標誌|logoClass=標誌尺寸|captionTop=品牌標誌與介紹置於圖片上方|route=卡片連結
view-components-home-HomeStyleMarquee:styles.*|zh=卡片中文標題|en=卡片英文標題|logo=品牌標誌|images=卡片圖片集|route=卡片連結
view-components-home-LogoMarquee:logos.*|name=品牌名稱|src=品牌標誌|to=品牌連結
view-pages-builders-catalogues:catalogues.*|title=卡片標題|description=卡片介紹文字|cover=卡片圖片|pdfUrl=型錄預覽與下載 PDF 檔案
view-pages-builders-index:services.*|title=卡片標題|copy=卡片介紹文字|eyebrow=舊版服務英文標籤（目前未顯示）|label=舊版服務標語（目前未顯示）
view-pages-builders-index:strengths.*|value=卡片數據|lines=卡片介紹文字|background=卡片背景圖片
view-pages-builders-sakura-kitchen:series.*|name=卡片中文標題|subtitle=卡片英文標題|image=卡片圖片|images=卡片圖片集`.split('\n')
const cards=new Map()
function walk(s,id,path){
 if(s.cardEditor){
  if(s.fields.pdfUrl)assert.equal(s.fields.pdfUrl.format,'media',id)
  cards.set(id+':'+path,Object.entries(s.fields).filter(([k,f])=>!f.hidden).map(([k,f])=>k+'='+f.label).join('|'))
 }
 for(const [key,field] of Object.entries(s.fields||{}))walk(field,id,path+'.'+key)
 if(s.item)walk(s.item,id,path+'.*')
}
for(const f of fields)walk(f.schema,f.documentId,f.path)

assert.deepEqual([...cards].map(pair=>pair.join('|')).sort(),expected)
const nav=fields.filter(f=>f.b.id==='builder-series:品牌承諾導覽卡片')
assert.deepEqual(nav.map(f=>[f.path,f.label]),[
 ['copy.text15','卡片標題'],['copy.text16','卡片介紹文字'],['copy.field13','卡片圖片'],
 ['copy.field14','卡片圖片替代文字'],['copy.text17','按鈕文字'],['copy.field12','卡片連結'],
])
assert(nav[3].schema.imageReading && nav[5].schema.destination)
assert.deepEqual(fields.filter(f=>f.path.endsWith('previewLabel')).map(f=>f.label),Array(4).fill('卡片英文標籤'))
assert.equal(fields.find(f=>f.path==='copy.kitchenwareTitle')?.label,'卡片標題')
for(const id of ['custom-cases','data-storeCases']){
 const row=fields.find(f=>f.documentId===id&&f.schema.item?.fields?.cover).schema.item.fields
 assert.equal(row.title.label,'案例標題')
 assert.equal(row.cover.label,'案例列表封面')
}
const sample={fields:{image:{label:'照片'},extra:{label:'特殊欄位',readOnly:true},id:{hidden:true},title:{label:'區塊標題'}}}
presentCardFields('data-aboutUs','brandIdentities.*',sample)
assert.deepEqual(Object.keys(sample.fields),['id','title','image','extra'])
assert.deepEqual(sample.fields.extra,{label:'特殊欄位',readOnly:true})
assert.equal(sample.fields.image.positionLegacyLabel,'照片')
assert.equal(JSON.stringify(seed),original,'Editor metadata must not modify content or the source schema')
const css=readFileSync(new URL('../assets/css/admin.css',import.meta.url),'utf8')
for(const [key,size] of Object.entries({'label-size':14,'input-size':16,'field-gap':16,'control-gap':6})){
 const token='--cms-card-'+key
 assert(css.includes(token+':'+size+'px')&&css.includes('var('+token+')'),token)
}
console.log('PASS',pages.length,'editors,',cards.size,'card layouts, navigation, catalogues, case fields, style tokens and unchanged source')
