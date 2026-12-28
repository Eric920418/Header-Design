import {syncBreakdown,syncGroups} from '../shared/cms/product-sync.mjs'
import assert from 'node:assert/strict'
import {previewFocus,previewLocation} from '../shared/cms/preview-focus.mjs'
import {libraryIndex,projectSeries,seriesListKind,sourceFor,sourceValue} from '../shared/cms/series-sources.mjs'
import {checkReferences} from '../server/cms/series-sources.mjs'
import {HOME_GALLERY_ID,galleryCaseEntry} from '../shared/cms/gallery-cases.mjs'

for(const [block,path] of [['首頁品牌影片','/#brand-promise'],['服務介紹影片','/service-process#service-brand-video'],['加盟夥伴影片','/franchising/intro#franchise-story-title']])
 assert.equal(previewLocation('/','visuals:'+block),path)
assert.equal(previewFocus({cmsFocus:'empty'},'stores'),'')
const preview={cmsPreview:'page:stores',cmsFocus:'empty',cmsDraft:'draft'}
assert.equal(previewFocus(preview,'stores'),'empty')
assert.equal(previewFocus(preview,'inspiration'),'')
assert.equal(previewLocation('/gallery#gallery-filter-title','stores:無符合門市提示'),'/gallery?cmsFocus=empty#gallery-filter-title')
assert.equal(previewLocation('/design-inspiration','inspiration:頁面共用設定','copy.text9'),'/design-inspiration?cmsFocus=empty')
assert.equal(previewLocation('/','menu:手機選單文字'),'/?cmsFocus=mobile-menu')
const selection=(path,index,value)=>({path,index,value})
assert.equal(previewLocation('/about/exhibition','pavilions:品牌館地址與時間','',selection('brandPavilions',2,{id:'kaohsiung'})),'/about/exhibition#pavilion-tab-kaohsiung')
assert.match(previewLocation('/about/introduce','about:品牌歷程','',selection('brandHistory',2,{year:'1994'})),/cmsFocus=2#about-history-carousel/)
assert.match(previewLocation('/catalogues/catalog','product-catalogue:清潔與保養問答','',selection('PRODUCT_CARE_CATEGORIES',2), '','PRODUCT_CARE_CATEGORIES.2.questions.3'),/cmsFocus=2-3#product-care-title/)
assert.match(previewLocation('/about/advantage','advantage:品牌優勢問答','brandAdvantageFaqGroups.1.items.2.answer',selection('brandAdvantageFaqGroups',1)),/cmsFocus=1-2/)
assert.equal(previewLocation('/products/sakura','products-sakura:商品清單'),'/products/sakura')

const id='data-kitchenSeries'
assert.equal(seriesListKind(id,'KITCHEN_SERIES_PAGES.9.suites.2.equipment'),'suite')
assert.equal(seriesListKind(id,'KITCHEN_SERIES_PAGES.0.cases'),'cases')
assert.equal(seriesListKind('custom-cases','items'),'')
const p={model:'G2926G',name:'玻璃檯面爐',image:'image',route:'/products/sakura/item/80339'}
const c={slug:'abc',title:'案例',image:'photo',store:'門市',route:'/gallery/abc'}
const library=libraryIndex([p],[c])
const legacy={...p,route:'',name:'舊名稱'}
const unmatched={...legacy,model:'old'}
const before={KITCHEN_SERIES_PAGES:[{slug:'k',equipment:[legacy,unmatched],cases:[{url:'https://example.org/legacy'}],suites:[{id:'s',equipment:['G2926G 舊名稱']}]}]}
const body=structuredClone(before),page=body.KITCHEN_SERIES_PAGES[0]
projectSeries(body,library)
assert.deepEqual(page.equipment,[p,unmatched])
assert.deepEqual(page.suites[0].equipment,['G2926G 玻璃檯面爐'])
assert.equal(sourceFor('equipment',legacy,libraryIndex([p,{...p,route:'other'}],[])),null)
assert.equal(sourceFor('equipment',p,libraryIndex([{...p,route:'other'}],[])),undefined)
assert.equal(before.KITCHEN_SERIES_PAGES[0].equipment[0].name,'舊名稱')
const after=structuredClone(before), row=after.KITCHEN_SERIES_PAGES[0]
row.equipment=[unmatched,sourceValue('equipment',p)]
row.cases.push(sourceValue('cases',c))
row.suites[0].equipment=[sourceValue('suite',p)]
checkReferences(id,before,after,library)
const denied=(fn)=>assert.throws(fn,e=>e.statusCode===403)
for(const [item,key] of [[row.equipment[1],'model'],[row.equipment[1],'name'],[row.equipment[1],'route'],[row.equipment[1],'image'],[row.cases[0],'url'],[row.cases[1],'title'],[row.suites[0].equipment,0]]){
 const prev=item[key]
 item[key]='tampered'
 denied(()=>checkReferences(id,before,after,library))
 item[key]=prev
}
const home={cases:[galleryCaseEntry(c)]}
checkReferences(HOME_GALLERY_ID,home,{cases:[{...home.cases[0],image:'custom'}]},library)
for(const key of ['store','title','route'])denied(()=>checkReferences(HOME_GALLERY_ID,home,{cases:[{...home.cases[0],[key]:'other'}]},library))
// Count a product once, even when the source assigns multiple categories.
const classes=[
 {id:6,parentId:83300,name:'除油煙機'},{id:7,parentId:83300,name:'瓦斯爐'},
 {id:100,parentId:6,name:'--- 斜背式'},{id:83100,parentId:83300,name:'水槽'}
]
const source=[
 {id:'1',classPath:'83300,6,100,100',price:8900},
 {id:'2',classPath:'83100'}, {id:'3',classPath:'7,6'}, {id:'4',classPath:'83300,999999'}
]
const {rows,order}=syncBreakdown('sakura',classes,source)
assert.deepEqual(rows['1'],{category:'除油煙機',home:true,path:'除油煙機 › 斜背式',price:8900})
assert.equal(rows['2'].price,null)
assert.deepEqual(syncGroups(Object.values(rows),order).map(g=>[g.home,g.title,g.items.length]),[
 [true,'除油煙機',2],[false,'水槽',1],[false,'未對應分類',1]
])
for(const [brand,parentId] of [['teka',83312],['svago',81002]]){
 const brandData=syncBreakdown(brand,[{id:6,name:'烤箱',parentId}],[{id:1,classPath:parentId+',6'}])
 assert.equal(brandData.rows[1].home,true)
 assert.equal(brandData.rows[1].path,'烤箱')
}
console.log('PASS: scoped states, nested questions, legacy preservation, ambiguous models and read-only source references')
