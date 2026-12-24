import {fieldLocationPresentation,fieldLocationTarget,fieldLocationDefinitions} from '../shared/cms/field-locations.mjs'
import {imageDescriptionTitle,imageDescriptionHelp,auxiliaryFieldLabel,auxiliarySettingsTitle,auxiliarySettingsHelp} from '../shared/cms/auxiliary-labels.mjs'
import {builderSeriesDocument,builderSeriesHeadingFields} from '../shared/cms/builder-common.mjs'
import {builderBrandHeadingDocument,builderBrandHeadingFields} from '../shared/cms/builder-brands.mjs'
import {franchiseNewsDocument,franchiseNewsHeadingFields} from '../shared/cms/franchise-news-headings.mjs'
import {franchiseFaqDocument,franchiseFaqHeadingFields} from '../shared/cms/franchise-faq.mjs'
import {franchiseMarketingDocument,franchiseMarketingHeadingFields} from '../shared/cms/franchise-marketing.mjs'
import {franchiseInvitationDocument,franchiseInvitationTitleField} from '../shared/cms/franchise-invitation.mjs'
import {franchiseAdvantagesDocument,franchiseAdvantageHeadingFields,franchiseAdvantageAnchor} from '../shared/cms/franchise-advantages.mjs'
import {franchisePartnersDocument,franchisePartnerHeadingFields} from '../shared/cms/franchise-partners.mjs'
import {serviceHeadingDocument,serviceHeadingFields} from '../shared/cms/service-headings.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resourceGuide,resourceSearchText,editingSchema,homeResources} from '../shared/cms/presentation.mjs'
import {HOME_PROJECT_ID,HOME_SERVICES_ID,HOME_PROMISE_ID,homeProjectHeading,homeServicesHeading,remainingHomeHeadings} from '../shared/cms/home-headings.mjs'
import {pageBlocks,pageEditor,pageEditors} from '../shared/cms/page-editors.mjs'
import copyFields from '../shared/cms/presentation-copy.json' with {type:'json'}
import {checkPageBody} from '../server/cms/page-editors.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {newsBreadcrumb} from '../shared/cms/page-breadcrumbs.mjs'
import {fieldImpacts} from '../shared/cms/impact-targets.mjs'
import {linkSetting} from '../shared/cms/link-settings.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url),'utf8'))
const aliases=new Set(['data-news','data-latestArticles','data-activityArticles','data-mediaVideos','data-kitchenGuides','data-kitchenGuideDetails'])
const docs=seed.filter(d=>!aliases.has(d.id)),ids=new Set(docs.map(d=>d.id))
let fields=0
function verify(doc){
 const original=JSON.stringify(doc.schema),guide=resourceGuide(doc.id)
 assert(guide,`Missing guide: ${doc.id}`);assert.equal(guide.location.length,3)
 for(const label of [guide.title,...guide.location])assert(/[\u4e00-\u9fff]/.test(label),`Not a readable Chinese label: ${doc.id} ${label}`)
 assert(guide.impacts.length);for(const item of [{href:guide.href},...guide.impacts])assert(/^\/(?!\/)/.test(item.href),`Location must open this website: ${doc.id}`)
 for(const related of guide.related||[])assert(ids.has(related),`Broken editor link: ${doc.id} → ${related}`)
 const schema=editingSchema(doc.schema,doc.id)
 function walk(s,path='',hidden=false){hidden||=s.hidden||Object.hasOwn(s,'fixed');if(path&&!hidden){fields++;assert(!s.unmapped,`Missing label: ${doc.id}:${path}`);assert(/[\u4e00-\u9fff]/.test(s.label),`Not Chinese: ${doc.id}:${path}`);assert(!/朗讀|輔助閱讀/.test(s.label),'Ambiguous auxiliary label: '+s.label);assert(s.label.length<=45,`Label contains prose: ${doc.id}:${path}`);assert(!/(?:^|\b)(?:text\d+|field\d+|asset_[a-f0-9]+)(?:$|\b)/.test(s.label))}for(const[k,v]of Object.entries(s.fields||{}))walk(v,path?path+'.'+k:k,hidden);if(s.item)walk(s.item,path+'.*',hidden)}
 walk(schema);assert.equal(JSON.stringify(doc.schema),original,'Presentation must never mutate the persisted schema')
 if(doc.id.startsWith('view-')){
  const guideCopies=schema.fields?.copy?.fields||{}
  for(const[key,s]of Object.entries(guideCopies))if(!s.hidden){const value=doc.data.copy?.[key]?.trim();if(value?.length>25)assert.notEqual(s.label,value,'Do not use an entire original paragraph as a field name')}
 }
}
for(const doc of docs)verify(doc)
assert.equal(homeResources.length,8)
const galleryCopy=editingSchema(seed.find(d=>d.id==='view-components-home-HomeGallery').schema,'view-components-home-HomeGallery').fields.copy
assert.equal(galleryCopy.label,'標題與按鈕設定')
assert.deepEqual(['text2','text3','field4','text5'].map(key=>galleryCopy.fields[key].label),['區塊英文標籤','區塊中文主標題','按鈕連結','按鈕文字'])
assert.equal(Object.keys(galleryCopy.fields)[Object.keys(galleryCopy.fields).indexOf('text5')+1],'field4')
const blocks=pageEditors.flatMap(page=>pageBlocks(page,seed))
const visualSource=seed.find(d=>d.id==='site-visuals'),visualBefore=JSON.stringify(visualSource)
const visualsPage=pageEditor('visuals'),franchisePage=pageEditor('franchise')
const visualsBlocks=pageBlocks(visualsPage,seed),visualEditSchema=editingSchema(visualSource.schema,'site-visuals')
assert.deepEqual(visualsBlocks.map(b=>b.name),['共用主視覺背景','首頁品牌影片','加盟夥伴影片','品牌館影片','服務介紹影片'])
const rootFields=visualsBlocks[0].fields
assert.deepEqual(rootFields.map(f=>[f.path,f.schema.sharedSetting.href]),[
 ['images.asset_7692def0','/news#news-page-title'],
 ['images.asset_44761f00','/service-process#service-page-title'],
 ['images.asset_809f4bbe','/about/advantage#brand-h8-title'],
])
assert.equal(visualsBlocks[0].href,'/news#news-page-title')
assert.match(rootFields[1].schema.help,/關於我們.*服務流程.*最新消息文章內頁/)
assert.match(rootFields[2].schema.help,/桌機/)
assert.deepEqual(blocks.find(b=>b.id==='service:主視覺標題').heroEditing.block,visualsBlocks[0].id)
assert.deepEqual(fieldImpacts({documentId:visualSource.id,path:'images.asset_44761f00'}).map(target=>target.href),[
 '/service-process#service-page-title','/about/introduce#about-us-page-title','/news/latest/kaohsiung_opening#article-breadcrumb',
])
const visualSchema=documentSchema(visualSource.id,visualSource.schema)
const updateImage=key=>({...visualSource.data,images:{...visualSource.data.images,[key]:'/example-test-image.webp'}})
for(const key of ['asset_7a7fece6','asset_39582b0b','asset_18ed1982','asset_52e702e4','asset_d0922f9d','asset_82b9dd3e','asset_38bb39f2','asset_98d304fd','asset_9b0c0f62','asset_73c853de']){
 assert(visualEditSchema.fields.images.fields[key].hidden,key)
 assert(!blocks.some(b=>b.fields.some(f=>f.documentId===visualSource.id&&f.path==='images.'+key)),key)
 assert.throws(()=>checkPageBody(visualsPage,visualSource.id,visualSource.data,updateImage(key),visualSchema),/頁面以外/)
}
for(const [key,section] of [['asset_b3dcb152','加盟邀請'],['asset_1795db00','總部支援']]){
 assert(blocks.find(b=>b.id==='franchise:'+section).fields.some(f=>f.documentId===visualSource.id&&f.path==='images.'+key))
 assert.doesNotThrow(()=>checkPageBody(franchisePage,visualSource.id,visualSource.data,updateImage(key),visualSchema))
 assert.throws(()=>checkPageBody(visualsPage,visualSource.id,visualSource.data,updateImage(key),visualSchema),/頁面以外/)
}
for(const [key,section] of [['asset_7692def0','共用主視覺背景'],['asset_44761f00','共用主視覺背景'],['asset_809f4bbe','共用主視覺背景'],['asset_daa09d8d','品牌館影片']]){
 assert(visualsBlocks.find(b=>b.name===section).fields.some(f=>f.path==='images.'+key))
 assert.doesNotThrow(()=>checkPageBody(visualsPage,visualSource.id,visualSource.data,updateImage(key),visualSchema))
}
assert.equal(JSON.stringify(visualSource),visualBefore,'Editor changes must preserve stored schema and image values')
console.log('PASS shared hero image destinations, fixed decorations, scoped banner and video cover editing, and preserved original data')
const builderReadingGroups={
 '主視覺標題':{group:'主視覺',fields:{field2:'主圖片辨識名稱',field5:'英文品牌標誌辨識名稱',field7:'中文品牌標誌辨識名稱',text3:'品牌頁首區域辨識名稱'}},
 '品牌承諾導覽卡片':{group:'品牌承諾導覽卡片',fields:{field14:'卡片圖片辨識名稱'}},
 '品牌優勢':{group:'品牌優勢',fields:{field23:'品牌優勢圖片辨識名稱'}},
}
const builderReadingLabels={}
for(const [block,{group,fields}] of Object.entries(builderReadingGroups)){
 const controls=blocks.find(b=>b.id==='builder-series:'+block).fields.filter(f=>f.schema.readingGroup)
 assert.deepEqual(controls.map(f=>[f.path,f.label]),Object.entries(fields).map(([key,label])=>['copy.'+key,label]))
 assert(controls.every(f=>f.schema.advanced&&f.schema.readingGroup===group))
 assert.equal(auxiliarySettingsTitle(group),group+'無障礙設定（進階）')
 assert.match(auxiliarySettingsHelp(group),/螢幕閱讀器.*無法載入/)
 for(const field of controls)builderReadingLabels[field.path]=field.label
}
const builderIndexReadingGroups={
 'SAKURA iCare':{'copy.text24':'iCare 區塊辨識名稱','copy.field29':'iCare 圖片辨識名稱'},
 'HOME IN ONE':{'copy.homeOneBannerAlt':'HOME IN ONE 橫幅辨識名稱','copy.homeOneServicesAlt':'三項服務合圖辨識名稱'},
}
const builderIndexPage=pageEditor('builders')
const builderIndexBlocks=pageBlocks(builderIndexPage,seed.filter(d=>builderIndexPage.ids.includes(d.id)).map(d=>({...d,schema:documentSchema(d.id,d.schema)})))
for(const [group,labels] of Object.entries(builderIndexReadingGroups)){
 const fields=builderIndexBlocks.find(b=>b.id==='builders:'+group).fields.filter(f=>f.schema.readingGroup)
 assert.deepEqual(fields.map(f=>[f.path,f.label]),Object.entries(labels))
 assert(fields.every(f=>f.schema.advanced&&f.schema.readingGroup===group))
 assert.match(auxiliarySettingsHelp(group),/螢幕閱讀器.*無法載入/)
}
const franchiseImageLabels=new Map()
for(const [group,path,label,subject] of [
 ['加盟資料下載入口','copy.field54','封面圖片辨識名稱','封面圖片'],
 ['加盟流程與辦法','copy.field45','流程圖辨識名稱','流程圖內容'],
]){
 const fields=blocks.find(b=>b.id==='franchise:'+group).fields.filter(f=>f.schema.readingGroup)
 assert.deepEqual(fields.map(f=>[f.path,f.label]),[[path,label]])
 const [field]=fields
 assert.equal(field.schema.readingGroup,group)
 assert.equal(field.schema.singleLine,false)
 assert.equal(auxiliarySettingsTitle(group),group+'無障礙設定（進階）')
 assert(auxiliarySettingsHelp(group).startsWith('供使用者裝置上的螢幕閱讀器辨識「'+group+'」的'+subject+'。'))
 assert.match(auxiliarySettingsHelp(group),/圖片無法載入/)
 franchiseImageLabels.set(field,label)
}
for(const field of blocks.flatMap(block=>block.fields)){
 if(!/替代文字/.test(copyFields[field.documentId]?.[field.path]?.label||''))continue
 assert(field.schema.imageReading&&(field.schema.advanced||field.schema.inlineReading),field.documentId+':'+field.path)
 const label=franchiseImageLabels.get(field)??(field.documentId==='view-pages-builders-sakura-kitchen'?builderReadingLabels[field.path]
  :field.documentId==='view-pages-builders-index'&&builderIndexReadingGroups['SAKURA iCare'][field.path])
 if(label)assert.equal(field.label,label)
 else assert.match(field.label,/替代文字/)
 assert.match(field.searchTerms,/圖片說明/)
}
const pavilionFields=blocks.find(block=>block.id==='builders:品牌館資訊與預約').fields.find(f=>f.path==='brandPavilions').schema.item.fields
assert(pavilionFields.alt.imageReading)
assert.equal(pavilionFields.alt.label,'品牌館照片辨識名稱')
assert.equal(pavilionFields.alt.readingGroup,'品牌館照片')
assert.equal(pavilionFields.address.label,'品牌館地址')
assert(!pavilionFields.address.imageReading)
assert.match(auxiliarySettingsHelp(pavilionFields.alt.readingGroup),/螢幕閱讀器.*無法載入/)
const publicPavilionEditor=blocks.find(block=>block.id==='pavilions:品牌館地址與時間').fields.find(f=>f.path==='brandPavilions').schema.item.fields
assert.equal(publicPavilionEditor.address.label,pavilionFields.address.label)
assert.equal(publicPavilionEditor.alt.label,pavilionFields.alt.label)
assert.equal(publicPavilionEditor.alt.readingGroup,pavilionFields.alt.readingGroup)
assert(publicPavilionEditor.alt.imageReading)
assert(blocks.find(block=>block.id==='builders:品牌館資訊與預約').fields.some(f=>f.path==='copy.text39'&&!f.schema.advanced),'Visible booking copy stays in the main form')
const heroFields=blocks.find(block=>block.id==='home:主視覺輪播').fields.filter(f=>f.path.startsWith('copy.')&&!f.schema.advanced)
assert.deepEqual(heroFields.slice(0,6).map(f=>f.path),['copy.text6','copy.text7','copy.text8','copy.text9','copy.field5','copy.text10'])
assert(heroFields[4].searchTerms.includes('圓形按鈕前往頁面'))
let destinations=0
for(const block of blocks){
 const fields=block.fields.filter(f=>f.schema.type!=='array')
 for(const [i,field] of fields.entries()){
  if(!field.schema.destinationAfter)continue
  destinations++
  assert.equal(field.label,linkSetting(field.documentId,field.path)?.label)
  const prior=fields[i-1]
  assert.equal(prior?.documentId+':'+prior?.path,field.schema.destinationAfter,block.id)
 }
}
assert.equal(destinations,22,'Fifteen article-local destinations are consolidated into the shared overview entry and category tags')
const mediaUrlLabels={
 'site-visuals:brandVideoSrc':'首頁品牌承諾影片網址（MP4）',
 'site-visuals:serviceVideoSrc':'服務流程影片網址（MP4）',
 'data-franchise:FRANCHISE_BROCHURE_URL':'加盟型錄 PDF 連結',
}
function checkDestinationLabel(schema,id,path){
 if(schema.hidden||Object.hasOwn(schema,'fixed'))return
 if(schema.format==='url'){
  const fileLabel=mediaUrlLabels[id+':'+path]
  const setting=linkSetting(id,path)
  assert(fileLabel||setting,id+':'+path+' needs an explicit button or link purpose')
  assert.equal(schema.label,fileLabel||setting.label,id+':'+path)
  assert.equal(!!schema.destination,!fileLabel,id+':'+path)
 }
 for(const [key,field] of Object.entries(schema.fields||{}))checkDestinationLabel(field,id,path+'.'+key)
 if(schema.item)checkDestinationLabel(schema.item,id,path+'.*')
}
for(const b of blocks)for(const f of b.fields)checkDestinationLabel(f.schema,f.documentId,f.path)
const logoField=blocks.find(b=>b.id==='home:集團品牌標誌').fields.find(f=>f.path==='logos')
assert.equal(logoField.schema.item.fields.to.label,'集團品牌標誌連結')
assert(logoField.searchTerms.includes('按鈕連結'))
const footerField=blocks.find(b=>b.id==='footer:數位展板與社群連結').fields.find(f=>f.path==='copy.field4')
assert.equal(footerField.schema.help,'數位展板')
const footerGroups=blocks.find(b=>b.id==='footer:網站地圖與隱私權入口').fields.find(f=>f.path==='sitemapGroups')
assert.deepEqual(footerGroups.schema.item.fields.links.item.itemLabels,['頁尾網站地圖項目文字','頁尾網站地圖項目連結'])
const styleSchema=editingSchema(seed.find(d=>d.id==='view-components-home-HomeStyleMarquee').schema,'view-components-home-HomeStyleMarquee').fields.styles
assert.equal(styleSchema.label,'設計風格')
assert.equal(styleSchema.rowLabel,'zh')
assert.equal(styleSchema.rowImage,'images')
assert.equal(styleSchema.item.fields.route.label,'設計風格選項連結')
assert(styleSchema.item.fields.route.autoDestination)
assert(editingSchema(seed.find(d=>d.id==='view-components-home-HomeStyleMarquee').schema,'view-components-home-HomeStyleMarquee').fields.copy.hidden,'Preview teleport target is a template setting, not editable website copy')
const storeSchema=editingSchema(seed.find(d=>d.id==='view-components-home-HomeStoreLocation').schema,'view-components-home-HomeStoreLocation')
assert.equal(storeSchema.fields.regions.label,'地區與縣市設定')
assert(storeSchema.fields.regions.hidden)
assert.equal(storeSchema.fields.stores.label,'門市')
assert.equal(storeSchema.fields.stores.idGenerator,'store')
assert.equal(storeSchema.fields.stores.item.editor,'store-location')
assert(storeSchema.fields.stores.item.fields.id.readOnly)
assert.equal(storeSchema.fields.stores.item.fields.region.label,'區域')
assert.equal(storeSchema.fields.stores.item.fields.city.label,'縣市')
assert(!editingSchema(seed.find(d=>d.id==='data-storeCases').schema,'data-storeCases').fields.regionCities.hidden,'The separate case store region editor stays available')
assert(resourceGuide('data-storeCases').impacts.some(i=>i.href==='/design-inspiration'),'The server also merges store cases into design inspiration')
assert(resourceGuide('site-visuals').impacts.some(i=>i.href==='/about/exhibition'),'The brand video is also used in the brand pavilion hero')
const brands=editingSchema(seed.find(d=>d.id==='view-components-home-HomeServices').schema,'view-components-home-HomeServices').fields.services
assert.equal(brands.label,'廚電品牌')
assert.equal(brands.rowLabel,'alt','Brand captions follow the actual brand field, including after sorting')
assert.equal(brands.item.fields.n.label,'顯示編號')
assert.equal(brands.item.fields.img.label,'產品圖片')
assert.equal(brands.item.fields.logo.label,'品牌標誌')
assert.equal(brands.item.fields.logo.previewTone,'dark')
assert.equal(brands.item.fields.logoClass.label,'標誌尺寸')
assert(!brands.item.fields.logoClass.hidden)
assert.equal(brands.item.fields.logoClass.enum.length,brands.item.fields.logoClass.optionLabels.length)
assert.equal(brands.item.fields.captionTop.label,'品牌標誌與介紹置於圖片上方')
assert(brands.item.fields.captionTop.help.includes('569px'))
assert.equal(brands.item.fields.alt.label,'品牌名稱')
assert(!brands.item.fields.alt.imageReading)
assert.equal(brands.item.fields.route.label,'廚電品牌卡片連結')
assert(brands.item.fields.route.autoDestination)
for(const brand of seed.find(d=>d.id==='view-components-home-HomeServices').data.services)assert(brands.item.fields.logoClass.enum.includes(brand.logoClass),'Existing brand sizes must retain their original values')
for(const [name,title]of [['HomeServices','廚房產品'],['HomeGallery','設計案例'],['HomeStyleMarquee','設計風格']]){
 const guide=resourceGuide('view-components-home-'+name)
 assert.equal(guide.tabTitle,title)
 assert(guide.title.startsWith(title+'・'))
 assert.equal(guide.location[1],title)
 assert(guide.impacts.some(i=>i.label==='首頁 → '+title))
}
const cards=docs.find(d=>d.id==='data-kitchenStyles')
assert.equal(resourceGuide(cards.id).title,'設計系列導覽')
assert(resourceSearchText(cards).includes('設計系列導覽'))
assert(resourceSearchText(cards).includes('首頁'));assert(resourceSearchText(cards).includes('品牌系列'))
assert.equal(resourceGuide(cards.id).href,'/#kitchen-series')
assert(resourceGuide(cards.id).impacts.some(i=>i.label.includes('全站主選單')))
assert(resourceGuide('view-components-home-HomeProject').related.includes(cards.id))
assert.equal(editingSchema(cards.schema,cards.id).fields.KITCHEN_STYLES.item.fields.image.label,'卡片圖片')
for(const id of ['view-pages-news-latest-slug-','view-pages-news-activities-slug-','view-pages-news-video-slug-','view-pages-gallery-slug-','view-pages-knowledge-design-slug-','view-pages-design-inspiration-id-'])assert.notEqual(resourceGuide(id).href,'/','Shared detail editor must not link to the homepage')
const root=new URL('../',import.meta.url)
const files={...Object.fromEntries(homeResources.map(id=>[id,'components/home/'+id.slice('view-components-home-'.length)+'.vue'])),'view-components-SiteHeader':'components/SiteHeader.vue','view-components-SiteFooter':'components/SiteFooter.vue','view-components-FloatingButtons':'components/FloatingButtons.vue'}
const viewPaths=['about/advantage','about/exhibition','about/introduce','builders/catalogues','builders/index','builders/sakura-kitchen','catalogues/catalog','catalogues/kitchenware-catalog','design-inspiration/[id]','design-inspiration/index','franchising/download','franchising/form','franchising/intro','gallery/[slug]','gallery/index','knowledge/design/[slug]','knowledge/design/systemcabinet','knowledge/index','news/activities/[slug]','news/activities/index','news/index','news/latest/[slug]','news/latest/index','news/video/[slug]','news/video/index','privacy','service-process']
for(const file of viewPaths)files['view-pages-'+file.replace(/[^a-zA-Z0-9]+/g,'-')]='pages/'+file+'.vue'
for(const[id,file]of Object.entries(files)){
 if(id==='view-components-FloatingButtons')continue // Removed management entry; public component is tested separately.
 const source=await readFile(new URL(file,root),'utf8'),schema=editingSchema(seed.find(d=>d.id===id).schema,id)
 const linkSource=id==='view-pages-knowledge-design-slug-'?await readFile(new URL('components/internal/KnowledgeRelatedCarousel.vue',root),'utf8'):source
 const used=new Set([...source.matchAll(/cmsCopy\.copy\.([a-zA-Z0-9_]+)/g)].map(m=>m[1]))
 if(id==='view-pages-about-advantage'&&source.includes('brandAdvantageCopy(cmsCopy.copy)')){
  for(const match of source.matchAll(/\bbrandCopy\.(\w+)/g))used.add(match[1])
  for(const component of ['BrandAdvantageHero','BrandBenefits','BrandStoreSection']){
   assert(source.includes('<Internal'+component+' :copy="brandCopy"'))
   const template=await readFile(new URL('components/internal/'+component+'.vue',root),'utf8')
   for(const match of template.matchAll(/\bcopy\.(\w+)/g))used.add(match[1])
  }
 }
 if(id==='view-pages-about-introduce'&&source.includes('aboutPageCopy(cmsCopy.copy)')){
  assert(source.includes('aboutBreadcrumb(cmsCopy.copy)'))
  for(const match of source.matchAll(/\b(?:about|trail)\.(\w+)/g))used.add(match[1])
 }
 if(id==='view-pages-about-exhibition'&&source.includes('galleryCopy(cmsCopy.copy)')){
  for(const match of source.matchAll(/\bgallery\.(\w+)/g))used.add(match[1])
 }
 if(id==='view-pages-about-exhibition'&&source.includes('pavilionHeroCopy(cmsCopy.copy)')){
  assert(source.includes('<InternalBrandPavilionHero :copy="heroCopy"'))
  const template=await readFile(new URL('components/internal/BrandPavilionHero.vue',root),'utf8')
  for(const match of template.matchAll(/\bcopy\.(\w+)/g))used.add(match[1])
 }
 if(id==='view-pages-builders-catalogues'&&source.includes('builderCataloguePreviewText(cmsCopy.copy, catalogue)'))used.add('previewButtonText')
 if(id===builderSeriesDocument&&source.includes('builderSeriesHeading(cmsCopy.copy)'))for(const key of Object.keys(builderSeriesHeadingFields))used.add(key)
 if(id===builderBrandHeadingDocument&&source.includes('builderBrandHeadings(cmsCopy.copy)'))for(const key of Object.keys(builderBrandHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===franchiseNewsDocument&&source.includes('franchiseNewsHeading(cmsCopy.copy)'))for(const key of Object.keys(franchiseNewsHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===franchiseFaqDocument&&source.includes('franchiseFaqHeading(cmsCopy.copy)'))for(const key of Object.keys(franchiseFaqHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===franchiseMarketingDocument&&source.includes('franchiseMarketingHeading(cmsCopy.copy)'))for(const key of Object.keys(franchiseMarketingHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===franchiseInvitationDocument&&source.includes('franchiseInvitationHeading(cmsCopy.copy)'))used.add(franchiseInvitationTitleField)
 if(id===franchiseAdvantagesDocument&&source.includes('franchiseAdvantagesHeading(cmsCopy.copy)'))for(const key of Object.keys(franchiseAdvantageHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===franchisePartnersDocument&&source.includes('franchisePartnersHeading(cmsCopy.copy)'))for(const key of Object.keys(franchisePartnerHeadingFields))if(source.includes('.'+key))used.add(key)
 if(id===serviceHeadingDocument&&source.includes('serviceHeading(cmsCopy.copy)'))for(const key of Object.keys(serviceHeadingFields))if(source.includes('introHeading.'+key))used.add(key)
 if(id===HOME_PROJECT_ID&&source.includes('homeProjectHeading(cmsCopy.copy)'))for(const key of Object.keys(homeProjectHeading()))if(source.includes('heading.'+key))used.add(key)
 if(id===HOME_SERVICES_ID&&source.includes('homeServicesHeading(cmsCopy.copy)'))for(const key of Object.keys(homeServicesHeading()))if(source.includes('heading.'+key))used.add(key)
 if(remainingHomeHeadings[id]&&source.includes('homeRemainingHeading('))for(const key of Object.keys(remainingHomeHeadings[id]))if(source.includes('heading.'+key))used.add(key)
 if(id===HOME_PROMISE_ID&&source.includes('homeChineseTitle(HOME_PROMISE_ID,cmsCopy.copy)'))used.add('chineseTitle')
 for(const[key,s]of Object.entries(schema.fields.copy?.fields||{}))if(!Object.hasOwn(s,'fixed')){
  if(s.autoDestination&&linkSource.includes('.'+key))used.add(key)
  if(!used.has(key))assert(s.hidden,`Obsolete copy must be hidden: ${id}:${key}`)
  if(used.has(key)&&!s.hidden)assert(!s.unmapped,`Current field needs a description: ${id}:${key}`)
 }
 const href=resourceGuide(id).href
 if(href.startsWith('/#')&&!['SiteHeader','SiteFooter','FloatingButtons'].some(k=>id.endsWith(k))){const anchor=href.split('#')[1];assert(source.includes(`id="${anchor}"`),`Missing home location anchor: ${id} ${href}`)}
}
const editor=await readFile(new URL('components/admin/AdminResourceEditor.vue',root),'utf8')
assert(editor.includes('cms-effect-panel')&&editor.includes('會影響哪些頁面'))
assert(editor.includes(':schema="activeSchema"'))
assert(editor.includes("path.includes('?')?'&':'?'")&&editor.includes("anchor?'#'+anchor:''"),'Preview query must precede the section hash')
if(process.env.CMS_GUIDANCE_READ_DB==='1'){
 const{query,database}=await import('../server/cms/database.mjs')
 try{const rows=(await query("SELECT id,schemaJson FROM cms.Documents WHERE id NOT IN (N'data-kitchenGuides',N'data-kitchenGuideDetails',N'data-news',N'data-latestArticles',N'data-activityArticles',N'data-mediaVideos')")).recordset;for(const row of rows)verify({id:row.id,schema:JSON.parse(row.schemaJson),data:{}});console.log('PASS live local editing schemas (SELECT only):',rows.length)}finally{await(await database()).close()}
}
console.log(`PASS ${docs.length} content locations, ${fields} visible labels, 8 home entries, shared impacts, source copy usage, section links and unchanged schemas`)

const overview=seed.find(d=>d.id==='view-pages-news-index'),overviewOriginal=JSON.stringify(overview)
const overviewDocs=seed.map(d=>({...d,schema:documentSchema(d.id,d.schema)}))
const overviewBlocks=pageBlocks(pageEditors.find(p=>p.id==='news'),overviewDocs)
assert.deepEqual(overviewBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','優惠消息列表','最新文章','頁面共用設定'])
const overviewTrail=overviewBlocks.find(b=>b.name==='麵包屑編輯設定')
assert.deepEqual(overviewTrail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList'])
assert.equal(overviewTrail.href,'/news#news-breadcrumb')
assert.deepEqual(newsBreadcrumb(),{breadcrumbHome:'首頁',breadcrumbList:'優惠消息'})
assert.deepEqual(newsBreadcrumb({breadcrumbHome:' ',breadcrumbList:'更新總覽'}),{breadcrumbHome:'首頁',breadcrumbList:'更新總覽'})
for(const f of overviewTrail.fields)assert.deepEqual(fieldImpacts({documentId:f.documentId,path:f.path}),[{label:'優惠消息總覽 → 位置導覽',href:'/news#news-breadcrumb'}])
assert.equal(JSON.stringify(overview),overviewOriginal)
console.log('PASS news overview breadcrumb order, editable optional labels, original blank defaults, exact source anchor, isolated impacts and immutable source')

for(const[key,f]of Object.entries(franchiseAdvantageHeadingFields))assert.deepEqual(fieldImpacts({documentId:franchiseAdvantagesDocument,path:'copy.'+key}),[{label:'加盟介紹 → 專業品牌實力',href:'/franchising/intro#'+f.anchor}])
assert.equal(fieldImpacts({documentId:'data-franchise',path:'franchiseAdvantages.3.image',rowId:'stable-card'})[0].href,'/franchising/intro#franchise-advantage-stable-card-image')

assert.equal(auxiliarySettingsTitle('案例篩選列'),'案例篩選區無障礙設定（進階）')
assert.equal(auxiliarySettingsTitle('搜尋結果'),'搜尋結果筆數無障礙設定（進階）')
assert.equal(auxiliarySettingsTitle('圖片',true),'圖片說明（替代文字）')
assert.match(auxiliarySettingsHelp('搜尋結果'),/使用者裝置上的螢幕閱讀器.*案例筆數/)
assert.match(imageDescriptionHelp,/不會修改圖片上的文字/)
for(const label of['圖片朗讀文字','型錄區塊名稱（僅供朗讀）','區塊朗讀名稱','影片播放名稱（輔助閱讀）'])assert.equal(auxiliaryFieldLabel(auxiliaryFieldLabel(label)),auxiliaryFieldLabel(label))
const inspirationAux=blocks.filter(b=>b.id.startsWith('inspiration:')).flatMap(b=>b.fields).filter(f=>f.schema.readingGroup)
for(const path of['copy.text2','copy.text3','copy.text4','copy.text6','copy.text7'])assert(inspirationAux.some(f=>f.path===path&&f.schema.advanced),'Original auxiliary field remains editable: '+path)
console.log('PASS explicit hidden-purpose and image-description labels, all original accessibility fields, immutable schemas and idempotent naming')

// Location metadata must describe existing content without rewriting source bodies or schemas.
for(const [key,[label]] of Object.entries(fieldLocationDefinitions)){
 const separator=key.indexOf(':');const id=key.slice(0,separator),path=key.slice(separator+1).replaceAll('*','0')
 assert.equal(fieldLocationPresentation(id,path).label,label)
}
for(const brand of ['sakura','svago','teka']){
 const doc=seed.find(d=>d.id==='data-productBrands'),before=JSON.stringify(doc)
 const schema=editingSchema(doc.schema,doc.id).fields.PRODUCT_BRANDS.fields[brand].fields
 assert.equal(schema.label.label,brand.toUpperCase()+' 位置導覽文字')
 assert(!schema.label.linkCaption&&!schema.label.destination)
 assert.equal(schema.name.label,brand.toUpperCase()+' 品牌名稱')
 assert.equal(schema.image.label,brand.toUpperCase()+' 品牌介紹圖片')
 const customTitle={[doc.id]:{PRODUCT_BRANDS:{[brand]:{storyEnglishThird:'Custom'}}}}
 assert.equal(fieldLocationTarget(doc.id,'PRODUCT_BRANDS.'+brand+'.name',customTitle).href,'/products/'+brand+'#sakura-product-list-title')
 for(const name of ['label','image','name','description']){
  const target=fieldLocationTarget(doc.id,'PRODUCT_BRANDS.'+brand+'.'+name)
  assert(target.href.startsWith('/products/'+brand+'#'))
  const source=await readFile(new URL('components/internal/ProductBrandPage.vue',root),'utf8')
  assert(source.includes('id="'+target.href.split('#')[1]+'"'))
 }
 assert.equal(JSON.stringify(doc),before)
}
assert.equal(fieldLocationPresentation('data-kitchenSystemCabinet','systemCabinetMaterials.rows.4.label').label,'比較項目名稱（表格左欄）')
assert.equal(fieldLocationPresentation('data-kitchenSystemCabinet','systemCabinetMaterials.columns.0').label,'板材名稱（表格上方）')
assert.deepEqual(seed.find(d=>d.id==='data-kitchenSystemCabinet').data.systemCabinetMaterials.rows.map(row=>row.label),['基材','優點','缺點','用途'])
assert.match(fieldLocationPresentation('view-pages-franchising-download','brochurePages.0.label').label,/後台清單用/)
assert.match(fieldLocationTarget('view-pages-franchising-download','brochurePages.0.label').note,/官網只顯示圖片與頁碼/)
for(const key of ['label','eyebrow'])assert(fieldLocationPresentation('view-pages-builders-index','services.0.'+key).readOnly)
const locationPreview=await readFile(new URL('components/admin/AdminPagePositionPreview.vue',root),'utf8')
assert(locationPreview.includes('data-material-row')&&locationPreview.includes('tableRowFocus'))
assert(locationPreview.includes('Google 等搜尋引擎的結果示意')&&locationPreview.includes('data-search-title'))
console.log('PASS all-page field locations, exact brand anchors, table rows beyond first three, backend-only labels, preserved legacy values and search-engine distinction')

// Verify the actual public markup before retaining hidden accessibility settings.
{
 const audited=[
  ['view-pages-about-introduce','copy.text5','pages/about/introduce.vue'],
  ['view-pages-builders-index','copy.text24','pages/builders/index.vue'],
  ['view-pages-builders-sakura-kitchen','copy.text3','pages/builders/sakura-kitchen.vue'],
  ['view-pages-builders-catalogues','copy.text2','pages/builders/catalogues.vue'],
  ['view-pages-catalogues-catalog','copy.text2','pages/catalogues/catalog.vue'],
  ['view-pages-catalogues-kitchenware-catalog','copy.text2','pages/catalogues/kitchenware-catalog.vue'],
  ...['text2','text3','text4','text6','text7'].map(key=>['view-pages-design-inspiration-index','copy.'+key,'pages/design-inspiration/index.vue']),
  ['view-pages-gallery-index','copy.text2','pages/gallery/index.vue'],
  ['view-pages-knowledge-design-systemcabinet','copy.text5','pages/knowledge/design/systemcabinet.vue'],
  ...['activities','latest','video'].map(category=>['view-pages-news-'+category+'-index','copy.text2','pages/news/'+category+'/index.vue']),
  ['view-pages-news-index','copy.text2','pages/news/index.vue'],
  ['view-components-SiteHeader','copy.text21','components/SiteHeader.vue'],
 ];
 assert.equal(audited.length,18);
 const original=JSON.stringify(seed);
 for(const[id,path,file]of audited){
  const doc=seed.find(d=>d.id===id),schema=editingSchema(documentSchema(id,doc.schema),id),field=path.split('.').reduce((s,key)=>s.fields[key],schema);assert(field&&!field.hidden,id+':'+path);
  const source=await readFile(new URL('../'+file,import.meta.url),'utf8'),nodes=[...source.matchAll(/<(h[1-6]|label|p|caption)\b([^>]*)>([\s\S]*?)<\/\1>/g)].filter(m=>m[3].includes('cmsCopy.'+path));
  assert(nodes.length,id+':'+path+' must have an actual public use');
  assert(nodes.every(m=>m[1]==='caption'?source.includes('.knowledge-material-table caption {')&&source.includes('clip: rect(0 0 0 0)'):/class="[^"]*sr-only/.test(m[2])),id+':'+path+' must remain visually hidden');
  assert(!/語音輔助工具/.test(field.help||''));
 }
 const header=editingSchema(seed.find(d=>d.id==='view-components-SiteHeader').schema,'view-components-SiteHeader').fields.copy.fields.text21;
 assert.equal(header.label,'搜尋欄位辨識名稱');assert.equal(header.readingGroup,'站內搜尋');assert(header.advanced);
 for(const fields of Object.values(copyFields))for(const field of Object.values(fields))assert(!/語音輔助工具/.test(field.help||''));
 for(const group of ['總覽頁文章列表','最新消息清單','優惠活動清單','媒體影音清單','案例篩選列','搜尋結果','型錄區塊','站內搜尋']){assert(auxiliarySettingsTitle(group).includes('無障礙設定（進階）'));assert(auxiliarySettingsHelp(group).includes('使用者裝置上的螢幕閱讀器'))}
 assert.equal(JSON.stringify(seed),original);
 console.log('PASS 18 real hidden headings, form labels, live counts and table captions; clear screen-reader descriptions, advanced search label and unchanged source data');
}
