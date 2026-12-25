import {sectionHeadingLabel,headingLabels} from '../shared/cms/heading-labels.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {clarifySharedBlock,focusedSharedSetting,previewFieldRole,sharedFields,newsSharedGroups,newsSharedGroup} from '../shared/cms/shared-settings.mjs'
import {pageEditors,pageBlocks} from '../shared/cms/page-editors.mjs'
import {workbenchBlocks,pagePositionContent} from '../shared/cms/workbench.mjs'
import {editorSchema} from '../server/cms/page-editors.mjs'
import {knowledgeSharedSections,knowledgeLabelSample} from '../shared/cms/knowledge-editor.mjs'
import {linkSetting,focusedLinkSetting} from '../shared/cms/link-settings.mjs'
import {storeCaseSharedPosition} from '../shared/cms/positions.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url)))
const docs=seed.map(d=>({...d,body:d.data,schema:editorSchema({...d,schemaJson:JSON.stringify(d.schema)})}))
const snapshot=JSON.stringify(docs),bodies=Object.fromEntries(docs.map(d=>[d.id,d.body]))
let count=0
for(const page of pageEditors)for(const block of workbenchBlocks(page.id,pageBlocks(page,docs))){
 const before=JSON.stringify(block),clarified=clarifySharedBlock(page.id,block)
 assert.deepEqual(clarified,block,'Presentation decoration must be idempotent: '+block.id)
 if(sharedFields(clarified).length)assert.equal(clarified.sharedSettingsTitle,block.id==='series-catalogue:型錄管理'?'型錄卡片共用按鈕':block.id==='home:主視覺輪播'?'共用文字與按鈕':'本區塊共用設定')
 assert.equal(JSON.stringify(block),before)
 for(const f of sharedFields(clarified)){
  assert(f.schema.sharedSetting,block.id+':'+f.path)
  const meta=f.schema.sharedSetting
  assert(meta.sourceLabel&&meta.scope&&meta.location)
  if(block.id==='about:專屬品牌識別')assert.equal(f.schema.help,'',f.path)
  else assert(f.schema.help.includes('官網位置：'),block.id+':'+f.path)
  const target=focusedSharedSetting(clarified,bodies,f.path,f.documentId)
  assert.equal(target.path,f.path)
  assert.equal(target.documentId,f.documentId)
  assert.equal(target.label,f.label)
  assert.deepEqual(target.value,f.path.split('.').reduce((v,k)=>v?.[k],bodies[f.documentId]))
  count++
 }
}
assert.equal(JSON.stringify(docs),snapshot,'No stored schema, value or destination may change')
const block=(page,id)=>workbenchBlocks(page,pageBlocks(pageEditors.find(p=>p.id===page),docs)).find(b=>b.id===id)
const field=(page,id,path)=>block(page,id).fields.find(f=>f.path===path)
assert.deepEqual(Object.values(newsSharedGroups).map(g=>[g.title,g.anchor]),[['文章分類標籤','article-header-categories']])
const latestShared=block('news-latest','news-latest:頁面共用設定'),activityShared=block('news-activities','news-activities:頁面共用設定')
assert.equal(newsSharedGroup(latestShared),undefined)
assert.equal(newsSharedGroup(latestShared,'','copy.text8'),undefined)
assert.equal(newsSharedGroup(latestShared,'','copy.field2'),undefined)
assert.equal(newsSharedGroup(activityShared),undefined)
assert.equal(newsSharedGroup(activityShared,'文章標題上方的分類連結'),undefined)
assert.equal(newsSharedGroup(block('news-video','news-video:頁面共用設定')),undefined)
for(const page of ['news-latest','news-activities','news-video']){
 assert.deepEqual(block(page,page+':頁面共用設定').fields.map(f=>f.path),[])
}
assert.equal(previewFieldRole({label:'分類按鈕上方的標題文字',schema:{}}),'heading')
assert.equal(previewFieldRole({label:'一般文章上方返回文字',schema:{}}),'button')
assert.equal(previewFieldRole({label:'文章標題旁的說明會按鈕文字',schema:{linkCaption:true}}),'button','Explicit button captions must not be mistaken for headings or descriptions')
const franchiseHero=structuredClone(block('franchise','franchise:主視覺標題'))
franchiseHero.fields.find(f=>f.path==='copy.text13').label='文章標題旁的說明會按鈕文字'
assert.deepEqual(pagePositionContent(franchiseHero,bodies).buttons.map(f=>f.path),['copy.text9','copy.text13'],'Both actual franchise hero buttons must appear even when a caption label contains 說明')
const catalogue=block('series-catalogue','series-catalogue:型錄管理')
assert.equal(catalogue.sharedSettingsTitle,'型錄卡片共用按鈕')
assert.equal(catalogue.fields.find(f=>f.path==='copy.text3').label,'預覽按鈕文字')
assert.equal(catalogue.fields.find(f=>f.path==='copy.text4').label,'下載按鈕文字')
const sample=structuredClone(catalogue);sample.fields.find(f=>f.path==='copy.text3').label='標題旁的預覽按鈕文字'
assert.equal(pagePositionContent(sample,bodies).buttons.find(f=>f.path==='copy.text3').role,'button','Location wording must not turn a button into a heading')
const hardware=field('product-catalogue','product-catalogue:型錄管理','copy.kitchenwareTitle')
assert.equal(hardware.schema.sharedSetting.retainSelection,true)
assert.equal(hardware.schema.sharedSetting.scope,'僅廚房配備型錄卡片使用')
assert.equal(field('visuals','visuals:共用主視覺背景','images.asset_7692def0').schema.sharedSetting.href,'/news#news-page-title')
assert.equal(field('franchise','franchise:加盟資格與條件','copy.text47').schema.sharedSetting.href,'/franchising/intro#franchise-qualification-title')
const store=block('store-cases','store-cases:頁面共用設定'),absent=structuredClone(bodies)
absent['data-storeCases'].storeCases.forEach(row=>{delete row.meta?.designer})
assert.equal(focusedSharedSetting(store,absent,'metaLabels.designer').inactive,true)
absent['data-storeCases'].storeCases[0].meta.designer='設計師測試'
assert.equal(focusedSharedSetting(store,absent,'metaLabels.designer').inactive,false)
assert.equal(storeCaseSharedPosition(store,{},'案例規格','','metaLabels.designer').previewPage,store.href.split('#')[0]+'#case-spec-title')
assert.equal(focusedSharedSetting(store,bodies,'seo.title'),undefined)
const header=block('menu','menu:左側主導覽'),row=bodies['view-components-SiteHeader'].leftNav.find(i=>Array.isArray(i.mega))
assert(pagePositionContent(header,bodies,{}, {value:row}).buttons.some(f=>f.path==='copy.text2'))
assert.equal(JSON.stringify(docs),snapshot)
console.log(`PASS ${count} common field roots: immutable/idempotent labels, explicit locations and scope, stable source roles, conditional absent specs, per-card selection, original values and live-page anchors`)

for(const label of [...Object.values(headingLabels),'區塊中文主標題（第一段）','區塊英文主標題'])assert.equal(sectionHeadingLabel(label),label)
for(const label of ['主視覺第一個按鈕文字','文章標題','卡片標題','圖片說明（替代文字）','固定連結位置','底部分類導覽'])assert.equal(sectionHeadingLabel(label),undefined)
for(const [page,id,path,label]of [
 ['home','home:品牌系列','copy.englishLabel','區塊英文標籤'],['home','home:品牌系列','copy.englishLead','主標題前置英文'],['home','home:品牌系列','copy.chineseTitle','區塊中文主標題'],['home','home:設計案例','copy.englishTitleFirst','區塊英文主標題（第一段）'],['service','service:服務流程','copy.englishTitle','區塊英文主標題'],['franchise-download','franchise-download:區塊共用設定','copy.text5','中文主標題（第一行）'],['franchise','franchise:加盟資格與條件','copy.text47','加盟流程下方的資格條件標題']
])assert.equal(field(page,id,path).label,label)
const fieldRenderer=await readFile(new URL('../components/admin/AdminFields.vue',import.meta.url),'utf8'),pageRenderer=await readFile(new URL('../components/admin/AdminPageEditor.vue',import.meta.url),'utf8')
assert(fieldRenderer.includes('v-if="schema.help"'))
assert(!fieldRenderer.includes('schema.inlineHelp&&'))
const careBlock=block('product-catalogue','product-catalogue:清潔與保養問答')
for(const [path,location,condition] of [
 ['copy.text9','展開答案的步驟清單','有填寫步驟'],
 ['copy.text10','展開答案的小提醒','有填寫小提醒'],
 ['copy.careFallback','圖文卡的題目下方','四者皆空'],
]){
 const schema=careBlock.fields.find(f=>f.path===path).schema
 assert(schema.sharedSetting.location.endsWith(location))
 assert(schema.help.includes(condition))
}
assert(!fieldRenderer.includes('fieldError||schema.help'))
assert(fieldRenderer.includes('v-if="fieldError" :id="hintId" class="cms-inline-error" role="alert"'))
assert(!pageRenderer.includes('seriesPart?.hint||active?.hint'))
assert(!pageRenderer.includes('這些文字顯示在官網圖文旁，留空時沿用官網原文。'))
assert(!pageRenderer.includes('中英文主標題及前置英文留空時沿用官網原文。'))
assert(pageRenderer.includes('<legend v-if="mainSectionSettings&&!franchiseDownloadCommon">本區塊共用設定</legend>'))
console.log('PASS canonical section headings, unified common-settings titles, approved special labels, field errors with descriptions and no repeated field-help rendering')

const homeCarousel=block('home','home:主視覺輪播')
assert.equal(homeCarousel.editorTitle,'輪播圖片')
assert.equal(homeCarousel.name,'首頁輪播圖片','Approved sidebar title stays unchanged')
assert.equal(homeCarousel.sharedSettingsTitle,'共用文字與按鈕')
assert.equal(block('home','home:品牌系列').sharedSettingsTitle,'本區塊共用設定')
assert.equal(block('home','home:廚房產品').sharedSettingsTitle,'本區塊共用設定')
assert.equal(block('home','home:設計案例').sharedSettingsTitle,'本區塊共用設定')
assert.equal(block('home','home:全台門市據點').sharedSettingsTitle,'本區塊共用設定')
assert.equal(block('service','service:服務流程').sharedSettingsTitle,'本區塊共用設定')
assert(pageRenderer.includes('active?.editorTitle||active?.displayName'))
console.log('PASS approved carousel, brand-series, kitchen-product, gallery and store titles; original sidebar names, stable block IDs and other common-settings names preserved')

const promise=block('home','home:品牌承諾')
for(const [documentId,path,label]of [['view-components-home-HomeWhatWeDo','copy.text9','按鈕文字'],['view-components-home-HomeWhatWeDo','copy.field8','按鈕連結'],['site-visuals','brandVideoSrc','影片網址']]){const f=promise.fields.find(f=>f.documentId===documentId&&f.path===path);assert.equal(f.label,label);assert.equal(f.schema.label,label)}
assert(promise.fields.find(f=>f.path==='copy.text9').schema.linkCaption)
assert(promise.fields.find(f=>f.path==='copy.field8').schema.destination)
assert.equal(field('visuals','visuals:首頁品牌影片','brandVideoSrc').label,'首頁品牌承諾影片網址（MP4）')
console.log('PASS three scoped brand-promise field labels; original button/link metadata and shared video editor label preserved')

const knowledgeReturn=block('knowledge','knowledge:頁面共用設定')
assert.equal(knowledgeSharedSections['文章底部返回按鈕'].title,'文章上方標籤')
assert.equal(knowledgeSharedSections['文章底部返回按鈕'].anchor,'knowledge-return-link')
for(const path of ['copy.text2','copy.field1']){
 const f=knowledgeReturn.fields.find(f=>f.path===path)
 assert.equal(f.label,path==='copy.text2'?'標籤文字':'標籤連結')
 assert.equal(f.schema.sharedSetting.location,'廚房知識文章 → 文章上方標籤')
 assert.equal(f.formGroup,'文章底部返回按鈕','Legacy internal group stays stable')
 assert.equal(focusedSharedSetting(knowledgeReturn,bodies,path,f.documentId).value,bodies[f.documentId].copy[path.slice(5)])
 assert.equal(focusedLinkSetting(knowledgeReturn,bodies,undefined,path,f.documentId).anchor,'knowledge-return-link')
}
assert.equal(linkSetting('view-pages-knowledge-design-slug-','copy.field1').caption,'copy.text2')
const articleTemplate=await readFile(new URL('../pages/knowledge/design/[slug].vue',import.meta.url),'utf8')
assert.match(articleTemplate,/<header[^>]*class="knowledge-detail__header"[^>]*>[\s\S]*id="knowledge-return-link"[\s\S]*<h1/)
assert.equal(JSON.stringify(docs),snapshot)
assert.equal(knowledgeSharedSections['文章底部返回按鈕'].kind,'knowledge-article-label')
assert(knowledgeReturn.aliases.includes('knowledge:文章底部返回按鈕'))
const labelRows=structuredClone(bodies['knowledge-articles'].items),labelSnapshot=JSON.stringify(labelRows),enabled=labelRows.filter(article=>article.enabled&&article.slug!=='systemcabinet')
for(const article of enabled){
 const sample=knowledgeLabelSample(labelRows,'/knowledge/design/'+article.slug+'?preview=1#knowledge-return-link')
 assert.deepEqual(sample,{title:article.summary.title,date:article.summary.displayDate,image:article.detail.cover.src,alt:article.detail.cover.alt})
}
assert.deepEqual(knowledgeLabelSample(labelRows,'/knowledge/design/systemcabinet'),knowledgeLabelSample(labelRows))
const customRows=structuredClone(labelRows);customRows.find(article=>article.id===enabled[0].id).enabled=false
assert.equal(knowledgeLabelSample(customRows).title,enabled[1].summary.title,'Disabled and system-cabinet rows must not supply a general article label preview')
assert.equal(knowledgeLabelSample([]),undefined)
assert.equal(JSON.stringify(labelRows),labelSnapshot,'Preview sample selection cannot alter any article content')
const labelScene=pagePositionContent({...knowledgeReturn,...knowledgeSharedSections['文章底部返回按鈕']},bodies)
assert.equal(labelScene.kind,'knowledge-article-label')
console.log('PASS distinct article-label names, true header preview, original data/anchor/legacy alias, matched article date/title/cover and disabled/system-cabinet exclusion')

const knowledgeItems=block('knowledge','knowledge:文章管理').fields.find(f=>f.documentId==='knowledge-articles').schema.item
assert.equal(knowledgeItems.fields.detail.fields.links.item.fields.label.label,'文章結語連結文字')
const knowledgeMore=block('knowledge','knowledge:文章下方延伸閱讀').fields.find(f=>f.path==='copy.moreDestination')
assert.equal(knowledgeMore.schema.sharedSetting.location,'廚房知識文章 → 更多廚房知識按鈕')
assert.equal(knowledgeMore.schema.sharedSetting.scope,'系統櫃專題及使用延伸文章圖文區的知識文章共用')
console.log('PASS clear knowledge closing-link label and precise shared related-article action scope')
