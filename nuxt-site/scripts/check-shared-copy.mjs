// Pure regression tests against the existing, pre-inheritance documents.
import assert from 'node:assert/strict'
import seed from '../shared/cms/seed.json' with {type:'json'}
import {copyChange,copyScope,productDoc,productFields,resolvedCopy,seriesDoc,seriesFields} from '../shared/cms/shared-copy.mjs'
import {builderPavilion,pavilionDoc,pavilionImpact} from '../shared/cms/pavilion-sharing.mjs'
import {fieldImpacts} from '../shared/cms/impact-targets.mjs'
import {pageEditor,pageBlocks} from '../shared/cms/page-editors.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {publicContent} from '../shared/cms/public-content.mjs'
import {checkPageBody} from '../server/cms/page-editors.mjs'
import {savedPublication,projectPublication} from '../server/cms/publication.mjs'
import {alignCatalogue,parseVersionBody,validate} from '../server/cms/content.mjs'

function fixture(id){
 const {data,schema:raw}=seed.find(d=>d.id===id)
 const schema=documentSchema(id,raw),draft=structuredClone(data)
 function check(page){
  validate(draft,schema)
  checkPageBody(pageEditor(page),id,data,draft,schema)
 }
 function select(page,keys=[]){
  const fields=pageBlocks(pageEditor(page),[{id,schema}]).flatMap(block=>block.fields)
  return savedPublication({id,body:draft,publishedBody:data,revision:7,schema:editingSchema(schema,id),title:page},fields,new Set(keys))
 }
 return {data,draft,check,select}
}

const source=[{id:'appliance',name:'新名稱'},{id:'new',name:'新品'}]
const old={items:[{id:'shine',name:'廚房'},{id:'appliance',name:'舊名稱',featured:true}]}
const aligned=alignCatalogue(source,old)
assert.deepEqual(aligned.items.map(item=>item.name),['新名稱','新品'])
assert.equal(aligned.items[0].featured,true)
assert.equal(alignCatalogue(source,null),null)
assert.deepEqual(projectPublication(aligned,aligned,aligned),aligned)
assert.equal(old.items[0].id,'shine')

const story=fixture(productDoc)
const storyBlock=key=>pageBlocks(pageEditor('products-'+key),seed).find(b=>b.name==='品牌介紹')
const sharedStory=['storyLabel','storyChineseTitle','storyEnglishFirst','storyEnglishSecond']
assert.deepEqual(storyBlock('shared').fields.map(f=>f.path),sharedStory.map(k=>'shared_'+k))
for(const brand of ['sakura','svago','teka']){
 const block=storyBlock(brand)
 assert.equal(block.previewPage,'/products/'+brand+'#sakura-product-story-title')
 assert.deepEqual(block.fields.map(f=>f.path.split('.').at(-1)),[...sharedStory,'storyEnglishThird','description','image','name'])
 const row=story.draft.PRODUCT_BRANDS[brand]
 const read=()=>resolvedCopy(productFields,story.draft,row)
 assert.deepEqual([...sharedStory,'storyEnglishThird'].map(key=>read()[key]),['Kitchen Appliances','廚房產品','Enjoy Kitchen','Living With',brand.toUpperCase()])
 row.storyEnglishThird='Other line'
 story.check('products-'+brand)
 assert.equal(read().storyEnglishThird,'Other line')
 assert.deepEqual(copyScope(productDoc,'PRODUCT_BRANDS.'+brand+'.storyEnglishThird',story.draft).targets.map(t=>t.href),[block.previewPage])
 assert.throws(()=>story.check('products-shared'))
 delete row.storyEnglishThird
 assert.equal(read().storyEnglishThird,row.name)
}
story.draft.shared_storyEnglishFirst='Enjoy Cooking'
story.check('products-shared')
story.draft.PRODUCT_BRANDS.svago.storyEnglishFirst='Custom'
const scope=copyScope(productDoc,'shared_storyEnglishFirst',story.draft,{teka:'/products/teka/example'})
assert.deepEqual(scope.targets.map(t=>t.href),['/products/sakura#sakura-product-story-title','/products/teka#sakura-product-story-title'])
assert.deepEqual(scope.retained,['SVAGO'])
assert.equal(resolvedCopy(productFields,story.draft,story.draft.PRODUCT_BRANDS.svago).storyEnglishFirst,'Custom')
delete story.draft.PRODUCT_BRANDS.svago.storyEnglishFirst
assert.equal(resolvedCopy(productFields,story.draft,story.draft.PRODUCT_BRANDS.svago).storyEnglishFirst,'Enjoy Cooking')
assert.deepEqual(story.draft.PRODUCT_BRANDS,story.data.PRODUCT_BRANDS)
console.log('PASS 廚電品牌介紹欄位順序、品牌名稱沿用、標題分行、自訂還原及發布位置')

const levels=fixture(productDoc)
const defaultsByLevel={allLabel:'全部產品',detailLabel:'產品介紹',storyLabel:'Kitchen Appliances',relatedLabel:'KITCHEN PRODUCT',relatedSuffix:'廚電'}
for(const [key,fallback] of Object.entries(defaultsByLevel)){
 const shared='shared_'+key, rows=levels.draft.PRODUCT_BRANDS
 assert.equal(resolvedCopy(productFields,levels.data,rows.teka)[key],fallback)
 levels.draft[shared]='共用設定'
 levels.check('products-shared')
 assert.equal(resolvedCopy(productFields,levels.draft,rows.svago)[key],'共用設定')
 rows.teka[key]='品牌自訂'
 assert.deepEqual(copyScope(productDoc,shared,levels.draft).retained,['TEKA'])
 assert.equal(resolvedCopy(productFields,levels.draft,rows.teka)[key],'品牌自訂')
 delete rows.teka[key]
 delete levels.draft[shared]
}
assert.deepEqual(levels.data,levels.draft)
const products=fixture(productDoc)
for(const key of ['shared','sakura','svago','teka']){
 const common=key==='shared', prefix=common?'shared_':'PRODUCT_BRANDS.'+key+'.'
 const block=pageBlocks(pageEditor('products-'+key),seed).find(b=>b.name===(common?'商品型錄':'商品頁型錄按鈕'))
 const start=block.fields.findIndex(f=>f.path===prefix+'catalogueButton')
 const fields=block.fields.slice(start,start+3)
 assert.deepEqual(fields.map(f=>[f.path,f.label]),[
  [prefix+'catalogueButton','按鈕文字'],[prefix+'catalogueDestination','按鈕連結'],[prefix+'catalogueDescription','介紹文字'],
 ])
 const draft=structuredClone(products.data),row=common?undefined:draft.PRODUCT_BRANDS[key]
 const values={catalogueButton:'查看型錄',catalogueDestination:'/catalogues/catalog#product-catalogue-list',catalogueDescription:'查看最新型錄與保養重點'}
 for(const [field,value] of Object.entries(values)){
  if(common)draft['shared_'+field]=value
  else row[field]=value
 }
 for(const f of fields)assert(copyChange(productDoc,f.path,products.data,draft).label.endsWith('商品型錄 › '+f.label))
 const copy=resolvedCopy(productFields,draft,row)
 for(const [field,value] of Object.entries(values))assert.equal(copy[field],value)
}
console.log('PASS 三品牌與共用設定的型錄按鈕文字、連結、介紹文字順序及變更摘要')
const defaults=resolvedCopy(productFields,{},undefined)
assert.deepEqual([defaults.catalogueTitle,defaults.catalogueFirst,defaults.catalogueLast,defaults.listEnglish,defaults.catalogueDestination],
 ['廚房商品型錄','Kitchen Product','Catalogues','Smart Kitchen Living','/catalogues/catalog'])
const legacy=structuredClone(products.data)
legacy.shared_catalogueEnglish='Home'
legacy.shared_catalogueAccent='Appliance'
legacy.shared_catalogueLast='Booklets'
Object.assign(legacy.PRODUCT_BRANDS.sakura,{catalogueEnglish:'Smart',catalogueDestination:'/existing'})
Object.assign(legacy.PRODUCT_BRANDS.svago,{catalogueAccent:'Design',catalogueLast:'Collection'})
const original=JSON.stringify(legacy)
const converted=parseVersionBody(productDoc,original)
assert.deepEqual(publicContent(productDoc,legacy),converted)
assert.equal(JSON.stringify(legacy),original)
assert.deepEqual(parseVersionBody(productDoc,JSON.stringify(converted)),converted)
assert.deepEqual(parseVersionBody(productDoc,'null'),null)
assert.equal(converted.PRODUCT_BRANDS.sakura.catalogueDestination,'/existing')
const prodSchema=documentSchema(productDoc,seed.find(s=>s.id===productDoc).schema)
validate(converted,prodSchema)
const lines={sakura:['Smart Appliance','Booklets'],svago:['Home Design','Collection'],teka:['Home Appliance','Booklets']}
for(const [brand,expected] of Object.entries(lines)){
 const row=converted.PRODUCT_BRANDS[brand],copy=resolvedCopy(productFields,converted,row)
 assert.deepEqual([copy.catalogueFirst,copy.catalogueLast],expected)
 assert.equal(copy.catalogueLabel,brand.toUpperCase()+' Product Catalogue')
 assert.equal(copy.previewLabel,'Catalogue Preview')
 const next=structuredClone(converted)
 next.PRODUCT_BRANDS[brand].catalogueLabel='Brand Book'
 checkPageBody(pageEditor('products-'+brand),productDoc,converted,next,prodSchema)
 assert.throws(()=>checkPageBody(pageEditor('products-shared'),productDoc,converted,next,prodSchema))
 const path='PRODUCT_BRANDS.'+brand+'.catalogueLabel',root='/products/'+brand
 assert.deepEqual(copyScope(productDoc,path,next,{[brand]:root+'/item/1'}).targets.map(t=>t.href),
   [root+'/all#product-catalogue-heading',root+'/item/1#product-catalogue-heading'])
}
assert.deepEqual(copyScope(productDoc,'shared_catalogueFirst',converted).retained,['SAKURA 廚電','SVAGO'])
delete converted.PRODUCT_BRANDS.sakura.catalogueFirst
assert.equal(resolvedCopy(productFields,converted,converted.PRODUCT_BRANDS.sakura).catalogueFirst,'Home Appliance')
console.log('PASS 型錄兩段標題、舊版片段與連結、品牌標籤、沿用及列表與內頁定位')
const {draft:p}=products
const sakura=p.PRODUCT_BRANDS.sakura
sakura.catalogueDestination=defaults.catalogueDestination
products.check('products-sakura')
assert.throws(()=>products.check('products-teka'))
assert.throws(()=>products.check('products-shared'))
Object.assign(p,{shared_catalogueTitle:'新標題',shared_catalogueDestination:'/new',shared_catalogueDescription:'尚未公開'})
const shared=products.select('products-shared').options
assert.equal(shared.length,3)
const chosen=shared.filter(o=>!o.changes.some(c=>c.path==='shared_catalogueDescription')).map(o=>o.key)
assert.equal(chosen.length,2)
const published=products.select('products-shared',chosen).target
assert.equal(published.shared_catalogueDescription,undefined)
assert.deepEqual(published.PRODUCT_BRANDS,products.data.PRODUCT_BRANDS)
assert.equal(products.select('products-sakura').options.length,1)
assert.deepEqual(products.select('products-teka',chosen).target,products.data)
assert.deepEqual(copyScope(productDoc,'shared_catalogueTitle',p).included,['SAKURA 廚電','SVAGO','TEKA'])
assert.deepEqual(copyScope(productDoc,'shared_catalogueDestination',p).retained,['SAKURA 廚電'])
assert.equal(resolvedCopy(productFields,p,sakura).catalogueDestination,defaults.catalogueDestination)
sakura.catalogueDescription=''
delete sakura.catalogueDestination
assert.equal(resolvedCopy(productFields,p,sakura).catalogueDescription,'')
assert.equal(resolvedCopy(productFields,p,sakura).catalogueDestination,'/new')
assert.deepEqual(copyScope(productDoc,'shared_catalogueDescription',p).retained,['SAKURA 廚電'])
delete sakura.catalogueDescription
assert.equal(resolvedCopy(productFields,p,sakura).catalogueDescription,'尚未公開')
products.check('products-shared')
p.shared_catalogueDestination=''
assert.throws(()=>products.check('products-shared'),/不可空白/)
p.shared_catalogueDestination='javascript:alert(1)'
assert.throws(()=>products.check('products-shared'))
console.log('PASS 三品牌逐欄沿用、同值自訂、留白、恢復、分批發布及跨品牌限制')

const series=fixture(seriesDoc)
assert.deepEqual(Object.values(resolvedCopy(seriesFields,{},undefined)),['探索設計案例','探索廚房美學','廚電配備','板材顏色選擇','立即預約','廚房電器推薦','風格廚房實例','探索設計靈感'])
series.draft.shared_appliancesLabel='專屬配備'
const pages=series.draft.KITCHEN_SERIES_PAGES
const equipped=pages.filter(item=>item.suites.some(suite=>suite.equipment?.length))
assert(equipped.length && equipped.length<pages.length)
equipped[0].appliancesLabel='自訂配備'
series.check('series')
const appliances=copyScope(seriesDoc,'shared_appliancesLabel',series.draft)
assert.deepEqual(appliances.retained,[equipped[0].name])
assert.equal(appliances.hidden.length,pages.length-equipped.length)
assert.equal(copyScope(seriesDoc,'shared_moreCasesLabel',series.draft).included.length,pages.filter(row=>!row.cases?.length).length)
assert.equal(series.select('series').options.length,2)
console.log('PASS 系列共用標題與有無配備、案例的顯示條件')

const halls=fixture(pavilionDoc)
const hall=halls.draft.brandPavilions[0]
hall.builder_hours='建商專區時間'
halls.check('builders')
assert.throws(()=>halls.check('pavilions'))
hall.address='共用新地址'
assert.throws(()=>halls.check('builders'))
assert.equal(builderPavilion(hall).hours,'建商專區時間')
assert.equal(builderPavilion(hall).address,'共用新地址')
assert.deepEqual(pavilionImpact('brandPavilions.0.hours',halls.draft).targets.map(t=>t.href),['/about/exhibition#pavilion-tab-'+hall.id])
assert.equal(pavilionImpact('brandPavilions.0.address',halls.draft).targets.length,2)
for(const page of ['builders','pavilions']){
 const {options}=halls.select(page)
 assert.equal(options.length,1)
 const {target}=halls.select(page,[options[0].key])
 assert.equal(target.brandPavilions[0].builder_hours,page==='builders'?hall.builder_hours:undefined)
 assert.equal(target.brandPavilions[0].address,page==='builders'?halls.data.brandPavilions[0].address:hall.address)
}
const reverted=structuredClone(halls.draft)
delete reverted.brandPavilions[0].builder_hours
assert.deepEqual(projectPublication(halls.draft,halls.draft,reverted),reverted)
assert.equal(builderPavilion(reverted.brandPavilions[0]).hours,hall.hours)
console.log('PASS 品牌館與建商專區逐欄自訂、影響範圍與草稿隔離')

const impacts=(documentId,path,context={},rowId)=>fieldImpacts({documentId,path,rowId},context).map(t=>t.href)
const booking='view-pages-gallery-slug-'
assert(!impacts(booking,'copy.text1').some(u=>u.startsWith('/design-inspiration')))
assert(impacts(booking,'copy.field1').some(u=>u.startsWith('/design-inspiration')))
assert.equal(impacts('data-franchise','FRANCHISE_FORM_URL').length,3)
assert.equal(impacts('data-franchise','FRANCHISE_FORM_URL',{supportDestination:'/local'}).length,2)
assert.deepEqual(impacts('data-productCatalogues','PRODUCT_CARE_CATEGORIES.0.name'),['/catalogues/catalog#product-care-title'])
for(const [field,count] of [['title',1],['cover',2],['pdfUrl',1]]){
 assert.equal(impacts('data-productCatalogues','PRODUCT_CATALOGUES.0.'+field,{},'kitchenware-2026').length,count)
}
assert.deepEqual(publicContent('shared-case-booking',{copy:{field1:'/apply',text1:'個別文字'}}),{copy:{field1:'/apply'}})
assert.deepEqual(publicContent('shared-news-navigation',{newsCategories:[],newsOverviewEntry:{},other:'隱藏'}),{newsCategories:[],newsOverviewEntry:{}})
console.log('PASS 分辨案例預約文字與網址、加盟例外、型錄素材與問答、下架後公開範圍')
